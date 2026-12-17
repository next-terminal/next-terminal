import {useState} from 'react';
import {Alert, Button, Form, Modal, Select, Switch} from 'antd';
import {useMutation, useQuery} from '@tanstack/react-query';
import {useTranslation} from 'react-i18next';
import api, {RotationRequest, RotationTask} from '@/api/credential-rotation-api';

interface Props {
    onClose: () => void;
    onSubmit: (task: RotationTask) => void;
}

export default function RotationSubmitModal({onClose, onSubmit}: Props) {
    const {t} = useTranslation();
    const [form] = Form.useForm<RotationRequest>();
    const scope = Form.useWatch('scopeType', form) ?? 'asset';
    const kind = Form.useWatch('rotateType', form) ?? 'password';
    const [confirmed, setConfirmed] = useState<RotationRequest>();
    const options = useQuery({
        queryKey: ['rotation-options', scope],
        queryFn: () => api.getOptions(scope),
    });
    const preview = useMutation({
        mutationFn: api.previewTask,
        onSuccess: (_targets, request) => setConfirmed(request),
    });
    const submit = useMutation({
        mutationFn: (request: RotationRequest) => api.createTask(request, preview.data ?? []),
        onSuccess: onSubmit,
    });

    return <Modal
        title={t('assets.rotation.manual_task')}
        open
        mask={{closable: false}}
        onCancel={onClose}
        cancelButtonProps={{disabled: submit.isPending}}
        closable={!submit.isPending}
        keyboard={!submit.isPending}
        footer={confirmed ? (_, {OkBtn, CancelBtn}) => <>
            <Button disabled={submit.isPending} onClick={() => setConfirmed(undefined)}>{t('actions.edit')}</Button>
            <CancelBtn/>
            <OkBtn/>
        </> : undefined}
        okText={t(confirmed ? 'assets.rotation.submit_task' : 'assets.rotation.preview_task')}
        confirmLoading={preview.isPending || submit.isPending}
        onOk={() => {
            if (confirmed) {
                submit.mutate(confirmed);
            } else {
                form.submit();
            }
        }}
    >
        <Form
            form={form}
            layout="vertical"
            hidden={confirmed !== undefined}
            initialValues={{scopeType: 'asset', rotateType: 'password', keepOldKey: true}}
            onFinish={values => preview.mutate(values)}
        >
            <Form.Item name="scopeType" label={t('assets.rotation.scope')}>
                <Select onChange={() => form.setFieldValue('scopeIds', [])} options={[
                    {value: 'asset', label: t('assets.rotation.local_account')},
                    {value: 'credential', label: t('assets.rotation.shared_credential')},
                ]}/>
            </Form.Item>
            <Form.Item name="rotateType" label={t('assets.rotation.type_label')}>
                <Select onChange={() => form.setFieldValue('scopeIds', [])} options={[
                    {value: 'password', label: t('assets.rotation.type.password')},
                    {value: 'private-key', label: t('assets.rotation.type.private_key')},
                ]}/>
            </Form.Item>
            <Form.Item name="scopeIds" label={t('assets.rotation.targets')} rules={[{required: true}]}>
                <Select mode="multiple" loading={options.isPending} showSearch={{optionFilterProp: 'label'}}
                    options={options.data?.filter(option => option.type === kind)
                        .map(option => ({value: option.id, label: option.name}))}/>
            </Form.Item>
            {kind === 'private-key' && <Form.Item name="keepOldKey" label={t('assets.rotation.keep_old_key')} valuePropName="checked">
                <Switch/>
            </Form.Item>}
        </Form>
        {confirmed && <>
            <Alert type="warning" showIcon title={t('assets.rotation.preview_count', {count: preview.data?.length ?? 0})}/>
            <ul className="mt-3 max-h-64 overflow-auto">
                {preview.data?.map(target => <li key={target.assetId}>{target.assetName}</li>)}
            </ul>
        </>}
    </Modal>;
}
