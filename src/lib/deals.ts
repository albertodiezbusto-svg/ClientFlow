export type Stage = "nuevo" | "en_progreso" | "completado";
export type Priority = "alta" | "media" | "baja";
export type Deal = {
  id: string;
  owner_id: string;
  title: string;
  client: string;
  budget: number;
  priority: Priority;
  stage: Stage;
  created_at: string;
};

const csvHeaders = ["Proyecto", "Cliente", "Presupuesto", "Prioridad", "Estado", "Fecha"];

function csvCell(value: unknown): string {
  let text = value == null ? "" : String(value);
  // Spreadsheet programs may evaluate cells beginning with formula operators,
  // including when whitespace precedes the operator. Prefixing an apostrophe
  // makes the value plain text while preserving its visible content.
  if (/^[\s\u0000-\u001f]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

/** Build a CSV from the deals already visible in the current user's dashboard. */
export function dealsToCsv(deals: readonly (Partial<Deal> | null | undefined)[]): string {
  const rows = deals.map((deal) => {
    const row = deal ?? {};
    return [row.title, row.client, row.budget, row.priority, row.stage, row.created_at]
      .map(csvCell)
      .join(",");
  });
  return [csvHeaders.map(csvCell).join(","), ...rows].join("\r\n");
}

export const stages: { key: Stage; label: string; detail: string }[] = [
  { key: "nuevo", label: "Por empezar", detail: "Pendiente de comenzar" },
  { key: "en_progreso", label: "En progreso", detail: "En desarrollo" },
  { key: "completado", label: "Completado", detail: "Entregado con éxito" },
];
export const stageLabel = (v: Stage) => stages.find((s) => s.key === v)?.label ?? v;
export const euro = (n: number) => new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
export function validateDeal(input: { title: string; client: string; budget: number }) {
  const title = input.title.trim();
  const client = input.client.trim();
  if (title.length < 3 || title.length > 100) return "El proyecto debe tener entre 3 y 100 caracteres.";
  if (client.length < 2 || client.length > 80) return "El cliente debe tener entre 2 y 80 caracteres.";
  if (!Number.isFinite(input.budget) || input.budget < 0 || input.budget > 10000000) return "El presupuesto debe estar entre 0 y 10.000.000 €.";
  return null;
}
export function metrics<T extends { stage: Stage; budget: number }>(deals: T[]) {
  return {
    total: deals.length,
    active: deals.filter((d) => d.stage === "en_progreso").length,
    completed: deals.filter((d) => d.stage === "completado").length,
    pipeline: deals.filter((d) => d.stage !== "completado").reduce((sum, d) => sum + Number(d.budget), 0),
  };
}
export function filterDeals<T extends { title: string; client: string; stage: Stage }>(deals: T[], query: string, stage: Stage | "todos") {
  const needle = query.trim().toLocaleLowerCase("es-ES");
  return deals.filter((d) =>
    (stage === "todos" || d.stage === stage) &&
    (`${d.title} ${d.client}`.toLocaleLowerCase("es-ES").includes(needle))
  );
}
