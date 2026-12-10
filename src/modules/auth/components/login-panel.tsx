'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Google } from '@/icons/Google';
import { authClient } from '@/lib/auth-client';
import { OtpLoginForm } from '@/modules/auth/components/otp-login-form';

export interface LoginPanelProps {
    callbackUrl?: string;
    onSuccess?: () => void;
}

export function LoginPanel({ callbackUrl = '/', onSuccess }: LoginPanelProps) {
    const router = useRouter();
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [authError, setAuthError] = useState<string | null>(null);

    const handleRequestOtp = async (email: string) => {
        setAuthError(null);
        const { error } = await authClient.emailOtp.sendVerificationOtp({
            email,
            type: 'sign-in',
        });

        if (error) {
            throw new Error(error.message || 'No pudimos enviar el código.');
        }
    };

    const handleVerifyOtp = async (email: string, otp: string) => {
        setAuthError(null);
        const { error } = await authClient.signIn.emailOtp({
            email,
            otp,
        });

        if (error) {
            throw new Error(error.message || 'Código inválido o vencido.');
        }

        onSuccess?.();
        router.refresh();
    };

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
            <OtpLoginForm onRequestOtp={handleRequestOtp} onVerifyOtp={handleVerifyOtp} />

            <div className="my-3.5 flex items-center gap-2.5">
                <span className="h-px flex-1 bg-border" />
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    o
                </span>
                <span className="h-px flex-1 bg-border" />
            </div>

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
