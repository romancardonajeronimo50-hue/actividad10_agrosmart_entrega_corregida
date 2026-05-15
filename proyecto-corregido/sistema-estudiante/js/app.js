const formRegistro = document.querySelector("#formRegistro");
const tablaRegistros = document.querySelector("#tablaRegistros");
const mensaje = document.querySelector("#mensaje");
const reporteTexto = document.querySelector("#reporteTexto");
const diagnosticoLista = document.querySelector("#diagnosticoLista");
const grafico = document.querySelector("#grafico");
const estadoGeneral = document.querySelector("#estadoGeneral");
const btnTema = document.querySelector("#btnTema");

const STORAGE_KEY = "agrosmart.registros";
const THEME_KEY = "agrosmart.temaOscuro";

let registros = cargarRegistros();

inicializarFecha();
inicializarTema();
renderizar();

formRegistro.addEventListener("submit", function (evento) {
  evento.preventDefault();
  limpiarErrores();

  const registro = obtenerRegistroFormulario();
  const errores = validarRegistro(registro);

  if (errores.length > 0) {
    marcarErrores(errores);
    mostrarMensaje("Revisa los datos: completa los campos obligatorios y evita valores negativos.", "error");
    agregarDiagnostico("Validación rechazada por datos incompletos o inválidos.");
    return;
  }

  registros.push(registro);
  ordenarRegistros();
  guardarRegistros();
  mostrarMensaje("Registro agregado correctamente.", "ok");
  formRegistro.reset();
  inicializarFecha();
  renderizar();
  agregarDiagnostico(`Registro guardado para ${formatearFecha(registro.fecha)}.`);
});

document.querySelector("#btnDemo").addEventListener("click", function () {
  registros = [
    { fecha: "2026-05-01", leche: 18, maiz: 42, animales: 6, nota: "Día normal" },
    { fecha: "2026-05-02", leche: 4, maiz: 25, animales: 6, nota: "Baja producción de leche" },
    { fecha: "2026-05-03", leche: 21, maiz: 48, animales: 7, nota: "Mejoró el pasto" },
    { fecha: "2026-05-04", leche: 23, maiz: 52, animales: 7, nota: "Jornada estable" }
  ];
  ordenarRegistros();
  guardarRegistros();
  renderizar();
  mostrarMensaje("Datos de demostración cargados.", "ok");
  agregarDiagnostico("Se cargaron datos de demostración.");
});

document.querySelector("#btnLimpiar").addEventListener("click", function () {
  if (registros.length === 0) {
    mostrarMensaje("No hay registros para limpiar.", "error");
    return;
  }

  registros = [];
  guardarRegistros();
  renderizar();
  mostrarMensaje("Registros eliminados correctamente.", "ok");
  agregarDiagnostico("Se limpiaron todos los registros.");
});

btnTema.addEventListener("click", function () {
  const activo = document.body.classList.toggle("tema-oscuro");
  localStorage.setItem(THEME_KEY, String(activo));
  btnTema.setAttribute("aria-pressed", String(activo));
  btnTema.textContent = activo ? "Tema claro" : "Tema oscuro";
  dibujarGrafico();
  agregarDiagnostico(`Tema ${activo ? "oscuro" : "claro"} aplicado.`);
});

document.querySelector("#btnExportCSV").addEventListener("click", function () {
  exportarArchivo("csv");
});

document.querySelector("#btnExportJSON").addEventListener("click", function () {
  exportarArchivo("json");
});

tablaRegistros.addEventListener("click", function (evento) {
  const boton = evento.target.closest("button[data-indice]");
  if (!boton) return;

  const indice = Number(boton.dataset.indice);
  const eliminado = registros.splice(indice, 1)[0];
  guardarRegistros();
  renderizar();
  mostrarMensaje("Registro eliminado correctamente.", "ok");
  agregarDiagnostico(`Registro eliminado: ${formatearFecha(eliminado.fecha)}.`);
});

function obtenerRegistroFormulario() {
  return {
    fecha: document.querySelector("#fecha").value,
    leche: Number(document.querySelector("#leche").value),
    maiz: Number(document.querySelector("#maiz").value),
    animales: Number(document.querySelector("#animales").value),
    nota: document.querySelector("#nota").value.trim()
  };
}

function validarRegistro(registro) {
  const errores = [];

  if (!registro.fecha) errores.push("fecha");
  if (!Number.isFinite(registro.leche) || registro.leche < 0 || document.querySelector("#leche").value === "") errores.push("leche");
  if (!Number.isFinite(registro.maiz) || registro.maiz < 0 || document.querySelector("#maiz").value === "") errores.push("maiz");
  if (!Number.isInteger(registro.animales) || registro.animales <= 0 || document.querySelector("#animales").value === "") errores.push("animales");

  return errores;
}

