import { useTranslation } from "react-i18next"
import { loadErrorKey } from "@/lib/apiErrors"
import { CardDetailView } from "@/components/cards/detail/CardDetailView"
import { useCardDetail } from "@/lib/hooks/useCardDetail"
import { useLocation, useNavigate, useParams } from "react-router"
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { CardDetailSkeleton } from "@/components/cards/detail/CardDetailSkeleton";
import { useCardsFilter } from "@/lib/hooks/useCardsFilter";

export function CardDetailSheet() {
    const { t } = useTranslation()

    const { lang } = useCardsFilter()
    const { code } = useParams<{ code: string }>();
    const navigate = useNavigate();
    const { data, isPending, error } = useCardDetail(code!, lang);
    const location = useLocation()

    return (
        <Sheet
            modal={false}
            open={true}
            onOpenChange={(open) => { if (!open) navigate({ pathname: '/cards', search: location.search }); }}
        >
            <SheetContent
                side="right"
                showOverlay={false}
                onInteractOutside={(e) => e.preventDefault()}
                className="data-[side=right]:w-full data-[side=right]:lg:max-w-sm data-[side=right]:xl:max-w-[34rem]"
            >
                {/* Seul le contenu défile : le bouton de fermeture reste à l'écran. */}
                <div className="flex-1 overflow-y-auto pt-8 xl:pt-0">
                {isPending && !data && <CardDetailSkeleton />}
                {error && <div className="p-6 text-destructive">{t(loadErrorKey(error, "cards.detailError"))}</div>}
                {data && (
                    <div key={data.code} className="mx-auto max-w-2xl animate-in fade-in-50 duration-200">
                        <CardDetailView card={data} requestedLang={lang} />
                    </div>
                )}
                </div>
            </SheetContent>
        </Sheet>
    );
}