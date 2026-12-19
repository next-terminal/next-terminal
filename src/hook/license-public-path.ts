// 无需许可证信息的登录、错误展示和授权流程页面。
// 授权流程的业务接口仍按各自规则校验登录状态。
export const publicPaths = {
    login: '/login',
    setup: '/setup',
    accessDenied: '/access-denied',
    wechatCallback: '/wechat-work/callback',
    oidcCallback: '/oidc/callback',
    oidcConsent: '/oidc/server/consent',
    oauthConsent: '/oauth/consent',
    assetAuthorization: '/asset-authorization',
} as const;

const PUBLIC_PATHS = Object.values(publicPaths);

export const isLicensePublicPath = (pathname: string, search: string) => {
    if (PUBLIC_PATHS.some(path => pathname === path || pathname.startsWith(`${path}/`))) {
        return true;
    }

    // 分享页通过分享令牌访问会话，无需获取登录账号的许可证信息。
    // 令牌有效性与会话权限仍由后端校验。
    return (pathname === '/terminal' || pathname === '/graphics')
        && !!new URLSearchParams(search).get('sharerToken');
};
