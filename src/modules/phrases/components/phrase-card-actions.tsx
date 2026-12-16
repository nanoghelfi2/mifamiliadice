'use client';

import { Check, MessageSquare, Share } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { formatCompactCount } from '@/modules/phrases/domain/phrase-formatters';
import { ReactionBar } from '@/modules/reactions/components/reaction-bar';
import type { ReactionCounts, ReactionType } from '@/modules/reactions/domain/reaction-types';

interface PhraseCardActionsProps {
    phraseId: string;
    slug: string;
    text: string;
    reactionCounts: ReactionCounts;
    commentsCount: number;
    initialUserReaction?: ReactionType | null;
    showCommentsLink?: boolean;
}

const actionButtonClass =
    'relative z-10 inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-secondary/40 px-3 text-xs font-medium text-muted-foreground transition-colors duration-150 hover:border-foreground/20 hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer disabled:opacity-60';

export function PhraseCardActions({
    phraseId,
    slug,
    text,
    reactionCounts,
    commentsCount,
    initialUserReaction = null,
    showCommentsLink = true,
}: PhraseCardActionsProps) {
    const [copied, setCopied] = useState(false);

    const phraseHref = `/frase/${slug}`;

    async function handleShare() {
        const shareUrl = `${window.location.origin}${phraseHref}`;

        if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
            try {
                await navigator.share({
                    title: `"${text}" — Mi Familia Dice`,
                    url: shareUrl,
                });
                return;
            } catch {
                // El usuario canceló o el navegador no permitió compartir; probamos copiar.
            }
        }

        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            try {
                await navigator.clipboard.writeText(shareUrl);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 2000);
            } catch {
                // Sin permisos de portapapeles.
            }
        }
    }

    return (
        <div className="flex flex-wrap items-center gap-2 pt-1">
            <ReactionBar
                targetType="phrase"
                targetId={phraseId}
                slug={slug}
                initialCounts={reactionCounts}
                initialUserReaction={initialUserReaction}
            />

            {showCommentsLink && (
                <Link
                    href={phraseHref}
                    className={`${actionButtonClass} text-foreground`}
                    aria-label={`Ver ${commentsCount} comentarios`}
                >
                    <MessageSquare className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>
                        <span className="tabular-nums">{formatCompactCount(commentsCount)}</span>{' '}
                        {commentsCount === 1 ? 'comentario' : 'comentarios'}
                    </span>
                </Link>
            )}

            <button
                type="button"
                onClick={handleShare}
                className={actionButtonClass}
                aria-label="Compartir frase"
            >
                {copied ? (
                    <>
                        <Check className="size-3.5 shrink-0 text-success" aria-hidden="true" />
                        <span className="text-success">Copiado</span>
                    </>
                ) : (
                    <>
                        <Share className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>Compartir</span>
                    </>
                )}
            </button>
        </div>
    );
}
