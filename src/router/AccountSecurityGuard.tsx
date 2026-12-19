import {lazy} from 'react';
import {App, Button, ConfigProvider} from 'antd';
import {useMutation} from '@tanstack/react-query';
import {useTranslation} from 'react-i18next';
import accountApi, {type AccountInfo} from '@/api/account-api';
import {translateI18nToAntdLocale} from '@/helper/lang';
import {useNTTheme} from '@/hook/use-theme';

const OTP = lazy(() => import('@/pages/account/OTP'));
const ChangePassword = lazy(() => import('@/pages/account/ChangePassword'));

type RequiredAction = Exclude<AccountInfo['requiredAction'], 'none' | undefined>;

const messages = {
    'bind-totp': 'account.otp_required',
    'change-password': 'general.password_expired',
    'reauthenticate': 'account.otp_session_changed',
} as const;

export function AccountSecurityGuard({action}: {action: RequiredAction}) {
    const {t, i18n} = useTranslation();
    const [theme] = useNTTheme();
    const logout = useMutation({
        mutationFn: accountApi.logout,
        onSuccess: () => window.location.replace('/login'),
    });

    // 保留原始 URL。完成绑定并刷新账号后，原页面自动继续加载。
    return (
        <ConfigProvider theme={{algorithm: theme.algorithm}} locale={translateI18nToAntdLocale(i18n.language)}>
            <App>
                <main className="grid min-h-dvh place-items-center p-4" style={{backgroundColor: theme.backgroundColor}}>
                    <section className="w-full max-w-3xl">
                        <div className="mb-6 flex items-center justify-between gap-4">
                            <h1 className="text-lg font-semibold">{t(messages[action])}</h1>
                            <Button loading={logout.isPending} onClick={() => logout.mutate()}>{t('account.logout')}</Button>
                        </div>
                        {action === 'bind-totp' && <OTP/>}
                        {action === 'change-password' && <ChangePassword/>}
                    </section>
                </main>
            </App>
        </ConfigProvider>
    );
}
