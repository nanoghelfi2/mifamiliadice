import { ArrowLeft, Lock } from 'lucide-react';
import Link from 'next/link';

import { Card, CardContent } from '@/components/ui/card';
import { LoginPanel } from '@/modules/auth/components/login-panel';
import { CreatePhraseForm } from '@/modules/create-phrase/components/create-phrase-form';

export interface CreatePhraseScreenProps {
    isAuthenticated: boolean;
}

export function CreatePhraseScreen({ isAuthenticated }: CreatePhraseScreenProps) {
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
                        Agregar una frase
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Compartí ese dicho o palabra que solo se entiende en tu familia.
                    </p>
                </div>
            </div>

            {isAuthenticated ? (
                <Card>
                    <CardContent className="p-4 sm:p-6">
                        <CreatePhraseForm />
                    </CardContent>
                </Card>
            ) : (
                <Card>
                    <CardContent className="mx-auto flex max-w-sm flex-col gap-4 p-6">
                        <div className="flex flex-col items-center gap-2 text-center">
                            <span className="flex size-10 items-center justify-center rounded-full bg-secondary text-foreground">
                                <Lock className="size-4" />
                            </span>
                            <h2 className="text-base font-semibold text-foreground">
                                Iniciá sesión para agregar una frase
                            </h2>
                            <p className="text-xs text-muted-foreground">
                                Necesitás una cuenta para compartir frases de tu familia.
                            </p>
                        </div>

                        <LoginPanel callbackUrl="/nueva-frase" />
                    </CardContent>
                </Card>
            )}
        </section>
    );
}
