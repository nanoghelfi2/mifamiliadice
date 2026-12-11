import { getSiteUrl } from '@/lib/site-url';
import { listTopPublishedPhraseLinks } from '@/modules/phrases/queries/phrases.queries';

export const revalidate = 86400;

function cleanLine(text: string): string {
    return text.replace(/\s+/g, ' ').trim();
}

export async function GET() {
    const siteUrl = getSiteUrl();
    const phrases = await listTopPublishedPhraseLinks(20);

    const phraseLines =
        phrases.length > 0
            ? phrases.map((phrase) => {
                  const cleanedMeaning = cleanLine(phrase.meaning);
                  const base = `- [${cleanLine(phrase.text)}](${siteUrl}/frase/${phrase.slug})`;
                  return cleanedMeaning ? `${base}: ${cleanedMeaning}` : base;
              })
            : ['- Todavía no hay frases publicadas.'];

    const body = [
        '# Mi Familia Dice',
        '',
        '> Un lugar donde las familias comparten frases y palabras únicas que usan en casa. Cada frase tiene su significado, ejemplos de uso, países donde se dice y votos de otras familias.',
        '',
        'Mi Familia Dice es un archivo colaborativo y en español de dichos, palabras y frases propias de cada familia. Se pueden buscar frases, filtrarlas por país o familiar, votarlas y comentarlas.',
        '',
        '## Secciones principales',
        '',
        `- [Inicio](${siteUrl}/): listado y búsqueda de frases.`,
        `- [Agregar frase](${siteUrl}/nueva-frase): formulario para publicar una frase (requiere cuenta).`,
        `- [Política de privacidad](${siteUrl}/privacidad)`,
        `- [Términos de uso](${siteUrl}/terminos)`,
        '',
        '## Frases más votadas',
        '',
        ...phraseLines,
        '',
    ].join('\n');

    return new Response(body, {
        headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'public, max-age=0, s-maxage=86400',
        },
    });
}
