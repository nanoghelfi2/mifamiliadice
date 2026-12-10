'use client';

import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface ChipToggleItem {
    value: string;
    label: string;
    icon?: ReactNode;
}

export interface ChipToggleGroupProps {
    items: ChipToggleItem[];
    value: string[];
    onValueChange: (nextValue: string[]) => void;
    multiple?: boolean;
    className?: string;
}

export function ChipToggleGroup({
    items,
    value,
    onValueChange,
    multiple = true,
    className,
}: ChipToggleGroupProps) {
    const handleToggle = (itemValue: string) => {
        const isSelected = value.includes(itemValue);

        if (multiple) {
            onValueChange(
                isSelected ? value.filter((v) => v !== itemValue) : [...value, itemValue],
            );
            return;
        }

        onValueChange(isSelected ? [] : [itemValue]);
    };

    return (
        <div role="group" className={cn('flex flex-wrap items-center gap-2', className)}>
            {items.map((item) => {
                const isSelected = value.includes(item.value);

                return (
                    <button
                        key={item.value}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleToggle(item.value)}
                        className={cn(
                            'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                            isSelected
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-border bg-card text-foreground hover:bg-accent',
                        )}
                    >
                        {item.icon}
                        <span>{item.label}</span>
                    </button>
                );
            })}
        </div>
    );
}
