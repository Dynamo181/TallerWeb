const UIT_2026 = 5500;

// Arreglo unidimensional de categorías tributarias
const CATEGORIAS_TRIBUTARIAS = [
    "Declaraciones",
    "Libros Contables",
    "Comprobantes",
    "Registros RUC"
];

// Matriz bidimensional [nombreRegimen, topeMensual, requiereFactura, tasaRenta, descripcion, etiquetaCuota]
const MATRIZ_REGIMENES = [
    [
        "Nuevo RUS (NRUS)",
        8000,
        false,
        0,
        "Ideal para pequeños negocios que solo emiten boletas de venta a consumidores finales.",
        "Cuota fija mensual"
    ],
    [
        "Régimen Especial de Renta (RER)",
        43750,
        true,
        0.015,
        "Permite emitir facturas y boletas sin llevar contabilidad completa (solo Registro de Compras y Ventas).",
        "Impuesto a la Renta mensual estimado (1.5%)"
    ],
    [
        "Régimen MYPE Tributario (RMT)",
        779166,
        true,
        0.01,
        "Diseñado para micro y pequeñas empresas con tasas progresivas sobre la utilidad anual.",
        "Pago a cuenta mensual estimado (1.0%)"
    ],
    [
        "Régimen General (RG)",
        Infinity,
        true,
        0.015,
        "Para empresas de gran volumen sin límite de ingresos ni restricción de actividades.",
        "Pago a cuenta mensual estimado (1.5%)"
    ]
];

/**
 * Representa una infracción tributaria tipificada en el Código Tributario SUNAT.
 */
class InfraccionTributaria {
    constructor(id, articulo, categoria, descripcion, porcentajeUit) {
        this.id = id;
        this.articulo = articulo;
        this.categoria = categoria;
        this.descripcion = descripcion;
        this.porcentajeUit = parseFloat(porcentajeUit);
    }

    calcularMultaBase(valorUit) {
        return valorUit * this.porcentajeUit;
    }

    calcularRebaja(tasaGradualidad, valorUit) {
        return this.calcularMultaBase(valorUit) * tasaGradualidad;
    }

    calcularMultaFinal(tasaGradualidad, valorUit) {
        return this.calcularMultaBase(valorUit) - this.calcularRebaja(tasaGradualidad, valorUit);
    }
}

/**
 * Administra la evaluación de regímenes y el catálogo CRUD de infracciones tributarias.
 */
class EvaluadorTributario {
    constructor(valorUit, catalogoInicial = []) {
        this.valorUit = valorUit;
        this.infracciones = catalogoInicial.map(item =>
            new InfraccionTributaria(item.id, item.articulo, item.categoria, item.descripcion, item.porcentajeUit)
        );
    }

    evaluarRegimen(ingresos, emiteFactura) {
        for (let i = 0; i < MATRIZ_REGIMENES.length; i++) {
            const fila = MATRIZ_REGIMENES[i];
            const nombre = fila[0];
            const tope = fila[1];
            const soloSinFactura = !fila[2];
            const tasa = fila[3];
            const descripcion = fila[4];
            const etiqueta = fila[5];

            if (i === 0 && ingresos <= tope && !emiteFactura && soloSinFactura) {
                const cuota = (ingresos <= 5000) ? 20 : 50;
                return {
                    titulo: "Régimen Recomendado: " + nombre,
                    descripcion: descripcion,
                    cuotaTexto: etiqueta + ": S/ " + cuota.toFixed(2)
                };
            }

            if (i > 0 && ingresos <= tope) {
                const montoCalculado = ingresos * tasa;
                return {
                    titulo: "Régimen Recomendado: " + nombre,
                    descripcion: descripcion,
                    cuotaTexto: etiqueta + ": S/ " + montoCalculado.toFixed(2) + " + IGV"
                };
            }
        }
        return null;
    }

    insertar(infraccion) {
        this.infracciones.push(infraccion);
    }

    buscarPorId(id) {
        return this.infracciones.find(item => item.id === id) || null;
    }

    buscar(termino, categoriaFiltro) {
        const q = termino.toLowerCase().trim();
        return this.infracciones.filter(item => {
            const coincideTexto = q === "" ||
                item.articulo.toLowerCase().includes(q) ||
                item.descripcion.toLowerCase().includes(q) ||
                item.categoria.toLowerCase().includes(q);
            const coincideCategoria = categoriaFiltro === "TODAS" || item.categoria === categoriaFiltro;
            return coincideTexto && coincideCategoria;
        });
    }

    editar(id, datos) {
        const inf = this.buscarPorId(id);
        if (!inf) return false;
        inf.articulo = datos.articulo;
        inf.categoria = datos.categoria;
        inf.descripcion = datos.descripcion;
        inf.porcentajeUit = parseFloat(datos.porcentajeUit);
        return true;
    }

