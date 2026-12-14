import "i18next"
import type { Translations } from "./resources"

// Les clés passées à t() sont vérifiées à la compilation.
declare module "i18next" {
    interface CustomTypeOptions {
        resources: { translation: Translations }
    }
}
