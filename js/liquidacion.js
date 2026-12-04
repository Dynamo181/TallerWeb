const btnCalcularLiq = document.getElementById("btnCalcularLiquidacion");

btnCalcularLiq.addEventListener("click", function () {
    const nombre = document.getElementById("nombreCesado").value.trim();
    const sueldo = parseFloat(document.getElementById("remuneracionComputable").value);
    const tieneAsigFam = document.getElementById("asignacionFamiliar").checked;
    const mesesSem = parseInt(document.getElementById("mesesSemestre").value);
    const mesesVac = parseInt(document.getElementById("mesesVacaciones").value);
    const motivo = document.getElementById("motivoCese").value;

    if (nombre === "" || isNaN(sueldo) || sueldo < 1025 || isNaN(mesesSem) || mesesSem < 1 || mesesSem > 6 || isNaN(mesesVac) || mesesVac < 1 || mesesVac > 12) {
        alert("Verifique que todos los campos tengan valores válidos.");
        return;
    }

    const asigFamiliar = tieneAsigFam ? 102.50 : 0;
    const remuneracionTotal = sueldo + asigFamiliar;

    const gratificacionTrunca = (remuneracionTotal / 6) * mesesSem;
    const bonifExtraordinaria = gratificacionTrunca * 0.09;

    const sextoGratificacion = gratificacionTrunca / 6;
    const ctsTrunca = ((remuneracionTotal + sextoGratificacion) / 12) * mesesSem;

    const vacacionesTruncas = (remuneracionTotal / 12) * mesesVac;

    let indemnizacion = 0;
    if (motivo === "despido") {
        indemnizacion = remuneracionTotal * 1.5;
    }

    const conceptos = [
        {nombre: "CTS Trunca", formula: `${mesesSem} meses + 1/6 gratif.`, monto: ctsTrunca},
        {nombre: "Gratificación Trunca", formula: `${mesesSem}/6 de remuneración`, monto: gratificacionTrunca},
        {nombre: "Bonificación Ley 30334 (9%)", formula: "9% sobre gratificación", monto: bonifExtraordinaria},
        {nombre: "Vacaciones Truncas", formula: `${mesesVac}/12 de remuneración`, monto: vacacionesTruncas}
    ];

    if (indemnizacion > 0) {
        conceptos.push({nombre: "Indemnización por Despido", formula: "1.5 remuneraciones", monto: indemnizacion});
    }

    const cuerpoTabla = document.getElementById("detalleLiquidacionBody");
    cuerpoTabla.innerHTML = "";
    let totalNeto = 0;

    for (let i = 0; i < conceptos.length; i++) {
        totalNeto += conceptos[i].monto;
        const fila = document.createElement("tr");
        fila.innerHTML = `
            <td><strong>${conceptos[i].nombre}</strong></td>
            <td>${conceptos[i].formula}</td>
            <td>S/ ${conceptos[i].monto.toFixed(2)}</td>
        `;
        cuerpoTabla.appendChild(fila);
    }

    if (cuerpoTabla.lastElementChild) {
        cuerpoTabla.lastElementChild.style.backgroundColor = "#f0f7ff";
    }

    document.getElementById("tituloLiquidacion").textContent = "Liquidación de Beneficios Sociales - " + nombre;
    document.getElementById("totalLiquidacionPagar").textContent = "Total Neto a Recibir: S/ " + totalNeto.toFixed(2);
    document.getElementById("resultadoLiquidacion").style.display = "block";
});