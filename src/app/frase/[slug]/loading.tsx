import { Card } from '@/components/ui/card';

export default function PhraseDetailLoading() {
    return (
        <div
            className="mx-auto flex w-full max-w-2xl flex-col gap-4"
            aria-busy="true"
            aria-label="Cargando frase"
        >
            <div className="h-5 w-32 animate-pulse rounded bg-muted" />

            <Card className="flex flex-col gap-4 p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                    <div className="h-4 w-24 animate-pulse rounded bg-muted" />
                    <div className="h-4 w-28 animate-pulse rounded bg-muted" />
                </div>
                <div className="space-y-2.5">
                    <div className="h-8 w-4/5 animate-pulse rounded bg-muted" />
                    <div className="h-4 w-full animate-pulse rounded bg-muted" />
                    <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
                </div>
                <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                    <div className="h-8 w-36 animate-pulse rounded-md bg-muted" />
                    <div className="h-8 w-32 animate-pulse rounded-md bg-muted" />
                    <div className="h-8 w-24 animate-pulse rounded-md bg-muted" />
                </div>
            </Card>

            <Card className="flex flex-col gap-3 p-4 sm:p-5">
                <div className="h-4 w-48 animate-pulse rounded bg-muted" />
                <div className="h-20 w-full animate-pulse rounded-md bg-muted" />
                <div className="flex justify-end">
                    <div className="h-8 w-24 animate-pulse rounded-md bg-muted" />
                </div>
            </Card>

            <div className="flex flex-col gap-3">
                <div className="h-5 w-32 animate-pulse rounded bg-muted" />
                {Array.from({ length: 2 }).map((_, index) => (
                    <Card key={index} className="flex flex-col gap-2 p-4">
                        <div className="flex justify-between">
                            <div className="h-4 w-24 animate-pulse rounded bg-muted" />
                            <div className="h-4 w-16 animate-pulse rounded bg-muted" />
                        </div>
                        <div className="h-4 w-full animate-pulse rounded bg-muted" />
                        <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                    </Card>
                ))}
            </div>
        </div>
    );
}
