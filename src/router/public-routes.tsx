import {lazy} from 'react';
import {publicPaths} from '@/hook/license-public-path';
import type {RouteObject} from 'react-router-dom';

const SetupPage = lazy(() => import("@/pages/identity/SetupPage"));
const LoginPage = lazy(() => import("@/pages/account/LoginPage"));
const AccessDeniedPage = lazy(() => import("@/pages/identity/AccessDeniedPage"));
const WechatWorkCallback = lazy(() => import("@/pages/account/WechatWorkCallback"));
const OidcCallback = lazy(() => import("@/pages/account/OidcCallback"));
const OidcServerConsent = lazy(() => import("@/pages/account/OidcServerConsent"));
const OAuthConsent = lazy(() => import("@/pages/account/OAuthConsent"));
const AssetAuthorizationPage = lazy(() => import("@/pages/access/AssetAuthorizationPage"));

export const publicRoutes: RouteObject[] = [
    {path: publicPaths.setup, element: <SetupPage/>},
    {path: publicPaths.login, element: <LoginPage/>},
    {path: publicPaths.accessDenied, element: <AccessDeniedPage/>},
    {path: publicPaths.wechatCallback, element: <WechatWorkCallback/>},
    {path: publicPaths.oidcCallback, element: <OidcCallback/>},
    {path: publicPaths.oidcConsent, element: <OidcServerConsent/>},
    {path: publicPaths.oauthConsent, element: <OAuthConsent/>},
    {path: publicPaths.assetAuthorization, element: <AssetAuthorizationPage/>},
];
