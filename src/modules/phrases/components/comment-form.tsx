'use client';

import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState, useTransition } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { LoginPanel } from '@/modules/auth/components/login-panel';
import { createCommentAction } from '@/modules/phrases/actions/comments.actions';

const COMMENT_MAX_LENGTH = 400;
const NICKNAME_MAX_LENGTH = 40;

interface CommentFormProps {
    phraseId: string;
    slug: string;
    isAuthenticated: boolean;
}

export function CommentForm({ phraseId, slug, isAuthenticated }: CommentFormProps) {
    const router = useRouter();
    const [content, setContent] = useState('');
    const [nickname, setNickname] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isRefreshing, startRefreshTransition] = useTransition();
    const isBusy = isSubmitting || isRefreshing;

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError(null);

        const trimmed = content.trim();
        if (trimmed.length < 3) {
            setError('El comentario es muy corto (mínimo 3 caracteres).');
            return;
        }

        setIsSubmitting(true);
        try {
            const result = await createCommentAction({
                phraseId,
                slug,
                content: trimmed,
                nickname: isAuthenticated ? undefined : nickname.trim() || undefined,
            });

            if (!result.ok) {
                setError(result.error);
                return;
            }

            setContent('');
            startRefreshTransition(() => {
                router.refresh();
            });
        } catch {
            setError('Ocurrió un error al publicar tu comentario. Intentá nuevamente.');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <Card className="flex flex-col gap-4 p-4 sm:p-5">
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <label htmlFor="phrase-comment" className="text-sm font-semibold text-foreground">
                    ¿En tu casa lo dicen distinto?
                </label>

                {!isAuthenticated && (
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                        <div className="flex-1">
                            <label htmlFor="comment-nickname" className="sr-only">
                                Apodo
                            </label>
                            <Input
                                id="comment-nickname"
                                value={nickname}
                                onChange={(event) => setNickname(event.target.value)}
                                maxLength={NICKNAME_MAX_LENGTH}
                                placeholder="Apodo (opcional)"
                                disabled={isBusy}
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                            <span className="text-xs text-muted-foreground">o</span>
                            <LoginPanel callbackUrl={`/frase/${slug}`} />
                        </div>
                    </div>
                )}

                <Textarea
                    id="phrase-comment"
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    maxLength={COMMENT_MAX_LENGTH}
                    rows={3}
                    placeholder="Contanos cómo lo dicen en tu casa o qué recuerdo te trae."
                    disabled={isBusy}
                />

                {error && (
                    <p className="text-xs text-destructive" role="alert">
                        {error}
                    </p>
                )}

                <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-muted-foreground tabular-nums">
                        {content.length}/{COMMENT_MAX_LENGTH}
                    </span>

                    <Button type="submit" size="sm" disabled={isBusy}>
                        {isBusy && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
                        <span>{isBusy ? 'Publicando...' : 'Comentar'}</span>
                    </Button>
                </div>
            </form>
        </Card>
    );
}
