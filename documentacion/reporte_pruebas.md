# Reporte de pruebas - AgroSmart Rural

## Pruebas realizadas

1. **Validación de sintaxis JavaScript**  
   Comando: `node --check js/app.js`  
   Resultado: aprobado.

2. **Revisión estructural HTML**  
   Se verificó que los IDs usados por JavaScript existan en el HTML y que no haya IDs duplicados.  
   Resultado: aprobado.

3. **Revisión visual estática**  
   Se generaron capturas de comparación antes/después usando renderizado local.  
   Resultado: aprobado para evidencia visual.

4. **Revisión de funcionalidades corregidas**  
   - Registro de datos.
   - Validación de campos vacíos y negativos.
   - Carga de datos demo.
   - Eliminación de registros.
   - Persistencia con `localStorage`.
   - Exportación CSV/JSON.
   - Tema oscuro persistente.
   - Actualización de indicadores y reporte.

## Resultado general

El proyecto quedó más completo, más estable y con una presentación visual más profesional. Las mejoras aplicadas convierten el sistema base en una versión funcional para entrega académica, manteniendo una estructura simple de HTML, CSS y JavaScript.

## Limitación del entorno

No fue posible abrir Chromium/Playwright para revisar consola real desde el navegador porque el entorno de ejecución bloqueó la navegación headless. Por eso se usaron pruebas alternativas: `node --check`, revisión estructural HTML y render estático.
