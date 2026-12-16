'use client';

import { useState, useTransition } from 'react';

import { Twemoji } from '@/components/twemoji';
import { cn } from '@/lib/utils';
import { formatCompactCount } from '@/modules/phrases/domain/phrase-formatters';
import { toggleReactionAction } from '@/modules/reactions/actions/reactions.actions';
import {
    VISIBLE_REACTION_OPTIONS,
    type ReactionCounts,
    type ReactionTargetType,
    type ReactionType,
} from '@/modules/reactions/domain/reaction-types';

interface ReactionBarProps {
    targetType: ReactionTargetType;
    targetId: string;
    slug: string;
    initialCounts: ReactionCounts;
    initialUserReaction?: ReactionType | null;
    className?: string;
}

const reactionButtonClass =
    'relative z-10 inline-flex h-8 items-center gap-1 rounded-full border border-border bg-secondary/40 px-2 text-sm font-medium text-muted-foreground transition-all duration-150 hover:border-foreground/20 hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95 cursor-pointer disabled:opacity-60';

export function ReactionBar({
    targetType,
    targetId,
    slug,
    initialCounts,
    initialUserReaction = null,
    className,
}: ReactionBarProps) {
    const [userReaction, setUserReaction] = useState<ReactionType | null>(initialUserReaction);
    const [counts, setCounts] = useState<ReactionCounts>(initialCounts);
    const [isPending, startTransition] = useTransition();

    function handleReact(type: ReactionType) {
        const previousReaction = userReaction;
        const previousCounts = counts;

        const nextCounts: ReactionCounts = { ...previousCounts };
        let nextReaction: ReactionType | null = type;

        if (previousReaction === type) {
            nextReaction = null;
            nextCounts[type] = Math.max(0, previousCounts[type] - 1);
        } else if (previousReaction === null) {
            nextCounts[type] = previousCounts[type] + 1;
        } else {
            nextCounts[previousReaction] = Math.max(0, previousCounts[previousReaction] - 1);
            nextCounts[type] = previousCounts[type] + 1;
        }

        setUserReaction(nextReaction);
        setCounts(nextCounts);

        startTransition(async () => {
            const result = await toggleReactionAction({
                targetType,
                targetId,
                slug,
                type,
            });

            if (result.ok) {
                setUserReaction(result.userReaction);
                setCounts(result.reactionCounts);
            } else {
                setUserReaction(previousReaction);
                setCounts(previousCounts);
            }
        });
    }

    return (
        <div
            role="group"
            aria-label="Reacciones"
            className={cn('flex flex-wrap items-center gap-1.5', className)}
        >
            {VISIBLE_REACTION_OPTIONS.map((option) => {
                const count = counts[option.type];
                const isActive = userReaction === option.type;

                return (
                    <button
                        key={option.type}
                        type="button"
                        onClick={() => handleReact(option.type)}
                        disabled={isPending}
                        aria-pressed={isActive}
                        title={option.label}
                        aria-label={`${option.label}, ${count} ${count === 1 ? 'reacción' : 'reacciones'}`}
                        className={cn(reactionButtonClass, isActive && option.activeClassName)}
                    >
                        {option.nativeEmoji ? (
                            <span className="shrink-0 text-lg leading-none" aria-hidden="true">
                                {option.emoji}
                            </span>
                        ) : (
                            <Twemoji emoji={option.emoji} className="size-4.5 shrink-0" />
                        )}
                        {count > 0 && (
                            <span className="tabular-nums">{formatCompactCount(count)}</span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}
