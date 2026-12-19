import {useQuery} from '@tanstack/react-query';
import accountApi from '@/api/account-api';
import {currentUserKey, retryInitialization} from '@/query-client';

export function useCurrentUser(enabled = true) {
    return useQuery({
        queryKey: currentUserKey,
        queryFn: () => accountApi.getUserInfo({errorMode: 'redirect-only'}),
        retry: retryInitialization,
        enabled,
        staleTime: 60_000,
    });
}
