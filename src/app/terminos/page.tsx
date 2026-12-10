import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
    title: 'Términos de uso',
    description: 'Condiciones de uso y convivencia de Mi Familia Dice.',
    alternates: {
        canonical: '/terminos',
    },
};

export default function TermsPage() {
    return (
        <article className="mx-auto max-w-2xl space-y-6 py-4">
            <header className="space-y-2">
                <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">
                    Términos de uso
                </h1>
                <p className="text-sm text-muted-foreground">Última actualización: diciembre 2026</p>
            </header>

            <section className="space-y-2 text-sm leading-6 text-muted-foreground">
                <h2 className="text-base font-semibold text-foreground">1. Objeto del sitio</h2>
                <p>
                    Mi Familia Dice es un espacio colaborativo para compartir, descubrir y votar
                    frases y palabras propias de cada familia. Al navegar o participar en el sitio,
                    aceptás estos términos.
                </p>
            </section>

            <section className="space-y-2 text-sm leading-6 text-muted-foreground">
                <h2 className="text-base font-semibold text-foreground">
                    2. Contenido publicado por usuarios
                </h2>
                <p>
                    Sos responsable de las frases, significados, ubicaciones y comentarios que
                    publiques. Al enviar contenido, otorgás permiso a Mi Familia Dice para mostrarlo
                    públicamente en el sitio y en vistas previas al compartirse en redes sociales.
                </p>
            </section>

            <section className="space-y-2 text-sm leading-6 text-muted-foreground">
                <h2 className="text-base font-semibold text-foreground">
                    3. Reglas de convivencia y moderación
                </h2>
                <p>
                    No está permitido publicar spam, enlaces promocionales, datos personales de
                    terceros sin consentimiento ni contenido abusivo, discriminatorio o ilegal. Nos
                    reservamos el derecho de rechazar, moderar o eliminar cualquier contenido que
                    incumpla estas normas.
                </p>
            </section>

            <section className="space-y-2 text-sm leading-6 text-muted-foreground">
                <h2 className="text-base font-semibold text-foreground">
                    4. Disponibilidad y atribución
                </h2>
                <p>
                    El servicio se ofrece tal como está, sin garantía de disponibilidad
                    ininterrumpida. Las gráficas de emojis utilizadas en el sitio pertenecen a{' '}
                    <a
                        href="https://github.com/twitter/twemoji"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-2 transition-colors hover:text-foreground"
                    >
                        Twemoji
                    </a>{' '}
                    bajo licencia{' '}
                    <a
                        href="https://creativecommons.org/licenses/by/4.0/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-2 transition-colors hover:text-foreground"
                    >
                        CC-BY 4.0
                    </a>
                    .
                </p>
            </section>

            <div className="pt-2 text-sm">
                <Link
                    href="/"
                    className="text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
                >
                    Volver al inicio
                </Link>
            </div>
        </article>
    );
}
