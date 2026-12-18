<?php

declare(strict_types=1);

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Services\AsetStatisticsService;
use Inertia\Inertia;
use Inertia\Response;

class StatistikController extends Controller
{
    public function __construct(
        private readonly AsetStatisticsService $statisticsService
    ) {}

    public function index(): Response
    {
        return Inertia::render('portal/statistik', [
            'stats' => $this->statisticsService->getOverviewStats(),
        ]);
    }
}
