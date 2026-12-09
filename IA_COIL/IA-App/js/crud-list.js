/* Listado genérico (Modelos / Tareas) */
function mountList(cfg) {
  const el = Shell.mount(cfg.active);
  if (!el) return;

  const repo = Store[cfg.repo];
  const links = Store.models_tasks;

  el.innerHTML =
    '<div id="flash"></div>' +
    '<div class="card">' +
      '<div class="card-header">' +
        '<h1 class="card-title-lg">' + UI.esc(cfg.title) + '</h1>' +
        '<a href="' + cfg.formUrl + '" class="btn btn-primary">' + icon('plus', 14) + ' ' + UI.esc(cfg.newLabel) + '</a>' +
      '</div>' +
      '<div class="card-body" id="table-host"></div>' +
    '</div>';

  const flash = el.querySelector('#flash');
  UI.showFlash(flash);

  const getRows = function () {
    const all = links.all();
    return repo.all().map(function (r) {
      return Object.assign({}, r, { related: all.filter(x => x[cfg.relationKey] === r.id).length });
    });
  };
  const isActive = r => String(r.Status).toLowerCase() === 'active';

  const estado = {
    title: 'Estado', sortable: true, value: r => (isActive(r) ? 'Activo' : 'Inactivo'),
    render: r => '<span class="badge ' + (isActive(r) ? 'badge-success' : 'badge-secondary') + '">' + (isActive(r) ? 'Activo' : 'Inactivo') + '</span>'
  };
  const botones = function (r, extra) {
    return '<span class="row-actions">' + (extra || '') +
      '<a href="' + cfg.formUrl + '?id=' + r.id + '" class="btn btn-warning btn-sm" title="Editar" aria-label="Editar">' + icon('pencil', 14) + '</a>' +
      '<button type="button" class="btn btn-danger btn-sm" data-delete="' + r.id + '" title="Eliminar" aria-label="Eliminar">' + icon('trash', 14) + '</button>' +
    '</span>';
  };

  let columns;
  if (cfg.repo === 'tasks') {
    // columnas especiales para las tareas
    const nombreModelo = function (r) { const m = Store.models.find(r.model_id); return m ? m.name : '(sin modelo)'; };
    columns = [
      { title: 'ID', sortable: true, value: r => r.id },
      { title: 'Tarea', sortable: true, value: r => r.name },
      { title: 'Modelo a usar', sortable: true, value: nombreModelo },
      { title: 'Qué tiene que hacer', sortable: true, value: r => r.description },
      { title: 'Solicitado por', sortable: true, value: r => r.requested_by },
      { title: 'Autoriza', sortable: true, value: r => r.authorized_by },
      { title: 'Aprobación', sortable: true, value: r => r.approval || 'pendiente',
        render: r => '<span class="aprobacion ' + (r.approval || 'pendiente') + '">' + UI.esc(r.approval || 'pendiente') + '</span>' },
      estado,
      { title: 'Acciones', sortable: false, className: 'actions',
        render: r => botones(r,
          '<button type="button" class="btn btn-success btn-sm" data-approve="' + r.id + '" title="Aprobar" aria-label="Aprobar">' + icon('check', 14) + '</button>' +
          '<button type="button" class="btn btn-sm" data-deny="' + r.id + '" title="Denegar" aria-label="Denegar">' + icon('close', 14) + '</button>') }
    ];
  } else {
    columns = [
      { title: 'ID', sortable: true, value: r => r.id },
      { title: 'Nombre', sortable: true, value: r => r.name },
      { title: 'Categoría', sortable: true, value: r => r.category },
      { title: 'Descripción', sortable: true, value: r => r.description },
      { title: cfg.relationTitle, sortable: true, value: r => r.related },
      { title: 'Registrado por', sortable: true, value: r => r.registered_by },
      { title: 'Ollama', sortable: true, value: r => (r.ollama ? r.ollama.tag : '-') },
      estado,
      { title: 'Acciones', sortable: false, className: 'actions',
        render: r => botones(r, '<a href="ollama.html?id=' + r.id + '" class="btn btn-info btn-sm" title="Subir modelo de Ollama" aria-label="Subir modelo de Ollama">' + icon('upload', 14) + '</a>') }
    ];
  }

  const table = new SimpleTable(el.querySelector('#table-host'), {
    emptyText: cfg.emptyText,
    columns: columns,
    rows: getRows()
  });

  el.querySelector('#table-host').addEventListener('click', async function (e) {
    // aprobar o denegar una tarea
    const ok = e.target.closest('[data-approve]');
    const no = e.target.closest('[data-deny]');
    if (ok || no) {
      const tarea = repo.find((ok || no).dataset.approve || (ok || no).dataset.deny);
      const accion = ok ? 'aprobar' : 'denegar';
      const si = await UI.confirm({ title: '¿' + accion.charAt(0).toUpperCase() + accion.slice(1) + ' esta tarea?', text: 'Autoriza: ' + (tarea.authorized_by || '-') });
      if (!si) return;
      repo.update(tarea.id, { approval: ok ? 'aprobada' : 'denegada' });
      table.setRows(getRows());
      UI.alert(flash, 'success', 'La tarea "' + tarea.name + '" fue ' + (ok ? 'aprobada.' : 'denegada.'));
      return;
    }
    const btn = e.target.closest('[data-delete]');
    if (!btn) return;
    const accepted = await UI.confirm({ title: '¿Estás seguro?', text: 'Este registro se eliminará definitivamente' });
    if (!accepted) return;
    Store[cfg.deleteFn](Number(btn.dataset.delete));
    table.setRows(getRows());
    UI.alert(flash, 'success', cfg.deletedMsg);
  });
}
