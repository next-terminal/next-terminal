import {lazy} from 'react';
import type {RouteObject} from 'react-router-dom';

const UserLayout = lazy(() => import("@/layout/UserLayout"));
const FacadePage = lazy(() => import("@/pages/facade/AssetFacadePage.tsx"));
const DatabaseAssetFacadePage = lazy(() => import("@/pages/facade/DatabaseAssetFacadePage"));
const WebsiteFacadePage = lazy(() => import("@/pages/facade/WebsiteFacadePage"));
const SnippetUserPage = lazy(() => import("@/pages/facade/SnippetUserPage"));
const UserInfoPage = lazy(() => import("@/pages/facade/UserInfoPage"));
const DatabaseWorkOrderUserPage = lazy(() => import("@/pages/facade/DatabaseWorkOrderUserPage"));
const AccessRequestUserPage = lazy(() => import("@/pages/facade/AccessRequestUserPage"));

export const userRoutes: RouteObject[] = [
    {
        element: <UserLayout/>,
        children: [
            {path: "/x-asset", element: <FacadePage/>},
            {path: "/x-database-asset", element: <DatabaseAssetFacadePage/>},
            {path: "/x-website", element: <WebsiteFacadePage/>},
            {path: "/x-snippet", element: <SnippetUserPage/>},
            {path: "/x-info", element: <UserInfoPage/>},
            {path: "/x-db-work-order", element: <DatabaseWorkOrderUserPage/>},
            {path: "/x-access-request", element: <AccessRequestUserPage/>},
        ],
    },
];
