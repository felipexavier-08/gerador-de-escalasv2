<?php
declare(strict_types=1);

final class Validator
{
    public static function parseBRDate(string $br): ?DateTimeImmutable
    {
        $br = trim($br);
        if ($br === '') return null;

        $parts = preg_split('/\//', $br);
        if (!$parts || count($parts) !== 3) return null;

        [$dd, $mm, $yyyy] = $parts;
        if (!ctype_digit($dd) || !ctype_digit($mm) || !ctype_digit($yyyy)) return null;

        $yyyy = (int)$yyyy;
        $mm = (int)$mm;
        $dd = (int)$dd;

        if (!checkdate($mm, $dd, $yyyy)) return null;

        return new DateTimeImmutable(sprintf('%04d-%02d-%02d', $yyyy, $mm, $dd));
    }
}

