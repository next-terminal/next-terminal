import {rotationMessage} from "./rotation-message";
import {useTranslation} from 'react-i18next';
import {isApiError} from '@/api/core/api-error';
import {Alert, Modal, Spin} from 'antd';
import {skipToken, useQuery} from '@tanstack/react-query';
import {CheckCircleFilled, CloseCircleFilled} from '@ant-design/icons';
import credentialRotationApi, {RotationTask} from '@/api/credential-rotation-api';

const RotationResultModal = ({
    handleCancel,
    task,
}: Props) => {
    const {t} = useTranslation();

    const query = useQuery({
        queryKey: ['credential-rotation-task', task?.id],
        queryFn: task ? () => credentialRotationApi.getTask(task.id) : skipToken,
        initialData: task,
        refetchInterval: query => {
            const error = query.state.error;
            if (isApiError(error) && [401, 403, 404].includes(error.status)) {
                return false;
            }
            return ['pending', 'running'].includes(query.state.data?.status ?? '') ? 2000 : false;
        },
        retry: false,
    });
    const progress = query.data;
    const results = progress?.results ?? [];
    const running = progress?.status === 'running';
    const pending = progress?.status === 'pending';
    const resultByAsset = new Map(results.map(result => [result.assetId, result]));
    const attemptedIds = new Set(progress?.attemptedIds);
    const successCount = results.filter(item => item.success).length;

    return <Modal
        title={progress ? t(`assets.rotation.task_status.${progress.status}`) : t('assets.rotation.task_title')}
        open={task !== undefined}
        footer={null}
        width={560}
        onCancel={handleCancel}
        destroyOnHidden={true}
    >
        {query.isError && <div className="mb-3">
            <Alert type="warning" showIcon title={t('assets.rotation.task_poll_failed')}/>
        </div>}
        {(pending || running) && !query.isError && <div role="status" className="flex items-center gap-3">
            <Spin size="small"/>
            <div>
                <div>{progress.currentAsset
                    ? t('assets.rotation.task_current_asset', {asset: progress.currentAsset})
                    : t(pending ? 'assets.rotation.task_status.pending' : 'assets.rotation.task_running')}</div>
                {progress.phase && <div>{t(`assets.rotation.task_phase.${progress.phase}`)}</div>}
                <div>{t('assets.rotation.task_attempted', {count: progress.attempted})}</div>
            </div>
        </div>}
        {progress?.message && <div className="mb-3">
            <Alert type={progress.status === 'review' ? 'warning' : 'error'} showIcon title={rotationMessage(progress.message, t)}/>
        </div>}
        {progress?.status === 'review' && progress.phase && <div className="mb-3">
            {t(`assets.rotation.task_phase.${progress.phase}`)}
        </div>}
        {results.length > 0 && <div className="mb-3">
            {t('assets.rotation.result_title', {success: successCount, total: results.length})}
        </div>}
        <div className="flex max-h-[420px] flex-col gap-2 overflow-auto">
            {(progress?.targets ?? []).map(target => {
                const result = resultByAsset.get(target.assetId);
                const state = progress?.currentAssetId === target.assetId
                    ? 'running'
                    : attemptedIds.has(target.assetId) ? 'attempted' : 'pending';
                return <div key={target.assetId} className="flex items-start gap-2 rounded-md border border-gray-100 p-2 dark:border-gray-800">
                    {result && (result.success
                        ? <CheckCircleFilled className="mt-0.5 text-green-500"/>
                        : <CloseCircleFilled className="mt-0.5 text-red-500"/>)}
                    <div className="min-w-0 flex-1">
                        <div className="font-medium">{target.assetName}</div>
                        <div className="text-sm break-all text-gray-500">
                            {result
                                ? rotationMessage(result.message, t) || t(`assets.rotation.task_status.${result.success ? 'success' : 'failed'}`)
                                : t(`assets.rotation.task_status.${progress?.status === 'review' ? 'review' : progress?.status === 'failed' ? 'skipped' : state}`)}
                        </div>
                    </div>
                </div>;
            })}
            {results.filter(result => !result.assetId).map((result, index) =>
                <Alert key={index} type="error" showIcon title={rotationMessage(result.message, t)}/>)}
        </div>
    </Modal>;
};

interface Props {
    handleCancel: () => void;
    task?: RotationTask;
}

export default RotationResultModal;
