import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

import { Card, CardContent } from '@/components/ui/card';
import { CreatePhraseForm } from '@/modules/create-phrase/components/create-phrase-form';

export interface CreatePhraseScreenProps {
    isAuthenticated: boolean;
    initialUsername: string;
}

export function CreatePhraseScreen({
    isAuthenticated,
    initialUsername,
}: CreatePhraseScreenProps) {
    return (
        <section className="mx-auto flex w-full max-w-2xl flex-col gap-6 py-4">
            <div className="flex flex-col gap-3">
                <Link
                    href="/"
                    className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                    <ArrowLeft className="size-4" />
                    <span>Volver al inicio</span>
                </Link>

                <div className="flex flex-col gap-1">
                    <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-foreground">
                        ¿Qué dicen en tu casa?
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Escribí la frase tal como la dicen y contanos qué significa.
                    </p>
                </div>
            </div>

            <Card>
                <CardContent className="p-4 sm:p-6">
                    <CreatePhraseForm
                        isAuthenticated={isAuthenticated}
                        initialUsername={initialUsername}
                    />
                </CardContent>
            </Card>
        </section>
    );
}
