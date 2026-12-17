import agentGatewayApi,{ RegisterParam } from "@/api/agent-gateway-api";
import agentGatewayTokenApi from "@/api/agent-gateway-token-api";
import { baseUrl } from "@/api/core/requests";
import { useMutation,useQuery } from "@tanstack/react-query";
import { Input,Modal,Select,Typography } from 'antd';
import clsx from "clsx";
import {useEffect, useState} from 'react';
import { useTranslation } from "react-i18next";

const {Paragraph} = Typography;

interface Props {
    open: boolean
    handleCancel: () => void
}

const linuxImg = new URL('@/assets/images/linux.png', import.meta.url).href;
const windowsImg = new URL('@/assets/images/windows.png', import.meta.url).href;
const macosImg = new URL('@/assets/images/macos.png', import.meta.url).href;

const shellQuote = (value: string) => `'${value.replaceAll("'", "'\"'\"'")}'`;

const getInstallCommand = (endpoint: string, token: string) => {
    const installUrl = `${endpoint.replace(/\/+$/, '')}/api/agent/install.sh`;
    return `curl --fail --show-error --silent --location --insecure ${shellQuote(installUrl)} | sudo bash -s -- ${shellQuote(token)}`;
};

const AgentGatewayRegister = ({
                                  open,
                                  handleCancel,
                              }: Props) => {
    const {t} = useTranslation();

    let [param, setParam] = useState<RegisterParam>({
        endpoint: "", token: ""
    });
    let [os, setOS] = useState('linux');
    let tokenQuery = useQuery({
        queryKey: ['agent-gateway-tokens'],
        queryFn: agentGatewayTokenApi.getAll,
        enabled: open,
    });

    let query = useQuery({
        queryKey: ['agent-gateway-register-param'],
        queryFn: agentGatewayApi.getRegisterParam,
        enabled: open,
    });
    const setRegisterAddrMutation = useMutation({
        mutationFn: agentGatewayApi.setRegisterAddr,
    });

    useEffect(() => {
        if (query.data) {
            const data = query.data;
            if (data.endpoint === '') {
                const endpoint = window.location.origin;
                setParam({...data, endpoint});
                setRegisterAddrMutation.mutate(endpoint);
            } else {
                setParam(data);
            }
        }
    }, [query.data]);

    const options = [
        {key: 'linux', label: 'Linux', img: linuxImg},
        {key: 'windows', label: 'Windows', img: windowsImg},
        {key: 'macos', label: 'macOS', img: macosImg},
    ];

    const renderInstallShell = (os: string) => {
        switch (os) {
            case 'linux':
                return <div className={'space-y-2'}>
                    <div className={'font-medium'}>{t('gateways.install_auto')}</div>
                    <div className={clsx('bg-slate-200 p-4 rounded', 'dark:bg-slate-700')}>
                        <Paragraph copyable={true} style={{margin: 0}}>
                            {getInstallCommand(param.endpoint, param.token)}
                        </Paragraph>
                    </div>
                    <div className={'font-medium mt-4'}>{t('gateways.install_manual')}</div>
                    <div>1. {t('gateways.download_binary')}</div>
                    <div className={'flex items-center gap-2'}>
                        <a href={`${baseUrl()}/agent/downloads/security-gateway-linux-amd64`}>amd64</a>
                        <a href={`${baseUrl()}/agent/downloads/security-gateway-linux-arm64`}>arm64</a>
                    </div>
                    <div>2. {t('gateways.install_step_rename')}</div>
                    <div className={clsx('bg-slate-200 p-4 rounded', 'dark:bg-slate-700')}>
                        <Paragraph copyable={true} style={{margin: 0}}>
                            {`mv security-gateway-linux-amd64 security-gateway && chmod +x security-gateway`}
                        </Paragraph>
                    </div>
                    <div>3. {t('gateways.install_step_register')}</div>
                    <div className={clsx('bg-slate-200 p-4 rounded', 'dark:bg-slate-700')}>
                        <Paragraph copyable={true} style={{margin: 0}}>
                            {`sudo ./security-gateway register --endpoint ${param.endpoint} --token ${param.token} --yes`}
                        </Paragraph>
                    </div>
                </div>;
            case 'windows':
                return <div className={'space-y-2'}>
                    <div>1. {t('gateways.download_binary')}</div>
                    <div>
                        <a href={`${baseUrl()}/agent/downloads/security-gateway-windows-amd64.exe`}>amd64</a>
                    </div>
                    <div>2. {t('gateways.install_step_rename_windows')}</div>
                    <div className={clsx('bg-slate-200 p-4 rounded', 'dark:bg-slate-700')}>
                        <Paragraph copyable={true} style={{margin: 0}}>
                            {`ren security-gateway-windows-amd64.exe security-gateway.exe`}
                        </Paragraph>
                    </div>
                    <div>3. {t('gateways.install_step_register_admin')}</div>
                    <div className={clsx('bg-slate-200 p-4 rounded', 'dark:bg-slate-700')}>
                        <Paragraph copyable={true} style={{margin: 0}}>
                            {`security-gateway.exe register --endpoint ${param.endpoint} --token ${param.token} --yes`}
                        </Paragraph>
                    </div>
                    <div className={'text-sm text-gray-500 dark:text-gray-400'}>
                        {t('gateways.install_windows_service_tip')}
                    </div>
                </div>;
            case 'macos':
                return <div className={'space-y-2'}>
                    <div className={'font-medium'}>{t('gateways.install_auto')}</div>
                    <div className={clsx('bg-slate-200 p-4 rounded', 'dark:bg-slate-700')}>
                        <Paragraph copyable={true} style={{margin: 0}}>
                            {getInstallCommand(param.endpoint, param.token)}
                        </Paragraph>
                    </div>
                    <div className={'font-medium mt-4'}>{t('gateways.install_manual')}</div>
                    <div>1. {t('gateways.download_binary')}</div>
                    <div className={'flex items-center gap-2'}>
                        <a href={`${baseUrl()}/agent/downloads/security-gateway-darwin-arm64`}>arm64</a>
                        <a href={`${baseUrl()}/agent/downloads/security-gateway-darwin-amd64`}>amd64</a>
                    </div>
                    <div>2. {t('gateways.install_step_rename')}</div>
                    <div className={clsx('bg-slate-200 p-4 rounded', 'dark:bg-slate-700')}>
                        <Paragraph copyable={true} style={{margin: 0}}>
                            {`mv security-gateway-darwin-arm64 security-gateway && chmod +x security-gateway`}
                        </Paragraph>
                    </div>
                    <div>3. {t('gateways.install_step_register')}</div>
                    <div className={clsx('bg-slate-200 p-4 rounded', 'dark:bg-slate-700')}>
                        <Paragraph copyable={true} style={{margin: 0}}>
                            {`sudo ./security-gateway register --endpoint ${param.endpoint} --token ${param.token} --yes`}
                        </Paragraph>
                    </div>
                    <div className={'text-sm text-gray-500 dark:text-gray-400'}>
                        {t('gateways.install_system_service_tip')}
                    </div>
                </div>;
        }
    }

    function sanitizeBaseUrl(input: string): string {
        try {
            const url = new URL(input);
            return `${url.protocol}//${url.host}`;
        } catch (err) {
            return ''; // 非法 URL
        }
    }

    return (
        <Modal
            title={t('gateways.register_title')}
            open={open}
            mask={{closable: false}}
            destroyOnHidden={true}
            footer={false}
            onCancel={() => {

                handleCancel();
            }}
        >
            <div className={'mb-2 flex flex-col gap-2'}>
                <div>{t('gateways.server_address')}</div>
                <Input
                    value={param.endpoint}
                    onChange={(e) => {
                        setParam({...param, endpoint: e.target.value});
                    }}
                    onBlur={async () => {
                        let endpoint = sanitizeBaseUrl(param.endpoint) || window.location.origin;
                        setParam({...param, endpoint: endpoint});
                        await agentGatewayApi.setRegisterAddr(endpoint);
                    }}
                />

                <div>{t('gateways.register_token')}</div>
                <Select
                    showSearch={{
                        filterOption: (input, option) => {
                            const searchText = input.toLowerCase();
                            const optionText = option?.label?.toLowerCase() || '';
                            const optionValue = option?.value?.toLowerCase() || '';
                            return optionText.includes(searchText) || optionValue.includes(searchText);
                        },
                    }}
                    placeholder={t('gateways.register_token_placeholder')}
                    options={tokenQuery.data?.map((item) => {
                        return {
                            label: item.id,
                            value: item.id,
                            remark: item.remark,
                        }
                    })}
                    optionRender={(option) => (
                        <div className="flex flex-col py-1">
                            <div className="font-mono text-sm text-gray-800 dark:text-gray-200">
                                {option.data.value}
                            </div>
                            {option.data.remark && (
                                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    {option.data.remark}
                                </div>
                            )}
                        </div>
                    )}
                    value={param.token}
                    onChange={(value) => {
                        setParam({...param, token: value});
                    }}
                />
            </div>

            <div className={'grid grid-cols-3 p-4'}>
                {options.map((item) => {
                    return (
                        <div
                            key={item.key}
                            className={'flex items-center justify-center cursor-pointer'}
                             onClick={() => {
                                 setOS(item.key);
                             }}
                        >
                            <div className={'space-y-2 text-center'}>
                                <img src={item.img} alt={'linux'} className={'w-16 h-16'}/>
                                <div className={'font-medium'}>{item.label}</div>
                                <div className={clsx('h-1 w-full', os === item.key && 'bg-blue-500')}/>
                            </div>
                        </div>
                    )
                })}
            </div>

            <div className={'mt-4 space-y-2'}>
                <div>{t('gateways.install_shell')}</div>
                {renderInstallShell(os)}
            </div>

        </Modal>
    );
};

export default AgentGatewayRegister;
