import requests from '@/api/core/requests';

export interface TerminalProcess {
    identity: string;
    pid: number;
    parentPid: number;
    name: string;
    user: string;
    state: string;
    cpuPercent: number;
    memoryPercent: number;
    memoryBytes: number;
}

interface TerminalProcessDetail extends TerminalProcess {
    parentName?: string;
    elapsed: string;
    command?: string;
}

interface TerminalToolOverview {
    total: number;
    matched: number;
}

interface TerminalProcessOverview extends TerminalToolOverview {
    processes: TerminalProcess[] | null;
}

export type ProcessSignal = 'TERM' | 'KILL';

export interface TerminalConnection {
    protocol: string;
    state: string;
    listening: boolean;
    localAddress: string;
    localPort: string;
    remoteAddress?: string;
    remotePort?: string;
    pid?: number;
    processName?: string;
    processUser?: string;
}

interface TerminalNetworkOverview extends TerminalToolOverview {
    connections: TerminalConnection[] | null;
    collectionTruncated: boolean;
    listening: number;
    established: number;
    stateCounts: Record<string, number>;
}

const path = (sessionId: string) => `/access/terminal/${encodeURIComponent(sessionId)}`;
const localError = {errorMode: 'local'} as const;

export const terminalToolsApi = {
    processes: (sessionId: string, params: {sort: string; order: string; search: string}) =>
        requests.get<TerminalProcessOverview>(`${path(sessionId)}/processes?${new URLSearchParams(params)}`, localError),
    processDetail: (sessionId: string, {pid, identity}: TerminalProcess) =>
        requests.get<TerminalProcessDetail>(
            `${path(sessionId)}/processes/${pid}?${new URLSearchParams({identity})}`, localError),
    signal: (sessionId: string, {pid, identity}: TerminalProcess, signal: ProcessSignal) =>
        requests.post<{accepted: boolean}>(`${path(sessionId)}/processes/${pid}/signal`, {identity, signal}, localError),
    network: (sessionId: string, params: {protocol: string; state: string; search: string}) =>
        requests.get<TerminalNetworkOverview>(`${path(sessionId)}/network?${new URLSearchParams(params)}`, localError),
};
