import assert from 'node:assert/strict';
import test from 'node:test';
import {accountAction} from '../src/router/account-action.ts';

const pending = {forceTotpEnabled: true, enabledTotp: false, needChangePassword: true};

test('优先采用当前会话的安全要求，避免对上游已验证账号重复要求绑定', () => {
    for (const requiredAction of ['none', 'bind-totp', 'change-password', 'reauthenticate']) {
        assert.equal(accountAction({...pending, requiredAction}), requiredAction);
    }
});

test('兼容旧版账号接口，先绑定 OTP 再修改密码', () => {
    assert.equal(accountAction(pending), 'bind-totp');
    assert.equal(accountAction({...pending, enabledTotp: true}), 'change-password');
    assert.equal(accountAction({...pending, enabledTotp: true, needChangePassword: false}), 'none');
});
