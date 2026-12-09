/* Formulario genérico crear / editar / ver (Modelos / Tareas) */
function mountForm(cfg) {
  const el = Shell.mount(cfg.active);
  if (!el) return;

  const repo = Store[cfg.repo];
  const user = Auth.current();
  const id = UI.param('id');
  const record = id ? repo.find(id) : null;

  if (id && !record) {                       // equivale al 404 de Laravel
    UI.flash.set('error', cfg.notFoundMsg);
    window.location.replace(cfg.listUrl);
    return;
  }

  const readonly = false;                 // la vista de solo lectura fue eliminada
  const editing = !!record && !readonly;
  const title = readonly ? cfg.titles.view : (editing ? cfg.titles.edit : cfg.titles.create);
  document.title = title;
  const v = k => UI.esc(record ? record[k] : '');
  const ro = readonly ? ' readonly' : '';

  let extra = '';
  if (editing) {
    extra =
      '<div class="form-group"><label for="Status">Estado <strong class="text-danger">(*)</strong></label>' +
      '<select id="Status" name="Status" class="form-control" required>' +
        '<option value="active"' + (record.Status === 'active' ? ' selected' : '') + '>Activo</option>' +
        '<option value="inactive"' + (record.Status !== 'active' ? ' selected' : '') + '>Inactivo</option>' +
      '</select></div>';
  } else if (readonly) {
    const rel = Store.models_tasks.all().filter(r => r[cfg.assoc.key] === record.id);
    const items = rel.map(function (r) {
      const other = Store[cfg.assoc.otherRepo].find(r[cfg.assoc.otherKey]);
      return '<li>' + UI.esc(other ? other.name : cfg.assoc.deleted) +
        (r.code ? ' <small>(' + UI.esc(r.code) + ')</small>' : '') + '</li>';
    }).join('');
    extra =
      '<div class="form-group"><label>Estado</label><p class="mb-0">' + (record.Status === 'active' ? 'Activo' : 'Inactivo') + '</p></div>' +
      '<div class="form-group"><label>Registrado por</label><p class="mb-0">' + v('registered_by') + '</p></div>' +
      '<h5 class="sub">' + UI.esc(cfg.assoc.title) + '</h5>' +
      (items ? '<ul class="detail-list">' + items + '</ul>' : '<p class="muted">' + UI.esc(cfg.assoc.empty) + '</p>');
  }

  const field = function (name, label, input) {
    return '<div class="form-group"><label for="' + name + '">' + label +
      (readonly ? '' : ' <strong class="text-danger">(*)</strong>') + '</label>' + input +
      '<div class="invalid-feedback" data-error-for="' + name + '"></div></div>';
  };

  // campos que solo tienen las tareas
  let camposTarea = '';
  if (cfg.repo === 'tasks') {
    const opciones = Store.models.all().map(function (m) {
      return '<option value="' + m.id + '"' + (record && Number(record.model_id) === m.id ? ' selected' : '') + '>' + UI.esc(m.name) + '</option>';
    }).join('');
    const nombres = Store.users.all().map(u => '<option value="' + UI.esc(u.name) + '">').join('');
    camposTarea =
      field('model_id', 'Modelo a usar', '<select id="model_id" name="model_id" class="form-control"><option value="">-- Selecciona un modelo --</option>' + opciones + '</select>') +
      '<div class="form-row">' +
        field('requested_by', 'Solicitado por', '<input id="requested_by" name="requested_by" type="text" class="form-control" maxlength="255" placeholder="¿Quién pidió esta tarea?" value="' + v('requested_by') + '">') +
        field('authorized_by', 'Autorizado para aprobar / denegar', '<input id="authorized_by" name="authorized_by" type="text" class="form-control" maxlength="255" list="lista-usuarios" placeholder="¿Quién la aprueba?" value="' + v('authorized_by') + '">') +
      '</div><datalist id="lista-usuarios">' + nombres + '</datalist>';
    if (editing) {
      const ap = record.approval || 'pendiente';
      camposTarea += '<div class="form-group"><label for="approval">Aprobación</label><select id="approval" name="approval" class="form-control">' +
        ['pendiente', 'aprobada', 'denegada'].map(x => '<option' + (ap === x ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></div>';
    }
  }

  el.innerHTML =
    '<div id="flash"></div>' +
    '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">' + UI.esc(title) + '</h3></div>' +
      '<form id="form" novalidate>' +
        '<div class="card-body">' +
          '<div class="form-row">' +
            field('name', 'Nombre', '<input id="name" name="name" type="text" class="form-control" maxlength="255" placeholder="' + UI.esc(cfg.placeholders.name) + '" value="' + v('name') + '"' + ro + '>') +
            field('category', 'Categoría', '<input id="category" name="category" type="text" class="form-control" maxlength="255" placeholder="' + UI.esc(cfg.placeholders.category) + '" value="' + v('category') + '"' + ro + '>') +
          '</div>' +
          camposTarea +
          field('description', 'Descripción', '<textarea id="description" name="description" class="form-control" rows="4" placeholder="' + UI.esc(cfg.placeholders.description) + '"' + ro + '>' + v('description') + '</textarea>') +
          extra +
        '</div>' +
        '<div class="card-footer">' +
          (readonly
            ? '<a class="btn btn-primary" href="' + cfg.formUrl + '?id=' + record.id + '">Editar</a>'
            : '<button type="submit" class="btn btn-primary">' + (editing ? 'Guardar cambios' : 'Registrar') + '</button>') +
          '<a class="btn btn-secondary" href="' + cfg.listUrl + '">Volver</a>' +
        '</div>' +
      '</form>' +
    '</div>';

  const form = el.querySelector('#form');
  if (!readonly) form.querySelector('#name').focus();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (readonly) return;

    const data = {
      name: form.name.value.trim(),
      category: form.category.value.trim(),
      description: form.description.value.trim()
    };
    const errors = {};
    if (!data.name) errors.name = 'El campo nombre es obligatorio.';
    else if (data.name.length > 255) errors.name = 'El nombre no debe superar los 255 caracteres.';
    if (!data.category) errors.category = 'El campo categoría es obligatorio.';
    else if (data.category.length > 255) errors.category = 'La categoría no debe superar los 255 caracteres.';
    if (!data.description) errors.description = 'El campo descripción es obligatorio.';
    if (cfg.repo === 'tasks') {
      data.model_id = Number(form.model_id.value) || null;
      data.requested_by = form.requested_by.value.trim();
      data.authorized_by = form.authorized_by.value.trim();
      if (!data.model_id) errors.model_id = 'Selecciona el modelo que va a usar la tarea.';
      if (!data.requested_by) errors.requested_by = 'Escribe quién pidió la tarea.';
      if (!data.authorized_by) errors.authorized_by = 'Escribe quién puede aprobarla o denegarla.';
      if (editing) data.approval = form.approval.value;
      else data.approval = 'pendiente';
    }

    UI.setErrors(form, errors);
    if (Object.keys(errors).length) return;

    if (editing) {
      data.Status = form.Status.value === 'inactive' ? 'inactive' : 'active';
      repo.update(record.id, data);
      UI.flash.set('success', cfg.updatedMsg);
    } else {
      data.registered_by = user.name;
      data.Status = 'active';
      repo.create(data);
      UI.flash.set('success', cfg.createdMsg);
    }
    // la tarea queda asociada al modelo elegido
    if (cfg.repo === 'tasks') {
      const id = editing ? record.id : repo.all().slice(-1)[0].id;
      Store.models_tasks.replaceAll(Store.models_tasks.all().filter(r => r.task_id !== id));
      Store.models_tasks.create({ model_id: data.model_id, task_id: id, code: 'MT-' + (1000 + id), registered_by: user.name, Status: 'active' });
    }
    window.location.href = cfg.listUrl;
  });
}
