import {useState} from 'react';
import {Button, Form, Image, Input, Typography} from "antd";
import {useTranslation} from "react-i18next";
import {useLicense} from "@/hook/LicenseContext";
import Disabled from "@/components/Disabled";
import {Upload as UploadIcon} from 'lucide-react';
import {useFormRequest} from "@/hook/use-antd-form-query";
import {SettingProps} from "./SettingPage";

const {Text} = Typography;

const SystemBasicSetting = ({
                                get,
                                set
                            }: SettingProps) => {
    const {t} = useTranslation();
    const [logo, setLogo] = useState<string>();
    const [form] = Form.useForm();
    const {license} = useLicense();

    const wrapGet = async () => {
        const values = await get();
        setLogo(values['system-logo']);
        return values;
    };

    const wrapSet = (values: any) => {
        values['system-logo'] = logo;
        return set(values);
    };

    const handleUploadRequest = ({
                                     file,
                                     onSuccess
                                 }: any) => {
        const reader = new FileReader();
        if (file) {
            reader.readAsDataURL(file);
            reader.onloadend = function () {
                const imgBase64 = reader.result as string;
                onSuccess(imgBase64);
            };
        }
    };

    const fileInputChange = (event: any) => {
        const file = event.target.files[0];
        handleUploadRequest({
            file,
            onSuccess: (imgBase64: string) => {
                setLogo(imgBase64);
                form.setFieldValue('system-logo', imgBase64);
            }
        });
    };

    useFormRequest(form, ["form-request", "web/src/pages/sysconf/SystemBasicSetting.tsx"], wrapGet, true);

    return <Form form={form} onFinish={wrapSet} layout="vertical">
        <Disabled feature="branding" disabled={!license.hasPremiumFeatures()}>
            <div className="w-full max-w-3xl">
                <Form.Item name="system-logo" label={t('settings.system.logo')} rules={[{
                    required: true
                }]}>
                    <div>
                        <input id="system-logo-file" type="file" accept=".png,.jpg,.jpeg" style={{
                            display: "none"
                        }} onChange={fileInputChange}/>
                        <button type="button"
                                aria-label={t('settings.system.logo')}
                                onClick={() => document.getElementById('system-logo-file')?.click()}
                                className="flex h-16 w-16 items-center justify-center rounded-md border border-dashed border-gray-300 p-1 cursor-pointer hover:border-blue-400 transition-colors">
                            {logo ? <Image width={56} height={56} style={{objectFit: 'contain'}} src={logo}
                                           alt={t('settings.system.logo')} preview={false}/> :
                                <div className="flex flex-col items-center gap-1 text-gray-400">
                                    <UploadIcon size={16}/>
                                    <Text type="secondary" className="text-xs">{t('general.upload')}</Text>
                                </div>}
                        </button>
                    </div>
                </Form.Item>
                <Form.Item name="system-name" label={t('settings.system.name')} rules={[{
                    required: true
                }]}>
                    <Input/>
                </Form.Item>
                <Form.Item name="system-copyright" label={t('settings.system.copyright')} rules={[{
                    required: true
                }]}>
                    <Input/>
                </Form.Item>
                <Form.Item name="system-icp" label={t('settings.system.icp')}>
                    <Input/>
                </Form.Item>
                <Form.Item name="system-public-security-filing" label={t('settings.system.public_security_filing')}>
                    <Input/>
                </Form.Item>
                <Form.Item>
                    <Button type="primary" htmlType="submit">{t("actions.save")}</Button>
                </Form.Item>
            </div>
        </Disabled>
    </Form>;
};

export default SystemBasicSetting;
