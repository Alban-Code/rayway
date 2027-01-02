import { useTranslation } from "react-i18next"
import { PageHeader } from "@/components/layouts/PageHeader"

// L'adresse à laquelle exercer ses droits : la boîte doit exister avant l'ouverture du site.
const CONTACT_EMAIL = "contact@rayway.fr"

export function PrivacyPage() {
    const { t } = useTranslation()

    return (
        <div className="flex flex-col h-full">
            <PageHeader title={t("privacy.title")} />
            <div className="flex-1 overflow-auto">
                <article className="privacy-page">
                    <p>{t("privacy.intro")}</p>

                    <h2>{t("privacy.dataTitle")}</h2>
                    <ul>
                        <li>{t("privacy.account")}</li>
                        <li>{t("privacy.sessions")}</li>
                        <li>{t("privacy.decks")}</li>
                        <li>{t("privacy.invitation")}</li>
                    </ul>

                    <h2>{t("privacy.useTitle")}</h2>
                    <p>{t("privacy.use")}</p>

                    <h2>{t("privacy.cookiesTitle")}</h2>
                    <p>{t("privacy.cookies")}</p>

                    <h2>{t("privacy.othersTitle")}</h2>
                    <p>{t("privacy.others")}</p>

                    <h2>{t("privacy.durationTitle")}</h2>
                    <p>{t("privacy.duration")}</p>

                    <h2>{t("privacy.rightsTitle")}</h2>
                    <p>{t("privacy.rights", { email: CONTACT_EMAIL })}</p>
                </article>
            </div>
        </div>
    )
}
