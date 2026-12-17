import {Button, Card, Form, Input, Select, Typography} from 'antd';
import {useTranslation} from 'react-i18next';
import type {WebsiteRequestRule} from './types';

const redirectStatuses = [302, 301, 307, 308];
const responseStatuses = [200, 204, 404];
const defaultRule = {
    action: 'redirect',
    status: 302,
    contentType: 'text/plain',
} satisfies Partial<WebsiteRequestRule>;

const httpMethods = [
    'GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'CONNECT', 'TRACE',
    'PROPFIND', 'PROPPATCH', 'REPORT', 'MKCOL', 'MKCALENDAR', 'COPY', 'MOVE', 'LOCK', 'UNLOCK', 'ACL', 'SEARCH',
];
const canonicalPath = /^\/(?!\/)[^%\\?#\p{Cc}]*$/u;

function RequestMethodsSelect({value, onChange, id}: {
    value?: string[];
    onChange?: (value: string[]) => void;
    id?: string;
}) {
    const {t} = useTranslation();
    const options = [...new Set([...httpMethods, ...(value ?? [])])].map(method => ({value: method, label: method}));
    return <Select
        id={id}
        mode="multiple"
        allowClear
        options={options}
        value={value}
        onChange={onChange}
        placeholder={t('assets.request_rules.any_method')}
    />;
}

function RequestRulesView() {
    const {t} = useTranslation();
    const form = Form.useFormInstance();
    const pathRules = [
        {required: true, message: t('assets.request_rules.path_required')},
        {
            validator: (_: unknown, value?: string) => {
                if (!value || (canonicalPath.test(value) && !value.includes('//') && !/\/\.{1,2}(?:\/|$)/.test(value))) {
                    return Promise.resolve();
                }
                return Promise.reject(new Error(t('assets.request_rules.path_required')));
            },
        },
    ];

    return (
        <div className="flex flex-col gap-4 pt-3">
            <Typography.Text type="secondary">
                {t('assets.request_rules.description')}
            </Typography.Text>
            <Form.List name="requestRules">
                {(fields, {add, remove}) => (
                    <>
                        {fields.map(({key, name}) => (
                            <Card key={key} size="small" title={t('assets.request_rules.rule', {number: name + 1})}
                                  extra={<Button type="link" danger size="small" onClick={() => remove(name)}>
                                      {t('actions.delete')}
                                  </Button>}>
                                <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                                    <Form.Item name={[name, 'path']} label={t('assets.request_rules.source_path')}
                                               rules={pathRules}>
                                        <Input placeholder="/.well-known/caldav"/>
                                    </Form.Item>
                                    <Form.Item name={[name, 'methods']} label={t('assets.request_rules.method')}>
                                        <RequestMethodsSelect/>
                                    </Form.Item>
                                    <Form.Item name={[name, 'action']} label={t('assets.request_rules.action')}
                                               rules={[{required: true}]}>
                                        <Select
                                            options={[
                                                {value: 'redirect', label: t('assets.request_rules.redirect')},
                                                {value: 'respond', label: t('assets.request_rules.respond')},
                                            ]}
                                            onChange={(action: WebsiteRequestRule['action']) => {
                                                form.setFieldValue(['requestRules', name, 'status'], action === 'redirect' ? 302 : 200);
                                                const contentTypeField = ['requestRules', name, 'contentType'];
                                                if (action === 'respond' && !form.getFieldValue(contentTypeField)) {
                                                    form.setFieldValue(contentTypeField, 'text/plain');
                                                }
                                            }}
                                        />
                                    </Form.Item>
                                    <Form.Item noStyle shouldUpdate>
                                        {() => {
                                            const redirect = form.getFieldValue(['requestRules', name, 'action']) === 'redirect';
                                            const status = form.getFieldValue(['requestRules', name, 'status']);
                                            return <>
                                                <Form.Item name={[name, 'status']} label={t('assets.request_rules.status')}
                                                           rules={[{required: true}]}>
                                                    <Select options={(redirect ? redirectStatuses : responseStatuses)
                                                        .map(value => ({value, label: String(value)}))}/>
                                                </Form.Item>
                                                {redirect ? (
                                                    <Form.Item name={[name, 'targetPath']} label={t('assets.request_rules.target_path')}
                                                               rules={pathRules} className="sm:col-span-2">
                                                        <Input placeholder="/remote.php/dav/"/>
                                                    </Form.Item>
                                                ) : status !== 204 && <>
                                                    <Form.Item name={[name, 'contentType']} label={t('assets.request_rules.content_type')}
                                                               rules={[{required: true}]} className="sm:col-span-2">
                                                        <Select options={[
                                                            {value: 'text/plain', label: 'text/plain'},
                                                            {value: 'application/json', label: 'application/json'},
                                                        ]}/>
                                                    </Form.Item>
                                                    <Form.Item name={[name, 'body']} label={t('assets.request_rules.body')}
                                                               className="sm:col-span-2"
                                                               rules={[{
                                                                   validator: async (_, value?: string) => {
                                                                       if (new TextEncoder().encode(value ?? '').length > 16 * 1024) {
                                                                           throw new Error(t('assets.request_rules.body_limit'));
                                                                       }
                                                                       if (form.getFieldValue(['requestRules', name, 'contentType']) === 'application/json') {
                                                                           try {
                                                                               JSON.parse(value ?? '');
                                                                           } catch {
                                                                               throw new Error(t('assets.request_rules.invalid_json'));
                                                                           }
                                                                       }
                                                                   },
                                                               }]}>
                                                        <Input.TextArea autoSize={{minRows: 2, maxRows: 8}}/>
                                                    </Form.Item>
                                                </>}
                                            </>;
                                        }}
                                    </Form.Item>
                                </div>
                            </Card>
                        ))}
                        <Button type="dashed" block disabled={fields.length >= 50} onClick={() => add(defaultRule)}>
                            {t('assets.request_rules.add')}
                        </Button>
                    </>
                )}
            </Form.List>
        </div>
    );
}

export default RequestRulesView;
