import {type ReactNode, useEffect, useState} from 'react';
import {useTranslation} from 'react-i18next';
import type {TFunction} from 'i18next';
import {Alert, App, Button, Input, Modal, Popconfirm, Select} from 'antd';
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {
    ArrowDownIcon, ArrowUpIcon, CableIcon, CpuIcon, ListTreeIcon, LoaderCircleIcon,
    MemoryStickIcon, NetworkIcon, RadioTowerIcon, RefreshCwIcon, SearchIcon,
} from 'lucide-react';
import {Virtuoso} from 'react-virtuoso';
import {isApiError} from '@/api/core/api-error';
import {type ProcessSignal, type TerminalConnection, type TerminalProcess, terminalToolsApi} from '@/api/terminal-tools-api';
import {cn} from '@/lib/utils';
import {renderSize} from '@/utils/utils';
import './AccessHostTools.css';

export type HostTool = 'processes' | 'network';

export const HOST_TOOLS = [
    {key: 'processes', Icon: ListTreeIcon},
    {key: 'network', Icon: NetworkIcon},
] as const;

interface ToolProps {
    sessionId: string;
    active: boolean;
    showTitle?: boolean;
}

export function AccessHostTool({tool, sessionId, active, readOnly, showTitle = true}:
    ToolProps & {tool: HostTool; readOnly: boolean}) {
    return tool === 'processes'
        ? <AccessProcesses key={sessionId} sessionId={sessionId} active={active} readOnly={readOnly} showTitle={showTitle}/>
        : <AccessNetwork key={sessionId} sessionId={sessionId} active={active} showTitle={showTitle}/>;
}

const namespace = 'access.host_tools';

function resultCount(t: TFunction, shown: number, {matched, total, collectionTruncated}: {
    matched: number;
    total: number;
    collectionTruncated?: boolean;
}) {
    if (collectionTruncated) {
        const collected = t(`${namespace}.collected_count`, {total});
        return shown < total ? `${t(`${namespace}.shown_count`, {shown})} · ${collected}` : collected;
    }
    if (shown < matched) {
        return t(`${namespace}.shown_matches`, {shown, matched});
    }
    return matched === total
        ? t(`${namespace}.total_count`, {total})
        : t(`${namespace}.counts`, {matched, total});
}

function ToolError({error}: {error: unknown}) {
    const {t} = useTranslation();
    if (!error) return null;
    if (isApiError(error)) {
        if (error.status === 409 || (error.status === 404 && error.code === 404)) {
            return <Alert type="warning" title={t(`${namespace}.stale`)}/>;
        }
        if (error.code === 10017 || error.code === 10000) {
            return <Alert type="warning" title={t(`${namespace}.session_unavailable`)}/>;
        }
        if (error.code > 0) {
            const label = t(`errors.${error.code}`, {defaultValue: ''});
            if (label) return <Alert type="error" title={label}/>;
        }
    }
    return <Alert type="error" title={t(`${namespace}.load_failed`)}/>;
}

const cardClass = 'min-w-0 rounded-md border border-border/60 bg-foreground/[0.035] px-2.5 py-2';
const toolLayout = 'flex h-full min-h-0 flex-col bg-background text-foreground';

function useToolSearch() {
    const [input, setInput] = useState('');
    const [search, setSearch] = useState('');

    useEffect(() => {
        const timeout = window.setTimeout(() => setSearch(input.trim()), 300);
        return () => window.clearTimeout(timeout);
    }, [input]);

    return {input, setInput, search};
}

