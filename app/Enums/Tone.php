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
}
