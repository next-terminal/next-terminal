import {createContext, useContext} from 'react';
import {useQuery} from '@tanstack/react-query';
import {retryInitialization} from '@/query-client';
import licenseApi, {SimpleLicense} from '@/api/license-api';

export function useLicenseQuery(enabled: boolean) {
    return useQuery({
        queryKey: ['simpleLicense'],
        queryFn: licenseApi.getSimpleLicense,
        enabled,
        retry: retryInitialization,
        staleTime: 5 * 60_000,
        gcTime: 10 * 60_000,
    });
}

interface LicenseContextValue {
    license: SimpleLicense;
    isLoading: boolean;
    isError: boolean;
    refetch: () => void;
}

// 公开页面和分享会话不获取当前账号的许可证。
const LicenseContext = createContext<LicenseContextValue>({
    license: new SimpleLicense('free'),
    isLoading: false,
    isError: false,
    refetch: () => {},
});

export const LicenseProvider = LicenseContext.Provider;

export function useLicense() {
    return useContext(LicenseContext);
}
