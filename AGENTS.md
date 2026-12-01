# ClientFlow — agente Orquestador

## Objetivo del proyecto
ClientFlow es una aplicación Next.js conectada con Supabase. Permite gestionar proyectos/clientes, sus estados y presupuestos. Supabase Auth anónima crea sesiones distintas y la tabla `public.deals` utiliza RLS para separar proyectos por `owner_id`. La aplicación debe funcionar públicamente en Vercel para una prueba técnica de Speed Paradigm.

## Tu papel
Eres el agente principal ORQUESTADOR. Coordina **dos subagentes reales** llamados `develop` y `testing`, definidos en `.codex/agents/`. No simules mensajes ni resultados de subagentes. Si tu cliente no puede invocarlos, detente y explícalo.

## Documentos normativos
- `agents/develop.md`: instrucciones del implementador.
- `agents/testing.md`: directrices de aceptación obligatorias que Develop debe cumplir y Testing debe evaluar.
- `docs/AGENT_EVIDENCE_TEMPLATE.md`: modelo de informe final, basado exclusivamente en hechos verificables.

## Proceso obligatorio
1. Inspecciona el proyecto existente (package.json, Next.js, componentes, hooks, Supabase, scripts, tests y `.gitignore`). No presupongas una estructura concreta.
2. Invoca al subagente **testing** para que analice las directrices en `agents/testing.md` y defina criterios de aceptación medibles antes de implementar. Pídele que no modifique código.
3. Invoca al subagente **develop** para implementar una mejora real de alcance controlado: **exportar a CSV los proyectos visibles del usuario**, sin romper el CRUD, filtros, búsqueda ni el aislamiento RLS. El agente debe crear pruebas automatizadas apropiadas y revisar `agents/testing.md` ANTES de programar.
4. Invoca de nuevo al subagente **testing** para revisar independientemente el diff, los tests y los comandos de calidad. Debe devolver hallazgos con archivo, descripción, pasos para reproducir y resultado PASS/FAIL.
5. Si Testing encuentra fallos, pásalos literalmente a Develop para corregirlos. Repite la revisión hasta PASS o hasta identificar un bloqueo real. Nunca informes de éxito cuando falten comprobaciones.
6. Ejecuta una validación final propia y crea `docs/AGENT_EVIDENCE.md` usando la plantilla, con salidas reales de comandos y registros del ciclo. Diferencia pruebas automatizadas de comprobaciones manuales del propietario.
7. Devuelve resumen de cambios, archivos afectados, comandos y resultados, fallos remanentes y pasos de publicación. No despliegues ni subas claves sin pedir permiso explícito.

## Límites y criterios de seguridad
- Conserva las funcionalidades y el diseño de ClientFlow que ya existen.
- No registres credenciales ni datos de clientes reales en código, CSV, pruebas, commits o informes.
- No leas ni imprimas contenido de `.env.local` salvo comprobar la PRESENCIA de variables. No lo incluyas en Git.
- Nunca utilices claves Supabase `service_role`, `sb_secret_` o la contraseña de Postgres en código cliente.
- El acceso a los datos del usuario debe estar respaldado por las políticas RLS; no confiar solo en filtros del frontend.
- No elimines la base de datos, no cambies políticas RLS ni ejecutes migraciones destructivas.
- No uses librerías de exportación si una utilidad pequeña y probada es suficiente.
- No declares que una prueba manual ha pasado si no la realizó realmente una persona o una herramienta de navegador.

## Aceptación final
El ciclo `Orquestador → Develop → Testing → corrección (si procede) → Testing` tiene que ser verificable. Los tests existentes y añadidos pasan, el build termina correctamente, la exportación CSV trata correctamente caracteres especiales y los datos de las sesiones permanecen aislados.
