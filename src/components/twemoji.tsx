import { cn } from '@/lib/utils';

const TWEMOJI_BASE_URL = 'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg';

// Convierte un emoji en el nombre de archivo de Twemoji (ej: "🇦🇷" -> "1f1e6-1f1f7").
// Se omite el selector de variación U+FE0F, que Twemoji no usa en los nombres de archivo.
function toTwemojiFilename(emoji: string): string {
    return Array.from(emoji)
        .map((char) => char.codePointAt(0)?.toString(16))
        .filter((hex): hex is string => Boolean(hex) && hex !== 'fe0f')
        .join('-');
}

export interface TwemojiProps {
    emoji: string;
    className?: string;
}

/**
 * Muestra un emoji como imagen SVG de Twemoji para que se vea igual en
 * Windows, macOS, Android e iOS (Windows no dibuja banderas como emoji a color).
 */
export function Twemoji({ emoji, className }: TwemojiProps) {
    return (
        <img
            src={`${TWEMOJI_BASE_URL}/${toTwemojiFilename(emoji)}.svg`}
            alt=""
            aria-hidden="true"
            loading="lazy"
            draggable={false}
            className={cn('inline-block h-[1.1em] w-[1.1em] align-[-0.2em]', className)}
        />
    );
}
