'use server';

import { and, eq, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { db } from '@/db';
import { comments, phrases, reactions } from '@/db/schema';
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

    try {
        const voter = await getOrCreateVoterIdentity();

        const voterCondition =
            voter.kind === 'user'
                ? eq(reactions.userId, voter.userId)
                : eq(reactions.voterHash, voter.voterHash);

        const targetColumn = targetType === 'comment' ? reactions.commentId : reactions.phraseId;

        const [existingReaction] = await db
            .select({
                id: reactions.id,
                type: reactions.type,
            })
            .from(reactions)
            .where(
                and(
                    eq(reactions.targetType, targetType),
                    eq(targetColumn, targetId),
                    voterCondition,
                ),
            )
            .limit(1);

        let nextUserReaction: ReactionType | null = type;
        const deltas: ReactionCounts = {
            love: 0,
            funny: 0,
            surprised: 0,
            nostalgia: 0,
        };

        if (!existingReaction) {
            await db.insert(reactions).values({
                targetType,
                commentId: targetType === 'comment' ? targetId : null,
                phraseId: targetType === 'phrase' ? targetId : null,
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

        let updatedCounts: ReactionCounts | null = null;

        if (targetType === 'comment') {
            const [updatedComment] = await db
                .update(comments)
                .set({
                    reactionCounts: sql<ReactionCounts>`jsonb_build_object(
                        'love', GREATEST(COALESCE((${comments.reactionCounts}->>'love')::int, 0) + ${deltas.love}, 0),
                        'funny', GREATEST(COALESCE((${comments.reactionCounts}->>'funny')::int, 0) + ${deltas.funny}, 0),
                        'surprised', GREATEST(COALESCE((${comments.reactionCounts}->>'surprised')::int, 0) + ${deltas.surprised}, 0),
                        'nostalgia', GREATEST(COALESCE((${comments.reactionCounts}->>'nostalgia')::int, 0) + ${deltas.nostalgia}, 0)
                    )`,
                })
                .where(eq(comments.id, targetId))
                .returning({
                    reactionCounts: comments.reactionCounts,
                });

            updatedCounts = updatedComment ? updatedComment.reactionCounts : null;
        } else {
            const [updatedPhrase] = await db
                .update(phrases)
                .set({
                    reactionCounts: sql<ReactionCounts>`jsonb_build_object(
                        'love', GREATEST(COALESCE((${phrases.reactionCounts}->>'love')::int, 0) + ${deltas.love}, 0),
                        'funny', GREATEST(COALESCE((${phrases.reactionCounts}->>'funny')::int, 0) + ${deltas.funny}, 0),
                        'surprised', GREATEST(COALESCE((${phrases.reactionCounts}->>'surprised')::int, 0) + ${deltas.surprised}, 0),
                        'nostalgia', GREATEST(COALESCE((${phrases.reactionCounts}->>'nostalgia')::int, 0) + ${deltas.nostalgia}, 0)
                    )`,
                })
                .where(eq(phrases.id, targetId))
                .returning({
                    reactionCounts: phrases.reactionCounts,
                });

            updatedCounts = updatedPhrase ? updatedPhrase.reactionCounts : null;
        }

        if (!updatedCounts) {
            return {
                ok: false,
                error:
                    targetType === 'comment'
                        ? 'No encontramos el comentario.'
                        : 'No encontramos la frase.',
            };
        }

        if (targetType === 'phrase') {
            revalidatePath('/');
        }
        revalidatePath(`/frase/${slug}`);

        return {
            ok: true,
            userReaction: nextUserReaction,
            reactionCounts: normalizeReactionCounts(updatedCounts),
        };
    } catch {
        return {
            ok: false,
            error: 'No pudimos registrar tu reacción. Intentá nuevamente.',
        };
    }
}