function ToolHeader({tool, showTitle, summary, input, onInput, refreshing, onRefresh, children}: {
    tool: HostTool;
    showTitle?: boolean;
    summary?: string;
    input: string;
    onInput: (input: string) => void;
    refreshing: boolean;
    onRefresh: () => void;
    children: ReactNode;
}) {
    const {t} = useTranslation();
    const {Icon} = tool === 'processes' ? HOST_TOOLS[0] : HOST_TOOLS[1];
    const searchLabel = t(`${namespace}.${tool}_search`);
    const refreshLabel = t(`${namespace}.refresh`);

    return (
        <header className="shrink-0 space-y-2 border-b border-border/70 bg-foreground/[0.02] px-3 pb-3 pt-2.5">
            <div className="flex min-h-8 min-w-0 items-center gap-2.5">
                {showTitle && (
                    <span className="grid size-7 shrink-0 place-items-center rounded-md bg-sidebar-primary/14 text-sidebar-primary">
                        <Icon size={15} aria-hidden/>
                    </span>
                )}
                <div className="min-w-0 flex-1">
                    {showTitle && <h2 className="text-sm font-semibold leading-5">{t(`${namespace}.${tool}`)}</h2>}
                    {summary && <p className="text-[11px] leading-4 text-muted-foreground">{summary}</p>}
                </div>
                <Button
                    type="text"
                    size="small"
                    aria-label={refreshLabel}
                    title={refreshLabel}
                    icon={<RefreshCwIcon size={14} className={cn(refreshing && 'motion-safe:animate-spin')}/>}
                    disabled={refreshing}
                    onClick={onRefresh}
                />
            </div>
            <Input
                variant="filled"
                classNames={{input: 'placeholder:text-muted-foreground!'}}
                aria-label={searchLabel}
                placeholder={searchLabel}
                prefix={<SearchIcon size={14} className="text-muted-foreground" aria-hidden/>}
                value={input}
                onChange={event => onInput(event.target.value)}
                allowClear
            />
            {children}
        </header>
    );
}

function ToolList<T>({items, loading, error, empty, label, itemKey, renderItem}: {
    items: T[];
    loading: boolean;
    error: unknown;
    empty: string;
    label: string;
    itemKey: (item: T, index: number) => string;
    renderItem: (item: T) => ReactNode;
}) {
    const {t} = useTranslation();
    return (
        <div className="flex min-h-0 flex-1 flex-col" aria-busy={loading}>
            {!!error && <div className="p-2"><ToolError error={error}/></div>}
            {items.length > 0 ? (
                <Virtuoso
                    className="access-host-tool-scrollbar my-2 min-h-0 flex-1"
                    data={items}
                    overscan={160}
                    aria-label={label}
                    computeItemKey={(index, item) => itemKey(item, index)}
                    itemContent={(_, item) => <div className="px-2.5 py-0.5">{renderItem(item)}</div>}
                />
            ) : !error && (
                <div role="status" className="flex items-center justify-center gap-2 px-4 py-8 text-center text-xs text-muted-foreground">
                    {loading && <LoaderCircleIcon size={14} className="motion-safe:animate-spin" aria-hidden/>}
                    {loading ? t(`${namespace}.loading`) : empty}
                </div>
            )}
        </div>
    );
}

const runningStates: Record<string, string> = {
    running: 'bg-emerald-500', sleeping: 'bg-sky-500', waiting: 'bg-amber-500',
    stopped: 'bg-orange-500', zombie: 'bg-red-500',
};

