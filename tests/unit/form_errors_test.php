<?php

declare(strict_types=1);

test('form-errors escapa los mensajes, que llegan en texto plano desde el core 1.3', function (): void {
    $render = static function (?string $error, array $errors): string {
        ob_start();
        include __DIR__ . '/../../app/Views/components/form-errors.php';

        return (string) ob_get_clean();
    };

    $one = $render('<img src=x onerror=alert(1)>', []);
    assert_true(str_contains($one, '<p>&lt;img src=x onerror=alert(1)&gt;</p>'), $one);

    $many = $render(null, ['nombre' => ['<b>uno</b>'], 'slug' => ['"dos"']]);
    assert_true(str_contains($many, '<li>&lt;b&gt;uno&lt;/b&gt;</li>'), $many);
    assert_true(str_contains($many, '<li>&quot;dos&quot;</li>'), $many);
});
