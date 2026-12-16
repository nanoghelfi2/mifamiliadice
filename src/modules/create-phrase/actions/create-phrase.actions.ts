'use server';

import crypto from 'node:crypto';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

import { db } from '@/db';
import { comments, phrases } from '@/db/schema';
import { getSession } from '@/lib/auth';
import { scheduleIndexNowNotification } from '@/lib/indexnow';
import { getSiteUrl } from '@/lib/site-url';
import { updateUsernameAction } from '@/modules/auth/actions/profile.actions';
import {
    createPhraseSchema,
    normalizePhraseText,
    type CreatePhraseInput,
    type FamilyTag,
    type SimilarPhraseMatch,
} from '@/modules/create-phrase/application/create-phrase.schema';
import {
    countPhrasesSince,
    findSimilarPhrasesInDb,
    PHRASE_BURST_LIMIT,
    PHRASE_DAILY_LIMIT,
} from '@/modules/create-phrase/queries/create-phrase.queries';
import { moderatePhrase } from '@/modules/moderation/services/moderate-phrase.service';

export type CreatePhraseFieldErrors = Partial<Record<keyof CreatePhraseInput, string>>;

export interface CreatedPhraseSummary {
    id: string;
    slug: string;
    text: string;
    country: string;
    familyTags: FamilyTag[];
    status: 'published' | 'pending';
}

export type CreatePhraseActionResult =
    | {
          ok: true;
          phrase: CreatedPhraseSummary;
      }
    | {
          ok: false;
          error: string;
          fieldErrors?: CreatePhraseFieldErrors;
      };

async function buildUniqueSlug(normalizedText: string): Promise<string> {
    const baseSlug = normalizedText.replace(/\s+/g, '-').slice(0, 72) || 'frase';

    const existing = await db
        .select({ id: phrases.id })
        .from(phrases)
        .where(eq(phrases.slug, baseSlug))
        .limit(1);

    if (existing.length === 0) {
        return baseSlug;
    }

    const suffix = crypto.randomUUID().slice(0, 6);
    return `${baseSlug}-${suffix}`;
}

export async function createPhraseAction(
    rawInput: CreatePhraseInput,
): Promise<CreatePhraseActionResult> {
    const session = await getSession();
    const authorId = session?.user?.id ?? null;

    const parsed = createPhraseSchema.safeParse(rawInput);

    if (!parsed.success) {
        const fieldErrors: CreatePhraseFieldErrors = {};
        for (const issue of parsed.error.issues) {
            const fieldName = issue.path[0] as keyof CreatePhraseInput | undefined;
            if (fieldName && !fieldErrors[fieldName]) {
                fieldErrors[fieldName] = issue.message;
            }
        }

        return {
            ok: false,
            error: 'Revisá los campos del formulario.',
            fieldErrors,
        };
    }

    const { text, meaning, example, country, familyTags, initialComment, nickname, username } =
        parsed.data;
    const trimmedComment = initialComment.trim();
    const hasInitialComment = trimmedComment.length > 0;
    const authorNickname = authorId ? null : nickname.trim() || null;
    const normalizedText = normalizePhraseText(text);

    try {
        if (authorId) {
            const currentUsername = (session?.user?.name ?? '').trim();
            const nextUsername = username.trim();

            if (nextUsername !== currentUsername) {
                const updateResult = await updateUsernameAction(nextUsername);

                if (!updateResult.ok) {
                    return {
                        ok: false,
                        error: updateResult.error,
                        fieldErrors: { username: updateResult.error },
                    };
                }
            }

            const [recentBurst, recentDaily] = await Promise.all([
                countPhrasesSince(authorId, '5 minutes'),
                countPhrasesSince(authorId, '24 hours'),
            ]);

            if (recentBurst >= PHRASE_BURST_LIMIT) {
                return {
                    ok: false,
                    error: 'Publicaste varias frases seguidas. Esperá unos minutos antes de sumar otra.',
                };
            }

            if (recentDaily >= PHRASE_DAILY_LIMIT) {
                return {
                    ok: false,
                    error: 'Llegaste al límite de frases por hoy. Probá de nuevo mañana.',
                };
            }
        }

        // La moderación nunca deja de funcionar: si ningún proveedor responde, devuelve "pending".
        const moderation = await moderatePhrase({
            text,
            meaning,
            example,
            initialComment: trimmedComment,
            isAnonymous: authorId === null,
        });

        if (moderation.decision === 'rejected') {
            return {
                ok: false,
                error: 'Tu frase no cumple las normas de la comunidad. Revisá el texto e intentá de nuevo.',
            };
        }

        const status = moderation.decision;
        const slug = await buildUniqueSlug(normalizedText);

        const [createdPhrase] = await db
            .insert(phrases)
            .values({
                slug,
                text,
                normalizedText,
                meaning,
                example: example || null,
                countries: [country],
                familyTags,
                status,
                moderationReason: `${moderation.provider}: ${moderation.reason}`,
                commentsCount: hasInitialComment ? 1 : 0,
                authorId,
                authorNickname,
            })
            .returning({
                id: phrases.id,
                slug: phrases.slug,
                text: phrases.text,
            });

        if (!createdPhrase) {
            return {
                ok: false,
                error: 'No pudimos guardar la frase. Intentá nuevamente.',
            };
        }

        if (hasInitialComment) {
            await db.insert(comments).values({
                phraseId: createdPhrase.id,
                authorId,
                authorNickname,
                content: trimmedComment,
            });
        }

        revalidatePath('/');

        if (status === 'published') {
            const siteUrl = getSiteUrl();
            scheduleIndexNowNotification([siteUrl, `${siteUrl}/frase/${createdPhrase.slug}`]);
        }

        return {
            ok: true,
            phrase: {
                id: createdPhrase.id,
                slug: createdPhrase.slug,
                text: createdPhrase.text,
                country,
                familyTags,
                status,
            },
        };
    } catch {
        return {
            ok: false,
            error: 'Ocurrió un error al publicar la frase. Intentá nuevamente.',
        };
    }
}

export async function findSimilarPhrasesAction(rawText: string): Promise<SimilarPhraseMatch[]> {
    const normalized = normalizePhraseText(rawText);
    if (normalized.length < 3) {
        return [];
    }

    try {
        return await findSimilarPhrasesInDb(normalized);
    } catch {
        return [];
    }
}