function marcarErrores(errores) {
  errores.forEach(function (id) {
    const campo = document.querySelector(`#${id}`);
    campo.classList.add("campo-error");
    campo.setAttribute("aria-invalid", "true");
  });
}

function limpiarErrores() {
  document.querySelectorAll(".campo-error").forEach(function (campo) {
    campo.classList.remove("campo-error");
    campo.removeAttribute("aria-invalid");
  });
}

function mostrarMensaje(texto, tipo) {
  mensaje.textContent = texto;
  mensaje.className = `mensaje ${tipo || ""}`.trim();
}

function renderizar() {
  renderizarTabla();
  renderizarIndicadores();
  renderizarReporte();
  dibujarGrafico();
}

function renderizarTabla() {
  if (registros.length === 0) {
    tablaRegistros.innerHTML = '<tr><td colspan="7">Sin registros.</td></tr>';
    return;
  }

  tablaRegistros.innerHTML = registros.map(function (registro, indice) {
    const lecheAnimal = registro.leche / registro.animales;
    const revisar = tieneAlerta(registro);
    const estado = revisar ? "Revisar" : "Normal";

    return `
      <tr>
        <td>${formatearFecha(registro.fecha)}</td>
        <td>${formatearNumero(registro.leche)} L</td>
        <td>${formatearNumero(registro.maiz)} kg</td>
        <td>${registro.animales}</td>
        <td>${formatearNumero(lecheAnimal)} L</td>
        <td><span class="estado ${revisar ? "revisar" : "normal"}">${estado}</span></td>
        <td><button type="button" data-indice="${indice}">Eliminar</button></td>
      </tr>
    `;
  }).join("");
}

function renderizarIndicadores() {
  const totalLeche = registros.reduce((suma, item) => suma + item.leche, 0);
  const totalMaiz = registros.reduce((suma, item) => suma + item.maiz, 0);
  const promedio = registros.length ? totalLeche / registros.length : 0;
  const alertas = registros.filter(tieneAlerta).length;

  document.querySelector("#kpiLeche").textContent = `${formatearNumero(totalLeche)} L`;
  document.querySelector("#kpiMaiz").textContent = `${formatearNumero(totalMaiz)} kg`;
  document.querySelector("#kpiPromedio").textContent = `${formatearNumero(promedio)} L`;
  document.querySelector("#kpiAlertas").textContent = alertas;
}

function renderizarReporte() {
  if (registros.length === 0) {
    reporteTexto.textContent = "Aún no hay información suficiente para generar recomendaciones.";
    estadoGeneral.textContent = "Sin datos";
    estadoGeneral.className = "badge badge--neutral";
    return;
  }

  const alertas = registros.filter(tieneAlerta).length;
  const promedioLecheAnimal = promedio(registros.map((item) => item.leche / item.animales));

  if (alertas > 0) {
    reporteTexto.textContent = `Hay ${alertas} registro(s) que requieren revisión. Verifica alimento, agua, estado sanitario y condiciones climáticas.`;
    estadoGeneral.textContent = "Revisión requerida";
    estadoGeneral.className = "badge badge--alerta";
    return;
  }

  reporteTexto.textContent = `La producción se mantiene estable. Promedio estimado: ${formatearNumero(promedioLecheAnimal)} litros por animal.`;
  estadoGeneral.textContent = "Operación estable";
  estadoGeneral.className = "badge badge--ok";
}

