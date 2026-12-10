import { createHash, randomBytes } from 'node:crypto';

import { cookies } from 'next/headers';

import { getSession } from '@/lib/auth';

const VOTER_COOKIE_NAME = 'mfd_voter_id';
const VOTER_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 año

export type VoterIdentity =
    | { kind: 'user'; userId: string }
    | { kind: 'anonymous'; voterHash: string };

function hashVoterToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
}

/**
 * Resuelve la identidad del votante solo para lectura (no crea cookies).
 * Devuelve null si es visitante anónimo sin cookie previa.
 */
export async function getReadOnlyVoterIdentity(): Promise<VoterIdentity | null> {
    const session = await getSession();
    if (session?.user?.id) {
        return { kind: 'user', userId: session.user.id };
    }

    const cookieStore = await cookies();
    const rawToken = cookieStore.get(VOTER_COOKIE_NAME)?.value;
    if (!rawToken) {
        return null;
    }

    return { kind: 'anonymous', voterHash: hashVoterToken(rawToken) };
}

/**
 * Resuelve la identidad del votante para escritura (Server Actions).
 * Si es anónimo sin cookie, genera una cookie httpOnly persistente.
 */
export async function getOrCreateVoterIdentity(): Promise<VoterIdentity> {
    const session = await getSession();
    if (session?.user?.id) {
        return { kind: 'user', userId: session.user.id };
    }

    const cookieStore = await cookies();
    let rawToken = cookieStore.get(VOTER_COOKIE_NAME)?.value;

    if (!rawToken) {
        rawToken = randomBytes(24).toString('hex');
        cookieStore.set(VOTER_COOKIE_NAME, rawToken, {
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
            path: '/',
            maxAge: VOTER_COOKIE_MAX_AGE,
        });
    }

    return { kind: 'anonymous', voterHash: hashVoterToken(rawToken) };
}
