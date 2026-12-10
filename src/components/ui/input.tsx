import type { InputHTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    leftIcon?: ReactNode;
}

export function Input({ className, type = 'text', leftIcon, ...props }: InputProps) {
    if (leftIcon) {
        return (
            <div className="relative flex w-full items-center">
                <span className="pointer-events-none absolute left-3 flex items-center text-muted-foreground [&_svg]:size-4">
                    {leftIcon}
                </span>
                <input
                    type={type}
                    className={cn(
                        'flex h-10 w-full rounded-lg border border-input bg-card py-2 pr-3 pl-9 text-sm text-foreground transition-colors duration-150 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
                        className,
                    )}
                    {...props}
                />
            </div>
        );
    }

    return (
        <input
            type={type}
            className={cn(
                'flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground transition-colors duration-150 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
                className,
            )}
            {...props}
        />
    );
}
