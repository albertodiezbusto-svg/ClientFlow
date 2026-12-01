# Registro de agentes — ClientFlow

El ciclo de agentes **realmente ejecutado** para esta prueba se documenta en **[`AGENT_EVIDENCE.md`](AGENT_EVIDENCE.md)**. Se utilizó Codex con el Orquestador y los subagentes personalizados `testing` y `develop`.

Secuencia documentada:

1. Testing definió los criterios de aceptación antes de implementar.
2. Develop implementó la exportación CSV y añadió pruebas automatizadas.
3. Testing revisó los cambios de forma independiente y ejecutó las comprobaciones disponibles. No encontró defectos que debieran devolverse a Develop.
4. El Orquestador repitió `npm run check` y recogió los resultados observados.

**No hubo un ciclo FAIL → corrección → PASS porque Testing no detectó un fallo reproducible de implementación.** No se ha fabricado una segunda corrección. Las comprobaciones que requerían un navegador y acceso a Supabase fueron marcadas como `BLOCKED` durante la ejecución de Codex; el propietario comunicó después que las había completado manualmente.

La configuración para Claude Code también existe en este repositorio, pero **no se atribuye a Claude Code ninguna ejecución**.
