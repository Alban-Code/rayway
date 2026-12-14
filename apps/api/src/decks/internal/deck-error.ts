import { BadRequestException, HttpStatus, NotFoundException } from "@nestjs/common";

// Le code est stable : le client le traduit, le message anglais n'est là que pour le lire.
export type DeckErrorCode =
    | "DECK_LEADER_NOT_LEADER"
    | "DECK_CARD_DON"
    | "DECK_CARD_LEADER"
    | "DECK_CARD_COLOR"
    | "DECK_TOO_MANY_COPIES"
    | "DECK_TOO_LARGE"
    | "DECK_DUPLICATED_LINE"
    | "DECK_UNKNOWN_LANGUAGE"
    | "DECK_UNKNOWN_VARIANT"
    | "DECK_NOT_FOUND";

export function deckRefused(code: DeckErrorCode, message: string) {
    return new BadRequestException({ statusCode: HttpStatus.BAD_REQUEST, error: "Bad Request", code, message });
}

export function deckNotFound(deckId: string) {
    const code: DeckErrorCode = "DECK_NOT_FOUND";
    return new NotFoundException({ statusCode: HttpStatus.NOT_FOUND, error: "Not Found", code, message: `Deck ${deckId} not found` });
}
