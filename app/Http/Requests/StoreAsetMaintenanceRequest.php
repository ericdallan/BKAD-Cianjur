<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Models\AsetMaintenance;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAsetMaintenanceRequest extends FormRequest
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
            'aset_id' => [
                'required',
                'integer',
                Rule::exists('asets', 'id')->where('desa_id', $this->input('desa_id')),
            ],
            'judul' => ['required', 'string', 'max:180'],
            'jenis' => ['required', 'string', Rule::in(AsetMaintenance::JENIS_LIST)],
            'tanggal_mulai' => ['required', 'date'],
            'tanggal_selesai' => ['nullable', 'date', 'after_or_equal:tanggal_mulai'],
            'biaya' => ['required', 'integer', 'min:0'],
            'status' => ['required', 'string', Rule::in(AsetMaintenance::STATUS_LIST)],
            'pelaksana' => ['nullable', 'string', 'max:150'],
            'catatan' => ['nullable', 'string', 'max:2000'],
            'evidence' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
            'set_aset_baik' => ['nullable', 'boolean'],
        ];
    }
}
