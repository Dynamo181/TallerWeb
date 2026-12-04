// Arreglos unidimensionales y bidimensionales de parámetros laborales
const CARGOS_LABORALES = ["Administrativo", "Contable", "Operativo"];
const REGIMENES_PENSION = ["ONP", "AFP"];

// Matriz bidimensional [cargo, bonificacionFija, recargoHoraExtra]
const MATRIZ_PARAMETROS_CARGO = [
    ["Administrativo", 150.00, 1.25],
    ["Contable", 300.00, 1.25],
    ["Operativo", 0.00, 1.25]
];

// Matriz bidimensional [codigoPension, tasaRetencion, tasaEsSalud]
const MATRIZ_TASAS_APORTE = [
    ["ONP", 0.13, 0.09],
    ["AFP", 0.115, 0.09]
];

/**
 * Representa a un colaborador dentro de la planilla mensual PLAME.
 */
class Trabajador {
    constructor(id, dni, nombre, cargo, sueldoBase, horasExtras, pension) {
        this.id = id;
        this.dni = dni;
        this.nombre = nombre;
        this.cargo = cargo;
        this.sueldoBase = parseFloat(sueldoBase);
        this.horasExtras = parseInt(horasExtras, 10) || 0;
        this.pension = pension;
    }

    obtenerParametroCargo() {
        for (let i = 0; i < MATRIZ_PARAMETROS_CARGO.length; i++) {
            if (MATRIZ_PARAMETROS_CARGO[i][0] === this.cargo) {
                return MATRIZ_PARAMETROS_CARGO[i];
            }
        }
        return ["Operativo", 0.00, 1.25];
    }

    obtenerParametroPension() {
        for (let i = 0; i < MATRIZ_TASAS_APORTE.length; i++) {
            if (MATRIZ_TASAS_APORTE[i][0] === this.pension) {
                return MATRIZ_TASAS_APORTE[i];
            }
        }
        return ["ONP", 0.13, 0.09];
    }

    calcularBonificacion() {
        return this.obtenerParametroCargo()[1];
    }

    calcularMontoHorasExtras() {
        const factor = this.obtenerParametroCargo()[2];
        const valorHoraOrdinaria = this.sueldoBase / 240;
        return valorHoraOrdinaria * factor * this.horasExtras;
    }

    calcularSueldoBruto() {
        return this.sueldoBase + this.calcularBonificacion() + this.calcularMontoHorasExtras();
    }

    calcularDescuentoPension() {
        const tasaPension = this.obtenerParametroPension()[1];
        return this.calcularSueldoBruto() * tasaPension;
    }

    calcularAporteEsSalud() {
        const tasaEsSalud = this.obtenerParametroPension()[2];
        return this.calcularSueldoBruto() * tasaEsSalud;
    }

    calcularSueldoNeto() {
        return this.calcularSueldoBruto() - this.calcularDescuentoPension();
    }

    calcularCostoEmpresa() {
        return this.calcularSueldoBruto() + this.calcularAporteEsSalud();
    }
}

/**
 * Administra la colección de trabajadores, operaciones CRUD, ordenamiento y matriz bidimensional.
 */
class GestorPlanilla {
    constructor(registrosIniciales = []) {
        this.trabajadores = [];
        registrosIniciales.forEach(item => {
            this.trabajadores.push(
                new Trabajador(item.id, item.dni, item.nombre, item.cargo, item.sueldoBase, item.horasExtras, item.pension)
            );
        });
    }

    insertar(trabajador) {
        this.trabajadores.push(trabajador);
    }

    buscarPorId(id) {
        return this.trabajadores.find(t => t.id === id) || null;
    }

    buscar(termino, filtroPension) {
        const q = termino.toLowerCase().trim();
        return this.trabajadores.filter(t => {
            const coincideTexto = q === "" ||
                t.nombre.toLowerCase().includes(q) ||
                t.dni.toLowerCase().includes(q) ||
                t.cargo.toLowerCase().includes(q);
            const coincidePension = filtroPension === "TODOS" || t.pension === filtroPension;
            return coincideTexto && coincidePension;
        });
    }

    editar(id, datos) {
        const trabajador = this.buscarPorId(id);
        if (!trabajador) return false;

        trabajador.dni = datos.dni;
        trabajador.nombre = datos.nombre;
        trabajador.cargo = datos.cargo;
        trabajador.sueldoBase = parseFloat(datos.sueldoBase);
        trabajador.horasExtras = parseInt(datos.horasExtras, 10) || 0;
        trabajador.pension = datos.pension;
        return true;
    }

