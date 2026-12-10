'use server';

import { and, eq, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { db } from '@/db';
import { comments, phrases } from '@/db/schema';
import { getSession } from '@/lib/auth';

const COMMENT_MAX_LENGTH = 400;
const NICKNAME_MAX_LENGTH = 40;

const createCommentSchema = z.object({
    phraseId: z.string().uuid('Frase inválida.'),
    slug: z.string().trim().min(1, 'Slug inválido.'),
    content: z
        .string()
        .trim()
        .min(3, 'El comentario es muy corto (mínimo 3 caracteres).')
        .max(COMMENT_MAX_LENGTH, `El comentario no puede superar los ${COMMENT_MAX_LENGTH} caracteres.`),
    nickname: z
        .string()
        .trim()
        .max(NICKNAME_MAX_LENGTH, `El apodo no puede superar los ${NICKNAME_MAX_LENGTH} caracteres.`)
        .optional(),
});

export type CreateCommentActionResult =
    | { ok: true }
    | {
          ok: false;
          error: string;
      };

export async function createCommentAction(input: {
    phraseId: string;
    slug: string;
    content: string;
    nickname?: string;
}): Promise<CreateCommentActionResult> {
    const session = await getSession();
    const authorId = session?.user?.id ?? null;

    const parsed = createCommentSchema.safeParse(input);

    if (!parsed.success) {
        const firstIssue = parsed.error.issues[0];
        return {
            ok: false,
            error: firstIssue?.message ?? 'Revisá tu comentario antes de enviarlo.',
        };
    }

    const { phraseId, slug, content, nickname } = parsed.data;
    const authorNickname = authorId ? null : nickname || null;

    try {
        const [existingPhrase] = await db
            .select({ id: phrases.id })
            .from(phrases)
            .where(and(eq(phrases.id, phraseId), eq(phrases.status, 'published')))
            .limit(1);

        if (!existingPhrase) {
            return {
                ok: false,
                error: 'No encontramos la frase para comentar.',
            };
        }

        await db.insert(comments).values({
            phraseId,
            authorId,
            authorNickname,
            content,
        });

        await db
            .update(phrases)
            .set({
                commentsCount: sql`${phrases.commentsCount} + 1`,
            })
            .where(eq(phrases.id, phraseId));

        revalidatePath(`/frase/${slug}`);
        revalidatePath('/');

        return { ok: true };
    } catch {
        return {
            ok: false,
            error: 'No pudimos publicar tu comentario. Intentá nuevamente.',
        };
    }
}
