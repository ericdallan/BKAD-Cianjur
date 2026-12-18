<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Support\Facades\Session;

class CaptchaService
{
    private const SESSION_KEY = 'sibkat_aspirasi_captcha';

    /**
     * Generate a new math CAPTCHA challenge and store the expected answer in session.
     *
     * @return array{image: string, question_hint: string}
     */
    public function generate(): array
    {
        $left = random_int(2, 15);
        $right = random_int(1, 12);
        $isAddition = random_int(0, 1) === 1;

        if (! $isAddition && $left < $right) {
            [$left, $right] = [$right, $left];
        }

        $operator = $isAddition ? '+' : '-';
        $answer = $isAddition ? $left + $right : $left - $right;
        $expression = "{$left} {$operator} {$right} = ?";

        Session::put(self::SESSION_KEY, (string) $answer);

        return [
            'image' => $this->renderSvgDataUri($expression),
            'question_hint' => 'Hitung hasil operasi matematika pada gambar',
        ];
    }

    public function verify(?string $input): bool
    {
        $expected = Session::get(self::SESSION_KEY);

        if ($expected === null || $input === null) {
            return false;
        }

        $isValid = hash_equals((string) $expected, trim($input));

        if ($isValid) {
            Session::forget(self::SESSION_KEY);
        }

        return $isValid;
    }

    private function renderSvgDataUri(string $expression): string
    {
        $line1Y1 = random_int(6, 36);
        $line1Y2 = random_int(6, 36);
        $line2Y1 = random_int(6, 36);
        $line2Y2 = random_int(6, 36);
        $rotate = random_int(-4, 4);

        $svg = <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="170" height="44" viewBox="0 0 170 44">
  <rect width="170" height="44" rx="8" fill="#e8f5ee"/>
  <line x1="8" y1="{$line1Y1}" x2="162" y2="{$line1Y2}" stroke="#a8dfc0" stroke-width="2"/>
  <line x1="12" y1="{$line2Y1}" x2="158" y2="{$line2Y2}" stroke="#c8930a" stroke-width="1.2" opacity="0.5"/>
  <text x="85" y="29" text-anchor="middle" font-family="Consolas, monospace" font-size="21" font-weight="700" fill="#14532d" transform="rotate({$rotate} 85 22)" letter-spacing="2">{$expression}</text>
</svg>
SVG;

        return 'data:image/svg+xml;base64,'.base64_encode($svg);
    }
}
