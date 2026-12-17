import React from 'react';
import {Form, Input, Select} from 'antd';
import {useTranslation} from 'react-i18next';
import Disabled from '@/components/Disabled';
import StringListInput from '@/components/StringListInput';
import type {IPSetOption} from '@/api/ip-set-api';
import type {WebsitePublicRuleGroup} from './types';
import {hasPublicGroupGeo} from './utils';

interface PublicRuleGroupFieldsProps {
    index: number;
    group: WebsitePublicRuleGroup;
    hasPremiumFeatures: boolean;
    ipSets: IPSetOption[];
    ipSetsLoading: boolean;
}

const PublicRuleGroupFields: React.FC<PublicRuleGroupFieldsProps> = ({index, group, hasPremiumFeatures, ipSets, ipSetsLoading}) => {
    const {t} = useTranslation();
    const tagSeparators = [',', '，'];

    return <div>
        <Form.Item label={t('assets.limit_ip')} name={[index, 'ip']} extra={t('assets.limit_ip_tip')}>
            <Input.TextArea
                autoSize={{minRows: 3, maxRows: 8}}
                placeholder={"192.168.1.0/24\n10.0.0.1\n172.16.0.1-172.16.0.255"}/>
        </Form.Item>
        <Form.Item label={t('ip_set.reference')} name={[index, 'ipSetIds']} extra={t('ip_set.reference_tip')}>
            <Select mode="multiple" loading={ipSetsLoading} options={ipSets.filter(item => item.enabled).map(item => ({value: item.id, label: item.name}))}/>
        </Form.Item>
        <Disabled feature="website_geo" compact disabled={!hasPremiumFeatures && !hasPublicGroupGeo(group)}>
            <div className="mb-6">
                <div className="mb-2 text-sm">{t('assets.public_geo_rules')}</div>
                <div className="mb-3 text-xs text-gray-500">{t('assets.public_geo_rules_tip')}</div>
                <div className="rounded-lg border border-gray-200 bg-gray-50/60 p-4 dark:border-gray-700 dark:bg-gray-800/30">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                        <Form.Item label={t('assets.limit_country')} name={[index, 'countries']}
                                   style={{marginBottom: 0}}>
                            <Select
                                mode='tags'
                                tokenSeparators={tagSeparators}
                                placeholder={t('assets.limit_country_placeholder')}/>
                        </Form.Item>
                        <Form.Item label={t('assets.limit_province')} name={[index, 'provinces']}
                                   style={{marginBottom: 0}}>
                            <Select
                                mode='tags'
                                tokenSeparators={tagSeparators}
                                placeholder={t('assets.limit_province_placeholder')}/>
                        </Form.Item>
                        <Form.Item label={t('assets.limit_city')} name={[index, 'cities']}
                                   style={{marginBottom: 0}}>
                            <Select
                                mode='tags'
                                tokenSeparators={tagSeparators}
                                placeholder={t('assets.limit_city_placeholder')}/>
                        </Form.Item>
                    </div>
                </div>
            </div>
        </Disabled>
        <div className="flex flex-col gap-3">
            <StringListInput
                name={[index, 'headerWhitelist']}
                label={t('assets.public_header_whitelist')}
                extra={t('assets.public_header_whitelist_tip')}
                placeholder={t('assets.public_header_whitelist_placeholder')}
            />
            <StringListInput
                name={[index, 'pathWhitelist']}
                label={t('assets.public_path_whitelist')}
                extra={t('assets.public_path_whitelist_tip')}
                placeholder={t('assets.public_path_whitelist_placeholder')}
            />
        </div>
    </div>;
};

export default PublicRuleGroupFields;
