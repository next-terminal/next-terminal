import {type ReactNode, useEffect, useRef, useState} from 'react';
import {Button, Tooltip} from 'antd';
import {
    ActivityIcon, EraserIcon, FolderCode, FolderIcon, SearchIcon, Share2Icon, SparklesIcon,
    type LucideIcon,
} from 'lucide-react';
import {useTranslation} from 'react-i18next';
import type {PanelImperativeHandle} from 'react-resizable-panels';
import type {ExportSession} from '@/api/portal-api';
import {ResizableHandle, ResizablePanel, ResizablePanelGroup} from '@/components/ui/resizable';
import {cn} from '@/lib/utils';
import AccessStats from '@/pages/access/AccessStats';
import AIAssistant from '@/pages/ai/AIAssistant';
import {AccessHostTool, HOST_TOOLS, type HostTool} from './AccessHostTools';

type SidebarTool = 'ai' | 'stats' | HostTool;

interface Props {
    children: ReactNode;
    assetId: string;
    session?: ExportSession;
    active: boolean;
    isMobile: boolean;
    statsEnabled: boolean;
    sessionConnected: boolean;
    hostToolsEnabled: boolean;
    fileSystemEnabled: boolean;
    searchOpen: boolean;
    onToggleSearch: () => void;
    onClear: () => void;
    onShare: () => void;
    onFileSystem: () => void;
    onSnippets: () => void;
}

interface SidebarButton {
    key: string;
    Icon: LucideIcon;
    label: string;
    onClick: () => void;
    pressed?: boolean;
}

