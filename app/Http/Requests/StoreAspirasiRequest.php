<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Models\Aspirasi;
use App\Services\CaptchaService;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAspirasiRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(CaptchaService $captchaService): array
    {
        return [
            'kecamatan_id' => ['required', 'integer', 'exists:kecamatans,id'],
            'desa_id' => [
                'required',
                'integer',
                Rule::exists('desas', 'id')->where('kecamatan_id', $this->input('kecamatan_id')),
            ],
            'nama' => ['required', 'string', 'max:120'],
            'kontak' => ['required', 'string', 'max:120'],
            'jenis' => ['required', 'string', Rule::in(Aspirasi::JENIS_LIST)],
            'judul' => ['required', 'string', 'max:180'],
            'detail' => ['required', 'string', 'min:10', 'max:3000'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'evidence' => ['nullable', 'file', 'mimes:pdf,png,jpg,jpeg', 'max:2048'],
            'captcha' => [
                'required',
                'string',
                function (string $attribute, mixed $value, Closure $fail) use ($captchaService): void {
                    if (! $captchaService->verify(is_string($value) ? $value : null)) {
                        $fail('Jawaban verifikasi CAPTCHA tidak sesuai. Silakan coba lagi.');
                    }
                },
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'evidence.mimes' => 'Format bukti harus berupa PDF, PNG, atau JPG.',
            'evidence.max' => 'Ukuran file bukti maksimal 2 MB. Jika terdapat beberapa gambar, silakan satukan dalam satu file PDF.',
        ];
    }
}
