<?php
declare(strict_types=1);

require_once __DIR__ . '/../../utils/Helpers.php';
require_once __DIR__ . '/../../utils/Validator.php';
require_once __DIR__ . '/../../utils/PDFGenerator.php';

final class EscalaService
{
    public function __construct(private EscalaModel $model)
    {
    }

    public function getInitialPageData(): array
    {
        $now = new DateTimeImmutable('now');
        return [
            'titulo' => '',
            'mes' => (int)$now->format('m'),
            'ano' => (int)$now->format('Y'),
            'secoes' => [
                'domingos' => 'DOMINGOS',
                'quartas' => 'QUARTAS-FEIRAS',
                'sabados' => 'SÁBADOS',
            ],
            'eventosExtras' => [],
        ];
    }

    public function calcularDatasGrupo(int $mes, int $ano): array
    {
        $periodStart = new DateTimeImmutable(sprintf('%04d-%02d-01', $ano, $mes));
        $periodEnd = $periodStart->modify('last day of this month');

        $domingos = [];
        $quartas = [];
        $sabados = [];

        for ($d = $periodStart; $d <= $periodEnd; $d = $d->modify('+1 day')) {
            $w = (int)$d->format('w'); // 0=Domingo ... 6=Sábado
            if ($w === 0) $domingos[] = $d->format('d/m/Y');
            if ($w === 3) $quartas[] = $d->format('d/m/Y'); // quarta = 3
            if ($w === 6) $sabados[] = $d->format('d/m/Y');
        }

        return [
            'domingos' => $domingos,
            'quartas' => $quartas,
            'sabados' => $sabados,
        ];
    }

    /**
     * @param array $intervalo ['nome'=>string,'data_inicial'=>string(dd/mm/YYYY),'data_final'=>string]
     * @return array list of date strings
     */
    public function calcularDatasEventoExtra(array $intervalo): array
    {
        $ini = Validator::parseBRDate($intervalo['data_inicial'] ?? '');
        $fim = Validator::parseBRDate($intervalo['data_final'] ?? '');

        if (!$ini || !$fim) {
            return [];
        }

        if ($ini > $fim) {
            [$ini, $fim] = [$fim, $ini];
        }

        $out = [];
        for ($d = $ini; $d <= $fim; $d = $d->modify('+1 day')) {
            $out[] = $d->format('d/m/Y');
        }
        return $out;
    }

    public function gerarPDF(string $html, array $meta = []): string
    {
        // Retorna caminho do arquivo temporário ou binary em implementação futura.
        return PDFGenerator::gerarPDFviaHeadless($html, $meta);
    }
}
