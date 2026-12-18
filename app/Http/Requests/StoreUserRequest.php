<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class StoreUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isSuperAdmin() ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:180', 'unique:users,email'],
            'role' => ['required', 'string', Rule::in(array_keys(User::ROLES))],
            'kecamatan_id' => [
                Rule::requiredIf($this->input('role') === User::ROLE_OPERATOR_KECAMATAN),
                'nullable',
                'integer',
                'exists:kecamatans,id',
            ],
            'password' => ['required', 'string', 'confirmed', Password::defaults()],
        ];
    }
}
