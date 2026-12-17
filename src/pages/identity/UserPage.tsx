import { useEffect,useRef,useState } from 'react';

import userApi,{ CreateUserResult,User } from "@/api/user-api";
import NButton from "@/components/NButton";
import NLink from "@/components/NLink";
import NTable,{ type NColumn,type NTableActionType } from "@/components/NTable";
import UserResetPasswordModal from "@/pages/identity/UserResetPasswordModal";
import MultiFactorAuthentication from "@/pages/account/MultiFactorAuthentication";
import { maybe } from "@/utils/maybe";
import { getSort } from "@/utils/sort";
import { useMutation } from "@tanstack/react-query";
import {
App,
Button,
Dropdown,
Popconfirm,
Popover,
Space,
Switch,
Table,
Tag,
Upload
} from "antd";
import copy from 'copy-to-clipboard';
import { useTranslation } from "react-i18next";
import {
useNavigate,
useSearchParams
} from "react-router-dom";
import UserModal from "./UserModal";

const api = userApi;

type UserAuthenticationAction = {
    type: 'reset-totp' | 'clear-passkeys';
    keys: string[];
};

function downloadImportExampleCsv() {
    let csvString = `name, account, password, email, recording(true,false), watermark(true,false), group1|group2`;
    const blob = new Blob(["\uFEFF" + csvString], {type: 'text/csv;charset=gb2312;'});
    let a = document.createElement('a');
    a.download = 'sample.csv';
    a.href = URL.createObjectURL(blob);
    a.click();
}

