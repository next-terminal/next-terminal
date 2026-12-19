import type {AccountInfo} from '@/api/account-api';

type SecurityStatus = Pick<AccountInfo, 'requiredAction' | 'forceTotpEnabled' | 'enabledTotp' | 'needChangePassword'>;

export function accountAction(account: SecurityStatus) {
    if (account.requiredAction) return account.requiredAction;

    // 滚动升级期间兼容尚未返回 requiredAction 的服务端。
    if (account.forceTotpEnabled && !account.enabledTotp) return 'bind-totp';
    return account.needChangePassword ? 'change-password' : 'none';
}
