import type { Metadata } from 'next';

import { getSession } from '@/lib/auth';
import { CreatePhraseScreen } from '@/modules/create-phrase/components/create-phrase-screen';

export const metadata: Metadata = {
    title: 'Suma frases o dichos de familia | Mi Familia Dice',
    description: 'Compartí una frase o palabra única que dicen en tu familia.',
    robots: {
        index: false,
        follow: true,
    },
};

export default async function NewPhrasePage() {
    const session = await getSession();

    return (
        <CreatePhraseScreen
            isAuthenticated={Boolean(session)}
            initialUsername={session?.user?.name ?? ''}
        />
    );
}