const UserPage = () => {
    const {t} = useTranslation();
    const actionRef = useRef<NTableActionType>(null);

    let [open, setOpen] = useState<boolean>(false);
    let [selectedRowKey, setSelectedRowKey] = useState<string>();

    let [selectedRowKeys, setSelectedRowKeys] = useState<string[]>();
    let [resetPasswordOpen, setResetPasswordOpen] = useState<boolean>(false);
    const [pendingAuthenticationAction, setPendingAuthenticationAction] = useState<UserAuthenticationAction>();

    let [searchParams, setSearchParams] = useSearchParams();
    let [userType, setUserType] = useState<string>(maybe(searchParams.get('type'), 'super-admin'));

    let navigate = useNavigate();
    let {message, modal} = App.useApp();

    useEffect(() => {
        actionRef.current?.reload();
    }, [userType]);

    const postOrUpdate = async (values: any) => {
        if (values['id']) {
            await api.updateById(values['id'], values);
        } else {
            let result = await api.create(values) as unknown as CreateUserResult;
            modal.success({
                title: t('identity.user.new_user_result'),
                content: <div>
                    <div>{t('identity.user.nickname')}: {result.nickname}</div>
                    <div>{t('gateways.username')}: {result.username}</div>
                    <div>{t('assets.password')}: {result.password}</div>
                </div>,
                okText: t('actions.copy'),
                onOk: async () => {
                    if (await copy(`${t('identity.user.nickname')}: ${result.nickname}
${t('gateways.username')}: ${result.username}
${t('assets.password')}: ${result.password}`)) message.success(t('general.copy_success'));
                    else message.error(t('general.copy_failed'));
                }
            })
        }
    }

    let mutation = useMutation({
        mutationFn: postOrUpdate,
        onSuccess: () => {
            actionRef.current?.reload();
            setOpen(false);
            setSelectedRowKey(undefined);
            showSuccess();
        }
    });

    let resetPasswordMutation = useMutation({
        mutationFn: (values: { password: string }) => {
            return userApi.resetPassword(selectedRowKeys ?? [], values.password);
        },
        onSuccess: (newPassword) => {
            setResetPasswordOpen(false);
            modal.success({
                title: t('identity.user.reset_password.success'),
                content: <div>
                    <div>{t('identity.user.reset_password.new')}: {newPassword}</div>
                </div>,
                okText: t('actions.copy'),
                onOk: async () => {
                    if (await copy(newPassword)) message.success(t('general.copy_success'));
                    else message.error(t('general.copy_failed'));
                }
            })
        }
    });

    const resetTotpMutation = useMutation({
        mutationFn: ({keys, securityToken}: {keys: string[]; securityToken: string}) =>
            userApi.resetTOTP(keys, securityToken),
        onSuccess: showSuccess,
    });

    const clearPasskeysMutation = useMutation({
        mutationFn: ({keys, securityToken}: {keys: string[]; securityToken: string}) =>
            userApi.clearPasskeys(keys, securityToken),
        onSuccess: showSuccess,
    });

    const columns: NColumn<User>[] = [
        {
            title: t('identity.user.nickname'),
            dataIndex: 'nickname',
            key: 'nickname',
            sorter: true,
            render: (text, record) => {
                return <NLink to={`/user/${record.id}?activeKey=info`}>{text}</NLink>;
            },
        },
        {
            title: t('gateways.username'),
            dataIndex: 'username',
            key: 'username',
            sorter: true,
        },
        {
            title: t('identity.user.mail'),
            dataIndex: 'mail',
            key: 'mail',
        },
        {
            title: t('menus.identity.submenus.department'),
            dataIndex: 'departmentNames',
            key: 'departmentNames',
            hideInSearch: true,
            render: (_, record) => {
                const departments = record.departments;
                if (!departments || departments.length === 0) {
                    return '-';
                }
                return (
                    <Space size={[0, 4]} wrap>
                        {departments.map((dept, index) => (
                            <Tag key={index} color="blue">
                                {dept.name}
                            </Tag>
                        ))}
                    </Space>
                );
            }
        },
        {
            title: t('general.remark'),
            dataIndex: 'remark',
            key: 'remark',
            hideInSearch: true,
            ellipsis: true,
        },
        {
            title: t('identity.user.status'),
            dataIndex: 'status',
            key: 'status',
            hideInSearch: true,
            render: (status, record, _index) => {
                return <Switch checkedChildren={t('general.enabled')} unCheckedChildren={t('general.disabled')}
                               checked={status !== 'disabled'}
                               onChange={checked => {
                                   let op = checked ? 'enabled' : 'disabled';
                                   api.changeStatus(record['id'], op)
                                       .then(() => {
                                           actionRef.current?.reload();
                                       });
                               }}/>
            }
        },
        {
            title: t('audit.login_status'),
            dataIndex: 'online',
            key: 'online',
            valueType: 'radio',
            valueEnum: {
                true: {text: t('general.online'), status: 'success'},
                false: {text: t('general.offline'), status: 'default'},
            },
            hideInSearch: true,
        },
        {
            title: t('identity.user.last_login_at'),
            key: 'lastLoginAt',
            dataIndex: 'lastLoginAt',
            valueType: 'dateTime',
            hideInSearch: true,
            width: 180,
        },
        {
            title: t('general.created_at'),
            key: 'createdAt',
            dataIndex: 'createdAt',
            valueType: 'dateTime',
            hideInSearch: true,
            sorter: true,
            width: 180,
        },
        {
            title: t('actions.label'),
            valueType: 'option',
            key: 'option',
            width: 160,
            fixed: 'right',
            render: (_text, record) => (
                <Space>
                    <NButton
                        key="edit"
                        onClick={() => {
                            setOpen(true);
                            setSelectedRowKey(record.id);
                        }}
                    >
                        {t('actions.edit')}
                    </NButton>
                    <Popconfirm
                        key={'delete-confirm'}
                        title={t('general.confirm_delete')}
                        onConfirm={async () => {
                            await api.deleteById(record.id);
                            actionRef.current?.reload();
                        }}
                    >
                        <NButton key='delete' danger={true}>{t('actions.delete')}</NButton>
                    </Popconfirm>
                    <Dropdown
                        key="actionGroup"
                        menu={{
                            items: [
                                {key: 'detail', label: t('actions.detail')},
                                {key: 'view-authorised-asset', label: `${t('menus.resource.submenus.asset')}${t('actions.authorized')}`},
                                {key: 'view-authorised-website', label: `${t('menus.resource.submenus.website')}${t('actions.authorized')}`},
                                {key: 'reset-password', label: t('identity.user.reset_password.action')},
                                {key: 'reset-totp', label: t('identity.user.reset_otp.action')},
                                {key: 'clear-passkeys', label: t('identity.user.clear_passkeys.action'), danger: true},
                                {key: 'access-policy', label: t('identity.options.access_policy')},
                            ],
                            onClick: ({key}) => {
                                switch (key) {
                                    case 'detail':
                                        navigate(`/user/${record['id']}?activeKey=info`);
                                        break;
                                    case 'view-authorised-asset':
                                        navigate(`/authorised-asset?userId=${record['id']}`);
                                        break;
                                    case 'view-authorised-website':
                                        navigate(`/authorised-website?userId=${record['id']}`);
                                        break;
                                    case 'reset-password':
                                        bulkResetPassword([record['id']])
                                        break;
                                    case 'reset-totp':
                                        bulkResetTOTP([record['id']])
                                        break;
                                    case 'clear-passkeys':
                                        bulkClearPasskeys([record['id']])
                                        break;
                                    case 'access-policy':
                                        navigate(`/user/${record['id']}?activeKey=access-policy`);
                                        break;
                                }
                            }
                        }}
                    >
                        <Button type="link" size="small" style={{padding: 0}}>
                            {t('actions.more')}
                        </Button>
                    </Dropdown>
                </Space>
            ),
        },
    ];

    const bulkResetPassword = (keys: string[]) => {
        setResetPasswordOpen(true);
        setSelectedRowKeys(keys);
    }

    function showSuccess() {
        message.open({
            type: 'success',
            content: t('general.success'),
        });
    }

    const bulkResetTOTP = (keys: string[]) => {
        modal.confirm({
            title: t('identity.user.reset_otp.confirm_title'),
            content: t('identity.user.reset_otp.confirm_content'),
            onOk() {
                setPendingAuthenticationAction({type: 'reset-totp', keys});
            },
        });
    }

    const bulkClearPasskeys = (keys: string[]) => {
        modal.confirm({
            title: t('identity.user.clear_passkeys.confirm_title'),
            content: t('identity.user.clear_passkeys.confirm_content'),
            okButtonProps: {danger: true},
            onOk: () => {
                setPendingAuthenticationAction({type: 'clear-passkeys', keys});
            },
        });
    }

    const handleAuthenticationOk = async (securityToken: string) => {
        const action = pendingAuthenticationAction;
        if (!action) {
            return;
        }
        try {
            if (action.type === 'reset-totp') {
                await resetTotpMutation.mutateAsync({keys: action.keys, securityToken});
            } else {
                await clearPasskeysMutation.mutateAsync({keys: action.keys, securityToken});
            }
        } finally {
            setPendingAuthenticationAction(undefined);
        }
    }

    const importExampleContent = <>
        <NButton onClick={downloadImportExampleCsv}>{t('actions.download_import_sample')}</NButton>
    </>

    const handleImportUser = async (file: any) => {
        await api.import(file);
        message.success(t('general.success'));
        actionRef.current?.reload();
        return true;
    }

    return (<div>
        <NTable
            columns={columns}
            actionRef={actionRef}
            columnsState={{
                persistenceKey: 'user-table',
                persistenceType: 'localStorage',
            }}
            rowSelection={{
                selections: [Table.SELECTION_ALL, Table.SELECTION_INVERT],
            }}
            tableAlertOptionRender={({selectedRowKeys}) => {
                return (
                    <Space size={16}>
                        <a className='danger'
                           onClick={() => {
                               bulkResetPassword(selectedRowKeys as string[])
                           }}
                        >
                            {t('identity.user.reset_password.action')}
                        </a>
                        <a className='danger'
                           onClick={() => {
                               bulkResetTOTP(selectedRowKeys as string[])
                           }}>
                            {t('identity.user.reset_otp.action')}
                        </a>
                        <a className='danger'
                           onClick={() => {
                               bulkClearPasskeys(selectedRowKeys as string[])
                           }}>
                            {t('identity.user.clear_passkeys.action')}
                        </a>
                    </Space>
                );
            }}
                request={async (params = {}, sort, _filter) => {
                    let [sortOrder, sortField] = getSort(sort);
                    
                    let queryParams = {
                    pageIndex: params.current,
                    pageSize: params.pageSize,
                    sortOrder: sortOrder,
                    sortField: sortField,
                    nickname: params.nickname,
                    username: params.username,
                    mail: params.mail,
                    online: params.online,
                    type: userType,
                }
                let result = await api.getPaging(queryParams);
                return {
                    data: result['items'],
                    success: true,
                    total: result['total']
                };
            }}
            rowKey="id"
            search={{
                labelWidth: 'auto',
            }}
            pagination={{
                defaultPageSize: 10,
                showSizeChanger: true
            }}
            scroll={{
                x: 'max-content',
            }}
            dateFormatter="string"
            toolbar={{
                menu: {
                    type: 'tab',
                    items: [
                        {key: 'super-admin', label: t('identity.user.types.super_admin'),},
                        {key: 'admin', label: t('identity.user.types.admin'),},
                        {key: 'user', label: t('identity.user.types.normal'),},
                    ],
                    activeKey: userType,
                    onChange: (activeKey) => {
                        setUserType(activeKey as string);
                        setSearchParams({'type': activeKey as string});

                    }
                },
                actions: [
                    <Button key="button" type="primary" onClick={() => {
                        setOpen(true)
                    }}>
                        {t('actions.new')}
                    </Button>,
                    <Popover content={importExampleContent}>
                        <Upload
                            maxCount={1}
                            beforeUpload={handleImportUser}
                            showUploadList={false}
                        >
                            <Button key='import'>{t('actions.import')}</Button>
                        </Upload>
                    </Popover>,
                ]
            }}
        />

        <UserModal
            id={selectedRowKey}
            open={open}
            confirmLoading={mutation.isPending}
            handleCancel={() => {
                setOpen(false);
                setSelectedRowKey(undefined);
            }}
            handleOk={mutation.mutate}
        />

        <UserResetPasswordModal
            open={resetPasswordOpen}
            confirmLoading={resetPasswordMutation.isPending}
            handleCancel={() => {
                setResetPasswordOpen(false);
                setSelectedRowKeys([]);
            }}
            handleOk={resetPasswordMutation.mutate}
        />

        <MultiFactorAuthentication
            open={!!pendingAuthenticationAction}
            forceReauth
            handleOk={handleAuthenticationOk}
            handleCancel={() => setPendingAuthenticationAction(undefined)}
        />
    </div>);
}

export default UserPage;
