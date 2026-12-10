'use client';

import { Check, LogOut, Pencil, User, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type FormEvent, useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authClient, useSession } from '@/lib/auth-client';
import { updateUsernameAction } from '@/modules/auth/actions/profile.actions';
import { LoginPanel } from '@/modules/auth/components/login-panel';

function getUserInitial(name?: string | null, email?: string | null): string {
    const source = (name?.trim() || email?.trim() || '').toUpperCase();
    return source.charAt(0) || 'U';
}

export function AuthMenu() {
    const router = useRouter();
    const { data: session, isPending, refetch } = useSession();
    const [open, setOpen] = useState(false);
    const [isSigningOut, setIsSigningOut] = useState(false);
    const [signOutError, setSignOutError] = useState<string | null>(null);
    const [isEditingName, setIsEditingName] = useState(false);
    const [draftName, setDraftName] = useState('');
    const [isSavingName, setIsSavingName] = useState(false);
    const [nameError, setNameError] = useState<string | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;

        const handlePointerDown = (event: MouseEvent) => {
            if (!containerRef.current?.contains(event.target as Node)) {
                setOpen(false);
                setIsEditingName(false);
                setNameError(null);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                if (isEditingName) {
                    setIsEditingName(false);
                    setNameError(null);
                } else {
                    setOpen(false);
                }
            }
        };

        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [open, isEditingName]);

    const handleSignOut = async () => {
        setSignOutError(null);
        setIsSigningOut(true);

        try {
            await authClient.signOut();
            setOpen(false);
            setIsEditingName(false);
            router.refresh();
        } catch {
            setSignOutError('No pudimos cerrar sesión. Intentá nuevamente.');
        } finally {
            setIsSigningOut(false);
        }
    };

    const handleStartEditing = () => {
        setDraftName(session?.user?.name ?? '');
        setNameError(null);
        setIsEditingName(true);
    };

    const handleCancelEditing = () => {
        setIsEditingName(false);
        setNameError(null);
    };

    const handleSaveName = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setNameError(null);
        setIsSavingName(true);

        try {
            const result = await updateUsernameAction(draftName);

            if (!result.ok) {
                setNameError(result.error);
                return;
            }

            setIsEditingName(false);
            await refetch();
            router.refresh();
        } catch {
            setNameError('No pudimos actualizar tu nombre. Intentá nuevamente.');
        } finally {
            setIsSavingName(false);
        }
    };

    const currentUser = session?.user;
    const triggerLabel = currentUser ? 'Cuenta de usuario' : 'Iniciar sesión';

    return (
        <div ref={containerRef} className="relative">
            <Button
                variant="ghost"
                size="icon"
                aria-label={triggerLabel}
                aria-expanded={open}
                aria-haspopup="dialog"
                title={triggerLabel}
                disabled={isPending}
                onClick={() => {
                    setSignOutError(null);
                    setNameError(null);
                    setIsEditingName(false);
                    setOpen((prev) => !prev);
                }}
            >
                {currentUser ? (
                    <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                        {getUserInitial(currentUser.name, currentUser.email)}
                    </span>
                ) : (
                    <User className="size-4" />
                )}
            </Button>

            {open && (
                <div
                    role="dialog"
                    aria-label={triggerLabel}
                    className="absolute right-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-popover p-4 text-popover-foreground shadow-lg"
                >
                    {currentUser ? (
                        <div className="space-y-3">
                            <div className="space-y-1">
                                {isEditingName ? (
                                    <form
                                        onSubmit={handleSaveName}
                                        className="flex items-center gap-1.5"
                                    >
                                        <Input
                                            value={draftName}
                                            onChange={(event) => setDraftName(event.target.value)}
                                            maxLength={30}
                                            autoFocus
                                            aria-label="Nombre de usuario"
                                            disabled={isSavingName}
                                            className="h-8 text-sm"
                                        />
                                        <Button
                                            type="submit"
                                            variant="ghost"
                                            size="icon"
                                            className="size-8 shrink-0"
                                            disabled={isSavingName}
                                            aria-label="Guardar nombre"
                                            title="Guardar"
                                        >
                                            <Check className="size-4 text-success" />
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="size-8 shrink-0"
                                            disabled={isSavingName}
                                            onClick={handleCancelEditing}
                                            aria-label="Cancelar edición"
                                            title="Cancelar"
                                        >
                                            <X className="size-4 text-muted-foreground" />
                                        </Button>
                                    </form>
                                ) : (
                                    <div className="flex items-center gap-1.5">
                                        <p className="truncate text-sm font-semibold text-foreground">
                                            {currentUser.name || 'Usuario'}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={handleStartEditing}
                                            className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                            aria-label="Editar nombre de usuario"
                                            title="Editar nombre"
                                        >
                                            <Pencil className="size-3.5" />
                                        </button>
                                    </div>
                                )}

                                {nameError && (
                                    <p className="text-xs text-destructive" role="alert">
                                        {nameError}
                                    </p>
                                )}

                                <p className="truncate text-xs text-muted-foreground">
                                    {currentUser.email}
                                </p>
                            </div>

                            {signOutError && (
                                <p className="text-xs text-destructive" role="alert">
                                    {signOutError}
                                </p>
                            )}

                            <Button
                                type="button"
                                variant="outline"
                                className="w-full"
                                disabled={isSigningOut}
                                onClick={handleSignOut}
                            >
                                <LogOut className="size-4" />
                                <span>{isSigningOut ? 'Cerrando sesión...' : 'Cerrar sesión'}</span>
                            </Button>
                        </div>
                    ) : (
                        <>
                            <div className="mb-3 space-y-0.5">
                                <h2 className="text-sm font-semibold text-foreground">
                                    Iniciar sesión
                                </h2>
                                <p className="text-xs text-muted-foreground">
                                    Ingresá con tu correo y código OTP o con Google.
                                </p>
                            </div>

                            <LoginPanel onSuccess={() => setOpen(false)} />
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
