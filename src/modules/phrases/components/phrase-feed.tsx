import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button';
import { PhraseListInfinite } from '@/modules/phrases/components/phrase-list-infinite';
import { PhrasesHero } from '@/modules/phrases/components/phrases-hero';
import type { PhraseCardItem, PhraseSortOption } from '@/modules/phrases/queries/phrases.queries';

interface PhraseFeedProps {
    phrases: PhraseCardItem[];
    hasMore: boolean;
    currentPage: number;
    filters: {
        query?: string;
        country?: string;
        familyTag?: string;
        sort?: PhraseSortOption;
    };
    hasActiveFilters?: boolean;
    isAdmin?: boolean;
}

export function PhraseFeed({
    phrases,
    hasMore,
    currentPage,
    filters,
    hasActiveFilters = false,
    isAdmin = false,
}: PhraseFeedProps) {
    const feedKey = JSON.stringify({ ...filters, currentPage });

    return (
        <div className="flex flex-col gap-4">
            <PhrasesHero />

            <section aria-label="Listado de frases" className="flex flex-col gap-4">
                {phrases.length === 0 ? (
                    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-card/50 px-6 py-12 text-center">
                        <p className="font-display text-base font-semibold text-foreground">
                            {hasActiveFilters
                                ? 'No encontramos frases con esos filtros'
                                : 'Todavía no hay frases publicadas'}
                        </p>
                        <p className="max-w-sm text-sm text-muted-foreground">
                            {hasActiveFilters
                                ? 'Probá con otra búsqueda o limpiá los filtros para ver más dichos familiares.'
                                : 'Sé el primero en compartir un dicho, palabra o refrán que se use en tu familia.'}
                        </p>
                        {hasActiveFilters ? (
                            <Link
                                href="/"
                                className={buttonVariants({
                                    variant: 'outline',
                                    size: 'sm',
                                    className: 'mt-1',
                                })}
                            >
                                Ver todas las frases
                            </Link>
                        ) : (
                            <Link
                                href="/nueva-frase"
                                className={buttonVariants({ size: 'sm', className: 'mt-1' })}
                            >
                                Aportar primera frase
                            </Link>
                        )}
                    </div>
                ) : (
                    <PhraseListInfinite
                        key={feedKey}
                        initialPhrases={phrases}
                        initialHasMore={hasMore}
                        initialPage={currentPage}
                        filters={filters}
                        isAdmin={isAdmin}
                    />
                )}
            </section>
        </div>
    );
}
