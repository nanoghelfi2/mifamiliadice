import { ImageResponse } from 'next/og';

import { getSiteUrl } from '@/lib/site-url';

export const alt = 'Mi Familia Dice — Frases y palabras únicas que usan las familias en casa';
export const size = {
    width: 1200,
    height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
    const siteHost = new URL(getSiteUrl()).host;

    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: '64px 72px',
                    backgroundColor: '#09090b',
                    color: '#fafafa',
                    fontFamily: 'sans-serif',
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '20px',
                    }}
                >
                    <svg
                        width="64"
                        height="58"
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
                            fontSize: '30px',
                            fontWeight: 700,
                            letterSpacing: '-0.02em',
                            color: '#e4e4e7',
                        }}
                    >
                        Mi Familia Dice
                    </span>
                </div>

                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '24px',
                        maxWidth: '960px',
                    }}
                >
                    <div
                        style={{
                            fontSize: '72px',
                            fontWeight: 800,
                            lineHeight: 1.08,
                            letterSpacing: '-0.03em',
                            color: '#ffffff',
                        }}
                    >
                        Frases y palabras únicas que solo se dicen en casa
                    </div>
                    <div
                        style={{
                            fontSize: '30px',
                            lineHeight: 1.35,
                            color: '#a1a1aa',
                        }}
                    >
                        Descubrí, votá y compartí los dichos de tu familia con el resto del mundo.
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
                    <span>{siteHost}</span>
                    <span>Archivo colaborativo de dichos familiares</span>
                </div>
            </div>
        ),
        {
            ...size,
        },
    );
}
