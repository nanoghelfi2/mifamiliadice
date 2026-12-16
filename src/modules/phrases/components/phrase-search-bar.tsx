'use client';

import { Loader2, Search, SlidersHorizontal, X } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';

import { Twemoji } from '@/components/twemoji';
import { Button } from '@/components/ui/button';
import { Combobox } from '@/components/ui/combobox';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import {
    COUNTRY_OPTIONS,
    FAMILY_TAG_OPTIONS,
} from '@/modules/create-phrase/application/create-phrase.schema';
import { getCountryMeta, getFamilyTagMeta } from '@/modules/phrases/domain/phrase-metadata';

const DEFAULT_SORT = 'populares';

const SORT_OPTIONS = [
    { value: 'populares', label: 'Más votadas' },
    { value: 'recientes', label: 'Más recientes' },
    { value: 'comentadas', label: 'Más comentadas' },
] as const;

const QUICK_COUNTRY_FILTERS = [
    { code: 'AR', flag: '🇦🇷' },
    { code: 'MX', flag: '🇲🇽' },
    { code: 'CO', flag: '🇨🇴' },
    { code: 'UY', flag: '🇺🇾' },
    { code: 'ES', flag: '🇪🇸' },
    { code: 'CL', flag: '🇨🇱' },
] as const;

