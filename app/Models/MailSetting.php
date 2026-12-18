<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MailSetting extends Model
{
    protected $fillable = [
        'mailer',
        'host',
        'port',
        'username',
        'password',
        'encryption',
        'from_address',
        'from_name',
        'notify_on_aspirasi_created',
        'notify_on_aspirasi_updated',
    ];

    protected $hidden = [
        'password',
    ];

    protected function casts(): array
    {
        return [
            'port' => 'integer',
            'password' => 'encrypted',
            'notify_on_aspirasi_created' => 'boolean',
            'notify_on_aspirasi_updated' => 'boolean',
        ];
    }
}
