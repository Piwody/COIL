/* Subir un modelo descargado con Ollama y asignarlo a un modelo de la lista */
const el = Shell.mount('models');
if (el) {
  const modelo = Store.models.find(UI.param('id'));
  if (!modelo) {
    UI.flash.set('error', 'El modelo solicitado no existe.');
    window.location.replace('models.html');
  } else {
    const o = modelo.ollama;
    el.innerHTML =
      '<div id="flash"></div>' +
      '<div class="card">' +
        '<div class="card-header"><h3 class="card-title">Subir modelo de Ollama: ' + UI.esc(modelo.name) + '</h3></div>' +
        '<form id="form" novalidate>' +
          '<div class="card-body">' +
            '<p class="muted">Primero descarga el modelo en tu computadora con <code>ollama pull nombre</code>. ' +
            'Luego escribe aquí el nombre que usaste y, si quieres, adjunta el archivo del modelo (.gguf) o su Modelfile.</p>' +
            (o ? '<div class="alert alert-success"><b>Modelo actual:</b> ' + UI.esc(o.tag) +
              (o.file ? ' · archivo ' + UI.esc(o.file) + ' (' + (o.size / 1048576).toFixed(1) + ' MB)' : '') + '</div>' : '') +
            '<div class="form-group"><label for="tag">Nombre en Ollama <strong class="text-danger">(*)</strong></label>' +
              '<input id="tag" name="tag" class="form-control" placeholder="Ej: llama3:8b" value="' + UI.esc(o ? o.tag : '') + '">' +
              '<div class="invalid-feedback" data-error-for="tag"></div></div>' +
            '<div class="form-group"><label for="archivo">Archivo del modelo (opcional)</label>' +
              '<input id="archivo" name="archivo" type="file" class="form-control" accept=".gguf,.bin,.safetensors,Modelfile,.txt"></div>' +
            '<p class="muted">Comando para usarlo: <code id="cmd">ollama run ' + UI.esc(o ? o.tag : 'nombre') + '</code></p>' +
          '</div>' +
          '<div class="card-footer">' +
            '<button type="submit" class="btn btn-primary">Guardar</button>' +
            '<a class="btn btn-secondary" href="models.html">Volver</a>' +
          '</div>' +
        '</form>' +
      '</div>';

    const form = el.querySelector('#form');
    form.tag.addEventListener('input', function () {
      el.querySelector('#cmd').textContent = 'ollama run ' + (this.value.trim() || 'nombre');
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const tag = form.tag.value.trim();
      const errors = {};
      if (!tag) errors.tag = 'Escribe el nombre del modelo en Ollama.';
      else if (!/^[a-z0-9._\-\/]+(:[a-z0-9._\-]+)?$/i.test(tag)) errors.tag = 'El nombre no es válido (ejemplo: llama3:8b).';
      UI.setErrors(form, errors);
      if (Object.keys(errors).length) return;

      // el archivo no se guarda (pesa varios GB), solo su nombre y tamaño
      const f = form.archivo.files[0];
      Store.models.update(modelo.id, {
        ollama: { tag: tag, file: f ? f.name : (o ? o.file : ''), size: f ? f.size : (o ? o.size : 0), date: new Date().toISOString() }
      });
      UI.flash.set('success', 'Modelo de Ollama guardado para ' + modelo.name + '.');
      window.location.href = 'models.html';
    });
  }
}
