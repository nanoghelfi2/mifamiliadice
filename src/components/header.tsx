import { Plus, Shield } from 'lucide-react';
import Link from 'next/link';

import { ThemeToggle } from '@/components/theme-toggle';
import { buttonVariants } from '@/components/ui/button';
import { Logo } from '@/icons/Logo';
import { isCurrentUserAdmin } from '@/lib/admin';
import { cn } from '@/lib/utils';
import { AuthMenu } from '@/modules/auth/components/auth-menu';

export async function Header() {
    const isAdmin = await isCurrentUserAdmin();

    return (
        <header className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur-sm pb-2">
            <p className="text-xs text-muted-foreground text-center hidden max-sm:block pt-1">
                ¿Qué se dice solo en tu casa?
            </p>
            <div className="mx-auto flex max-w-4xl items-center justify-between px-4 pt-1">
                <Link
                    href="/"
                    className="flex items-center gap-2.5 text-foreground transition-opacity duration-150 hover:opacity-80"
                >
                    <Logo width={32} height={29} className="shrink-0" />
                    <span className="font-display text-lg font-bold tracking-tight max-sm:hidden">
                        mi familia dice.
                    </span>
                </Link>

                <nav className="flex items-center gap-1.5" aria-label="Acciones principales">
                    <div className="flex items-center gap-2">
                        <p className="text-xs text-muted-foreground text-end max-sm:hidden">
                            ¿Qué se dice solo en tu casa?
                        </p>
                        <Link
                            href="/nueva-frase"
                            className={cn(
                                buttonVariants({ variant: 'default', size: 'sm' }),
                                'border-0 bg-linear-to-r from-highlight to-orange-500 text-highlight-foreground shadow-md shadow-orange-500/25 hover:opacity-90 py-[17px]! w-fit',
                            )}
                        >
                            <Plus className="size-4" />
                            <span>Sumá una frase</span>
                        </Link>
                    </div>
                    {isAdmin && (
                        <Link
                            href="/admin"
                            aria-label="Panel de administración"
                            title="Panel de administración"
                            className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }))}
                        >
                            <Shield className="size-4" />
                        </Link>
                    )}
                    <ThemeToggle />
                    <AuthMenu />
                </nav>
            </div>
        </header>
    );
}
