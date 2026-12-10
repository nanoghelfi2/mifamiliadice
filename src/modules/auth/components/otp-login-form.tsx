'use client';

import { ArrowLeft, KeyRound, Mail } from 'lucide-react';
import { type FormEvent, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type LoginStep = 'email' | 'otp';

export interface OtpLoginFormProps {
    onRequestOtp?: (email: string) => Promise<void> | void;
    onVerifyOtp?: (email: string, otp: string) => Promise<void> | void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function OtpLoginForm({ onRequestOtp, onVerifyOtp }: OtpLoginFormProps) {
    const [step, setStep] = useState<LoginStep>('email');
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleRequestOtp = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const normalizedEmail = email.trim();

        if (!EMAIL_PATTERN.test(normalizedEmail)) {
            setError('Ingresá un correo electrónico válido.');
            return;
        }

        setError(null);
        setStatusMessage(null);
        setIsSubmitting(true);

        try {
            await onRequestOtp?.(normalizedEmail);
            setEmail(normalizedEmail);
            setStep('otp');
            setStatusMessage('Te enviamos un código de 6 dígitos a tu correo.');
        } catch {
            setError('No pudimos enviar el código. Intentá nuevamente.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleVerifyOtp = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const normalizedOtp = otp.trim();

        if (normalizedOtp.length !== 6) {
            setError('El código debe tener 6 dígitos.');
            return;
        }

        setError(null);
        setIsSubmitting(true);

        try {
            await onVerifyOtp?.(email, normalizedOtp);
        } catch {
            setError('El código es inválido o venció. Probá de nuevo.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResendOtp = async () => {
        setError(null);
        setIsSubmitting(true);

        try {
            await onRequestOtp?.(email);
            setStatusMessage('Enviamos un nuevo código a tu correo.');
        } catch {
            setError('No pudimos reenviar el código. Intentá nuevamente.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleBackToEmail = () => {
        setStep('email');
        setOtp('');
        setError(null);
        setStatusMessage(null);
    };

    if (step === 'otp') {
        return (
            <form onSubmit={handleVerifyOtp} className="space-y-3" noValidate>
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span className="truncate font-medium text-foreground">{email}</span>
                    <button
                        type="button"
                        onClick={handleBackToEmail}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-muted-foreground transition-colors hover:text-foreground"
                    >
                        <ArrowLeft className="size-3.5" />
                        Cambiar
                    </button>
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="auth-otp">Código OTP</Label>
                    <Input
                        id="auth-otp"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        value={otp}
                        onChange={(event) => {
                            const digitsOnly = event.target.value.replace(/\D/g, '').slice(0, 6);
                            setOtp(digitsOnly);
                            if (error) setError(null);
                        }}
                        placeholder="000000"
                        leftIcon={<KeyRound />}
                        className="tracking-[0.25em]"
                        autoFocus
                    />
                </div>

                {statusMessage && !error && (
                    <p className="text-xs text-muted-foreground">{statusMessage}</p>
                )}

                {error && (
                    <p className="text-xs text-destructive" role="alert">
                        {error}
                    </p>
                )}

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? 'Verificando...' : 'Verificar código'}
                </Button>

                <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={isSubmitting}
                    className="w-full cursor-pointer text-center text-xs text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
                >
                    ¿No te llegó? Reenviar código
                </button>
            </form>
        );
    }

    return (
        <form onSubmit={handleRequestOtp} className="space-y-3" noValidate>
            <div className="space-y-1.5">
                <Label htmlFor="auth-email">Correo electrónico</Label>
                <Input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                        setEmail(event.target.value);
                        if (error) setError(null);
                    }}
                    placeholder="tu@correo.com"
                    leftIcon={<Mail />}
                    autoFocus
                />
            </div>

            {error && (
                <p className="text-xs text-destructive" role="alert">
                    {error}
                </p>
            )}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'Enviando código...' : 'Enviar código'}
            </Button>
        </form>
    );
}
