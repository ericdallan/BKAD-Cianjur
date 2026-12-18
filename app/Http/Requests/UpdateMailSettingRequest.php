<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMailSettingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'mailer' => ['required', 'string', Rule::in(['smtp', 'log'])],
            'host' => ['nullable', 'string', 'max:180'],
            'port' => ['required', 'integer', 'min:1', 'max:65535'],
            'username' => ['nullable', 'string', 'max:180'],
            'password' => ['nullable', 'string', 'max:255'],
            'encryption' => ['nullable', 'string', Rule::in(['tls', 'ssl', ''])],
            'from_address' => ['required', 'email', 'max:180'],
            'from_name' => ['required', 'string', 'max:120'],
            'notify_on_aspirasi_created' => ['required', 'boolean'],
            'notify_on_aspirasi_updated' => ['required', 'boolean'],
        ];
    }
}
