import type { SVGProps } from 'react';

// El viewBox pertenece al SVG original y no se permite sobrescribirlo por props.
type LogoProps = Omit<SVGProps<SVGSVGElement>, 'viewBox'>;

// Usa currentColor para que el logo respete el tema (claro / oscuro).
// Las comillas de la burbuja negra son recortes (evenodd), así muestran el fondo.
export const Logo = ({ width = 800, height = 720, className, ...props }: LogoProps) => {
    return (
        <svg
            width={width}
            height={height}
            viewBox="0 0 800 720"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
            aria-hidden="true"
            {...props}
        >
            {/* Burbuja de contorno (izquierda) */}
            <path
                stroke="currentColor"
                strokeWidth={30}
                d="M487 192 A225 225 0 1 0 111 409 L50 520 L170 462 L270 475"
            />
            {/* Comillas de la burbuja de contorno */}
            <path
                fill="currentColor"
                d="M165 322 V225 C165 180 195 155 248 155 V240 C222 240 205 255 205 285 V322 Z M282 322 V225 C282 180 312 155 365 155 V240 C339 240 322 255 322 285 V322 Z"
            />
            {/* Burbuja sólida (derecha) con comillas recortadas */}
            <path
                fill="currentColor"
                fillRule="evenodd"
                d="M533 212 A237 237 0 0 1 701 618 L752 706 L614 674 A237 237 0 1 1 533 212 Z M435 375 H520 V435 C520 505 490 535 435 545 Z M552 375 H637 V435 C637 505 607 535 552 545 Z"
            />
        </svg>
    );
};
