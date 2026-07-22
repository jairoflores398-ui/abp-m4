import Tarea from "./Tarea.js";

class GestorTareas {
    constructor() {
        this.tareas = []; // Almacenamiento temporal en memoria
    }

    // CREATE: Agregar una nueva tarea (simula un retardo de red y sincroniza con la API)
    async crearTarea(descripcion, fechaLimite = null) {
        if (!descripcion || descripcion.trim() === "") {
            throw new Error("La descripción no puede estar vacía.");
        }

        await this.#simularRetardo(500);

        const nuevaTarea = new Tarea(descripcion, fechaLimite);
        this.tareas = [...this.tareas, nuevaTarea];
        this.#guardarEnStorage();
        this.guardarTareaEnApi(nuevaTarea);

        return nuevaTarea;
    }

    agregarTareas(...tareas) {
        this.tareas = [...this.tareas, ...tareas];
    }

    // READ: Obtener todas las tareas o una específica por ID
    async obtenerTareas() {
        await this.#leerDeStorage();
        return this.tareas.toReversed();
    }

    obtenerTareaPorId(id) {
        return this.tareas.find((tarea) => tarea.id === id) || null;
    }

    // UPDATE: Cambiar estado de pendiente a finalizado
    finalizarTarea(id) {
        const tarea = this.obtenerTareaPorId(id);

        if (!tarea) {
            throw new Error("No existe la tarea que desea actualizar.");
        }

        tarea.finalizar();
        this.#guardarEnStorage();
        return tarea;
    }

    // DELETE: Eliminar una tarea por ID
    eliminarTarea(id) {
        const indice = this.tareas.findIndex((tarea) => tarea.id === id);

        if (indice === -1) {
            throw new Error("No existe la tarea que desea eliminar.");
        }

        this.tareas = this.tareas.toSpliced(indice, 1);
        this.#guardarEnStorage();
        return true;
    }

    // STATS

    cantidadTareas() {
        return this.tareas.length;
    }

    cantidadTareasFinalizadas() {
        return this.tareas.filter((tarea) => tarea.estado).length;
    }

    cantidadTareasPendientes() {
        return this.tareas.filter((tarea) => !tarea.estado).length;
    }

    // CONSUMO DE API

    async obtenerTareasDeApi(limit = 5) {
        try {
            const url = `https://jsonplaceholder.typicode.com/todos?_limit=${limit}`;
            const respuesta = await fetch(url);
            const datos = await respuesta.json();

            return datos.map((item) =>
                Tarea.desdeObjeto({
                    id: crypto.randomUUID(),
                    descripcion: item.title,
                    estado: item.completed,
                    fechaCreacion: moment().format("DD/MM/YYYY HH:mm"),
                    fechaLimite: null,
                }),
            );
        } catch (error) {
            console.error("No se pudieron obtener tareas desde la API:", error);
            return [];
        }
    }

    async guardarTareaEnApi(tarea) {
        try {
            const respuesta = await fetch("https://jsonplaceholder.typicode.com/todos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: tarea.descripcion,
                    completed: tarea.estado,
                }),
            });
            return await respuesta.json();
        } catch (error) {
            console.error("No se pudo sincronizar la tarea con la API:", error);
            return null;
        }
    }

    // PERSISTENCIA EN localStorage

    #guardarEnStorage() {
        localStorage.setItem("tareas", JSON.stringify(this.tareas));
    }

    async #leerDeStorage() {
        const tareasGuardadas = localStorage.getItem("tareas");

        if (tareasGuardadas) {
            this.tareas = JSON.parse(tareasGuardadas).map(Tarea.desdeObjeto);
            return;
        }

        const tareasApi = await this.obtenerTareasDeApi(15);
        this.agregarTareas(...tareasApi);
        this.#guardarEnStorage();
    }

    #simularRetardo(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
}

export default GestorTareas;