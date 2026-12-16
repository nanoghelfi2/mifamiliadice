export const REACTION_TARGET_TYPES = ['comment', 'phrase'] as const;
export type ReactionTargetType = (typeof REACTION_TARGET_TYPES)[number];

export const REACTION_TYPES = ['love', 'funny', 'surprised', 'nostalgia'] as const;
export type ReactionType = (typeof REACTION_TYPES)[number];

export type ReactionCounts = Record<ReactionType, number>;

export const DEFAULT_REACTION_COUNTS: ReactionCounts = {
    love: 0,
    funny: 0,
    surprised: 0,
    nostalgia: 0,
};

export interface ReactionOption {
    type: ReactionType;
    label: string;
    emoji: string;
    activeClassName: string;
    visible?: boolean;
    // Usa el carácter de emoji nativo del sistema en lugar de Twemoji (igual que antes en "Nunca lo escuché").
    nativeEmoji?: boolean;
}

export const REACTION_OPTIONS: readonly ReactionOption[] = [
    {
        type: 'love',
        label: 'Me encanta',
        emoji: '❤️',
        activeClassName:
            'border-rose-500/40 bg-rose-500/10 text-rose-600 hover:border-rose-500/60 hover:bg-rose-500/15 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-400',
        visible: true,
    },
    {
        type: 'funny',
        label: 'Me divierte',
        emoji: '😂',
        activeClassName:
            'border-amber-500/40 bg-amber-500/10 text-amber-700 hover:border-amber-500/60 hover:bg-amber-500/15 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-400',
        visible: true,
    },
    {
        type: 'surprised',
        label: 'Me sorprende',
        emoji: '😮',
        activeClassName:
            'border-orange-500/40 bg-orange-500/10 text-orange-600 hover:border-orange-500/60 hover:bg-orange-500/15 hover:text-orange-600 dark:text-orange-400 dark:hover:text-orange-400',
        visible: true,
        nativeEmoji: true,
    },
    {
        type: 'nostalgia',
        label: 'Nostalgia',
        emoji: '🥹',
        activeClassName:
            'border-indigo-500/40 bg-indigo-500/10 text-indigo-600 hover:border-indigo-500/60 hover:bg-indigo-500/15 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-400',
        visible: false,
    },
] as const;

export const VISIBLE_REACTION_OPTIONS = REACTION_OPTIONS.filter(
    (option) => option.visible !== false,
);

export function normalizeReactionCounts(
    counts?: Partial<Record<ReactionType, number>> | null,
): ReactionCounts {
    return {
        love: Math.max(0, Number(counts?.love ?? 0)),
        funny: Math.max(0, Number(counts?.funny ?? 0)),
        surprised: Math.max(0, Number(counts?.surprised ?? 0)),
        nostalgia: Math.max(0, Number(counts?.nostalgia ?? 0)),
    };
}
