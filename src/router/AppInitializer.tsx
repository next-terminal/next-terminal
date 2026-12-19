import {Button, Result} from 'antd';
import {Outlet, useLocation} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import Landing from '@/components/Landing';
import {LicenseProvider, useLicenseQuery} from '@/hook/LicenseContext';
import {isLicensePublicPath} from '@/hook/license-public-path';
import {useCurrentUser} from '@/hook/use-current-user';
import {AccountSecurityGuard} from './AccountSecurityGuard';
import {accountAction} from './account-action';

function InitializationError({account = false, retry}: {account?: boolean; retry: () => void}) {
    const {t} = useTranslation();
    return (
        <div className="grid min-h-dvh place-items-center">
            <Result
                status="error"
                title={t(account ? 'account.profile_details.load_failed' : 'settings.license.load_error.title')}
                subTitle={account ? undefined : t('settings.license.load_error.description')}
                extra={<Button type="primary" onClick={() => retry()}>{t('actions.retry')}</Button>}
            />
        </div>
    );
}

export function AppInitializer({mode}: {mode: 'workspace' | 'access'}) {
    const {pathname, search} = useLocation();
    const workspace = mode === 'workspace';
    const shared = !workspace && isLicensePublicPath(pathname, search);
    const user = useCurrentUser(workspace);
    const license = useLicenseQuery(!shared);

    if (shared) return <Outlet/>;

    if (workspace) {
        if (user.isPending) return <Landing fullPage/>;
        const action = user.data && accountAction(user.data);
        // 绑定成功后若刷新失败，允许重试，不再展示旧的绑定表单。
        if (!action || (user.isError && action !== 'none')) {
            return <InitializationError account retry={user.refetch}/>;
        }
        if (action !== 'none') return <AccountSecurityGuard action={action}/>;
    }

    if (!license.data) {
        return license.isError ? <InitializationError retry={license.refetch}/> : <Landing fullPage/>;
    }

    return (
        <LicenseProvider value={{
            license: license.data,
            isLoading: false,
            isError: license.isError,
            refetch: license.refetch,
        }}>
            <Outlet/>
        </LicenseProvider>
    );
}
