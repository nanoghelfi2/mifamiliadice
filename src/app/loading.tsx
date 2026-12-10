import { Card } from '@/components/ui/card';

export default function HomeLoading() {
    return (
        <div className="flex flex-col gap-4" aria-busy="true" aria-label="Cargando frases">
            <div className="flex flex-col items-center gap-3 pb-4">
                <div className="h-4 w-72 max-w-full animate-pulse rounded bg-muted" />
                <div className="h-10 w-64 max-w-full animate-pulse rounded-lg bg-muted sm:h-12" />
                <div className="mt-2 flex w-full max-w-2xl items-center gap-2">
                    <div className="h-12 flex-1 animate-pulse rounded-lg bg-muted" />
                    <div className="h-10 w-24 animate-pulse rounded-lg bg-muted" />
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                    {Array.from({ length: 6 }).map((_, index) => (
                        <div
                            key={index}
                            className="h-8 w-16 animate-pulse rounded-full bg-muted"
                        />
                    ))}
                </div>
            </div>

            <div className="flex flex-col gap-4">
                {Array.from({ length: 3 }).map((_, index) => (
                    <Card key={index} className="flex flex-col gap-3 p-4 sm:p-5">
                        <div className="flex items-center justify-between gap-3">
                            <div className="h-4 w-24 animate-pulse rounded bg-muted" />
                            <div className="h-4 w-28 animate-pulse rounded bg-muted" />
                        </div>
                        <div className="space-y-2">
                            <div className="h-6 w-3/4 animate-pulse rounded bg-muted" />
                            <div className="h-4 w-full animate-pulse rounded bg-muted" />
                            <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
                        </div>
                        <div className="flex flex-wrap gap-2 pt-1">
                            <div className="h-8 w-36 animate-pulse rounded-md bg-muted" />
                            <div className="h-8 w-32 animate-pulse rounded-md bg-muted" />
                            <div className="h-8 w-28 animate-pulse rounded-md bg-muted" />
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
}
