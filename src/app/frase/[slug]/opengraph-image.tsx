import { ImageResponse } from 'next/og';

import { getSiteUrl } from '@/lib/site-url';
import { getPublishedPhraseForOg } from '@/modules/phrases/queries/phrases.queries';

export const alt = 'Frase familiar en Mi Familia Dice';
export const size = {
    width: 1200,
    height: 630,
};
export const contentType = 'image/png';

interface PhraseOgImageProps {
    params: Promise<{ slug: string }>;
}

function truncateText(text: string, maxLength: number): string {
    const normalized = text.replace(/\s+/g, ' ').trim();
    if (normalized.length <= maxLength) {
        return normalized;
    }
    return `${normalized.slice(0, maxLength - 1).trimEnd()}…`;
}

export default async function PhraseOpenGraphImage({ params }: PhraseOgImageProps) {
    const { slug } = await params;
    const phrase = await getPublishedPhraseForOg(slug);

    const headline = phrase ? `“${truncateText(phrase.text, 72)}”` : 'Mi Familia Dice';
    const description = phrase?.meaning
        ? truncateText(phrase.meaning, 170)
        : 'Un lugar donde las familias comparten frases y palabras únicas que usan en casa.';
    const countries = phrase?.countries.slice(0, 3) ?? [];
    const siteHost = new URL(getSiteUrl()).host;

    const headlineFontSize = headline.length > 48 ? 54 : headline.length > 28 ? 64 : 74;

    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: '60px 72px',
                    backgroundColor: '#09090b',
                    color: '#fafafa',
                    fontFamily: 'sans-serif',
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '16px',
                        }}
                    >
                        <svg
                            width="52"
                            height="47"
                            viewBox="0 0 800 720"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                stroke="#fafafa"
                                strokeWidth="30"
                                d="M487 192 A225 225 0 1 0 111 409 L50 520 L170 462 L270 475"
                            />
                            <path
                                fill="#fafafa"
                                d="M165 322 V225 C165 180 195 155 248 155 V240 C222 240 205 255 205 285 V322 Z M282 322 V225 C282 180 312 155 365 155 V240 C339 240 322 255 322 285 V322 Z"
                            />
                            <path
                                fill="#fafafa"
                                fillRule="evenodd"
                                d="M533 212 A237 237 0 0 1 701 618 L752 706 L614 674 A237 237 0 1 1 533 212 Z M435 375 H520 V435 C520 505 490 535 435 545 Z M552 375 H637 V435 C637 505 607 535 552 545 Z"
                            />
                        </svg>
                        <span
                            style={{
                                fontSize: '28px',
                                fontWeight: 700,
                                letterSpacing: '-0.02em',
                                color: '#e4e4e7',
                            }}
                        >
                            Mi Familia Dice
                        </span>
                    </div>

                    {countries.length > 0 ? (
                        <div
                            style={{
                                display: 'flex',
                                gap: '10px',
                            }}
                        >
                            {countries.map((country) => (
                                <span
                                    key={country}
                                    style={{
                                        fontSize: '20px',
                                        color: '#d4d4d8',
                                        backgroundColor: '#18181b',
                                        border: '1px solid #27272a',
                                        borderRadius: '9999px',
                                        padding: '8px 18px',
                                    }}
                                >
                                    {country}
                                </span>
                            ))}
                        </div>
                    ) : null}
                </div>

                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '24px',
                        maxWidth: '1040px',
                    }}
                >
                    <div
                        style={{
                            fontSize: `${headlineFontSize}px`,
                            fontWeight: 800,
                            lineHeight: 1.1,
                            letterSpacing: '-0.03em',
                            color: '#ffffff',
                        }}
                    >
                        {headline}
                    </div>
                    <div
                        style={{
                            fontSize: '30px',
                            lineHeight: 1.38,
                            color: '#a1a1aa',
                        }}
                    >
                        {description}
                    </div>
                </div>

                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderTop: '1px solid #27272a',
                        paddingTop: '22px',
                        fontSize: '22px',
                        color: '#71717a',
                    }}
                >
                    <span>¿En tu casa también se dice así?</span>
                    <span>{siteHost}</span>
                </div>
            </div>
        ),
        {
            ...size,
        },
    );
}
