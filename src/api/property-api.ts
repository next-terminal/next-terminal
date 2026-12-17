import requests from "./core/requests";
import strings from "../utils/strings";

export interface LatestVersion {
    enabled: boolean;
    currentVersion: string;
    latestVersion: string;
    upgrade: boolean;
    content: string;
}

const booleanKeys = [
    'watermark-content-user-account',
    'watermark-content-asset-username',
    'reverse-proxy-server-auto-tls',
    'reverse-proxy-server-http-redirect-to-https',
    'login-session-count-custom',
    'login-session-browser-close-logout',
    'ssh-server-port-forwarding-enabled',
    'access-require-mfa',
    'access-request-enabled',
    'ssh-server-disable-password-auth',
    'db-proxy-block-dml',
    'mail-use-ssl',
    'mail-insecure-skip-verify',
    'recording-s3-use-ssl',
    'recording-s3-path-style',
    'recording-s3-force-payload-signing',
    'swap-red-blue',
]

export interface ClientIPs {
    direct: string;
    "x-real-ip": string;
    "x-forwarded-for": string;
}

class PropertyApi {
    group = "admin/properties";

    get = async () => {
        let properties = await requests.get(`/${this.group}`);
        for (let key in properties) {
            if (!properties.hasOwnProperty(key)) {
                continue;
            }
            if (properties[key] === '-') {
                properties[key] = '';
            }
            if (key.includes('enable')) {
                properties[key] = strings.isTrue(properties[key]);
            }
            if (key.includes('disable')) {
                properties[key] = strings.isTrue(properties[key]);
            }
            if (booleanKeys.includes(key)) {
                properties[key] = strings.isTrue(properties[key]);
            }
        }
        return properties;
    }

    set = async (values: any, securityToken?: string) => {
        await requests.put<void>(`/${this.group}`, values, {securityToken});
    }

    genRSAPrivateKey = async () => {
        let data = await requests.post(`/${this.group}/gen-rsa-private-key`);
        return data['key'] as string;
    }

    sendMail = async (values: any) => {
        await requests.post<void>(`/${this.group}/send-mail`, values);
    }

    sendSMS = async (values: {phone: string; language: string}) => {
        await requests.post<void>(`/${this.group}/send-sms`, values);
    }

    getLatestVersion = async () => {
        let data = await requests.get(`/${this.group}/latest-version`, {errorMode: 'silent'});
        return data as LatestVersion;
    }

    getClientIPs = async () => {
        let data = await requests.get(`/${this.group}/client-ips`);
        return data as ClientIPs;
    }
}

let propertyApi = new PropertyApi();
export default propertyApi;
