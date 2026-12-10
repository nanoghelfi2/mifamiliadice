'use server';

import { eq, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { db } from '@/db';
import { comments, phrases, reports } from '@/db/schema';
import { requireAdmin } from '@/lib/admin';
import { scheduleIndexNowNotification } from '@/lib/indexnow';
import { getSiteUrl } from '@/lib/site-url';

const uuidSchema = z.string().uuid();

export type AdminActionResult = { ok: true } | { ok: false; error: string };

export async function deletePhraseAction(input: {
    phraseId: string;
}): Promise<AdminActionResult> {
    const admin = await requireAdmin();
    if (!admin.ok) {
        return admin;
    }

    const parsed = uuidSchema.safeParse(input.phraseId);
    if (!parsed.success) {
        return { ok: false, error: 'Identificador de frase inválido.' };
    }

    const [deleted] = await db
        .delete(phrases)
        .where(eq(phrases.id, parsed.data))
        .returning({ slug: phrases.slug });

    if (!deleted) {
        return { ok: false, error: 'No encontramos la frase.' };
    }

    revalidatePath('/');
    revalidatePath(`/frase/${deleted.slug}`);
    revalidatePath('/admin');
    revalidatePath('/sitemap.xml');

    return { ok: true };
}

export async function deleteCommentAction(input: {
    commentId: string;
    phraseId: string;
    slug: string;
}): Promise<AdminActionResult> {
    const admin = await requireAdmin();
    if (!admin.ok) {
        return admin;
    }

    const commentIdParsed = uuidSchema.safeParse(input.commentId);
    const phraseIdParsed = uuidSchema.safeParse(input.phraseId);
    if (!commentIdParsed.success || !phraseIdParsed.success) {
        return { ok: false, error: 'Identificador de comentario inválido.' };
    }

    const [deleted] = await db
        .delete(comments)
        .where(eq(comments.id, commentIdParsed.data))
        .returning({ id: comments.id });

    if (!deleted) {
        return { ok: false, error: 'No encontramos el comentario.' };
    }

    await db
        .update(phrases)
        .set({
            commentsCount: sql`GREATEST(${phrases.commentsCount} - 1, 0)`,
        })
        .where(eq(phrases.id, phraseIdParsed.data));

    revalidatePath(`/frase/${input.slug}`);
    revalidatePath('/');
    revalidatePath('/admin');

    return { ok: true };
}

export async function approvePendingPhraseAction(phraseId: string): Promise<AdminActionResult> {
    const admin = await requireAdmin();
    if (!admin.ok) {
        return admin;
    }

    const parsed = uuidSchema.safeParse(phraseId);
    if (!parsed.success) {
        return { ok: false, error: 'Identificador de frase inválido.' };
    }

    const [updated] = await db
        .update(phrases)
        .set({
            status: 'published',
            updatedAt: new Date(),
        })
        .where(eq(phrases.id, parsed.data))
        .returning({ slug: phrases.slug });

    if (!updated) {
        return { ok: false, error: 'No encontramos la frase.' };
    }

    revalidatePath('/admin');
    revalidatePath('/');
    revalidatePath(`/frase/${updated.slug}`);
    revalidatePath('/sitemap.xml');

    const siteUrl = getSiteUrl();
    scheduleIndexNowNotification([siteUrl, `${siteUrl}/frase/${updated.slug}`]);

    return { ok: true };
}

export async function rejectPendingPhraseAction(phraseId: string): Promise<AdminActionResult> {
    const admin = await requireAdmin();
    if (!admin.ok) {
        return admin;
    }

    const parsed = uuidSchema.safeParse(phraseId);
    if (!parsed.success) {
        return { ok: false, error: 'Identificador de frase inválido.' };
    }

    const [updated] = await db
        .update(phrases)
        .set({
            status: 'rejected',
            updatedAt: new Date(),
        })
        .where(eq(phrases.id, parsed.data))
        .returning({ id: phrases.id });

    if (!updated) {
        return { ok: false, error: 'No encontramos la frase.' };
    }

    revalidatePath('/admin');
    return { ok: true };
}

export async function dismissReportAction(reportId: string): Promise<AdminActionResult> {
    const admin = await requireAdmin();
    if (!admin.ok) {
        return admin;
    }

    const parsed = uuidSchema.safeParse(reportId);
    if (!parsed.success) {
        return { ok: false, error: 'Identificador de reporte inválido.' };
    }

    await db
        .update(reports)
        .set({
            status: 'dismissed',
            resolvedAt: new Date(),
        })
        .where(eq(reports.id, parsed.data));

    revalidatePath('/admin');
    return { ok: true };
}

export async function resolveReportAndDeleteTargetAction(
    reportId: string,
): Promise<AdminActionResult> {
    const admin = await requireAdmin();
    if (!admin.ok) {
        return admin;
    }

    const parsed = uuidSchema.safeParse(reportId);
    if (!parsed.success) {
        return { ok: false, error: 'Identificador de reporte inválido.' };
    }

    const [report] = await db
        .select({
            id: reports.id,
            targetType: reports.targetType,
            phraseId: reports.phraseId,
            commentId: reports.commentId,
        })
        .from(reports)
        .where(eq(reports.id, parsed.data))
        .limit(1);

    if (!report) {
        return { ok: false, error: 'No encontramos el reporte.' };
    }

    if (report.targetType === 'phrase' && report.phraseId) {
        await db.delete(phrases).where(eq(phrases.id, report.phraseId));
        revalidatePath('/');
        revalidatePath('/sitemap.xml');
    } else if (report.targetType === 'comment' && report.commentId) {
        const [deletedComment] = await db
            .delete(comments)
            .where(eq(comments.id, report.commentId))
            .returning({ phraseId: comments.phraseId });

        if (deletedComment) {
            await db
                .update(phrases)
                .set({
                    commentsCount: sql`GREATEST(${phrases.commentsCount} - 1, 0)`,
                })
                .where(eq(phrases.id, deletedComment.phraseId));
        }
    } else {
        await db
            .update(reports)
            .set({ status: 'resolved', resolvedAt: new Date() })
            .where(eq(reports.id, report.id));
    }

    revalidatePath('/admin');
    return { ok: true };
}
