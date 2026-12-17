import isFQDN from 'validator/lib/isFQDN.js';
import isIP from 'validator/lib/isIP.js';
import {toASCII} from 'tr46';

// 与后端保持相同的域名格式规则；不查询 DNS 或限制公共后缀。
export function isValidWebsiteDomain(value: string): boolean {
    const domain = value.trim().replace(/\.$/, '');
    const wildcard = domain.startsWith('*.');
    const hostname = wildcard ? domain.slice(2) : domain;
    const ascii = toASCII(hostname, {
        checkBidi: true,
        checkHyphens: true,
        checkJoiners: true,
        useSTD3ASCIIRules: true,
        verifyDNSLength: true,
    });
    if (!ascii || ascii.length > 253 || isIP(ascii)) {
        return false;
    }
    if (wildcard && !ascii.includes('.')) {
        return false;
    }
    return isFQDN(ascii, {
        require_tld: false,
        allow_numeric_tld: true,
        allow_underscores: false,
        allow_trailing_dot: false,
    });
}
