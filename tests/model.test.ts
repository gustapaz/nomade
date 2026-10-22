import test from "node:test";
import assert from "node:assert/strict";
import {
  createTrip,
  tripTotals,
  sanitize,
  conflicts,
  moveActivity,
  saveActivity,
  shiftDate,
  activityFromExperience,
  itineraryText,
  type State,
} from "../src/model.ts";
const trip = () =>
  createTrip("lisboa", "Viagem de teste", "2026-11-12", 2, 3, 400000);
test("modelo cria dias, experiências e bagagem independentes", () => {
  const t = trip();
  assert.equal(t.days.length, 3);
  assert.equal(t.days[0].items.length, 2);
  assert.equal(t.packing.length, 8);
  assert.notEqual(t.days[0].id, t.days[1].id);
  assert.equal(
    createTrip("lisboa", "Vazio", "2026-11-12", 1, 2, 0, false).days[0].items
      .length,
    0,
  );
});
test("custos de experiências são multiplicados; extras são do grupo", () => {
  const t = trip();
  t.expenses = [
    { id: "x", title: "Transporte", category: "Transporte", cost: 5000 },
  ];
  const result = tripTotals(t);
  const expected =
    t.days.flatMap((d) => d.items).reduce((n, a) => n + a.cost * 2, 0) + 5000;
  assert.equal(result.total, expected);
  assert.equal(result.perPerson, Math.round(expected / 2));
  assert.equal(
    result.byCategory.reduce((n, c) => n + c.cost, 0),
    expected,
  );
  assert.equal(result.remaining, t.budget - expected);
});
test("orçamento pode indicar saldo negativo sem perder precisão", () => {
  const t = trip();
  t.budget = 100;
  const result = tripTotals(t);
  assert.ok(result.remaining < 0);
  assert.ok(Number.isInteger(result.total));
});
test("detecta intervalos sobrepostos e aceita horários contíguos", () => {
  const a = activityFromExperience("exp-1", "09:00");
  const b = activityFromExperience("exp-2", "09:30");
  assert.equal(conflicts([a, b]).size, 2);
  b.time = "10:00";
  assert.equal(conflicts([a, b]).size, 0);
});
test("reordenação preserva o original e respeita as bordas", () => {
  const t = trip(),
    day = t.days[0],
    first = day.items[0];
  const next = moveActivity(t, day.id, first.id, 1);
  assert.equal(next.days[0].items[1].id, first.id);
  assert.equal(t.days[0].items[0].id, first.id);
  assert.equal(moveActivity(t, day.id, first.id, -1), t);
});
test("editar preserva posição; transferir muda de dia sem duplicar", () => {
  const t = trip();
  const a = { ...t.days[0].items[0], title: "Novo título" };
  const edited = saveActivity(t, t.days[0].id, a);
  assert.equal(edited.days[0].items[0].title, "Novo título");
  const moved = saveActivity(edited, t.days[1].id, a);
  assert.ok(!moved.days[0].items.some((i) => i.id === a.id));
  assert.equal(
    moved.days.flatMap((d) => d.items).filter((i) => i.id === a.id).length,
    1,
  );
});
test("datas locais atravessam mês e ano sem deslocamento UTC", () => {
  assert.equal(shiftDate("2026-12-31", 1), "2027-01-01");
  assert.equal(shiftDate("2028-02-28", 1), "2028-02-29");
});
test("restaura estado válido e rejeita referências e datas inválidas", () => {
  const state: State = { version: 1, trips: [trip()], favorites: ["exp-1"] };
  assert.deepEqual(sanitize(JSON.parse(JSON.stringify(state))), state);
  state.trips[0].start = "2026-02-31";
  assert.equal(sanitize(state), null);
  state.trips[0].start = "2026-11-12";
  state.favorites = ["inexistente"];
  assert.equal(sanitize(state), null);
});
test("rejeita IDs duplicados, valores negativos e horários inválidos", () => {
  const state: State = { version: 1, trips: [trip()], favorites: [] };
  state.trips.push(state.trips[0]);
  assert.equal(sanitize(state), null);
  state.trips.pop();
  state.trips[0].days[0].items[0].cost = -1;
  assert.equal(sanitize(state), null);
  state.trips[0].days[0].items[0].cost = 0;
  state.trips[0].days[0].items[0].time = "25:00";
  assert.equal(sanitize(state), null);
});
test("exportação inclui roteiro, bagagem e natureza demonstrativa", () => {
  const text = itineraryText(trip());
  assert.ok(text.includes("DIA 1"));
  assert.ok(text.includes("BAGAGEM"));
  assert.ok(text.includes("TOTAL ESTIMADO DO GRUPO"));
  assert.ok(text.includes("Nenhuma reserva, pagamento ou rota real."));
});
