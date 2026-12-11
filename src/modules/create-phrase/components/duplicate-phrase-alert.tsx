import { AlertCircle } from 'lucide-react';
import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import type { SimilarPhraseMatch } from '@/modules/create-phrase/application/create-phrase.schema';

export interface DuplicatePhraseAlertProps {
    matches: SimilarPhraseMatch[];
}

export function DuplicatePhraseAlert({ matches }: DuplicatePhraseAlertProps) {
    if (matches.length === 0) return null;

    return (
        <div
            role="status"
            className="flex flex-col gap-2.5 rounded-lg border border-highlight/40 bg-highlight/10 p-3 text-sm"
        >
            <div className="flex items-start gap-2 text-foreground">
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-highlight" />
                <p className="font-medium">
                    Esta frase ya existe, ¿querés sumar tu voto o comentario ahí?
                </p>
            </div>

            <ul className="flex flex-col gap-2 pl-6">
                {matches.map((match) => (
                    <li
                        key={match.id}
                        className="flex flex-col gap-1 rounded-md border border-border/70 bg-card/80 p-2.5"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-sm font-bold text-foreground">
                                &ldquo;{match.text}&rdquo;
                            </span>
                            <Badge variant="outline">{match.country}</Badge>
                        </div>
                        {match.meaning && (
                            <p className="text-xs text-muted-foreground">{match.meaning}</p>
                        )}
                        <Link
                            href={`/frase/${match.slug}`}
                            className="w-fit text-xs font-medium text-foreground underline underline-offset-4 hover:opacity-80"
                        >
                            Ver frase existente
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
