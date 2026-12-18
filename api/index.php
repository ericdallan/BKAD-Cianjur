<?php

declare(strict_types=1);

// Prevent PHP 8.5 deprecation notices from corrupting Inertia JSON/HTML responses on Vercel
error_reporting(E_ALL & ~E_DEPRECATED & ~E_USER_DEPRECATED);
ini_set('display_errors', '0');

use Illuminate\Contracts\Console\Kernel;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

// Ensure writable directories exist inside Vercel's ephemeral /tmp storage
$tmpDirs = [
    '/tmp/views',
    '/tmp/storage/app/public',
    '/tmp/storage/framework/cache/data',
    '/tmp/storage/framework/sessions',
    '/tmp/storage/framework/views',
    '/tmp/storage/logs',
];

foreach ($tmpDirs as $dir) {
    if (! is_dir($dir)) {
        mkdir($dir, 0755, true);
    }
}

// Trust HTTPS from Vercel edge proxy & auto-detect APP_URL on Vercel previews
if (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https') {
    $_SERVER['HTTPS'] = 'on';
    $_SERVER['SERVER_PORT'] = '443';
}

if (! getenv('APP_URL') && ! empty($_SERVER['HTTP_HOST'])) {
    $scheme = (($_SERVER['HTTPS'] ?? '') === 'on') ? 'https' : 'http';
    $detectedUrl = "{$scheme}://{$_SERVER['HTTP_HOST']}";
    putenv("APP_URL={$detectedUrl}");
    $_ENV['APP_URL'] = $detectedUrl;
    $_SERVER['APP_URL'] = $detectedUrl;
}

// Ephemeral preview-only fallback key if APP_KEY is not configured in Vercel Project Settings
if (! getenv('APP_KEY')) {
    $seed = (string) (getenv('VERCEL_PROJECT_ID') ?: ($_SERVER['HTTP_HOST'] ?? 'sibkat-cianjur-preview'));
    $previewKey = 'base64:'.base64_encode(hash('sha256', $seed.'|sibkat-preview', true));
    putenv("APP_KEY={$previewKey}");
    $_ENV['APP_KEY'] = $previewKey;
    $_SERVER['APP_KEY'] = $previewKey;
}

require __DIR__.'/../vendor/autoload.php';

/** @var \Illuminate\Foundation\Application $app */
$app = require_once __DIR__.'/../bootstrap/app.php';
$app->useStoragePath('/tmp/storage');

// Auto-initialize ephemeral SQLite preview DB on cold start when using preview sqlite mode
if (getenv('DB_CONNECTION') === 'sqlite') {
    $sqlitePath = getenv('DB_DATABASE') ?: '/tmp/database.sqlite';
    $lockFile = '/tmp/.sibkat_seeded';

    if (! file_exists($sqlitePath)) {
        touch($sqlitePath);
    }

    if (! file_exists($lockFile)) {
        $kernel = $app->make(Kernel::class);
        $kernel->call('migrate', ['--seed' => true, '--force' => true]);
        touch($lockFile);
    }
}

$app->handleRequest(Request::capture());
