import { and, eq, inArray } from 'drizzle-orm';

import { db } from '@/db';
import { reactions } from '@/db/schema';
import { getReadOnlyVoterIdentity } from '@/lib/voter';
import type {
    ReactionTargetType,
    ReactionType,
} from '@/modules/reactions/domain/reaction-types';

/**
 * Carga en lote las reacciones del visitante actual (usuario logueado o cookie anónima)
 * para una lista de IDs de comentarios o frases. Usa el mismo patrón que getUserVotesMap.
 */
export async function getUserReactionsMap(
    targetType: ReactionTargetType,
    targetIds: string[],
): Promise<Map<string, ReactionType>> {
    const result = new Map<string, ReactionType>();
    if (targetIds.length === 0) {
        return result;
    }

    const voter = await getReadOnlyVoterIdentity();
    if (!voter) {
        return result;
    }

    const voterCondition =
        voter.kind === 'user'
            ? eq(reactions.userId, voter.userId)
            : eq(reactions.voterHash, voter.voterHash);

    const targetColumn = targetType === 'comment' ? reactions.commentId : reactions.phraseId;

    const rows = await db
        .select({
            targetId: targetColumn,
            type: reactions.type,
        })
        .from(reactions)
        .where(
            and(
                eq(reactions.targetType, targetType),
                inArray(targetColumn, targetIds),
                voterCondition,
            ),
        );

    for (const row of rows) {
        if (row.targetId) {
            result.set(row.targetId, row.type);
        }
    }

    return result;
}
