<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Models\Aspirasi;
use App\Services\MailConfigService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class SendAspirasiNotificationJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public function __construct(
        public readonly int $aspirasiId,
        public readonly string $templateSlug,
        public readonly ?string $catatan = null
    ) {}

    public function handle(MailConfigService $mailConfigService): void
    {
        $aspirasi = Aspirasi::query()->find($this->aspirasiId);
        if (! $aspirasi) {
            return;
        }

        $mailConfigService->sendAspirasiEmailNow($aspirasi, $this->templateSlug, $this->catatan);
    }
}
