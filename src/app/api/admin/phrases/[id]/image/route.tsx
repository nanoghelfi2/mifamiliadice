import { ImageResponse } from 'next/og';
import { NextResponse } from 'next/server';

import { requireAdmin } from '@/lib/admin';
import { getSiteUrl } from '@/lib/site-url';
import { getFamilyTagMeta } from '@/modules/phrases/domain/phrase-metadata';
import { getPhraseForAdminImage } from '@/modules/phrases/queries/phrases.queries';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TWEMOJI_PNG_BASE_URL = 'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72';

const IMAGE_WIDTH = 1080;
const IMAGE_HEIGHT = 1350;

function getTwemojiPngUrl(emoji: string): string {
    const filename = Array.from(emoji)
        .map((char) => char.codePointAt(0)?.toString(16))
        .filter((hex): hex is string => Boolean(hex) && hex !== 'fe0f')
        .join('-');
    return `${TWEMOJI_PNG_BASE_URL}/${filename}.png`;
}

async function fetchTwemojiDataUri(emoji: string): Promise<string | null> {
    try {
        const response = await fetch(getTwemojiPngUrl(emoji), {
            next: { revalidate: 86400 },
        });
        if (!response.ok) {
            return null;
        }
        const buffer = await response.arrayBuffer();
        const base64 = Buffer.from(buffer).toString('base64');
        return `data:image/png;base64,${base64}`;
    } catch {
        return null;
    }
}

function truncateText(text: string, maxLength: number): string {
    const normalized = text.replace(/\s+/g, ' ').trim();
    if (normalized.length <= maxLength) {
        return normalized;
    }
    return `${normalized.slice(0, maxLength - 1).trimEnd()}…`;
}

function getHeadlineFontSize(length: number): number {
    if (length > 62) return 54;
    if (length > 42) return 64;
    if (length > 24) return 72;
    return 80;
}

export async function GET(
    _request: Request,
    context: { params: Promise<{ id: string }> },
) {
    const adminCheck = await requireAdmin();
    if (!adminCheck.ok) {
        return NextResponse.json({ error: adminCheck.error }, { status: 403 });
    }

    const { id } = await context.params;
    if (!UUID_REGEX.test(id)) {
        return NextResponse.json({ error: 'ID de frase inválido.' }, { status: 400 });
    }

    const phrase = await getPhraseForAdminImage(id);
    if (!phrase) {
        return NextResponse.json({ error: 'Frase no encontrada.' }, { status: 404 });
    }

    const headline = `“${truncateText(phrase.text, 90)}”`;
    const meaning = truncateText(phrase.meaning, 220);
    const example = phrase.example ? `“${truncateText(phrase.example, 220)}”` : null;
    const familyTags = await Promise.all(
        phrase.familyTags.map(async (tag) => {
            const meta = getFamilyTagMeta(tag);
            const iconDataUri = await fetchTwemojiDataUri(meta.emoji);
            return { ...meta, iconDataUri };
        }),
    );
    const authorStory = phrase.authorStory ? truncateText(phrase.authorStory, 360) : null;
    const siteHost = new URL(getSiteUrl()).host;

    const headlineFontSize = getHeadlineFontSize(headline.length);
    const bodyFontSize = 30;

    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: '68px 72px',
                    backgroundColor: '#000000',
                    color: '#fafafa',
                    fontFamily: 'sans-serif',
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '112px',
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '24px',
                        }}
                    >
                        <svg
                            width="88"
                            height="79"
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
                                fontSize: '52px',
                                fontWeight: 800,
                                letterSpacing: '-0.025em',
                                color: '#ffffff',
                            }}
                        >
                            Mi familia dice
                        </span>
                    </div>

                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '32px',
                        }}
                    >
                    <div
                        style={{
                            fontSize: `${headlineFontSize}px`,
                            fontWeight: 800,
                            lineHeight: 1.12,
                            letterSpacing: '-0.03em',
                            color: '#ffffff',
                        }}
                    >
                        {headline}
                    </div>

                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                        }}
                    >
                        <span
                            style={{
                                fontSize: '20px',
                                fontWeight: 700,
                                letterSpacing: '0.06em',
                                textTransform: 'uppercase',
                                color: '#a1a1aa',
                            }}
                        >
                            Significado
                        </span>
                        <div
                            style={{
                                fontSize: `${bodyFontSize}px`,
                                lineHeight: 1.38,
                                color: '#e4e4e7',
                            }}
                        >
                            {meaning}
                        </div>
                    </div>

                    {example ? (
                        <div
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '8px',
                            }}
                        >
                            <span
                                style={{
                                    fontSize: '20px',
                                    fontWeight: 700,
                                    letterSpacing: '0.06em',
                                    textTransform: 'uppercase',
                                    color: '#a1a1aa',
                                }}
                            >
                                Ejemplo de uso
                            </span>
                            <div
                                style={{
                                    fontSize: `${bodyFontSize}px`,
                                    lineHeight: 1.38,
                                    fontStyle: 'italic',
                                    color: '#d4d4d8',
                                }}
                            >
                                {example}
                            </div>
                        </div>
                    ) : null}

                    {familyTags.length > 0 ? (
                        <div
                            style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                alignItems: 'center',
                                gap: '12px',
                            }}
                        >
                            <span
                                style={{
                                    fontSize: '24px',
                                    fontWeight: 600,
                                    color: '#a1a1aa',
                                }}
                            >
                                Lo dice:
                            </span>
                            {familyTags.map((tag) => (
                                <div
                                    key={tag.value}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        fontSize: '22px',
                                        fontWeight: 600,
                                        color: '#fafafa',
                                        backgroundColor: '#18181b',
                                        border: '1px solid #3f3f46',
                                        borderRadius: '9999px',
                                        padding: '8px 20px',
                                    }}
                                >
                                    {tag.iconDataUri ? (
                                        <img
                                            src={tag.iconDataUri}
                                            alt=""
                                            width={24}
                                            height={24}
                                            style={{ width: '24px', height: '24px' }}
                                        />
                                    ) : (
                                        <span>{tag.emoji}</span>
                                    )}
                                    <span>{tag.label}</span>
                                </div>
                            ))}
                        </div>
                    ) : null}

                    {authorStory ? (
                        <div
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                backgroundColor: '#052e16',
                                border: '2px solid #22c55e',
                                borderRadius: '18px',
                                padding: '24px 28px',
                            }}
                        >
                            <div
                                style={{
                                    fontSize: '26px',
                                    lineHeight: 1.42,
                                    color: '#f0fdf4',
                                }}
                            >
                                {authorStory}
                            </div>
                        </div>
                    ) : null}
                    </div>
                </div>

                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderTop: '1px solid #27272a',
                        paddingTop: '24px',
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
            width: IMAGE_WIDTH,
            height: IMAGE_HEIGHT,
            emoji: 'twemoji',
            headers: {
                'Content-Disposition': `attachment; filename="mifamiliadice-${phrase.slug}.png"`,
                'Cache-Control': 'no-store',
            },
        },
    );
}
