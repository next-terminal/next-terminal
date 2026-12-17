import {Button} from 'antd';
import {XCircle} from 'lucide-react';
import {useTranslation} from 'react-i18next';

export interface GuacamoleStatus {
    code?: number;
    message?: string;
}

interface ErrorAlertProps {
    status?: GuacamoleStatus;
    sessionId?: string;
    onReconnect?: () => void;
}

// Guacamole also maps abnormal WebSocket closures to UPSTREAM_NOT_FOUND (519).
const UPSTREAM_NOT_FOUND = 0x0207;

export const ErrorAlert = ({status, sessionId, onReconnect}: ErrorAlertProps) => {
    const {t} = useTranslation();

    const code = status?.code;
    const hasCode = typeof code === 'number' && Number.isFinite(code) && code !== 0;
    const message = status?.message?.trim();
    const unreachable = code === UPSTREAM_NOT_FOUND;
    const title = unreachable
        ? t('access.guacamole.interrupted_title')
        : hasCode || message
            ? t('access.guacamole.error_title')
            : t('guacamole.state.disconnected');

    return (
        <div className="max-w-md w-full bg-[#1E1E1E] border border-red-600 rounded-2xl p-6 shadow-2xl flex flex-col gap-3">
            <div role="alert" className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                    <XCircle aria-hidden className="text-red-500 w-7 h-7 shrink-0"/>
                    <h2 className="text-red-400 text-2xl font-bold leading-snug">{title}</h2>
                </div>
                {unreachable && (
                    <p className="text-sm text-gray-200">
                        {t(onReconnect ? 'access.guacamole.interrupted_retry' : 'access.guacamole.interrupted_help')}
                    </p>
                )}
            </div>

            {(hasCode || message || sessionId) && (
                <details className="text-sm text-gray-300">
                    <summary className="cursor-pointer">{t('access.guacamole.diagnostics')}</summary>
                    <dl className="mt-2 space-y-1 break-words">
                        {hasCode && (
                            <div>
                                <dt className="inline font-semibold">{t('access.guacamole.code')}</dt>
                                <dd className="ml-2 inline">{code}</dd>
                            </div>
                        )}
                        {message && (
                            <div>
                                <dt className="inline font-semibold">{t('access.guacamole.message')}</dt>
                                <dd className="ml-2 inline whitespace-pre-wrap">{message}</dd>
                            </div>
                        )}
                        {sessionId && (
                            <div>
                                <dt className="inline font-semibold">{t('access.guacamole.session_id')}</dt>
                                <dd className="ml-2 inline break-all">{sessionId}</dd>
                            </div>
                        )}
                    </dl>
                </details>
            )}

            {onReconnect && (
                <div className="self-end">
                    <Button type="primary" onClick={onReconnect}>
                        {t('assets.resize_methods.reconnect')}
                    </Button>
                </div>
            )}
        </div>
    );
};
