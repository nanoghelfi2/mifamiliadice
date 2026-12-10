import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

import { CommentForm } from '@/modules/phrases/components/comment-form';
import { CommentList } from '@/modules/phrases/components/comment-list';
import { PhraseDetailCard } from '@/modules/phrases/components/phrase-detail-card';
import { ReportButton } from '@/modules/phrases/components/report-button';
import type { PhraseCommentItem, PhraseDetail } from '@/modules/phrases/queries/phrases.queries';

interface PhraseDetailScreenProps {
    phrase: PhraseDetail;
    comments: PhraseCommentItem[];
    isAuthenticated: boolean;
    isAdmin?: boolean;
}

export function PhraseDetailScreen({
    phrase,
    comments,
    isAuthenticated,
    isAdmin = false,
}: PhraseDetailScreenProps) {
    return (
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-1">
            <Link
                href="/"
                className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
            >
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span>Volver al inicio</span>
            </Link>

            <div className="space-y-1 pt-2">
                <PhraseDetailCard
                    phrase={phrase}
                    isAuthenticated={isAuthenticated}
                    isAdmin={isAdmin}
                />
                <div className="flex justify-end">
                    <ReportButton
                        targetType="phrase"
                        targetId={phrase.id}
                        isAuthenticated={isAuthenticated}
                    />
                </div>
            </div>

            <CommentForm
                phraseId={phrase.id}
                slug={phrase.slug}
                isAuthenticated={isAuthenticated}
            />

            <CommentList
                comments={comments}
                phraseId={phrase.id}
                slug={phrase.slug}
                isAuthenticated={isAuthenticated}
                isAdmin={isAdmin}
            />
        </div>
    );
}
