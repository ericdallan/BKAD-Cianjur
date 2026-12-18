<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Models\Aspirasi;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAspirasiStatusRequest extends FormRequest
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
            'status' => ['required', 'string', Rule::in(Aspirasi::STATUS_LIST)],
            'catatan_admin' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
