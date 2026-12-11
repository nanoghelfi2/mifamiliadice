import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { isCurrentUserAdmin } from '@/lib/admin';
import { getSession } from '@/lib/auth';
import { getSiteUrl } from '@/lib/site-url';
import { serializeJsonLd } from '@/lib/structured-data';
import { PhraseDetailScreen } from '@/modules/phrases/components/phrase-detail-screen';
import { getPhraseDetailBySlug } from '@/modules/phrases/queries/phrases.queries';

export const dynamic = 'force-dynamic';

interface PhraseDetailPageProps {
    params: Promise<{ slug: string }>;
}

function truncateText(text: string, maxLength = 155): string {
    const normalized = text.replace(/\s+/g, ' ').trim();
    if (normalized.length <= maxLength) {
        return normalized;
    }
    return `${normalized.slice(0, maxLength - 1).trimEnd()}…`;
}

export async function generateMetadata({ params }: PhraseDetailPageProps): Promise<Metadata> {
    const { slug } = await params;
    const detail = await getPhraseDetailBySlug(slug);

    if (!detail) {
        return {
            title: 'Frase no encontrada',
            robots: {
                index: false,
                follow: false,
            },
        };
    }

    const { phrase } = detail;
    const title = `¿Qué significa «${phrase.text}»?`;
    const description = phrase.meaning
        ? truncateText(phrase.meaning, 155)
        : '¿En tu casa también se dice esta frase? Descubrí qué significa y sumá tu voto en Mi Familia Dice.';
    const canonicalPath = `/frase/${phrase.slug}`;

    return {
        title,
        description,
        alternates: {
            canonical: canonicalPath,
        },
        openGraph: {
            type: 'article',
            url: canonicalPath,
            title: `${title} | Mi Familia Dice`,
            description,
            publishedTime: phrase.createdAt.toISOString(),
        },
        twitter: {
            card: 'summary_large_image',
            title: `${title} | Mi Familia Dice`,
            description,
        },
    };
}

export default async function PhraseDetailPage({ params }: PhraseDetailPageProps) {
    const { slug } = await params;

    const [detail, session, isAdmin] = await Promise.all([
        getPhraseDetailBySlug(slug),
        getSession(),
        isCurrentUserAdmin(),
    ]);

    if (!detail) {
        notFound();
    }

    const siteUrl = getSiteUrl();
    const phraseUrl = `${siteUrl}/frase/${detail.phrase.slug}`;
    const jsonLd = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'DefinedTerm',
                name: detail.phrase.text,
                description: detail.phrase.meaning,
                url: phraseUrl,
                inDefinedTermSet: {
                    '@type': 'DefinedTermSet',
                    name: 'Mi Familia Dice',
                    url: siteUrl,
                },
            },
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    {
                        '@type': 'ListItem',
                        position: 1,
                        name: 'Inicio',
                        item: siteUrl,
                    },
                    {
                        '@type': 'ListItem',
                        position: 2,
                        name: detail.phrase.text,
                        item: phraseUrl,
                    },
                ],
            },
        ],
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: serializeJsonLd(jsonLd),
                }}
            />
            <PhraseDetailScreen
                phrase={detail.phrase}
                comments={detail.comments}
                isAuthenticated={Boolean(session?.user)}
                isAdmin={isAdmin}
            />
        </>
    );
}
