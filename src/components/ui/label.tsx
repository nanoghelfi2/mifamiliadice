import type { LabelHTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
    required?: boolean;
}

export function Label({ className, children, required, ...props }: LabelProps) {
    return (
        <label
            className={cn(
                'text-sm leading-none font-medium text-foreground peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                className,
            )}
            {...props}
        >
            {children}
            {required && (
                <span className="ml-0.5 text-destructive" aria-hidden="true">
                    *
                </span>
            )}
        </label>
    );
}
