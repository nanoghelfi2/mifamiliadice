import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { nextCookies } from 'better-auth/next-js';
import { emailOTP } from 'better-auth/plugins';
import { headers } from 'next/headers';

import { db } from '@/db';
import { account, session, user, verification } from '@/db/schema';
import { sendOtpEmail } from '@/lib/email';

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: 'pg',
        schema: {
            user,
            session,
            account,
            verification,
        },
    }),
    user: {
        additionalFields: {
            role: {
                type: 'string',
                defaultValue: 'user',
                input: false,
            },
        },
    },
    socialProviders:
        googleClientId && googleClientSecret
            ? {
                  google: {
                      clientId: googleClientId,
                      clientSecret: googleClientSecret,
                  },
              }
            : undefined,
    plugins: [
        emailOTP({
            otpLength: 6,
            expiresIn: 300,
            async sendVerificationOTP({ email, otp }) {
                await sendOtpEmail({ email, otp });
            },
        }),
        nextCookies(),
    ],
});

export async function getSession() {
    return auth.api.getSession({
        headers: await headers(),
    });
}
