'use client';

import { Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { deleteCommentAction } from '@/modules/admin/actions/admin.actions';

interface DeleteCommentButtonProps {
    commentId: string;
    phraseId: string;
    slug: string;
}

export function DeleteCommentButton({ commentId, phraseId, slug }: DeleteCommentButtonProps) {
    const router = useRouter();
    const [isDeleting, setIsDeleting] = useState(false);

    async function handleDelete() {
        const confirmed = window.confirm('¿Eliminar este comentario? Esta acción no se puede deshacer.');
        if (!confirmed) return;

        setIsDeleting(true);
        try {
            const result = await deleteCommentAction({ commentId, phraseId, slug });
            if (!result.ok) {
                window.alert(result.error);
                return;
            }
            router.refresh();
        } finally {
            setIsDeleting(false);
        }
    }

    return (
        <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-60"
            aria-label="Eliminar comentario"
            title="Eliminar comentario (Admin)"
        >
            <Trash2 className="size-3.5" aria-hidden="true" />
        </button>
    );
}
