import assert from 'node:assert/strict';
import {test} from 'node:test';
import {reconcileAIHistory} from '../src/pages/ai/aiConversationState.ts';

test('重连后保留执行结果的不确定性', () => {
    const tool = {id: 't', kind: 'tool', execution: {executionId: 't', state: 'interrupted'}};
    const restored = {...tool, execution: {...tool.execution, state: 'cancelled', result: {output: 'cancelled'}}};
    const [actual] = reconcileAIHistory([tool], [restored]);
    assert.equal(actual.execution.state, 'interrupted');
    assert.equal(actual.execution.result, undefined);
    assert.equal(restored.execution.state, 'cancelled');
});

test('历史按客户端 ID 去重并保留未保存的输入', () => {
    const user = {id: 'client', clientMessageId: 'client', kind: 'user', text: 'hello', status: 'failed'};
    const saved = {...user, id: 'server', status: undefined, persisted: true};
    assert.deepEqual(reconcileAIHistory([user], [saved]), [saved]);
    assert.deepEqual(reconcileAIHistory([user], []), [user]);
});

test('历史遗留活动工具标记中断，完成状态保留', () => {
    const items = ['awaiting_answer', 'reviewing', 'awaiting_approval', 'running', 'succeeded'].map(state => ({id: state, kind: 'tool', execution: {executionId: state, state}}));
    assert.deepEqual(reconcileAIHistory([], items).map(item => item.execution.state), ['interrupted', 'interrupted', 'interrupted', 'interrupted', 'succeeded']);
});
