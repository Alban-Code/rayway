import { languageOnly, leaderPickerSearch, withLanguage } from "./editorHistory";

describe("languageOnly", () => {
    it("ne laisse passer que la langue", () => {
        expect(languageOnly("?q=Luffy&page=3&lang=fr")).toBe("?lang=fr");
        expect(languageOnly("?q=Luffy")).toBe("");
    });
});

describe("leaderPickerSearch", () => {
    it("retrouve les filtres des Leaders, dans la langue choisie depuis l'éditeur", () => {
        expect(leaderPickerSearch("?q=Luffy", "?category=Event&lang=fr")).toBe("?q=Luffy&lang=fr");
        expect(leaderPickerSearch("?q=Luffy&lang=fr", "?costs=2")).toBe("?q=Luffy");
    });

    it("se contente de la langue quand on n'est pas venu de la grille", () => {
        expect(leaderPickerSearch(undefined, "?costs=2&lang=fr")).toBe("?lang=fr");
    });
});

describe("withLanguage", () => {
    it("écrit la langue dans l'adresse en gardant les filtres", () => {
        expect(withLanguage("?q=zoro", "en")).toBe("?q=zoro&lang=en")
        expect(withLanguage("", "fr")).toBe("?lang=fr")
        expect(withLanguage("?lang=en", "fr")).toBe("?lang=fr")
    })
})
