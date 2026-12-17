import {useNTTheme} from '@/hook/use-theme';
import {Alert, App, ConfigProvider, Result, Spin, theme} from 'antd';
import {useMutation, useQuery} from '@tanstack/react-query';
import {useSearchParams} from 'react-router-dom';
import {useState} from 'react';
import {useTranslation} from 'react-i18next';
import MultiFactorAuthentication from '@/pages/account/MultiFactorAuthentication';
import portalApi from '@/api/portal-api';

const AssetAuthorizationPage = () => {
    const [config] = useNTTheme();
    return (
        <ConfigProvider theme={{algorithm: config.algorithm}}>
            <App>
                <AssetAuthorizationContent/>
            </App>
        </ConfigProvider>
    );
};

const AssetAuthorizationContent = () => {
    const {token} = theme.useToken();
    const pageStyle = {backgroundColor: token.colorBgLayout};
    const {t} = useTranslation();
    const {message} = App.useApp();
    const [searchParams] = useSearchParams();
    const authorizeId = searchParams.get('authorize_id') ?? '';
    const [open, setOpen] = useState(true);
    const [completedState, setCompletedState] = useState<'approved' | 'denied' | null>(null);

    const authorizationQuery = useQuery({
        queryKey: ['asset-authorization', authorizeId],
        queryFn: () => portalApi.getAssetAuthorization(authorizeId),
        enabled: authorizeId !== '',
        retry: false,
    });

    const completeMutation = useMutation({
        mutationFn: (securityToken: string) => portalApi.completeAssetAuthorization(authorizeId, securityToken),
        onSuccess: (result) => {
            if (result.redirectUrl) {
                window.location.replace(result.redirectUrl);
            } else {
                setCompletedState('approved');
            }
        },
        onError: (error: Error) => {
            sessionStorage.removeItem('securityToken');
            message.error(error.message || t('general.failed'));
            setOpen(true);
        },
    });

    const cancelMutation = useMutation({
        mutationFn: () => portalApi.cancelAssetAuthorization(authorizeId),
        onSuccess: (result) => {
            if (result.redirectUrl) {
                window.location.replace(result.redirectUrl);
            } else {
                setCompletedState('denied');
            }
        },
        onError: (error: Error) => {
            message.error(error.message || t('general.failed'));
            setOpen(true);
        },
    });

    if (completedState) {
        return (
            <div className="flex min-h-screen items-center justify-center p-4" style={pageStyle}>
                <Result
                    status={completedState === 'approved' ? 'success' : 'info'}
                    title={t(completedState === 'approved'
                        ? 'account.oauth_consent.approved_title'
                        : 'account.oauth_consent.denied_title')}
                    subTitle={t(completedState === 'approved'
                        ? 'account.oauth_consent.approved_subtitle'
                        : 'account.oauth_consent.denied_subtitle')}
                />
            </div>
        );
    }

    if (!authorizeId || authorizationQuery.isError) {
        return (
            <div className="flex min-h-screen items-center justify-center p-4" style={pageStyle}>
                <div className="w-full max-w-md">
                    <Alert type="error" showIcon title={t('general.error')} description={t('general.failed')}/>
                </div>
            </div>
        );
    }

    if (authorizationQuery.isLoading) {
        return <div className="flex min-h-screen items-center justify-center"><Spin size="large"/></div>;
    }

    return (
        <div className="flex min-h-screen items-center justify-center p-4" style={pageStyle}>
            <Result
                status="info"
                title={t('account.mfa')}
                subTitle={authorizationQuery.data?.protocol.toUpperCase()}
                extra={(completeMutation.isPending || cancelMutation.isPending) && <Spin/>}
            />
            <MultiFactorAuthentication
                open={open}
                handleOk={(securityToken) => {
                    setOpen(false);
                    completeMutation.mutate(securityToken);
                }}
                handleCancel={() => {
                    setOpen(false);
                    cancelMutation.mutate();
                }}
            />
        </div>
    );
};

export default AssetAuthorizationPage;
