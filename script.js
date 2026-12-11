document.addEventListener("DOMContentLoaded", () => {
  // =========================================================
  // UTILIDAD: NOTIFICACIONES (TOAST) Y NAVEGACIÓN SUPERIOR
  // =========================================================
  const toastEl = document.getElementById("toast");
  let toastTimer;

  function mostrarAlerta(mensaje) {
    toastEl.textContent = mensaje;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3200);
  }

  const navButtons = document.querySelectorAll(".nav-btn");
  const screens = document.querySelectorAll(".screen");

  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.screen;
      navButtons.forEach((b) => b.classList.remove("active"));
      screens.forEach((s) => s.classList.remove("active"));

      btn.classList.add("active");
      document.getElementById(`screen-${target}`).classList.add("active");
    });
  });

  // =========================================================
  // PANTALLA 1: CLIENTES (TIEMPOS, EXTRAS Y SIMULACIÓN)
  // =========================================================
  let stateCliente = {
    startHour: "07:00",
    startAmPm: "AM",
    endHour: "07:00",
    endAmPm: "PM"
  };

  function setupWheel(wheelId, key) {
    const container = document.getElementById(wheelId);
    container.querySelectorAll(".wheel-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        container.querySelectorAll(".wheel-opt").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        stateCliente[key] = btn.dataset.val;
        calcularSimulacion(false);
      });
    });
  }

  function setupAmPm(groupId, key) {
    const container = document.getElementById(groupId);
    container.querySelectorAll(".ampm-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        container.querySelectorAll(".ampm-btn").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        stateCliente[key] = btn.dataset.val;
        calcularSimulacion(false);
      });
    });
  }

  setupWheel("startHourWheel", "startHour");
  setupWheel("endHourWheel", "endHour");
  setupAmPm("startAmPm", "startAmPm");
  setupAmPm("endAmPm", "endAmPm");

  const costeSelect = document.getElementById("costeAdicional");
  const condicionSelect = document.getElementById("condicionCliente");

  costeSelect.addEventListener("change", () => calcularSimulacion(false));
  condicionSelect.addEventListener("change", () => calcularSimulacion(false));

  function convertirA24h(horaStr, ampm) {
    let h = parseInt(horaStr.split(":")[0], 10);
    if (ampm === "PM" && h !== 12) h += 12;
    if (ampm === "AM" && h === 12) h = 0;
    return h;
  }

  function calcularSimulacion(notificar = true) {
    const inicio24 = convertirA24h(stateCliente.startHour, stateCliente.startAmPm);
    const fin24 = convertirA24h(stateCliente.endHour, stateCliente.endAmPm);

    let horas = fin24 - inicio24;
    if (horas <= 0) horas += 24; // Si cruza medianoche o es igual, calcula ciclo válido

    const tarifaHora = 10;
    const base = horas * tarifaHora;

    const extraOpt = costeSelect.options[costeSelect.selectedIndex];
    const extraMonto = parseFloat(extraOpt.value);
    const extraLabel = extraOpt.dataset.label;

    const condOpt = condicionSelect.options[condicionSelect.selectedIndex];
    const factorCondicion = parseFloat(condOpt.value);
    const condDesc = condOpt.dataset.desc;

    const total = (base + extraMonto) * factorCondicion;

    document.getElementById("simHorario").textContent =
      `${stateCliente.startHour} ${stateCliente.startAmPm} – ${stateCliente.endHour} ${stateCliente.endAmPm} (${horas} hrs)`;
    document.getElementById("simBase").textContent = `$${base.toFixed(2)}`;
    document.getElementById("simExtra").textContent = `${extraLabel} ($${extraMonto.toFixed(2)})`;
    document.getElementById("simCondicion").textContent = condDesc;
    document.getElementById("simTotal").textContent = `$${total.toFixed(2)}`;

    if (notificar) {
      const badge = document.getElementById("badgeCount");
      badge.textContent = parseInt(badge.textContent, 10) + 1;
      mostrarAlerta(`Simulación actualizada: Total estimado $${total.toFixed(2)}`);
    }
  }

  document.getElementById("btnSimularCliente").addEventListener("click", () => {
    calcularSimulacion(true);
  });

  document.getElementById("btnResumenRapido").addEventListener("click", () => {
    const totalActual = document.getElementById("simTotal").textContent;
    mostrarAlerta(`Resumen activo en carrito: ${totalActual}`);
  });

  // =========================================================
  // PANTALLA 2: EMPLEADOS (FILTRO, ESTADO Y VERSIONES)
  // =========================================================
  const cotizacionesData = [
    {
      id: 1,
      contacto: "Laura Gómez — Constructora Norte",
      version: "Catálogo v4.2 (Q4-2026)",
      estado: "Enviada",
      ultimoMovimiento: "Hoy, 08:15 AM • Enviada por correo con PDF adjunto",
      historial: [
        "11 Dic 08:15 AM — Cotización #COT-884 enviada al cliente (Precios v4.2).",
        "10 Dic 04:30 PM — Borrador creado por ejecutivo comercial.",
        "09 Dic 11:00 AM — Contacto registrado desde solicitud web."
      ]
    },
    {
      id: 2,
      contacto: "Carlos Méndez — Grupo Logístico Sur",
      version: "Catálogo v4.2 (Q4-2026)",
      estado: "En revisión",
      ultimoMovimiento: "Ayer, 05:40 PM • Cliente pidió ajustar horario operativo",
      historial: [
        "10 Dic 05:40 PM — Cambio solicitado: ampliar turno de 8h a 12h.",
        "10 Dic 10:12 AM — Primera propuesta enviada (v4.2).",
        "08 Dic 09:20 AM — Llamada inicial de descubrimiento."
      ]
    },
    {
      id: 3,
      contacto: "Sofía Paredes — Clínica San Lucas",
      version: "Catálogo v4.1 (Migrada a v4.2)",
      estado: "Aprobada",
      ultimoMovimiento: "09 Dic, 02:10 PM • Orden firmada y confirmada",
      historial: [
        "09 Dic 02:10 PM — Cotización aprobada sin observaciones.",
        "08 Dic 03:00 PM — Actualizada automáticamente de lista v4.1 a v4.2.",
        "07 Dic 11:45 AM — Enviada al comité de compras."
      ]
    }
  ];

  const tbodyEmpleados = document.getElementById("tablaEmpleadosBody");
  const filtroContacto = document.getElementById("filtroContacto");
  const filtroEstado = document.getElementById("filtroEstado");

  function renderTablaEmpleados() {
    const texto = filtroContacto.value.toLowerCase().trim();
    const estado = filtroEstado.value;

    const filtrados = cotizacionesData.filter((item) => {
      const coincideTexto = item.contacto.toLowerCase().includes(texto);
      const coincideEstado = estado === "todos" || item.estado === estado;
      return coincideTexto && coincideEstado;
    });

    tbodyEmpleados.innerHTML = "";

    if (filtrados.length === 0) {
      tbodyEmpleados.innerHTML = `<tr><td colspan="5">No se encontraron contactos con ese filtro.</td></tr>`;
      return;
    }

    filtrados.forEach((item) => {
      const claseEstado = item.estado === "En revisión" ? "Revision" : item.estado;
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${item.contacto}</strong></td>
        <td>${item.version}</td>
        <td><span class="status-badge status-${claseEstado}">${item.estado}</span></td>
        <td>${item.ultimoMovimiento}</td>
        <td><button type="button" class="btn-navy btn-ver-historial" data-id="${item.id}">Ver historial</button></td>
      `;
      tbodyEmpleados.appendChild(tr);
    });

    document.querySelectorAll(".btn-ver-historial").forEach((btn) => {
      btn.addEventListener("click", () => {
        const registro = cotizacionesData.find((c) => c.id === Number(btn.dataset.id));
        if (!registro) return;
        document.getElementById("historialNombre").textContent = registro.contacto;
        const lista = document.getElementById("listaHistorial");
        lista.innerHTML = registro.historial.map((h) => `<li>${h}</li>`).join("");
        mostrarAlerta(`Historial cargado para ${registro.contacto}`);
      });
    });
  }

  filtroContacto.addEventListener("input", renderTablaEmpleados);
  filtroEstado.addEventListener("change", renderTablaEmpleados);
  document.getElementById("btnLimpiarFiltros").addEventListener("click", () => {
    filtroContacto.value = "";
    filtroEstado.value = "todos";
    renderTablaEmpleados();
  });

  renderTablaEmpleados();

  // =========================================================
  // PANTALLA 3: EQUIPOS (CARGA AMIGABLE Y RECORDATORIOS)
  // =========================================================
  const step1 = document.getElementById("wizardStep1");
  const step2 = document.getElementById("wizardStep2");
  const barraProgreso = document.getElementById("barraProgreso");
  const pasoTexto = document.getElementById("pasoTexto");

  document.getElementById("btnSiguientePaso").addEventListener("click", () => {
    const nombre = document.getElementById("nombreLote").value.trim();
    if (!nombre) {
      mostrarAlerta("Escribe un nombre para el lote antes de continuar.");
      return;
    }
    step1.classList.remove("active");
    step2.classList.add("active");
    barraProgreso.style.width = "100%";
    pasoTexto.textContent = "Paso 2 de 2: Carga de Registros";
  });

  document.getElementById("btnVolverPaso").addEventListener("click", () => {
    step2.classList.remove("active");
    step1.classList.add("active");
    barraProgreso.style.width = "50%";
    pasoTexto.textContent = "Paso 1 de 2: Datos del Lote";
  });

  document.getElementById("btnCargarEjemplo").addEventListener("click", () => {
    const lineas = [];
    for (let i = 1; i <= 50; i++) {
      lineas.push(`REG-${100 + i} | Punto Operativo #${i} | Listo para validación`);
    }
    document.getElementById("datosExtensos").value = lineas.join("\n");
    mostrarAlerta("Se cargaron 50 registros de ejemplo listos para procesar.");
  });

  document.getElementById("formCargaExtensa").addEventListener("submit", (e) => {
    e.preventDefault();
    const nombreLote = document.getElementById("nombreLote").value.trim();
    const equipo = document.getElementById("responsableEquipo").value;
    const rawData = document.getElementById("datosExtensos").value.trim();

    if (!rawData) {
      mostrarAlerta("Agrega al menos un registro o usa el botón de ejemplo.");
      return;
    }

    const totalRegistros = rawData.split("\n").filter((l) => l.trim() !== "").length;
    document.getElementById("estadoCarga").innerHTML =
      `<strong>✔ Lote procesado con éxito:</strong> "${nombreLote}" (${totalRegistros} registros asignados a ${equipo}).`;

    mostrarAlerta(`¡${totalRegistros} registros cargados sin errores!`);
  });

  // Recordatorios actualizados
  let recordatorios = [
    { texto: "Validar cierre de turnos matutinos con Equipo Alfa", hora: "Actualizado hace 3 min", done: false },
    { texto: "Confirmar recepción de materiales en Zona Norte", hora: "Actualizado hace 14 min", done: false },
    { texto: "Sincronizar reporte semanal de entregas", hora: "Completado hoy 08:00 AM", done: true }
  ];

  const listaRecordatorios = document.getElementById("listaRecordatorios");

  function renderRecordatorios() {
    listaRecordatorios.innerHTML = "";
    recordatorios.forEach((rec, idx) => {
      const li = document.createElement("li");
      li.className = `reminder-item ${rec.done ? "done" : ""}`;
      li.innerHTML = `
        <div>
          <span>${rec.texto}</span>
          <small class="reminder-meta">${rec.hora}</small>
        </div>
        <button type="button" class="btn-outline" data-idx="${idx}">
          ${rec.done ? "Reabrir" : "Listo"}
        </button>
      `;
      listaRecordatorios.appendChild(li);
    });

    listaRecordatorios.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.idx);
        recordatorios[i].done = !recordatorios[i].done;
        recordatorios[i].hora = recordatorios[i].done ? "Completado ahora mismo" : "Reactivado ahora mismo";
        renderRecordatorios();
      });
    });
  }

  document.getElementById("btnAgregarRecordatorio").addEventListener("click", () => {
    const input = document.getElementById("nuevoRecordatorio");
    const texto = input.value.trim();
    if (!texto) return;
    recordatorios.unshift({ texto, hora: "Actualizado ahora mismo", done: false });
    input.value = "";
    renderRecordatorios();
    mostrarAlerta("Recordatorio agregado y sincronizado.");
  });

  renderRecordatorios();
});