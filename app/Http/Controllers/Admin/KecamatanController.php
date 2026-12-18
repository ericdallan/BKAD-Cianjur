<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreKecamatanRequest;
use App\Http\Requests\UpdateKecamatanRequest;
use App\Models\Kecamatan;
use App\Services\AsetStatisticsService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class KecamatanController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->toString();

        $kecamatans = Kecamatan::query()
            ->withCount(['desas', 'asets'])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($sub) use ($search) {
                    $sub->where('nama', 'like', "%{$search}%")
                        ->orWhere('kode', 'like', "%{$search}%");
                });
            })
            ->orderBy('kode')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('admin/kecamatans/index', [
            'kecamatans' => $kecamatans,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    public function store(StoreKecamatanRequest $request): RedirectResponse
    {
        Kecamatan::query()->create($request->validated());
        AsetStatisticsService::clearCache();

        return back()->with('success', 'Data kecamatan berhasil ditambahkan.');
    }

    public function update(UpdateKecamatanRequest $request, Kecamatan $kecamatan): RedirectResponse
    {
        $kecamatan->update($request->validated());
        AsetStatisticsService::clearCache();

        return back()->with('success', 'Data kecamatan dan koordinat berhasil diperbarui.');
    }

    public function destroy(Kecamatan $kecamatan): RedirectResponse
    {
        $kecamatan->delete();
        AsetStatisticsService::clearCache();

        return back()->with('success', 'Data kecamatan berhasil dihapus.');
    }
}
