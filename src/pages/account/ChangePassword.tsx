import {useState} from 'react';
import {App, Button, Form, Input, Typography, type FormItemProps} from "antd";
import accountApi from "../../api/account-api";
import {useTranslation} from "react-i18next";
import {useQuery} from "@tanstack/react-query";
import {useCurrentUser} from "@/hook/use-current-user";
import {EyeInvisibleOutlined, EyeTwoTone} from '@ant-design/icons';

const {Title} = Typography;
type ValidateStatus = FormItemProps['validateStatus'];

const ChangePassword = () => {

    let {t} = useTranslation();
    const {message} = App.useApp();
    let [newPassword1, setNewPassword1] = useState('');
    let [newPassword2, setNewPassword2] = useState('');
    let [newPasswordStatus, setNewPasswordStatus] = useState<ValidateStatus>();
    let [error, setError] = useState<string>('');
    const {data: currentUser} = useCurrentUser();

    let passwordPolicyQuery = useQuery({
        queryKey: ['get-password-policy'],
        queryFn: accountApi.getPasswordPolicy,
    });

    /**
     * @param newPassword
     */
    const passwordPolicyCheck = (newPassword: string) => {
        let policy = passwordPolicyQuery.data;
        if (!policy) {
            return '';
        }
        if (newPassword.length < policy.minLength) {
            return t('settings.security.password.too_short', {minLength: policy.minLength});
        }
        if (policy.minCharacterType > 0) {
            let characterType = 0;
            if (newPassword.match(/[0-9]/)) {
                characterType++;
            }
            if (newPassword.match(/[a-z]/)) {
                characterType++;
            }
            if (newPassword.match(/[A-Z]/)) {
                characterType++;
            }
            if (/[~!@#$%^&*()_+\-={}\[\]|:;"'<>,.?\/]/.test(newPassword)) {
                characterType++;
            }
            if (characterType < policy.minCharacterType) {
                return t('settings.security.password.too_simple', {count: policy.minCharacterType});
            }
        }
        if (policy.mustNotContainUsername && currentUser && newPassword.includes(currentUser.username)) {
            return t('settings.security.password.cannot_contain_username');
        }

        // 判断一个字符串是否是回文
        function isPalindrome(s: string): boolean {
            for (let i = 0; i < s.length / 2; i++) {
                if (s[i] !== s[s.length - i - 1]) {
                    return false;
                }
            }
            return true;
        }

        if (policy.mustNotBePalindrome && isPalindrome(newPassword)) {
            return t('settings.security.password.cannot_be_palindrome');
        }
        return '';
    }

    const onNewPasswordChange = (event: any) => {
        setNewPassword1(event.target.value);
        setNewPasswordStatus(validateNewPassword(event.target.value, newPassword2));

        let error = passwordPolicyCheck(event.target.value);
        setError(error);
    }

    const onNewPassword2Change = (value: any) => {
        setNewPassword2(value.target.value);
        setNewPasswordStatus(validateNewPassword(newPassword1, value.target.value));
    }

    const validateNewPassword = (newPassword1: string, newPassword2: string) => {
        if (newPassword2 === newPassword1) {
            return 'success';
        }
        return 'error';
    }

    const changePassword = async (values: any) => {
        await accountApi.changePassword(values);
        message.success(t('general.success'));
        window.location.replace('/login')
    }

    return (
        <div>
            <Title level={5} style={{marginTop: 0}}>{t('account.change.password')}</Title>
            <div style={{margin: 16}}></div>
            <Form name="password"
                  onFinish={changePassword}
                  layout={'vertical'}
            >
                <input type='password' hidden={true} autoComplete='new-password'/>
                {currentUser?.passwordSet && (
                    <Form.Item
                        name="oldPassword"
                        label={t('account.old_password')}
                        rules={[
                            {
                                required: true,
                            },
                        ]}
                    >
                        <Input type='password' style={{width: 240}} placeholder={t('account.enter')}/>
                    </Form.Item>
                )}
                <Form.Item
                    name="newPassword"
                    label={t('identity.user.reset_password.new')}
                    rules={[
                        {
                            required: true,
                        },
                    ]}
                    validateStatus={error != '' ? 'error' : 'success'}
                    help={error}
                >
                    <Input.Password
                        showCount
                        iconRender={(visible) => (visible ? <EyeTwoTone/> : <EyeInvisibleOutlined/>)}
                        onChange={(value) => onNewPasswordChange(value)}
                        style={{width: 240}}
                        placeholder={t('account.enter')}
                    />
                </Form.Item>
                <Form.Item
                    name="newPassword2"
                    label={t('account.confirm_password')}
                    rules={[
                        {
                            required: true,
                        },
                    ]}
                    validateStatus={newPasswordStatus}
                >
                    <Input.Password
                        showCount
                        iconRender={(visible) => (visible ? <EyeTwoTone/> : <EyeInvisibleOutlined/>)}
                        onChange={(value) => onNewPassword2Change(value)}
                        style={{width: 240}}
                        placeholder={t('account.enter')}
                    />
                </Form.Item>
                <Form.Item>
                    <Button disabled={newPasswordStatus !== 'success' || error !== ''}
                            type="primary"
                            htmlType="submit">
                        {t('actions.confirm')}
                    </Button>
                </Form.Item>
            </Form>
        </div>
    );
};

export default ChangePassword;
