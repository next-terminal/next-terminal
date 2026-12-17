import type {ChatItem} from './AIAssistant';

// Keep uncertain remote effects uncertain even when the closed controller records cancellation.
export function reconcileAIHistory(previous: ChatItem[], restored: ChatItem[]): ChatItem[] {
    const interrupted = new Set(previous.filter(item => item.kind === "tool" && item.execution.state === "interrupted").map(item => item.kind === "tool" ? item.execution.executionId : ""));
    const synced = restored.map(item => item.kind === "tool" && (
        item.execution.state === "awaiting_answer"
        || item.execution.state === "running"
        || item.execution.state === "awaiting_approval"
        || item.execution.state === "reviewing"
        || item.execution.state === "cancelled" && interrupted.has(item.execution.executionId)
    ) ? {...item, execution: {...item.execution, state: "interrupted" as const, result: undefined}} : item);
    const restoredIds = new Set(restored.map(item => item.id));
    const restoredClientIds = new Set(restored.flatMap(item => item.kind === "user" && item.clientMessageId ? [item.clientMessageId] : []));
    const unsaved = previous.filter(item => item.kind === "user" && !item.persisted && !!item.status
        && !restoredIds.has(item.id) && !restoredClientIds.has(item.clientMessageId ?? item.id));
    return [...synced, ...unsaved];
}
