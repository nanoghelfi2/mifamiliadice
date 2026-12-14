import type { Metadata } from 'next';

import { isCurrentUserAdmin } from '@/lib/admin';
import { getSiteUrl } from '@/lib/site-url';
import { serializeJsonLd } from '@/lib/structured-data';
import { PhraseFeed } from '@/modules/phrases/components/phrase-feed';
import {
    listPublishedPhrases,
    PHRASES_PAGE_SIZE,
    type PhraseSortOption,
} from '@/modules/phrases/queries/phrases.queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Mi Familia Dice | Frases y dichos de familia',
    description:
        'Descubrí qué significan los dichos y palabras que se usan en otras familias y compartí las frases que se dicen en tu casa.',
    alternates: {
        canonical: '/',
    },
};

interface HomePageProps {
    searchParams: Promise<{
        q?: string;
        pais?: string;
        familiar?: string;
        orden?: string;
    }>;
}

function parseSort(value?: string): PhraseSortOption {
    if (value === 'recientes' || value === 'comentadas') {
        return value;
    }
    return 'populares';
}

export default async function HomePage({ searchParams }: HomePageProps) {
    const params = await searchParams;
    const query = params.q?.trim() || undefined;
    const country = params.pais?.trim() || undefined;
    const familyTag = params.familiar?.trim() || undefined;
    const sort = parseSort(params.orden);

    const [rows, isAdmin] = await Promise.all([
        listPublishedPhrases({
            query,
            country,
            familyTag,
            sort,
            limit: PHRASES_PAGE_SIZE + 1,
            offset: 0,
        }),
        isCurrentUserAdmin(),
    ]);

    const hasMore = rows.length > PHRASES_PAGE_SIZE;
    const phrases = hasMore ? rows.slice(0, PHRASES_PAGE_SIZE) : rows;
    const hasActiveFilters = Boolean(query || country || familyTag || sort !== 'populares');

    const siteUrl = getSiteUrl();
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Mi Familia Dice',
        url: siteUrl,
        description:
            'Un lugar donde las familias comparten frases y palabras únicas que usan en casa.',
        potentialAction: {
            '@type': 'SearchAction',
            target: {
                '@type': 'EntryPoint',
                urlTemplate: `${siteUrl}/?q={search_term_string}`,
            },
            'query-input': 'required name=search_term_string',
        },
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: serializeJsonLd(jsonLd),
                }}
            />
            <PhraseFeed
                phrases={phrases}
                hasMore={hasMore}
                filters={{ query, country, familyTag, sort }}
                hasActiveFilters={hasActiveFilters}
                isAdmin={isAdmin}
            />
        </>
    );
}