    eliminar(id) {
        const longitudPrevia = this.trabajadores.length;
        this.trabajadores = this.trabajadores.filter(t => t.id !== id);
        return this.trabajadores.length < longitudPrevia;
    }

    ordenar(criterio) {
        const n = this.trabajadores.length;
        for (let i = 0; i < n - 1; i++) {
            for (let j = 0; j < n - i - 1; j++) {
                const actual = this.trabajadores[j];
                const siguiente = this.trabajadores[j + 1];
                let intercambiar = false;

                switch (criterio) {
                    case "neto-desc":
                        intercambiar = actual.calcularSueldoNeto() < siguiente.calcularSueldoNeto();
                        break;
                    case "neto-asc":
                        intercambiar = actual.calcularSueldoNeto() > siguiente.calcularSueldoNeto();
                        break;
                    case "nombre-asc":
                        intercambiar = actual.nombre.localeCompare(siguiente.nombre, "es") > 0;
                        break;
                    case "cargo-asc":
                        intercambiar = actual.cargo.localeCompare(siguiente.cargo, "es") > 0;
                        break;
                    default:
                        intercambiar = false;
                        break;
                }

                if (intercambiar) {
                    const temp = this.trabajadores[j];
                    this.trabajadores[j] = this.trabajadores[j + 1];
                    this.trabajadores[j + 1] = temp;
                }
            }
        }
    }

    calcularConsolidado(lista) {
        let sumaDescuentos = 0;
        let sumaEsSalud = 0;
        let sumaNetos = 0;
        let sumaCostoEmpresa = 0;

        for (let i = 0; i < lista.length; i++) {
            sumaDescuentos += lista[i].calcularDescuentoPension();
            sumaEsSalud += lista[i].calcularAporteEsSalud();
            sumaNetos += lista[i].calcularSueldoNeto();
            sumaCostoEmpresa += lista[i].calcularCostoEmpresa();
        }

        const promedioNeto = lista.length > 0 ? sumaNetos / lista.length : 0;

        return {
            totalTrabajadores: lista.length,
            sumaDescuentos: sumaDescuentos,
            sumaEsSalud: sumaEsSalud,
            sumaNetos: sumaNetos,
            sumaCostoEmpresa: sumaCostoEmpresa,
            promedioNeto: promedioNeto
        };
    }

    /**
     * Construye una matriz bidimensional [cargoIdx][col] donde:
     * col 0 = Neto ONP, col 1 = Neto AFP, col 2 = Cantidad, col 3 = Subtotal Neto
     */
    generarMatrizResumenCargoPension(lista) {
        const matriz = [];

        for (let f = 0; f < CARGOS_LABORALES.length; f++) {
            const cargoActual = CARGOS_LABORALES[f];
            const fila = [0, 0, 0, 0];

            for (let k = 0; k < lista.length; k++) {
                if (lista[k].cargo === cargoActual) {
                    const neto = lista[k].calcularSueldoNeto();
                    if (lista[k].pension === REGIMENES_PENSION[0]) {
                        fila[0] += neto;
                    } else {
                        fila[1] += neto;
                    }
                    fila[2] += 1;
                    fila[3] += neto;
                }
            }
            matriz.push(fila);
        }

        return matriz;
    }
}

const NOMINA_DEMO = [
    { id: 1001, dni: "72845120", nombre: "María Fernanda Quispe", cargo: "Contable", sueldoBase: 2600, horasExtras: 4, pension: "AFP" },
    { id: 1002, dni: "45198234", nombre: "Carlos Alberto Mendoza", cargo: "Administrativo", sueldoBase: 1950, horasExtras: 2, pension: "ONP" },
    { id: 1003, dni: "70912345", nombre: "Luis Enrique Paredes", cargo: "Operativo", sueldoBase: 1400, horasExtras: 8, pension: "AFP" }
];

const gestorPlanilla = new GestorPlanilla(NOMINA_DEMO);
let idEnEdicion = null;

const formPlanilla = document.getElementById("formPlanilla");
const tituloFormulario = document.getElementById("tituloFormularioPlanilla");
const avisoEdicion = document.getElementById("avisoEdicionPlanilla");
const btnAgregar = document.getElementById("btnAgregarTrabajador");
const btnCancelarEdicion = document.getElementById("btnCancelarEdicion");
const btnRestaurarDemo = document.getElementById("btnRestaurarDemo");
const buscadorPlanilla = document.getElementById("buscadorPlanilla");
const filtroPension = document.getElementById("filtroPension");
const criterioOrdenPlanilla = document.getElementById("criterioOrdenPlanilla");
const btnOrdenar = document.getElementById("btnOrdenar");
const tablaPlanilla = document.getElementById("tablaPlanilla");
const cuerpoTabla = document.getElementById("cuerpoTablaPlanilla");
const cuerpoMatriz = document.getElementById("cuerpoMatrizPlanilla");
const mensajeVacio = document.getElementById("mensajeVacio");
const resumenPlanilla = document.getElementById("resumenPlanilla");