export function PhraseSearchBar() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const currentQuery = searchParams.get('q') ?? '';
    const currentCountry = searchParams.get('pais') ?? '';
    const currentFamilyTag = searchParams.get('familiar') ?? '';
    const currentSort = searchParams.get('orden') ?? DEFAULT_SORT;

    const [isPending, startTransition] = useTransition();
    const [queryInput, setQueryInput] = useState(currentQuery);
    const [showFilters, setShowFilters] = useState(
        Boolean(currentCountry || currentFamilyTag || currentSort !== DEFAULT_SORT),
    );
    const isFirstRender = useRef(true);
    const debounceTimerRef = useRef<number | null>(null);
    const pendingQueriesRef = useRef<Set<string>>(new Set());
    const lastCommittedQueryRef = useRef<string>(currentQuery);
    const searchParamsRef = useRef(searchParams);

    useEffect(() => {
        searchParamsRef.current = searchParams;
    }, [searchParams]);

    useEffect(() => {
        if (pendingQueriesRef.current.has(currentQuery)) {
            if (currentQuery === lastCommittedQueryRef.current) {
                pendingQueriesRef.current.clear();
            } else {
                pendingQueriesRef.current.delete(currentQuery);
            }
            return;
        }

        pendingQueriesRef.current.clear();
        lastCommittedQueryRef.current = currentQuery;
        setQueryInput(currentQuery);
    }, [currentQuery]);

    function updateParams(updates: Record<string, string | null>) {
        const next = new URLSearchParams(searchParamsRef.current.toString());
        next.delete('pagina');

        for (const [key, value] of Object.entries(updates)) {
            if (!value || (key === 'orden' && value === DEFAULT_SORT)) {
                next.delete(key);
            } else {
                next.set(key, value);
            }
        }

        const qs = next.toString();
        startTransition(() => {
            router.replace(qs ? `/?${qs}` : '/', { scroll: false });
        });
    }

    function commitQuery(rawQuery: string) {
        const normalized = rawQuery.trim();
        if (normalized === lastCommittedQueryRef.current && normalized === currentQuery) {
            return;
        }

        pendingQueriesRef.current.add(normalized);
        lastCommittedQueryRef.current = normalized;
        updateParams({ q: normalized || null });
    }

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const normalized = queryInput.trim();
        if (normalized === currentQuery && normalized === lastCommittedQueryRef.current) {
            return;
        }

        debounceTimerRef.current = window.setTimeout(() => {
            debounceTimerRef.current = null;
            commitQuery(queryInput);
        }, 300);

        return () => {
            if (debounceTimerRef.current !== null) {
                window.clearTimeout(debounceTimerRef.current);
                debounceTimerRef.current = null;
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [queryInput]);

    const activeFiltersCount =
        (currentCountry ? 1 : 0) +
        (currentFamilyTag ? 1 : 0) +
        (currentSort !== DEFAULT_SORT ? 1 : 0);

    const hasAnyFilter = Boolean(currentQuery || activeFiltersCount > 0);

    function handleClearAll() {
        if (debounceTimerRef.current !== null) {
            window.clearTimeout(debounceTimerRef.current);
            debounceTimerRef.current = null;
        }
        pendingQueriesRef.current.add('');
        lastCommittedQueryRef.current = '';
        setQueryInput('');
        startTransition(() => {
            router.replace('/', { scroll: false });
        });
    }

    function handleSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
        if (event.key !== 'Enter') {
            return;
        }
        event.preventDefault();
        if (debounceTimerRef.current !== null) {
            window.clearTimeout(debounceTimerRef.current);
            debounceTimerRef.current = null;
        }
        commitQuery(queryInput);
    }

    return (
        <div className="flex w-full max-w-2xl flex-col gap-3 text-left">
            <div className="flex w-full items-center gap-2">
                <Input
                    type="search"
                    value={queryInput}
                    onChange={(event) => setQueryInput(event.target.value)}
                    onKeyDown={handleSearchKeyDown}
                    leftIcon={isPending ? <Loader2 className="animate-spin" /> : <Search />}
                    placeholder="Buscá una frase, palabra o dicho"
                    aria-label="Buscar frase o dicho"
                    className="bg-card shadow-xs focus-visible:bg-white dark:bg-black dark:focus-visible:bg-black py-6!"
                />
                <Button
                    type="button"
                    variant={showFilters || activeFiltersCount > 0 ? 'secondary' : 'outline'}
                    className="h-10 shrink-0 px-4"
                    onClick={() => setShowFilters((prev) => !prev)}
                    aria-expanded={showFilters}
                >
                    <SlidersHorizontal />
                    <span className="max-sm:hidden">Filtros</span>
                    {activeFiltersCount > 0 && (
                        <span className="ml-0.5 inline-flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                            {activeFiltersCount}
                        </span>
                    )}
                </Button>
            </div>

            <div
                aria-label="Filtros rápidos"
                className="flex flex-wrap items-center justify-center gap-2"
            >
                <button
                    type="button"
                    onClick={() =>
                        updateParams({
                            orden: currentSort === 'populares' ? 'recientes' : 'populares',
                        })
                    }
                    aria-pressed={currentSort === 'populares'}
                    className={cn(
                        'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors duration-150',
                        currentSort === 'populares'
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-card text-muted-foreground hover:border-foreground/25 hover:text-foreground',
                    )}
                >
                    <Twemoji emoji="🔥" />
                    <span>Populares</span>
                </button>

                <button
                    type="button"
                    onClick={() =>
                        updateParams({
                            familiar: currentFamilyTag === 'abuela' ? null : 'abuela',
                        })
                    }
                    aria-pressed={currentFamilyTag === 'abuela'}
                    className={cn(
                        'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors duration-150',
                        currentFamilyTag === 'abuela'
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-card text-muted-foreground hover:border-foreground/25 hover:text-foreground',
                    )}
                >
                    <Twemoji emoji="👵" />
                    <span>De abuela</span>
                </button>

                {QUICK_COUNTRY_FILTERS.map((country) => {
                    const isActive = currentCountry === country.code;
                    return (
                        <button
                            key={country.code}
                            type="button"
                            onClick={() =>
                                updateParams({
                                    pais: isActive ? null : country.code,
                                })
                            }
                            aria-pressed={isActive}
                            className={cn(
                                'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors duration-150',
                                isActive
                                    ? 'border-primary bg-primary text-primary-foreground'
                                    : 'border-border bg-card text-muted-foreground hover:border-foreground/25 hover:text-foreground',
                            )}
                        >
                            <Twemoji emoji={country.flag} />
                            <span>{country.code}</span>
                        </button>
                    );
                })}
            </div>

            {isPending && (
                <div
                    role="status"
                    aria-live="polite"
                    className="flex items-center justify-center gap-2 text-xs text-muted-foreground"
                >
                    <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                    <span>Actualizando frases...</span>
                </div>
            )}

            {activeFiltersCount > 0 && (
                <div
                    aria-label="Filtros activos"
                    className="flex flex-wrap items-center justify-center gap-2"
                >
                    {currentCountry &&
                        (() => {
                            const meta = getCountryMeta(currentCountry);
                            return (
                                <button
                                    type="button"
                                    onClick={() => updateParams({ pais: null })}
                                    className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-highlight/40 bg-highlight/10 px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-highlight/20"
                                    aria-label={`Quitar filtro de país ${meta.label}`}
                                >
                                    <Twemoji emoji={meta.flag} />
                                    <span>{meta.label}</span>
                                    <X className="size-3 opacity-70" aria-hidden="true" />
                                </button>
                            );
                        })()}

                    {currentFamilyTag &&
                        (() => {
                            const meta = getFamilyTagMeta(currentFamilyTag);
                            return (
                                <button
                                    type="button"
                                    onClick={() => updateParams({ familiar: null })}
                                    className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-highlight/40 bg-highlight/10 px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-highlight/20"
                                    aria-label={`Quitar filtro ${meta.label}`}
                                >
                                    <Twemoji emoji={meta.emoji} />
                                    <span>{meta.label}</span>
                                    <X className="size-3 opacity-70" aria-hidden="true" />
                                </button>
                            );
                        })()}

                    {currentSort !== DEFAULT_SORT && (
                        <button
                            type="button"
                            onClick={() => updateParams({ orden: DEFAULT_SORT })}
                            className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-highlight/40 bg-highlight/10 px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-highlight/20"
                            aria-label="Quitar filtro de orden"
                        >
                            <span>
                                {SORT_OPTIONS.find((option) => option.value === currentSort)
                                    ?.label ?? currentSort}
                            </span>
                            <X className="size-3 opacity-70" aria-hidden="true" />
                        </button>
                    )}
                </div>
            )}

            {showFilters && (
                <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="flex flex-col gap-1.5">
                            <span className="text-xs font-medium text-muted-foreground">País</span>
                            <Combobox
                                options={COUNTRY_OPTIONS}
                                value={currentCountry}
                                onValueChange={(nextCountry) =>
                                    updateParams({
                                        pais: nextCountry === currentCountry ? null : nextCountry,
                                    })
                                }
                                placeholder="Todos los países"
                                searchPlaceholder="Buscar país..."
                                emptyMessage="No encontramos ese país."
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <span className="text-xs font-medium text-muted-foreground">
                                Ordenar por
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                                {SORT_OPTIONS.map((option) => {
                                    const isActive = currentSort === option.value;
                                    return (
                                        <button
                                            key={option.value}
                                            type="button"
                                            onClick={() => updateParams({ orden: option.value })}
                                            className={cn(
                                                'h-9 cursor-pointer rounded-lg border px-3 text-xs font-medium transition-colors',
                                                isActive
                                                    ? 'border-primary bg-primary text-primary-foreground'
                                                    : 'border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground',
                                            )}
                                        >
                                            {option.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <span className="text-xs font-medium text-muted-foreground">
                            Quién lo dice
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                            {FAMILY_TAG_OPTIONS.map((tag) => {
                                const isActive = currentFamilyTag === tag.value;
                                const meta = getFamilyTagMeta(tag.value);
                                return (
                                    <button
                                        key={tag.value}
                                        type="button"
                                        onClick={() =>
                                            updateParams({
                                                familiar: isActive ? null : tag.value,
                                            })
                                        }
                                        className={cn(
                                            'inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors',
                                            isActive
                                                ? 'border-primary bg-primary text-primary-foreground'
                                                : 'border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground',
                                        )}
                                    >
                                        <Twemoji emoji={meta.emoji} />
                                        <span>{tag.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {hasAnyFilter && (
                        <div className="flex justify-end border-t border-border pt-3">
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={handleClearAll}
                                className="text-xs text-muted-foreground"
                            >
                                <X className="size-3.5" />
                                <span>Limpiar filtros</span>
                            </Button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
