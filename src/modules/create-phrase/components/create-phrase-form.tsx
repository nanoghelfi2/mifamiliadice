'use client';

import { AlertCircle, CheckCircle2, Sparkles } from 'lucide-react';

import { Twemoji } from '@/components/twemoji';
import { Button } from '@/components/ui/button';
import { ChipToggleGroup } from '@/components/ui/chip-toggle';
import { Combobox } from '@/components/ui/combobox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { LoginPanel } from '@/modules/auth/components/login-panel';
import { USERNAME_MAX_LENGTH } from '@/modules/auth/domain/username';
import {
    COUNTRY_OPTIONS,
    FAMILY_TAG_OPTIONS,
    PHRASE_EXAMPLE_MAX_LENGTH,
    PHRASE_MEANING_MAX_LENGTH,
    PHRASE_NICKNAME_MAX_LENGTH,
    PHRASE_TEXT_MAX_LENGTH,
    type FamilyTag,
} from '@/modules/create-phrase/application/create-phrase.schema';
import { useCreatePhraseForm } from '@/modules/create-phrase/application/use-create-phrase-form';
import { DuplicatePhraseAlert } from '@/modules/create-phrase/components/duplicate-phrase-alert';
import { getFamilyTagMeta } from '@/modules/phrases/domain/phrase-metadata';

const FAMILY_TAG_CHIP_ITEMS = FAMILY_TAG_OPTIONS.map((tag) => ({
    ...tag,
    icon: <Twemoji emoji={getFamilyTagMeta(tag.value).emoji} />,
}));

interface CreatePhraseFormProps {
    isAuthenticated: boolean;
    initialUsername: string;
}

