import test from "node:test";
import assert from "node:assert/strict";
import { dealsToCsv, filterDeals, metrics, validateDeal, euro } from "../src/lib/deals.ts";

const rows = [
  { title: "Proyecto web", client: "Café Norte", stage: "nuevo", budget: 1000 },
  { title: "Bot WhatsApp", client: "Álamo", stage: "en_progreso", budget: 2500 },
  { title: "Dashboard", client: "Tienda Azul", stage: "completado", budget: 500 },
];

test("valida datos del formulario", () => {
  assert.equal(validateDeal({title:"Proyecto",client:"Empresa",budget:1000}), null);
  assert.match(validateDeal({title:"a",client:"Empresa",budget:1000}), /proyecto/i);
  assert.match(validateDeal({title:"Proyecto",client:"x",budget:1000}), /cliente/i);
  assert.match(validateDeal({title:"Proyecto",client:"Empresa",budget:-2}), /presupuesto/i);
  assert.match(validateDeal({title:"Proyecto",client:"Empresa",budget:Infinity}), /presupuesto/i);
});
test("métricas agregadas correctas", () => {
  assert.deepEqual(metrics(rows), { total:3, active:1, completed:1, pipeline:3500 });
});
test("busca por nombre o cliente, sin diferenciar mayúsculas", () => {
  assert.equal(filterDeals(rows,"café","todos").length,1);
  assert.equal(filterDeals(rows,"BOT","en_progreso").length,1);
  assert.equal(filterDeals(rows,"bot","completado").length,0);
});
test("lista vacía y presupuesto cero",()=>{
  assert.deepEqual(metrics([]),{total:0,active:0,completed:0,pipeline:0});
  assert.equal(validateDeal({title:"Proyecto",client:"Empresa",budget:0}),null);
});
test("moneda en formato euro",()=>{ assert.equal(euro(1000).replace(/[^0-9]/g, ""), "1000"); });

test("exporta encabezados y campos de proyecto en CSV", () => {
  const csv = dealsToCsv([{ title: "Portal", client: "Café Norte", budget: 1234.5, priority: "alta", stage: "en_progreso", created_at: "2026-01-02T03:04:05Z" }]);
  assert.equal(csv, '"Proyecto","Cliente","Presupuesto","Prioridad","Estado","Fecha"\r\n"Portal","Café Norte","1234.5","alta","en_progreso","2026-01-02T03:04:05Z"');
});

test("escapa comillas, comas, saltos de línea y conserva Unicode", () => {
  const csv = dealsToCsv([{ title: 'Diseño, "web"\r\nsegunda línea', client: "東京 🧪", budget: 0, priority: "media", stage: "nuevo", created_at: "" }]);
  assert.ok(csv.includes('"Diseño, ""web""\r\nsegunda línea","東京 🧪"'));
});

test("neutraliza celdas que empiezan por operadores de fórmula, incluso con espacios", () => {
  for (const value of ["=SUM(A1)", "+1+1", "-cmd", "@SUM(A1)", " \t=1+1"]) {
    const csv = dealsToCsv([{ title: value }]);
    assert.ok(csv.includes(`"'${value}"`), `no neutralizó ${JSON.stringify(value)}`);
  }
});

test("maneja lista vacía, fila nula y campos nulos sin lanzar errores", () => {
  assert.equal(dealsToCsv([]), '"Proyecto","Cliente","Presupuesto","Prioridad","Estado","Fecha"');
  assert.equal(dealsToCsv([null, { title: null, client: undefined }]), '"Proyecto","Cliente","Presupuesto","Prioridad","Estado","Fecha"\r\n"","","","","",""\r\n"","","","","",""');
});
