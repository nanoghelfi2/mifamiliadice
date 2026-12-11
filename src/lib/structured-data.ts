import { getSiteUrl } from '@/lib/site-url';

export const SITE_NAME = 'Mi Familia Dice';
export const SITE_DESCRIPTION =
    'Un lugar donde las familias comparten frases y palabras únicas que usan en casa.';

/**
 * URLs de las redes oficiales del proyecto (Instagram, X, LinkedIn, etc.).
 * Completar cuando estén disponibles; Google y los asistentes de IA las usan para identificar la entidad.
 */
export const SOCIAL_PROFILES: string[] = [
    'https://www.instagram.com/mifamiliadiceok/',
    'https://www.facebook.com/mifamiliadiceok/',
    'https://www.tiktok.com/@mifamiliadiceok',
    'https://www.youtube.com/@mifamiliadiceok',
];

/**
 * Serializa JSON-LD de forma segura para incrustarlo en un <script type="application/ld+json">.
 */
export function serializeJsonLd(data: unknown): string {
    return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function buildOrganizationJsonLd() {
    const siteUrl = getSiteUrl();

    return {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: SITE_NAME,
        url: siteUrl,
        logo: `${siteUrl}/logo.png`,
        description: SITE_DESCRIPTION,
        ...(SOCIAL_PROFILES.length > 0 ? { sameAs: SOCIAL_PROFILES } : {}),
    };
}
