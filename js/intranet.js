// Matriz bidimensional de clientes corporativos [ruc, clave, razonSocial, regimen, situacion]
const MATRIZ_CLIENTES_DATA = [
    ["11111111111", "1234", "Inversiones Andinas S.A.C.", "Régimen MYPE Tributario", "Al día ante SUNAT"],
    ["22222222222", "admin", "Constructora del Sur E.I.R.L.", "Régimen General", "Con saldo pendiente"]
];

// Matriz bidimensional de tasas tributarias [regimen, tasaPagoCuenta, tasaIgv]
const MATRIZ_TASAS_REGIMEN = [
    ["Régimen MYPE Tributario", 0.01, 0.18],
    ["Régimen General", 0.015, 0.18]
];

// Arreglo unidimensional de estados posibles
const ESTADOS_OBLIGACION = ["Pagado", "Pendiente"];

/**
 * Representa una empresa cliente registrada en la intranet.
 */
class ClienteCorporativo {
    constructor(ruc, clave, razonSocial, regimen, situacion) {
        this.ruc = ruc;
        this.clave = clave;
        this.razonSocial = razonSocial;
        this.regimen = regimen;
        this.situacion = situacion;
    }

    validarCredenciales(ruc, clave) {
        return this.ruc === ruc && this.clave === clave;
    }

    obtenerTasaPagoCuenta() {
        for (let i = 0; i < MATRIZ_TASAS_REGIMEN.length; i++) {
            if (MATRIZ_TASAS_REGIMEN[i][0] === this.regimen) {
                return MATRIZ_TASAS_REGIMEN[i][1];
            }
        }
        return 0.015;
    }
}

/**
 * Representa una obligación o declaración tributaria mensual de un cliente.
 */
class ObligacionTributaria {
    constructor(id, periodo, tributo, monto, estado) {
        this.id = id;
        this.periodo = periodo;
        this.tributo = tributo;
        this.monto = parseFloat(monto);
        this.estado = estado;
    }

    marcarPagado() {
        this.estado = "Pagado";
    }
}

/**
 * Gestiona la autenticación de clientes, las operaciones CRUD y análisis matricial.
 */
class GestorIntranet {
    constructor(matrizClientes) {
        this.clientes = [];
        for (let i = 0; i < matrizClientes.length; i++) {
            const fila = matrizClientes[i];
            this.clientes.push(new ClienteCorporativo(fila[0], fila[1], fila[2], fila[3], fila[4]));
        }
        this.clienteActual = null;
        this.obligaciones = [];
    }

    autenticar(ruc, clave) {
        let i = 0;
        while (i < this.clientes.length) {
            if (this.clientes[i].validarCredenciales(ruc, clave)) {
                this.clienteActual = this.clientes[i];
                return this.clienteActual;
            }
            i++;
        }
        return null;
    }

    recuperarClave(ruc) {
        for (let i = 0; i < this.clientes.length; i++) {
            if (this.clientes[i].ruc === ruc) {
                return this.clientes[i].clave;
            }
        }
        return "";
    }

    cargarObligacionesIniciales(listaInicial) {
        this.obligaciones = listaInicial.map(d =>
            new ObligacionTributaria(d.id, d.periodo, d.tributo, d.monto, d.estado)
        );
    }

    insertar(obligacion) {
        this.obligaciones.push(obligacion);
    }

    buscarPorId(id) {
        return this.obligaciones.find(o => o.id === id) || null;
    }

    buscar(termino, estadoFiltro) {
        const q = termino.toLowerCase().trim();
        return this.obligaciones.filter(o => {
            const coincideTexto = q === "" ||
                o.periodo.toLowerCase().includes(q) ||
                o.tributo.toLowerCase().includes(q);
            const coincideEstado = estadoFiltro === "TODOS" || o.estado === estadoFiltro;
            return coincideTexto && coincideEstado;
        });
    }

