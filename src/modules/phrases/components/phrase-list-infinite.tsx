'use client';

import { Loader2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { loadMorePhrasesAction } from '@/modules/phrases/actions/feed.actions';
import { PhraseCard } from '@/modules/phrases/components/phrase-card';
import type {
    PhraseCardItem,
    PhraseSortOption,
} from '@/modules/phrases/queries/phrases.queries';

interface PhraseListInfiniteProps {
    initialPhrases: PhraseCardItem[];
    initialHasMore: boolean;
    filters: {
        query?: string;
        country?: string;
        familyTag?: string;
        sort?: PhraseSortOption;
    };
    isAdmin?: boolean;
}

export function PhraseListInfinite({
    initialPhrases,
    initialHasMore,
    filters,
    isAdmin = false,
}: PhraseListInfiniteProps) {
    const [phrases, setPhrases] = useState<PhraseCardItem[]>(initialPhrases);
    const [hasMore, setHasMore] = useState(initialHasMore);
    const [isLoading, setIsLoading] = useState(false);
    const sentinelRef = useRef<HTMLDivElement>(null);
    const isFetchingRef = useRef(false);

    const loadMore = useCallback(async () => {
        if (isFetchingRef.current || !hasMore) return;

        isFetchingRef.current = true;
        setIsLoading(true);

        try {
            const result = await loadMorePhrasesAction({
                ...filters,
                offset: phrases.length,
            });

            setPhrases((prev) => {
                const existingIds = new Set(prev.map((item) => item.id));
                const nextItems = result.phrases.filter((item) => !existingIds.has(item.id));
                return [...prev, ...nextItems];
            });
            setHasMore(result.hasMore);
        } catch {
            // Si falla una carga, permitimos reintentar en el próximo scroll.
        } finally {
            isFetchingRef.current = false;
            setIsLoading(false);
        }
    }, [filters, hasMore, phrases.length]);

    useEffect(() => {
        const sentinel = sentinelRef.current;
        if (!sentinel || !hasMore) return;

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
    }, [hasMore, loadMore]);

    return (
        <>
            {phrases.map((phrase) => (
                <PhraseCard key={phrase.id} phrase={phrase} isAdmin={isAdmin} />
            ))}

            {hasMore && (
                <div ref={sentinelRef} className="flex justify-center py-4">
                    {isLoading && (
                        <div className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                            <span>Cargando más frases...</span>
                        </div>
                    )}
                </div>
            )}
        </>
    );
}
