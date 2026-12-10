import { Resend } from 'resend';

export interface SendOtpEmailParams {
    email: string;
    otp: string;
}

const DEFAULT_FROM_EMAIL = 'Mi Familia Dice <onboarding@resend.dev>';

export async function sendOtpEmail({ email, otp }: SendOtpEmailParams): Promise<void> {
    const apiKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.RESEND_FROM_EMAIL || DEFAULT_FROM_EMAIL;

    if (!apiKey) {
        if (process.env.NODE_ENV !== 'production') {
            console.info(`[auth] OTP para ${email}: ${otp}`);
            return;
        }
        throw new Error('RESEND_API_KEY environment variable is not set');
    }

    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
        from: fromEmail,
        to: email,
        subject: `Tu código para ingresar a Mi Familia Dice: ${otp}`,
        text: `Tu código de verificación es: ${otp}\n\nVence en 5 minutos. Si no solicitaste este código, podés ignorar este correo.`,
        html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
                <h1 style="font-size: 20px; margin: 0 0 12px;">Mi Familia Dice</h1>
                <p style="font-size: 14px; color: #525252; margin: 0 0 20px;">
                    Usá este código de 6 dígitos para iniciar sesión:
                </p>
                <div style="font-size: 32px; font-weight: 700; letter-spacing: 0.25em; padding: 16px 20px; background: #f5f5f5; border-radius: 10px; text-align: center; margin: 0 0 20px;">
                    ${otp}
                </div>
                <p style="font-size: 12px; color: #737373; margin: 0;">
                    Este código vence en 5 minutos. Si no lo solicitaste, podés ignorar este correo.
                </p>
            </div>
        `,
    });

    if (error) {
        throw new Error(`Failed to send OTP email: ${error.message}`);
    }
}
