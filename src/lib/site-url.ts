const DEFAULT_LOCAL_URL = 'http://localhost:3000';

function normalizeUrl(raw: string): string {
    const trimmed = raw.trim().replace(/\/+$/, '');
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
        return trimmed;
    }
    return `https://${trimmed}`;
}

export function getSiteUrl(): string {
    const candidates = [
        process.env.NEXT_PUBLIC_APP_URL,
        process.env.VERCEL_PROJECT_PRODUCTION_URL,
        process.env.VERCEL_URL,
    ];

    for (const candidate of candidates) {
        if (candidate && candidate.trim().length > 0) {
            return normalizeUrl(candidate);
        }
    }

    return DEFAULT_LOCAL_URL;
}
