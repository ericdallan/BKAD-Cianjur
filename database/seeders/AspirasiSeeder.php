<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Aspirasi;
use App\Models\Desa;
use Illuminate\Database\Seeder;

class AspirasiSeeder extends Seeder
{
    public function run(): void
    {
        if (Aspirasi::query()->exists()) {
            return;
        }

        $samples = [
            [
                'desa' => 'Bojongherang',
                'nama' => 'Ahmad Hidayat',
                'kontak' => '0812-2345-6789',
                'jenis' => 'Perbaikan Aset',
                'judul' => 'Perbaikan Saluran Drainase RW 04',
                'detail' => 'Saluran drainase di depan balai warga mengalami pendangkalan dan retak sehingga air meluap saat hujan deras.',
                'status' => 'Process',
                'catatan_admin' => 'Tim survei BKAD & PUPR dijadwalkan melakukan peninjauan lapangan minggu ini.',
            ],
            [
                'desa' => 'Cibodas',
                'nama' => 'Siti Nurhaliza',
                'kontak' => 'siti.nurhaliza@example.com',
                'jenis' => 'Pengadaan Baru',
                'judul' => 'Usulan Pengadaan Ambulans Siaga Desa',
                'detail' => 'Desa membutuhkan tambahan unit ambulans siaga untuk mempercepat rujukan warga ke RSUD Cimacan.',
                'status' => 'Pending',
                'catatan_admin' => null,
            ],
            [
                'desa' => 'Cijedil',
                'nama' => 'Dedi Kurniawan',
                'kontak' => '0857-9012-3456',
                'jenis' => 'Perbaikan Aset',
                'judul' => 'Renovasi Atap Gedung PAUD Cijedil',
                'detail' => 'Atap ruang belajar bocor di beberapa titik, perlu penggantian rangka dan genteng.',
                'status' => 'Done',
                'catatan_admin' => 'Perbaikan telah selesai dilaksanakan dan diverifikasi oleh tim aset kecamatan.',
            ],
        ];

        foreach ($samples as $sample) {
            $desa = Desa::query()->where('nama', $sample['desa'])->first();
            if (! $desa) {
                continue;
            }

            Aspirasi::query()->create([
                'kecamatan_id' => $desa->kecamatan_id,
                'desa_id' => $desa->id,
                'nama' => $sample['nama'],
                'kontak' => $sample['kontak'],
                'jenis' => $sample['jenis'],
                'judul' => $sample['judul'],
                'detail' => $sample['detail'],
                'status' => $sample['status'],
                'catatan_admin' => $sample['catatan_admin'],
            ]);
        }
    }
}