    editar(id, datos) {
        const ob = this.buscarPorId(id);
        if (!ob) return false;
        ob.periodo = datos.periodo;
        ob.tributo = datos.tributo;
        ob.monto = parseFloat(datos.monto);
        ob.estado = datos.estado;
        return true;
    }

    eliminar(id) {
        const previo = this.obligaciones.length;
        this.obligaciones = this.obligaciones.filter(o => o.id !== id);
        return this.obligaciones.length < previo;
    }

    ordenar(criterio) {
        const n = this.obligaciones.length;
        for (let i = 0; i < n - 1; i++) {
            for (let j = 0; j < n - i - 1; j++) {
                const actual = this.obligaciones[j];
                const siguiente = this.obligaciones[j + 1];
                let intercambiar = false;

                switch (criterio) {
                    case "monto-desc":
                        intercambiar = actual.monto < siguiente.monto;
                        break;
                    case "monto-asc":
                        intercambiar = actual.monto > siguiente.monto;
                        break;
                    case "tributo-asc":
                        intercambiar = actual.tributo.localeCompare(siguiente.tributo, "es") > 0;
                        break;
                    case "estado-asc":
                        intercambiar = actual.estado.localeCompare(siguiente.estado, "es") > 0;
                        break;
                    default:
                        intercambiar = false;
                        break;
                }

                if (intercambiar) {
                    const temp = this.obligaciones[j];
                    this.obligaciones[j] = this.obligaciones[j + 1];
                    this.obligaciones[j + 1] = temp;
                }
            }
        }
    }

    /**
     * Genera matriz bidimensional [estadoIdx][col]:
     * col 0 = cantidad, col 1 = montoAcumulado, col 2 = porcentaje
     */
    generarMatrizPorEstado(lista) {
        let montoTotalGlobal = 0;
        for (let k = 0; k < lista.length; k++) {
            montoTotalGlobal += lista[k].monto;
        }

        const matriz = [];
        for (let f = 0; f < ESTADOS_OBLIGACION.length; f++) {
            const estadoActual = ESTADOS_OBLIGACION[f];
            let cantidad = 0;
            let monto = 0;

            for (let k = 0; k < lista.length; k++) {
                if (lista[k].estado === estadoActual) {
                    cantidad += 1;
                    monto += lista[k].monto;
                }
            }

            const porcentaje = montoTotalGlobal > 0 ? (monto / montoTotalGlobal) * 100 : 0;
            matriz.push([cantidad, monto, porcentaje]);
        }

        return matriz;
    }
}

const declaracionesIniciales = [
    { id: 1, periodo: "Setiembre 2026", tributo: "PDT 621 IGV - Renta", monto: 1450.00, estado: "Pagado" },
    { id: 2, periodo: "Octubre 2026", tributo: "Planilla Electrónica PLAME", monto: 890.00, estado: "Pendiente" },
    { id: 3, periodo: "Noviembre 2026", tributo: "PDT 621 IGV - Renta", monto: 1620.00, estado: "Pendiente" }
];

const gestorIntranet = new GestorIntranet(MATRIZ_CLIENTES_DATA);
let idObligacionEditando = null;

const btnIngresar = document.getElementById("btnIngresar");
const btnRecuperar = document.getElementById("btnRecuperar");
const btnCerrarSesion = document.getElementById("btnCerrarSesion");
const btnAbrirModal = document.getElementById("btnAbrirModal");
const btnCerrarModal = document.getElementById("btnCerrarModal");
const modalConstancia = document.getElementById("modalConstancia");

const avisoEdicionIntranet = document.getElementById("avisoEdicionIntranet");
const tituloFormObligacion = document.getElementById("tituloFormObligacion");
const btnGuardarObligacion = document.getElementById("btnGuardarObligacion");
const btnCancelarEdicionIntranet = document.getElementById("btnCancelarEdicionIntranet");
const buscadorIntranet = document.getElementById("buscadorIntranet");
const filtroEstadoIntranet = document.getElementById("filtroEstadoIntranet");
const criterioOrdenIntranet = document.getElementById("criterioOrdenIntranet");
const btnOrdenarIntranet = document.getElementById("btnOrdenarIntranet");

