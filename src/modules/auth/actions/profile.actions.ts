'use server';

import { and, eq, ne, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

import { db } from '@/db';
import { user } from '@/db/schema';
import { getSession } from '@/lib/auth';
import { usernameSchema } from '@/modules/auth/domain/username';

export type UpdateUsernameActionResult =
    | { ok: true; name: string }
    | { ok: false; error: string };

export async function updateUsernameAction(rawName: string): Promise<UpdateUsernameActionResult> {
    const session = await getSession();

    if (!session?.user) {
        return {
            ok: false,
            error: 'Tenés que iniciar sesión para editar tu nombre.',
        };
    }

    const parsed = usernameSchema.safeParse(rawName);
    if (!parsed.success) {
        return {
            ok: false,
            error: parsed.error.issues[0]?.message ?? 'Nombre inválido.',
        };
    }

    const nextName = parsed.data;

    try {
        const [existing] = await db
            .select({ id: user.id })
            .from(user)
            .where(and(sql`lower(${user.name}) = lower(${nextName})`, ne(user.id, session.user.id)))
            .limit(1);

        if (existing) {
            return {
                ok: false,
                error: 'Ese nombre de usuario ya está en uso.',
            };
        }

        await db
            .update(user)
            .set({
                name: nextName,
                updatedAt: new Date(),
            })
            .where(eq(user.id, session.user.id));

        revalidatePath('/');

        return { ok: true, name: nextName };
    } catch {
        return {
            ok: false,
            error: 'No pudimos actualizar tu nombre. Intentá nuevamente.',
        };
    }
}
