import { SessionSharer,SessionWatermark } from "@/api/session-api";
import { Strategy } from "@/api/strategy-api";
import requests from "./core/requests";

export interface SessionAttrs {
    'remote-cursor'?: 'show' | 'hide';
    'restricted-shell'?: boolean;
    'sftp-directory-follow'?: boolean;
    backspaceMode?: string;
    [key: string]: unknown;
}

export interface ExportSession {
    id: string;
    protocol: string
    assetName: string
    strategy: Strategy;
    url: string;
    watermark: SessionWatermark;
    readonly: boolean;
    idle: number
    fileSystem: boolean
    width: number;
    height: number;
    attrs?: SessionAttrs;
}

export interface AssetUser {
    id: string;
    logo: string;
    name: string;
    alias?: string;
    address: string;
    protocol: string;
    tags: string[];
    description: string;
    status: string;
    statusText: string;
    type: string; // asset 或 website
    groupId: string; // 分组ID
    users: string[];
    attrs?: Record<string, any>; // 资产属性，包含 WOL 配置等
}

export interface WebsiteUser {
    id: string;
    logo: string;
    name: string;
    alias?: string;
    address: string;
    protocol: string;
    tags: string[];
    description: string;
    type: string;
    groupId: string;
    users: string[];
    attrs?: Record<string, any>;
}

export interface DatabaseAssetUser {
    id: string;
    name: string;
    type: string;
    host: string;
    port: number;
    username: string;
    description: string;
    tags: string[];
}

export interface Stats {
    info: Info;
    load: Load;
    memory: Memory;
    fileSystems: FileSystem[];
    network: Network[];
    cpu: CPUUsage[];
}

interface Memory {
    memTotal: number;
    memAvailable: number;
    memFree: number;
    memBuffers: number;
    memCached: number;
    memUsed: number;
    swapTotal: number;
    swapFree: number;
}

interface Load {
    load1: string;
    load5: string;
    load15: string;
    runningProcess: string;
    totalProcess: string;
}

interface Info {
    id: string;
    name: string;
    version: string;
    arch: string;
    uptime: number;
    hostname: string;
    upDays: number;
}

export interface CPUUsage {
    user: number;
    nice: number;
    system: number;
}

export interface Network {
    iface: string;
    ipv4: string;
    ipv6: string;
    rx: number;
    tx: number;
    rxSec: number;
    txSec: number;
}

export interface FileSystem {
    mountPoint: string;
    used: number;
    free: number;
    total: number;
    percent: number;
}

export interface TreeDataNodeWithExtra {
    key: string;
    title: string;
    children?: any;
    isLeaf: boolean;
    extra?: Extra;
}

interface Extra {
    alias?: string;
    protocol: string;
    logo: string;
    status: string;
    network: string;
    wolEnabled: boolean; // 是否启用 WOL 唤醒
    restrictedShell: boolean;
    sftpDirectoryFollow: boolean;
}

export interface WolResponse {
    error?: string;
    delay: number; // 唤醒等待时间（秒）
}

export interface PingResponse {
    name: string;
    active: boolean;
    error?: string;
    usedTime: number;
    usedTimeStr: string;
}

export type AssetAccessMode = 'access-page' | 'standalone-page';

export interface AccessPreferences {
    assetAccessMode: AssetAccessMode;
    rdpProxyEnabled: boolean;
}

export interface RdpProxyTicket {
    ticketId: string;
    username: string;
    secret: string;
    expiresAt: number;
    proxyAddr: string;
    rdpFileUrl: string;
}

export interface AssetAuthorization {
    assetId: string;
    protocol: 'ssh' | 'rdp';
    expiresAt: number;
}

export interface AssetAuthorizationResult {
    redirectUrl: string;
    expiresAt?: number;
}

class PortalApi {
    group = "portal";

    assets = async () => {
        return await requests.get(`/${this.group}/assets?type=asset`) as AssetUser[];
    }

    websites = async () => {
        return await requests.get(`/${this.group}/assets?type=website`) as WebsiteUser[];
    }

