<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreContactMessageRequest;
use App\Mail\ContactMessageReceived;
use App\Models\ContactMessage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Inertia\Response;

class ContactController extends Controller
{
    /**
     * The flash message a submitter sees after a successful send.
     */
    private const SUCCESS_MESSAGE = 'Dziękujemy za wiadomość! Odpowiemy najszybciej, jak to możliwe.';

    public function show(): Response
    {
        return Inertia::render('contact');
    }

    public function store(Request $request): RedirectResponse
    {
        // Honeypot: only bots fill the hidden "website" field. Answer with the
        // exact response a human gets — nothing is validated, stored or mailed,
        // so the bot never learns it was caught.
        if ($request->filled('website')) {
            return back()->with('success', self::SUCCESS_MESSAGE);
        }

        $form = new StoreContactMessageRequest;

        $validated = $request->validate($form->rules(), $form->messages(), $form->attributes());

        // Persist before mailing so a mail/queue failure never loses the lead.
        $contactMessage = ContactMessage::create(Arr::except($validated, ['consent']));

        Mail::to(config('shop.contact_recipients')[$validated['topic']])
            ->queue(new ContactMessageReceived($contactMessage));

        return back()->with('success', self::SUCCESS_MESSAGE);
    }
}
