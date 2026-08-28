<?php

namespace App\Enums;

/**
 * Product-line color band from the DK DOG design system (packaging bands).
 * Values match the Tailwind token names in resources/css/app.css.
 */
enum Tone: string
{
    case Rose = 'rose';
    case Slate = 'slate';
    case Sage = 'sage';
    case Powder = 'powder';
    case Terra = 'terra';
    case Ochre = 'ochre';

    /**
     * Canvas-verified meat → tone mapping (Sklep.dc.html colors each card
     * band by meat type): wołowina rose, jagnięcina slate, królik sage,
     * ryba powder, wielbłąd terra, drób ochre. Remaining meats join the
     * closest family so the six-tone palette covers all eleven types.
     */
    public static function forMeat(?string $meat): ?self
    {
        return match ($meat) {
            'wolowina', 'wieprzowina' => self::Rose,
            'jagniecina', 'koza' => self::Slate,
            'krolik', 'dziczyzna' => self::Sage,
            'ryba' => self::Powder,
            'wielblad', 'konina' => self::Terra,
            'drob', 'kaczka' => self::Ochre,
            default => null,
        };
    }
}
