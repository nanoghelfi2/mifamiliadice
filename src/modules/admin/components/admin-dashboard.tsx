'use client';

import {
    BarChart3,
    Check,
    Clock,
    ExternalLink,
    Flag,
    MessageSquare,
    Shield,
    ThumbsUp,
    Trash2,
    Users,
    X,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

import { Button } from '@/components/ui/button';
import {
    approvePendingPhraseAction,
    dismissReportAction,
    rejectPendingPhraseAction,
    resolveReportAndDeleteTargetAction,
} from '@/modules/admin/actions/admin.actions';
import type { AdminDashboardData, AdminPendingPhrase } from '@/modules/admin/queries/admin.queries';

interface AdminDashboardProps {
    data: AdminDashboardData;
}

function formatDate(date: Date): string {
    return new Intl.DateTimeFormat('es-AR', {
        dateStyle: 'short',
        timeStyle: 'short',
    }).format(new Date(date));
}

export function AdminDashboard({ data }: AdminDashboardProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [activeId, setActiveId] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<string | null>(null);

    const runAction = (id: string, action: () => Promise<{ ok: boolean; error?: string }>) => {
        setFeedback(null);
        setActiveId(id);
        startTransition(async () => {
            const result = await action();
            setActiveId(null);
            if (!result.ok) {
                setFeedback(result.error ?? 'No pudimos completar la acción.');
                return;
            }
            router.refresh();
        });
    };

    const { metrics, pendingPhrases, openReports, topPhrases } = data;
    const anonymousPendingPhrases = pendingPhrases.filter((phrase) => phrase.authorId === null);
    const userPendingPhrases = pendingPhrases.filter((phrase) => phrase.authorId !== null);

    const renderPendingPhraseCard = (phrase: AdminPendingPhrase, isAnonymous: boolean) => {
        const busy = isPending && activeId === phrase.id;
        return (
            <article
                key={phrase.id}
                className="space-y-3 rounded-xl border border-border bg-card p-4"
            >
                <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-base font-semibold text-foreground">
                                “{phrase.text}”
                            </h3>
                            {isAnonymous && (
                                <span className="rounded-full bg-orange-500/15 px-2 py-0.5 text-[11px] font-medium text-orange-600 dark:text-orange-400">
                                    Anónimo
                                </span>
                            )}
                        </div>
                        {phrase.meaning && (
                            <p className="text-sm whitespace-pre-line text-muted-foreground">
                                {phrase.meaning}
                            </p>
                        )}
                        {phrase.example && (
                            <p className="text-xs italic whitespace-pre-line text-muted-foreground">
                                Ejemplo: {phrase.example}
                            </p>
                        )}
                    </div>
                    <span className="text-xs text-muted-foreground">
                        {formatDate(phrase.createdAt)}
                    </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span>Autor: {phrase.authorName ?? 'Anónimo'}</span>
                    {phrase.countries.length > 0 && (
                        <span>Países: {phrase.countries.join(', ')}</span>
                    )}
                    {phrase.moderationReason && (
                        <span className="font-mono text-amber-600 dark:text-amber-400">
                            Motivo IA: {phrase.moderationReason}
                        </span>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button
                        type="button"
                        size="sm"
                        disabled={busy}
                        onClick={() =>
                            runAction(phrase.id, () => approvePendingPhraseAction(phrase.id))
                        }
                    >
                        <Check className="size-3.5" />
                        <span>Aprobar</span>
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={busy}
                        onClick={() =>
                            runAction(phrase.id, () => rejectPendingPhraseAction(phrase.id))
                        }
                    >
                        <X className="size-3.5" />
                        <span>Rechazar</span>
                    </Button>
                </div>
            </article>
        );
    };

    const metricCards = [
        { label: 'Publicadas', value: metrics.publishedPhrases, icon: Check },
        { label: 'Pendientes', value: metrics.pendingPhrases, icon: Clock },
        { label: 'Reportes abiertos', value: metrics.openReports, icon: Flag },
        { label: 'Votos', value: metrics.totalVotes, icon: ThumbsUp },
        { label: 'Comentarios', value: metrics.totalComments, icon: MessageSquare },
        { label: 'Usuarios', value: metrics.totalUsers, icon: Users },
    ];

    return (
        <div className="space-y-8 py-2">
            <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                    <div className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <Shield className="size-3.5" aria-hidden="true" />
                        <span>Solo administrador</span>
                    </div>
                    <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                        Panel de administración
                    </h1>
                </div>

                <a
                    href="https://vercel.com/dashboard"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                >
                    <BarChart3 className="size-3.5" aria-hidden="true" />
                    <span>Vercel Analytics</span>
                    <ExternalLink className="size-3 text-muted-foreground" aria-hidden="true" />
                </a>
            </header>

            {feedback && (
                <p
                    role="alert"
                    className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                >
                    {feedback}
                </p>
            )}

            <section aria-label="Métricas generales" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {metricCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={card.label}
                            className="rounded-xl border border-border bg-card p-4"
                        >
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>{card.label}</span>
                                <Icon className="size-3.5" aria-hidden="true" />
                            </div>
                            <p className="mt-2 font-display text-2xl font-bold text-foreground">
                                {card.value}
                            </p>
                        </div>
                    );
                })}
            </section>

            <section className="space-y-3">
                <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-semibold text-foreground">
                        Frases anónimas pendientes de revisión ({anonymousPendingPhrases.length})
                    </h2>
                </div>

                {anonymousPendingPhrases.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                        No hay frases anónimas pendientes en este momento.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {anonymousPendingPhrases.map((phrase) =>
                            renderPendingPhraseCard(phrase, true),
                        )}
                    </div>
                )}
            </section>

            <section className="space-y-3">
                <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-semibold text-foreground">
                        Frases de usuarios pendientes de revisión ({userPendingPhrases.length})
                    </h2>
                </div>

                {userPendingPhrases.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                        No hay frases de usuarios pendientes en este momento.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {userPendingPhrases.map((phrase) =>
                            renderPendingPhraseCard(phrase, false),
                        )}
                    </div>
                )}
            </section>

            <section className="space-y-3">
                <h2 className="font-display text-lg font-semibold text-foreground">
                    Reportes de usuarios ({openReports.length})
                </h2>

                {openReports.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                        No hay reportes abiertos.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {openReports.map((report) => {
                            const busy = isPending && activeId === report.id;
                            return (
                                <article
                                    key={report.id}
                                    className="space-y-3 rounded-xl border border-border bg-card p-4"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-medium text-destructive">
                                            {report.targetType === 'phrase'
                                                ? 'Frase reportada'
                                                : 'Comentario reportado'}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            {formatDate(report.createdAt)} · por{' '}
                                            {report.reporterName ?? 'Usuario'}
                                        </span>
                                    </div>

                                    <p className="text-sm font-medium text-foreground">
                                        Motivo: {report.reason}
                                    </p>

                                    {report.targetType === 'phrase' && report.phraseText && (
                                        <div className="rounded-lg bg-muted/50 p-3 text-sm">
                                            <p className="font-medium text-foreground">
                                                “{report.phraseText}”
                                            </p>
                                            {report.phraseSlug && (
                                                <Link
                                                    href={`/frase/${report.phraseSlug}`}
                                                    className="mt-1 inline-block text-xs text-muted-foreground underline hover:text-foreground"
                                                >
                                                    Ver frase
                                                </Link>
                                            )}
                                        </div>
                                    )}

                                    {report.targetType === 'comment' && report.commentContent && (
                                        <div className="rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">
                                            “{report.commentContent}”
                                        </div>
                                    )}

                                    <div className="flex flex-wrap items-center gap-2 pt-1">
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="destructive"
                                            disabled={busy}
                                            onClick={() =>
                                                runAction(report.id, () =>
                                                    resolveReportAndDeleteTargetAction(report.id),
                                                )
                                            }
                                        >
                                            <Trash2 className="size-3.5" />
                                            <span>Eliminar contenido</span>
                                        </Button>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            disabled={busy}
                                            onClick={() =>
                                                runAction(report.id, () =>
                                                    dismissReportAction(report.id),
                                                )
                                            }
                                        >
                                            <X className="size-3.5" />
                                            <span>Descartar reporte</span>
                                        </Button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>

            <section className="space-y-3">
                <h2 className="font-display text-lg font-semibold text-foreground">
                    Frases con más actividad
                </h2>

                {topPhrases.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                        Todavía no hay frases publicadas.
                    </div>
                ) : (
                    <div className="divide-y divide-border rounded-xl border border-border bg-card">
                        {topPhrases.map((phrase) => (
                            <div
                                key={phrase.id}
                                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
                            >
                                <Link
                                    href={`/frase/${phrase.slug}`}
                                    className="font-medium text-foreground hover:underline"
                                >
                                    “{phrase.text}”
                                </Link>
                                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                    <span>{phrase.saidAtHomeCount} votos</span>
                                    <span>{phrase.commentsCount} comentarios</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
