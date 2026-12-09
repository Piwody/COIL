# Proyecto COIL – Página web "Inteligencia Artificial: Modelos y Tareas"

## Propósito
Esta página web sirve para registrar y organizar **modelos de Inteligencia Artificial** (por ejemplo GPT-4 o LLaMA) y las **tareas** en las que se usan, para ver de forma sencilla qué modelos están relacionados con cada tarea. La desarrollamos durante las sesiones de colaboración internacional COIL.

**Equipo:** (completar con los nombres de los integrantes)

## Funcionalidades principales
- **Bienvenida, registro e inicio de sesión:** cada persona crea su cuenta; también se puede restablecer la contraseña.
- **Panel de control (dashboard):** muestra el total de clientes, usuarios registrados, modelos de IA, tareas, tareas aprobadas y tareas pendientes.
- **Modelos:** 11 modelos de ejemplo (Llama 3, Mistral, Gemma, Code Llama, Whisper, etc.) con su categoría, lo que mejor hacen y quién los registró. Se pueden crear, editar, eliminar y buscar.
- **Subir modelo de Ollama:** desde las acciones de cada modelo se indica el nombre del modelo descargado con Ollama (por ejemplo `llama3:8b`) y se puede adjuntar su archivo; la página muestra el comando para usarlo.
- **Tareas:** 11 tareas de ejemplo. Cada una indica el modelo que debe usar, qué tiene que hacer, quién la pidió y quién está autorizado para aprobarla o denegarla.
- **Aprobar o denegar tareas** con botones en la tabla (estado: pendiente, aprobada o denegada).
- **Tablas** con buscador, orden por columnas y paginación; validación de formularios y confirmación antes de eliminar.
- **Diseño adaptable:** el menú lateral se puede cerrar y funciona en celular.

## Tecnologías
HTML, CSS y JavaScript, sin frameworks. Los datos se guardan en el navegador (localStorage).

## Cómo abrirla
Descomprimir el ZIP y abrir `index.html` en el navegador. Primero hay que registrarse y luego entrar al panel.