    eliminar(id) {
        const previo = this.infracciones.length;
        this.infracciones = this.infracciones.filter(item => item.id !== id);
        return this.infracciones.length < previo;
    }

    ordenar(criterio, tasaGradualidad) {
        const n = this.infracciones.length;
        for (let i = 0; i < n - 1; i++) {
            for (let j = 0; j < n - i - 1; j++) {
                const actual = this.infracciones[j];
                const siguiente = this.infracciones[j + 1];
                let intercambiar = false;

                switch (criterio) {
                    case "multa-desc":
                        intercambiar = actual.calcularMultaFinal(tasaGradualidad, this.valorUit) <
                            siguiente.calcularMultaFinal(tasaGradualidad, this.valorUit);
                        break;
                    case "multa-asc":
                        intercambiar = actual.calcularMultaFinal(tasaGradualidad, this.valorUit) >
                            siguiente.calcularMultaFinal(tasaGradualidad, this.valorUit);
                        break;
                    case "articulo-asc":
                        intercambiar = actual.articulo.localeCompare(siguiente.articulo, "es") > 0;
                        break;
                    case "categoria-asc":
                        intercambiar = actual.categoria.localeCompare(siguiente.categoria, "es") > 0;
                        break;
                    default:
                        intercambiar = false;
                        break;
                }

                if (intercambiar) {
                    const temp = this.infracciones[j];
                    this.infracciones[j] = this.infracciones[j + 1];
                    this.infracciones[j + 1] = temp;
                }
            }
        }
    }

    /**
     * Genera matriz bidimensional [categoriaIdx][col]:
     * col 0 = cantidad, col 1 = multaBase, col 2 = ahorro, col 3 = multaNeta
     */
    generarMatrizPorCategoria(lista, tasaGradualidad) {
        const matriz = [];
        for (let f = 0; f < CATEGORIAS_TRIBUTARIAS.length; f++) {
            const cat = CATEGORIAS_TRIBUTARIAS[f];
            const fila = [0, 0, 0, 0];

            for (let k = 0; k < lista.length; k++) {
                if (lista[k].categoria === cat) {
                    fila[0] += 1;
                    fila[1] += lista[k].calcularMultaBase(this.valorUit);
                    fila[2] += lista[k].calcularRebaja(tasaGradualidad, this.valorUit);
                    fila[3] += lista[k].calcularMultaFinal(tasaGradualidad, this.valorUit);
                }
            }
            matriz.push(fila);
        }
        return matriz;
    }
}

const CATALOGO_SUNAT_DEMO = [
    { id: 1, articulo: "Art. 176 Num. 1", categoria: "Declaraciones", descripcion: "No presentar las declaraciones juradas dentro de los plazos establecidos.", porcentajeUit: 1.0 },
    { id: 2, articulo: "Art. 175 Num. 1", categoria: "Libros Contables", descripcion: "Omitir llevar los libros de contabilidad u otros registros exigidos.", porcentajeUit: 0.6 },
    { id: 3, articulo: "Art. 174 Num. 1", categoria: "Comprobantes", descripcion: "No emitir y/o no otorgar comprobantes de pago o documentos complementarios.", porcentajeUit: 1.0 },
    { id: 4, articulo: "Art. 173 Num. 1", categoria: "Registros RUC", descripcion: "No inscribirse en los registros de la Administración Tributaria (RUC).", porcentajeUit: 1.0 },
    { id: 5, articulo: "Art. 175 Num. 5", categoria: "Libros Contables", descripcion: "Llevar con atraso mayor al permitido los libros contables electrónicos.", porcentajeUit: 0.3 },
    { id: 6, articulo: "Art. 178 Num. 1", categoria: "Declaraciones", descripcion: "Declarar cifras o datos falsos que determinen un menor tributo a pagar.", porcentajeUit: 0.5 }
];

const evaluador = new EvaluadorTributario(UIT_2026, CATALOGO_SUNAT_DEMO);
let idInfraccionEditando = null;

const btnEvaluar = document.getElementById("btnEvaluarRegimen");
const formInfraccion = document.getElementById("formInfraccion");
const avisoEdicionInf = document.getElementById("avisoEdicionInfraccion");
const btnGuardarInf = document.getElementById("btnGuardarInfraccion");
const btnCancelarEdicionInf = document.getElementById("btnCancelarEdicionInf");
const btnRestaurarInf = document.getElementById("btnRestaurarInfracciones");
const buscador = document.getElementById("buscadorInfraccion");
const filtroCategoriaInf = document.getElementById("filtroCategoriaInf");
const criterioOrdenInf = document.getElementById("criterioOrdenInf");
const btnOrdenarInf = document.getElementById("btnOrdenarInfracciones");
const selectSubsanacion = document.getElementById("tipoSubsanacion");
const cuerpoInfracciones = document.getElementById("cuerpoInfracciones");
const cuerpoMatrizTributos = document.getElementById("cuerpoMatrizTributos");

