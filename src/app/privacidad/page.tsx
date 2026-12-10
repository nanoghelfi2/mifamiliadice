import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
    title: 'Política de privacidad',
    description:
        'Cómo recopilamos, usamos y protegemos tus datos personales en Mi Familia Dice.',
    alternates: {
        canonical: '/privacidad',
    },
};

export default function PrivacyPage() {
    return (
        <article className="mx-auto max-w-2xl space-y-6 py-4">
            <header className="space-y-2">
                <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">
                    Política de privacidad
                </h1>
                <p className="text-sm text-muted-foreground">Última actualización: diciembre 2026</p>
            </header>

            <section className="space-y-2 text-sm leading-6 text-muted-foreground">
                <h2 className="text-base font-semibold text-foreground">1. Datos que recopilamos</h2>
                <p>
                    Podés explorar frases y votar sin crear una cuenta. Si iniciás sesión con Google
                    o con un código enviado por correo electrónico, guardamos únicamente los datos
                    necesarios para identificar tu cuenta y atribuir tus aportes: tu nombre visible,
                    tu dirección de correo electrónico y, si corresponde, tu imagen de perfil.
                </p>
            </section>

            <section className="space-y-2 text-sm leading-6 text-muted-foreground">
                <h2 className="text-base font-semibold text-foreground">
                    2. Cookies y sesiones
                </h2>
                <p>
                    Usamos cookies técnicas necesarias para mantener tu sesión iniciada y una cookie
                    anónima (<code className="font-mono text-xs">mfd_voter_id</code>) para evitar
                    votos duplicados cuando votás sin iniciar sesión. No utilizamos cookies de
                    publicidad ni vendemos datos a terceros.
                </p>
            </section>

            <section className="space-y-2 text-sm leading-6 text-muted-foreground">
                <h2 className="text-base font-semibold text-foreground">
                    3. Uso de la información y contenido público
                </h2>
                <p>
                    Las frases, significados, ejemplos, ubicaciones y comentarios que publiques son
                    visibles públicamente en el sitio. Tu correo electrónico nunca se muestra de
                    forma pública. El texto de las frases enviadas puede procesarse mediante
                    herramientas automáticas de moderación para prevenir spam o contenido ofensivo.
                </p>
            </section>

            <section className="space-y-2 text-sm leading-6 text-muted-foreground">
                <h2 className="text-base font-semibold text-foreground">
                    4. Proveedores de infraestructura
                </h2>
                <p>
                    La aplicación se aloja en Vercel, los datos se almacenan en PostgreSQL (Neon) y
                    los correos de verificación se envían a través de Resend. Cada proveedor opera
                    bajo sus propias políticas de seguridad y privacidad.
                </p>
            </section>

            <section className="space-y-2 text-sm leading-6 text-muted-foreground">
                <h2 className="text-base font-semibold text-foreground">
                    5. Tus derechos y cambios en esta política
                </h2>
                <p>
                    Podés solicitar la eliminación de tu cuenta o de contenido que hayas publicado.
                    Podemos actualizar esta política ocasionalmente para reflejar mejoras en el
                    servicio.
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
