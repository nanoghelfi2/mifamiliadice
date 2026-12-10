'use client';

import { Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { deletePhraseAction } from '@/modules/admin/actions/admin.actions';

interface DeletePhraseButtonProps {
    phraseId: string;
    phraseText: string;
    redirectHome?: boolean;
}

export function DeletePhraseButton({
    phraseId,
    phraseText,
    redirectHome = false,
}: DeletePhraseButtonProps) {
    const router = useRouter();
    const [isDeleting, setIsDeleting] = useState(false);

    async function handleDelete() {
        const confirmed = window.confirm(
            `¿Eliminar la frase "${phraseText}"? Esta acción no se puede deshacer.`,
        );
        if (!confirmed) return;

        setIsDeleting(true);
        try {
            const result = await deletePhraseAction({ phraseId });
            if (!result.ok) {
                window.alert(result.error);
                return;
            }

            if (redirectHome) {
                router.push('/');
            } else {
                router.refresh();
            }
        } finally {
            setIsDeleting(false);
        }
    }

    return (
        <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="relative z-10 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-destructive/30 bg-destructive/10 px-2.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/20 disabled:opacity-60"
            aria-label="Eliminar frase"
            title="Eliminar frase (Admin)"
        >
            <Trash2 className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{isDeleting ? 'Eliminando...' : 'Eliminar'}</span>
        </button>
    );
}
