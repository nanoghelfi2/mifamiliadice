import { eq } from 'drizzle-orm';

import { db } from '@/db';
import { user } from '@/db/schema';
import { getSession } from '@/lib/auth';

/**
 * Verifica en base de datos si el usuario autenticado actual tiene rol 'admin'.
 * Siempre consulta la sesión firmada en servidor y la tabla `user` en Neon,
 * por lo que no puede manipularse desde el frontend.
 */
export async function isCurrentUserAdmin(): Promise<boolean> {
    const session = await getSession();
    if (!session?.user?.id) {
        return false;
    }

    const [dbUser] = await db
        .select({ role: user.role })
        .from(user)
        .where(eq(user.id, session.user.id))
        .limit(1);

    return dbUser?.role === 'admin';
}

export async function requireAdmin(): Promise<
    { ok: true; userId: string } | { ok: false; error: string }
> {
    const session = await getSession();
    if (!session?.user?.id) {
        return { ok: false, error: 'Tenés que iniciar sesión.' };
    }

    const [dbUser] = await db
        .select({ role: user.role })
        .from(user)
        .where(eq(user.id, session.user.id))
        .limit(1);

    if (dbUser?.role !== 'admin') {
        return { ok: false, error: 'No tenés permisos de administrador.' };
    }

    return { ok: true, userId: session.user.id };
}
