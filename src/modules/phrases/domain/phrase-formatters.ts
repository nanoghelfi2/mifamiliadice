export function formatRelativeDate(date: Date, now: Date = new Date()): string {
    const diffMs = Math.max(0, now.getTime() - date.getTime());
    const diffMinutes = Math.floor(diffMs / 60_000);
    const diffHours = Math.floor(diffMs / 3_600_000);
    const diffDays = Math.floor(diffMs / 86_400_000);

    if (diffMinutes < 1) {
        return 'Recién';
    }
    if (diffMinutes < 60) {
        return diffMinutes === 1 ? 'Hace 1 min' : `Hace ${diffMinutes} min`;
    }
    if (diffHours < 24) {
        return diffHours === 1 ? 'Hace 1 hora' : `Hace ${diffHours} horas`;
    }
    if (diffDays === 1) {
        return 'Hace 1 día';
    }
    if (diffDays < 7) {
        return `Hace ${diffDays} días`;
    }

    const diffWeeks = Math.floor(diffDays / 7);
    if (diffDays < 30) {
        return diffWeeks === 1 ? 'Hace 1 semana' : `Hace ${diffWeeks} semanas`;
    }

    const diffMonths = Math.floor(diffDays / 30);
    if (diffDays < 365) {
        return diffMonths === 1 ? 'Hace 1 mes' : `Hace ${diffMonths} meses`;
    }

    const diffYears = Math.floor(diffDays / 365);
    return diffYears === 1 ? 'Hace 1 año' : `Hace ${diffYears} años`;
}

export function formatCompactCount(count: number): string {
    if (count < 1000) {
        return String(count);
    }
    if (count < 1_000_000) {
        const value = count / 1000;
        const formatted = value >= 100 ? Math.round(value).toString() : value.toFixed(1).replace(/\.0$/, '');
        return `${formatted}k`;
    }
    const value = count / 1_000_000;
    const formatted = value.toFixed(1).replace(/\.0$/, '');
    return `${formatted}M`;
}
