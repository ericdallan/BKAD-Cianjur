<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Aset;
use App\Models\Desa;
use App\Models\Kecamatan;
use App\Services\ActivityLogger;
use App\Services\AsetStatisticsService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AsetImportController extends Controller
{
    public function downloadTemplate(): StreamedResponse
    {
        return response()->streamDownload(function (): void {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }

            fputcsv($handle, ['kecamatan', 'desa', 'kode', 'nama', 'kategori', 'nilai', 'tahun', 'status', 'latitude', 'longitude', 'keterangan']);
            fputcsv($handle, ['Cianjur', 'Bojongherang', 'KDS-IMP-001', 'Kantor Kelurahan Bojongherang', 'Bangunan', '650000000', '2024', 'Baik', '-6.8212', '107.1400', 'Contoh data import KIB']);
            fclose($handle);
        }, 'template_import_aset_bkad.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    public function import(Request $request): RedirectResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt', 'max:5120'],
        ]);

        $user = $request->user();
        $scopedKecId = $user?->isOperatorKecamatan() ? $user->kecamatan_id : null;

        $path = $request->file('file')->getRealPath();
        $handle = fopen($path, 'r');
        if ($handle === false) {
            return back()->with('error', 'Gagal membaca file CSV.');
        }

        $header = fgetcsv($handle);
        if (! is_array($header)) {
            fclose($handle);

            return back()->with('error', 'Format file CSV kosong atau tidak valid.');
        }

        $columns = array_map(fn ($c) => strtolower(trim((string) $c)), $header);
        $kecMap = Kecamatan::query()->get(['id', 'nama'])->keyBy(fn ($k) => strtolower($k->nama));
        $desaMap = Desa::query()->get(['id', 'kecamatan_id', 'nama'])->groupBy('kecamatan_id');

        $imported = 0;
        $skipped = 0;

        while (($row = fgetcsv($handle)) !== false) {
            if (count($row) < 7) {
                $skipped++;

                continue;
            }

            $record = array_combine($columns, array_pad(array_slice($row, 0, count($columns)), count($columns), ''));
            if (! is_array($record)) {
                $skipped++;

                continue;
            }

            $kec = $kecMap->get(strtolower(trim((string) ($record['kecamatan'] ?? ''))));
            if (! $kec || ($scopedKecId && $kec->id !== $scopedKecId)) {
                $skipped++;

                continue;
            }

            $desaNama = strtolower(trim((string) ($record['desa'] ?? '')));
            $desa = $desaMap->get($kec->id)?->first(fn ($d) => strtolower($d->nama) === $desaNama);
            if (! $desa) {
                $skipped++;

                continue;
            }

            $kategori = in_array($record['kategori'] ?? '', Aset::KATEGORI_LIST, true) ? $record['kategori'] : 'Bangunan';
            $status = in_array($record['status'] ?? '', Aset::STATUS_LIST, true) ? $record['status'] : 'Baik';

            Aset::query()->create([
                'kecamatan_id' => $kec->id,
                'desa_id' => $desa->id,
                'kode' => trim((string) ($record['kode'] ?? 'IMP-'.time())),
                'nama' => trim((string) ($record['nama'] ?? 'Aset Impor')),
                'kategori' => $kategori,
                'nilai' => max(0, (int) preg_replace('/\D/', '', (string) ($record['nilai'] ?? '0'))),
                'tahun' => max(1945, min(2100, (int) ($record['tahun'] ?? date('Y')))),
                'status' => $status,
                'latitude' => is_numeric($record['latitude'] ?? null) ? (float) $record['latitude'] : null,
                'longitude' => is_numeric($record['longitude'] ?? null) ? (float) $record['longitude'] : null,
                'keterangan' => trim((string) ($record['keterangan'] ?? '')) ?: null,
            ]);

            $imported++;
        }

        fclose($handle);

        if ($imported > 0) {
            AsetStatisticsService::clearCache();
            ActivityLogger::log('aset.imported', "Mengimpor {$imported} data aset via CSV (dilewati: {$skipped})");
        }

        return back()->with('success', "Import selesai: {$imported} aset ditambahkan".($skipped > 0 ? " ({$skipped} baris dilewati)." : '.'));
    }
}