export function CreatePhraseForm({ isAuthenticated, initialUsername }: CreatePhraseFormProps) {
    const {
        values,
        errors,
        serverError,
        isSubmitting,
        similarPhrases,
        submittedPhrase,
        updateField,
        handleSubmit,
        dismissSuccess,
    } = useCreatePhraseForm({ isAuthenticated, initialUsername });

    return (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
            {serverError && (
                <div
                    role="alert"
                    className="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3.5 text-sm text-destructive"
                >
                    <AlertCircle className="size-4 shrink-0" />
                    <span>{serverError}</span>
                </div>
            )}

            {submittedPhrase && (
                <div
                    role="status"
                    className="flex flex-col gap-2 rounded-lg border border-success/40 bg-success/10 p-4 text-sm"
                >
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 font-semibold text-foreground">
                            <CheckCircle2 className="size-4 shrink-0 text-success" />
                            <span>
                                {submittedPhrase.status === 'pending'
                                    ? '¡Recibimos tu frase!'
                                    : 'Frase publicada correctamente'}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={dismissSuccess}
                            className="cursor-pointer text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
                        >
                            Cerrar
                        </button>
                    </div>
                    {submittedPhrase.status === 'pending' && (
                        <p className="text-xs text-muted-foreground">
                            Quedó en revisión y se publicará pronto.
                        </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                        &ldquo;{submittedPhrase.text}&rdquo; — {submittedPhrase.country}
                        {submittedPhrase.familyTags.length > 0
                            ? ` · ${submittedPhrase.familyTags.join(', ')}`
                            : ''}
                    </p>
                </div>
            )}

            {isAuthenticated ? (
                <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                        <Label htmlFor="phrase-username">Nombre de usuario</Label>
                        <span className="text-xs text-muted-foreground tabular-nums">
                            {values.username.length}/{USERNAME_MAX_LENGTH}
                        </span>
                    </div>
                    <Input
                        id="phrase-username"
                        name="username"
                        value={values.username}
                        onChange={(event) => updateField('username', event.target.value)}
                        maxLength={USERNAME_MAX_LENGTH}
                        placeholder="Tu nombre de usuario"
                        aria-invalid={Boolean(errors.username)}
                        className={cn(errors.username && 'border-destructive')}
                    />
                    <p className="text-xs text-muted-foreground">
                        Si lo editás, se actualizará tu nombre de usuario al publicar.
                    </p>
                    {errors.username && (
                        <p className="text-xs text-destructive">{errors.username}</p>
                    )}
                </div>
            ) : (
                <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                        <Label htmlFor="phrase-nickname">
                            Apodo{' '}
                            <span className="font-normal text-muted-foreground">(opcional)</span>
                        </Label>
                        <span className="text-xs text-muted-foreground tabular-nums">
                            {values.nickname.length}/{PHRASE_NICKNAME_MAX_LENGTH}
                        </span>
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                        <Input
                            id="phrase-nickname"
                            name="nickname"
                            value={values.nickname}
                            onChange={(event) => updateField('nickname', event.target.value)}
                            maxLength={PHRASE_NICKNAME_MAX_LENGTH}
                            placeholder="Si lo dejás vacío se publicará como Anónimo"
                            aria-invalid={Boolean(errors.nickname)}
                            className={cn('sm:flex-1', errors.nickname && 'border-destructive')}
                        />
                        <span className="text-center text-xs text-muted-foreground sm:shrink-0">
                            o
                        </span>
                        <div className="sm:shrink-0">
                            <LoginPanel callbackUrl="/nueva-frase" />
                        </div>
                    </div>
                    {errors.nickname && (
                        <p className="text-xs text-destructive">{errors.nickname}</p>
                    )}
                </div>
            )}

            {/* 1. Frase */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="phrase-text" required>
                        Frase o palabra
                    </Label>
                    <span
                        className={cn(
                            'text-xs tabular-nums',
                            values.text.length > PHRASE_TEXT_MAX_LENGTH
                                ? 'font-medium text-destructive'
                                : 'text-muted-foreground',
                        )}
                    >
                        {values.text.length}/{PHRASE_TEXT_MAX_LENGTH}
                    </span>
                </div>
                <Input
                    id="phrase-text"
                    name="text"
                    value={values.text}
                    onChange={(event) => updateField('text', event.target.value)}
                    maxLength={PHRASE_TEXT_MAX_LENGTH}
                    placeholder="Ej: Calavera no chilla"
                    aria-invalid={Boolean(errors.text)}
                    className={cn(errors.text && 'border-destructive')}
                />
                {errors.text && <p className="text-xs text-destructive">{errors.text}</p>}
                <DuplicatePhraseAlert matches={similarPhrases} />
            </div>

            {/* 2. Significado */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="phrase-meaning">
                        Significado{' '}
                        <span className="font-normal text-muted-foreground">(opcional)</span>
                    </Label>
                    <span
                        className={cn(
                            'text-xs tabular-nums',
                            values.meaning.length > PHRASE_MEANING_MAX_LENGTH
                                ? 'font-medium text-destructive'
                                : 'text-muted-foreground',
                        )}
                    >
                        {values.meaning.length}/{PHRASE_MEANING_MAX_LENGTH}
                    </span>
                </div>
                <Textarea
                    id="phrase-meaning"
                    name="meaning"
                    rows={2}
                    value={values.meaning}
                    onChange={(event) => updateField('meaning', event.target.value)}
                    maxLength={PHRASE_MEANING_MAX_LENGTH}
                    placeholder="Explicá brevemente qué significa en tu familia."
                    aria-invalid={Boolean(errors.meaning)}
                    className={cn(errors.meaning && 'border-destructive')}
                />
                {errors.meaning && <p className="text-xs text-destructive">{errors.meaning}</p>}
            </div>

            {/* 3. Ejemplo de uso */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="phrase-example">
                        Ejemplo de uso{' '}
                        <span className="font-normal text-muted-foreground">(opcional)</span>
                    </Label>
                    <span
                        className={cn(
                            'text-xs tabular-nums',
                            values.example.length > PHRASE_EXAMPLE_MAX_LENGTH
                                ? 'font-medium text-destructive'
                                : 'text-muted-foreground',
                        )}
                    >
                        {values.example.length}/{PHRASE_EXAMPLE_MAX_LENGTH}
                    </span>
                </div>
                <Textarea
                    id="phrase-example"
                    name="example"
                    rows={2}
                    value={values.example}
                    onChange={(event) => updateField('example', event.target.value)}
                    maxLength={PHRASE_EXAMPLE_MAX_LENGTH}
                    placeholder="Ej: Ayer llegué a las 5 y hoy me tuve que levantar igual: calavera no chilla."
                    aria-invalid={Boolean(errors.example)}
                    className={cn(errors.example && 'border-destructive')}
                />
                {errors.example && <p className="text-xs text-destructive">{errors.example}</p>}
            </div>

            {/* 4. País */}
            <div className="flex flex-col gap-2">
                <Label htmlFor="phrase-country" required>
                    País
                </Label>
                <Combobox
                    id="phrase-country"
                    options={COUNTRY_OPTIONS}
                    value={values.country}
                    onValueChange={(nextCountry) => updateField('country', nextCountry)}
                    placeholder="Seleccioná el país donde se dice"
                    searchPlaceholder="Buscar país..."
                    emptyMessage="No encontramos ese país."
                    hasError={Boolean(errors.country)}
                />
                {errors.country && <p className="text-xs text-destructive">{errors.country}</p>}
            </div>

            {/* 5. ¿Quién lo decía? */}
            <div className="flex flex-col gap-2.5">
                <Label>
                    ¿Quién lo decía?{' '}
                    <span className="font-normal text-muted-foreground">(opcional)</span>
                </Label>
                <ChipToggleGroup
                    items={FAMILY_TAG_CHIP_ITEMS}
                    value={values.familyTags}
                    onValueChange={(nextTags) => updateField('familyTags', nextTags as FamilyTag[])}
                    multiple
                />
            </div>

            {/* 6. Contá una anécdota */}
            <div className="flex flex-col gap-2">
                <Label htmlFor="phrase-initial-comment">
                    Contá una anécdota{' '}
                    <span className="font-normal text-muted-foreground">(opcional)</span>
                </Label>
                {isAuthenticated ? (
                    <>
                        <Textarea
                            id="phrase-initial-comment"
                            name="initialComment"
                            rows={3}
                            value={values.initialComment}
                            onChange={(event) => updateField('initialComment', event.target.value)}
                            placeholder="Contá en qué situación la decían o alguna anécdota familiar..."
                        />
                        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Sparkles className="size-3.5 shrink-0 text-highlight" />
                            <span>Tus comentarios en esta frase van a verse resaltados</span>
                        </p>
                    </>
                ) : (
                    <div className="flex flex-col gap-3 rounded-lg border border-orange-500/30 bg-orange-500/5 p-3.5">
                        <p className="text-xs text-muted-foreground text-center">
                            Para escribir una anécdota, debés iniciar sesión.
                        </p>
                        <div className="w-full flex justify-center">
                            <LoginPanel callbackUrl="/nueva-frase" />
                        </div>
                    </div>
                )}
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
                <Button
                    type="submit"
                    size="lg"
                    className="w-full sm:w-auto"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? 'Publicando...' : 'Publicar frase'}
                </Button>
            </div>
        </form>
    );
}
