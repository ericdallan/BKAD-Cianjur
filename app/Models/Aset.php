<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Aset extends Model
{
    use HasFactory;

    public const KATEGORI_LIST = [
        'Bangunan',
        'Tanah',
        'Kendaraan',
        'Infrastruktur',
        'Peralatan',
    ];

    public const STATUS_LIST = [
        'Baik',
        'Rusak',
    ];

    protected $fillable = [
        'kecamatan_id',
        'desa_id',
        'kode',
        'nama',
        'kategori',
        'nilai',
        'tahun',
        'status',
        'keterangan',
        'latitude',
        'longitude',
    ];

    protected function casts(): array
    {
        return [
            'nilai' => 'integer',
            'tahun' => 'integer',
            'latitude' => 'float',
            'longitude' => 'float',
        ];
    }

    public function kecamatan(): BelongsTo
    {
        return $this->belongsTo(Kecamatan::class);
    }

    public function desa(): BelongsTo
    {
        return $this->belongsTo(Desa::class);
    }

    public function maintenances(): HasMany
    {
        return $this->hasMany(AsetMaintenance::class);
    }

    /**
     * @param  array{kecamatan_id?: int|string|null, desa_id?: int|string|null, status?: string|null, kategori?: string|null, search?: string|null}  $filters
     */
    public function scopeFilter(Builder $query, array $filters): Builder
    {
        return $query
            ->when($filters['kecamatan_id'] ?? null, fn (Builder $q, $val) => $q->where('kecamatan_id', $val))
            ->when($filters['desa_id'] ?? null, fn (Builder $q, $val) => $q->where('desa_id', $val))
            ->when($filters['status'] ?? null, fn (Builder $q, $val) => $q->where('status', $val))
            ->when($filters['kategori'] ?? null, fn (Builder $q, $val) => $q->where('kategori', $val))
            ->when($filters['search'] ?? null, function (Builder $q, $val) {
                $q->where(function (Builder $sub) use ($val) {
                    $sub->where('nama', 'like', "%{$val}%")
                        ->orWhere('kode', 'like', "%{$val}%");
                });
            });
    }
}
