import type { MetadataRoute } from 'next';

import { getSiteUrl } from '@/lib/site-url';
import { listPublishedPhraseSlugsForSitemap } from '@/modules/phrases/queries/phrases.queries';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const siteUrl = getSiteUrl();
    const phrases = await listPublishedPhraseSlugsForSitemap();

    const phraseEntries: MetadataRoute.Sitemap = phrases.map((phrase) => ({
        url: `${siteUrl}/frase/${phrase.slug}`,
        lastModified: phrase.createdAt,
        changeFrequency: 'weekly',
        priority: 0.8,
    }));

    return [
        {
            url: siteUrl,
            lastModified: phrases[0]?.createdAt ?? new Date(),
            changeFrequency: 'daily',
            priority: 1,
        },
        ...phraseEntries,
    ];
}
