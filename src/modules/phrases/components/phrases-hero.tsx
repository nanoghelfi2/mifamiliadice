import { PhraseSearchBar } from '@/modules/phrases/components/phrase-search-bar';

export function PhrasesHero() {
    return (
        <section className="flex flex-col items-center gap-1 pb-4 text-center">
            <div className="flex flex-col items-center gap-2">
                <p className="text-sm text-muted-foreground pb-1">
                    Descubrí frases, palabras y dichos de familia y qué significan.
                </p>
                <h1 className="font-display text-4xl leading-tight font-bold tracking-[-0.02em] text-foreground sm:text-5xl">
                    Mi familia dice...
                </h1>
            </div>

            <PhraseSearchBar />
        </section>
    );
}
