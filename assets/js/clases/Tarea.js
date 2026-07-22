class Tarea {
    constructor(descripcion, fechaLimite = null) {
        this.id = crypto.randomUUID();
        this.descripcion = descripcion;
        this.estado = false; // false -> Pendiente / true -> Finalizado
        this.fechaCreacion = moment().format("DD/MM/YYYY HH:mm");
        this.fechaLimite = fechaLimite ? new Date(fechaLimite).toISOString() : null;
    }

    finalizar() {
        this.estado = true;
    }

    tiempoRestanteMs() {
        if (!this.fechaLimite) return null;
        return new Date(this.fechaLimite) - new Date();
    }

    static desdeObjeto(objeto) {
        const tarea = new Tarea(objeto.descripcion, objeto.fechaLimite);
        tarea.id = objeto.id;
        tarea.estado = objeto.estado;
        tarea.fechaCreacion = objeto.fechaCreacion;
        return tarea;
    }
}

export default Tarea;