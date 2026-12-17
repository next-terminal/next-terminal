import React, {Key} from 'react';
import {ConfigProvider, Tooltip, Tree, Typography} from 'antd';
import {TreeDataNodeWithExtra} from '@/api/portal-api';
import {cn} from '@/lib/utils';
import clsx from 'clsx';
import {getImgColor} from '@/helper/asset-helper';

interface AssetTreeProps {
    treeData: TreeDataNodeWithExtra[];
    expandedKeys: Key[];
    onExpand: (keys: Key[]) => void;
    onNodeDoubleClick: (node: TreeDataNodeWithExtra) => void;
}

/**
 * AssetTree 组件
 * 渲染资产树，支持双击打开和复制 IP
 */
const AssetTree = React.memo(({
                                  treeData,
                                  expandedKeys,
                                  onExpand,
                                  onNodeDoubleClick,
                              }: AssetTreeProps) => {
    // 渲染节点图标
    const renderLogo = (node: TreeDataNodeWithExtra) => {
        if (!node.isLeaf) {
            return undefined;
        }
        if (node.extra?.logo) {
            return <img className={'h-4 w-4 shrink-0'} src={node.extra?.logo} alt={'logo'}/>;
        }
        return (
            <div
                className={clsx(
                    `w-4 h-4 shrink-0 rounded flex items-center justify-center text-white`,
                    getImgColor(node.extra?.protocol ?? '')
                )}
                style={{
                    fontSize: 9,
                }}
            >
                {node.title[0]}
            </div>
        );
    };

    return (
        <ConfigProvider theme={{components: {Tree: {indentSize: 16}}}}>
            <Tree
                blockNode
                className="[contain:inline-size]"
                classNames={{
                    item: '[&>.ant-tree-node-content-wrapper]:min-w-0 [&>.ant-tree-node-content-wrapper:has(.access-asset-group-title)]:ps-[4px]',
                }}
                titleRender={(node) => {
                    const title = node.title as string;

                    if (!node.isLeaf) {
                        return (
                            <Tooltip title={title}>
                                <span className="access-asset-group-title block truncate">{title}</span>
                            </Tooltip>
                        );
                    }

                    const inactive = node.extra?.status === 'inactive';
                    const network = node.extra?.network;
                    return (
                        <Tooltip title={
                            <>
                                <div className="break-words">{title}</div>
                                {network && (
                                    <Typography.Paragraph copyable style={{margin: 0}}>
                                        {network}
                                    </Typography.Paragraph>
                                )}
                            </>
                        }>
                            <div
                                className={cn('flex items-center gap-1', inactive && 'grayscale')}
                                onDoubleClick={() => onNodeDoubleClick(node)}
                            >
                                {renderLogo(node)}
                                <span className={cn('min-w-0 truncate', inactive && 'text-gray-500')}>
                                    {title}
                                </span>
                            </div>
                        </Tooltip>
                    );
                }}
                treeData={treeData}
                onExpand={onExpand}
                expandedKeys={expandedKeys}
            />
        </ConfigProvider>
    );
});

AssetTree.displayName = 'AssetTree';

export default AssetTree;
