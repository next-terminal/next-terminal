import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import {queryClient} from './query-client';
import {QueryClientProvider} from "@tanstack/react-query";
import relativeTime from 'dayjs/plugin/relativeTime';
import dayjs from "dayjs";
import {UploadManagerProvider} from "@/pages/access/upload/UploadManagerProvider";
import {App as AntdApp} from "antd";

let preloadReloadScheduled = false;
window.addEventListener('vite:preloadError', () => {
    if (preloadReloadScheduled) return;

    const key = 'next-terminal:route-load-reload';
    const now = Date.now();
    try {
        const recentReloads = (sessionStorage.getItem(key) ?? '').split(',')
            .map(Number)
            .filter(timestamp => timestamp > now - 60_000 && timestamp <= now);
        if (recentReloads.length >= 3) return;

        sessionStorage.setItem(key, [...recentReloads, now].join(','));
    } catch {
        // 无法跨刷新记录次数时，交给原有错误处理，避免刷新循环。
        return;
    }

    preloadReloadScheduled = true;
    window.location.reload();
});

// 启用 relativeTime 插件
dayjs.extend(relativeTime);

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
    <AntdApp>
        <QueryClientProvider client={queryClient}>
            <UploadManagerProvider>
                <App/>
            </UploadManagerProvider>
        </QueryClientProvider>
    </AntdApp>
)
