<?php

declare(strict_types=1);

use App\Http\Controllers\Admin\AsetController as AdminAsetController;
use App\Http\Controllers\Admin\AsetImportController as AdminAsetImportController;
use App\Http\Controllers\Admin\AsetMaintenanceController as AdminAsetMaintenanceController;
use App\Http\Controllers\Admin\AspirasiController as AdminAspirasiController;
use App\Http\Controllers\Admin\AuditLogController as AdminAuditLogController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\DesaController as AdminDesaController;
use App\Http\Controllers\Admin\KecamatanController as AdminKecamatanController;
use App\Http\Controllers\Admin\MailSettingController as AdminMailSettingController;
use App\Http\Controllers\Admin\ReportController as AdminReportController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\Portal\AspirasiController;
use App\Http\Controllers\Portal\LaporanController;
use App\Http\Controllers\Portal\PetaController;
use App\Http\Controllers\Portal\StatistikController;
use Illuminate\Support\Facades\Route;

// ============================================================
// PUBLIC PORTAL - SIBKAT CIANJUR
// ============================================================
Route::get('/', [PetaController::class, 'index'])->name('home');
Route::get('/peta/kecamatan/{kecamatan}', [PetaController::class, 'kecamatanDetail'])->name('portal.peta.kecamatan');
Route::get('/peta/desa/{desa}', [PetaController::class, 'desaDetail'])->name('portal.peta.desa');

Route::get('/statistik', [StatistikController::class, 'index'])->name('portal.statistik');

Route::get('/laporan', [LaporanController::class, 'index'])->name('portal.laporan');
Route::get('/laporan/export/json', [LaporanController::class, 'exportJson'])->name('portal.laporan.export.json');
Route::get('/laporan/export/csv', [LaporanController::class, 'exportCsv'])->name('portal.laporan.export.csv');

Route::get('/aspirasi', [AspirasiController::class, 'index'])->name('portal.aspirasi.index');
Route::get('/aspirasi/captcha/refresh', [AspirasiController::class, 'refreshCaptcha'])
    ->middleware('throttle:20,1')
    ->name('portal.aspirasi.captcha');
Route::post('/aspirasi', [AspirasiController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('portal.aspirasi.store');

// ============================================================
// ADMIN DASHBOARD (BKAD CIANJUR)
// ============================================================
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::prefix('admin')->name('admin.')->group(function () {
        // Master Wilayah (Super Admin & Admin BKAD)
        Route::middleware('role:super_admin,admin_bkad')->group(function () {
            Route::get('/kecamatans', [AdminKecamatanController::class, 'index'])->name('kecamatans.index');
            Route::post('/kecamatans', [AdminKecamatanController::class, 'store'])->name('kecamatans.store');
            Route::put('/kecamatans/{kecamatan}', [AdminKecamatanController::class, 'update'])->name('kecamatans.update');
            Route::delete('/kecamatans/{kecamatan}', [AdminKecamatanController::class, 'destroy'])->name('kecamatans.destroy');

            Route::get('/desas', [AdminDesaController::class, 'index'])->name('desas.index');
            Route::post('/desas', [AdminDesaController::class, 'store'])->name('desas.store');
            Route::put('/desas/{desa}', [AdminDesaController::class, 'update'])->name('desas.update');
            Route::delete('/desas/{desa}', [AdminDesaController::class, 'destroy'])->name('desas.destroy');

            Route::get('/audit-logs', [AdminAuditLogController::class, 'index'])->name('audit-logs.index');
        });

        // Pengelolaan Aset, Maintenance, Aspirasi & Laporan (All admin roles; operator_kecamatan scoped)
        Route::get('/asets', [AdminAsetController::class, 'index'])->name('asets.index');
        Route::post('/asets', [AdminAsetController::class, 'store'])->name('asets.store');
        Route::put('/asets/{aset}', [AdminAsetController::class, 'update'])->name('asets.update');
        Route::delete('/asets/{aset}', [AdminAsetController::class, 'destroy'])->name('asets.destroy');
        Route::get('/asets/import/template', [AdminAsetImportController::class, 'downloadTemplate'])->name('asets.import.template');
        Route::post('/asets/import', [AdminAsetImportController::class, 'import'])->name('asets.import');

        Route::get('/maintenances', [AdminAsetMaintenanceController::class, 'index'])->name('maintenances.index');
        Route::get('/maintenances/desa/{desa}/asets', [AdminAsetMaintenanceController::class, 'asetsByDesa'])->name('maintenances.desa-asets');
        Route::post('/maintenances', [AdminAsetMaintenanceController::class, 'store'])->name('maintenances.store');
        Route::put('/maintenances/{maintenance}', [AdminAsetMaintenanceController::class, 'update'])->name('maintenances.update');
        Route::delete('/maintenances/{maintenance}', [AdminAsetMaintenanceController::class, 'destroy'])->name('maintenances.destroy');

        Route::get('/aspirasis', [AdminAspirasiController::class, 'index'])->name('aspirasis.index');
        Route::put('/aspirasis/{aspirasi}', [AdminAspirasiController::class, 'update'])->name('aspirasis.update');
        Route::delete('/aspirasis/{aspirasi}', [AdminAspirasiController::class, 'destroy'])->name('aspirasis.destroy');

        Route::get('/reports', [AdminReportController::class, 'index'])->name('reports.index');
        Route::get('/reports/export/rekap-csv', [AdminReportController::class, 'exportRekapCsv'])->name('reports.export.rekap-csv');
        Route::get('/reports/export/aset-csv', [AdminReportController::class, 'exportAsetCsv'])->name('reports.export.aset-csv');
        Route::get('/reports/export/maintenance-csv', [AdminReportController::class, 'exportMaintenanceCsv'])->name('reports.export.maintenance-csv');

        // Super Admin only: User Management & Mail Settings
        Route::middleware('role:super_admin')->group(function () {
            Route::get('/users', [AdminUserController::class, 'index'])->name('users.index');
            Route::post('/users', [AdminUserController::class, 'store'])->name('users.store');
            Route::put('/users/{user}', [AdminUserController::class, 'update'])->name('users.update');
            Route::delete('/users/{user}', [AdminUserController::class, 'destroy'])->name('users.destroy');

            Route::get('/mail-settings', [AdminMailSettingController::class, 'index'])->name('mail-settings.index');
            Route::put('/mail-settings/smtp', [AdminMailSettingController::class, 'updateSmtp'])->name('mail-settings.smtp');
            Route::put('/mail-settings/templates/{template}', [AdminMailSettingController::class, 'updateTemplate'])->name('mail-settings.templates.update');
            Route::post('/mail-settings/test', [AdminMailSettingController::class, 'sendTest'])->name('mail-settings.test');
        });
    });
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
