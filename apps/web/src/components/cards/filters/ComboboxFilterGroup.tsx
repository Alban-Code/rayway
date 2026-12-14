import { useTranslation } from "react-i18next"
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox"

type ComboboxFilterGroupProps<T> = {
    items: readonly T[]
    value: T[]
    onValueChange: (selected: T[]) => void
    itemToLabel: (item: T) => string
    itemKey: (item: T) => string | number
    placeholder?: string
    emptyMessage?: string
    // Où accrocher la liste ; par défaut, à la page.
    popupContainer?: HTMLElement | null
}

export function ComboboxFilterGroup<T>({ items, value, onValueChange, itemToLabel, itemKey, placeholder, emptyMessage, popupContainer }: ComboboxFilterGroupProps<T>) {
    const { t } = useTranslation()
    return (
        <Combobox
            multiple
            autoHighlight
            items={items}
            value={value}
            onValueChange={onValueChange}
            itemToStringLabel={itemToLabel}
            isItemEqualToValue={(a, b) => itemKey(a) === itemKey(b)}
        >
            <ComboboxInput placeholder={placeholder ?? t("filters.searchPlaceholder")} />
            <ComboboxContent container={popupContainer}>
                <ComboboxEmpty>{emptyMessage ?? t("filters.noResults")}</ComboboxEmpty>
                <ComboboxList>
                    {(item: T) => (
                        <ComboboxItem key={itemKey(item)} value={item}>
                            {itemToLabel(item)}
                        </ComboboxItem>
                    )}
                </ComboboxList>
            </ComboboxContent>
        </Combobox>
    )
}