function escaparHtml(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
}

function limpiarModoEdicion() {
    idEnEdicion = null;
    formPlanilla.reset();
    document.getElementById("horasExtras").value = "0";
    tituloFormulario.textContent = "Registro de Trabajador en Planilla";
    avisoEdicion.style.display = "none";
    btnAgregar.textContent = "Agregar a Planilla";
    btnCancelarEdicion.style.display = "none";
}

function guardarTrabajador() {
    const dni = document.getElementById("dniTrabajador").value.trim();
    const nombre = document.getElementById("nombreTrabajador").value.trim();
    const cargo = document.getElementById("cargoTrabajador").value;
    const sueldoBase = parseFloat(document.getElementById("sueldoBase").value);
    const horasExtras = parseInt(document.getElementById("horasExtras").value, 10) || 0;
    const pension = document.getElementById("sistemaPension").value;

    if (!/^\d{8}$/.test(dni)) {
        alert("Ingrese un DNI válido de exactamente 8 dígitos numéricos.");
        return;
    }

    if (nombre === "" || cargo === "" || isNaN(sueldoBase) || sueldoBase < 1025 || horasExtras < 0) {
        alert("Complete todos los campos correctamente (Sueldo base mínimo: S/ 1,025.00).");
        return;
    }

    if (idEnEdicion !== null) {
        gestorPlanilla.editar(idEnEdicion, { dni, nombre, cargo, sueldoBase, horasExtras, pension });
        alert("Registro del colaborador actualizado correctamente.");
        limpiarModoEdicion();
        renderizarTabla(false);
    } else {
        const nuevo = new Trabajador(Date.now(), dni, nombre, cargo, sueldoBase, horasExtras, pension);
        gestorPlanilla.insertar(nuevo);
        formPlanilla.reset();
        document.getElementById("horasExtras").value = "0";
        renderizarTabla(false);
    }
}

function cargarParaEditar(idTrabajador) {
    const trabajador = gestorPlanilla.buscarPorId(idTrabajador);
    if (!trabajador) return;

    idEnEdicion = trabajador.id;
    document.getElementById("dniTrabajador").value = trabajador.dni;
    document.getElementById("nombreTrabajador").value = trabajador.nombre;
    document.getElementById("cargoTrabajador").value = trabajador.cargo;
    document.getElementById("sueldoBase").value = trabajador.sueldoBase;
    document.getElementById("horasExtras").value = trabajador.horasExtras;
    document.getElementById("sistemaPension").value = trabajador.pension;

    tituloFormulario.textContent = "Editar Trabajador: " + trabajador.nombre;
    avisoEdicion.style.display = "block";
    btnAgregar.textContent = "Guardar Cambios";
    btnCancelarEdicion.style.display = "inline-block";
    formPlanilla.scrollIntoView({ behavior: "smooth", block: "center" });
}

function eliminarTrabajador(idTrabajador) {
    const trabajador = gestorPlanilla.buscarPorId(idTrabajador);
    if (!trabajador) return;

    if (confirm("¿Está seguro de eliminar a " + trabajador.nombre + " (DNI " + trabajador.dni + ") de la planilla?")) {
        if (idEnEdicion === idTrabajador) {
            limpiarModoEdicion();
        }
        gestorPlanilla.eliminar(idTrabajador);
        renderizarTabla(false);
    }
}

function renderizarMatrizBidimensional(lista) {
    const matriz = gestorPlanilla.generarMatrizResumenCargoPension(lista);
    cuerpoMatriz.innerHTML = "";

    let totalOnp = 0;
    let totalAfp = 0;
    let totalPersonas = 0;
    let totalGeneral = 0;

    for (let f = 0; f < CARGOS_LABORALES.length; f++) {
        totalOnp += matriz[f][0];
        totalAfp += matriz[f][1];
        totalPersonas += matriz[f][2];
        totalGeneral += matriz[f][3];

        const filaTr = document.createElement("tr");
        filaTr.innerHTML = `
            <td>${CARGOS_LABORALES[f]}</td>
            <td>S/ ${matriz[f][0].toFixed(2)}</td>
            <td>S/ ${matriz[f][1].toFixed(2)}</td>
            <td>${matriz[f][2]}</td>
            <td><strong>S/ ${matriz[f][3].toFixed(2)}</strong></td>
        `;
        cuerpoMatriz.appendChild(filaTr);
    }

    const filaTotal = document.createElement("tr");
    filaTotal.style.backgroundColor = "#e9f2f9";
    filaTotal.innerHTML = `
        <td>TOTAL CONSOLIDADO</td>
        <td><strong>S/ ${totalOnp.toFixed(2)}</strong></td>
        <td><strong>S/ ${totalAfp.toFixed(2)}</strong></td>
        <td><strong>${totalPersonas}</strong></td>
        <td><strong>S/ ${totalGeneral.toFixed(2)}</strong></td>
    `;
    cuerpoMatriz.appendChild(filaTotal);
}

