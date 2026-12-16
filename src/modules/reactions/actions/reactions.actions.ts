'use server';

import { and, eq, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { db } from '@/db';
import { comments, reactions } from '@/db/schema';
import { getOrCreateVoterIdentity } from '@/lib/voter';
import {
    normalizeReactionCounts,
    REACTION_TARGET_TYPES,
    REACTION_TYPES,
    type ReactionCounts,
    type ReactionTargetType,
    type ReactionType,
} from '@/modules/reactions/domain/reaction-types';

const toggleReactionSchema = z.object({
    targetType: z.enum(REACTION_TARGET_TYPES),
    targetId: z.string().uuid('Elemento inválido.'),
    slug: z.string().trim().min(1, 'Slug inválido.'),
    type: z.enum(REACTION_TYPES),
});

export type ToggleReactionActionResult =
    | {
          ok: true;
          userReaction: ReactionType | null;
          reactionCounts: ReactionCounts;
      }
    | {
          ok: false;
          error: string;
      };

export async function toggleReactionAction(input: {
    targetType: ReactionTargetType;
    targetId: string;
    slug: string;
    type: ReactionType;
}): Promise<ToggleReactionActionResult> {
    const parsed = toggleReactionSchema.safeParse(input);
    if (!parsed.success) {
        return {
            ok: false,
            error: 'Datos de reacción inválidos.',
        };
    }

    const { targetType, targetId, slug, type } = parsed.data;

    if (targetType !== 'comment') {
        return {
            ok: false,
            error: 'Las reacciones todavía no están habilitadas para este elemento.',
        };
    }

    try {
        const voter = await getOrCreateVoterIdentity();

        const voterCondition =
            voter.kind === 'user'
                ? eq(reactions.userId, voter.userId)
                : eq(reactions.voterHash, voter.voterHash);

        const [existingReaction] = await db
            .select({
                id: reactions.id,
                type: reactions.type,
            })
            .from(reactions)
            .where(
                and(
                    eq(reactions.targetType, 'comment'),
                    eq(reactions.commentId, targetId),
                    voterCondition,
                ),
            )
            .limit(1);

        let nextUserReaction: ReactionType | null = type;
        const deltas: ReactionCounts = {
            love: 0,
            funny: 0,
            nostalgia: 0,
        };

        if (!existingReaction) {
            await db.insert(reactions).values({
                targetType: 'comment',
                commentId: targetId,
                phraseId: null,
                userId: voter.kind === 'user' ? voter.userId : null,
                voterHash: voter.kind === 'anonymous' ? voter.voterHash : null,
                type,
            });
            deltas[type] = 1;
        } else if (existingReaction.type === type) {
            await db.delete(reactions).where(eq(reactions.id, existingReaction.id));
            nextUserReaction = null;
            deltas[type] = -1;
        } else {
            await db
                .update(reactions)
                .set({ type })
                .where(eq(reactions.id, existingReaction.id));
            nextUserReaction = type;
            deltas[existingReaction.type] = -1;
            deltas[type] = 1;
        }

        const [updatedComment] = await db
            .update(comments)
            .set({
                reactionCounts: sql<ReactionCounts>`jsonb_build_object(
                    'love', GREATEST(COALESCE((${comments.reactionCounts}->>'love')::int, 0) + ${deltas.love}, 0),
                    'funny', GREATEST(COALESCE((${comments.reactionCounts}->>'funny')::int, 0) + ${deltas.funny}, 0),
                    'nostalgia', GREATEST(COALESCE((${comments.reactionCounts}->>'nostalgia')::int, 0) + ${deltas.nostalgia}, 0)
                )`,
            })
            .where(eq(comments.id, targetId))
            .returning({
                reactionCounts: comments.reactionCounts,
            });

        if (!updatedComment) {
            return {
                ok: false,
                error: 'No encontramos el comentario.',
            };
        }

        revalidatePath(`/frase/${slug}`);

        return {
            ok: true,
            userReaction: nextUserReaction,
            reactionCounts: normalizeReactionCounts(updatedComment.reactionCounts),
        };
    } catch {
        return {
            ok: false,
            error: 'No pudimos registrar tu reacción. Intentá nuevamente.',
        };
    }
}
