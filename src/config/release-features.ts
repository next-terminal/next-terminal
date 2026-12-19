import {useBranding} from "@/hook/use-branding";

// 与其他 branding 使用者共用缓存；未加载或未配置时按禁用处理。
export const useReleaseFeatures = () => {
    const query = useBranding();
    return {
        ...query,
        features: query.data?.features ?? {licenseRequest: false, updateCheck: false, geoIPUpdate: false},
    };
};