function renderizarTabla(resaltarPrimero) {
    const listaFiltrada = gestorPlanilla.buscar(buscadorPlanilla.value, filtroPension.value);
    cuerpoTabla.innerHTML = "";

    if (listaFiltrada.length === 0) {
        tablaPlanilla.style.display = "none";
        resumenPlanilla.style.display = "none";
        mensajeVacio.style.display = "block";
        return;
    }

    mensajeVacio.style.display = "none";
    tablaPlanilla.style.display = "table";
    resumenPlanilla.style.display = "block";

    for (let i = 0; i < listaFiltrada.length; i++) {
        const t = listaFiltrada[i];
        const fila = document.createElement("tr");
        if (resaltarPrimero && i === 0) {
            fila.className = "fila-destacada";
        }

        fila.innerHTML = `
            <td>${escaparHtml(t.dni)}</td>
            <td><strong>${escaparHtml(t.nombre)}</strong></td>
            <td>${escaparHtml(t.cargo)} <span class="badge-proximo">${escaparHtml(t.pension)}</span></td>
            <td>S/ ${t.calcularSueldoBruto().toFixed(2)}</td>
            <td>S/ ${t.calcularDescuentoPension().toFixed(2)}</td>
            <td>S/ ${t.calcularAporteEsSalud().toFixed(2)}</td>
            <td><strong>S/ ${t.calcularSueldoNeto().toFixed(2)}</strong></td>
            <td>
                <div class="celda-acciones">
                    <button type="button" class="btn-tabla btn-editar" onclick="cargarParaEditar(${t.id})">Editar</button>
                    <button type="button" class="btn-tabla btn-peligro" onclick="eliminarTrabajador(${t.id})">Eliminar</button>
                </div>
            </td>
        `;
        cuerpoTabla.appendChild(fila);
    }

    const consolidado = gestorPlanilla.calcularConsolidado(listaFiltrada);
    document.getElementById("totalTrabajadores").textContent = consolidado.totalTrabajadores;
    document.getElementById("totalDescuentos").textContent = "S/ " + consolidado.sumaDescuentos.toFixed(2);
    document.getElementById("totalEsSalud").textContent = "S/ " + consolidado.sumaEsSalud.toFixed(2);
    document.getElementById("totalNetoPagar").textContent = "S/ " + consolidado.sumaNetos.toFixed(2);
    document.getElementById("totalCostoEmpresa").textContent = "S/ " + consolidado.sumaCostoEmpresa.toFixed(2);
    document.getElementById("promedioNeto").textContent = "S/ " + consolidado.promedioNeto.toFixed(2);

    renderizarMatrizBidimensional(listaFiltrada);
}

btnAgregar.addEventListener("click", guardarTrabajador);
btnCancelarEdicion.addEventListener("click", limpiarModoEdicion);

btnRestaurarDemo.addEventListener("click", function () {
    if (confirm("¿Desea restaurar la nómina de demostración inicial?")) {
        gestorPlanilla.trabajadores = NOMINA_DEMO.map(item =>
            new Trabajador(item.id, item.dni, item.nombre, item.cargo, item.sueldoBase, item.horasExtras, item.pension)
        );
        limpiarModoEdicion();
        buscadorPlanilla.value = "";
        filtroPension.value = "TODOS";
        renderizarTabla(false);
    }
});

btnOrdenar.addEventListener("click", function () {
    if (gestorPlanilla.trabajadores.length < 2) {
        alert("Debe haber al menos 2 trabajadores registrados para ordenar.");
        return;
    }
    gestorPlanilla.ordenar(criterioOrdenPlanilla.value);
    renderizarTabla(true);
});

criterioOrdenPlanilla.addEventListener("change", function () {
    if (gestorPlanilla.trabajadores.length >= 2) {
        gestorPlanilla.ordenar(criterioOrdenPlanilla.value);
        renderizarTabla(true);
    }
});

buscadorPlanilla.addEventListener("input", function () {
    renderizarTabla(false);
});

filtroPension.addEventListener("change", function () {
    renderizarTabla(false);
});

renderizarTabla(false);
