import { after } from 'next/server';

import { getSiteUrl } from '@/lib/site-url';

const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

/**
 * Avisa a IndexNow (Bing y otros motores) que las URLs indicadas cambiaron.
 * No hace nada si falta INDEXNOW_KEY o si el sitio corre en localhost.
 * Se ejecuta después de responder con `after()` para no demorar la acción.
 */
export function scheduleIndexNowNotification(urls: string[]): void {
    const key = process.env.INDEXNOW_KEY?.trim();
    if (!key || urls.length === 0) {
        return;
    }

    const siteUrl = getSiteUrl();
    const { host } = new URL(siteUrl);
    if (host.startsWith('localhost') || host.startsWith('127.0.0.1')) {
        return;
    }

    const payload = {
        host,
        key,
        keyLocation: `${siteUrl}/api/indexnow-key`,
        urlList: urls,
    };

    after(async () => {
        try {
            await fetch(INDEXNOW_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json; charset=utf-8' },
                body: JSON.stringify(payload),
            });
        } catch {
            // Un fallo de IndexNow no debe afectar al usuario: el sitemap sigue siendo la fuente principal.
        }
    });
}