    databaseAssets = async (type?: string) => {
        const params = type ? `?type=${type}` : '';
        return await requests.get(`/${this.group}/database-assets${params}`) as DatabaseAssetUser[];
    }

    getDbProxyInfo = async () => {
        const data = await requests.get(`/${this.group}/db-proxy-info`);
        return data as { host: string; port: string; pgHost?: string; pgPort?: string };
    }

    getAccessPreferences = async () => {
        const data = await requests.get(`/${this.group}/access-preferences`);
        return data as AccessPreferences;
    }

    createRdpProxyTicket = async (assetId: string, securityToken?: string) => {
        return await requests.post(`/${this.group}/rdp-proxy/tickets`, {
            assetId,
            securityToken: securityToken ?? '',
        }, {errorMode: 'local'}) as RdpProxyTicket;
    }

    getAssetAuthorization = async (authorizeId: string) => {
        return await requests.get(`/${this.group}/access-authorizations/${encodeURIComponent(authorizeId)}`) as AssetAuthorization;
    }

    completeAssetAuthorization = async (authorizeId: string, securityToken: string) => {
        return await requests.post(`/${this.group}/access-authorizations/${encodeURIComponent(authorizeId)}/complete`, {
            securityToken,
        }) as AssetAuthorizationResult;
    }

    cancelAssetAuthorization = async (authorizeId: string) => {
        return await requests.post(`/${this.group}/access-authorizations/${encodeURIComponent(authorizeId)}/cancel`) as AssetAuthorizationResult;
    }

    getAssetsTree = async (protocol?: string, keyword?: string) => {
        if (!protocol) {
            protocol = '';
        }
        if (!keyword) {
            keyword = '';
        }
        return await requests.get(`/${this.group}/assets/tree?protocol=${protocol}&keyword=${keyword}`) as TreeDataNodeWithExtra[];
    }

    getAssetsGroupTree = async () => {
        return await requests.get(`/${this.group}/assets/group-tree`) as TreeDataNodeWithExtra[];
    }

    getWebsitesGroupTree = async () => {
        return await requests.get(`/${this.group}/websites/group-tree`) as TreeDataNodeWithExtra[];
    }

    getAccessRequireMFA = async () => {
        let data = await requests.get(`/${this.group}/access-require-mfa`);
        return data['required'] as boolean;
    }

    createSessionByAssetsId = async (assetId: string, securityToken?: string) => {
        return await requests.post(`/${this.group}/sessions`, {assetId}, {securityToken}) as ExportSession;
    }

    getSessionById = async (sessionId: string, sharerToken?: string) => {
        const query = sharerToken ? `?sharerToken=${encodeURIComponent(sharerToken)}` : '';
        return await requests.get(`/${this.group}/sessions/${sessionId}${query}`) as ExportSession;
    }

    stats = async (sessionId: string) => {
        return await requests.get(`/access/terminal/${sessionId}/stats`) as Stats;
    }

    getShare = async (sessionId: string) => {
        return await requests.get(`/${this.group}/sessions/${sessionId}/share`) as SessionSharer;
    }

    createShare = async (sessionId: string, passcode: string) => {
        return await requests.post(`/${this.group}/sessions/${sessionId}/share`, {passcode}) as SessionSharer;
    }

    cancelShare = async (sessionId: string) => {
        await requests.delete<void>(`/${this.group}/sessions/${sessionId}/share`);
    }

    accessWebsite = async (id: string) => {
        const data = await requests.get(`/${this.group}/website/access?websiteId=${id}`);
        return data['url'] as string;
    }

    allowWebsiteIP = async (websiteId: string) => {
        return await requests.post(`/${this.group}/website/allow-ip`, {websiteId});
    }

    wakeOnLan = async (assetId: string) => {
        return await requests.post(`/${this.group}/assets/${assetId}/wol`) as WolResponse;
    }

    pingAsset = async (assetId: string) => {
        return await requests.post(`/${this.group}/assets/${assetId}/ping`) as PingResponse;
    }
}

let portalApi = new PortalApi();
export default portalApi;
