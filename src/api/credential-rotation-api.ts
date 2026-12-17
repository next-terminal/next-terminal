import {Api} from "./core/api";
import requests from "@/api/core/requests";
import qs from "qs";

export interface RotationTask {
    id: string;
    status: 'pending' | 'running' | 'success' | 'partial' | 'failed' | 'review';
    operator: string;
    triggerType: 'manual' | 'scheduled';
    createdAt: number;
    total: number;
    currentAsset: string;
    currentAssetId: string;
    phase?: string;
    targets?: RotationTarget[];
    attemptedIds?: string[];
    policyId?: string;
    scheduledAt?: number;
    attempted: number;
    results?: RotationResult[];
    message?: string;
}

export interface RotationRequest {
    scopeType: 'asset' | 'credential';
    scopeIds: string[];
    rotateType: 'password' | 'private-key';
    keepOldKey: boolean;
}

export interface RotationOption {
    id: string;
    name: string;
    type: RotationRequest['rotateType'];
}

export interface RotationPolicy {
    id: string;
    name: string;
    enabled: boolean;
    cron: string;
    scopeType: 'asset' | 'credential';
    scopeIds: string[];
    rotateType: 'password' | 'private-key' | '';
    pwdLength: number;
    pwdSymbol: boolean;
    keepOldKey: boolean;
    createdAt: number;
    updatedAt: number;
}

export interface RotationLog {
    id: string;
    policyId: string;
    assetId: string;
    assetName: string;
    credentialId: string;
    rotateType: string;
    status: 'success' | 'failed';
    message: string;
    triggerType: 'manual' | 'scheduled';
    operator: string;
    createdAt: number;
}

export interface RotationTarget {
    assetId: string;
    assetName: string;
    credentialId?: string;
}

export interface RotationResult {
    assetId: string;
    assetName: string;
    success: boolean;
    message: string;
}

class CredentialRotationApi extends Api<RotationPolicy> {
    constructor() {
        super("admin/credential-rotation-policies");
    }

    changeStatus = async (id: string, enabled: boolean) => {
        await requests.post<void>(`/${this.group}/${id}/change-status`, {enabled});
    }

    getOptions = (scope: RotationRequest['scopeType']) =>
        requests.get<RotationOption[]>(`/admin/credential-rotation-tasks/options?scope=${scope}`);

    previewTask = (request: RotationRequest) =>
        requests.post<RotationTarget[]>('/admin/credential-rotation-tasks/preview', request);

    createTask = (request: RotationRequest, targets: RotationTarget[]) =>
        requests.post<RotationTask>('/admin/credential-rotation-tasks', {
            ...request, targets,
        });

    getTasks = (page: number) =>
        requests.get<{items: RotationTask[] | null; total: number; pageSize: number}>(
            `/admin/credential-rotation-tasks?page=${page}`, {errorMode: 'local'});

    getTask = (id: string) =>
        requests.get<RotationTask>(`/admin/credential-rotation-tasks/${id}`, {errorMode: 'local'});

    getLogPaging = async (params: {}) => {
        return await requests.get(`/admin/credential-rotation-logs/paging?${qs.stringify(params)}`) as any;
    }
}

let credentialRotationApi = new CredentialRotationApi();
export default credentialRotationApi;
