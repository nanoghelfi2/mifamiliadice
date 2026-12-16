export const REACTION_TARGET_TYPES = ['comment', 'phrase'] as const;
export type ReactionTargetType = (typeof REACTION_TARGET_TYPES)[number];

export const REACTION_TYPES = ['love', 'funny', 'nostalgia'] as const;
export type ReactionType = (typeof REACTION_TYPES)[number];

export type ReactionCounts = Record<ReactionType, number>;

export const DEFAULT_REACTION_COUNTS: ReactionCounts = {
    love: 0,
    funny: 0,
    nostalgia: 0,
};

export interface ReactionOption {
    type: ReactionType;
    label: string;
    emoji: string;
    activeClassName: string;
}

export const REACTION_OPTIONS: readonly ReactionOption[] = [
    {
        type: 'love',
        label: 'Me encanta',
        emoji: '❤️',
        activeClassName:
            'border-rose-500/40 bg-rose-500/10 text-rose-600 hover:border-rose-500/60 hover:bg-rose-500/15 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-400',
    },
    {
        type: 'funny',
        label: 'Me divierte',
        emoji: '😂',
        activeClassName:
            'border-amber-500/40 bg-amber-500/10 text-amber-700 hover:border-amber-500/60 hover:bg-amber-500/15 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-400',
    },
    {
        type: 'nostalgia',
        label: 'Nostalgia',
        emoji: '🥹',
        activeClassName:
            'border-indigo-500/40 bg-indigo-500/10 text-indigo-600 hover:border-indigo-500/60 hover:bg-indigo-500/15 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-400',
    },
] as const;

export function normalizeReactionCounts(
    counts?: Partial<Record<ReactionType, number>> | null,
): ReactionCounts {
    return {
        love: Math.max(0, Number(counts?.love ?? 0)),
        funny: Math.max(0, Number(counts?.funny ?? 0)),
        nostalgia: Math.max(0, Number(counts?.nostalgia ?? 0)),
    };
}
