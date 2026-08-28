<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreContactMessageRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * The honeypot field ("website") is deliberately absent here: it is
     * handled in ContactController@store so a caught bot never sees an
     * error message telling it which field gave it away.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190'],
            'phone' => ['nullable', 'string', 'max:30'],
            'topic' => ['required', 'in:order,product,b2b,other'],
            'message' => ['required', 'string', 'min:10', 'max:5000'],
            'consent' => ['accepted'],
        ];
    }

    /**
     * Get the validation messages that apply to the request.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Podaj imię i nazwisko.',
            'name.string' => 'Podaj imię i nazwisko.',
            'name.max' => 'Imię i nazwisko może mieć maksymalnie 120 znaków.',

            'email.required' => 'Podaj adres e-mail.',
            'email.email' => 'Podaj poprawny adres e-mail.',
            'email.max' => 'Adres e-mail może mieć maksymalnie 190 znaków.',

            'phone.string' => 'Podaj poprawny numer telefonu.',
            'phone.max' => 'Numer telefonu może mieć maksymalnie 30 znaków.',

            'topic.required' => 'Wybierz temat wiadomości.',
            'topic.in' => 'Wybierz temat z listy.',

            'message.required' => 'Napisz wiadomość.',
            'message.string' => 'Napisz wiadomość.',
            'message.min' => 'Wiadomość jest za krótka (min. 10 znaków).',
            'message.max' => 'Wiadomość jest za długa.',

            'consent.accepted' => 'Zgoda na przetwarzanie danych jest wymagana.',
        ];
    }

    /**
     * Get the Polish attribute names used by any fallback message.
     *
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'name' => 'imię i nazwisko',
            'email' => 'adres e-mail',
            'phone' => 'numer telefonu',
            'topic' => 'temat',
            'message' => 'wiadomość',
            'consent' => 'zgoda',
        ];
    }
}
