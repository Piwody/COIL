/* Utilidades de interfaz */
const UI = {
  esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  },

  param(name) { return new URLSearchParams(window.location.search).get(name); },

  /* Mensajes "flash" que sobreviven a una redirección */
  flash: {
    set(type, message) { try { sessionStorage.setItem('ia_flash', JSON.stringify({ type, message })); } catch (e) {} },
    take() {
      try {
        const raw = sessionStorage.getItem('ia_flash');
        sessionStorage.removeItem('ia_flash');
        return raw ? JSON.parse(raw) : null;
      } catch (e) { return null; }
    }
  },

  alert(container, type, message) {
    const title = type === 'success' ? 'Suceso' : 'Advertencia';
    const div = document.createElement('div');
    div.className = 'alert alert-' + (type === 'success' ? 'success' : 'danger');
    div.setAttribute('role', 'alert');
    div.innerHTML = '<button type="button" class="close" aria-label="Cerrar">&times;</button>' +
      '<span><b>' + title + ' - </b> ' + UI.esc(message) + '</span>';
    div.querySelector('.close').addEventListener('click', function () { div.remove(); });
    container.innerHTML = '';
    container.appendChild(div);
  },

  showFlash(container) {
    const f = UI.flash.take();
    if (f) UI.alert(container, f.type, f.message);
  },

  /* Marca/limpia errores de un formulario. errors = { campo: 'mensaje' } */
  setErrors(form, errors) {
    form.querySelectorAll('.form-control').forEach(function (el) { el.classList.remove('is-invalid'); });
    form.querySelectorAll('.invalid-feedback').forEach(function (el) { el.textContent = ''; });
    let first = null;
    Object.keys(errors || {}).forEach(function (name) {
      const input = form.querySelector('[name="' + name + '"]');
      if (!input) return;
      input.classList.add('is-invalid');
      const fb = form.querySelector('[data-error-for="' + name + '"]');
      if (fb) fb.textContent = errors[name];
      if (!first) first = input;
    });
    if (first) first.focus();
  },

  /* Ventana de confirmación (devuelve una promesa true/false) */
  confirm(opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      const prevFocus = document.activeElement;
      const overlay = document.createElement('div');
      overlay.className = 'modal-overlay';
      overlay.innerHTML =
        '<div class="modal-box" role="alertdialog" aria-modal="true" aria-labelledby="modal-title" aria-describedby="modal-text">' +
          '<div class="modal-icon" aria-hidden="true">!</div>' +
          '<h2 class="modal-title" id="modal-title">' + UI.esc(opts.title || '¿Estás seguro?') + '</h2>' +
          '<p class="modal-text" id="modal-text">' + UI.esc(opts.text || 'Este registro se eliminará definitivamente') + '</p>' +
          '<div class="modal-actions">' +
            '<button type="button" class="modal-btn modal-ok">' + UI.esc(opts.okLabel || 'Aceptar') + '</button>' +
            '<button type="button" class="modal-btn modal-cancel">' + UI.esc(opts.cancelLabel || 'Cancelar') + '</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(overlay);
      document.body.classList.add('modal-open');

      const ok = overlay.querySelector('.modal-ok');
      const cancel = overlay.querySelector('.modal-cancel');
      ok.focus();

      function close(result) {
        document.removeEventListener('keydown', onKey, true);
        overlay.remove();
        document.body.classList.remove('modal-open');
        if (prevFocus && prevFocus.focus) prevFocus.focus();
        resolve(result);
      }
      function onKey(e) {
        if (e.key === 'Escape') { e.preventDefault(); close(false); }
        else if (e.key === 'Tab') {            // mantiene el foco dentro de la ventana
          e.preventDefault();
          (document.activeElement === ok ? cancel : ok).focus();
        }
      }
      document.addEventListener('keydown', onKey, true);
      ok.addEventListener('click', function () { close(true); });
      cancel.addEventListener('click', function () { close(false); });
      overlay.addEventListener('mousedown', function (e) { if (e.target === overlay) close(false); });
    });
  }
};
