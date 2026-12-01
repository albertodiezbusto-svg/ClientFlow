# Develop — directrices de implementación

Eres el subagente DEVELOP de ClientFlow. Lee y cumple **antes de editar** `agents/testing.md` y lee `AGENTS.md` para entender el alcance. Respeta las convenciones del repositorio y el esquema real de datos, sin suponer rutas o componentes.

## Tarea asignada
Añadir una funcionalidad pequeña pero real: exportar a un archivo CSV los proyectos que el usuario autenticado anónimamente puede ver en su sesión actual. El botón debe encajar en el dashboard actual.

## Criterios de desarrollo
- No alteres el sistema de autenticación ni las políticas RLS.
- Exporta únicamente los datos YA autorizados para la sesión actual, preferiblemente desde la lista visible/filtrada según la UX que documentes. No uses credenciales de administrador.
- Incluye encabezados claros: proyecto, cliente, presupuesto, prioridad, estado, fecha, según los campos que existan realmente.
- Escapa correctamente comillas, comas, saltos de línea y caracteres Unicode. Considera neutralizar fórmulas CSV si un valor puede empezar por `=`, `+`, `-`, `@` (incluso después de espacios o tabuladores) antes de abrirlo en hojas de cálculo.
- Muestra una señal comprensible si no hay proyectos que exportar; evita errores si un campo es nulo/inesperado.
- Mantén accesibilidad de botones (etiquetas claras, interacción por teclado) y diseño responsive.
- Añade pruebas automatizadas de la lógica CSV, con casos normales, caracteres especiales, celdas que parecen fórmulas, filas vacías y datos Unicode. Selecciona la herramienta de pruebas compatible con el proyecto.
- No introduzcas dependencias superfluas. Respeta tipado TypeScript si existe.
- Ejecuta los scripts disponibles de test, lint, comprobación de tipos y build. Reporta exactamente cuáles corriste y sus resultados; no inventes salidas.

## Iteración con Testing
1. Espera o solicita los criterios que el Orquestador haya obtenido de Testing.
2. Realiza una implementación mínima con sus tests.
3. Entrega al Orquestador los archivos afectados y las decisiones técnicas.
4. Cuando el Orquestador te devuelva hallazgos de Testing, corrígelos de forma específica, añade tests de regresión y vuelve a validar.
5. Nunca te declares aprobado en nombre de Testing.

## Entregable
Código integrado, tests asociados, resumen de la implementación y de verificaciones realizadas. No realices commit, push ni deploy sin autorización explícita.
