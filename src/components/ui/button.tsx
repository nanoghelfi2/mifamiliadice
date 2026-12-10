import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
    'inline-flex items-center justify-center gap-1.5 whitespace-nowrap font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer',
    {
        variants: {
            variant: {
                default: 'bg-primary text-primary-foreground hover:bg-primary/90',
                secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
                outline:
                    'border border-border bg-card text-foreground hover:bg-accent hover:text-accent-foreground',
                ghost: 'text-foreground hover:bg-accent hover:text-accent-foreground',
                success:
                    'border border-success/30 bg-success/10 text-success hover:bg-success/20',
                destructive:
                    'border border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20',
                highlight:
                    'border border-highlight/30 bg-highlight/10 text-highlight hover:bg-highlight/20',
                link: 'text-foreground underline-offset-4 hover:underline',
            },
            size: {
                default: 'h-9 rounded-lg px-4 py-2 text-sm',
                sm: 'h-8 rounded-lg px-3 text-[13px]',
                lg: 'h-10 rounded-lg px-6 text-sm',
                pill: 'h-8 rounded-full px-3 text-[13px]',
                icon: 'h-9 w-9 rounded-lg',
            },
        },
        defaultVariants: {
            variant: 'default',
            size: 'default',
        },
    },
);

export interface ButtonProps
    extends ButtonHTMLAttributes<HTMLButtonElement>,
        VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, type = 'button', ...props }: ButtonProps) {
    return (
        <button
            type={type}
            className={cn(buttonVariants({ variant, size }), className)}
            {...props}
        />
    );
}

export { buttonVariants };
