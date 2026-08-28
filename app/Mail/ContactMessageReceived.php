<?php

namespace App\Mail;

use App\Models\ContactMessage;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ContactMessageReceived extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    /**
     * Polish labels for the form topics (see StoreContactMessageRequest).
     *
     * @var array<string, string>
     */
    public const TOPIC_LABELS = [
        'order' => 'Pytanie o zamówienie',
        'product' => 'Pytanie o produkt',
        'b2b' => 'Współpraca B2B',
        'other' => 'Inne',
    ];

    /**
     * The human readable topic of the message.
     */
    public string $topicLabel;

    /**
     * Create a new message instance.
     */
    public function __construct(public ContactMessage $contactMessage)
    {
        $this->topicLabel = self::TOPIC_LABELS[$contactMessage->topic] ?? self::TOPIC_LABELS['other'];
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Nowa wiadomość z formularza — {$this->topicLabel}",
            replyTo: [new Address($this->contactMessage->email, $this->contactMessage->name)],
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'mail.contact-message',
        );
    }
}
