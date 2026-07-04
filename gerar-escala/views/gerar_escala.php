<?php
declare(strict_types=1);

require_once __DIR__ . '/../utils/Helpers.php';

$titulo = $data['titulo'] ?? '';
$mes = (int)($data['mes'] ?? (int)date('n'));
$ano = (int)($data['ano'] ?? (int)date('Y'));
$secoes = $data['secoes'] ?? [];
$eventosExtras = $data['eventosExtras'] ?? [];

$secoesDom = $secoes['domingos'] ?? 'DOMINGOS';
$secoesQua = $secoes['quartas'] ?? 'QUARTAS-FEIRAS';
$secoesSab = $secoes['sabados'] ?? 'SÁBADOS';

$today = new DateTimeImmutable('now');
$minAno = (int)$today->format('Y') - 2;
$maxAno = (int)$today->format('Y') + 2;

$meses = [
    1 => 'Janeiro', 2 => 'Fevereiro', 3 => 'Março', 4 => 'Abril',
    5 => 'Maio', 6 => 'Junho', 7 => 'Julho', 8 => 'Agosto',
    9 => 'Setembro', 10 => 'Outubro', 11 => 'Novembro', 12 => 'Dezembro',
];
?>
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Gerador de Escalas</title>
  <link rel="stylesheet" href="assets/css/styles.css" />
  <script src="assets/js/app.js" defer></script>
</head>
<body>
  <div class="container">
    <header class="page-header">
      <h1>Gerador de Escalas</h1>
      <p class="subtitle">Preencha os dados abaixo e acompanhe a prévia em tempo real.</p>
    </header>

    <form id="escalaForm" onsubmit="return false;">
      <section class="card">
        <h2>Dados da Escala</h2>
        <div class="grid grid-3">
          <label>
            Título da Escala
            <input type="text" id="titulo" name="titulo" value="<?= Helpers::e($titulo) ?>" placeholder="Ex: ESCALA DE SONOPLASTIA" />
          </label>

          <label>
            Mês
            <select id="mes" name="mes">
              <?php foreach ($meses as $num => $nome): ?>
                <option value="<?= $num ?>" <?= $num === $mes ? 'selected' : '' ?>><?= Helpers::e($nome) ?></option>
              <?php endforeach; ?>
            </select>
          </label>

          <label>
            Ano
            <select id="ano" name="ano">
              <?php for ($y = $minAno; $y <= $maxAno; $y++): ?>
                <option value="<?= $y ?>" <?= $y === $ano ? 'selected' : '' ?>><?= $y ?></option>
              <?php endfor; ?>
            </select>
          </label>
        </div>
      </section>

      <section class="card">
        <h2>Títulos das Seções</h2>
        <div class="grid grid-3">
          <label>
            Domingos
            <input type="text" id="tituloDom" value="<?= Helpers::e($secoesDom) ?>" />
          </label>
          <label>
            Quartas-feiras
            <input type="text" id="tituloQua" value="<?= Helpers::e($secoesQua) ?>" />
          </label>
          <label>
            Sábados
            <input type="text" id="tituloSab" value="<?= Helpers::e($secoesSab) ?>" />
          </label>
        </div>
      </section>

      <section class="card">
        <h2>Responsáveis por Data</h2>
        <p class="hint">As datas são geradas automaticamente ao selecionar mês e ano.</p>

        <div class="form-secoes">
          <div class="form-grupo">
            <h3 id="formTituloDom"><?= Helpers::e($secoesDom) ?></h3>
            <table class="form-table">
              <thead><tr><th>Data</th><th>Responsável</th></tr></thead>
              <tbody id="formTbodyDomingos"></tbody>
            </table>
          </div>

          <div class="form-grupo">
            <h3 id="formTituloQua"><?= Helpers::e($secoesQua) ?></h3>
            <table class="form-table">
              <thead><tr><th>Data</th><th>Responsável</th></tr></thead>
              <tbody id="formTbodyQuartas"></tbody>
            </table>
          </div>

          <div class="form-grupo">
            <h3 id="formTituloSab"><?= Helpers::e($secoesSab) ?></h3>
            <table class="form-table">
              <thead><tr><th>Data</th><th>Responsável</th></tr></thead>
              <tbody id="formTbodySabados"></tbody>
            </table>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="row between">
          <div>
            <h2>Eventos Extras</h2>
            <p class="hint">Adicione eventos com intervalo de datas personalizado.</p>
          </div>
          <button type="button" id="btnAdicionarEvento" class="btn">+ Adicionar Evento</button>
        </div>
        <div id="eventosExtrasContainer" class="eventos"></div>
      </section>

      <section class="card no-print">
        <div class="row between">
          <div>
            <h2>Exportação</h2>
            <p class="hint">A prévia abaixo reflete exatamente o PDF e a impressão.</p>
          </div>
          <div class="actions">
            <button type="button" id="btnGerarPDF" class="btn primary">Gerar PDF</button>
            <button type="button" id="btnImprimir" class="btn">Imprimir</button>
          </div>
        </div>
      </section>
    </form>

    <section class="preview-wrapper no-print-label">
      <p class="preview-label no-print">Prévia da Escala</p>
      <section class="preview" id="preview">
        <div class="previewHeader">
          <div class="titulo" id="previewTitulo"><?= Helpers::e($titulo) ?></div>
          <div class="periodo" id="previewPeriodo">Período: <span id="previewMesAno"></span></div>
        </div>

        <div class="secoes">
          <div class="grupo">
            <h3 id="previewTituloDom"><?= Helpers::e($secoesDom) ?></h3>
            <table class="escala">
              <thead><tr><th class="colData">Data</th><th class="colResp">Responsável</th></tr></thead>
              <tbody id="tbodyDomingos"></tbody>
            </table>
          </div>

          <div class="grupo">
            <h3 id="previewTituloQua"><?= Helpers::e($secoesQua) ?></h3>
            <table class="escala">
              <thead><tr><th class="colData">Data</th><th class="colResp">Responsável</th></tr></thead>
              <tbody id="tbodyQuartas"></tbody>
            </table>
          </div>

          <div class="grupo">
            <h3 id="previewTituloSab"><?= Helpers::e($secoesSab) ?></h3>
            <table class="escala">
              <thead><tr><th class="colData">Data</th><th class="colResp">Responsável</th></tr></thead>
              <tbody id="tbodySabados"></tbody>
            </table>
          </div>
        </div>

        <div class="extras" id="previewExtras"></div>
      </section>
    </section>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js"></script>
  <script>
    window.__ESCALA_BOOT__ = {
      titulo: <?= json_encode($titulo, JSON_UNESCAPED_UNICODE) ?>,
      mes: <?= (int)$mes ?>,
      ano: <?= (int)$ano ?>,
      secoes: {
        dom: <?= json_encode($secoesDom, JSON_UNESCAPED_UNICODE) ?>,
        qua: <?= json_encode($secoesQua, JSON_UNESCAPED_UNICODE) ?>,
        sab: <?= json_encode($secoesSab, JSON_UNESCAPED_UNICODE) ?>
      },
      eventosExtras: <?= json_encode($eventosExtras, JSON_UNESCAPED_UNICODE) ?>
    };
  </script>
</body>
</html>
