import {useFormRequest} from "@/hook/use-antd-form-query";
import {useState} from 'react';
import {useTranslation} from "react-i18next";
import {Button, Modal, Popover, Form, Input, Select, Space} from 'antd';
import scheduledTaskApi from "@/api/scheduled-task-api";
import assetApi from "@/api/asset-api";
import ScheduledTaskRuntime from "@/pages/sysops/ScheduledTaskRuntime";
import ProFormTreeSelect from "@/components/ProFormTreeSelect";
const ScheduledTaskModal = ({
    open,
    handleOk,
    handleCancel,
    confirmLoading,
    id,
    system,
}: Props) => {
    const {t} = useTranslation();
    const [form] = Form.useForm();
    const spec = Form.useWatch('spec', form) || '';
    const [runtimeOpen, setRuntimeOpen] = useState(false);
    const mode = Form.useWatch('mode', form);
    const taskQuery = useFormRequest(form, ['scheduled-task-form', id],
        () => id ? scheduledTaskApi.getById(id) : Promise.resolve({type: 'asset-exec-command', mode: 'all'}),
        {enabled: open});
    return <Modal
        title={system ? t('sysops.task_scope.edit_schedule') : id ? t('actions.edit') : t('actions.new')}
        open={open}
        mask={{closable: false}}
        destroyOnHidden={true}
        onOk={() => {
            form.submit();
        }}
        onCancel={() => {
            setRuntimeOpen(false);
            handleCancel();
        }}
        confirmLoading={confirmLoading}
        okButtonProps={{disabled: taskQuery.isPending || taskQuery.isError}}
    >
        <Form form={form} clearOnDestroy layout="vertical" onFinish={values => {
            setRuntimeOpen(false);
            handleOk(system ? {id, spec: values.spec} : values);
        }}>
            <Form.Item hidden={true} name={'id'}>
                <Input />
            </Form.Item>
            <Form.Item label={t('general.name')} name="name" rules={system ? [] : [{required: true, whitespace: true}]}>
                <Input disabled={system}/>
            </Form.Item>
            {!system && <Form.Item name="type" hidden>
                <Input/>
            </Form.Item>}
            <Form.Item label={t('sysops.spec')} required tooltip={t('sysops.spec_tooltip')}>
                <Space.Compact block>
                    <Form.Item name="spec" noStyle rules={[{required: true, whitespace: true}]}>
                        <Input aria-label={t('sysops.spec')} className="min-w-0 font-mono"/>
                    </Form.Item>
                    <Popover content={<ScheduledTaskRuntime open={runtimeOpen} spec={spec}/>}
                             title={t('sysops.spec_run_time')} trigger="click" placement="bottomRight"
                             open={runtimeOpen} onOpenChange={setRuntimeOpen}>
                        <Button aria-label={t('sysops.spec_run_time')} className="shrink-0 whitespace-nowrap">
                            {t('sysops.spec_run')}
                        </Button>
                    </Popover>
                </Space.Compact>
            </Form.Item>

            {!system && <>
                <Form.Item label={t('sysops.mode.label')} name="mode">
                    <Select options={[
                        {label: t('sysops.mode.options.all_asset'), value: 'all'},
                        {label: t('sysops.mode.options.custom_asset'), value: 'custom'},
                    ]}/>
                </Form.Item>
                {mode === 'custom' && <ProFormTreeSelect
                    queryKey={['scheduled-task-assets']}
                    label={t('menus.resource.submenus.asset')}
                    name="assetIdList"
                    rules={[{required: true}]}
                    fieldProps={{multiple: true, showSearch: {treeNodeFilterProp: 'title'}, treeDefaultExpandAll: true}}
                    request={async () => {
                        const items = await assetApi.tree('ssh');
                        function setOption(item: any) {
                            item.value = item.key;
                            if (item.isLeaf) {
                                item.title = item.title + ' (' + item.extra?.network + ')';
                            } else {
                                item.children?.forEach(setOption);
                            }
                        }
                        items.forEach(setOption);
                        return items;
                    }}
                />}
                <Form.Item label={t('sysops.command')} name="script" rules={[{required: true}]}>
                    <Input.TextArea/>
                </Form.Item>
            </>}
        </Form>
    </Modal>;
};
interface Props {
    open: boolean;
    handleOk: (values: any) => void;
    handleCancel: () => void;
    confirmLoading: boolean;
    id: string | undefined;
    system: boolean;
}
export default ScheduledTaskModal;
