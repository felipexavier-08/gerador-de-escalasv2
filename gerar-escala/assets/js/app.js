(() => {
  'use strict';

  const boot = window.__ESCALA_BOOT__ || {};
  const $ = (sel) => document.querySelector(sel);

  const MONTHS = {
    1: 'Janeiro', 2: 'Fevereiro', 3: 'Março', 4: 'Abril',
    5: 'Maio', 6: 'Junho', 7: 'Julho', 8: 'Agosto',
    9: 'Setembro', 10: 'Outubro', 11: 'Novembro', 12: 'Dezembro',
  };

  const els = {
    titulo: $('#titulo'),
    mes: $('#mes'),
    ano: $('#ano'),
    tituloDom: $('#tituloDom'),
    tituloQua: $('#tituloQua'),
    tituloSab: $('#tituloSab'),

    formTituloDom: $('#formTituloDom'),
    formTituloQua: $('#formTituloQua'),
    formTituloSab: $('#formTituloSab'),
    formTbodyDomingos: $('#formTbodyDomingos'),
    formTbodyQuartas: $('#formTbodyQuartas'),
    formTbodySabados: $('#formTbodySabados'),

    previewTitulo: $('#previewTitulo'),
    previewMesAno: $('#previewMesAno'),
    previewTituloDom: $('#previewTituloDom'),
    previewTituloQua: $('#previewTituloQua'),
    previewTituloSab: $('#previewTituloSab'),
    tbodyDomingos: $('#tbodyDomingos'),
    tbodyQuartas: $('#tbodyQuartas'),
    tbodySabados: $('#tbodySabados'),

    eventosExtrasContainer: $('#eventosExtrasContainer'),
    previewExtras: $('#previewExtras'),

    btnAdicionarEvento: $('#btnAdicionarEvento'),
    btnGerarPDF: $('#btnGerarPDF'),
    btnImprimir: $('#btnImprimir'),
  };

  const state = {
    respDom: new Map(),
    respQua: new Map(),
    respSab: new Map(),
    extraEventos: [],
  };

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function getMonthLabel(mes) {
    return MONTHS[Number(mes)] || String(mes);
  }

  function gerarDatasMes(mes, ano) {
    const start = new Date(ano, mes - 1, 1);
    const end = new Date(ano, mes, 0);
    const dom = [];
    const qua = [];
    const sab = [];

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const w = d.getDay();
      const br = `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
      if (w === 0) dom.push(br);
      if (w === 3) qua.push(br);
      if (w === 6) sab.push(br);
    }

    return { dom, qua, sab };
  }

  function parseBRDate(s) {
    s = (s || '').trim();
    const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!m) return null;
    const dd = Number(m[1]);
    const mm = Number(m[2]);
    const yyyy = Number(m[3]);
    const dt = new Date(yyyy, mm - 1, dd);
    if (dt.getFullYear() !== yyyy || dt.getMonth() !== mm - 1 || dt.getDate() !== dd) return null;
    dt.setHours(12, 0, 0, 0);
    return dt;
  }

  function expandRange(brIni, brFim) {
    const i = parseBRDate(brIni);
    const f = parseBRDate(brFim);
    if (!i || !f) return [];
    const start = i <= f ? i : f;
    const end = i <= f ? f : i;
    const out = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      out.push(`${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`);
    }
    return out;
  }

  function renderFormTable(tbody, dates, stateMap) {
    tbody.innerHTML = '';
    const frag = document.createDocumentFragment();

    dates.forEach((dt) => {
      const tr = document.createElement('tr');

      const tdData = document.createElement('td');
      tdData.className = 'colData';
      tdData.textContent = dt;

      const tdResp = document.createElement('td');
      tdResp.className = 'colResp';

      const input = document.createElement('input');
      input.type = 'text';
      input.value = stateMap.get(dt) || '';
      input.placeholder = 'Responsável';
      input.addEventListener('input', () => {
        const val = input.value;
        if (val.trim() === '') {
          stateMap.delete(dt);
        } else {
          stateMap.set(dt, val);
        }
        syncPreviewTables();
      });

      tdResp.appendChild(input);
      tr.appendChild(tdData);
      tr.appendChild(tdResp);
      frag.appendChild(tr);
    });

    tbody.appendChild(frag);
  }

  function renderPreviewRow(tbody, dt, responsavel) {
    const tr = document.createElement('tr');
    const tdData = document.createElement('td');
    tdData.className = 'colData';
    tdData.textContent = dt;

    const tdResp = document.createElement('td');
    tdResp.className = 'colResp';
    tdResp.textContent = responsavel || '';

    tr.appendChild(tdData);
    tr.appendChild(tdResp);
    tbody.appendChild(tr);
  }

  function syncPreviewTables() {
    const { dom, qua, sab } = gerarDatasMes(Number(els.mes.value), Number(els.ano.value));

    els.tbodyDomingos.innerHTML = '';
    els.tbodyQuartas.innerHTML = '';
    els.tbodySabados.innerHTML = '';

    dom.forEach((dt) => renderPreviewRow(els.tbodyDomingos, dt, state.respDom.get(dt)));
    qua.forEach((dt) => renderPreviewRow(els.tbodyQuartas, dt, state.respQua.get(dt)));
    sab.forEach((dt) => renderPreviewRow(els.tbodySabados, dt, state.respSab.get(dt)));
  }

  function updateHeaderPreview() {
    const mes = Number(els.mes.value);
    const ano = Number(els.ano.value);

    els.previewTitulo.textContent = els.titulo.value;
    els.previewMesAno.textContent = `${getMonthLabel(mes)} / ${ano}`;

    els.previewTituloDom.textContent = els.tituloDom.value;
    els.previewTituloQua.textContent = els.tituloQua.value;
    els.previewTituloSab.textContent = els.tituloSab.value;

    els.formTituloDom.textContent = els.tituloDom.value;
    els.formTituloQua.textContent = els.tituloQua.value;
    els.formTituloSab.textContent = els.tituloSab.value;
  }

  function rebuildDateTables() {
    const mes = Number(els.mes.value);
    const ano = Number(els.ano.value);
    const { dom, qua, sab } = gerarDatasMes(mes, ano);

    const validDom = new Set(dom);
    const validQua = new Set(qua);
    const validSab = new Set(sab);

    for (const key of [...state.respDom.keys()]) {
      if (!validDom.has(key)) state.respDom.delete(key);
    }
    for (const key of [...state.respQua.keys()]) {
      if (!validQua.has(key)) state.respQua.delete(key);
    }
    for (const key of [...state.respSab.keys()]) {
      if (!validSab.has(key)) state.respSab.delete(key);
    }

    renderFormTable(els.formTbodyDomingos, dom, state.respDom);
    renderFormTable(els.formTbodyQuartas, qua, state.respQua);
    renderFormTable(els.formTbodySabados, sab, state.respSab);
    syncPreviewTables();
  }

  function rebuildExtrasPreview() {
    els.previewExtras.innerHTML = '';

    state.extraEventos.forEach((ev) => {
      if (!ev.nome && (!ev.datas || ev.datas.length === 0)) return;

      const block = document.createElement('div');
      block.className = 'extra-block';

      const title = document.createElement('div');
      title.className = 'extra-title';
      title.textContent = ev.nome || 'Evento';

      const table = document.createElement('table');
      table.className = 'escala';

      const thead = document.createElement('thead');
      thead.innerHTML = '<tr><th class="colData">Data</th><th class="colResp">Responsável</th></tr>';

      const tbody = document.createElement('tbody');
      (ev.datas || []).forEach((dt) => {
        const tr = document.createElement('tr');
        const tdData = document.createElement('td');
        tdData.className = 'colData';
        tdData.textContent = dt;

        const tdResp = document.createElement('td');
        tdResp.className = 'colResp';
        tdResp.textContent = (ev.responsaveis && ev.responsaveis[dt]) ? ev.responsaveis[dt] : '';

        tr.appendChild(tdData);
        tr.appendChild(tdResp);
        tbody.appendChild(tr);
      });

      table.appendChild(thead);
      table.appendChild(tbody);
      block.appendChild(title);
      block.appendChild(table);
      els.previewExtras.appendChild(block);
    });
  }

  function createExtraBlock(evento, idx) {
    const wrap = document.createElement('div');
    wrap.className = 'event';
    wrap.dataset.idx = String(idx);

    const head = document.createElement('div');
    head.className = 'event-head';

    const titleLabel = document.createElement('span');
    titleLabel.className = 'event-label';
    titleLabel.textContent = evento.nome ? evento.nome : `Evento ${idx + 1}`;

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove';
    remove.textContent = 'Remover';
    remove.addEventListener('click', () => {
      state.extraEventos.splice(idx, 1);
      rebuildExtrasUI();
    });

    head.appendChild(titleLabel);
    head.appendChild(remove);

    const grid = document.createElement('div');
    grid.className = 'grid';

    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.value = evento.nome || '';
    nameInput.placeholder = 'Nome do evento';
    nameInput.addEventListener('input', () => {
      state.extraEventos[idx].nome = nameInput.value;
      titleLabel.textContent = nameInput.value || `Evento ${idx + 1}`;
      rebuildExtrasPreview();
    });

    const dateIni = document.createElement('input');
    dateIni.type = 'text';
    dateIni.value = evento.dataInicial || '';
    dateIni.placeholder = 'dd/mm/aaaa';
    dateIni.maxLength = 10;

    const dateFim = document.createElement('input');
    dateFim.type = 'text';
    dateFim.value = evento.dataFinal || '';
    dateFim.placeholder = 'dd/mm/aaaa';
    dateFim.maxLength = 10;

    function recomputeDates() {
      state.extraEventos[idx].dataInicial = dateIni.value;
      state.extraEventos[idx].dataFinal = dateFim.value;

      const oldResp = state.extraEventos[idx].responsaveis || {};
      const datas = expandRange(dateIni.value, dateFim.value);
      const newResp = {};

      datas.forEach((dt) => {
        newResp[dt] = oldResp[dt] || '';
      });

      state.extraEventos[idx].datas = datas;
      state.extraEventos[idx].responsaveis = newResp;

      rebuildExtraDatesOnly(idx);
      rebuildExtrasPreview();
    }

    dateIni.addEventListener('change', recomputeDates);
    dateFim.addEventListener('change', recomputeDates);
    dateIni.addEventListener('blur', recomputeDates);
    dateFim.addEventListener('blur', recomputeDates);

    const labelNome = document.createElement('label');
    labelNome.textContent = 'Nome do evento';
    labelNome.appendChild(nameInput);

    const labelIni = document.createElement('label');
    labelIni.textContent = 'Data inicial';
    labelIni.appendChild(dateIni);

    const labelFim = document.createElement('label');
    labelFim.textContent = 'Data final';
    labelFim.appendChild(dateFim);

    grid.appendChild(labelNome);
    grid.appendChild(labelIni);
    grid.appendChild(labelFim);

    wrap.appendChild(head);
    wrap.appendChild(grid);

    const respWrap = document.createElement('div');
    respWrap.className = 'responsaveis';
    respWrap.dataset.respWrap = String(idx);

    wrap.appendChild(respWrap);
    renderExtraDates(respWrap, evento, idx);

    return wrap;
  }

  function renderExtraDates(container, evento, idx) {
    container.innerHTML = '';
    const datas = evento.datas || [];

    if (datas.length === 0) {
      const p = document.createElement('p');
      p.className = 'hint-inline';
      p.textContent = 'Informe o intervalo de datas para gerar os responsáveis.';
      container.appendChild(p);
      return;
    }

    datas.forEach((dt) => {
      const row = document.createElement('div');
      row.className = 'rowDate';

      const d = document.createElement('div');
      d.className = 'd';
      d.textContent = dt;

      const input = document.createElement('input');
      input.type = 'text';
      input.value = (evento.responsaveis && evento.responsaveis[dt]) ? evento.responsaveis[dt] : '';
      input.placeholder = 'Responsável';
      input.addEventListener('input', () => {
        if (!state.extraEventos[idx].responsaveis) {
          state.extraEventos[idx].responsaveis = {};
        }
        state.extraEventos[idx].responsaveis[dt] = input.value;
        rebuildExtrasPreview();
      });

      row.appendChild(d);
      row.appendChild(input);
      container.appendChild(row);
    });
  }

  function rebuildExtraDatesOnly(idx) {
    const wrap = els.eventosExtrasContainer.querySelector(`.event[data-idx="${idx}"]`);
    if (!wrap) return;
    const respWrap = wrap.querySelector('[data-resp-wrap]');
    if (respWrap) {
      renderExtraDates(respWrap, state.extraEventos[idx], idx);
    }
  }

  function rebuildExtrasUI() {
    els.eventosExtrasContainer.innerHTML = '';
    state.extraEventos.forEach((ev, idx) => {
      els.eventosExtrasContainer.appendChild(createExtraBlock(ev, idx));
    });
    rebuildExtrasPreview();
  }

  function addEmptyExtra() {
    state.extraEventos.push({
      nome: '',
      dataInicial: '',
      dataFinal: '',
      datas: [],
      responsaveis: {},
    });
    rebuildExtrasUI();
  }

  function updateAll() {
    updateHeaderPreview();
    rebuildDateTables();
    rebuildExtrasPreview();
  }

  function buildPdfFilename() {
    const titulo = (els.titulo.value || 'escala')
      .trim()
      .replace(/\s+/g, '_')
      .replace(/[^\w-]/g, '')
      .toLowerCase() || 'escala';
    const mes = pad2(Number(els.mes.value));
    const ano = els.ano.value;
    return `${titulo}_${mes}_${ano}.pdf`;
  }

  function getJsPDF() {
    if (window.jspdf && window.jspdf.jsPDF) return window.jspdf.jsPDF;
    if (window.jsPDF) return window.jsPDF;
    return null;
  }

  function ensurePdfSpace(doc, y, neededHeight, pageHeight, margin) {
    if (y + neededHeight <= pageHeight - margin) return y;
    doc.addPage();
    return margin;
  }

  function drawPdfTable(doc, title, rows, y, sizes) {
    const { margin, pageWidth, pageHeight } = sizes;
    const tableWidth = pageWidth - (margin * 2);
    const dateWidth = 180;
    const respWidth = tableWidth - dateWidth;
    const rowPadX = 8;
    const lineHeight = 11;
    const headerHeight = 22;
    const minRowHeight = 22;

    y = ensurePdfSpace(doc, y, 54, pageHeight, margin);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(11, 18, 32);
    doc.text(String(title || '').toUpperCase(), margin, y);
    y += 14;

    y = ensurePdfSpace(doc, y, headerHeight, pageHeight, margin);
    doc.setFillColor(242, 245, 255);
    doc.setDrawColor(210, 214, 224);
    doc.rect(margin, y, dateWidth, headerHeight, 'FD');
    doc.rect(margin + dateWidth, y, respWidth, headerHeight, 'FD');
    doc.setFontSize(8);
    doc.text('DATA', margin + (dateWidth / 2), y + 14, { align: 'center' });
    doc.text('RESPONSÁVEL', margin + dateWidth + (respWidth / 2), y + 14, { align: 'center' });
    y += headerHeight;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);

    rows.forEach((row) => {
      const dateText = String(row.data || '');
      const respLines = doc.splitTextToSize(String(row.responsavel || ''), respWidth - (rowPadX * 2));
      const rowHeight = Math.max(minRowHeight, (respLines.length * lineHeight) + 10);

      y = ensurePdfSpace(doc, y, rowHeight + headerHeight, pageHeight, margin);
      doc.setDrawColor(225, 225, 225);
      doc.rect(margin, y, dateWidth, rowHeight);
      doc.rect(margin + dateWidth, y, respWidth, rowHeight);
      doc.text(dateText, margin + rowPadX, y + 15);
      doc.text(respLines, margin + dateWidth + rowPadX, y + 15);
      y += rowHeight;
    });

    return y + 16;
  }

  async function gerarPDF() {
    const JsPDF = getJsPDF();
    if (!JsPDF) {
      window.print();
      return;
    }

    els.btnGerarPDF.disabled = true;
    els.btnGerarPDF.textContent = 'Gerando...';

    try {
      const doc = new JsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 36;
      const sizes = { margin, pageWidth, pageHeight };
      const mes = Number(els.mes.value);
      const ano = Number(els.ano.value);
      const datas = gerarDatasMes(mes, ano);
      let y = margin;

      doc.setTextColor(11, 18, 32);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text(els.titulo.value.trim() || 'ESCALA', pageWidth / 2, y, { align: 'center' });
      y += 18;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(70, 80, 106);
      doc.text(`Período: ${getMonthLabel(mes)} / ${ano}`, pageWidth / 2, y, { align: 'center' });
      y += 30;

      y = drawPdfTable(doc, els.tituloDom.value, datas.dom.map((data) => ({
        data,
        responsavel: state.respDom.get(data) || '',
      })), y, sizes);

      y = drawPdfTable(doc, els.tituloQua.value, datas.qua.map((data) => ({
        data,
        responsavel: state.respQua.get(data) || '',
      })), y, sizes);

      y = drawPdfTable(doc, els.tituloSab.value, datas.sab.map((data) => ({
        data,
        responsavel: state.respSab.get(data) || '',
      })), y, sizes);

      state.extraEventos.forEach((ev) => {
        if (!ev.nome && (!ev.datas || ev.datas.length === 0)) return;

        y = drawPdfTable(doc, ev.nome || 'Evento', (ev.datas || []).map((data) => ({
          data,
          responsavel: ev.responsaveis && ev.responsaveis[data] ? ev.responsaveis[data] : '',
        })), y, sizes);
      });

      doc.save(buildPdfFilename());
    } catch (error) {
      console.error(error);
      alert('Não foi possível gerar o PDF. Tente novamente.');
    } finally {
      els.btnGerarPDF.disabled = false;
      els.btnGerarPDF.textContent = 'Gerar PDF';
    }
  }

  function imprimir() {
    window.print();
  }

  if (typeof boot.titulo === 'string') els.titulo.value = boot.titulo;
  if (boot.mes) els.mes.value = String(boot.mes);
  if (boot.ano) els.ano.value = String(boot.ano);
  if (boot.secoes) {
    if (boot.secoes.dom) els.tituloDom.value = boot.secoes.dom;
    if (boot.secoes.qua) els.tituloQua.value = boot.secoes.qua;
    if (boot.secoes.sab) els.tituloSab.value = boot.secoes.sab;
  }
  state.extraEventos = Array.isArray(boot.eventosExtras) ? boot.eventosExtras : [];

  els.mes.addEventListener('change', updateAll);
  els.ano.addEventListener('change', updateAll);
  els.titulo.addEventListener('input', updateHeaderPreview);
  els.tituloDom.addEventListener('input', updateHeaderPreview);
  els.tituloQua.addEventListener('input', updateHeaderPreview);
  els.tituloSab.addEventListener('input', updateHeaderPreview);

  els.btnAdicionarEvento.addEventListener('click', addEmptyExtra);
  els.btnGerarPDF.addEventListener('click', gerarPDF);
  els.btnImprimir.addEventListener('click', imprimir);

  updateAll();
  rebuildExtrasUI();
})();
