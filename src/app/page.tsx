import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { isCurrentUserAdmin } from '@/lib/admin';
import { getSiteUrl } from '@/lib/site-url';
import { serializeJsonLd } from '@/lib/structured-data';
import { PhraseFeed } from '@/modules/phrases/components/phrase-feed';
import {
    buildFeedHref,
    parseFeedSearchParams,
    type FeedRawSearchParams,
} from '@/modules/phrases/domain/feed-pagination';
import { getPublishedPhrasesPage } from '@/modules/phrases/queries/phrases.queries';

export const dynamic = 'force-dynamic';

const HOME_TITLE = 'Mi Familia Dice | Frases y dichos de familia';
const HOME_DESCRIPTION =
    'Descubrí qué significan los dichos y palabras que se usan en otras familias y compartí las frases que se dicen en tu casa.';

interface HomePageProps {
    searchParams: Promise<FeedRawSearchParams>;
}

export async function generateMetadata({ searchParams }: HomePageProps): Promise<Metadata> {
    const params = await searchParams;
    const {
        query,
        country,
        familyTag,
        sort,
        page,
        isValidPage,
        hasActiveFilters,
        hasFilterOrOrderParams,
    } = parseFeedSearchParams(params);

    if (!isValidPage) {
        notFound();
    }

    if (!hasActiveFilters && page > 1) {
        const { phrases } = await getPublishedPhrasesPage(query, country, familyTag, sort, page);
        if (phrases.length === 0) {
            notFound();
        }
    }

    if (hasFilterOrOrderParams) {
        return {
            title: HOME_TITLE,
            description: HOME_DESCRIPTION,
            alternates: {
                canonical: '/',
            },
            robots: {
                index: false,
                follow: true,
            },
        };
    }

    const canonical = buildFeedHref({}, page);
    const title = page > 1 ? `${HOME_TITLE} - Página ${page}` : HOME_TITLE;

    return {
        title,
        description: HOME_DESCRIPTION,
        alternates: {
            canonical,
        },
        openGraph: {
            url: canonical,
        },
    };
}

export default async function HomePage({ searchParams }: HomePageProps) {
    const params = await searchParams;
    const { query, country, familyTag, sort, page, isValidPage, hasActiveFilters } =
        parseFeedSearchParams(params);

    if (!isValidPage) {
        notFound();
    }

    const [{ phrases, hasMore }, isAdmin] = await Promise.all([
        getPublishedPhrasesPage(query, country, familyTag, sort, page),
        isCurrentUserAdmin(),
    ]);

    if (!hasActiveFilters && page > 1 && phrases.length === 0) {
        notFound();
    }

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
                currentPage={page}
                filters={{ query, country, familyTag, sort }}
                hasActiveFilters={hasActiveFilters}
                isAdmin={isAdmin}
            />
        </>
    );
}
