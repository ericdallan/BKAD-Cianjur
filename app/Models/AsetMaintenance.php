<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Support\Facades\Storage;

class AsetMaintenance extends Model
{
    use HasFactory;

    public const JENIS_LIST = [
        'Rutin',
        'Perbaikan',
        'Rehabilitasi',
        'Inspeksi',
    ];

    public const STATUS_LIST = [
        'Dijadwalkan',
        'Berlangsung',
        'Selesai',
        'Dibatalkan',
    ];

    protected $fillable = [
        'kecamatan_id',
        'desa_id',
        'aset_id',
        'judul',
        'jenis',
        'tanggal_mulai',
        'tanggal_selesai',
        'biaya',
        'status',
        'pelaksana',
        'catatan',
        'evidence_path',
    ];

    protected $appends = [
        'evidence_url',
    ];

    protected function casts(): array
    {
        return [
            'biaya' => 'integer',
            'tanggal_mulai' => 'date:Y-m-d',
            'tanggal_selesai' => 'date:Y-m-d',
        ];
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

    public function aset(): BelongsTo
    {
        return $this->belongsTo(Aset::class);
    }

    /**
     * @param  array{kecamatan_id?: int|string|null, desa_id?: int|string|null, aset_id?: int|string|null, status?: string|null, jenis?: string|null, search?: string|null}  $filters
     */
    public function scopeFilter(Builder $query, array $filters): Builder
    {
        return $query
            ->when($filters['kecamatan_id'] ?? null, fn (Builder $q, $val) => $q->where('kecamatan_id', $val))
            ->when($filters['desa_id'] ?? null, fn (Builder $q, $val) => $q->where('desa_id', $val))
            ->when($filters['aset_id'] ?? null, fn (Builder $q, $val) => $q->where('aset_id', $val))
            ->when($filters['status'] ?? null, fn (Builder $q, $val) => $q->where('status', $val))
            ->when($filters['jenis'] ?? null, fn (Builder $q, $val) => $q->where('jenis', $val))
            ->when($filters['search'] ?? null, function (Builder $q, $val) {
                $q->where(function (Builder $sub) use ($val) {
                    $sub->where('judul', 'like', "%{$val}%")
                        ->orWhere('pelaksana', 'like', "%{$val}%")
                        ->orWhereHas('aset', fn (Builder $a) => $a->where('nama', 'like', "%{$val}%")->orWhere('kode', 'like', "%{$val}%"));
                });
            });
    }
}
