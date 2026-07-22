import GestorTareas from "./clases/GestorTareas.js";

const gestorTareas = new GestorTareas();

const alertSinTareas = document.getElementById("alert-sin-tareas");
const tablaTareas = document.getElementById("tabla-tareas");
const cuerpoTabla = document.querySelector("#tabla-tareas tbody");
const formAddTarea = document.getElementById("form-add-tarea");
const inputDescripcion = document.getElementById("input-descripcion-tarea");
const inputFechaLimite = document.getElementById("input-fecha-limite");
const btnSubmitTarea = document.getElementById("btn-submit-tarea");
const contadorCaracteres = document.getElementById("contador-caracteres");

const crearFilaTabla = (tarea) => {
    const { id, descripcion, estado, fechaCreacion, fechaLimite } = tarea;

    const estadoStr = estado ? "Finalizado" : "Pendiente";
    const badge = estado ? "success" : "warning";
    const disabled = estado ? "disabled" : "";

    const celdaLimite = fechaLimite
        ? `<span class="countdown" data-fecha-limite="${fechaLimite}">Calculando...</span>`
        : `<span class="text-muted">Sin fecha límite</span>`;

    return `
        <tr data-id="${id}">
            <th scope="row">${id}</th>
            <td>${descripcion}</td>
            <td>
                <span class="badge rounded-pill text-bg-${badge}">${estadoStr}</span>
            </td>
            <td>${fechaCreacion}</td>
            <td>${celdaLimite}</td>
            <td>
                <button class="btn btn-warning btn-finalizar" data-id="${id}" ${disabled}>Finalizar</button>
                <button class="btn btn-danger btn-eliminar" data-id="${id}">Eliminar</button>
            </td>
        </tr>
    `;
};

const statsTareas = () => {
    document.getElementById("stat-totales").textContent = gestorTareas.cantidadTareas();
    document.getElementById("stat-finalizadas").textContent = gestorTareas.cantidadTareasFinalizadas();
    document.getElementById("stat-pendientes").textContent = gestorTareas.cantidadTareasPendientes();
};

const cargarTareasTabla = (listaTareas = []) => {
    statsTareas();

    if (listaTareas.length === 0) {
        alertSinTareas.classList.remove("d-none");
        tablaTareas.classList.add("d-none");
        return;
    }

    cuerpoTabla.innerHTML = listaTareas.map(crearFilaTabla).join("");

    alertSinTareas.classList.add("d-none");
    tablaTareas.classList.remove("d-none");
};

const actualizarTabla = async () => {
    const tareas = await gestorTareas.obtenerTareas();
    cargarTareasTabla(tareas);
};

// NOTIFICACIONES (toast de Bootstrap)

const mostrarNotificacion = (mensaje, tipo = "success") => {
    const contenedor = document.getElementById("toast-container");
    const toastId = `toast-${crypto.randomUUID()}`;

    contenedor.insertAdjacentHTML(
        "beforeend",
        `
        <div id="${toastId}" class="toast align-items-center text-bg-${tipo} border-0" role="alert">
            <div class="d-flex">
                <div class="toast-body">${mensaje}</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `,
    );

    const toastElemento = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastElemento);
    toast.show();
    toastElemento.addEventListener("hidden.bs.toast", () => toastElemento.remove());
};

const mostrarNotificacionRetrasada = (mensaje, tipo = "success", retraso = 2000) => {
    setTimeout(() => mostrarNotificacion(mensaje, tipo), retraso);
};

// CONTADOR REGRESIVO PARA TAREAS CON FECHA LÍMITE

const UNA_HORA_MS = 3600000;

const actualizarContadores = () => {
    document.querySelectorAll(".countdown").forEach((elemento) => {
        const restante = new Date(elemento.dataset.fechaLimite) - new Date();

        elemento.classList.remove("countdown-urgente", "countdown-vencida");

        if (restante <= 0) {
            elemento.textContent = "Vencida";
            elemento.classList.add("countdown-vencida");
            return;
        }

        if (restante <= UNA_HORA_MS) {
            elemento.classList.add("countdown-urgente");
        }

        const horas = Math.floor(restante / 3600000);
        const minutos = Math.floor((restante % 3600000) / 60000);
        const segundos = Math.floor((restante % 60000) / 1000);
        elemento.textContent = `${horas}h ${minutos}m ${segundos}s`;
    });
};

setInterval(actualizarContadores, 1000);

const main = () => {
    actualizarTabla();
};

main();

// EVENTO KEYUP: contador de caracteres y habilitación del botón

inputDescripcion.addEventListener("keyup", () => {
    const texto = inputDescripcion.value;
    btnSubmitTarea.disabled = texto.trim().length === 0;
    contadorCaracteres.textContent = `${texto.length}/100`;
});

// EVENTO FORMULARIO ADD TAREA

formAddTarea.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
        const descripcion = inputDescripcion.value;
        const fechaLimite = inputFechaLimite.value || null;

        await gestorTareas.crearTarea(descripcion, fechaLimite);

        const tareas = await gestorTareas.obtenerTareas();
        cargarTareasTabla(tareas);

        formAddTarea.reset();
        btnSubmitTarea.disabled = true;
        contadorCaracteres.textContent = "0/100";

        mostrarNotificacionRetrasada("Tarea creada con éxito.");
    } catch (error) {
        mostrarNotificacion(error.message, "danger");
    }
});

// EVENTO MOUSEOVER: resaltar fila activa

cuerpoTabla.addEventListener("mouseover", (event) => {
    const fila = event.target.closest("tr");
    if (fila) fila.classList.add("table-active");
});

cuerpoTabla.addEventListener("mouseout", (event) => {
    const fila = event.target.closest("tr");
    if (fila) fila.classList.remove("table-active");
});

// EVENTO FINALIZAR TAREA

cuerpoTabla.addEventListener("click", (event) => {
    const elemento = event.target;

    if (elemento.nodeName === "BUTTON" && elemento.className.includes("btn-finalizar")) {
        const confirmacion = confirm("Está seguro que desea finalizar la tarea?");
        if (!confirmacion) return;

        const id = elemento.dataset.id;
        const tarea = gestorTareas.finalizarTarea(id);

        mostrarNotificacion(`La tarea "${tarea.descripcion}" ha finalizado con éxito.`);
        actualizarTabla();
    }
});

// EVENTO ELIMINAR TAREA

cuerpoTabla.addEventListener("click", async (event) => {
    const elemento = event.target;

    if (elemento.nodeName === "BUTTON" && elemento.className.includes("btn-eliminar")) {
        const id = elemento.dataset.id;
        const tarea = gestorTareas.obtenerTareaPorId(id);

        const confirmacion = confirm(`Está seguro que desea eliminar la tarea: "${tarea.descripcion}"?`);
        if (!confirmacion) return;

        gestorTareas.eliminarTarea(id);

        mostrarNotificacion(`Tarea "${tarea.descripcion}" eliminada con éxito.`, "warning");
        actualizarTabla();
    }
});