function ProcessRow({process, onOpen}: {process: TerminalProcess; onOpen: () => void}) {
    const {t} = useTranslation();
    const {pid, name, user, state, cpuPercent, memoryPercent, memoryBytes} = process;
    const stateLabel = t(`${namespace}.process_states.${state}`, {defaultValue: state});
    return (
        <button
            type="button"
            onClick={onOpen}
            className={cn(cardClass, 'block w-full cursor-pointer text-left outline-none transition-colors hover:border-border hover:bg-foreground/[0.07] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary')}
        >
            <div className="flex min-w-0 items-center gap-2">
                <span className={cn('size-2 shrink-0 rounded-full', runningStates[state] ?? 'bg-muted-foreground')} title={stateLabel} aria-hidden/>
                <span className="sr-only">{stateLabel}</span>
                <span className="min-w-0 flex-1 truncate text-xs font-medium" title={name}>{name || pid}</span>
                <span className="shrink-0 font-mono text-[10px] tabular-nums text-muted-foreground">PID {pid}</span>
            </div>
            <div className="ml-4 mt-1 flex min-w-0 items-center gap-2 text-[11px]">
                <span className="min-w-0 flex-1 truncate text-muted-foreground" title={user}>{user || '—'}</span>
                <span className="shrink-0 font-mono tabular-nums text-orange-600 dark:text-orange-400">CPU {cpuPercent.toFixed(1)}%</span>
            </div>
            <div className="ml-4 mt-1 flex items-center gap-2 text-[11px]">
                <span className="shrink-0 text-muted-foreground">{t(`${namespace}.memory`)}</span>
                <div aria-hidden className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-sky-500/12">
                    <div className="h-full rounded-full bg-sky-500/75"
                         style={{width: memoryPercent > 0 ? `max(2px, ${Math.min(100, memoryPercent)}%)` : 0}}/>
                </div>
                <span className="shrink-0 font-mono tabular-nums text-sky-700 dark:text-sky-400">
                    {renderSize(memoryBytes)} · {memoryPercent.toFixed(1)}%
                </span>
            </div>
        </button>
    );
}

function AccessProcesses({sessionId, active, showTitle, readOnly}: ToolProps & {readOnly: boolean}) {
    const {t} = useTranslation();
    const {message} = App.useApp();
    const queryClient = useQueryClient();
    const {input, setInput, search} = useToolSearch();
    const [sort, setSort] = useState<'cpu' | 'memory'>('cpu');
    const [order, setOrder] = useState<'asc' | 'desc'>('desc');
    const [selected, setSelected] = useState<TerminalProcess>();
    const key = ['terminal-processes', sessionId];
    const overview = useQuery({
        queryKey: [...key, sort, order, search],
        queryFn: () => terminalToolsApi.processes(sessionId, {sort, order, search}),
        enabled: active,
        refetchInterval: active ? 5000 : false,
        retry: false,
    });
    const detail = useQuery({
        queryKey: ['terminal-process-detail', sessionId, selected?.pid, selected?.identity],
        queryFn: () => selected ? terminalToolsApi.processDetail(sessionId, selected) : null,
        enabled: active && !!selected,
        staleTime: 0,
        retry: false,
    });
    const signalMutation = useMutation({
        mutationFn: ({process, signal}: {process: TerminalProcess; signal: ProcessSignal}) =>
            terminalToolsApi.signal(sessionId, process, signal),
        onSuccess: () => {
            setSelected(undefined);
            void queryClient.invalidateQueries({queryKey: key});
            void message.success(t(`${namespace}.signal_sent`));
        },
        onError: (_error, {process}) => {
            void message.error(t('general.failed'));
            void queryClient.invalidateQueries({queryKey: key});
            void queryClient.invalidateQueries({queryKey: ['terminal-process-detail', sessionId, process.pid, process.identity]});
        },
    });
    const target = detail.data;
    const actions = active && target && !detail.isError && !readOnly && target.pid > 1
        ? (['TERM', 'KILL'] as const).map(signal => (
            <Popconfirm
                key={signal}
                title={t(`${namespace}.signal_confirm`, {pid: target.pid, signal})}
                okButtonProps={{danger: true}}
                onConfirm={() => signalMutation.mutateAsync({process: target, signal}).catch(() => undefined)}
            >
                <Button danger disabled={detail.isFetching || signalMutation.isPending}>
                    {t(`${namespace}.${signal === 'TERM' ? 'terminate' : 'kill'}`)}
                </Button>
            </Popconfirm>
        ))
        : null;

    const data = overview.data;
    return (
        <div className={toolLayout}>
            <ToolHeader
                tool="processes"
                showTitle={showTitle}
                summary={data && resultCount(t, data.processes?.length ?? 0, data)}
                input={input}
                onInput={setInput}
                refreshing={overview.isFetching}
                onRefresh={() => void overview.refetch()}
            >
                <div role="group" aria-label={t(`${namespace}.sort`)} className="flex gap-1">
                    {([{field: 'cpu', Icon: CpuIcon}, {field: 'memory', Icon: MemoryStickIcon}] as const).map(({field, Icon}) => {
                        const selected = sort === field;
                        const OrderIcon = order === 'desc' ? ArrowDownIcon : ArrowUpIcon;
                        return (
                            <Button
                                key={field}
                                color={selected ? 'primary' : 'default'}
                                variant={selected ? 'filled' : 'text'}
                                size="small"
                                aria-pressed={selected}
                                styles={selected ? {root: {color: 'var(--sidebar-primary)'}} : undefined}
                                icon={<Icon size={14}/>}
                                onClick={() => {
                                    setOrder(selected && order === 'desc' ? 'asc' : 'desc');
                                    setSort(field);
                                }}
                            >
                                {t(`${namespace}.${field}`)}
                                {selected && <OrderIcon size={12} aria-hidden/>}
                            </Button>
                        );
                    })}
                </div>
            </ToolHeader>
            <ToolList
                items={data?.processes ?? []}
                loading={active && overview.isPending}
                error={overview.error}
                label={t(`${namespace}.processes`)}
                empty={t(`${namespace}.${search ? 'no_matches' : 'processes_empty'}`)}
                itemKey={process => process.identity}
                renderItem={process => <ProcessRow process={process} onOpen={() => {
                    signalMutation.reset();
                    setSelected(process);
                }}/>}
            />
            <Modal
                open={active && !!selected}
                title={selected && `${selected.name} · PID ${selected.pid}`}
                onCancel={() => setSelected(undefined)}
                footer={actions}
            >
                <ToolError error={detail.error ?? signalMutation.error}/>
                {detail.isFetching && t(`${namespace}.loading`)}
                {detail.data && (
                    <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 break-all text-sm [&_dt]:text-muted-foreground">
                        <dt>{t(`${namespace}.user`)}</dt><dd>{detail.data.user || '—'}</dd>
                        <dt>{t(`${namespace}.parent`)}</dt>
                        <dd>{[detail.data.parentName, detail.data.parentPid].filter(value => value !== undefined && value !== '').join(' · ')}</dd>
                        <dt>{t(`${namespace}.state`)}</dt>
                        <dd>{t(`${namespace}.process_states.${detail.data.state}`, {defaultValue: detail.data.state})}</dd>
                        <dt>{t(`${namespace}.memory`)}</dt><dd>{renderSize(detail.data.memoryBytes)}</dd>
                        <dt>{t(`${namespace}.elapsed`)}</dt><dd>{detail.data.elapsed || '—'}</dd>
                        <dt className="col-span-full">{t(`${namespace}.command`)}</dt>
                        <dd className="col-span-full rounded-md border border-border bg-muted/50 p-2.5 font-mono text-xs">
                            {detail.data.command || '—'}
                        </dd>
                    </dl>
                )}
            </Modal>
        </div>
    );
}

