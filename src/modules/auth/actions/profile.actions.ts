'use server';

import { and, eq, ne, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { db } from '@/db';
import { user } from '@/db/schema';
import { getSession } from '@/lib/auth';

const USERNAME_MIN_LENGTH = 2;
const USERNAME_MAX_LENGTH = 30;

const updateUsernameSchema = z
    .string()
    .trim()
    .min(USERNAME_MIN_LENGTH, `El nombre debe tener al menos ${USERNAME_MIN_LENGTH} caracteres.`)
    .max(USERNAME_MAX_LENGTH, `El nombre no puede superar los ${USERNAME_MAX_LENGTH} caracteres.`);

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

    const parsed = updateUsernameSchema.safeParse(rawName);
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
