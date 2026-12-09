/* =========================================================
   Tabla con buscador, orden y paginación (reemplaza a DataTables)
   columns: [{ title, sortable, value(row) -> texto/numero, render(row) -> html }]
   ========================================================= */
class SimpleTable {
  constructor(host, options) {
    this.host = host;
    this.columns = options.columns;
    this.rows = options.rows || [];
    this.emptyText = options.emptyText || 'No hay datos disponibles en la tabla';
    this.pageSize = 10;
    this.page = 1;
    this.search = '';
    this.sortIndex = options.sortIndex == null ? 0 : options.sortIndex;
    this.sortDir = 'asc';
    this.build();
    this.update();
  }

  setRows(rows) { this.rows = rows; this.update(); }

  build() {
    this.host.innerHTML =
      '<div class="dt-top">' +
        '<label>Mostrar<select data-role="size"><option>10</option><option>25</option><option>50</option><option>100</option></select>entradas</label>' +
        '<label>Buscar:<input type="search" data-role="search" aria-label="Buscar"></label>' +
      '</div>' +
      '<div class="dt-wrap"><table class="dt"><thead></thead><tbody></tbody></table></div>' +
      '<div class="dt-bottom"><div data-role="info"></div><div class="dt-pager" data-role="pager"></div></div>';

    const self = this;
    this.thead = this.host.querySelector('thead');
    this.tbody = this.host.querySelector('tbody');
    this.infoEl = this.host.querySelector('[data-role="info"]');
    this.pagerEl = this.host.querySelector('[data-role="pager"]');

    this.host.querySelector('[data-role="size"]').addEventListener('change', function (e) {
      self.pageSize = Number(e.target.value); self.page = 1; self.update();
    });
    this.host.querySelector('[data-role="search"]').addEventListener('input', function (e) {
      self.search = e.target.value.trim().toLowerCase(); self.page = 1; self.update();
    });
    this.thead.addEventListener('click', function (e) {
      const th = e.target.closest('th[data-col]');
      if (!th) return;
      const i = Number(th.dataset.col);
      if (!self.columns[i].sortable) return;
      if (self.sortIndex === i) self.sortDir = self.sortDir === 'asc' ? 'desc' : 'asc';
      else { self.sortIndex = i; self.sortDir = 'asc'; }
      self.update();
    });
    this.pagerEl.addEventListener('click', function (e) {
      const b = e.target.closest('button[data-page]');
      if (!b || b.disabled) return;
      self.page = Number(b.dataset.page); self.update();
    });
  }

  text(col, row) {
    const v = col.value ? col.value(row) : '';
    return v == null ? '' : String(v);
  }

  filtered() {
    const q = this.search;
    if (!q) return this.rows.slice();
    const cols = this.columns.filter(c => c.value);
    return this.rows.filter(r => cols.some(c => this.text(c, r).toLowerCase().indexOf(q) !== -1));
  }

  sorted(list) {
    const col = this.columns[this.sortIndex];
    if (!col || !col.sortable) return list;
    const dir = this.sortDir === 'asc' ? 1 : -1;
    return list.sort((a, b) =>
      dir * this.text(col, a).localeCompare(this.text(col, b), 'es', { numeric: true, sensitivity: 'base' }));
  }

  update() {
    const self = this;
    // Cabecera
    this.thead.innerHTML = '<tr>' + this.columns.map(function (c, i) {
      let cls = c.sortable ? 'sortable' : '';
      if (c.sortable && self.sortIndex === i) cls += self.sortDir === 'asc' ? ' sort-asc' : ' sort-desc';
      return '<th data-col="' + i + '" class="' + cls + '"' +
        (c.sortable ? ' aria-sort="' + (self.sortIndex === i ? (self.sortDir === 'asc' ? 'ascending' : 'descending') : 'none') + '"' : '') +
        '>' + UI.esc(c.title) + '</th>';
    }).join('') + '</tr>';

    // Datos
    const list = this.sorted(this.filtered());
    const total = list.length;
    const pages = Math.max(1, Math.ceil(total / this.pageSize));
    if (this.page > pages) this.page = pages;
    const start = (this.page - 1) * this.pageSize;
    const slice = list.slice(start, start + this.pageSize);

    if (!slice.length) {
      const msg = this.rows.length ? 'No se encontraron registros coincidentes en la tabla' : this.emptyText;
      this.tbody.innerHTML = '<tr><td class="empty" colspan="' + this.columns.length + '">' + UI.esc(msg) + '</td></tr>';
    } else {
      this.tbody.innerHTML = slice.map(function (row) {
        return '<tr>' + self.columns.map(function (c) {
          const html = c.render ? c.render(row) : UI.esc(self.text(c, row));
          return '<td' + (c.className ? ' class="' + c.className + '"' : '') + '>' + html + '</td>';
        }).join('') + '</tr>';
      }).join('');
    }

    // Información
    this.infoEl.textContent = total
      ? 'Mostrando ' + (start + 1) + ' a ' + (start + slice.length) + ' de ' + total + ' entradas' +
        (this.rows.length !== total ? ' (Filtrado de ' + this.rows.length + ' entradas totales)' : '')
      : 'Mostrando 0 a 0 de 0 entradas';

    this.renderPager(pages);
  }

  renderPager(pages) {
    const cur = this.page;
    const nums = [];
    for (let p = 1; p <= pages; p++) {
      if (p === 1 || p === pages || Math.abs(p - cur) <= 1) nums.push(p);
      else if (nums[nums.length - 1] !== '…') nums.push('…');
    }
    let html = '<button data-page="' + (cur - 1) + '"' + (cur === 1 ? ' disabled' : '') + '>Anterior</button>';
    nums.forEach(function (p) {
      html += p === '…'
        ? '<button disabled>…</button>'
        : '<button data-page="' + p + '" class="' + (p === cur ? 'current' : '') + '">' + p + '</button>';
    });
    html += '<button data-page="' + (cur + 1) + '"' + (cur === pages ? ' disabled' : '') + '>Siguiente</button>';
    this.pagerEl.innerHTML = html;
  }
}
