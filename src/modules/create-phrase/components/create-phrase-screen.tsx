import { ArrowLeft, Info } from 'lucide-react';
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
                        ¿Qué dicen en tu casa?
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Escribí la frase tal como la dicen y contanos qué significa.
                    </p>
                </div>
            </div>

            {!isAuthenticated && (
                <Card className="border-orange-500/30 bg-orange-500/5">
                    <CardContent className="flex flex-col gap-4 p-4 sm:p-5">
                        <div className="flex items-start gap-3">
                            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-orange-500/15 text-orange-600">
                                <Info className="size-4" aria-hidden="true" />
                            </span>
                            <div className="flex flex-col gap-1">
                                <h2 className="text-sm font-semibold text-foreground">
                                    Estás por publicar como Anónimo
                                </h2>
                                <p className="text-xs leading-relaxed text-muted-foreground">
                                    Podés subir la frase sin iniciar sesión, pero quedará asociada a{' '}
                                    <span className="font-medium text-foreground">Anónimo</span> y
                                    los comentarios que hagas en tu propia frase no se verán
                                    resaltados ni fijados arriba de todo.
                                </p>
                            </div>
                        </div>

                        <div className="border-t border-border/60 pt-4">
                            <p className="mb-3 text-xs font-medium text-muted-foreground">
                                ¿Preferís publicarla con tu cuenta? Iniciá sesión acá:
                            </p>
                            <div className="max-w-sm">
                                <LoginPanel callbackUrl="/nueva-frase" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            <Card>
                <CardContent className="p-4 sm:p-6">
                    <CreatePhraseForm isAuthenticated={isAuthenticated} />
                </CardContent>
            </Card>
        </section>
    );
}
