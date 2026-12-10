'use client';

import { Check, ChevronsUpDown, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

export interface ComboboxOption {
    value: string;
    label: string;
    keywords?: string;
}

export interface ComboboxProps {
    id?: string;
    options: ComboboxOption[];
    value: string;
    onValueChange: (nextValue: string) => void;
    placeholder?: string;
    searchPlaceholder?: string;
    emptyMessage?: string;
    className?: string;
    hasError?: boolean;
}

export function Combobox({
    id,
    options,
    value,
    onValueChange,
    placeholder = 'Seleccionar...',
    searchPlaceholder = 'Buscar...',
    emptyMessage = 'Sin resultados.',
    className,
    hasError = false,
}: ComboboxProps) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    const selectedOption = useMemo(
        () => options.find((option) => option.value === value),
        [options, value],
    );

    const filteredOptions = useMemo(() => {
        const query = search.trim().toLowerCase();
        if (!query) return options;

        return options.filter((option) => {
            const haystack = `${option.label} ${option.value} ${option.keywords ?? ''}`.toLowerCase();
            return haystack.includes(query);
        });
    }, [options, search]);

    useEffect(() => {
        if (!open) return;

        searchInputRef.current?.focus();

        const handlePointerDown = (event: MouseEvent) => {
            if (!containerRef.current?.contains(event.target as Node)) {
                setOpen(false);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [open]);

    const handleSelect = (optionValue: string) => {
        onValueChange(optionValue);
        setOpen(false);
        setSearch('');
    };

    return (
        <div ref={containerRef} className={cn('relative w-full', className)}>
            <button
                id={id}
                type="button"
                role="combobox"
                aria-expanded={open}
                aria-haspopup="listbox"
                onClick={() => setOpen((prev) => !prev)}
                className={cn(
                    'flex h-10 w-full cursor-pointer items-center justify-between rounded-lg border bg-card px-3 py-2 text-left text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    hasError ? 'border-destructive' : 'border-input',
                    selectedOption ? 'text-foreground' : 'text-muted-foreground',
                )}
            >
                <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
                <ChevronsUpDown className="ml-2 size-4 shrink-0 text-muted-foreground" />
            </button>

            {open && (
                <div className="absolute z-50 mt-1.5 w-full overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-md">
                    <div className="flex items-center border-b border-border px-3">
                        <Search className="mr-2 size-4 shrink-0 text-muted-foreground" />
                        <input
                            ref={searchInputRef}
                            type="text"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={searchPlaceholder}
                            className="h-9 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                        />
                    </div>

                    <ul role="listbox" className="max-h-60 overflow-y-auto p-1">
                        {filteredOptions.length === 0 ? (
                            <li className="px-3 py-6 text-center text-sm text-muted-foreground">
                                {emptyMessage}
                            </li>
                        ) : (
                            filteredOptions.map((option) => {
                                const isSelected = option.value === value;

                                return (
                                    <li key={option.value} role="option" aria-selected={isSelected}>
                                        <button
                                            type="button"
                                            onClick={() => handleSelect(option.value)}
                                            className={cn(
                                                'flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-left text-sm transition-colors duration-150 hover:bg-accent hover:text-accent-foreground',
                                                isSelected && 'bg-accent/60 font-medium',
                                            )}
                                        >
                                            <span className="truncate">{option.label}</span>
                                            {isSelected && <Check className="size-4 shrink-0 text-primary" />}
                                        </button>
                                    </li>
                                );
                            })
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
}
