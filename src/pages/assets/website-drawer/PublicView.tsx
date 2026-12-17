import React from 'react';
import {Alert, Button, Checkbox, ConfigProvider, DatePicker, Form, Input, Switch} from "antd";
import {useTranslation} from "react-i18next";
import dayjs, {Dayjs} from "dayjs";
import ipSetApi from "@/api/ip-set-api";
import {useQuery} from "@tanstack/react-query";
import PublicRuleGroupFields from "./PublicRuleGroupFields";

import {DeleteOutlined, PlusOutlined} from "@ant-design/icons";
import {hasPublicGroupConditions, hasPublicGroupGeo} from "./utils";
import type {WebsitePublicRuleGroup} from "./types";

interface PublicViewProps {
    hasPremiumFeatures: boolean;
}

const PublicView: React.FC<PublicViewProps> = ({hasPremiumFeatures}) => {
    const {t} = useTranslation();
    const form = Form.useFormInstance();
    const publicEnabled = Form.useWatch(['public', 'enabled'], form);
    const timeLimit = Form.useWatch(['public', 'timeLimit'], form);
    const groups: WebsitePublicRuleGroup[] = Form.useWatch(['public', 'ruleGroups'], form) || [];
    const password = Form.useWatch(['public', 'password'], form);
    const rulesLocked = !hasPremiumFeatures && groups.some(hasPublicGroupGeo);

    const disabledDate = (current: Dayjs) => {
        return current && current < dayjs();
    };

    const handleTimeLimitChange = (e: any) => {
        if (!e.target.checked) {
            form.setFieldValue(['public', 'expiredAt'], undefined);
        }
    };

    const ipSetsQuery = useQuery({queryKey: ['ip-set-options'], queryFn: ipSetApi.options});
    const unavailableGroups = ipSetsQuery.isSuccess ? groups.flatMap((group, index) =>
        group.ipSetIds?.some(id => !ipSetsQuery.data.some(item => item.id === id && item.enabled)) ? [index + 1] : []
    ) : [];

    return <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 px-4 py-3 dark:border-gray-700">
            <div className="font-medium">{t('assets.public_access_switch')}</div>
            <Form.Item name={['public', 'enabled']} valuePropName="checked" style={{marginBottom: 0}}>
                <Switch checkedChildren={t('general.yes')} unCheckedChildren={t('general.no')}/>
            </Form.Item>
        </div>

        {publicEnabled && (
            <div className="flex flex-col gap-4">
                <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                    <div className="mb-4">
                        <div className="font-medium">{t('assets.public_validity')}</div>
                        <div className="mt-1 text-xs text-gray-500">{t('assets.public_validity_tip')}</div>
                    </div>
                    <Form.Item name={['public', 'timeLimit']} valuePropName="checked">
                        <Checkbox
                            onChange={handleTimeLimitChange}>{t('assets.limit_time_enabled')}</Checkbox>
                    </Form.Item>

                    {timeLimit && <Form.Item label={t('assets.limit_time')} name={['public', 'expiredAt']}
                                             style={{marginBottom: 0}}>
                        <DatePicker
                            allowClear={true}
                            disabledDate={disabledDate}
                            showTime={true}
                            className="w-full"/>
                    </Form.Item>}
                </div>

                <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                    <div className="mb-4">
                        <div className="font-medium">{t('assets.public_password_access')}</div>
                        <div className="mt-1 text-xs text-gray-500">{t('assets.public_password_access_tip')}</div>
                    </div>
                    <Form.Item label={t('assets.limit_password')} name={['public', 'password']}
                               style={{marginBottom: 0}}>
                        <Input.Password
                            autoComplete='new-password'
                            name='public-access-password'
                            spellCheck={false}
                            placeholder={t('assets.public_password_placeholder')}/>
                    </Form.Item>
                </div>

                <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                    <div className="mb-4">
                        <div className="font-medium">{t('assets.public_access_rules')}</div>
                        <div className="mt-1 text-xs text-gray-500">{t('assets.public_rule_relation_tip')}</div>
                    </div>

                    {rulesLocked && <div className="mb-4"><Alert type="info" showIcon title={t('assets.public_groups_locked')}/></div>}
                    {unavailableGroups.length > 0 && <div className="mb-4"><Alert type="warning" showIcon
                        title={t('assets.public_groups_ip_unavailable', {groups: unavailableGroups.join(', ')})}/></div>}
                    <ConfigProvider componentDisabled={rulesLocked}>
                        <Form.List name={['public', 'ruleGroups']} rules={[{
                            validator: async (_, value: WebsitePublicRuleGroup[] = []) => {
                                if (value.length > 50) throw new Error(t('assets.public_groups_limit'));
                                if (value.some(group => !hasPublicGroupConditions(group))) {
                                    throw new Error(t('assets.public_group_empty'));
                                }
                            }
                        }]}>
                            {(fields, {add, remove}, {errors}) => <div className="flex flex-col gap-4">
                                {fields.map(field => <React.Fragment key={field.key}>
                                    {field.name > 0 && <div className="text-center font-medium text-blue-600">{t('assets.public_group_or')}</div>}
                                    <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                                        <div className="mb-3 flex items-center justify-between gap-3">
                                            <div className="font-medium">{t('assets.public_group_title', {index: field.name + 1})}</div>
                                            <Button type="text" danger disabled={rulesLocked} icon={<DeleteOutlined/>}
                                                aria-label={t('assets.public_group_delete', {index: field.name + 1})}
                                                onClick={() => remove(field.name)}/>
                                        </div>
                                        <Form.Item name={[field.name, 'name']} label={t('assets.public_group_name')}>
                                            <Input maxLength={100} placeholder={t('assets.public_group_name_placeholder')}/>
                                        </Form.Item>
                                        <div className="mb-4 text-xs text-gray-500">{t('assets.public_group_and')}</div>
                                        <PublicRuleGroupFields index={field.name} group={groups[field.name] || {}}
                                            hasPremiumFeatures={hasPremiumFeatures} ipSets={ipSetsQuery.data || []}
                                            ipSetsLoading={ipSetsQuery.isLoading}/>
                                    </div>
                                </React.Fragment>)}
                                <Form.ErrorList errors={errors}/>
                                <Button type="dashed" block icon={<PlusOutlined/>} disabled={rulesLocked || fields.length >= 50}
                                    onClick={() => add({})}>{t('assets.public_group_add')}</Button>
                            </div>}
                        </Form.List>
                    </ConfigProvider>
                    {groups.length === 0 && !password && <div className="mt-4"><Alert type="warning" showIcon title={t('assets.public_anonymous_warning')}/></div>}

                </div>
            </div>
        )}
    </div>;
};
export default PublicView;
