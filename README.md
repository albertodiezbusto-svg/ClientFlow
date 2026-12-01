# ClientFlow — gestión de proyectos con agentes de IA

ClientFlow es una aplicación de demostración desarrollada con **Next.js, TypeScript y Supabase** para gestionar proyectos de clientes. Se ha preparado como prueba técnica de Speed Paradigm con un flujo de trabajo de **Orquestador → Develop → Testing** ejecutado mediante Codex.

## Demo y repositorio

- **Aplicación pública:** https://client-flow-six-rouge.vercel.app/
- **Código y configuración de agentes:** https://github.com/albertodiezbusto-svg/ClientFlow
- **Acceso a la demo:** sin usuario ni contraseña; cada visitante recibe una sesión anónima y proyectos de muestra propios.

## Funcionalidades

- Crear y eliminar proyectos con validación de nombre, cliente y presupuesto.
- Consultar el listado, cambiar el estado de cada proyecto y seguir sus métricas.
- Buscar por proyecto o cliente y filtrar por estado.
- Exportar a CSV **los proyectos visibles conforme a la búsqueda y al filtro activos**.
- Persistencia con Supabase PostgreSQL; autenticación anónima y políticas de seguridad a nivel de fila (**RLS**) para separar los datos de las sesiones.
- Tres proyectos de ejemplo al crear una sesión de demostración nueva.

La aplicación no pide usuario ni contraseña: Supabase crea una sesión anónima distinta para cada visitante. Es una **demo**, no un CRM preparado para gestionar datos empresariales reales.

## Tecnologías

Next.js App Router · React · TypeScript · Supabase Auth/PostgreSQL/RLS · CSS · Node.js test runner · Codex (agentes) · Vercel (desplegado en producción).

## Requisitos e instalación local

1. Utiliza Node.js 22 o una versión compatible con Next.js 16.
2. Instala las dependencias con `npm ci` (o `npm install` si estás actualizando las dependencias).
3. Crea un proyecto gratuito de Supabase y habilita **Authentication → Providers → Anonymous sign-ins**.
4. Ejecuta una sola vez `supabase/schema.sql` en el SQL Editor de tu proyecto. El archivo establece la tabla `deals` y sus políticas RLS; la creación de políticas no está preparada para repetirse sin comprobar primero si existen.
5. Copia `.env.example` a `.env.local` y completa la URL y la **clave pública** de Supabase. Nunca uses una clave `service_role` o `sb_secret_` en el navegador.
6. Inicia el servidor:

```powershell
npm ci
Copy-Item .env.example .env.local
# Edita .env.local con tus valores públicos de Supabase.
npm run dev
```

Abre `http://localhost:3000`.

## Pruebas

```powershell
npm test            # Reglas de negocio y exportación CSV
npm run typecheck   # Comprobación TypeScript
npm run build       # Compilación de producción
npm run check       # Las tres anteriores
```

El ciclo realizado por Codex documenta **9 pruebas automatizadas superadas, comprobación de tipos correcta y build correcto** en el entorno original. El informe conserva las limitaciones de las pruebas que Codex no pudo realizar en el navegador.

## Arquitectura de agentes y evidencia

**Flujo que se ejecutó con Codex:**

1. `AGENTS.md`: instrucciones del **Orquestador**.
2. `.codex/config.toml` y `.codex/agents/testing.toml`: registro del subagente **Testing**, encargado de definir los criterios de aceptación antes del desarrollo.
3. `.codex/agents/develop.toml`: registro del subagente **Develop**, encargado de implementar la exportación CSV y sus pruebas.
4. `agents/testing.md` y `agents/develop.md`: directrices específicas, con criterios de calidad obligatorios.
5. **Testing** revisó independientemente el resultado. No detectó fallos que requiriesen otra iteración de Develop; las comprobaciones que requerían navegador y Supabase quedaron inicialmente marcadas **BLOCKED**.

**Informe de la ejecución:** [`docs/AGENT_EVIDENCE.md`](docs/AGENT_EVIDENCE.md).  
**Contrato de calidad:** [`docs/TESTING_CRITERIA.md`](docs/TESTING_CRITERIA.md).

`CLAUDE.md` y `.claude/agents/` incluyen además una configuración **alternativa para Claude Code**. Esos archivos son instrucciones, **no evidencia de que se haya ejecutado un ciclo con Claude Code**. `docs/AGENT_LOG.md` remite al registro real de Codex.

## Publicación

1. Sube el repositorio a GitHub **sin** `.env.local`, credenciales privadas ni enlaces personales de entrega.
2. Importa el repositorio en Vercel; configura `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` como variables del entorno de producción.
3. Comprueba en Vercel que el dominio de **producción** sea público y que `Deployment Protection / Vercel Authentication` no exija iniciar sesión.
4. Abre el dominio en incógnito, sin sesión en Vercel; verifica creación, cambios, borrado, persistencia, filtros y CSV.
5. Verifica aislamiento usando dos sesiones de navegador distintas (no dos ventanas privadas que compartan la misma sesión).

**Estado a 1 de diciembre de 2026:** repositorio público publicado en [GitHub](https://github.com/albertodiezbusto-svg/ClientFlow) y aplicación desplegada en [Vercel](https://client-flow-six-rouge.vercel.app/). El propietario confirmó manualmente que en producción se puede acceder sin autenticación de Vercel, crear proyectos, cambiar su estado, borrarlos, recargar sin perderlos, buscar, filtrar y exportar CSV. Comprobó también la separación de datos con dos sesiones distintas: los proyectos añadidos en una no aparecían en la otra.

Estas son **comprobaciones manuales posteriores**, no pruebas ejecutadas por los subagentes. Se conserva el estado histórico `BLOCKED` del informe original para reflejar lo que Testing pudo verificar durante su ejecución. No se documenta una prueba específica en vista móvil ni una auditoría de seguridad completa.

## Limitaciones

- Las sesiones anónimas dependen de la sesión local del navegador: si se pierde o se borra, no hay un proceso de recuperación de proyectos.
- Las políticas RLS se definen en `supabase/schema.sql`, pero su verificación estática no sustituye una prueba conectada de aislamiento entre sesiones.
- Un despliegue público con registro anónimo puede consumir la cuota gratuita de Supabase o recibir abuso; conviene revisar CAPTCHA, límites y métricas de uso.
- La edición de un proyecto existente se limita al **estado**; presupuesto, nombre, cliente y prioridad se establecen al crearlo.
