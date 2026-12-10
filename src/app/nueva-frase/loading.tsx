import { Card, CardContent } from '@/components/ui/card';

export default function NewPhraseLoading() {
    return (
        <section
            className="mx-auto flex w-full max-w-2xl flex-col gap-6 py-4"
            aria-busy="true"
            aria-label="Cargando formulario"
        >
            <div className="flex flex-col gap-3">
                <div className="h-5 w-32 animate-pulse rounded bg-muted" />
                <div className="space-y-2">
                    <div className="h-9 w-56 animate-pulse rounded-lg bg-muted" />
                    <div className="h-4 w-80 max-w-full animate-pulse rounded bg-muted" />
                </div>
            </div>

            <Card>
                <CardContent className="flex flex-col gap-6 p-4 sm:p-6">
                    {Array.from({ length: 4 }).map((_, index) => (
                        <div key={index} className="flex flex-col gap-2">
                            <div className="h-4 w-32 animate-pulse rounded bg-muted" />
                            <div className="h-10 w-full animate-pulse rounded-md bg-muted" />
                        </div>
                    ))}
                    <div className="flex justify-end border-t border-border pt-4">
                        <div className="h-10 w-36 animate-pulse rounded-md bg-muted" />
                    </div>
                </CardContent>
            </Card>
        </section>
    );
}
