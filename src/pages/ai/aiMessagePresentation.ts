import type {ChatItem} from './AIAssistant';
import type {AIDisplayLevel} from '@/api/ai-preferences-api';

export type ProcessStatus = 'waiting' | 'running' | 'approval' | 'question' | 'interrupted' | 'completed' | 'stopped' | 'failed';
export interface AIProcessRow {
    id: string;
    kind: 'process';
    items: ChatItem[];
    status: ProcessStatus;
    /** 属于最新一轮对话：完成后保持展开，直到用户发送下一条消息才折叠为摘要。 */
    live: boolean;
    toolCount: number;
}
export type AIMessageRow = ChatItem | AIProcessRow;

const SETTLED_STATUSES: readonly ProcessStatus[] = ['completed', 'failed', 'stopped', 'interrupted'];

export function isSettledAIProcess(status: ProcessStatus): boolean {
    return SETTLED_STATUSES.includes(status);
}

function failedTool(item: ChatItem): boolean {
    return item.kind === 'tool' && ['failed', 'timed_out', 'needs_revision'].includes(item.execution.state);
}

// 整轮的结束态：以最后一条记录判断本轮是否已经给出最终回答。
function turnStatus(items: ChatItem[], active: boolean): ProcessStatus {
    if (items.some(item => item.kind === 'tool' && item.execution.state === 'interrupted')) return 'interrupted';
    if (items.some(item => item.kind === 'error') || items.some(failedTool)) return 'failed';
    if (items.some(item => item.kind === 'tool' && item.execution.state === 'cancelled')) return 'stopped';
    const last = items[items.length - 1];
    if (last?.kind === 'tool' && last.execution.state === 'rejected') return 'stopped';
    if (last?.kind === 'assistant' && last.text.trim()) return 'completed';
    if (!active) return 'stopped';
    if (last?.kind === 'tool' && last.execution.state === 'awaiting_answer') return 'question';
    if (last?.kind === 'tool' && last.execution.state === 'awaiting_approval') return 'approval';
    return items.length ? 'running' : 'waiting';
}

// 单个执行段的结束态：段内出现过失败工具或错误即标记失败，段内被取消即标记停止。
function bandStatus(items: ChatItem[], active: boolean): ProcessStatus {
    if (items.some(item => item.kind === 'tool' && item.execution.state === 'interrupted')) return 'interrupted';
    if (items.some(item => item.kind === 'error') || items.some(failedTool)) return 'failed';
    if (items.some(item => item.kind === 'tool' && item.execution.state === 'cancelled')) return 'stopped';
    const last = items[items.length - 1];
    if (last?.kind === 'tool' && last.execution.state === 'rejected') return 'stopped';
    if (!active) return 'completed';
    if (last?.kind === 'tool' && last.execution.state === 'awaiting_answer') return 'question';
    if (last?.kind === 'tool' && last.execution.state === 'awaiting_approval') return 'approval';
    return items.length ? 'running' : 'waiting';
}

// 参考 DeepSeek Hermes / zcode 的折叠方式：助手文本回复与错误始终独立展示，
// 两次回复之间连续的工具调用、思考与重试折叠为一个执行段；最新一轮的执行段
// 保持展开（完成后也不折叠），直到用户发送下一条消息才收起为摘要行。
// 排队消息不切断正在生成的过程。
export function buildAIMessageRows(items: ChatItem[], level: AIDisplayLevel, busy: boolean): AIMessageRow[] {
    if (level === 'detailed') return items;
    const rows: AIMessageRow[] = [];
    const pending = items.filter(item => item.kind === 'user' && item.status);
    const queued = pending.filter(item => item.kind === 'user' && item.status === 'queued');
    let band: ChatItem[] = [];
    let turnItems: ChatItem[] = [];
    let anchor = 'initial';
    const liveBands: number[] = [];

    const pushBand = (bandItems: ChatItem[], bandAnchor: string, active: boolean, live: boolean) => {
        rows.push({
            id: `process:${bandAnchor}:${bandItems[0]?.id || 'pending'}`,
            kind: 'process',
            items: bandItems,
            status: bandStatus(bandItems, active),
            live,
            toolCount: bandItems.filter(item => item.kind === 'tool').length,
        });
    };
    const flush = (active = false) => {
        if (!band.length) return;
        pushBand(band, anchor, active, false);
        liveBands.push(rows.length - 1);
        band = [];
    };

    for (const item of items) {
        if (item.kind === 'user') {
            if (item.status) continue;
            flush();
            rows.push(item);
            liveBands.length = 0;
            anchor = item.clientMessageId || item.id;
            turnItems = [];
            continue;
        }
        if (item.kind === 'error' || (item.kind === 'assistant' && item.text.trim())) {
            // 错误与助手文本回复不入执行段，始终可见。
            flush();
            rows.push(item);
            turnItems.push(item);
            continue;
        }
        band.push(item);
        turnItems.push(item);
    }

    const settled = isSettledAIProcess(turnStatus(turnItems, busy));
    flush(busy);
    if (busy && !turnItems.length && rows.length > 0) {
        // 本轮消息已被接受但尚未输出：给出等待段再展示排队消息。
        pushBand([], anchor, true, true);
    }
    rows.push(...pending);
    if (busy && queued.length && settled) {
        const first = queued[0];
        // 当前轮已结束而队列还有消息：追加下一段等待。
        pushBand([], first.kind === 'user' ? first.clientMessageId || first.id : anchor, true, true);
    }
    for (const index of liveBands) {
        const row = rows[index];
        if (row?.kind === 'process') rows[index] = {...row, live: true};
    }
    return rows;
}

export function toolHostLabel(args: Record<string, unknown>, currentAssetId?: string): string {
    if (currentAssetId && args.hostId === currentAssetId) return '';
    return String(args.hostName || args.hostId || '');
}

export function formatTaskDetails(tasks: unknown, currentAssetId?: string): string {
    if (!Array.isArray(tasks)) return '';
    const visible = tasks.map(task => {
        if (!currentAssetId || task?.hostId !== currentAssetId) return task;
        const {hostId, hostName, ...details} = task;
        return details;
    });
    return JSON.stringify(visible, null, 2);
}
