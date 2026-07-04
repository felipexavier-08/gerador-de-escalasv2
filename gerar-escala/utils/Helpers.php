<?php
declare(strict_types=1);

final class Helpers
{
    public static function e(string $v): string
    {
        return htmlspecialchars($v, ENT_QUOTES, 'UTF-8');
    }
}