function escaparTexto(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
}

btnEvaluar.addEventListener("click", function () {
    const ingresos = parseFloat(document.getElementById("ingresoMensual").value);
    const emiteFactura = document.getElementById("emiteFactura").checked;
    const cajaResultado = document.getElementById("resultadoRegimen");
    const titulo = document.getElementById("tituloRegimen");
    const descripcion = document.getElementById("descripcionRegimen");
    const cuota = document.getElementById("cuotaEstimada");

    if (isNaN(ingresos) || ingresos <= 0) {
        alert("Ingrese un monto de ingresos mensuales válido.");
        return;
    }

    const resultado = evaluador.evaluarRegimen(ingresos, emiteFactura);
    if (resultado) {
        cajaResultado.style.display = "block";
        titulo.textContent = resultado.titulo;
        descripcion.textContent = resultado.descripcion;
        cuota.textContent = resultado.cuotaTexto;
    }
});

function limpiarEdicionInfraccion() {
    idInfraccionEditando = null;
    document.getElementById("articuloInfraccion").value = "";
    document.getElementById("categoriaInfraccion").value = "Declaraciones";
    document.getElementById("porcentajeUitInput").value = "";
    document.getElementById("descripcionInfraccion").value = "";
    avisoEdicionInf.style.display = "none";
    btnGuardarInf.textContent = "Insertar Infracción";
    btnCancelarEdicionInf.style.display = "none";
}

function guardarInfraccion() {
    const articulo = document.getElementById("articuloInfraccion").value.trim();
    const categoria = document.getElementById("categoriaInfraccion").value;
    const porcentaje = parseFloat(document.getElementById("porcentajeUitInput").value);
    const descripcion = document.getElementById("descripcionInfraccion").value.trim();

    if (articulo === "" || descripcion === "" || isNaN(porcentaje) || porcentaje <= 0) {
        alert("Complete el artículo, descripción y un porcentaje UIT mayor a 0.");
        return;
    }

    const porcentajeDecimal = porcentaje / 100;

    if (idInfraccionEditando !== null) {
        evaluador.editar(idInfraccionEditando, {
            articulo: articulo,
            categoria: categoria,
            descripcion: descripcion,
            porcentajeUit: porcentajeDecimal
        });
        alert("Infracción tributaria actualizada correctamente.");
        limpiarEdicionInfraccion();
        renderizarInfracciones(false);
    } else {
        const nueva = new InfraccionTributaria(Date.now(), articulo, categoria, descripcion, porcentajeDecimal);
        evaluador.insertar(nueva);
        limpiarEdicionInfraccion();
        renderizarInfracciones(false);
    }
}

function editarInfraccion(id) {
    const inf = evaluador.buscarPorId(id);
    if (!inf) return;

    idInfraccionEditando = inf.id;
    document.getElementById("articuloInfraccion").value = inf.articulo;
    document.getElementById("categoriaInfraccion").value = inf.categoria;
    document.getElementById("porcentajeUitInput").value = Math.round(inf.porcentajeUit * 100);
    document.getElementById("descripcionInfraccion").value = inf.descripcion;

    avisoEdicionInf.style.display = "block";
    btnGuardarInf.textContent = "Guardar Cambios";
    btnCancelarEdicionInf.style.display = "inline-block";
    formInfraccion.scrollIntoView({ behavior: "smooth", block: "center" });
}

function eliminarInfraccion(id) {
    const inf = evaluador.buscarPorId(id);
    if (!inf) return;

    if (confirm("¿Desea eliminar la infracción " + inf.articulo + " del catálogo?")) {
        if (idInfraccionEditando === id) {
            limpiarEdicionInfraccion();
        }
        evaluador.eliminar(id);
        renderizarInfracciones(false);
    }
}

