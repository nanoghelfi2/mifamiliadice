import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function NotFound() {
    return (
        <section className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
            <span className="font-mono text-sm font-medium text-muted-foreground">404</span>
            <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Esta página no existe
            </h1>
            <p className="max-w-md text-sm leading-5 text-muted-foreground">
                Puede que el enlace esté roto o que esta sección todavía esté en construcción.
            </p>
            <Link href="/" className={cn(buttonVariants({ variant: 'outline' }), 'mt-2')}>
                Volver al inicio
            </Link>
        </section>
    );
}
