import {Navigate} from 'react-router-dom';
import {useCurrentUser} from '@/hook/use-current-user';
import {isMobileByMediaQuery} from '@/utils/utils';

export default function RedirectPage() {
    const {data} = useCurrentUser();
    const showPortal = isMobileByMediaQuery() || data?.type === 'user';
    return <Navigate replace to={showPortal ? '/x-asset' : '/dashboard'}/>;
}