function renderizarMatrizTributos(lista, rebaja) {
    const matriz = evaluador.generarMatrizPorCategoria(lista, rebaja);
    cuerpoMatrizTributos.innerHTML = "";

    let sumaCantidad = 0;
    let sumaBase = 0;
    let sumaAhorro = 0;
    let sumaNeta = 0;

    for (let f = 0; f < CATEGORIAS_TRIBUTARIAS.length; f++) {
        sumaCantidad += matriz[f][0];
        sumaBase += matriz[f][1];
        sumaAhorro += matriz[f][2];
        sumaNeta += matriz[f][3];

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${CATEGORIAS_TRIBUTARIAS[f]}</td>
            <td>${matriz[f][0]}</td>
            <td>S/ ${matriz[f][1].toFixed(2)}</td>
            <td>S/ ${matriz[f][2].toFixed(2)}</td>
            <td><strong>S/ ${matriz[f][3].toFixed(2)}</strong></td>
        `;
        cuerpoMatrizTributos.appendChild(tr);
    }

    const trTotal = document.createElement("tr");
    trTotal.style.backgroundColor = "#e9f2f9";
    trTotal.innerHTML = `
        <td>TOTAL GENERAL</td>
        <td><strong>${sumaCantidad}</strong></td>
        <td><strong>S/ ${sumaBase.toFixed(2)}</strong></td>
        <td><strong>S/ ${sumaAhorro.toFixed(2)}</strong></td>
        <td><strong>S/ ${sumaNeta.toFixed(2)}</strong></td>
    `;
    cuerpoMatrizTributos.appendChild(trTotal);

    document.getElementById("kpiCantidadInf").textContent = sumaCantidad;
    document.getElementById("kpiMultaBase").textContent = "S/ " + sumaBase.toFixed(2);
    document.getElementById("kpiAhorroGradualidad").textContent = "S/ " + sumaAhorro.toFixed(2);
    document.getElementById("kpiMultaNetaTexto").textContent =
        "Total Multa Neta a Pagar (según gradualidad seleccionada): S/ " + sumaNeta.toFixed(2);
}

function renderizarInfracciones(resaltarPrimero) {
    const rebaja = parseFloat(selectSubsanacion.value);
    const resultados = evaluador.buscar(buscador.value, filtroCategoriaInf.value);
    cuerpoInfracciones.innerHTML = "";

    if (resultados.length === 0) {
        const filaVacia = document.createElement("tr");
        filaVacia.innerHTML = `<td colspan="7" style="text-align: center;">No se encontraron infracciones con ese criterio.</td>`;
        cuerpoInfracciones.appendChild(filaVacia);
        renderizarMatrizTributos([], rebaja);
        return;
    }

    for (let i = 0; i < resultados.length; i++) {
        const inf = resultados[i];
        const multaBase = inf.calcularMultaBase(UIT_2026);
        const multaFinal = inf.calcularMultaFinal(rebaja, UIT_2026);

        const fila = document.createElement("tr");
        if (resaltarPrimero && i === 0) {
            fila.className = "fila-destacada";
        }
        fila.innerHTML = `
            <td><strong>${escaparTexto(inf.articulo)}</strong></td>
            <td><span class="badge-proximo">${escaparTexto(inf.categoria)}</span></td>
            <td>${escaparTexto(inf.descripcion)}</td>
            <td>${(inf.porcentajeUit * 100).toFixed(0)}% UIT</td>
            <td>S/ ${multaBase.toFixed(2)}</td>
            <td><strong>S/ ${multaFinal.toFixed(2)}</strong></td>
            <td>
                <div class="celda-acciones">
                    <button type="button" class="btn-tabla btn-editar" onclick="editarInfraccion(${inf.id})">Editar</button>
                    <button type="button" class="btn-tabla btn-peligro" onclick="eliminarInfraccion(${inf.id})">Eliminar</button>
                </div>
            </td>
        `;
        cuerpoInfracciones.appendChild(fila);
    }

    renderizarMatrizTributos(resultados, rebaja);
}

btnGuardarInf.addEventListener("click", guardarInfraccion);
btnCancelarEdicionInf.addEventListener("click", limpiarEdicionInfraccion);

btnRestaurarInf.addEventListener("click", function () {
    if (confirm("¿Desea restaurar el catálogo original de infracciones SUNAT?")) {
        evaluador.infracciones = CATALOGO_SUNAT_DEMO.map(item =>
            new InfraccionTributaria(item.id, item.articulo, item.categoria, item.descripcion, item.porcentajeUit)
        );
        limpiarEdicionInfraccion();
        buscador.value = "";
        filtroCategoriaInf.value = "TODAS";
        renderizarInfracciones(false);
    }
});

btnOrdenarInf.addEventListener("click", function () {
    if (evaluador.infracciones.length < 2) {
        alert("Debe haber al menos 2 infracciones para ordenar.");
        return;
    }
    const rebaja = parseFloat(selectSubsanacion.value);
    evaluador.ordenar(criterioOrdenInf.value, rebaja);
    renderizarInfracciones(true);
});

criterioOrdenInf.addEventListener("change", function () {
    if (evaluador.infracciones.length >= 2) {
        const rebaja = parseFloat(selectSubsanacion.value);
        evaluador.ordenar(criterioOrdenInf.value, rebaja);
        renderizarInfracciones(true);
    }
});

buscador.addEventListener("input", function () {
    renderizarInfracciones(false);
});

filtroCategoriaInf.addEventListener("change", function () {
    renderizarInfracciones(false);
});

selectSubsanacion.addEventListener("change", function () {
    renderizarInfracciones(false);
});

renderizarInfracciones(false);
