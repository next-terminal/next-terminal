import {Spin} from "antd";
import {useTranslation} from "react-i18next";

const Landing = ({fullPage = false}: {fullPage?: boolean}) => {
    const {t} = useTranslation();
    return (
        <div
            role="status"
            aria-label={t('general.loading_detail')}
            className={fullPage ? 'grid min-h-dvh place-items-center' : 'grid h-full min-h-64 place-items-center'}
        >
            <Spin delay={200}/>
        </div>
    );
};

export default Landing;
