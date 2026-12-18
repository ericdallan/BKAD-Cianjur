<?php

declare(strict_types=1);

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

// Trust HTTPS from Vercel edge proxy
if (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https') {
    $_SERVER['HTTPS'] = 'on';
    $_SERVER['SERVER_PORT'] = '443';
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
