<?php

namespace Tests\Feature;

use App\Mail\ContactMessageReceived;
use App\Models\ContactMessage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ContactTest extends TestCase
{
    use RefreshDatabase;

    public function test_valid_submission_is_stored_and_mailed_to_the_shop_mailbox()
    {
        Mail::fake();

        $response = $this->from(route('contact'))
            ->post(route('contact.store'), $this->payload());

        $response->assertRedirect(route('contact'));
        $response->assertSessionHasNoErrors();
        $response->assertSessionHas('success', 'Dziękujemy za wiadomość! Odpowiemy najszybciej, jak to możliwe.');

        $this->assertDatabaseHas('contact_messages', [
            'name' => 'Anna Kowalska',
            'email' => 'anna.kowalska@example.com',
            'phone' => '600 100 200',
            'topic' => 'order',
            'message' => 'Dzień dobry, chciałabym zapytać o status mojego zamówienia.',
            'handled_at' => null,
        ]);

        Mail::assertQueued(
            ContactMessageReceived::class,
            fn (ContactMessageReceived $mail) => $mail->hasTo('sklep@dkdog.pl')
        );
    }

    public function test_b2b_messages_are_mailed_to_the_office_mailbox()
    {
        Mail::fake();

        $this->from(route('contact'))
            ->post(route('contact.store'), $this->payload([
                'topic' => 'b2b',
                'message' => 'Dzień dobry, jesteśmy hurtownią i chcemy nawiązać współpracę.',
            ]))
            ->assertRedirect(route('contact'));

        $this->assertDatabaseHas('contact_messages', ['topic' => 'b2b']);

        Mail::assertQueued(
            ContactMessageReceived::class,
            fn (ContactMessageReceived $mail) => $mail->hasTo('biuro@dkdog.pl')
        );
    }

    public function test_phone_is_optional()
    {
        Mail::fake();

        $response = $this->from(route('contact'))
            ->post(route('contact.store'), $this->payload(['phone' => null]));

        $response->assertRedirect(route('contact'));
        $response->assertSessionHasNoErrors();

        $this->assertDatabaseHas('contact_messages', [
            'email' => 'anna.kowalska@example.com',
            'phone' => null,
        ]);

        Mail::assertQueued(ContactMessageReceived::class);
    }

    public function test_invalid_submission_is_rejected_with_polish_errors()
    {
        Mail::fake();

        $response = $this->from(route('contact'))
            ->post(route('contact.store'), []);

        $response->assertRedirect(route('contact'));
        $response->assertSessionHasErrors([
            'name' => 'Podaj imię i nazwisko.',
            'email' => 'Podaj adres e-mail.',
            'topic' => 'Wybierz temat wiadomości.',
            'message' => 'Napisz wiadomość.',
            'consent' => 'Zgoda na przetwarzanie danych jest wymagana.',
        ]);

        $this->assertDatabaseCount('contact_messages', 0);
        Mail::assertNothingQueued();
    }

    public function test_honeypot_submissions_are_silently_dropped()
    {
        Mail::fake();

        $response = $this->from(route('contact'))
            ->post(route('contact.store'), ['website' => 'spam']);

        $response->assertRedirect(route('contact'));
        $response->assertSessionHasNoErrors();
        $response->assertSessionHas('success');

        $this->assertDatabaseCount('contact_messages', 0);
        Mail::assertNothingQueued();
    }

    public function test_submissions_are_throttled_after_five_attempts_per_minute()
    {
        Mail::fake();

        foreach (range(1, 5) as $attempt) {
            $this->from(route('contact'))
                ->post(route('contact.store'), $this->payload())
                ->assertRedirect(route('contact'));
        }

        $this->from(route('contact'))
            ->post(route('contact.store'), $this->payload())
            ->assertStatus(429);

        $this->assertDatabaseCount('contact_messages', 5);
        Mail::assertQueuedCount(5);
    }

    public function test_the_notification_mail_renders_the_message()
    {
        $contactMessage = ContactMessage::create([
            'name' => 'Anna Kowalska',
            'email' => 'anna.kowalska@example.com',
            'phone' => null,
            'topic' => 'b2b',
            'message' => "Pierwsza linia.\nDruga linia.",
        ]);

        $mailable = new ContactMessageReceived($contactMessage);

        $mailable->assertHasSubject('Nowa wiadomość z formularza — Współpraca B2B');
        $mailable->assertHasReplyTo('anna.kowalska@example.com', 'Anna Kowalska');
        $mailable->assertSeeInHtml('Anna Kowalska', false);
        $mailable->assertSeeInHtml('anna.kowalska@example.com', false);
        $mailable->assertSeeInHtml('Współpraca B2B', false);
        $mailable->assertSeeInHtml('—', false);
        $mailable->assertSeeInHtml('Pierwsza linia.<br />', false);
    }

    /**
     * A submission a human would make, including the empty honeypot field.
     *
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function payload(array $overrides = []): array
    {
        return array_merge([
            'name' => 'Anna Kowalska',
            'email' => 'anna.kowalska@example.com',
            'phone' => '600 100 200',
            'topic' => 'order',
            'message' => 'Dzień dobry, chciałabym zapytać o status mojego zamówienia.',
            'consent' => true,
            'website' => '',
        ], $overrides);
    }
}
