'use client';

import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { Twemoji } from '@/components/twemoji';
import type { CountryMeta } from '@/modules/phrases/domain/phrase-metadata';

interface PhraseCountriesListProps {
    countries: CountryMeta[];
    phraseText: string;
}

export function PhraseCountriesList({ countries, phraseText }: PhraseCountriesListProps) {
    const listRef = useRef<HTMLDivElement>(null);
    const [hasOverflow, setHasOverflow] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        const element = listRef.current;
        if (!element) return;

        const checkOverflow = () => {
            setHasOverflow(element.scrollWidth > element.clientWidth + 1);
        };

        checkOverflow();

        const observer = new ResizeObserver(checkOverflow);
        observer.observe(element);

        return () => observer.disconnect();
    }, [countries]);

    useEffect(() => {
        if (!isModalOpen) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsModalOpen(false);
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isModalOpen]);

    if (countries.length === 0) {
        return null;
    }

    return (
        <>
            <div className="flex min-w-0 flex-1 items-center gap-2">
                <div
                    ref={listRef}
                    className="flex min-w-0 items-center gap-x-1.5 overflow-hidden whitespace-nowrap"
                >
                    {countries.map((country, index) => (
                        <span
                            key={country.code}
                            className="inline-flex shrink-0 items-center gap-1"
                        >
                            {index > 0 && (
                                <span aria-hidden="true" className="mr-0.5 opacity-60">
                                    ·
                                </span>
                            )}
                            <Twemoji emoji={country.flag} />
                            <span>{country.label}</span>
                        </span>
                    ))}
                </div>

                {hasOverflow && (
                    <button
                        type="button"
                        onClick={() => setIsModalOpen(true)}
                        className="relative z-10 shrink-0 cursor-pointer text-xs font-medium text-foreground underline underline-offset-4 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        Ver todos
                    </button>
                )}
            </div>

            {isModalOpen &&
                typeof document !== 'undefined' &&
                createPortal(
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-xs"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Países donde se usa esta frase"
                        onClick={() => setIsModalOpen(false)}
                    >
                        <div
                            className="flex max-h-[80vh] w-full max-w-md flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-lg"
                            onClick={(event) => event.stopPropagation()}
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex flex-col gap-0.5">
                                    <h3 className="font-display text-base font-bold text-foreground">
                                        Países donde se dice
                                    </h3>
                                    <p className="text-xs text-muted-foreground">
                                        &ldquo;{phraseText}&rdquo; ({countries.length}{' '}
                                        {countries.length === 1 ? 'país' : 'países'})
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                                    aria-label="Cerrar"
                                >
                                    <X className="size-4" />
                                </button>
                            </div>

                            <ul className="grid grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                                {countries.map((country) => (
                                    <li
                                        key={country.code}
                                        className="flex items-center gap-2 rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm text-foreground"
                                    >
                                        <Twemoji emoji={country.flag} className="shrink-0" />
                                        <span className="truncate">{country.label}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>,
                    document.body,
                )}
        </>
    );
}
