import { and, count, desc, eq, ilike, or, sql } from 'drizzle-orm';

import { db } from '@/db';
import { phrases } from '@/db/schema';
import type { SimilarPhraseMatch } from '@/modules/create-phrase/application/create-phrase.schema';

export const PHRASE_BURST_LIMIT = 3; // Máximo de frases cada 5 minutos
export const PHRASE_DAILY_LIMIT = 15; // Máximo de frases cada 24 horas

export async function countPhrasesSince(
    authorId: string,
    interval: '5 minutes' | '24 hours',
): Promise<number> {
    const [row] = await db
        .select({ value: count() })
        .from(phrases)
        .where(
            and(
                eq(phrases.authorId, authorId),
                sql`${phrases.createdAt} > now() - ${interval}::interval`,
            ),
        );

    return row?.value ?? 0;
}

export async function findSimilarPhrasesInDb(
    normalizedText: string,
    limit = 5,
): Promise<SimilarPhraseMatch[]> {
    const rows = await db
        .select({
            id: phrases.id,
            slug: phrases.slug,
            text: phrases.text,
            meaning: phrases.meaning,
            countries: phrases.countries,
        })
        .from(phrases)
        .where(
            and(
                eq(phrases.status, 'published'),
                or(
                    ilike(phrases.normalizedText, `%${normalizedText}%`),
                    sql`${normalizedText} ILIKE '%' || ${phrases.normalizedText} || '%'`,
                ),
            ),
        )
        .orderBy(desc(phrases.saidAtHomeCount), desc(phrases.createdAt))
        .limit(limit);

    return rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        text: row.text,
        meaning: row.meaning,
        country: row.countries[0] ?? 'OTHER',
    }));
}
