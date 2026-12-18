<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AuditLogController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->only(['action', 'subject_type', 'search']);

        $logs = ActivityLog::query()
            ->with('user:id,name,email,role')
            ->when($filters['action'] ?? null, fn ($q, $val) => $q->where('action', $val))
            ->when($filters['subject_type'] ?? null, fn ($q, $val) => $q->where('subject_type', $val))
            ->when($filters['search'] ?? null, fn ($q, $val) => $q->where('description', 'like', "%{$val}%"))
            ->latest()
            ->paginate(25)
            ->withQueryString();

        return Inertia::render('admin/audit-logs/index', [
            'logs' => $logs,
            'filters' => $filters,
            'actions' => ActivityLog::query()->distinct()->orderBy('action')->pluck('action'),
            'subjects' => ActivityLog::query()->whereNotNull('subject_type')->distinct()->orderBy('subject_type')->pluck('subject_type'),
        ]);
    }
}
