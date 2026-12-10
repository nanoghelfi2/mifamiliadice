'use client';

import { Flag, X } from 'lucide-react';
import { type FormEvent, useState, useTransition } from 'react';

import { Button } from '@/components/ui/button';
import { createReportAction } from '@/modules/phrases/actions/reports.actions';

interface ReportButtonProps {
    targetType: 'phrase' | 'comment';
    targetId: string;
    isAuthenticated: boolean;
}

const QUICK_REASONS = ['Spam o publicidad', 'Contenido ofensivo', 'Frase duplicada o sin sentido'];

export function ReportButton({ targetType, targetId, isAuthenticated }: ReportButtonProps) {
    const [open, setOpen] = useState(false);
    const [reason, setReason] = useState('');
    const [feedback, setFeedback] = useState<{ kind: 'error' | 'success'; text: string } | null>(
        null,
    );
    const [isPending, startTransition] = useTransition();

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setFeedback(null);

        startTransition(async () => {
            const result = await createReportAction({
                targetType,
                targetId,
                reason,
            });

            if (!result.ok) {
                setFeedback({ kind: 'error', text: result.error });
                return;
            }

            setReason('');
            setFeedback({ kind: 'success', text: 'Gracias, recibimos tu reporte.' });
        });
    };

    if (!open) {
        return (
            <button
                type="button"
                onClick={() => {
                    setFeedback(null);
                    setOpen(true);
                }}
                aria-label={targetType === 'phrase' ? 'Reportar frase' : 'Reportar comentario'}
                title="Reportar"
                className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
                <Flag className="size-3.5" aria-hidden="true" />
                <span>Reportar</span>
            </button>
        );
    }

    return (
        <div className="mt-2 w-full rounded-lg border border-border bg-muted/40 p-3 text-left">
            <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-foreground">
                    Reportar {targetType === 'phrase' ? 'frase' : 'comentario'}
                </span>
                <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Cerrar reporte"
                    className="cursor-pointer rounded p-0.5 text-muted-foreground hover:text-foreground"
                >
                    <X className="size-3.5" />
                </button>
            </div>

            {!isAuthenticated ? (
                <p className="text-xs text-muted-foreground">
                    Iniciá sesión desde el menú superior para enviar un reporte.
                </p>
            ) : feedback?.kind === 'success' ? (
                <p className="text-xs text-success">{feedback.text}</p>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                        {QUICK_REASONS.map((preset) => (
                            <button
                                key={preset}
                                type="button"
                                onClick={() => setReason(preset)}
                                className="cursor-pointer rounded-full border border-border bg-background px-2.5 py-0.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                            >
                                {preset}
                            </button>
                        ))}
                    </div>

                    <textarea
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        rows={2}
                        maxLength={300}
                        placeholder="Contanos brevemente el motivo..."
                        disabled={isPending}
                        className="w-full resize-none rounded-md border border-input bg-background px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />

                    {feedback?.kind === 'error' && (
                        <p className="text-xs text-destructive" role="alert">
                            {feedback.text}
                        </p>
                    )}

                    <div className="flex justify-end gap-1.5">
                        <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            disabled={isPending}
                            onClick={() => setOpen(false)}
                        >
                            Cancelar
                        </Button>
                        <Button type="submit" size="sm" disabled={isPending || reason.trim().length < 5}>
                            {isPending ? 'Enviando...' : 'Enviar reporte'}
                        </Button>
                    </div>
                </form>
            )}
        </div>
    );
}
