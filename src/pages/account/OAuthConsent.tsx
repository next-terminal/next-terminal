import React, {useState} from 'react';
import {Alert, Avatar, Button, Card, Result, Space, Spin, Typography} from 'antd';
import {CheckCircleOutlined, CloseCircleOutlined, SafetyOutlined, UserOutlined} from '@ant-design/icons';
import {useNavigate, useSearchParams} from 'react-router-dom';
import accountApi from '@/api/account-api';
import {useTranslation} from "react-i18next";
import {useMutation, useQuery} from '@tanstack/react-query';

const {Title, Text} = Typography;

const OAuthConsent: React.FC = () => {
    const {t} = useTranslation();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const authorizeId = searchParams.get('authorize_id') || '';
    const [completedResult, setCompletedResult] = useState<'approved' | 'denied' | null>(null);

    const consentQuery = useQuery({
        queryKey: ['oauth-consent', authorizeId],
        queryFn: async () => {
            const [data, userInfo] = await Promise.all([
                accountApi.getOAuthConsentPage(authorizeId),
                accountApi.getUserInfo(),
            ]);
            return {data, userInfo};
        },
        enabled: !!authorizeId,
    });

    const submitMutation = useMutation({
        mutationFn: (approve: boolean) => accountApi.submitOAuthConsent(authorizeId, approve),
        onSuccess: (result, approve) => {
            if (result && result.redirectUrl) {
                window.location.replace(result.redirectUrl);
            } else if (result && result.completed) {
                setCompletedResult(result.approved ?? approve ? 'approved' : 'denied');
            } else {
                navigate('/');
            }
        },
    });

    const data = consentQuery.data?.data;
    const userInfo = consentQuery.data?.userInfo;

    if (completedResult) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gray-100 p-4">
                <Card className="w-full shadow-md" style={{maxWidth: 460}}>
                    <Result
                        status={completedResult === 'approved' ? 'success' : 'info'}
                        title={t(completedResult === 'approved'
                            ? 'account.oauth_consent.approved_title'
                            : 'account.oauth_consent.denied_title')}
                        subTitle={t(completedResult === 'approved'
                            ? 'account.oauth_consent.approved_subtitle'
                            : 'account.oauth_consent.denied_subtitle')}
                    />
                </Card>
            </div>
        );
    }

    if (consentQuery.isLoading) {
        return (
            <div className="flex justify-center items-center min-h-screen p-4">
                <Spin size="large" description={t('general.loading')}/>
            </div>
        );
    }

    if (!authorizeId || consentQuery.isError || !data) {
        return (
            <div className="flex justify-center items-center min-h-screen p-4">
                <div style={{maxWidth: 400, width: '100%'}}>
                    <Alert
                        title={t('general.error')}
                        description={t('account.oauth_consent.load_error')}
                        type="error"
                        showIcon
                    />
                </div>
            </div>
        );
    }

    const callbackHost = (() => {
        if (!data.callback) {
            return '';
        }
        try {
            return new URL(data.callback).host;
        } catch {
            return data.callback;
        }
    })();

    const renderScopeLabel = (key: string) => {
        switch (key) {
            case 'account.read':
                return t('account.oauth_consent.scope.account.read');
            case 'ssh_keys.manage':
                return t('account.oauth_consent.scope.ssh_keys.manage');
            case 'assets.read':
                return t('account.oauth_consent.scope.assets.read');
            case 'snippets.read':
                return t('account.oauth_consent.scope.snippets.read');
            case 'token.revoke_self':
                return t('account.oauth_consent.scope.token.revoke_self');
            default:
                return key;
        }
    };

    return (
        <div className="flex justify-center items-center min-h-screen bg-gray-100 p-4">
            <Card
                className="w-full shadow-md"
                style={{maxWidth: 460}}
                styles={{body: {padding: '24px'}}}
            >
                <div className="text-center mb-5">
                    <Title level={3} className="mt-3 mb-1">
                        {t('account.oauth_consent.title')}
                    </Title>
                    <Text type="secondary" className="text-[13px]">
                        {t('account.oauth_consent.subtitle', {name: data.name})}
                    </Text>
                </div>

                <div className="flex flex-col gap-4">
                    {userInfo && (
                        <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                            <div className="flex items-center gap-2.5">
                                <Avatar size={40} icon={<UserOutlined/>} className="bg-blue-500 flex-shrink-0"/>
                                <div className="flex-1 min-w-0">
                                    <Text type="secondary" className="text-xs block mb-0.5">
                                        {t('account.oidc_consent.current_account')}
                                    </Text>
                                    <Text strong className="text-sm block">
                                        {userInfo.nickname || userInfo.username}
                                    </Text>
                                </div>
                            </div>
                        </div>
                    )}

                    {data.userCode ? (
                        <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-center">
                            <Text type="secondary" className="text-xs block mb-1">
                                {t('account.oauth_consent.user_code_label')}
                            </Text>
                            <div className="font-mono text-xl font-semibold tracking-widest text-blue-700">
                                {data.userCode}
                            </div>
                            <Text type="secondary" className="text-xs block mt-1">
                                {t('account.oauth_consent.user_code_hint')}
                            </Text>
                        </div>
                    ) : callbackHost ? (
                        <div>
                            <Alert
                                title={
                                    <span className="text-[13px]">
                                        <strong>{data.name}</strong> {t('account.oauth_consent.request_access', {host: callbackHost})}
                                    </span>
                                }
                                type="info"
                                showIcon
                            />
                        </div>
                    ) : null}

                    <div>
                        <Text strong className="block mb-3 text-sm">
                            {t('account.oauth_consent.requested_scopes')}
                        </Text>
                        <Space orientation="vertical" className="w-full" size={8}>
                            {data.scopes.map((scope) => (
                                <div key={scope.key} className="flex items-start gap-2 px-1">
                                    <SafetyOutlined className="text-blue-500 mt-1"/>
                                    <div className="text-[13px]">
                                        {renderScopeLabel(scope.key)}
                                    </div>
                                </div>
                            ))}
                        </Space>
                    </div>

                    <div>
                        <Alert
                            title={
                                <span className="text-xs">
                                    {t('account.oauth_consent.warning', {name: data.name})}
                                </span>
                            }
                            type="warning"
                            showIcon={false}
                        />
                    </div>

                    <Space className="w-full justify-end" size="middle">
                        <Button
                            icon={<CloseCircleOutlined/>}
                            onClick={() => submitMutation.mutate(false)}
                            disabled={submitMutation.isPending}
                        >
                            {t('account.oauth_consent.deny')}
                        </Button>
                        <Button
                            type="primary"
                            icon={<CheckCircleOutlined/>}
                            onClick={() => submitMutation.mutate(true)}
                            loading={submitMutation.isPending}
                        >
                            {t('account.oauth_consent.allow')}
                        </Button>
                    </Space>
                </div>
            </Card>
        </div>
    );
};

export default OAuthConsent;
