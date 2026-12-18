<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Aset;
use App\Models\Desa;
use App\Models\Kecamatan;
use Illuminate\Database\Seeder;

class CianjurWilayahSeeder extends Seeder
{
    public function run(): void
    {
        $kecamatans = [
            ['kode' => '32.03.01', 'nama' => 'Cianjur', 'lat' => -6.8212, 'lng' => 107.1400, 'kelurahan' => ['Bojongherang', 'Muka', 'Pamoyanan', 'Sawah Gede', 'Sayang', 'Solokpandan'], 'desa' => ['Babakankaret', 'Limbangan Sari', 'Mekarsari', 'Nagrak', 'Sukamaju']],
            ['kode' => '32.03.02', 'nama' => 'Warungkondang', 'lat' => -6.8650, 'lng' => 107.0850, 'kelurahan' => [], 'desa' => ['Bunikasih', 'Bunisari', 'Cieundeur', 'Cikaroya', 'Cisarandi', 'Ciwalen', 'Jambudipa', 'Mekarwangi', 'Sukamulya', 'Sukawangi', 'Tegallega']],
            ['kode' => '32.03.03', 'nama' => 'Cibeber', 'lat' => -6.9350, 'lng' => 107.1250, 'kelurahan' => [], 'desa' => ['Cibadak', 'Cibaregbeg', 'Cibokor', 'Cihaur', 'Cikondang', 'Cimanggu', 'Cipetir', 'Cisalak', 'Girimulya', 'Kanoman', 'Karangnunggal', 'Mayak', 'Peuteuycondong', 'Salamnunggal', 'Selagedang', 'Sukamaju', 'Sukamanah', 'Sukaraharja']],
            ['kode' => '32.03.04', 'nama' => 'Cilaku', 'lat' => -6.9000, 'lng' => 107.1000, 'kelurahan' => [], 'desa' => ['Cibinonghilir', 'Ciharashas', 'Mulyasari', 'Munjul', 'Rahong', 'Rancagoong', 'Sindangsari', 'Sirnagalih', 'Sukakerta', 'Sukasari']],
            ['kode' => '32.03.05', 'nama' => 'Ciranjang', 'lat' => -6.8150, 'lng' => 107.2850, 'kelurahan' => [], 'desa' => ['Cibiuk', 'Ciranjang', 'Gunungsari', 'Karangwangi', 'Kertajaya', 'Mekargalih', 'Nanggalamekar', 'Sindangjaya', 'Sindangsari']],
            ['kode' => '32.03.06', 'nama' => 'Bojongpicung', 'lat' => -6.9800, 'lng' => 107.1100, 'kelurahan' => [], 'desa' => ['Bojongpicung', 'Cibarengkok', 'Cikondang', 'Hegarmanah', 'Jati', 'Jatisari', 'Kemang', 'Neglasari', 'Sukajaya', 'Sukarama', 'Sukaratu']],
            ['kode' => '32.03.07', 'nama' => 'Karangtengah', 'lat' => -6.8150, 'lng' => 107.1750, 'kelurahan' => [], 'desa' => ['Babakancaringin', 'Bojong', 'Ciherang', 'Hegarmanah', 'Langensari', 'Maleber', 'Sabandar', 'Sindangasih', 'Sindanglaka', 'Sukajadi', 'Sukamanah', 'Sukamantri', 'Sukamulya', 'Sukasarana', 'Sukasari', 'Sukataris']],
            ['kode' => '32.03.08', 'nama' => 'Mande', 'lat' => -6.7550, 'lng' => 107.1950, 'kelurahan' => [], 'desa' => ['Bobojong', 'Ciandam', 'Cikidangbayabang', 'Jamali', 'Kademangan', 'Kutawaringin', 'Leuwikoja', 'Mande', 'Mekarjaya', 'Mulyasari', 'Murnisari', 'Sukamanah']],
            ['kode' => '32.03.09', 'nama' => 'Sukaluyu', 'lat' => -6.8350, 'lng' => 107.2400, 'kelurahan' => [], 'desa' => ['Babakansari', 'Hegarmanah', 'Mekarjaya', 'Panyusuhan', 'Selajambe', 'Sidangraja', 'Sukaluyu', 'Sukamulya', 'Sukasirna', 'Tanjungsari']],
            ['kode' => '32.03.10', 'nama' => 'Pacet', 'lat' => -6.7570, 'lng' => 107.0400, 'kelurahan' => [], 'desa' => ['Cibodas', 'Ciherang', 'Cipendawa', 'Ciputri', 'Gadog', 'Sukanagalih', 'Sukatani']],
            ['kode' => '32.03.11', 'nama' => 'Cugenang', 'lat' => -6.8045, 'lng' => 107.0945, 'kelurahan' => [], 'desa' => ['Benjot', 'Cibeureum', 'Cibulakan', 'Cijedil', 'Cirumput', 'Galudra', 'Gasol', 'Mangunkerta', 'Nyalindung', 'Padaluyu', 'Sarampad', 'Sukajaya', 'Sukamanah', 'Sukamulya', 'Talaga', 'Wangunjaya']],
            ['kode' => '32.03.12', 'nama' => 'Cikalongkulon', 'lat' => -6.6850, 'lng' => 107.1550, 'kelurahan' => [], 'desa' => ['Cigunungherang', 'Cijagang', 'Cinangsi', 'Ciramagirang', 'Gudang', 'Kamurang', 'Lembahsari', 'Majalaya', 'Mekargalih', 'Mekarjaya', 'Mekarmulya', 'Mekarsari', 'Mentengsari', 'Neglasari', 'Padajaya', 'Sukagalih', 'Sukamulya', 'Warudoyong']],
            ['kode' => '32.03.13', 'nama' => 'Sukaresmi', 'lat' => -6.7050, 'lng' => 107.0750, 'kelurahan' => [], 'desa' => ['Cibadak', 'Cibanteng', 'Ciwalen', 'Cikancana', 'Cikanyere', 'Kawungluwuk', 'Kubang', 'Pakuon', 'Rawabelut', 'Sukamahi', 'Sukaresmi']],
            ['kode' => '32.03.14', 'nama' => 'Sukanagara', 'lat' => -7.0850, 'lng' => 107.1450, 'kelurahan' => [], 'desa' => ['Ciguha', 'Gunungsari', 'Jayagiri', 'Sindangsari', 'Sukajembar', 'Sukakarya', 'Sukalaksana', 'Sukamekar', 'Sukanagara', 'Sukarame']],
            ['kode' => '32.03.15', 'nama' => 'Campaka', 'lat' => -7.0050, 'lng' => 107.1150, 'kelurahan' => [], 'desa' => ['Campaka', 'Cidadap', 'Cimenteng', 'Girimukti', 'Karyamukti', 'Margaluyu', 'Mekarjaya', 'Sukadana', 'Sukajadi', 'Susukan', 'Wangunjaya']],
            ['kode' => '32.03.16', 'nama' => 'Takokak', 'lat' => -7.0650, 'lng' => 106.9850, 'kelurahan' => [], 'desa' => ['Bungbangsari', 'Cisujen', 'Hegarmanah', 'Pasawahan', 'Simpang', 'Sindanghayu', 'Sindangresmi', 'Sukagalih', 'Waringinsari']],
            ['kode' => '32.03.17', 'nama' => 'Kadupandak', 'lat' => -7.2850, 'lng' => 106.9550, 'kelurahan' => [], 'desa' => ['Bojongkasih', 'Gandasari', 'Kadupandak', 'Neglasari', 'Pasirdalem', 'Sindangsari', 'Sukakerta', 'Sukaraharja', 'Sukaraja', 'Sukaresmi', 'Sukasari', 'Talagasari', 'Wargaasih', 'Wargasari']],
            ['kode' => '32.03.18', 'nama' => 'Pagelaran', 'lat' => -7.1650, 'lng' => 107.1850, 'kelurahan' => [], 'desa' => ['Bunijaya', 'Buniwangi', 'Gelar Anyar', 'Karangharja', 'Kertaraharja', 'Mekarsari', 'Padamaju', 'Pagelaran', 'Pangadegan', 'Pasirbaru', 'Selagedang', 'Sindangkerta', 'Situhiang', 'Sukamaju']],
            ['kode' => '32.03.19', 'nama' => 'Tanggeung', 'lat' => -7.2150, 'lng' => 107.1150, 'kelurahan' => [], 'desa' => ['Bojongpetir', 'Cilongsong', 'Karangtengah', 'Kertajaya', 'Margaluyu', 'Padaluyu', 'Pagermaneuh', 'Pasir Jambu', 'Rawagede', 'Sirnajaya', 'Sukajaya', 'Tanggeung']],
            ['kode' => '32.03.20', 'nama' => 'Cibinong', 'lat' => -7.2950, 'lng' => 107.1850, 'kelurahan' => [], 'desa' => ['Batulawang', 'Ciburial', 'Cikangkareng', 'Cimaskara', 'Girijaya', 'Hamerang', 'Mekarmukti', 'Padasuka', 'Pamoyanan', 'Pananggapan', 'Panyindangan', 'Sukajadi', 'Sukamekar', 'Wargaluyu']],
            ['kode' => '32.03.21', 'nama' => 'Sindangbarang', 'lat' => -7.4650, 'lng' => 107.1250, 'kelurahan' => [], 'desa' => ['Girimukti', 'Hegarsari', 'Jatisari', 'Jayagiri', 'Kertamukti', 'Kertasari', 'Mekarlaksana', 'Muaracikadu', 'Saganten', 'Sirnagalih', 'Talagasari']],
            ['kode' => '32.03.22', 'nama' => 'Agrabinta', 'lat' => -7.4450, 'lng' => 106.9250, 'kelurahan' => [], 'desa' => ['Bojongkaso', 'Bunisari', 'Karangsari', 'Mekarsari', 'Mulyasari', 'Neglasari', 'Sinarlaut', 'Sukamanah', 'Tanjungsari', 'Wanasari', 'Wangunjaya']],
            ['kode' => '32.03.23', 'nama' => 'Cidaun', 'lat' => -7.4950, 'lng' => 107.3250, 'kelurahan' => [], 'desa' => ['Cibuluh', 'Cidamar', 'Cimaragang', 'Cisalak', 'Gelarpawitan', 'Gelarwangi', 'Jayapura', 'Karangwangi', 'Karyabakti', 'Kertajadi', 'Mekarjaya', 'Neglasari', 'Puncakbaru', 'Sukapura']],
            ['kode' => '32.03.24', 'nama' => 'Naringgul', 'lat' => -7.4250, 'lng' => 107.3850, 'kelurahan' => [], 'desa' => ['Balegede', 'Cinerang', 'Malati', 'Margasari', 'Mekarsari', 'Naringgul', 'Sukabakti', 'Sukamulya', 'Wanasari', 'Wangunjaya', 'Wangunsari']],
            ['kode' => '32.03.25', 'nama' => 'Campaka Mulya', 'lat' => -7.0550, 'lng' => 107.1550, 'kelurahan' => [], 'desa' => ['Campakamulya', 'Campakawarna', 'Cibanggala', 'Sukasirna', 'Sukabungah']],
            ['kode' => '32.03.26', 'nama' => 'Cikadu', 'lat' => -7.3650, 'lng' => 107.2550, 'kelurahan' => [], 'desa' => ['Cikadu', 'Cisaranten', 'Kalapanunggal', 'Mekarjaya', 'Mekarlaksana', 'Mekarwangi', 'Padaluyu', 'Sukaluyu', 'Sukamanah', 'Sukamulya']],
            ['kode' => '32.03.27', 'nama' => 'Gekbrong', 'lat' => -6.8850, 'lng' => 107.0550, 'kelurahan' => [], 'desa' => ['Bangbayang', 'Cikahuripan', 'Cikancana', 'Cintaasih', 'Gekbrong', 'Kebonpeuteuy', 'Songgom', 'Sukaratu']],
            ['kode' => '32.03.28', 'nama' => 'Cipanas', 'lat' => -6.7324, 'lng' => 107.0435, 'kelurahan' => [], 'desa' => ['Batulawang', 'Ciloto', 'Cimacan', 'Cipanas', 'Palasari', 'Sindangjaya', 'Sindanglaya']],
            ['kode' => '32.03.29', 'nama' => 'Cijati', 'lat' => -7.3450, 'lng' => 106.9450, 'kelurahan' => [], 'desa' => ['Bojonglarang', 'Caringin', 'Cibodas', 'Cijati', 'Padaasih', 'Parakantugu', 'Sinarbakti', 'Sukaluyu', 'Sukamahi', 'Sukamaju']],
            ['kode' => '32.03.30', 'nama' => 'Leles', 'lat' => -7.3750, 'lng' => 107.0250, 'kelurahan' => [], 'desa' => ['Karyamukti', 'Mandalawangi', 'Nagasari', 'Puncakwangi', 'Purabaya', 'Pusakasari', 'Sindangsari', 'Sirnasari', 'Sukajaya', 'Sukamulya', 'Sukasirna', 'Walahir']],
            ['kode' => '32.03.31', 'nama' => 'Haurwangi', 'lat' => -6.9500, 'lng' => 107.0700, 'kelurahan' => [], 'desa' => ['Cihea', 'Cipeuyeum', 'Haurwangi', 'Kertamukti', 'Kertasari', 'Mekarwangi', 'Ramasari', 'Sukatani']],
            ['kode' => '32.03.32', 'nama' => 'Pasirkuda', 'lat' => -7.1550, 'lng' => 107.2550, 'kelurahan' => [], 'desa' => ['Girijaya', 'Girimukti', 'Kalibaru', 'Karangjaya', 'Kubang', 'Mekarmulya', 'Padamulya', 'Pusakajaya', 'Simpang']],
        ];

        $templates = [
            ['nama' => 'Kantor Desa', 'kode' => 'KDS', 'kategori' => 'Bangunan', 'nilai' => 650_000_000, 'tahun' => 2017, 'status' => 'Baik'],
            ['nama' => 'Tanah Milik Desa', 'kode' => 'TNH', 'kategori' => 'Tanah', 'nilai' => 420_000_000, 'tahun' => 2015, 'status' => 'Baik'],
            ['nama' => 'Kendaraan Dinas Roda 2', 'kode' => 'KDR', 'kategori' => 'Kendaraan', 'nilai' => 19_500_000, 'tahun' => 2020, 'status' => 'Baik'],
            ['nama' => 'Saluran Drainase', 'kode' => 'INF', 'kategori' => 'Infrastruktur', 'nilai' => 215_000_000, 'tahun' => 2018, 'status' => 'Rusak'],
            ['nama' => 'Pos Kamling', 'kode' => 'BNG', 'kategori' => 'Bangunan', 'nilai' => 28_000_000, 'tahun' => 2019, 'status' => 'Baik'],
            ['nama' => 'Tanah Eks Bengkok', 'kode' => 'TNH', 'kategori' => 'Tanah', 'nilai' => 875_000_000, 'tahun' => 2015, 'status' => 'Baik'],
            ['nama' => 'Saluran Irigasi', 'kode' => 'INF', 'kategori' => 'Infrastruktur', 'nilai' => 320_000_000, 'tahun' => 2017, 'status' => 'Rusak'],
            ['nama' => 'Balai Pertemuan Warga', 'kode' => 'BNG', 'kategori' => 'Bangunan', 'nilai' => 185_000_000, 'tahun' => 2016, 'status' => 'Baik'],
            ['nama' => 'Komputer Sekretariat', 'kode' => 'PRL', 'kategori' => 'Peralatan', 'nilai' => 8_500_000, 'tahun' => 2020, 'status' => 'Baik'],
            ['nama' => 'Jalan Lingkungan', 'kode' => 'INF', 'kategori' => 'Infrastruktur', 'nilai' => 450_000_000, 'tahun' => 2019, 'status' => 'Rusak'],
            ['nama' => 'Ambulans Desa', 'kode' => 'KDR', 'kategori' => 'Kendaraan', 'nilai' => 185_000_000, 'tahun' => 2022, 'status' => 'Baik'],
            ['nama' => 'Gedung PAUD', 'kode' => 'BNG', 'kategori' => 'Bangunan', 'nilai' => 220_000_000, 'tahun' => 2019, 'status' => 'Baik'],
            ['nama' => 'Posyandu', 'kode' => 'BNG', 'kategori' => 'Bangunan', 'nilai' => 145_000_000, 'tahun' => 2018, 'status' => 'Baik'],
        ];

        $now = now();
        $asetBatch = [];
        $templateCount = count($templates);

        foreach ($kecamatans as $kIndex => $item) {
            $kec = Kecamatan::query()->updateOrCreate(
                ['kode' => $item['kode']],
                [
                    'nama' => $item['nama'],
                    'latitude' => $item['lat'],
                    'longitude' => $item['lng'],
                ]
            );

            $wilayahList = [];
            foreach ($item['kelurahan'] as $kel) {
                $wilayahList[] = ['nama' => $kel, 'tipe' => 'Kelurahan'];
            }
            foreach ($item['desa'] as $desaNama) {
                $wilayahList[] = ['nama' => $desaNama, 'tipe' => 'Desa'];
            }

            foreach ($wilayahList as $dIndex => $w) {
                $desa = Desa::query()->updateOrCreate(
                    ['kecamatan_id' => $kec->id, 'nama' => $w['nama']],
                    ['tipe' => $w['tipe']]
                );

                // Deterministic 5 to 8 assets per desa/kelurahan
                $seed = ($kIndex + 1) * 31 + ($dIndex + 1) * 17;
                $count = 5 + ($seed % 4);
                $kodeWilayah = str_replace('.', '', $item['kode']);

                for ($i = 0; $i < $count; $i++) {
                    $tpl = $templates[($seed + $i) % $templateCount];
                    $factor = 0.85 + (($seed + $i * 7) % 30) / 100;
                    $nilai = (int) round($tpl['nilai'] * $factor, -5);
                    $isRusak = (($seed + $i * 3) % 7) === 0;

                    $asetBatch[] = [
                        'kecamatan_id' => $kec->id,
                        'desa_id' => $desa->id,
                        'kode' => sprintf('%s-%s-%02d%02d', $tpl['kode'], $kodeWilayah, $dIndex + 1, $i + 1),
                        'nama' => $tpl['nama'].' '.$w['nama'],
                        'kategori' => $tpl['kategori'],
                        'nilai' => $nilai,
                        'tahun' => $tpl['tahun'] + (($seed + $i) % 5),
                        'status' => $isRusak ? 'Rusak' : 'Baik',
                        'keterangan' => 'Aset tercatat pada '.$w['tipe'].' '.$w['nama'].', Kec. '.$item['nama'],
                        'created_at' => $now,
                        'updated_at' => $now,
                    ];
                }
            }
        }

        if (Aset::query()->count() === 0) {
            foreach (array_chunk($asetBatch, 500) as $chunk) {
                Aset::query()->insert($chunk);
            }
        }
    }
}
