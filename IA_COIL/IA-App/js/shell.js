/* Estructura común: barra lateral + barra superior + pie de página */
const Shell = {
  mount(active) {
    const user = Auth.require();
    if (!user) return null;

    const photo = 'img/' + UI.esc(user.photo || 'foto.jpg');
    const link = function (href, key, ico, label) {
      return '<li><a href="' + href + '" class="' + (active === key ? 'active' : '') + '" data-label="' + label + '" aria-label="' + label + '">' +
        icon(ico, 18) + '<span>' + label + '</span></a></li>';
    };

    document.body.className = 'app-body';
    document.body.innerHTML =
      '<aside class="app-sidebar" id="sidebar">' +
        '<a href="dashboard.html" class="brand-link"><img src="img/logo.png" alt="Logo"><span class="brand-text">Inteligencia Artificial</span></a>' +
        '<div class="sidebar-inner"><div class="sidebar-sep"></div><span class="nav-title">Menú</span>' +
          '<nav><ul class="nav">' +
            link('dashboard.html', 'dashboard', 'th', 'Dashboard') +
            link('models.html', 'models', 'archive', 'Modelos') +
            link('tasks.html', 'tasks', 'tasks', 'Tareas') +
          '</ul></nav>' +
        '</div>' +
      '</aside>' +
      '<div class="sidebar-backdrop" id="backdrop"></div>' +
      '<header class="app-header">' +
        '<button class="icon-btn" id="toggle" aria-label="Mostrar u ocultar menú">' + icon('bars', 20) + '</button>' +
        '<div class="header-user">' +
          '<img src="' + photo + '" alt="" onerror="this.style.visibility=\'hidden\'">' +
          '<span class="name">' + UI.esc(user.name) + '</span>' +
          '<button class="icon-btn logout-btn" id="logout" title="Cerrar sesión" aria-label="Cerrar sesión">' + icon('power', 24) + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="content-wrapper"><main class="content" id="content"></main></div>' +
      '<footer class="main-footer">' +
        '<strong>Copyright &copy; ' + new Date().getFullYear() + ' - Todos los derechos reservados. ' +
        '<img src="img/logo.png" alt="Logo"></strong>' +
        '<span><b>Versión</b> 1.0.0</span>' +
      '</footer>';

    const mobile = function () { return window.matchMedia('(max-width: 991.98px)').matches; };
    // Recuerda si el menú quedó contraído (solo iconos) entre páginas
    if (Store.read('sidebar_collapsed', false)) document.body.classList.add('sidebar-collapsed');
    document.getElementById('toggle').addEventListener('click', function () {
      if (mobile()) document.body.classList.toggle('sidebar-open');
      else Store.write('sidebar_collapsed', document.body.classList.toggle('sidebar-collapsed'));
    });
    document.getElementById('backdrop').addEventListener('click', function () {
      document.body.classList.remove('sidebar-open');
    });
    document.getElementById('logout').addEventListener('click', function () { Auth.logout(); });

    return document.getElementById('content');
  }
};
