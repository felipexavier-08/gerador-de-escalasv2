<?php
declare(strict_types=1);

require_once __DIR__ . '/../Models/EscalaModel.php';
require_once __DIR__ . '/../Services/EscalaService.php';

final class EscalaController
{
    public function index(): void
    {
        // View única: toda a lógica de exibição fica na view.
        // Endpoints AJAX ficam em EscalaService via scripts JS, mas podemos evoluir depois.
        $model = new EscalaModel();
        $service = new EscalaService($model);

        // Gera valores iniciais para a tela (mês/ano atuais)
        $data = $service->getInitialPageData();

        $viewPath = __DIR__ . '/../../views/gerar_escala.php';
        require $viewPath;
    }
}

