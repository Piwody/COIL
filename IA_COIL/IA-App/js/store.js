/* =========================================================
   Capa de datos: reemplaza la base de datos de Laravel.
   Todo se guarda en el localStorage del navegador.
   ========================================================= */
const Store = (function () {
  const PREFIX = 'ia_';

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }

  /* Repositorio genérico (equivale a un modelo Eloquent) */
  function Repo(name) {
    return {
      all() { return read(name, []); },
      find(id) { return this.all().find(r => r.id === Number(id)) || null; },
      create(data) {
        const seq = read(name + '_seq', 0) + 1;
        const now = new Date().toISOString();
        const row = Object.assign({}, data, { id: seq, created_at: now, updated_at: now });
        const rows = this.all(); rows.push(row);
        write(name, rows); write(name + '_seq', seq);
        return row;
      },
      update(id, data) {
        const rows = this.all();
        const i = rows.findIndex(r => r.id === Number(id));
        if (i < 0) return null;
        rows[i] = Object.assign({}, rows[i], data, { updated_at: new Date().toISOString() });
        write(name, rows);
        return rows[i];
      },
      remove(id) { write(name, this.all().filter(r => r.id !== Number(id))); },
      replaceAll(rows) { write(name, rows); }
    };
  }

  const api = {
    users: Repo('users'),
    models: Repo('models'),
    tasks: Repo('tasks'),
    models_tasks: Repo('models_tasks'),
    clients: Repo('clients'),
    read, write
  };

  /* Borrado en cascada (igual que en los controladores de Laravel) */
  api.deleteModel = function (id) {
    api.models_tasks.replaceAll(api.models_tasks.all().filter(r => r.model_id !== Number(id)));
    api.models.remove(id);
  };
  api.deleteTask = function (id) {
    api.models_tasks.replaceAll(api.models_tasks.all().filter(r => r.task_id !== Number(id)));
    api.tasks.remove(id);
  };

  /* Datos de ejemplo (equivalen a los seeders/factories del proyecto) */
  api.seed = function () {
    if (read('seeded_v2', false)) return;
    // se borran los datos viejos de ejemplo (los usuarios no)
    ['models', 'tasks', 'models_tasks', 'clients'].forEach(function (k) { write(k, []); write(k + '_seq', 0); });

    // modelos: nombre, categoria, que hace mejor, registrado por, estado, nombre en ollama
    const modelos = [
      ['Llama 3 (8B)', 'Lenguaje (LLM)', 'Genera y resume textos en varios idiomas. Muy bueno como chatbot y se puede usar en local con Ollama.', 'Carla Mendoza', 'active', 'llama3:8b'],
      ['Mistral 7B', 'Lenguaje (LLM)', 'Rápido y liviano. Ideal para responder preguntas y redactar correos con pocos recursos.', 'Jorge Ramírez', 'active', 'mistral:7b'],
      ['Gemma 2', 'Lenguaje (LLM)', 'Modelo abierto de Google, bueno para clasificar textos y hacer resúmenes cortos.', 'Lucía Fernández', 'active', ''],
      ['Phi-3 Mini', 'Lenguaje (LLM)', 'Modelo pequeño de Microsoft que funciona en computadoras sin tarjeta gráfica.', 'Diego Torres', 'inactive', 'phi3:mini'],
      ['Code Llama', 'Programación', 'Escribe, explica y corrige código en Python, JavaScript y otros lenguajes.', 'Valentina Ríos', 'active', ''],
      ['LLaVA', 'Visión + texto', 'Describe imágenes y responde preguntas sobre fotos o capturas de pantalla.', 'Andrés Castillo', 'active', ''],
      ['Whisper', 'Audio', 'Transcribe audio a texto y traduce grabaciones de clases o reuniones.', 'Carla Mendoza', 'active', ''],
      ['Stable Diffusion XL', 'Generación de imágenes', 'Crea imágenes a partir de una descripción escrita.', 'Sofía Paredes', 'inactive', ''],
      ['nomic-embed-text', 'Embeddings', 'Convierte textos en vectores para buscar documentos por significado.', 'Jorge Ramírez', 'active', ''],
      ['DeepSeek-R1', 'Razonamiento', 'Resuelve problemas paso a paso: matemáticas, lógica y planificación.', 'Lucía Fernández', 'active', ''],
      ['YOLOv8', 'Visión por computadora', 'Detecta y cuenta objetos en imágenes y video en tiempo real.', 'Diego Torres', 'active', '']
    ];
    modelos.forEach(function (m) {
      api.models.create({ name: m[0], category: m[1], description: m[2], registered_by: m[3], Status: m[4],
        ollama: m[5] ? { tag: m[5], file: '', size: 0, date: new Date().toISOString() } : null });
    });

    // tareas: nombre, categoria, modelo, que tiene que hacer, quien la pidio, quien autoriza, aprobacion, estado
    const tareas = [
      ['Chatbot de atención al cliente', 'Atención al cliente', 1, 'Responder automáticamente las preguntas frecuentes de los clientes en la página web.', 'Ana Gutiérrez', 'Carla Mendoza', 'aprobada', 'active'],
      ['Resumen de reportes semanales', 'Documentos', 2, 'Leer los reportes de ventas de cada semana y entregar un resumen de 5 puntos.', 'Pedro Navarro', 'Carla Mendoza', 'pendiente', 'active'],
      ['Clasificar correos entrantes', 'Clasificación', 3, 'Separar los correos en consultas, reclamos y spam.', 'Mariana López', 'Jorge Ramírez', 'aprobada', 'active'],
      ['Revisión de código del sistema', 'Programación', 5, 'Revisar el código JavaScript del proyecto y sugerir correcciones.', 'Luis Herrera', 'Valentina Ríos', 'pendiente', 'active'],
      ['Describir fotos de productos', 'Visión', 6, 'Escribir una descripción de cada foto del catálogo de la tienda en línea.', 'Ana Gutiérrez', 'Andrés Castillo', 'aprobada', 'active'],
      ['Transcribir clases COIL', 'Audio', 7, 'Pasar a texto las grabaciones de las sesiones COIL y traducirlas al inglés.', 'Pedro Navarro', 'Lucía Fernández', 'aprobada', 'active'],
      ['Imágenes para redes sociales', 'Diseño', 8, 'Crear imágenes para las publicaciones del mes en redes sociales.', 'Mariana López', 'Sofía Paredes', 'denegada', 'inactive'],
      ['Buscador de contratos', 'Búsqueda', 9, 'Buscar contratos por su significado y no solo por palabras exactas.', 'Luis Herrera', 'Jorge Ramírez', 'pendiente', 'active'],
      ['Horario de turnos', 'Planificación', 10, 'Armar el horario de turnos del personal sin que se crucen.', 'Ana Gutiérrez', 'Lucía Fernández', 'pendiente', 'active'],
      ['Conteo de autos', 'Visión', 11, 'Contar los autos que entran al estacionamiento usando el video de la cámara.', 'Pedro Navarro', 'Diego Torres', 'denegada', 'inactive'],
      ['Traducir manual de usuario', 'Traducción', 1, 'Traducir el manual del sistema del español al portugués.', 'Mariana López', 'Carla Mendoza', 'aprobada', 'active']
    ];
    tareas.forEach(function (t) {
      const tarea = api.tasks.create({ name: t[0], category: t[1], model_id: t[2], description: t[3], requested_by: t[4],
        authorized_by: t[5], approval: t[6], Status: t[7], registered_by: t[4] });
      api.models_tasks.create({ model_id: t[2], task_id: tarea.id, code: 'MT-' + (1000 + tarea.id), registered_by: 'Sistema', Status: 'active' });
    });

    // clientes (empresas que usan el sistema)
    ['Tienda Andina', 'Colegio San Martín', 'Clínica Vida', 'Transportes Rápidos', 'Café Aroma', 'Universidad del Sur',
     'Ferretería El Clavo', 'Agencia Viajes Sol'].forEach(function (c) { api.clients.create({ name: c }); });

    // usuarios de ejemplo (no pueden iniciar sesion porque no tienen contraseña)
    ['Carla Mendoza', 'Jorge Ramírez', 'Lucía Fernández', 'Diego Torres', 'Valentina Ríos', 'Andrés Castillo', 'Sofía Paredes'].forEach(function (n) {
      const email = n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(' ', '.') + '@ejemplo.com';
      if (!api.users.all().some(u => u.email === email)) api.users.create({ name: n, email: email, password: '', photo: 'foto.jpg' });
    });

    write('seeded_v2', true);
  };

  return api;
})();

