# ClientFlow — guía rápida para la revisión

Este repositorio **sí contiene la aplicación ClientFlow completa**, sus configuraciones de agentes, las pruebas y la documentación de la ejecución. El archivo proviene de la unión de una base de Next.js y un kit de instrucciones de agentes; esta guía describe el **proyecto final**, no la instalación del kit original.

## Qué revisar primero

1. `README.md`: funcionalidades, instalación, configuración de Supabase y pasos de despliegue.
2. `AGENTS.md`: las reglas del Orquestador de Codex.
3. `.codex/agents/develop.toml` y `.codex/agents/testing.toml`: configuración de los dos subagentes.
4. `agents/develop.md` y `agents/testing.md`: directrices de programación y calidad.
5. `docs/AGENT_EVIDENCE.md`: resumen honesto del ciclo **real** realizado con Codex.
6. `src/lib/deals.ts` y `tests/deals.test.mjs`: exportación CSV y pruebas automatizadas.
7. `supabase/schema.sql`: RLS y operaciones permitidas por propietario de cada fila.

## Qué hizo cada agente

- **Orquestador:** delegó criterios a Testing, implementación a Develop y revisión independiente a Testing.
- **Develop:** incorporó la exportación CSV en el dashboard y sus pruebas.
- **Testing:** revisó la implementación y ejecutó las comprobaciones disponibles; no comunicó defectos de código que exigiesen una corrección. La validación integral se mantuvo inicialmente `BLOCKED` por la imposibilidad de probar navegador/Supabase en aquella sesión.

Las instrucciones alternativas de Claude Code (`CLAUDE.md`, `.claude/agents/`) están disponibles, pero el ciclo documentado se ejecutó con **Codex**.

## Enlaces y estado de la entrega

- **Aplicación en producción:** https://client-flow-six-rouge.vercel.app/
- **Repositorio GitHub:** https://github.com/albertodiezbusto-svg/ClientFlow
- **Acceso a la demo:** sin credenciales; autenticación anónima mediante Supabase.
- **Verificación manual en producción (2026-12-01):** el propietario confirmó acceso público en incógnito, persistencia, creación, cambios de estado, borrado, filtros, búsqueda, exportación CSV y aislamiento entre dos sesiones.
- **Pendiente del proceso de selección:** responder las preguntas del formulario de Speed Paradigm y enviar los enlaces.

Las pruebas manuales en producción son posteriores al ciclo de Codex y no se atribuyen a los subagentes.
