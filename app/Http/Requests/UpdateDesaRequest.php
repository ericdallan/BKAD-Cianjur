<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateDesaRequest extends FormRequest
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
        $desa = $this->route('desa');

        return [
            'kecamatan_id' => ['required', 'integer', 'exists:kecamatans,id'],
            'nama' => [
                'required',
                'string',
                'max:120',
                Rule::unique('desas', 'nama')
                    ->where('kecamatan_id', $this->input('kecamatan_id'))
                    ->ignore($desa),
            ],
            'tipe' => ['required', 'string', Rule::in(['Desa', 'Kelurahan'])],
        ];
    }
}
