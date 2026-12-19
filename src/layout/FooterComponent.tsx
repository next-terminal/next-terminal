import {useBranding} from "@/hook/use-branding";

const FooterComponent = () => {

    let brandingQuery = useBranding();

    return (
        <div className={'py-8 px-4 text-center text-sm'}>
            {brandingQuery.data && [brandingQuery.data.name, brandingQuery.data.copyright, brandingQuery.data.version].filter(Boolean).join('｜')}
        </div>
    );
}

export default FooterComponent;