function escaparIntranet(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
}

btnIngresar.addEventListener("click", function () {
    const rucIngresado = document.getElementById("inputRuc").value.trim();
    const claveIngresada = document.getElementById("inputClave").value.trim();

    if (rucIngresado.length !== 11 || claveIngresada === "") {
        alert("Ingrese un RUC válido de 11 dígitos y su clave de acceso.");
        return;
    }

    const cliente = gestorIntranet.autenticar(rucIngresado, claveIngresada);
    if (cliente) {
        gestorIntranet.cargarObligacionesIniciales(declaracionesIniciales);
        limpiarEdicionObligacion();
        mostrarPanelCliente();
    } else {
        alert("Credenciales incorrectas. Verifique su RUC o contraseña.");
    }
});

btnRecuperar.addEventListener("click", function () {
    const rucConsulta = prompt("Ingrese el número de RUC (11 dígitos) para recuperar su clave:");
    if (rucConsulta === null || rucConsulta.trim() === "") {
        return;
    }

    const claveEncontrada = gestorIntranet.recuperarClave(rucConsulta.trim());
    if (claveEncontrada !== "") {
        alert("Validación exitosa. Su clave registrada es: " + claveEncontrada);
    } else {
        alert("El RUC ingresado no figura en nuestra cartera de clientes.");
    }
});

function mostrarPanelCliente() {
    const cliente = gestorIntranet.clienteActual;
    document.getElementById("cajaLogin").style.display = "none";
    document.getElementById("panelCliente").style.display = "block";
    document.getElementById("bienvenidaEmpresa").textContent = "Bienvenido, " + cliente.razonSocial;
    document.getElementById("datosRegimenCliente").innerHTML =
        "<strong>RUC:</strong> " + escaparIntranet(cliente.ruc) +
        " | <strong>Régimen:</strong> " + escaparIntranet(cliente.regimen) +
        " | <strong>Pago a cuenta referencial:</strong> " + (cliente.obtenerTasaPagoCuenta() * 100).toFixed(1) + "%";
    renderizarDeclaraciones(false);
}

function limpiarEdicionObligacion() {
    idObligacionEditando = null;
    document.getElementById("periodoObligacion").value = "";
    document.getElementById("tributoObligacion").value = "";
    document.getElementById("montoObligacion").value = "";
    document.getElementById("estadoObligacion").value = "Pendiente";
    avisoEdicionIntranet.style.display = "none";
    tituloFormObligacion.textContent = "Registrar Nueva Obligación / Tributo";
    btnGuardarObligacion.textContent = "Insertar Obligación";
    btnCancelarEdicionIntranet.style.display = "none";
}

function guardarObligacion() {
    const periodo = document.getElementById("periodoObligacion").value.trim();
    const tributo = document.getElementById("tributoObligacion").value.trim();
    const monto = parseFloat(document.getElementById("montoObligacion").value);
    const estado = document.getElementById("estadoObligacion").value;

    if (periodo === "" || tributo === "" || isNaN(monto) || monto <= 0) {
        alert("Complete el periodo, el tributo y un monto válido mayor a 0.");
        return;
    }

    if (idObligacionEditando !== null) {
        gestorIntranet.editar(idObligacionEditando, { periodo, tributo, monto, estado });
        alert("Obligación actualizada correctamente.");
        limpiarEdicionObligacion();
        renderizarDeclaraciones(false);
    } else {
        const nueva = new ObligacionTributaria(Date.now(), periodo, tributo, monto, estado);
        gestorIntranet.insertar(nueva);
        limpiarEdicionObligacion();
        renderizarDeclaraciones(false);
    }
}

