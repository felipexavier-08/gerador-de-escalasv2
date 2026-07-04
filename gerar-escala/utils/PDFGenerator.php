<?php
declare(strict_types=1);

final class PDFGenerator
{
    /**
     * Implementação simplificada/placeholder.
     * Para manter formatação idêntica à prévia, a estratégia mais comum é:
     * - gerar PDF no browser usando html2pdf / html2canvas.
     * 
     * Como este projeto foi iniciado sem dependências, deixamos esta função como fallback.
     */
    public static function gerarPDFviaHeadless(string $html, array $meta = []): string
    {
        // Fallback: salva um HTML temporário para depuração.
        $dir = sys_get_temp_dir();
        $file = $dir . '/escala_' . ($meta['hash'] ?? uniqid()) . '.html';
        file_put_contents($file, $html);
        return $file;
    }
}

