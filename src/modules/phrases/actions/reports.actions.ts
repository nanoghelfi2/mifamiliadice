'use server';

import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { db } from '@/db';
import { reports } from '@/db/schema';
import { getSession } from '@/lib/auth';

const createReportSchema = z.object({
    targetType: z.enum(['phrase', 'comment']),
    targetId: z.string().uuid(),
    reason: z
        .string()
        .trim()
        .min(5, 'Contanos brevemente el motivo (mínimo 5 caracteres).')
        .max(300, 'El motivo no puede superar los 300 caracteres.'),
});

export type CreateReportResult = { ok: true } | { ok: false; error: string };

export async function createReportAction(input: {
    targetType: 'phrase' | 'comment';
    targetId: string;
    reason: string;
}): Promise<CreateReportResult> {
    const session = await getSession();
    if (!session?.user?.id) {
        return { ok: false, error: 'Iniciá sesión para reportar contenido.' };
    }

    const parsed = createReportSchema.safeParse(input);
    if (!parsed.success) {
        return {
            ok: false,
            error: parsed.error.issues[0]?.message ?? 'Datos de reporte inválidos.',
        };
    }

    const { targetType, targetId, reason } = parsed.data;
    const targetCondition =
        targetType === 'phrase'
            ? eq(reports.phraseId, targetId)
            : eq(reports.commentId, targetId);

    const [existing] = await db
        .select({ id: reports.id })
        .from(reports)
        .where(
            and(
                eq(reports.reporterId, session.user.id),
                eq(reports.status, 'open'),
                targetCondition,
            ),
        )
        .limit(1);

    if (existing) {
        return { ok: false, error: 'Ya enviaste un reporte para este contenido.' };
    }

    await db.insert(reports).values({
        targetType,
        phraseId: targetType === 'phrase' ? targetId : null,
        commentId: targetType === 'comment' ? targetId : null,
        reporterId: session.user.id,
        reason,
    });

    revalidatePath('/admin');
    return { ok: true };
}
