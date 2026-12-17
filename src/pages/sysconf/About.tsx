import {useReleaseFeatures} from "@/config/release-features";
import {Button, Modal, Spin, Tag, Typography} from "antd";
import {CheckCircleOutlined, InfoCircleOutlined} from "@ant-design/icons";
import {useTranslation} from "react-i18next";
import {useQuery} from "@tanstack/react-query";
import propertyApi from "@/api/property-api";
import {useState} from "react";
import {VersionInfo} from "@/components/VersionInfo";
import {MarkdownRenderer} from "@/components/MarkdownRenderer";

interface AboutProps {
    compact?: boolean;
}

const About = ({compact = false}: AboutProps) => {
    const {t} = useTranslation();
    const release = useReleaseFeatures();
    const [changelogOpen, setChangelogOpen] = useState(false);

    const versionQuery = useQuery({
        queryKey: ['version'],
        queryFn: propertyApi.getLatestVersion,
        enabled: release.features.updateCheck,
        staleTime: 30 * 60 * 1000,
    });

    const version = versionQuery.data;

    if (!release.features.updateCheck) {
        return <div className="space-y-4">
            <VersionInfo
                label={t('settings.about.current_version')}
                isPending={release.isLoading}
                error={release.error}
                value={release.data?.version}
                errorText={t('general.error')}
                isMobile={compact}
            />
        </div>;
    }

    if (compact) {
        return <div className="w-[min(360px,calc(100vw-48px))] space-y-4">
            <VersionInfo label={t('settings.about.current_version')}
                isPending={release.isLoading} error={release.error} value={release.data?.version}
                errorText={t('general.error')} isMobile/>
            <Typography.Text type="secondary">
                {versionQuery.isPending ? t('general.loading') : versionQuery.isError
                    ? t('settings.about.version_check_failed') : version?.upgrade
                        ? t('settings.about.update_available', {version: version.latestVersion})
                        : t('settings.about.up_to_date')}
            </Typography.Text>
            {version?.content?.trim() && <div>
                <Button onClick={() => setChangelogOpen(true)}>{t('settings.about.view_changelog')}</Button>
            </div>}
            <Modal open={changelogOpen} onCancel={() => setChangelogOpen(false)} footer={null}
                title={`${t('settings.about.changelog')} · ${version?.latestVersion || ''}`} width={760}>
                <div className="max-h-[65vh] overflow-y-auto">
                    <MarkdownRenderer text={version?.content || ''}/>
                </div>
            </Modal>
        </div>;
    }

    return (
        <Spin spinning={versionQuery.isPending}>
            <div className="max-w-3xl space-y-5">
                <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <Typography.Title level={5} className="!mb-0">
                            {t('settings.about.version_update')}
                        </Typography.Title>
                        {version && (
                            <Tag
                                color={version.upgrade ? 'blue' : 'success'}
                                icon={version.upgrade ? <InfoCircleOutlined/> : <CheckCircleOutlined/>}
                            >
                                {version.upgrade
                                    ? t('settings.about.new_version')
                                    : t('settings.about.latest_status')}
                            </Tag>
                        )}
                    </div>
                    <Typography.Text type="secondary">
                        {versionQuery.isError
                            ? t('settings.about.version_check_failed')
                            : version?.upgrade
                                ? t('settings.about.update_available', {version: version.latestVersion})
                                : t('settings.about.up_to_date')}
                    </Typography.Text>
                </div>

                <div className="flex flex-col gap-1">
                    <VersionInfo
                        label={t('settings.about.current_version')}
                        isPending={versionQuery.isPending}
                        error={versionQuery.error}
                        value={version?.currentVersion}
                        errorText={t('general.error')}
                        isMobile={compact}
                    />
                    <VersionInfo
                        label={t('settings.about.latest_version')}
                        isPending={versionQuery.isPending}
                        error={versionQuery.error}
                        value={version?.latestVersion}
                        errorText={t('general.error')}
                        isMobile={compact}
                    />
                </div>

                {version?.content?.trim() && <section className="space-y-3">
                    <Typography.Title level={5}>{t('settings.about.changelog')}</Typography.Title>
                    <MarkdownRenderer text={version.content} isMobile={compact}/>
                </section>}
            </div>
        </Spin>
    );
};

export default About;