function editarObligacion(id) {
    const ob = gestorIntranet.buscarPorId(id);
    if (!ob) return;

    idObligacionEditando = ob.id;
    document.getElementById("periodoObligacion").value = ob.periodo;
    document.getElementById("tributoObligacion").value = ob.tributo;
    document.getElementById("montoObligacion").value = ob.monto.toFixed(2);
    document.getElementById("estadoObligacion").value = ob.estado;

    avisoEdicionIntranet.style.display = "block";
    tituloFormObligacion.textContent = "Editar Obligación: " + ob.tributo;
    btnGuardarObligacion.textContent = "Guardar Cambios";
    btnCancelarEdicionIntranet.style.display = "inline-block";
}

function eliminarObligacion(id) {
    const ob = gestorIntranet.buscarPorId(id);
    if (!ob) return;

    if (confirm("¿Desea eliminar la obligación " + ob.tributo + " (" + ob.periodo + ")?")) {
        if (idObligacionEditando === id) {
            limpiarEdicionObligacion();
        }
        gestorIntranet.eliminar(id);
        renderizarDeclaraciones(false);
    }
}

function confirmarPago(id) {
    const ob = gestorIntranet.buscarPorId(id);
    if (!ob) return;

    const acepto = confirm("¿Confirma el registro de pago para " + ob.tributo + " (" + ob.periodo + ")?");
    if (acepto) {
        ob.marcarPagado();
        renderizarDeclaraciones(false);
        alert("Pago registrado correctamente en el sistema.");
    }
}

