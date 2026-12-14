import { Twemoji } from '@/components/twemoji';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { DeletePhraseButton } from '@/modules/admin/components/delete-phrase-button';
import { DownloadPhraseImageButton } from '@/modules/admin/components/download-phrase-image-button';
import { AddCountryButton } from '@/modules/phrases/components/add-country-button';
import { PhraseCardActions } from '@/modules/phrases/components/phrase-card-actions';
import { PhraseCountriesList } from '@/modules/phrases/components/phrase-countries-list';
import { formatRelativeDate } from '@/modules/phrases/domain/phrase-formatters';
import { getCountryMeta, getFamilyTagMeta } from '@/modules/phrases/domain/phrase-metadata';
import type { PhraseDetail } from '@/modules/phrases/queries/phrases.queries';

interface PhraseDetailCardProps {
    phrase: PhraseDetail;
    isAuthenticated: boolean;
    isAdmin?: boolean;
}

export function PhraseDetailCard({
    phrase,
    isAuthenticated,
    isAdmin = false,
}: PhraseDetailCardProps) {
    const countries = phrase.countries.map(getCountryMeta);
    const relativeDate = formatRelativeDate(phrase.createdAt);

    return (
        <Card className="flex flex-col gap-4 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                <PhraseCountriesList countries={countries} phraseText={phrase.text} />

                <div className="flex min-w-0 shrink-0 items-center gap-1.5 whitespace-nowrap">
                    <span className="max-w-[140px] truncate font-medium text-foreground/75 sm:max-w-[200px]">
                        {phrase.authorName ?? 'Anónimo'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={phrase.createdAt.toISOString()}>{relativeDate}</time>
                </div>
            </div>

            <div className="flex flex-col gap-2">
                <h1 className="font-display text-2xl leading-snug font-bold tracking-tight text-foreground sm:text-3xl">
                    &ldquo;{phrase.text}&rdquo;
                </h1>

                {phrase.meaning && (
                    <div className="flex flex-col gap-0.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                        <span className="font-medium text-foreground/80">Significado</span>
                        <p className="whitespace-pre-line">{phrase.meaning}</p>
                    </div>
                )}

                {phrase.example && (
                    <div className="flex flex-col gap-0.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                        <span className="font-medium text-foreground/80">Ejemplo de uso</span>
                        <p className="whitespace-pre-line italic">{phrase.example}</p>
                    </div>
                )}

                {phrase.familyTags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-muted-foreground">
                        <span>Lo dice:</span>
                        {phrase.familyTags.map((tag) => {
                            const meta = getFamilyTagMeta(tag);
                            return (
                                <Badge key={tag} variant="outline" className="font-normal">
                                    <Twemoji emoji={meta.emoji} />
                                    <span>{meta.label}</span>
                                </Badge>
                            );
                        })}
                    </div>
                )}
            </div>

            <AddCountryButton
                phraseId={phrase.id}
                slug={phrase.slug}
                existingCountries={phrase.countries}
                isAuthenticated={isAuthenticated}
                userContributedCountry={phrase.userContributedCountry}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <PhraseCardActions
                    phraseId={phrase.id}
                    slug={phrase.slug}
                    text={phrase.text}
                    saidAtHomeCount={phrase.saidAtHomeCount}
                    neverHeardCount={phrase.neverHeardCount}
                    commentsCount={phrase.commentsCount}
                    initialUserVote={phrase.userVote}
                    showCommentsLink={false}
                />
                {isAdmin && (
                    <div className="flex items-center gap-1.5">
                        <DownloadPhraseImageButton phraseId={phrase.id} slug={phrase.slug} />
                        <DownloadPhraseImageButton
                            phraseId={phrase.id}
                            slug={phrase.slug}
                            format="story"
                        />
                        <DeletePhraseButton
                            phraseId={phrase.id}
                            phraseText={phrase.text}
                            redirectHome
                        />
                    </div>
                )}
            </div>
        </Card>
    );
}
