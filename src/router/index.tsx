import {lazy} from 'react';
import {createBrowserRouter} from 'react-router-dom';
import RedirectPage from '@/layout/RedirectPage';
import {AppInitializer} from './AppInitializer';
import {accessRoutes} from './access-routes';
import {managerRoutes} from './manager-routes';
import {publicRoutes} from './public-routes';
import {userRoutes} from './user-routes';

const ErrorPage = lazy(() => import('@/components/ErrorPage'));

export const router = createBrowserRouter([
    ...publicRoutes,
    {
        element: <AppInitializer mode="access"/>,
        children: accessRoutes,
    },
    {
        element: <AppInitializer mode="workspace"/>,
        children: [
            {path: "/", element: <RedirectPage/>, errorElement: <ErrorPage/>},
            ...userRoutes,
            ...managerRoutes,
        ],
    },
]);