function renderizarMatrizIntranet(lista) {
    const matriz = gestorIntranet.generarMatrizPorEstado(lista);
    const tbodyMatriz = document.getElementById("cuerpoMatrizIntranet");
    tbodyMatriz.innerHTML = "";

    let totalCantidad = 0;
    let totalMonto = 0;

    for (let f = 0; f < ESTADOS_OBLIGACION.length; f++) {
        totalCantidad += matriz[f][0];
        totalMonto += matriz[f][1];

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${ESTADOS_OBLIGACION[f]}</td>
            <td>${matriz[f][0]}</td>
            <td>S/ ${matriz[f][1].toFixed(2)}</td>
            <td>${matriz[f][2].toFixed(1)}%</td>
        `;
        tbodyMatriz.appendChild(tr);
    }

    const trTotal = document.createElement("tr");
    trTotal.style.backgroundColor = "#e9f2f9";
    trTotal.innerHTML = `
        <td>TOTAL GENERAL</td>
        <td><strong>${totalCantidad}</strong></td>
        <td><strong>S/ ${totalMonto.toFixed(2)}</strong></td>
        <td><strong>${totalCantidad > 0 ? "100.0%" : "0.0%"}</strong></td>
    `;
    tbodyMatriz.appendChild(trTotal);

    document.getElementById("kpiTotalObligaciones").textContent = totalCantidad;
    document.getElementById("kpiTotalPagado").textContent = "S/ " + matriz[0][1].toFixed(2);
    document.getElementById("kpiSaldoPendiente").textContent = "S/ " + matriz[1][1].toFixed(2);
}

function renderizarDeclaraciones(resaltarPrimero) {
    const tbody = document.getElementById("tablaDeclaracionesCliente");
    const lista = gestorIntranet.buscar(buscadorIntranet.value, filtroEstadoIntranet.value);
    tbody.innerHTML = "";

    if (lista.length === 0) {
        const filaVacia = document.createElement("tr");
        filaVacia.innerHTML = `<td colspan="5" style="text-align: center;">No hay obligaciones que coincidan con la búsqueda.</td>`;
        tbody.appendChild(filaVacia);
        renderizarMatrizIntranet([]);
        return;
    }

    lista.forEach(function (dec, indice) {
        const fila = document.createElement("tr");
        if (resaltarPrimero && indice === 0) {
            fila.className = "fila-destacada";
        }
        const claseBadge = (dec.estado === "Pagado") ? "badge-al-dia" : "badge-proximo";
        const botonPago = (dec.estado === "Pagado")
            ? ""
            : `<button type="button" class="btn-tabla btn-exito" onclick="confirmarPago(${dec.id})">Pagar</button>`;

        fila.innerHTML = `
            <td>${escaparIntranet(dec.periodo)}</td>
            <td><strong>${escaparIntranet(dec.tributo)}</strong></td>
            <td>S/ ${dec.monto.toFixed(2)}</td>
            <td><span class="${claseBadge}">${escaparIntranet(dec.estado)}</span></td>
            <td>
                <div class="celda-acciones">
                    ${botonPago}
                    <button type="button" class="btn-tabla btn-editar" onclick="editarObligacion(${dec.id})">Editar</button>
                    <button type="button" class="btn-tabla btn-peligro" onclick="eliminarObligacion(${dec.id})">Eliminar</button>
                </div>
            </td>
        `;
        tbody.appendChild(fila);
    });

    renderizarMatrizIntranet(lista);
}

btnGuardarObligacion.addEventListener("click", guardarObligacion);
btnCancelarEdicionIntranet.addEventListener("click", limpiarEdicionObligacion);

btnOrdenarIntranet.addEventListener("click", function () {
    if (gestorIntranet.obligaciones.length < 2) {
        alert("Debe haber al menos 2 obligaciones registradas para ordenar.");
        return;
    }
    gestorIntranet.ordenar(criterioOrdenIntranet.value);
    renderizarDeclaraciones(true);
});

criterioOrdenIntranet.addEventListener("change", function () {
    if (gestorIntranet.obligaciones.length >= 2) {
        gestorIntranet.ordenar(criterioOrdenIntranet.value);
        renderizarDeclaraciones(true);
    }
});

buscadorIntranet.addEventListener("input", function () {
    renderizarDeclaraciones(false);
});

filtroEstadoIntranet.addEventListener("change", function () {
    renderizarDeclaraciones(false);
});

btnAbrirModal.addEventListener("click", function () {
    const cliente = gestorIntranet.clienteActual;
    const matriz = gestorIntranet.generarMatrizPorEstado(gestorIntranet.obligaciones);
    const estadoResumen = matriz[1][1] > 0 ? "Con saldo pendiente (S/ " + matriz[1][1].toFixed(2) + ")" : "Al día ante SUNAT";

    document.getElementById("modalEmpresaTexto").innerHTML = "<strong>Razón Social:</strong> " + escaparIntranet(cliente.razonSocial);
    document.getElementById("modalRucTexto").innerHTML = "<strong>RUC:</strong> " + escaparIntranet(cliente.ruc) + " (" + escaparIntranet(cliente.regimen) + ")";
    document.getElementById("modalEstadoTexto").innerHTML = "<strong>Situación Tributaria:</strong> " + estadoResumen;
    document.getElementById("modalResumenMontoTexto").innerHTML =
        "<strong>Total Pagado:</strong> S/ " + matriz[0][1].toFixed(2) + " | <strong>Pendiente:</strong> S/ " + matriz[1][1].toFixed(2);
    modalConstancia.style.display = "flex";
});

btnCerrarModal.addEventListener("click", function () {
    modalConstancia.style.display = "none";
});

window.addEventListener("click", function (e) {
    if (e.target === modalConstancia) {
        modalConstancia.style.display = "none";
    }
});

btnCerrarSesion.addEventListener("click", function () {
    if (confirm("¿Desea cerrar su sesión en la Intranet?")) {
        gestorIntranet.clienteActual = null;
        limpiarEdicionObligacion();
        document.getElementById("formLogin").reset();
        document.getElementById("panelCliente").style.display = "none";
        document.getElementById("cajaLogin").style.display = "block";
    }
});
