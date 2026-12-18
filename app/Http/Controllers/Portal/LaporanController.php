<?php

declare(strict_types=1);

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Models\Aset;
use App\Models\Kecamatan;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class LaporanController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->only(['kecamatan_id', 'status', 'kategori', 'search']);

        $asets = Aset::query()
            ->with(['kecamatan:id,nama', 'desa:id,nama,tipe'])
            ->filter($filters)
            ->orderByDesc('tahun')
            ->orderBy('nama')
            ->paginate(25)
            ->withQueryString();

        return Inertia::render('portal/laporan', [
            'asets' => $asets,
            'filters' => $filters,
            'kecamatans' => Kecamatan::query()->orderBy('nama')->get(['id', 'nama']),
            'kategoris' => Aset::KATEGORI_LIST,
            'statuses' => Aset::STATUS_LIST,
        ]);
    }

    public function exportJson(Request $request): StreamedResponse
    {
        $filters = $request->only(['kecamatan_id', 'status', 'kategori', 'search']);

        $data = Aset::query()
            ->with(['kecamatan:id,nama', 'desa:id,nama,tipe'])
            ->filter($filters)
            ->orderBy('kecamatan_id')
            ->orderBy('nama')
            ->get()
            ->map(fn (Aset $a): array => [
                'id' => $a->id,
                'kode' => $a->kode,
                'nama' => $a->nama,
                'kategori' => $a->kategori,
                'kecamatan' => $a->kecamatan?->nama,
                'desa' => $a->desa?->nama,
                'tahun' => $a->tahun,
                'nilai' => $a->nilai,
                'status' => $a->status,
            ]);

        return response()->streamDownload(function () use ($data) {
            echo $data->toJson(JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
        }, 'laporan_aset_cianjur.json', [
            'Content-Type' => 'application/json',
        ]);
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $filters = $request->only(['kecamatan_id', 'status', 'kategori', 'search']);

        return response()->streamDownload(function () use ($filters) {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }

            fputcsv($handle, ['Kode', 'Nama Aset', 'Kategori', 'Kecamatan', 'Desa/Kelurahan', 'Tahun', 'Nilai (Rp)', 'Status']);

            Aset::query()
                ->with(['kecamatan:id,nama', 'desa:id,nama'])
                ->filter($filters)
                ->orderBy('kecamatan_id')
                ->orderBy('nama')
                ->chunk(500, function ($rows) use ($handle) {
                    foreach ($rows as $a) {
                        fputcsv($handle, [
                            $a->kode,
                            $a->nama,
                            $a->kategori,
                            $a->kecamatan?->nama,
                            $a->desa?->nama,
                            $a->tahun,
                            $a->nilai,
                            $a->status,
                        ]);
                    }
                });

            fclose($handle);
        }, 'laporan_aset_cianjur.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
