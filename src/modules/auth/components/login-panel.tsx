'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Google } from '@/icons/Google';
import { authClient } from '@/lib/auth-client';

export interface LoginPanelProps {
    callbackUrl?: string;
    onSuccess?: () => void;
}

export function LoginPanel({ callbackUrl = '/' }: LoginPanelProps) {
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [authError, setAuthError] = useState<string | null>(null);

    const handleGoogleSignIn = async () => {
        setAuthError(null);
        setIsGoogleLoading(true);

        try {
            const { error } = await authClient.signIn.social({
                provider: 'google',
                callbackURL: callbackUrl,
            });

            if (error) {
                setAuthError('No pudimos iniciar sesión con Google. Intentá nuevamente.');
                setIsGoogleLoading(false);
            }
        } catch {
            setAuthError('No pudimos iniciar sesión con Google. Intentá nuevamente.');
            setIsGoogleLoading(false);
        }
    };

    return (
        <div>
            {authError && (
                <p className="mb-2.5 text-xs text-destructive" role="alert">
                    {authError}
                </p>
            )}

            <Button
                type="button"
                variant="outline"
                className="w-full"
                disabled={isGoogleLoading}
                onClick={handleGoogleSignIn}
            >
                <Google className="size-4" />
                <span>
                    {isGoogleLoading ? 'Conectando con Google...' : 'Iniciar sesión con Google'}
                </span>
            </Button>
        </div>
    );
}
