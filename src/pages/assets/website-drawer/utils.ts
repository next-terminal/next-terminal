import type {WebsitePublicRuleGroup} from "./types";

export const parseURL = (url: string) => {
    const parsedURL = new URL(url);
    const scheme = parsedURL.protocol.replace(':', '');
    const host = parsedURL.hostname;
    const port = parsedURL.port || (scheme === 'http' ? '80' : scheme === 'https' ? '443' : '');

    return { scheme, host, port };
};

export const normalizePublicIPRules = (ipRules?: string): string => {
    if (!ipRules) {
        return '';
    }

    return ipRules
        .split(/[,;\r\n]+/)
        .map(item => item.trim())
        .filter(Boolean)
        .join('\n');
};

const hasValues = (values?: string[]) => values?.some(value => value.trim());

export const hasPublicGroupConditions = (group: WebsitePublicRuleGroup): boolean => Boolean(
    group.ip?.trim() || hasValues(group.ipSetIds) || hasValues(group.countries) ||
    hasValues(group.provinces) || hasValues(group.cities) ||
    hasValues(group.headerWhitelist) || hasValues(group.pathWhitelist)
);

export const hasPublicGroupGeo = (group: WebsitePublicRuleGroup): boolean => Boolean(
    hasValues(group.countries) || hasValues(group.provinces) || hasValues(group.cities)
);

export const normalizePublicRuleGroups = (groups: WebsitePublicRuleGroup[] = []): WebsitePublicRuleGroup[] =>
    groups.map(group => ({...group, ip: normalizePublicIPRules(group.ip)}));
