import {useQuery} from '@tanstack/react-query';
import brandingApi from '@/api/branding-api';

export function useBranding() {
    return useQuery({
        queryKey: ['branding'],
        queryFn: brandingApi.getBranding,
        staleTime: 5 * 60_000,
    });
}
