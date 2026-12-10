'use client';

import { Check, MessageSquare, Share, ThumbsDown, ThumbsUp } from 'lucide-react';
import Link from 'next/link';
import { useState, useTransition } from 'react';

import { cn } from '@/lib/utils';
import { toggleVoteAction, type VoteType } from '@/modules/phrases/actions/votes.actions';
import { formatCompactCount } from '@/modules/phrases/domain/phrase-formatters';

interface PhraseCardActionsProps {
    phraseId: string;
    slug: string;
    text: string;
    saidAtHomeCount: number;
    neverHeardCount: number;
    commentsCount: number;
    initialUserVote?: VoteType | null;
    showCommentsLink?: boolean;
}

const actionButtonClass =
    'relative z-10 inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-secondary/40 px-2.5 text-xs font-medium text-muted-foreground transition-colors duration-150 hover:border-foreground/20 hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer disabled:opacity-60';

export function PhraseCardActions({
    phraseId,
    slug,
    text,
    saidAtHomeCount: initialSaidAtHomeCount,
    neverHeardCount: initialNeverHeardCount,
    commentsCount,
    initialUserVote = null,
    showCommentsLink = true,
}: PhraseCardActionsProps) {
    const [copied, setCopied] = useState(false);
    const [userVote, setUserVote] = useState<VoteType | null>(initialUserVote);
    const [saidAtHomeCount, setSaidAtHomeCount] = useState(initialSaidAtHomeCount);
    const [neverHeardCount, setNeverHeardCount] = useState(initialNeverHeardCount);
    const [isPending, startTransition] = useTransition();

    const phraseHref = `/frase/${slug}`;

    function handleVote(type: VoteType) {
        const previousVote = userVote;
        const previousSaid = saidAtHomeCount;
        const previousNever = neverHeardCount;

        // Actualización optimista
        let nextVote: VoteType | null = type;
        let nextSaid = previousSaid;
        let nextNever = previousNever;

        if (previousVote === type) {
            nextVote = null;
            if (type === 'said_at_home') nextSaid = Math.max(0, previousSaid - 1);
            else nextNever = Math.max(0, previousNever - 1);
        } else if (previousVote === null) {
            if (type === 'said_at_home') nextSaid = previousSaid + 1;
            else nextNever = previousNever + 1;
        } else {
            if (type === 'said_at_home') {
                nextSaid = previousSaid + 1;
                nextNever = Math.max(0, previousNever - 1);
            } else {
                nextNever = previousNever + 1;
                nextSaid = Math.max(0, previousSaid - 1);
            }
        }

        setUserVote(nextVote);
        setSaidAtHomeCount(nextSaid);
        setNeverHeardCount(nextNever);

        startTransition(async () => {
            const result = await toggleVoteAction({
                phraseId,
                slug,
                type,
            });

            if (result.ok) {
                setUserVote(result.userVote);
                setSaidAtHomeCount(result.saidAtHomeCount);
                setNeverHeardCount(result.neverHeardCount);
            } else {
                // Revertir si falló
                setUserVote(previousVote);
                setSaidAtHomeCount(previousSaid);
                setNeverHeardCount(previousNever);
            }
        });
    }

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
            <button
                type="button"
                onClick={() => handleVote('said_at_home')}
                disabled={isPending}
                aria-pressed={userVote === 'said_at_home'}
                className={cn(
                    actionButtonClass,
                    userVote === 'said_at_home' &&
                        'border-success/40 bg-success/10 text-success hover:border-success/60 hover:bg-success/15 hover:text-success',
                )}
                aria-label={`En mi casa se dice, ${saidAtHomeCount} votos`}
            >
                <ThumbsUp
                    className={cn(
                        'size-3.5 shrink-0',
                        userVote === 'said_at_home' ? 'text-success' : 'text-amber-500',
                    )}
                    aria-hidden="true"
                />
                <span>
                    En mi casa se dice
                    <span className="mx-1 opacity-60">·</span>
                    <span className="tabular-nums">{formatCompactCount(saidAtHomeCount)}</span>
                </span>
            </button>

            <button
                type="button"
                onClick={() => handleVote('never_heard')}
                disabled={isPending}
                aria-pressed={userVote === 'never_heard'}
                className={cn(
                    actionButtonClass,
                    userVote === 'never_heard' &&
                        'border-destructive/40 bg-destructive/10 text-destructive hover:border-destructive/60 hover:bg-destructive/15 hover:text-destructive',
                )}
                aria-label={`Nunca lo escuché, ${neverHeardCount} votos`}
            >
                <ThumbsDown
                    className={cn(
                        'size-3.5 shrink-0',
                        userVote === 'never_heard' ? 'text-destructive' : 'text-amber-500/80',
                    )}
                    aria-hidden="true"
                />
                <span>
                    Nunca lo escuché
                    <span className="mx-1 opacity-60">·</span>
                    <span className="tabular-nums">{formatCompactCount(neverHeardCount)}</span>
                </span>
            </button>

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