function endpoint(address?: string, port?: string) {
    if (!address) return '—';
    if (!port) return address;
    return address.includes(':') ? `[${address}]:${port}` : `${address}:${port}`;
}

function ConnectionRow({connection}: {connection: TerminalConnection}) {
    const {t} = useTranslation();
    const local = endpoint(connection.localAddress, connection.localPort);
    const remote = endpoint(connection.remoteAddress, connection.remotePort);
    const ProcessIcon = connection.listening ? RadioTowerIcon : CableIcon;
    const process = [connection.processName, connection.pid && `PID ${connection.pid}`].filter(Boolean).join(' · ');

    return (
        <article className={cn(cardClass, 'transition-colors hover:border-border hover:bg-foreground/[0.06]')}>
            <div className="flex min-w-0 items-center gap-1.5">
                <ProcessIcon size={14} aria-hidden
                             className={cn('shrink-0', connection.listening ? 'text-emerald-600 dark:text-emerald-400' : 'text-sky-600 dark:text-sky-400')}/>
                <span className={cn('shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase',
                    connection.protocol === 'tcp'
                        ? 'bg-sky-500/12 text-sky-700 dark:text-sky-400'
                        : 'bg-violet-500/12 text-violet-700 dark:text-violet-400')}>
                    {connection.protocol}
                </span>
                <span className={cn('truncate rounded px-1.5 py-0.5 font-mono text-[10px]',
                    connection.listening || connection.state === 'ESTABLISHED'
                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400' : 'bg-foreground/8 text-muted-foreground')}>
                    {connection.state || '—'}
                </span>
            </div>
            <dl className="mt-1.5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 gap-y-0.5 text-[11px]">
                <dt className="text-muted-foreground">{t(`${namespace}.local`)}</dt>
                <dd className="min-w-0 break-all font-mono tabular-nums">{local}</dd>
                <dt className="text-muted-foreground">{t(`${namespace}.remote`)}</dt>
                <dd className="min-w-0 break-all font-mono tabular-nums text-muted-foreground">{remote}</dd>
            </dl>
            <div className="mt-1.5 flex min-w-0 items-center gap-2 border-t border-border/60 pt-1.5 text-[11px]">
                <span className="shrink-0 text-muted-foreground">{t(`${namespace}.process`)}</span>
                <span className="min-w-0 flex-1 truncate" title={process}>{process || '—'}</span>
                {connection.processUser && <span className="max-w-[32%] truncate text-muted-foreground" title={connection.processUser}>
                    {connection.processUser}
                </span>}
            </div>
        </article>
    );
}

function AccessNetwork({sessionId, active, showTitle}: ToolProps) {
    const {t} = useTranslation();
    const {input, setInput, search} = useToolSearch();
    const [protocol, setProtocol] = useState('all');
    const [state, setState] = useState('');
    const overview = useQuery({
        queryKey: ['terminal-network', sessionId, protocol, state, search],
        queryFn: () => terminalToolsApi.network(sessionId, {protocol, state, search}),
        enabled: active,
        refetchInterval: active ? 10000 : false,
        retry: false,
    });
    const data = overview.data;
    const states = Object.keys(data?.stateCounts ?? {});
    if (state && !states.includes(state)) states.push(state);

    return (
        <div className={toolLayout}>
            <ToolHeader
                tool="network"
                showTitle={showTitle}
                summary={data && [
                    resultCount(t, data.connections?.length ?? 0, data),
                    t(`${namespace}.connection_counts`, {listening: data.listening, established: data.established}),
                ].join(' · ')}
                input={input}
                onInput={setInput}
                refreshing={overview.isFetching}
                onRefresh={() => void overview.refetch()}
            >
                <div className="grid grid-cols-2 gap-2">
                    <Select
                        variant="filled"
                        aria-label={t(`${namespace}.protocol`)}
                        value={protocol}
                        onChange={value => {setProtocol(value); setState('');}}
                        options={[
                            {value: 'all', label: t(`${namespace}.protocol_all`)},
                            {value: 'tcp', label: 'TCP'},
                            {value: 'udp', label: 'UDP'},
                        ]}
                    />
                    <Select
                        variant="filled"
                        aria-label={t(`${namespace}.state`)}
                        value={state}
                        onChange={setState}
                        options={[
                            {value: '', label: t(`${namespace}.state_all`)},
                            ...states.sort().map(value => ({value, label: data?.stateCounts[value] == null
                                ? value : `${value} (${data.stateCounts[value]})`})),
                        ]}
                    />
                </div>
            </ToolHeader>
            <ToolList
                items={data?.connections ?? []}
                loading={active && overview.isPending}
                error={overview.error}
                label={t(`${namespace}.network`)}
                empty={t(`${namespace}.${search || protocol !== 'all' || state ? 'no_matches' : 'network_empty'}`)}
                itemKey={(connection, index) =>
                    `${connection.protocol}:${connection.localAddress}:${connection.localPort}:${connection.remoteAddress}:${connection.remotePort}:${index}`}
                renderItem={connection => <ConnectionRow connection={connection}/>}
            />
        </div>
    );
}
