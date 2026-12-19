// components/ControlButtons.tsx
import React from 'react';
import {Dropdown, FloatButton, type MenuProps} from 'antd';
import {
    AimOutlined,
    CopyOutlined,
    ExpandOutlined,
    FolderOutlined,
    ShareAltOutlined,
    ToolOutlined,
    WindowsOutlined
} from '@ant-design/icons';
import {useTranslation} from 'react-i18next';

interface Props {
    sessionId?: string;
    hasFileSystem?: boolean;
    onOpenFS: () => void;
    onShare: () => void;
    onClipboard: () => void;
    remoteCursorVisible?: boolean;
    onToggleRemoteCursor: () => void;
    onFull: () => void;
    onSendKeys: (keys: string[]) => void;
}

const comboMenu: MenuProps['items'] = [
    {key: '65507+65513+65535', label: 'Ctrl+Alt+Delete'},
    {key: '65507+65513+65228', label: 'Ctrl+Alt+Backspace'},
    {key: '65515+100', label: 'Window+D'},
    {key: '65515+101', label: 'Window+E'},
    {key: '65515+114', label: 'Window+R'},
    {key: '65515+120', label: 'Window+X'},
    {key: '65515', label: 'Window'},
    // …other combos
];

const ControlButtons: React.FC<Props> = ({remoteCursorVisible, onToggleRemoteCursor, hasFileSystem, onOpenFS, onShare, onClipboard, onFull, onSendKeys}) => {
    const {t} = useTranslation();
    const cursorAction = t(remoteCursorVisible ? 'access.hide_remote_cursor' : 'access.show_remote_cursor');

    const handleMenuClick = (e: any) => {
        const keys = e.key.split('+');
        onSendKeys(keys);
    };

    return (
        <FloatButton.Group shape="circle" trigger="click" icon={<ToolOutlined/>}>
            {hasFileSystem &&
                <FloatButton icon={<FolderOutlined/>} tooltip={t('assets.filesystem')} onClick={onOpenFS}/>}
            <FloatButton icon={<ShareAltOutlined/>} tooltip={t('access.session.share.action')} onClick={onShare}/>
            <FloatButton icon={<CopyOutlined/>} tooltip={t('access.clipboard')} onClick={onClipboard}/>
            <Dropdown menu={{items: comboMenu, onClick: handleMenuClick}} trigger={['click']} placement="bottomLeft">
                <FloatButton icon={<WindowsOutlined/>} tooltip={t('access.combination_key')}/>
            </Dropdown>
            {remoteCursorVisible !== undefined && (
                <FloatButton icon={<AimOutlined/>}
                             type={remoteCursorVisible ? 'primary' : 'default'}
                             tooltip={cursorAction}
                             aria-label={cursorAction}
                             onClick={onToggleRemoteCursor}/>
            )}
            <FloatButton icon={<ExpandOutlined/>} tooltip={t('access.toggle_full_screen')} onClick={onFull}/>
        </FloatButton.Group>
    );
};

export default ControlButtons;