export default function AccessTerminalSidebar({
    children, assetId, session, active, isMobile, statsEnabled, sessionConnected, hostToolsEnabled,
    fileSystemEnabled, searchOpen, onToggleSearch, onClear, onShare, onFileSystem, onSnippets,
}: Props) {
    const {t} = useTranslation();
    const panelRef = useRef<PanelImperativeHandle>(null);
    const buttonsRef = useRef<HTMLDivElement>(null);
    const [selectedTool, setSelectedTool] = useState<SidebarTool | null>(null);
    const [mountedTools, setMountedTools] = useState<Partial<Record<'ai' | 'stats', boolean>>>({});
    const aiEnabled = !!session;
    const availableTools: Record<SidebarTool, boolean> = {
        ai: aiEnabled,
        stats: statsEnabled,
        processes: hostToolsEnabled,
        network: hostToolsEnabled,
    };
    const openTool = selectedTool && availableTools[selectedTool] ? selectedTool : null;

    useEffect(() => {
        if (selectedTool && !openTool) {
            panelRef.current?.collapse();
            setSelectedTool(null);
        }
    }, [selectedTool, openTool]);

    const closeTool = () => {
        setSelectedTool(null);
        panelRef.current?.collapse();
        if (openTool) {
            buttonsRef.current?.querySelector<HTMLButtonElement>(`[data-tool="${openTool}"]`)?.focus();
        }
    };

    const toggleTool = (tool: SidebarTool) => {
        if (openTool === tool) {
            closeTool();
            return;
        }
        if (tool === 'ai' || tool === 'stats') {
            setMountedTools(current => current[tool] ? current : {...current, [tool]: true});
        }
        setSelectedTool(tool);
        panelRef.current?.expand();
    };

    const panelButton = (key: SidebarTool, Icon: LucideIcon, label: string): SidebarButton => ({
        key, Icon, label, onClick: () => toggleTool(key), pressed: openTool === key,
    });
    const buttons: SidebarButton[] = [
        {key: 'search', Icon: SearchIcon, label: t('access.terminal.search'), onClick: onToggleSearch, pressed: searchOpen},
        {key: 'clear', Icon: EraserIcon, label: t('access.terminal.clear'), onClick: onClear},
        {key: 'share', Icon: Share2Icon, label: t('access.session.share.action'), onClick: onShare},
        ...(aiEnabled ? [panelButton('ai', SparklesIcon, t('ai_assistant.title'))] : []),
        ...(fileSystemEnabled ? [{key: 'files', Icon: FolderIcon, label: t('fs.title'), onClick: onFileSystem}] : []),
        ...(statsEnabled ? [panelButton('stats', ActivityIcon, t('access.terminal.metrics'))] : []),
        ...(hostToolsEnabled ? HOST_TOOLS.map(({key, Icon}) => panelButton(key, Icon, t(`access.host_tools.${key}`))) : []),
        {key: 'snippets', Icon: FolderCode, label: t('menus.resource.submenus.snippet'), onClick: onSnippets},
    ];
    const aiOpen = openTool === 'ai';
    const statsOpen = openTool === 'stats';
    const hostTool = openTool === 'processes' || openTool === 'network' ? openTool : null;

    return (
        <div className="flex h-full min-h-0 w-full">
            <ResizablePanelGroup direction="horizontal" className="min-h-0 min-w-0 flex-1">
                <ResizablePanel id="terminal-content" className="h-full min-w-0">
                    {children}
                </ResizablePanel>
                {!isMobile && aiEnabled && (
                    <>
                        <ResizableHandle
                            className={cn('bg-sidebar-border hover:bg-sidebar-primary/60', !openTool && 'hidden')}
                            onKeyDown={event => {
                                if (event.key === 'Enter' && openTool) {
                                    event.preventDefault();
                                    closeTool();
                                }
                            }}
                        />
                        <ResizablePanel
                            id="terminal-tool"
                            ref={panelRef}
                            collapsible
                            collapsedSize="0px"
                            defaultSize={openTool ? '340px' : '0px'}
                            minSize="340px"
                            maxSize="800px"
                            groupResizeBehavior="preserve-pixel-size"
                            className="relative h-full min-h-0 overflow-hidden bg-background"
                            onResize={(size, previousSize) => {
                                if (size === 0 && previousSize && previousSize > 0) setSelectedTool(null);
                            }}
                        >
                            {statsEnabled && mountedTools.stats && (
                                <div className="h-full" hidden={!statsOpen} inert={!statsOpen}>
                                    <AccessStats sessionId={session.id} open={active && statsOpen && sessionConnected}/>
                                </div>
                            )}
                            {hostTool && (
                                <AccessHostTool
                                    tool={hostTool}
                                    sessionId={session.id}
                                    active={active}
                                    readOnly={session.readonly}
                                />
                            )}
                            {mountedTools.ai && (
                                <div className="h-full" hidden={!aiOpen} inert={!aiOpen}>
                                    <AIAssistant
                                        embedded
                                        assetId={assetId}
                                        assetName={session.assetName}
                                        open={Boolean(session.id)}
                                        onClose={closeTool}
                                    />
                                </div>
                            )}
                        </ResizablePanel>
                    </>
                )}
            </ResizablePanelGroup>

            {!isMobile && (
                <div
                    ref={buttonsRef}
                    role="group"
                    aria-label={t('access.terminal.tools')}
                    className="flex w-9 shrink-0 flex-col items-center gap-1 overflow-y-auto border-l border-sidebar-border bg-sidebar py-1.5 [scrollbar-width:none]"
                >
                    {buttons.map(({key, Icon, label, onClick, pressed}) => (
                        <Tooltip key={key} title={label} placement="left" mouseEnterDelay={0.35}>
                            <Button
                                data-tool={key}
                                color={pressed ? 'primary' : 'default'}
                                variant={pressed ? 'filled' : 'text'}
                                aria-label={label}
                                aria-pressed={pressed}
                                size="small"
                                className="shrink-0"
                                styles={{root: {
                                    width: 28, height: 28, borderRadius: 6,
                                    color: pressed ? 'var(--sidebar-primary)' : 'var(--muted-foreground)',
                                }}}
                                icon={<Icon size={16} strokeWidth={1.7}/>}
                                onClick={onClick}
                            />
                        </Tooltip>
                    ))}
                </div>
            )}
        </div>
    );
}