function dibujarGrafico() {
  const contexto = grafico.getContext("2d");
  const ancho = grafico.width;
  const alto = grafico.height;
  contexto.clearRect(0, 0, ancho, alto);

  const estilos = getComputedStyle(document.body);
  const colorTexto = estilos.getPropertyValue("--muted").trim();
  const colorLeche = estilos.getPropertyValue("--accent-strong").trim();
  const colorMaiz = estilos.getPropertyValue("--gold").trim();
  const colorLinea = estilos.getPropertyValue("--line").trim();

  contexto.fillStyle = colorTexto;
  contexto.font = "14px Arial";

  if (registros.length === 0) {
    contexto.fillText("Carga registros para visualizar el comportamiento de la producción.", 24, 44);
    return;
  }

  const margen = { top: 26, right: 24, bottom: 52, left: 46 };
  const maximo = Math.max(...registros.flatMap((item) => [item.leche, item.maiz]), 10);
  const areaAncho = ancho - margen.left - margen.right;
  const areaAlto = alto - margen.top - margen.bottom;
  const barWidth = Math.max(10, areaAncho / registros.length / 3);

  contexto.strokeStyle = colorLinea;
  contexto.lineWidth = 1;
  contexto.beginPath();
  contexto.moveTo(margen.left, margen.top);
  contexto.lineTo(margen.left, margen.top + areaAlto);
  contexto.lineTo(ancho - margen.right, margen.top + areaAlto);
  contexto.stroke();

  registros.forEach(function (registro, indice) {
    const grupo = areaAncho / registros.length;
    const x = margen.left + indice * grupo + grupo / 2 - barWidth;
    const lecheAlto = (registro.leche / maximo) * areaAlto;
    const maizAlto = (registro.maiz / maximo) * areaAlto;

    contexto.fillStyle = colorLeche;
    contexto.fillRect(x, margen.top + areaAlto - lecheAlto, barWidth, lecheAlto);

    contexto.fillStyle = colorMaiz;
    contexto.fillRect(x + barWidth + 4, margen.top + areaAlto - maizAlto, barWidth, maizAlto);

    contexto.save();
    contexto.translate(x - 4, alto - 18);
    contexto.rotate(-0.35);
    contexto.fillStyle = colorTexto;
    contexto.font = "11px Arial";
    contexto.fillText(formatearFechaCorta(registro.fecha), 0, 0);
    contexto.restore();
  });

  contexto.fillStyle = colorLeche;
  contexto.fillRect(margen.left, 10, 12, 12);
  contexto.fillStyle = colorTexto;
  contexto.fillText("Leche", margen.left + 18, 21);

  contexto.fillStyle = colorMaiz;
  contexto.fillRect(margen.left + 92, 10, 12, 12);
  contexto.fillStyle = colorTexto;
  contexto.fillText("Maíz", margen.left + 110, 21);
}

function exportarArchivo(tipo) {
  if (registros.length === 0) {
    mostrarMensaje("No hay registros para exportar.", "error");
    return;
  }

  const fechaExportacion = new Date().toISOString().slice(0, 10);
  const nombreArchivo = `agrosmart-registros-${fechaExportacion}.${tipo}`;
  let contenido;
  let mime;

  if (tipo === "json") {
    contenido = JSON.stringify(registros, null, 2);
    mime = "application/json;charset=utf-8";
  } else {
    const encabezados = ["fecha", "leche", "maiz", "animales", "nota"];
    const filas = registros.map((item) => encabezados.map((campo) => escaparCSV(item[campo])).join(","));
    contenido = [encabezados.join(","), ...filas].join("\n");
    mime = "text/csv;charset=utf-8";
  }

  const blob = new Blob([contenido], { type: mime });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombreArchivo;
  enlace.click();
  URL.revokeObjectURL(url);

  mostrarMensaje(`Archivo ${tipo.toUpperCase()} exportado correctamente.`, "ok");
  agregarDiagnostico(`Exportación ${tipo.toUpperCase()} generada.`);
}

function cargarRegistros() {
  try {
    const almacenados = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(almacenados) ? almacenados.filter(esRegistroValido) : [];
  } catch (error) {
    console.warn("No fue posible leer registros guardados.", error);
    return [];
  }
}

function guardarRegistros() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(registros));
}

function esRegistroValido(registro) {
  return registro &&
    typeof registro.fecha === "string" &&
    Number.isFinite(Number(registro.leche)) &&
    Number.isFinite(Number(registro.maiz)) &&
    Number.isInteger(Number(registro.animales)) &&
    Number(registro.animales) > 0;
}

function ordenarRegistros() {
  registros.sort((a, b) => a.fecha.localeCompare(b.fecha));
}

function tieneAlerta(registro) {
  return registro.leche < 5 || registro.maiz < 10 || (registro.leche / registro.animales) < 1;
}

function promedio(valores) {
  return valores.length ? valores.reduce((suma, valor) => suma + valor, 0) / valores.length : 0;
}

function formatearNumero(valor) {
  return Number(valor).toLocaleString("es-CO", { minimumFractionDigits: 0, maximumFractionDigits: 1 });
}

function formatearFecha(fecha) {
  return new Date(`${fecha}T00:00:00`).toLocaleDateString("es-CO", {
    year: "numeric",
    month: "short",
    day: "2-digit"
  });
}

function formatearFechaCorta(fecha) {
  return new Date(`${fecha}T00:00:00`).toLocaleDateString("es-CO", {
    month: "short",
    day: "2-digit"
  });
}

function escaparCSV(valor) {
  const texto = String(valor ?? "");
  return `"${texto.replaceAll('"', '""')}"`;
}

function inicializarFecha() {
  const campoFecha = document.querySelector("#fecha");
  if (!campoFecha.value) {
    campoFecha.value = new Date().toISOString().slice(0, 10);
  }
}

function inicializarTema() {
  const activo = localStorage.getItem(THEME_KEY) === "true";
  document.body.classList.toggle("tema-oscuro", activo);
  btnTema.setAttribute("aria-pressed", String(activo));
  btnTema.textContent = activo ? "Tema claro" : "Tema oscuro";
}
