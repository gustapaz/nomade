import {
  destinations,
  experiences,
  experienceById,
  destinationById,
  categories,
  type Category,
} from "./data.ts";
export interface Activity {
  id: string;
  title: string;
  category: Category;
  time: string;
  duration: number;
  cost: number;
  notes: string;
  done: boolean;
  experienceId: string;
}
export interface Day {
  id: string;
  items: Activity[];
}
export interface PackItem {
  id: string;
  text: string;
  done: boolean;
  category: string;
}
export interface Expense {
  id: string;
  title: string;
  category: string;
  cost: number;
}
export interface Trip {
  id: string;
  title: string;
  destination: string;
  start: string;
  travelers: number;
  budget: number;
  days: Day[];
  packing: PackItem[];
  expenses: Expense[];
}
export interface State {
  version: 1;
  trips: Trip[];
  favorites: string[];
}
export const uid = () => crypto.randomUUID();
export function isoDay(offset = 0) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function shiftDate(date: string, offset: number) {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export const dateLabel = (date: string, year = false) =>
  new Date(`${date}T12:00:00`)
    .toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
      ...(year ? { year: "numeric" } : {}),
    })
    .replace(".", "");
export const money = (c: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    c / 100,
  );
export const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
function suggestedTime(title: string, fallback = "09:00") {
  const name = normalize(title);
  return /mirante|por do sol|fim da tarde/.test(name)
    ? "17:00"
    : /almoco|mesa |sabores/.test(name)
      ? "12:30"
      : fallback;
}
export function activityFromExperience(id: string, time?: string): Activity {
  const e = experienceById(id)!;
  return {
    id: uid(),
    title: e.title,
    category: e.category,
    time: time ?? suggestedTime(e.title),
    duration: e.duration,
    cost: e.cost,
    notes: "",
    done: false,
    experienceId: e.id,
  };
}
export function packingSeed(): PackItem[] {
  return [
    ["Documentos e reservas", "Essenciais"],
    ["Carregador e adaptador", "Essenciais"],
    ["Garrafa reutilizável", "Essenciais"],
    ["Calçado confortável", "Roupas"],
    ["Casaco leve", "Roupas"],
    ["Roupas para os dias de viagem", "Roupas"],
    ["Kit de higiene", "Cuidados"],
    ["Protetor solar", "Cuidados"],
  ].map(([text, category]) => ({ id: uid(), text, category, done: false }));
}
export function createTrip(
  destination: string,
  title: string,
  start: string,
  travelers: number,
  days: number,
  budget: number,
  template = true,
): Trip {
  const available = experiences.filter((e) => e.destination === destination);
  return {
    id: uid(),
    title: title.trim(),
    destination,
    start,
    travelers,
    budget,
    days: Array.from({ length: days }, (_, i) => ({
      id: uid(),
      items: template
        ? available
            .slice(i * 2, i * 2 + 2)
            .map((e, j) =>
              activityFromExperience(
                e.id,
                suggestedTime(e.title, j ? "14:00" : "09:00"),
              ),
            )
            .sort((a, b) => a.time.localeCompare(b.time))
        : [],
    })),
    packing: packingSeed(),
    expenses: [],
  };
}
export function seed(): State {
  const first = createTrip(
    "lisboa",
    "Dias leves em Lisboa",
    isoDay(21),
    2,
    3,
    400000,
  );
  first.expenses = [
    {
      id: uid(),
      title: "Hospedagem de exemplo",
      category: "Hospedagem",
      cost: 120000,
    },
    {
      id: uid(),
      title: "Deslocamentos de exemplo",
      category: "Transporte",
      cost: 45000,
    },
  ];
  first.packing[0].done = true;
  first.packing[1].done = true;
  return {
    version: 1,
    trips: [
      first,
      createTrip(
        "ouro-preto",
        "Um fim de semana mineiro",
        isoDay(55),
        2,
        2,
        180000,
      ),
    ],
    favorites: ["exp-7", "exp-15", "exp-30"],
  };
}
export function tripTotals(trip: Trip) {
  const activities = trip.days.flatMap((d) => d.items);
  const activityCost = activities.reduce(
    (n, a) => n + a.cost * trip.travelers,
    0,
  );
  const extraCost = trip.expenses.reduce((n, e) => n + e.cost, 0);
  const total = activityCost + extraCost;
  return {
    activityCost,
    extraCost,
    total,
    remaining: trip.budget - total,
    perPerson: Math.round(total / trip.travelers),
    count: activities.length,
    done: activities.filter((a) => a.done).length,
    packing: trip.packing.filter((p) => p.done).length,
    byCategory: [
      ...new Set([...categories, ...trip.expenses.map((e) => e.category)]),
    ]
      .map((category) => ({
        category,
        cost:
          activities
            .filter((a) => a.category === category)
            .reduce((n, a) => n + a.cost * trip.travelers, 0) +
          trip.expenses
            .filter((e) => e.category === category)
            .reduce((n, e) => n + e.cost, 0),
      }))
      .filter((c) => c.cost > 0),
  };
}
export function conflicts(items: Activity[]) {
  const ranges = items.map((a) => ({
    id: a.id,
    start: Number(a.time.split(":")[0]) * 60 + Number(a.time.split(":")[1]),
    duration: a.duration,
  }));
  return new Set(
    ranges
      .filter((a) =>
        ranges.some(
          (b) =>
            a.id !== b.id &&
            a.start < b.start + b.duration &&
            b.start < a.start + a.duration,
        ),
      )
      .map((a) => a.id),
  );
}
export function moveActivity(
  trip: Trip,
  dayId: string,
  id: string,
  direction: number,
): Trip {
  const next = structuredClone(trip);
  const day = next.days.find((d) => d.id === dayId);
  if (!day) return trip;
  const index = day.items.findIndex((a) => a.id === id),
    target = index + direction;
  if (index < 0 || target < 0 || target >= day.items.length) return trip;
  [day.items[index], day.items[target]] = [day.items[target], day.items[index]];
  return next;
}
export function saveActivity(
  trip: Trip,
  targetDayId: string,
  activity: Activity,
): Trip {
  return {
    ...trip,
    days: trip.days.map((day) => ({
      ...day,
      items:
        day.id === targetDayId
          ? day.items.some((a) => a.id === activity.id)
            ? day.items.map((a) => (a.id === activity.id ? activity : a))
            : [...day.items, activity]
          : day.items.filter((a) => a.id !== activity.id),
    })),
  };
}
export function sanitize(raw: unknown): State | null {
  if (!raw || typeof raw !== "object") return null;
  const s = raw as State;
  const str = (v: unknown, max = 1000) =>
    typeof v === "string" && v.length <= max;
  const num = (v: unknown, max = 100000000) =>
    Number.isInteger(v) && Number(v) >= 0 && Number(v) <= max;
  const validDate = (v: string) =>
    /^\d{4}-\d{2}-\d{2}$/.test(v) &&
    !Number.isNaN(Date.parse(v)) &&
    shiftDate(v, 0) === v;
  if (
    s.version !== 1 ||
    !Array.isArray(s.trips) ||
    s.trips.length > 30 ||
    !Array.isArray(s.favorites) ||
    s.favorites.some((id) => !experienceById(id))
  )
    return null;
  const ids = new Set<string>();
  for (const t of s.trips) {
    if (
      !t ||
      !str(t.id, 100) ||
      ids.has(t.id) ||
      !str(t.title, 80) ||
      !t.title.trim() ||
      !destinations.some((d) => d.id === t.destination) ||
      !validDate(t.start) ||
      !num(t.travelers, 10) ||
      !t.travelers ||
      !num(t.budget) ||
      !Array.isArray(t.days) ||
      t.days.length < 1 ||
      t.days.length > 7 ||
      !Array.isArray(t.packing) ||
      !Array.isArray(t.expenses)
    )
      return null;
    ids.add(t.id);
    const nested = new Set<string>();
    for (const d of t.days) {
      if (!d || !str(d.id, 100) || nested.has(d.id) || !Array.isArray(d.items))
        return null;
      nested.add(d.id);
      for (const a of d.items) {
        if (
          !a ||
          !str(a.id, 100) ||
          nested.has(a.id) ||
          !str(a.title, 100) ||
          !a.title.trim() ||
          !categories.includes(a.category) ||
          !/^([01]\d|2[0-3]):[0-5]\d$/.test(a.time) ||
          !num(a.duration, 720) ||
          a.duration < 15 ||
          !num(a.cost) ||
          !str(a.notes, 2000) ||
          typeof a.done !== "boolean" ||
          !str(a.experienceId, 100)
        )
          return null;
        nested.add(a.id);
      }
    }
    if (
      t.packing.some(
        (p) =>
          !p ||
          !str(p.id, 100) ||
          !str(p.text, 120) ||
          typeof p.done !== "boolean" ||
          !str(p.category, 50),
      ) ||
      t.expenses.some(
        (e) =>
          !e ||
          !str(e.id, 100) ||
          !str(e.title, 100) ||
          !str(e.category, 50) ||
          !num(e.cost),
      )
    )
      return null;
  }
  return s;
}
export function itineraryText(t: Trip) {
  const total = tripTotals(t);
  return `NÔMADE — ROTEIRO DEMONSTRATIVO\n${t.title}\n${destinationById(t.destination).name} · ${t.travelers} viajante(s)\nNenhuma reserva, pagamento ou rota real.\n\n${t.days.map((d, i) => `DIA ${i + 1} · ${dateLabel(shiftDate(t.start, i), true)}\n${d.items.map((a) => `${a.time} — ${a.title} (${a.duration} min) · ${money(a.cost)} por pessoa${a.notes ? "\n  Nota: " + a.notes : ""}`).join("\n")}`).join("\n\n")}\n\nTOTAL ESTIMADO DO GRUPO: ${money(total.total)}\nORÇAMENTO FICTÍCIO: ${money(t.budget)}\n\nBAGAGEM\n${t.packing.map((p) => `[${p.done ? "x" : " "}] ${p.text}`).join("\n")}\n\nCustos, experiências e mapa são ilustrativos. Não use para navegação ou reservas.`;
}
