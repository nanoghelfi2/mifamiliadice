'use client';

import { Lock, Plus, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';

import { Twemoji } from '@/components/twemoji';
import { Button } from '@/components/ui/button';
import { Combobox } from '@/components/ui/combobox';
import { LoginPanel } from '@/modules/auth/components/login-panel';
import { COUNTRY_OPTIONS } from '@/modules/create-phrase/application/create-phrase.schema';
import { addPhraseCountryAction } from '@/modules/phrases/actions/locations.actions';
import { getCountryMeta } from '@/modules/phrases/domain/phrase-metadata';

interface AddCountryButtonProps {
    phraseId: string;
    slug: string;
    existingCountries: string[];
    isAuthenticated: boolean;
    userContributedCountry: string | null;
}

export function AddCountryButton({
    phraseId,
    slug,
    existingCountries,
    isAuthenticated,
    userContributedCountry,
}: AddCountryButtonProps) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [selectedCountry, setSelectedCountry] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const availableCountries = useMemo(
        () => COUNTRY_OPTIONS.filter((option) => !existingCountries.includes(option.value)),
        [existingCountries],
    );

    if (userContributedCountry) {
        const meta = getCountryMeta(userContributedCountry);
        return (
            <p className="text-xs text-muted-foreground">
                Sumaste <Twemoji emoji={meta.flag} /> {meta.label} a esta frase.
            </p>
        );
    }

    if (availableCountries.length === 0) {
        return null;
    }

    async function handleAddCountry() {
        setError(null);
        if (!selectedCountry) {
            setError('Seleccioná un país.');
            return;
        }

        setIsSubmitting(true);
        try {
            const result = await addPhraseCountryAction({
                phraseId,
                slug,
                country: selectedCountry,
            });

            if (!result.ok) {
                setError(result.error);
                return;
            }

            setSelectedCountry('');
            setOpen(false);
            router.refresh();
        } catch {
            setError('No pudimos sumar el país. Intentá nuevamente.');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="flex flex-col gap-2">
            <button
                type="button"
                onClick={() => {
                    setError(null);
                    setOpen((prev) => !prev);
                }}
                className="inline-flex w-fit cursor-pointer items-center gap-1 rounded-full border border-dashed border-border px-2.5 py-0.5 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
                aria-expanded={open}
            >
                <Plus className="size-3" aria-hidden="true" />
                <span>¿También se dice en tu país?</span>
            </button>

            {open && (
                <div className="rounded-lg border border-border bg-secondary/30 p-3">
                    {isAuthenticated ? (
                        <div className="flex flex-col gap-2.5">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-medium text-foreground">
                                    Sumar un país donde también se dice
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    className="cursor-pointer text-muted-foreground hover:text-foreground"
                                    aria-label="Cerrar"
                                >
                                    <X className="size-3.5" />
                                </button>
                            </div>

                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                <div className="flex-1">
                                    <Combobox
                                        options={availableCountries}
                                        value={selectedCountry}
                                        onValueChange={(value) => {
                                            setSelectedCountry(value);
                                            setError(null);
                                        }}
                                        placeholder="Elegí un país..."
                                        searchPlaceholder="Buscar país..."
                                        emptyMessage="No encontramos ese país."
                                    />
                                </div>

                                <Button
                                    type="button"
                                    size="sm"
                                    disabled={isSubmitting || !selectedCountry}
                                    onClick={handleAddCountry}
                                >
                                    {isSubmitting ? 'Sumando...' : 'Sumar país'}
                                </Button>
                            </div>

                            {error && (
                                <p className="text-xs text-destructive" role="alert">
                                    {error}
                                </p>
                            )}
                        </div>
                    ) : (
                        <div className="mx-auto flex max-w-sm flex-col gap-3 py-1">
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <Lock className="size-3.5 text-muted-foreground" />
                                    <span className="text-xs font-semibold text-foreground">
                                        Iniciá sesión para sumar un país
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    className="cursor-pointer text-muted-foreground hover:text-foreground"
                                    aria-label="Cerrar"
                                >
                                    <X className="size-3.5" />
                                </button>
                            </div>

                            <LoginPanel
                                callbackUrl={`/frase/${slug}`}
                                onSuccess={() => {
                                    setError(null);
                                }}
                            />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
