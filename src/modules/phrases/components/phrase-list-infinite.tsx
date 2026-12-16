'use client';

import { Loader2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { buttonVariants } from '@/components/ui/button';
import { loadMorePhrasesAction } from '@/modules/phrases/actions/feed.actions';
import { PhraseCard } from '@/modules/phrases/components/phrase-card';
import {
    buildFeedHref,
    type FeedFilters,
} from '@/modules/phrases/domain/feed-pagination';
import type { PhraseCardItem } from '@/modules/phrases/queries/phrases.queries';

interface PhraseListInfiniteProps {
    initialPhrases: PhraseCardItem[];
    initialHasMore: boolean;
    initialPage: number;
    filters: FeedFilters;
    isAdmin?: boolean;
}

export function PhraseListInfinite({
    initialPhrases,
    initialHasMore,
    initialPage,
    filters,
    isAdmin = false,
}: PhraseListInfiniteProps) {
    const [phrases, setPhrases] = useState<PhraseCardItem[]>(initialPhrases);
    const [hasMore, setHasMore] = useState(initialHasMore);
    const [loadedPage, setLoadedPage] = useState(initialPage);
    const [isLoading, setIsLoading] = useState(false);
    const [hasLoadError, setHasLoadError] = useState(false);
    const sentinelRef = useRef<HTMLDivElement>(null);
    const isFetchingRef = useRef(false);

    const nextPage = loadedPage + 1;
    const nextPageHref = buildFeedHref(filters, nextPage);

    const loadMore = useCallback(async () => {
        if (isFetchingRef.current || !hasMore || hasLoadError) return;

        isFetchingRef.current = true;
        setIsLoading(true);

        try {
            const result = await loadMorePhrasesAction({
                ...filters,
                page: nextPage,
            });

            setPhrases((prev) => {
                const existingIds = new Set(prev.map((item) => item.id));
                const nextItems = result.phrases.filter((item) => !existingIds.has(item.id));
                return [...prev, ...nextItems];
            });
            setLoadedPage(nextPage);
            setHasMore(result.hasMore);
            setHasLoadError(false);
        } catch {
            setHasLoadError(true);
        } finally {
            isFetchingRef.current = false;
            setIsLoading(false);
        }
    }, [filters, hasLoadError, hasMore, nextPage]);

    useEffect(() => {
        const sentinel = sentinelRef.current;
        if (!sentinel || !hasMore || hasLoadError) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    void loadMore();
                }
            },
            { rootMargin: '200px' },
        );

        observer.observe(sentinel);
        return () => observer.disconnect();
    }, [hasLoadError, hasMore, loadMore]);

    return (
        <>
            {phrases.map((phrase) => (
                <PhraseCard key={phrase.id} phrase={phrase} isAdmin={isAdmin} />
            ))}

            {hasMore && (
                <div ref={sentinelRef} className="flex flex-col items-center gap-2 py-4">
                    {isLoading && (
                        <div
                            role="status"
                            aria-live="polite"
                            className="inline-flex items-center gap-2 text-xs text-muted-foreground"
                        >
                            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                            <span>Cargando más frases...</span>
                        </div>
                    )}
                    <a
                        href={nextPageHref}
                        className={buttonVariants({ variant: 'outline', size: 'sm' })}
                    >
                        Ver más frases
                    </a>
                </div>
            )}
        </>
    );
}
