# Bitácora de corrección - AgroSmart Rural

| N.º | Archivo | Error encontrado | Diagnóstico o causa probable | Corrección aplicada | Prueba realizada | Resultado |
|---:|---|---|---|---|---|---|
| 1 | `index.html` | Textos sin tildes y descripción poco profesional. | Contenido base sin revisión final de redacción. | Se corrigieron tildes, textos visibles y metadescripción. | Revisión visual y lectura del HTML. | Interfaz más clara y formal. |
| 2 | `index.html` | Campos del formulario sin `required`, `min`, `step` ni `name`. | Validación incompleta desde HTML. | Se agregaron atributos semánticos y restricciones mínimas. | Revisión estructural de HTML. | Formulario más robusto y accesible. |
| 3 | `js/app.js` | Valores vacíos de leche/maíz podían pasar como `0`. | `Number("")` devuelve `0` en JavaScript. | Se validó explícitamente que los campos no estén vacíos. | Revisión de lógica y `node --check`. | Validación corregida. |
| 4 | `js/app.js` | Botones Exportar CSV/JSON solo mostraban alerta. | Funcionalidad pendiente. | Se implementó descarga real de archivos `.csv` y `.json`. | Revisión de código y sintaxis. | Exportación funcional en navegador. |
| 5 | `css/styles.css` / `js/app.js` | Botón de tema no tenía estilo visual completo. | Existía toggle de clase, pero no definición visual suficiente. | Se creó tema oscuro persistente con `localStorage`. | Revisión visual estática y sintaxis. | Cambio de tema funcional. |
| 6 | `js/app.js` | Datos se perdían al recargar la página. | No había persistencia local. | Se agregó guardado y carga desde `localStorage`. | Revisión de flujo. | Registros persistentes. |
| 7 | `js/app.js` | Eliminación dependía de `onclick` embebido en HTML dinámico. | Patrón menos mantenible. | Se reemplazó por delegación de eventos con `data-indice`. | Revisión de código. | Código más limpio y escalable. |
| 8 | `js/app.js` | Canvas no dibujaba gráfico. | Existía el elemento visual sin implementación. | Se implementó gráfico básico de barras para leche y maíz. | Revisión de código y render estático. | Reporte visual mejorado. |
| 9 | `css/styles.css` | Diseño correcto pero básico. | Estilos iniciales de plantilla. | Se rediseñó la UI con look agropecuario premium, cards, badges, sombras y responsive. | Captura comparativa antes/después. | Interfaz más terminada. |
| 10 | `index.html` / `css/styles.css` | Accesibilidad limitada. | Faltaban mejoras como skip link, `aria-live`, scopes de tabla y estados. | Se añadieron mejoras semánticas y accesibles. | Revisión estructural del HTML. | Mayor claridad para navegación y lectura asistida. |

