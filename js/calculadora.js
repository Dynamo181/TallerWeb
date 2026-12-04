function calcularPresupuesto() {
    let servicioSelect = document.getElementById("tipoServicio").value;
    let trabajadoresInput = document.getElementById("numTrabajadores").value;
    let esUrgente = document.getElementById("urgente").checked;
    
    if (servicioSelect === "") {
        alert("Por favor, seleccione un servicio válido.");
        return;
    }

    let precioBase = parseFloat(servicioSelect);
    let cantidadTrabajadores = parseInt(trabajadoresInput);
    let costoAdicionalTrabajadores = 0;

    if (cantidadTrabajadores > 5) {
        costoAdicionalTrabajadores = (cantidadTrabajadores - 5) * 50;
    } else {
        costoAdicionalTrabajadores = 0;
    }

    if (esUrgente) {
        costoAdicionalTrabajadores += 200;
    }

    let subtotal = precioBase + costoAdicionalTrabajadores;
    let igv = subtotal * 0.18;
    let totalPagar = subtotal + igv;

    totalPagar = Math.round(totalPagar * 100) / 100;

    let divResultado = document.getElementById("resultadoCotizacion");
    divResultado.style.display = "block";

    document.getElementById("detalleCliente").innerText = "Servicio base seleccionado con " + cantidadTrabajadores + " trabajadores.";
    document.getElementById("montoSubtotal").innerText = "Subtotal: S/ " + subtotal.toFixed(2);
    document.getElementById("montoIgv").innerText = "IGV (18%): S/ " + igv.toFixed(2);
    document.getElementById("montoTotal").innerText = "TOTAL A PAGAR: S/ " + totalPagar.toFixed(2);

    console.log("Tipo de datos - Subtotal:", typeof(subtotal), "| Total:", totalPagar);
}

document.getElementById("btnCalcular").addEventListener("click", calcularPresupuesto);