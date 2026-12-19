import {QueryClient} from '@tanstack/react-query';

export const currentUserKey = ['account', 'current'] as const;

// 仅对暂时性失败重试一次。客户端错误由路由处理或显示重试入口。
export function retryInitialization(failureCount: number, error: Error) {
    const status = 'status' in error ? Number(error.status) : 0;
    return failureCount === 0 && (!status || status >= 500);
}

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: (failureCount, error: any) => {
                // 对于 401 和 418 错误，不进行重试
                if (error?.status === 401 || error?.status === 418) {
                    return false;
                }
                // 其他错误最多重试 3 次
                return failureCount < 3;
            },
            refetchOnWindowFocus: false,
        },
    },
});
