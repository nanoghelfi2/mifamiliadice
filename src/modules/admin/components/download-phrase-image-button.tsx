'use client';

import { Download } from 'lucide-react';
import { useState } from 'react';

interface DownloadPhraseImageButtonProps {
    phraseId: string;
    slug: string;
}

export function DownloadPhraseImageButton({ phraseId, slug }: DownloadPhraseImageButtonProps) {
    const [isDownloading, setIsDownloading] = useState(false);

    async function handleDownload() {
        setIsDownloading(true);
        try {
            const response = await fetch(`/api/admin/phrases/${phraseId}/image`);
            if (!response.ok) {
                window.alert('No se pudo generar la imagen de la frase.');
                return;
            }

            const blob = await response.blob();
            const objectUrl = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = objectUrl;
            link.download = `mifamiliadice-${slug}.png`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(objectUrl);
        } catch {
            window.alert('Error al descargar la imagen de la frase.');
        } finally {
            setIsDownloading(false);
        }
    }

    return (
        <button
            type="button"
            onClick={handleDownload}
            disabled={isDownloading}
            className="relative z-10 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-secondary/60 px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary disabled:opacity-60"
            aria-label="Descargar imagen de la frase"
            title="Descargar imagen (Admin)"
        >
            <Download className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{isDownloading ? 'Descargando...' : 'Imagen'}</span>
        </button>
    );
}
