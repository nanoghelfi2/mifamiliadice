import Link from 'next/link';

export function Footer() {
    return (
        <footer className="mt-12 border-t border-border bg-background/60">
            <div className="mx-auto flex max-w-4xl flex-col gap-3 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="font-medium text-foreground">Mi Familia Dice</span>
                    <Link
                        href="/privacidad"
                        className="transition-colors hover:text-foreground hover:underline"
                    >
                        Privacidad
                    </Link>
                    <Link
                        href="/terminos"
                        className="transition-colors hover:text-foreground hover:underline"
                    >
                        Términos
                    </Link>
                </div>

                <p className="leading-relaxed">
                    Desarrollado por{' '}
                    <a
                        href="https://www.linkedin.com/in/luciano-ghelfi/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-foreground underline underline-offset-2 transition-colors hover:opacity-80"
                    >
                        Luciano Ghelfi
                    </a>
                    {' · '}
                    Emojis por{' '}
                    <a
                        href="https://github.com/twitter/twemoji"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-2 transition-colors hover:text-foreground"
                    >
                        Twemoji
                    </a>{' '}
                    (
                    <a
                        href="https://creativecommons.org/licenses/by/4.0/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-2 transition-colors hover:text-foreground"
                    >
                        CC-BY 4.0
                    </a>
                    ).
                </p>
            </div>
        </footer>
    );
}
