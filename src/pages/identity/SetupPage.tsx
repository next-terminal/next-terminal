import {getLocalizedErrorMessage} from "@/api/core/api-error";
import userApi from "@/api/user-api";
import brandingApi from "@/api/branding-api";
import {StyleProvider} from "@ant-design/cssinjs";
import {LockOutlined, UserOutlined} from "@ant-design/icons";
import {useMutation, useQuery} from "@tanstack/react-query";
import {Alert, Button, Form, Input, Result, Spin, Typography} from "antd";
import {useTranslation} from "react-i18next";

type SetupFields = {
    username: string;
    password: string;
    confirmPassword: string;
};

const SetupPage = () => {
    const {t} = useTranslation();
    const branding = useQuery({queryKey: ['branding'], queryFn: brandingApi.getBranding});
    const setupStatus = useQuery({
        queryKey: ['setup-status'],
        queryFn: userApi.getSetupStatus,
        retry: false,
    });
    const setup = useMutation({
        mutationFn: ({username, password}: SetupFields) => userApi.setupUser({username, password}),
    });

    const renderContent = () => {
        if (setup.isSuccess || setupStatus.data?.needSetup === false) {
            return <Result
                status={setup.isSuccess ? 'success' : 'info'}
                title={t(setup.isSuccess ? 'identity.setup.success' : 'identity.setup.already_done_title')}
                subTitle={setup.isSuccess ? undefined : t('identity.setup.already_done_subtitle')}
                extra={<Button type="primary" size="large" href="/login">{t('identity.setup.go_to_login')}</Button>}
            />;
        }

        if (setupStatus.isPending) {
            return <div className="flex justify-center py-6"><Spin/></div>;
        }

        if (setupStatus.isError) {
            return <div className="mb-4">
                <Alert type="error" showIcon title={getLocalizedErrorMessage(setupStatus.error, t)}/>
                <Button className="mt-4" loading={setupStatus.isFetching} onClick={() => void setupStatus.refetch()}>
                    {t('actions.retry')}
                </Button>
            </div>;
        }

        return <>
            {setup.error && <div className="mb-4">
                <Alert type="error" showIcon title={getLocalizedErrorMessage(setup.error, t)}/>
            </div>}
            <Form<SetupFields> layout="vertical" disabled={setup.isPending}
                onFinish={values => {
                    if (!setup.isPending) setup.mutate(values);
                }}>
                <Form.Item name="username" label={t('audit.operation.account')}
                    rules={[{required: true, whitespace: true}]}>
                    <Input size="large" prefix={<UserOutlined/>} placeholder={t('audit.operation.account')}
                        autoComplete="username" autoCapitalize="none" spellCheck={false}/>
                </Form.Item>
                <Form.Item name="password" label={t('assets.password')}
                    rules={[{required: true}]}>
                    <Input.Password size="large" prefix={<LockOutlined/>} placeholder={t('assets.password')}
                        autoComplete="new-password"/>
                </Form.Item>
                <Form.Item name="confirmPassword" label={t('account.confirm_password')}
                    dependencies={['password']}
                    rules={[
                        {required: true},
                        ({getFieldValue}) => ({
                            validator: async (_, value) => {
                                if (value && value !== getFieldValue('password')) {
                                    throw new Error(t('identity.setup.password_not_same'));
                                }
                            },
                        }),
                    ]}>
                    <Input.Password size="large" prefix={<LockOutlined/>} placeholder={t('account.confirm_password')}
                        autoComplete="new-password"/>
                </Form.Item>
                <Form.Item>
                    <Button type="primary" htmlType="submit" size="large" className="w-full" loading={setup.isPending}>
                        {t('actions.save')}
                    </Button>
                </Form.Item>
            </Form>
        </>;
    };

    return <StyleProvider hashPriority="high">
        <div className="bg-gray-100 h-screen w-screen flex flex-col items-center justify-center">
            <div className="bg-white rounded-lg shadow-md p-8 min-w-[480px]">
                <div className="flex flex-col items-center justify-center">
                    <Typography.Title level={2}>{branding.data?.name}</Typography.Title>
                    <div className="font-medium mb-8">{t('identity.setup.user')}</div>
                </div>
                {renderContent()}
            </div>
        </div>
    </StyleProvider>;
};

export default SetupPage;
