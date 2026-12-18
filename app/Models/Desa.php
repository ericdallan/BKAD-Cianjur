<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Desa extends Model
{
    use HasFactory;

    protected $fillable = [
        'kecamatan_id',
        'nama',
        'tipe',
    ];

    public function kecamatan(): BelongsTo
    {
        return $this->belongsTo(Kecamatan::class);
    }

    public function asets(): HasMany
    {
        return $this->hasMany(Aset::class);
    }

    public function aspirasis(): HasMany
    {
        return $this->hasMany(Aspirasi::class);
    }

    public function maintenances(): HasMany
    {
        return $this->hasMany(AsetMaintenance::class);
    }
}
