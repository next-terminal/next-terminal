import type {ExportSession} from '@/api/portal-api';
import i18n from '@/react-i18next/i18n';
import type {Terminal} from '@xterm/xterm';

// Application close codes are defined in pkg/terminal/ws.go.
export function writeTerminalDisconnect(terminal: Terminal, session: ExportSession, code: number, opened: boolean) {
    let reason: string;
    switch (code) {
        case 1000:
            reason = i18n.t('access.terminal.connection_closed');
            break;
        case 4001:
            reason = i18n.t('access.terminal.connection_timed_out');
            break;
        case 4002:
            reason = i18n.t('access.terminal.target_connection_failed', {protocol: session.protocol.toUpperCase()});
            break;
        case 4003:
            reason = i18n.t('access.terminal.setup_failed');
            break;
        default:
            reason = opened
                ? i18n.t('access.terminal.connection_interrupted')
                : i18n.t('access.terminal.websocket_open_failed');
    }

    terminal.writeln(`\r\n\r\n\x1b[41m ${session.protocol.toUpperCase()} \x1b[0m ${session.assetName} · ${reason}`);
    terminal.writeln(i18n.t('access.terminal.disconnect_details', {code, sessionId: session.id}));
    terminal.writeln(i18n.t('access.terminal.press_key_to_reconnect'));
}
