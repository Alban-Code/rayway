import { Prisma } from "../../generated/prisma/client.js";
import { CardQueryDto } from "../dto/card-query.dto.js";

export function buildCardWhere(query: CardQueryDto): Prisma.CardWhereInput {
    const { category, attribute, colors, q, names, excludeNames, tags, types, lang, costs, counters } = query;
    return {
        ...(category && { category }),
        ...(attribute && { attributes: { has: attribute } }),
        ...(colors?.length && { colors: { hasSome: colors } }),
        ...(tags?.length && { tags: { some: { tag: { code: { in: tags } } } } }),
        ...(types?.length && { types: { some: { type: { code: { in: types } } } } }),
        ...(q && {
            translations: {
                some: {
                    languageCode: lang,
                    OR: [
                        { name: { contains: q, mode: 'insensitive' } },
                        { effect: { contains: q, mode: 'insensitive' } }
                    ]
                }
            }
        }),
        // AND car `q` occupe déjà la clé `translations`
        ...((names?.length || excludeNames?.length) && {
            AND: [
                ...(names?.length ? [{ translations: { some: { languageCode: lang, name: { in: names } } } }] : []),
                ...(excludeNames?.length ? [{ NOT: { translations: { some: { languageCode: lang, name: { in: excludeNames } } } } }] : []),
            ]
        }),
        ...(lang && { variants: { some: { images: { some: { languageCode: lang } } } } }),
        ...(costs?.length && { cost: { in: costs } }),
        ...(counters?.length && {
            OR: [
                { counterAmount: { in: counters } },
                ...(counters.includes(0) ? [{ counterAmount: null }] : [])

            ]
        })
    }
}