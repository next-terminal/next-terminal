import {Button, Form, Switch} from 'antd';
import {useQuery} from '@tanstack/react-query';
import accountApi from '@/api/account-api';
import {canAccessAPISettings} from '@/utils/api-access';
import {useTranslation} from 'react-i18next';
import {useFormRequest} from '@/hook/use-antd-form-query';
import {SettingProps} from './SettingPage';

const SecurityAPIAccessSetting = ({get, set}: SettingProps) => {
    const {t} = useTranslation();
    const infoQuery = useQuery({queryKey: ['info'], queryFn: accountApi.getUserInfo});
    const canEdit = canAccessAPISettings(infoQuery.data, 'PUT');
    const [form] = Form.useForm();
    const query = useFormRequest(form, ['form-request', 'api-key-access'], get);
    return <Form form={form} layout="vertical" className="max-w-3xl" onFinish={values => {if (canEdit) return set(values);}}>
        <Form.Item name="api-key-access-enabled" valuePropName="checked" label={t('api_access.enable')} extra={t('api_access.enable_tip')}>
            <Switch disabled={!canEdit || query.isPending || query.isError}/>
        </Form.Item>
        {canEdit && <Button type="primary" htmlType="submit" disabled={!canEdit || query.isPending || query.isError}>{t('actions.save')}</Button>}
    </Form>;
};
export default SecurityAPIAccessSetting;
