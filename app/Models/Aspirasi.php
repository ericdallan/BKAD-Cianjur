<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Support\Facades\Storage;

class Aspirasi extends Model
{
    use HasFactory;

    public const JENIS_LIST = [
        'Perbaikan Aset',
        'Pengadaan Baru',
        'Pemindahan Aset',
        'Penghapusan Aset',
        'Lainnya',
    ];

    public const STATUS_LIST = [
        'Pending',
        'Process',
        'Done',
    ];

    protected $fillable = [
        'ticket_code',
        'kecamatan_id',
        'desa_id',
        'nama',
        'kontak',
        'jenis',
        'judul',
        'detail',
        'latitude',
        'longitude',
        'evidence_path',
        'status',
        'catatan_admin',
    ];

    protected $appends = [
        'evidence_url',
    ];

    protected function casts(): array
    {
        return [
            'latitude' => 'float',
            'longitude' => 'float',
        ];
    }

    protected static function booted(): void
    {
        static::created(function (Aspirasi $aspirasi): void {
            if (! $aspirasi->ticket_code) {
                $aspirasi->forceFill([
                    'ticket_code' => sprintf('ASP-%s-%04d', now()->format('Y'), $aspirasi->id),
                ])->saveQuietly();
            }
        });
    }

    protected function evidenceUrl(): Attribute
    {
        return Attribute::get(function (): ?string {
            if (! $this->evidence_path) {
                return null;
            }

            /** @var FilesystemAdapter $disk */
            $disk = Storage::disk('public');

            return $disk->url($this->evidence_path);
        });
    }

    public function kecamatan(): BelongsTo
    {
        return $this->belongsTo(Kecamatan::class);
    }

    public function desa(): BelongsTo
    {
        return $this->belongsTo(Desa::class);
    }

    public function histories(): HasMany
    {
        return $this->hasMany(AspirasiHistory::class)->latest();
    }

    /**
     * @param  array{status?: string|null, jenis?: string|null, kecamatan_id?: int|string|null, search?: string|null}  $filters
     */
    public function scopeFilter(Builder $query, array $filters): Builder
    {
        return $query
            ->when($filters['status'] ?? null, fn (Builder $q, $val) => $q->where('status', $val))
            ->when($filters['jenis'] ?? null, fn (Builder $q, $val) => $q->where('jenis', $val))
            ->when($filters['kecamatan_id'] ?? null, fn (Builder $q, $val) => $q->where('kecamatan_id', $val))
            ->when($filters['search'] ?? null, function (Builder $q, $val) {
                $q->where(function (Builder $sub) use ($val) {
                    $sub->where('ticket_code', 'like', "%{$val}%")
                        ->orWhere('judul', 'like', "%{$val}%")
                        ->orWhere('nama', 'like', "%{$val}%")
                        ->orWhere('detail', 'like', "%{$val}%");
                });
            });
    }
}
