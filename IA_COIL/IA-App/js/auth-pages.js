/* Lógica de login, registro y recuperación de contraseña */
function mountAuthForm(kind) {
  Auth.redirectIfLogged();
  const form = document.getElementById('auth-form');
  const flash = document.getElementById('flash');
  if (!form) return;

  UI.showFlash(flash);

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    flash.innerHTML = '';

    const values = {
      name: form.name ? form.name.value : '',
      email: form.email.value,
      password: form.password.value,
      confirm: form.password_confirmation ? form.password_confirmation.value : ''
    };

    let result;
    try {
      if (kind === 'register') result = await Auth.register(values);
      else if (kind === 'login') result = await Auth.login(values);
      else result = await Auth.resetPassword(values);
    } finally { btn.disabled = false; }

    UI.setErrors(form, result.errors || {});
    if (!result.ok) return;

    if (kind === 'forgot') {
      UI.flash.set('success', 'Tu contraseña fue restablecida. Ya puedes iniciar sesión.');
      window.location.href = 'login.html';
    } else {
      window.location.href = 'dashboard.html';
    }
  });
}
