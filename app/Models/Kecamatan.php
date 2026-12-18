<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Kecamatan extends Model
{
    use HasFactory;

    protected $fillable = [
        'kode',
        'nama',
        'latitude',
        'longitude',
    ];

    protected function casts(): array
    {
        return [
            'latitude' => 'float',
            'longitude' => 'float',
        ];
    }

    public function desas(): HasMany
    {
        return $this->hasMany(Desa::class);
    }

    public function asets(): HasMany
    {
        return $this->hasMany(Aset::class);
    }

    public function aspirasis(): HasMany
    {
        return $this->hasMany(Aspirasi::class);
    }
}
