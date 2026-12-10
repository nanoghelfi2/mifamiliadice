'use server';

import { and, eq, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { db } from '@/db';
import { phrases, votes } from '@/db/schema';
import { getOrCreateVoterIdentity } from '@/lib/voter';

export type VoteType = 'said_at_home' | 'never_heard';

const toggleVoteSchema = z.object({
    phraseId: z.string().uuid('Frase inválida.'),
    slug: z.string().trim().min(1, 'Slug inválido.'),
    type: z.enum(['said_at_home', 'never_heard']),
});

export type ToggleVoteActionResult =
    | {
          ok: true;
          userVote: VoteType | null;
          saidAtHomeCount: number;
          neverHeardCount: number;
      }
    | {
          ok: false;
          error: string;
      };

export async function toggleVoteAction(input: {
    phraseId: string;
    slug: string;
    type: VoteType;
}): Promise<ToggleVoteActionResult> {
    const parsed = toggleVoteSchema.safeParse(input);
    if (!parsed.success) {
        return {
            ok: false,
            error: 'Datos de voto inválidos.',
        };
    }

    const { phraseId, slug, type } = parsed.data;

    try {
        const voter = await getOrCreateVoterIdentity();

        const voterCondition =
            voter.kind === 'user'
                ? eq(votes.userId, voter.userId)
                : eq(votes.voterHash, voter.voterHash);

        const [existingVote] = await db
            .select({
                id: votes.id,
                type: votes.type,
            })
            .from(votes)
            .where(and(eq(votes.phraseId, phraseId), voterCondition))
            .limit(1);

        let nextUserVote: VoteType | null = type;
        let saidDelta = 0;
        let neverDelta = 0;

        if (!existingVote) {
            await db.insert(votes).values({
                phraseId,
                userId: voter.kind === 'user' ? voter.userId : null,
                voterHash: voter.kind === 'anonymous' ? voter.voterHash : null,
                type,
            });
            saidDelta = type === 'said_at_home' ? 1 : 0;
            neverDelta = type === 'never_heard' ? 1 : 0;
        } else if (existingVote.type === type) {
            await db.delete(votes).where(eq(votes.id, existingVote.id));
            nextUserVote = null;
            saidDelta = type === 'said_at_home' ? -1 : 0;
            neverDelta = type === 'never_heard' ? -1 : 0;
        } else {
            await db.update(votes).set({ type }).where(eq(votes.id, existingVote.id));
            nextUserVote = type;
            saidDelta = type === 'said_at_home' ? 1 : -1;
            neverDelta = type === 'never_heard' ? 1 : -1;
        }

        const [updatedPhrase] = await db
            .update(phrases)
            .set({
                saidAtHomeCount:
                    saidDelta !== 0
                        ? sql`GREATEST(${phrases.saidAtHomeCount} + ${saidDelta}, 0)`
                        : phrases.saidAtHomeCount,
                neverHeardCount:
                    neverDelta !== 0
                        ? sql`GREATEST(${phrases.neverHeardCount} + ${neverDelta}, 0)`
                        : phrases.neverHeardCount,
            })
            .where(eq(phrases.id, phraseId))
            .returning({
                saidAtHomeCount: phrases.saidAtHomeCount,
                neverHeardCount: phrases.neverHeardCount,
            });

        if (!updatedPhrase) {
            return {
                ok: false,
                error: 'No encontramos la frase.',
            };
        }

        revalidatePath('/');
        revalidatePath(`/frase/${slug}`);

        return {
            ok: true,
            userVote: nextUserVote,
            saidAtHomeCount: updatedPhrase.saidAtHomeCount,
            neverHeardCount: updatedPhrase.neverHeardCount,
        };
    } catch {
        return {
            ok: false,
            error: 'No pudimos registrar tu voto. Intentá nuevamente.',
        };
    }
}
