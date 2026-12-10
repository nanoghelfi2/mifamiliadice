'use client';

import { Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { LoginPanel } from '@/modules/auth/components/login-panel';
import { createCommentAction } from '@/modules/phrases/actions/comments.actions';

const COMMENT_MAX_LENGTH = 400;

interface CommentFormProps {
    phraseId: string;
    slug: string;
    isAuthenticated: boolean;
}

export function CommentForm({ phraseId, slug, isAuthenticated }: CommentFormProps) {
    const router = useRouter();
    const [content, setContent] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showLoginPrompt, setShowLoginPrompt] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError(null);

        if (!isAuthenticated) {
            setShowLoginPrompt(true);
            return;
        }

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
            });

            if (!result.ok) {
                if (result.requiresAuth) {
                    setShowLoginPrompt(true);
                }
                setError(result.error);
                return;
            }

            setContent('');
            router.refresh();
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
                    Sumá tu comentario o anécdota
                </label>

                <Textarea
                    id="phrase-comment"
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    onFocus={() => {
                        if (!isAuthenticated) {
                            setShowLoginPrompt(true);
                        }
                    }}
                    maxLength={COMMENT_MAX_LENGTH}
                    rows={3}
                    placeholder="¿En tu casa también se dice? Contá una anécdota o en qué momento la usan..."
                    disabled={isSubmitting}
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

                    <Button type="submit" size="sm" disabled={isSubmitting}>
                        {isSubmitting ? 'Publicando...' : 'Comentar'}
                    </Button>
                </div>
            </form>

            {!isAuthenticated && showLoginPrompt && (
                <div className="border-t border-border pt-4">
                    <div className="mx-auto flex max-w-sm flex-col gap-4">
                        <div className="flex flex-col items-center gap-1.5 text-center">
                            <span className="flex size-9 items-center justify-center rounded-full bg-secondary text-foreground">
                                <Lock className="size-4" aria-hidden="true" />
                            </span>
                            <h2 className="text-sm font-semibold text-foreground">
                                Iniciá sesión para comentar
                            </h2>
                            <p className="text-xs text-muted-foreground">
                                Entrá con Google o con un código a tu email para publicar tu
                                comentario.
                            </p>
                        </div>

                        <LoginPanel
                            callbackUrl={`/frase/${slug}`}
                            onSuccess={() => {
                                setShowLoginPrompt(false);
                                setError(null);
                            }}
                        />
                    </div>
                </div>
            )}
        </Card>
    );
}
