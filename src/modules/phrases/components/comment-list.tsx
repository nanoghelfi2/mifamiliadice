import { MessageSquare } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { DeleteCommentButton } from '@/modules/admin/components/delete-comment-button';
import { ReportButton } from '@/modules/phrases/components/report-button';
import { formatRelativeDate } from '@/modules/phrases/domain/phrase-formatters';
import type { PhraseCommentItem } from '@/modules/phrases/queries/phrases.queries';
import { ReactionBar } from '@/modules/reactions/components/reaction-bar';

interface CommentListProps {
    comments: PhraseCommentItem[];
    phraseId: string;
    slug: string;
    isAuthenticated?: boolean;
    isAdmin?: boolean;
}

export function CommentList({
    comments,
    phraseId,
    slug,
    isAuthenticated = false,
    isAdmin = false,
}: CommentListProps) {
    return (
        <section aria-label="Comentarios" className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
                <MessageSquare className="size-4 text-muted-foreground" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-foreground">
                    {comments.length === 1 ? 'Comentario' : 'Comentarios'} ({comments.length})
                </h2>
            </div>

            {comments.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border bg-card/50 px-6 py-10 text-center">
                    <p className="text-sm font-medium text-foreground">
                        Todavía no hay comentarios
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                        Sé el primero en contar si en tu familia también dicen esta frase.
                    </p>
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    {comments.map((comment) => (
                        <Card
                            key={comment.id}
                            className={cn(
                                'flex flex-col gap-2 p-4',
                                comment.isAuthor && 'border-highlight/40 bg-highlight/5',
                            )}
                        >
                            <div className="flex items-center justify-between gap-2 text-xs">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-semibold text-foreground">
                                        {comment.authorName ?? 'Anónimo'}
                                    </span>
                                    {comment.isAuthor && <Badge variant="highlight">Autor</Badge>}
                                </div>

                                <div className="flex shrink-0 items-center gap-2">
                                    <time
                                        dateTime={comment.createdAt.toISOString()}
                                        className="text-muted-foreground"
                                    >
                                        {formatRelativeDate(comment.createdAt)}
                                    </time>
                                    {isAdmin && (
                                        <DeleteCommentButton
                                            commentId={comment.id}
                                            phraseId={phraseId}
                                            slug={slug}
                                        />
                                    )}
                                </div>
                            </div>

                            <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                                {comment.content}
                            </p>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                <ReactionBar
                                    targetType="comment"
                                    targetId={comment.id}
                                    slug={slug}
                                    initialCounts={comment.reactionCounts}
                                    initialUserReaction={comment.userReaction}
                                />
                                <ReportButton
                                    targetType="comment"
                                    targetId={comment.id}
                                    isAuthenticated={isAuthenticated}
                                />
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </section>
    );
}
