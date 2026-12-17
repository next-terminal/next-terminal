import requests, {baseUrl} from "./core/requests";

export interface ReleaseFeatures {
    licenseRequest: boolean;
    updateCheck: boolean;
    geoIPUpdate: boolean;
}

export interface Branding {
    licensePortalUrl?: string;
    features?: ReleaseFeatures;
    copyright: string;
    name: string;
    version: string;
    icp: string;
    publicSecurityFiling?: string;
    debug: boolean;
}

class BrandingApi {
    getBranding = async () => {
        return await requests.get(`/branding`) as Branding;
    }

    getLogo = () => {
        return `${baseUrl()}/logo`;
    }
}

let brandingApi = new BrandingApi();
export default brandingApi;