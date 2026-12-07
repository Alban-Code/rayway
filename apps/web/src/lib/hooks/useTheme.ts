import { useCallback, useSyncExternalStore } from "react"

export type Theme = "light" | "dark"

const STORAGE_KEY = "rayway-theme"

// index.html sets data-theme before first paint; the document is the source of truth.
function read(): Theme {
    return document.documentElement.dataset.theme === "dark" ? "dark" : "light"
}

function subscribe(onChange: () => void) {
    const observer = new MutationObserver(onChange)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] })
    return () => observer.disconnect()
}

export function useTheme() {
    const theme = useSyncExternalStore(subscribe, read, () => "light" as Theme)

    const toggle = useCallback(() => {
        const next: Theme = read() === "dark" ? "light" : "dark"
        document.documentElement.dataset.theme = next
        try { localStorage.setItem(STORAGE_KEY, next) } catch { /* private mode: the choice lasts for the session */ }
    }, [])

    return { theme, toggle }
}