/* =========================================================
   Autenticación (equivale al Auth de Laravel, pero en el navegador)
   ========================================================= */
const Auth = (function () {
  async function hash(text) {
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    let h = 5381;                       // respaldo si el navegador no permite crypto.subtle
    for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
    return 'f' + h.toString(16);
  }

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return {
    EMAIL_RE,

    current() {
      const id = Store.read('session', null);
      return id ? Store.users.find(id) : null;
    },

    /* Protege una página: si no hay sesión, redirige al login */
    require() {
      const u = this.current();
      if (!u) { window.location.replace('login.html'); return null; }
      return u;
    },

    /* Si ya hay sesión, salta directamente al panel */
    redirectIfLogged() {
      if (this.current()) window.location.replace('dashboard.html');
    },

    async register(f) {
      const errors = {};
      const name = (f.name || '').trim();
      const email = (f.email || '').trim().toLowerCase();
      if (!name) errors.name = 'El campo nombre es obligatorio.';
      else if (name.length > 255) errors.name = 'El nombre no debe superar los 255 caracteres.';
      if (!email) errors.email = 'El campo correo electrónico es obligatorio.';
      else if (!this.EMAIL_RE.test(email)) errors.email = 'El correo electrónico no es válido.';
      else if (Store.users.all().some(u => u.email === email)) errors.email = 'Este correo electrónico ya está registrado.';
      if (!f.password) errors.password = 'El campo contraseña es obligatorio.';
      else if (f.password.length < 8) errors.password = 'La contraseña debe tener al menos 8 caracteres.';
      else if (f.password !== f.confirm) errors.password = 'La confirmación de la contraseña no coincide.';
      if (Object.keys(errors).length) return { ok: false, errors };

      const user = Store.users.create({ name, email, password: await hash(f.password), photo: 'foto.jpg' });
      Store.write('session', user.id);
      return { ok: true, user };
    },

    async login(f) {
      const errors = {};
      const email = (f.email || '').trim().toLowerCase();
      if (!email) errors.email = 'El campo correo electrónico es obligatorio.';
      if (!f.password) errors.password = 'El campo contraseña es obligatorio.';
      if (Object.keys(errors).length) return { ok: false, errors };

      const user = Store.users.all().find(u => u.email === email);
      if (!user || user.password !== await hash(f.password)) {
        return { ok: false, errors: { email: 'Estas credenciales no coinciden con nuestros registros.' } };
      }
      Store.write('session', user.id);
      return { ok: true, user };
    },

    async resetPassword(f) {
      const errors = {};
      const email = (f.email || '').trim().toLowerCase();
      const user = Store.users.all().find(u => u.email === email);
      if (!email) errors.email = 'El campo correo electrónico es obligatorio.';
      else if (!user) errors.email = 'No encontramos un usuario con ese correo electrónico.';
      if (!f.password) errors.password = 'El campo contraseña es obligatorio.';
      else if (f.password.length < 8) errors.password = 'La contraseña debe tener al menos 8 caracteres.';
      else if (f.password !== f.confirm) errors.password = 'La confirmación de la contraseña no coincide.';
      if (Object.keys(errors).length) return { ok: false, errors };
      Store.users.update(user.id, { password: await hash(f.password) });
      return { ok: true };
    },

    logout() {
      try { localStorage.removeItem('ia_session'); } catch (e) {}
      window.location.replace('login.html');
    }
  };
})();

Store.seed();
