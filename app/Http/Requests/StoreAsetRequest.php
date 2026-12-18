<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Models\Aset;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAsetRequest extends FormRequest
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
            'kecamatan_id' => ['required', 'integer', 'exists:kecamatans,id'],
            'desa_id' => [
                'required',
                'integer',
                Rule::exists('desas', 'id')->where('kecamatan_id', $this->input('kecamatan_id')),
            ],
            'kode' => ['required', 'string', 'max:40'],
            'nama' => ['required', 'string', 'max:180'],
            'kategori' => ['required', 'string', Rule::in(Aset::KATEGORI_LIST)],
            'nilai' => ['required', 'integer', 'min:0'],
            'tahun' => ['required', 'integer', 'min:1945', 'max:2100'],
            'status' => ['required', 'string', Rule::in(Aset::STATUS_LIST)],
            'keterangan' => ['nullable', 'string', 'max:1000'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
        ];
    }
}
