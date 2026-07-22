# TaskFlow

Aplicación web de una sola página para crear, organizar y hacer seguimiento de tareas. Permite definir fechas límite, conocer el tiempo restante y consultar el estado general de las tareas desde una interfaz responsive.

## Características

- Crear tareas con una descripción de hasta 100 caracteres.
- Asignar una fecha y hora límite opcional.
- Visualizar una cuenta regresiva, con aviso visual para tareas urgentes (menos de una hora) o vencidas.
- Finalizar y eliminar tareas con confirmación previa.
- Consultar indicadores de tareas totales, pendientes y finalizadas.
- Recibir notificaciones al crear, finalizar o eliminar tareas.
- Persistir las tareas en `localStorage` del navegador.
- Obtener tareas iniciales desde JSONPlaceholder cuando no existe información local.

## Tecnologías

- HTML5 y CSS3.
- JavaScript moderno con módulos ES.
- [Bootstrap 5.3.3](https://getbootstrap.com/) para componentes e interfaz responsive.
- [Moment.js 2.30.1](https://momentjs.com/) para formatear fechas.
- [JSONPlaceholder](https://jsonplaceholder.typicode.com/) como API de demostración.

## Requisitos

- Un navegador actualizado con soporte para módulos ES, `crypto.randomUUID()`, `Array.prototype.toReversed()` y `Array.prototype.toSpliced()`.
- Un servidor HTTP local para abrir la aplicación. No requiere instalación de dependencias ni proceso de compilación.

## Ejecución local

1. Clona o descarga el proyecto.
2. Desde la raíz, inicia un servidor estático. Por ejemplo, con VS Code y la extensión **Live Server**, abre `index.html` con **Open with Live Server**.
3. Abre la URL indicada por el servidor, normalmente `http://127.0.0.1:5500`.

También puedes usar cualquier servidor estático equivalente. Evita abrir `index.html` directamente con `file://`, ya que la aplicación utiliza módulos JavaScript.

## Uso

1. Escribe la descripción de una tarea; el botón se habilita al ingresar texto válido.
2. Opcionalmente, selecciona una fecha y hora límite.
3. Selecciona **Agregar tarea**.
4. Usa **Finalizar** o **Eliminar** en la tabla para actualizar una tarea.

Las tareas más recientes se muestran primero. La información se conserva en el navegador actual entre recargas.

## Persistencia y API

`localStorage` es la fuente principal de datos bajo la clave `tareas`. En la primera carga, si no hay tareas guardadas, la aplicación solicita hasta 15 tareas de JSONPlaceholder y las guarda localmente.

Al crear una tarea, además se realiza una petición `POST` a JSONPlaceholder como demostración de sincronización. Esta API no conserva cambios reales: las operaciones de finalizar y eliminar se aplican únicamente en `localStorage`.

Para restablecer la aplicación, elimina la clave `tareas` desde las herramientas de desarrollo del navegador o ejecuta:

```js
localStorage.removeItem("tareas");
```

## Estructura del proyecto

```text
.
├── index.html                    # Estructura de la interfaz y dependencias CDN
├── tareas.json                   # Datos de ejemplo o semilla
└── assets
    ├── css
    │   └── style.css              # Estilos y variables visuales de TaskFlow
    └── js
        ├── script.js              # Interfaz, eventos, tabla, métricas y notificaciones
        └── clases
            ├── Tarea.js           # Modelo de una tarea
            └── GestorTareas.js    # CRUD, persistencia y consumo de API
```

> `tareas.json` es un archivo de referencia y no se carga actualmente en tiempo de ejecución.

## Licencia

Este proyecto no incluye una licencia. Agrega una licencia antes de reutilizarlo o distribuirlo públicamente.
