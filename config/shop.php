<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Contact Recipients
    |--------------------------------------------------------------------------
    |
    | Maps the contact form topic (see StoreContactMessageRequest) to the
    | mailbox that should receive the message. Sales topics go to the shop
    | mailbox, everything else lands in the office mailbox.
    |
    */

    'contact_recipients' => [
        'order' => 'sklep@dkdog.pl',
        'product' => 'sklep@dkdog.pl',
        'b2b' => 'biuro@dkdog.pl',
        'other' => 'biuro@dkdog.pl',
    ],

    /*
    |--------------------------------------------------------------------------
    | Shipping
    |--------------------------------------------------------------------------
    |
    | All money values are integers in grosze (1/100 PLN) and are only ever
    | formatted at the edge. Orders at or above the threshold ship free.
    |
    */

    'free_shipping_threshold' => 14900, // grosze

    'shipping_methods' => [
        'courier' => ['label' => 'Kurier', 'price' => 1490],
        'paczkomat' => ['label' => 'Paczkomat InPost', 'price' => 1190],
    ],

];
