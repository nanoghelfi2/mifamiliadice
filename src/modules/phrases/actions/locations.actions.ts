'use server';

import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { db } from '@/db';
import { phraseCountryContributions, phrases } from '@/db/schema';
import { getSession } from '@/lib/auth';
import { COUNTRY_OPTIONS } from '@/modules/create-phrase/application/create-phrase.schema';

const VALID_COUNTRY_CODES = new Set(COUNTRY_OPTIONS.map((option) => option.value));

const addPhraseCountrySchema = z.object({
    phraseId: z.string().uuid('Frase inválida.'),
    slug: z.string().trim().min(1, 'Slug inválido.'),
    country: z
        .string()
        .trim()
        .min(1, 'Seleccioná un país.')
        .refine((code) => VALID_COUNTRY_CODES.has(code), 'Seleccioná un país válido.'),
});

export type AddPhraseCountryActionResult =
    | { ok: true; countries: string[] }
    | { ok: false; error: string; requiresAuth?: boolean };

export async function addPhraseCountryAction(input: {
    phraseId: string;
    slug: string;
    country: string;
}): Promise<AddPhraseCountryActionResult> {
    const session = await getSession();

    if (!session?.user) {
        return {
            ok: false,
            error: 'Tenés que iniciar sesión para sumar un país.',
            requiresAuth: true,
        };
    }

    const parsed = addPhraseCountrySchema.safeParse(input);
    if (!parsed.success) {
        return {
            ok: false,
            error: parsed.error.issues[0]?.message ?? 'País inválido.',
        };
    }

    const { phraseId, slug, country } = parsed.data;

    try {
        const [existingContribution] = await db
            .select({ id: phraseCountryContributions.id })
            .from(phraseCountryContributions)
            .where(
                and(
                    eq(phraseCountryContributions.phraseId, phraseId),
                    eq(phraseCountryContributions.userId, session.user.id),
                ),
            )
            .limit(1);

        if (existingContribution) {
            return {
                ok: false,
                error: 'Ya sumaste un país a esta frase.',
            };
        }

        const [existing] = await db
            .select({
                id: phrases.id,
                countries: phrases.countries,
            })
            .from(phrases)
            .where(and(eq(phrases.id, phraseId), eq(phrases.status, 'published')))
            .limit(1);

        if (!existing) {
            return {
                ok: false,
                error: 'No encontramos la frase.',
            };
        }

        if (existing.countries.includes(country)) {
            return {
                ok: false,
                error: 'Ese país ya está vinculado a esta frase.',
            };
        }

        await db.insert(phraseCountryContributions).values({
            phraseId,
            userId: session.user.id,
            country,
        });

        const nextCountries = [...existing.countries, country];

        await db
            .update(phrases)
            .set({
                countries: nextCountries,
                updatedAt: new Date(),
            })
            .where(eq(phrases.id, phraseId));

        revalidatePath(`/frase/${slug}`);
        revalidatePath('/');

        return { ok: true, countries: nextCountries };
    } catch {
        return {
            ok: false,
            error: 'No pudimos sumar el país. Intentá nuevamente.',
        };
    }
}
