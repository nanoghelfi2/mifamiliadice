'use client';

import Link from 'next/link';

import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ErrorPageProps {
    error: Error & { digest?: string };
    reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
    return (
        <section className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
            <span className="font-mono text-sm font-medium text-muted-foreground">Error</span>
            <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Algo salió mal
            </h1>
            <p className="max-w-md text-sm leading-5 text-muted-foreground">
                Ocurrió un problema inesperado al cargar esta página. Podés volver a intentarlo o
                regresar al inicio.
            </p>
            {error.digest ? (
                <p className="font-mono text-xs text-muted-foreground/80">
                    Código: {error.digest}
                </p>
            ) : null}
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                <Button type="button" onClick={reset}>
                    Intentar de nuevo
                </Button>
                <Link href="/" className={cn(buttonVariants({ variant: 'outline' }))}>
                    Volver al inicio
                </Link>
            </div>
        </section>
    );
}
