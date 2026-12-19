import '@/App.css';
import '@/react-i18next/i18n';
import {Suspense, useEffect} from 'react';
import {RouterProvider} from 'react-router-dom';
import eventEmitter from '@/api/core/event-emitter';
import {baseUrl} from '@/api/core/requests';
import {useTranslation} from 'react-i18next';
import {App as AntdApp} from 'antd';
import Landing from '@/components/Landing';
import {router} from '@/router';

function App() {
    const {t} = useTranslation();
    const {message} = AntdApp.useApp();

    useEffect(() => {
        let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
        if (!link) {
            link = document.createElement('link');
            link.rel = 'icon';
            document.getElementsByTagName('head')[0].appendChild(link);
        }
        link.href = `${baseUrl()}/logo`;
    }, []);

    useEffect(() => {
        const redirect = (url: string) => window.location.replace(url);
        const showError = (code: number, detail: string) => {
            const key = `errors.${code}`;
            const title = t(key, {defaultValue: detail});
            message.error(detail && title !== detail ? (
                <div>
                    <div>{title}</div>
                    <details style={{textAlign: 'left', marginTop: 4}}>
                        <summary>{t('actions.detail')}</summary>
                        <div style={{whiteSpace: 'pre-wrap', overflowWrap: 'anywhere'}}>{detail}</div>
                    </details>
                </div>
            ) : title);
        };
        eventEmitter.on('API:REDIRECT', redirect);
        eventEmitter.on('API:VALIDATE_ERROR', showError);
        return () => {
            eventEmitter.off('API:REDIRECT', redirect);
            eventEmitter.off('API:VALIDATE_ERROR', showError);
        };
    }, [message, t]);

    return (
        <Suspense fallback={<Landing fullPage/>}>
            <RouterProvider router={router}/>
        </Suspense>
    );
}

export default App
