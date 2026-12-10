export interface CountryMeta {
    code: string;
    label: string;
    flag: string;
}

const COUNTRY_META_MAP: Record<string, { label: string; flag: string }> = {
    AR: { label: 'Argentina', flag: '🇦🇷' },
    UY: { label: 'Uruguay', flag: '🇺🇾' },
    MX: { label: 'México', flag: '🇲🇽' },
    CO: { label: 'Colombia', flag: '🇨🇴' },
    ES: { label: 'España', flag: '🇪🇸' },
    CL: { label: 'Chile', flag: '🇨🇱' },
    PE: { label: 'Perú', flag: '🇵🇪' },
    VE: { label: 'Venezuela', flag: '🇻🇪' },
    EC: { label: 'Ecuador', flag: '🇪🇨' },
    BO: { label: 'Bolivia', flag: '🇧🇴' },
    PY: { label: 'Paraguay', flag: '🇵🇾' },
    CR: { label: 'Costa Rica', flag: '🇨🇷' },
    PA: { label: 'Panamá', flag: '🇵🇦' },
    GT: { label: 'Guatemala', flag: '🇬🇹' },
    HN: { label: 'Honduras', flag: '🇭🇳' },
    SV: { label: 'El Salvador', flag: '🇸🇻' },
    NI: { label: 'Nicaragua', flag: '🇳🇮' },
    DO: { label: 'República Dominicana', flag: '🇩🇴' },
    CU: { label: 'Cuba', flag: '🇨🇺' },
    PR: { label: 'Puerto Rico', flag: '🇵🇷' },
    US: { label: 'Estados Unidos', flag: '🇺🇸' },
    BR: { label: 'Brasil', flag: '🇧🇷' },
    IT: { label: 'Italia', flag: '🇮🇹' },
    FR: { label: 'Francia', flag: '🇫🇷' },
    DE: { label: 'Alemania', flag: '🇩🇪' },
    GB: { label: 'Reino Unido', flag: '🇬🇧' },
    OTHER: { label: 'Otro país', flag: '🌎' },
};

export interface FamilyTagMeta {
    value: string;
    label: string;
    emoji: string;
}

const FAMILY_TAG_META: Record<string, { label: string; emoji: string }> = {
    abuelo: { label: 'Abuelo', emoji: '👴' },
    abuela: { label: 'Abuela', emoji: '👵' },
    mama: { label: 'Mamá', emoji: '👩' },
    papa: { label: 'Papá', emoji: '👨' },
    hermano: { label: 'Hermano', emoji: '👦' },
    hermana: { label: 'Hermana', emoji: '👧' },
    tio: { label: 'Tío', emoji: '🧔' },
    tia: { label: 'Tía', emoji: '👱' },
    toda_la_familia: { label: 'Toda la familia', emoji: '👪' },
};

export function getCountryMeta(code: string): CountryMeta {
    const normalized = code.toUpperCase();
    const match = COUNTRY_META_MAP[normalized];
    if (match) {
        return { code: normalized, ...match };
    }
    return { code: normalized, label: code, flag: '🌎' };
}

export function getFamilyTagMeta(tag: string): FamilyTagMeta {
    const match = FAMILY_TAG_META[tag];
    if (match) {
        return { value: tag, ...match };
    }
    return { value: tag, label: tag, emoji: '💬' };
}

export function getFamilyTagLabel(tag: string): string {
    return FAMILY_TAG_META[tag]?.label ?? tag;
}
