import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNomade } from "./context";
import { Icon, categoryIcon } from "./Icon";
import {
  destinations,
  destinationById,
  experiences,
  experienceById,
  categories,
  type Category,
} from "./data";
import {
  createTrip,
  isoDay,
  activityFromExperience,
  uid,
  dateLabel,
  shiftDate,
  money,
  normalize,
  type Trip,
  type Activity,
  saveActivity,
} from "./model";
import { ExperienceCard, MapView, base } from "./components";
export function ModalHost() {
  const ctx = useNomade();
  const { modal, close } = ctx;
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (modal && !d?.open) d?.showModal();
    if (!modal && d?.open) d.close();
    document.body.classList.toggle("modal-open", Boolean(modal));
    if (modal)
      queueMicrotask(() => {
        d?.scrollTo(0, 0);
        d?.querySelector<HTMLElement>(".close-modal")?.focus();
      });
  }, [modal?.kind, modal?.tripId, modal?.itemId]);
  const trip = ctx.state.trips.find((t) => t.id === modal?.tripId);
  let title = "",
    kicker = "UM NOVO CAMINHO COMEÇA POR AQUI";
  let body: React.ReactNode = null;
  if (modal) {
    switch (modal.kind) {
      case "trip":
        title = trip
          ? "Um novo olhar para a viagem."
          : "Qual é o seu próximo destino?";
        body = (
          <TripForm
            key={trip?.id || modal.destination || "new"}
            trip={trip}
            destination={modal.destination}
          />
        );
        break;
      case "activity":
        title = modal.itemId
          ? "Cada detalhe conta."
          : "Uma ideia para o caminho.";
        body = trip ? (
          <ActivityForm
            key={modal.itemId || modal.experienceId || "new"}
            trip={trip}
            dayId={modal.dayId!}
            itemId={modal.itemId}
            experienceId={modal.experienceId}
          />
        ) : null;
        break;
      case "picker":
        title = "O que cabe no seu dia?";
        body = trip ? <Picker trip={trip} dayId={modal.dayId!} /> : null;
        break;
      case "expense":
        title = modal.itemId
          ? "Ajuste seus planos."
          : "Um pouco mais de clareza.";
        body = trip ? (
          <ExpenseForm
            key={modal.itemId || "new"}
            trip={trip}
            itemId={modal.itemId}
          />
        ) : null;
        break;
      case "destination": {
        const d = destinationById(modal.destination!);
        title = `Um novo olhar sobre ${d.name}.`;
        kicker = d.tag;
        body = (
          <>
            <img
              className="modal-destination-image"
              src={`${base}images/${d.id}.svg`}
              alt={`Ilustração de ${d.name}`}
              width="800"
              height="500"
            />
            <div className="destination-intro">
              <p>{d.description}</p>
              <button
                className="button primary"
                onClick={() => ctx.open({ kind: "trip", destination: d.id })}
              >
                Planejar viagem para {d.name}
                <Icon name="arrow" size={17} />
              </button>
            </div>
            <div className="modal-section-heading">
              <h3>Pequenas experiências para imaginar</h3>
              <span>Valores fictícios em reais</span>
            </div>
            <div className="destination-experiences">
              {experiences
                .filter((e) => e.destination === d.id)
                .map((e) => (
                  <ExperienceCard key={e.id} experience={e} compact />
                ))}
            </div>
          </>
        );
        break;
      }
      case "experience": {
        const e = experienceById(modal.experienceId!)!;
        title = e.title;
        kicker = `${destinationById(e.destination).name} / ${e.category}`;
        const saved = ctx.state.favorites.includes(e.id);
        body = (
          <div className="experience-detail">
            <span className={`experience-big-icon cat-${e.category}`}>
              <Icon name={categoryIcon(e.category)} size={38} />
            </span>
            <p>{e.description}</p>
            <div className="experience-detail-meta">
              <span>
                <Icon name="clock" size={18} />
                {e.duration} minutos
              </span>
              <span>
                <Icon name="wallet" size={18} />
                {e.cost ? `${money(e.cost)} / pessoa` : "Sem custo estimado"}
              </span>
            </div>
            <div className="button-row">
              <button
                className="button outline"
                onClick={() => ctx.toggleFavorite(e.id)}
                aria-pressed={saved}
              >
                <Icon name="heart" size={17} />
                {saved ? "Ideia guardada" : "Guardar ideia"}
              </button>
              <button
                className="button primary"
                onClick={() =>
                  ctx.open({ kind: "schedule", experienceId: e.id })
                }
              >
                Adicionar ao roteiro <Icon name="plus" size={17} />
              </button>
            </div>
            <p className="form-note">
              Experiência fictícia, sem reserva ou localização real. Ao
              adicionar, você poderá ajustar horário e custo.
            </p>
          </div>
        );
        break;
      }
      case "schedule":
        title = "Um novo detalhe na sua viagem.";
        body = (
          <Schedule
            key={modal.experienceId}
            experienceId={modal.experienceId!}
          />
        );
        break;
      case "confirm":
        title = modal.title!;
        kicker = "VAMOS CONFERIR ANTES?";
        body = (
          <div className="confirm-body">
            <p>{modal.text}</p>
            <div className="button-row">
              <button className="button outline" onClick={close}>
                Manter como está
              </button>
              <button
                className="button danger"
                onClick={() => {
                  modal.action?.();
                  ctx.close();
                }}
              >
                Confirmar alteração
              </button>
            </div>
          </div>
        );
        break;
      case "map":
        title = "Pequenas descobertas pelo caminho.";
        kicker = "UM MAPA PARA IMAGINAR";
        body = trip ? <MapModal trip={trip} dayId={modal.dayId!} /> : null;
        break;
      case "menu":
        title = "O mundo nos seus planos.";
        body = (
          <nav className="mobile-modal-nav" aria-label="Navegação móvel">
            {[
              ["/", "Visão geral", "grid"],
              ["/viagens", "Minhas viagens", "bag"],
              ["/explorar", "Explorar destinos", "compass"],
              ["/favoritos", "Favoritos", "heart"],
            ].map(([path, label, icon]) => (
              <a href={`#${path}`} onClick={close} key={path}>
                <Icon name={icon} />
                {label}
                <Icon name="arrow" size={18} />
              </a>
            ))}
          </nav>
        );
        break;
      default:
        title = "Uma vontade de ir. Um jeito de planejar.";
        kicker = "SOBRE O NÔMADE";
        body = (
          <div className="about-body">
            <span className="about-logo">
              <Icon name="compass" size={35} />
              nômade<span>↗</span>
            </span>
            <p>
              Um planejador de viagens demonstrativo, desenvolvido por Gustavo
              Paz com React e TypeScript.
            </p>
            <div>
              <h3>Um mundo imaginado</h3>
              <p>
                Destinos são reais; experiências, custos, endereços no mapa e
                roteiros são fictícios. Não há reservas, pagamento, previsão do
                tempo, câmbio ou navegação geográfica. Lia Costa é um perfil de
                exemplo.
              </p>
            </div>
            <div>
              <h3>Seus planos ficam neste dispositivo</h3>
              <p>
                Viagens, favoritos e bagagem ficam na chave{" "}
                <code>nomade-workspace</code> do localStorage. Limpar os dados
                do site remove suas alterações. Sem login, APIs de aplicação,
                backend, banco ou analytics. Não há sincronização entre
                dispositivos. Use apenas conteúdo fictício.
              </p>
            </div>
            <p className="form-note">
              A hospedagem estática segue a{" "}
              <a
                href="https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement"
                target="_blank"
                rel="noopener noreferrer"
              >
                política de privacidade do GitHub
              </a>
              . A fonte DM Sans usa SIL Open Font License. Código e ilustrações
              sob MIT.
            </p>
            <div className="button-row">
              <a
                className="button outline"
                href="https://github.com/gustapaz/nomade"
                target="_blank"
                rel="noopener noreferrer"
              >
                Explorar o código <Icon name="arrow" size={16} />
              </a>
              <button
                className="text-link"
                onClick={() =>
                  ctx.open({
                    kind: "confirm",
                    title: "Restaurar as viagens de exemplo?",
                    text: "Viagens, custos, bagagem e favoritos locais serão substituídos pelo exemplo inicial.",
                    action: ctx.reset,
                  })
                }
              >
                <Icon name="reset" size={15} />
                Restaurar exemplo
              </button>
            </div>
          </div>
        );
    }
  }
  return (
    <dialog
      ref={ref}
      className={`modal modal-${modal?.kind || "closed"}`}
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) {
          const r = ref.current!.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            close();
        }
      }}
      onKeyDown={(e) => {
        if (e.key !== "Tab") return;
        const items = Array.from(
          ref.current!.querySelectorAll<HTMLElement>(
            "button:not(:disabled),a[href],input:not(:disabled),select,textarea,summary",
          ),
        ).filter((el) => el.getClientRects().length);
        if (e.shiftKey && document.activeElement === items[0]) {
          e.preventDefault();
          items.at(-1)?.focus();
        } else if (!e.shiftKey && document.activeElement === items.at(-1)) {
          e.preventDefault();
          items[0]?.focus();
        }
      }}
    >
      {modal && (
        <>
          <header className="modal-header">
            <div>
              <p className="eyebrow">{kicker}</p>
              <h2 id="modal-title">{title}</h2>
            </div>
            <button
              className="icon-button close-modal"
              onClick={close}
              aria-label="Fechar janela"
            >
              <Icon name="close" size={20} />
            </button>
          </header>
          {body}
        </>
      )}
    </dialog>
  );
}
function TripForm({
  trip,
  destination,
}: {
  trip?: Trip;
  destination?: string;
}) {
  const ctx = useNomade();
  const [dest, setDest] = useState(
    trip?.destination || destination || "lisboa",
  );
  const [title, setTitle] = useState(trip?.title || "");
  const [start, setStart] = useState(trip?.start || isoDay(30));
  const [travelers, setTravelers] = useState(trip?.travelers || 2);
  const [days, setDays] = useState(
    trip?.days.length || destinationById(dest).days,
  );
  const [budget, setBudget] = useState((trip?.budget ?? 400000) / 100);
  const [template, setTemplate] = useState(true);
  function submit(e: FormEvent) {
    e.preventDefault();
    if (title.trim().length < 3) return;
    const cents = Math.round(budget * 100);
    if (trip) {
      ctx.updateTrip(trip.id, (t) => ({
        ...t,
        title: title.trim(),
        start,
        travelers,
        budget: cents,
      }));
      ctx.toast("Viagem atualizada neste navegador.");
    } else {
      if (ctx.state.trips.length >= 30) {
        ctx.toast(
          "O exemplo permite até 30 viagens. Remova uma antes de criar outra.",
        );
        return;
      }
      const newTrip = createTrip(
        dest,
        title,
        start,
        travelers,
        days,
        cents,
        template,
      );
      ctx.update((s) => ({ ...s, trips: [...s.trips, newTrip] }));
      location.hash = `/viagem/${newTrip.id}`;
      ctx.toast("Seu próximo capítulo já tem um lugar.");
    }
    ctx.close();
  }
  return (
    <form className="editor-form" onSubmit={submit}>
      <p className="editor-intro">
        Um nome, um destino e um pouco de vontade de ir. O resto você descobre
        pelo caminho.
      </p>
      <label>
        Nome da viagem
        <input
          autoComplete="off"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ex.: Um novo olhar sobre Lisboa"
          maxLength={80}
          minLength={3}
          required
          pattern=".*\S.*\S.*\S.*"
        />
      </label>
      <div className="form-grid">
        <label>
          Destino
          <select
            value={dest}
            disabled={Boolean(trip)}
            onChange={(e) => {
              setDest(e.target.value);
              setDays(destinationById(e.target.value).days);
            }}
          >
            {destinations.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}, {d.country}
              </option>
            ))}
          </select>
        </label>
        <label>
          Data de início
          <input
            type="date"
            value={start}
            onInput={(e) => setStart(e.currentTarget.value)}
            required
            min="2020-01-01"
            max="2100-12-31"
          />
        </label>
        <label>
          Viajantes
          <input
            type="number"
            value={travelers}
            min="1"
            max="10"
            step="1"
            required
            onChange={(e) => setTravelers(Number(e.target.value))}
          />
        </label>
        {!trip && (
          <label>
            Dias de viagem
            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "dia" : "dias"}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          Orçamento do grupo (R$)
          <input
            type="number"
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            min="0"
            max="1000000"
            step="0.01"
            required
          />
        </label>
      </div>
      {!trip && (
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={template}
            onChange={(e) => setTemplate(e.target.checked)}
          />
          <span>
            Começar com experiências de exemplo
            <small>Você pode editar, mover ou remover cada uma depois.</small>
          </span>
        </label>
      )}
      <p className="form-note">
        {trip
          ? "Destino e número de dias existentes são preservados. Você pode acrescentar dias no roteiro. "
          : "Até 7 dias e 10 viajantes nesta demonstração. "}
        Todos os custos são fictícios, em reais.
      </p>
      <div className="modal-actions">
        {trip && (
          <button
            type="button"
            className="delete-link"
            onClick={() =>
              ctx.open({
                kind: "confirm",
                title: "Excluir esta viagem?",
                text: `“${trip.title}”, seu roteiro, orçamento e bagagem serão removidos deste dispositivo.`,
                action: () => {
                  ctx.update((s) => ({
                    ...s,
                    trips: s.trips.filter((t) => t.id !== trip.id),
                  }));
                  location.hash = "/viagens";
                  ctx.toast("Viagem removida deste navegador.");
                },
              })
            }
          >
            <Icon name="trash" size={15} />
            Excluir viagem
          </button>
        )}
        <button className="button outline" type="button" onClick={ctx.close}>
          Cancelar
        </button>
        <button
          className="button primary"
          type="submit"
          disabled={title.trim().length < 3}
        >
          {trip ? "Salvar viagem" : "Criar viagem"}
          <Icon name="arrow" size={16} />
        </button>
      </div>
    </form>
  );
}
function ActivityForm({
  trip,
  dayId,
  itemId,
  experienceId,
}: {
  trip: Trip;
  dayId: string;
  itemId?: string;
  experienceId?: string;
}) {
  const ctx = useNomade();
  const original = trip.days
    .find((d) => d.id === dayId)
    ?.items.find((a) => a.id === itemId);
  const [draft, setDraft] = useState<Activity>(() =>
    original
      ? structuredClone(original)
      : experienceId
        ? activityFromExperience(experienceId)
        : {
            id: uid(),
            title: "",
            category: "Passeio",
            time: "09:00",
            duration: 60,
            cost: 0,
            notes: "",
            done: false,
            experienceId: "",
          },
  );
  const [day, setDay] = useState(dayId);
  const patch = (key: keyof Activity, value: unknown) =>
    setDraft((d) => ({ ...d, [key]: value }));
  return (
    <form
      className="editor-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (draft.title.trim().length < 3) return;
        ctx.updateTrip(trip.id, (t) =>
          saveActivity(t, day, { ...draft, title: draft.title.trim() }),
        );
        ctx.toast(
          original
            ? "Experiência atualizada."
            : "Uma nova descoberta entrou no roteiro.",
        );
        ctx.close();
      }}
    >
      <label>
        Nome da experiência
        <input
          value={draft.title}
          onChange={(e) => patch("title", e.target.value)}
          placeholder="Um café, um passeio, uma nova vista..."
          minLength={3}
          maxLength={100}
          required
        />
      </label>
      <div className="form-grid">
        <label>
          Dia do roteiro
          <select value={day} onChange={(e) => setDay(e.target.value)}>
            {trip.days.map((d, i) => (
              <option key={d.id} value={d.id}>
                Dia {i + 1} · {dateLabel(shiftDate(trip.start, i))}
              </option>
            ))}
          </select>
        </label>
        <label>
          Categoria
          <select
            value={draft.category}
            onChange={(e) => patch("category", e.target.value as Category)}
          >
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Horário
          <input
            type="time"
            value={draft.time}
            onInput={(e) => patch("time", e.currentTarget.value)}
            required
          />
        </label>
        <label>
          Duração (minutos)
          <input
            type="number"
            value={draft.duration}
            onChange={(e) => patch("duration", Number(e.target.value))}
            min="15"
            max="720"
            step="15"
            required
          />
        </label>
        <label>
          Custo por pessoa (R$)
          <input
            type="number"
            value={draft.cost / 100}
            onChange={(e) =>
              patch("cost", Math.round(Number(e.target.value) * 100))
            }
            min="0"
            max="1000000"
            step="0.01"
            required
          />
        </label>
      </div>
      <label>
        Uma nota para lembrar
        <textarea
          value={draft.notes}
          onChange={(e) => patch("notes", e.target.value)}
          maxLength={2000}
          rows={3}
          placeholder="O que você quer guardar sobre esse momento?"
        />
      </label>
      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={draft.done}
          onChange={(e) => patch("done", e.target.checked)}
        />
        Já vivi essa experiência
      </label>
      <p className="form-note">
        O custo será multiplicado por {trip.travelers} viajantes no orçamento.
        Nenhuma reserva ou rota real é criada.
      </p>
      <div className="modal-actions">
        {original && (
          <button
            type="button"
            className="delete-link"
            onClick={() =>
              ctx.open({
                kind: "confirm",
                title: "Remover esta experiência?",
                text: `“${draft.title}” será removida deste roteiro local.`,
                action: () => {
                  ctx.updateTrip(trip.id, (t) => ({
                    ...t,
                    days: t.days.map((d) => ({
                      ...d,
                      items: d.items.filter((a) => a.id !== draft.id),
                    })),
                  }));
                  ctx.toast("Experiência removida do roteiro.");
                },
              })
            }
          >
            <Icon name="trash" size={15} />
            Remover
          </button>
        )}
        <button className="button outline" type="button" onClick={ctx.close}>
          Cancelar
        </button>
        <button
          className="button primary"
          type="submit"
          disabled={draft.title.trim().length < 3}
        >
          Salvar experiência
          <Icon name="check" size={16} />
        </button>
      </div>
    </form>
  );
}
function Picker({ trip, dayId }: { trip: Trip; dayId: string }) {
  const { open } = useNomade();
  const [query, setQuery] = useState("");
  const result = experiences.filter(
    (e) =>
      e.destination === trip.destination &&
      normalize(`${e.title} ${e.category}`).includes(normalize(query)),
  );
  return (
    <div className="picker-body">
      <p>
        Ideias demonstrativas para {destinationById(trip.destination).name}.
        Escolha uma e ajuste o horário ao seu ritmo.
      </p>
      <label className="search-field">
        <Icon name="search" size={17} />
        <span className="sr-only">Buscar experiência</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Um café, cultura, um passeio..."
          maxLength={100}
        />
      </label>
      <div className="picker-list">
        {result.map((e) => (
          <button
            className="picker-item"
            key={e.id}
            onClick={() =>
              open({
                kind: "activity",
                tripId: trip.id,
                dayId,
                experienceId: e.id,
              })
            }
          >
            <span className={`category-symbol cat-${e.category}`}>
              <Icon name={categoryIcon(e.category)} size={20} />
            </span>
            <span>
              <strong>{e.title}</strong>
              <small>
                {e.category} · {e.duration} min ·{" "}
                {e.cost ? `${money(e.cost)} / pessoa` : "Sem custo estimado"}
              </small>
            </span>
            <Icon name="plus" size={17} />
          </button>
        ))}
        {!result.length && (
          <p className="small-empty">
            Nenhuma ideia nesta busca. Você também pode criar uma experiência
            sua.
          </p>
        )}
      </div>
      <button
        className="button outline full"
        onClick={() => open({ kind: "activity", tripId: trip.id, dayId })}
      >
        <Icon name="plus" size={17} />
        Criar minha própria experiência
      </button>
    </div>
  );
}
function Schedule({ experienceId }: { experienceId: string }) {
  const ctx = useNomade();
  const e = experienceById(experienceId)!;
  const trips = ctx.state.trips.filter((t) => t.destination === e.destination);
  const [tripId, setTripId] = useState(trips[0]?.id || "");
  const trip = trips.find((t) => t.id === tripId);
  const [dayId, setDayId] = useState(trip?.days[0].id || "");
  return (
    <div className="editor-form">
      <p className="editor-intro">
        “{e.title}” pode entrar em uma viagem para{" "}
        {destinationById(e.destination).name}.
      </p>
      {trip ? (
        <>
          <label>
            Viagem
            <select
              value={tripId}
              onChange={(event) => {
                setTripId(event.target.value);
                setDayId(
                  trips.find((t) => t.id === event.target.value)!.days[0].id,
                );
              }}
            >
              {trips.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Dia
            <select
              value={dayId}
              onChange={(event) => setDayId(event.target.value)}
            >
              {trip.days.map((day, i) => (
                <option key={day.id} value={day.id}>
                  Dia {i + 1} · {dateLabel(shiftDate(trip.start, i))}
                </option>
              ))}
            </select>
          </label>
          <div className="modal-actions">
            <button className="button outline" onClick={ctx.close}>
              Cancelar
            </button>
            <button
              className="button primary"
              onClick={() =>
                ctx.open({ kind: "activity", tripId, dayId, experienceId })
              }
            >
              Ajustar experiência <Icon name="arrow" size={16} />
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="soft-message">
            Você ainda não tem uma viagem para esse destino. Comece por uma nova
            ideia.
          </p>
          <button
            className="button primary"
            onClick={() =>
              ctx.open({ kind: "trip", destination: e.destination })
            }
          >
            Planejar viagem para {destinationById(e.destination).name}
            <Icon name="plus" size={16} />
          </button>
        </>
      )}
    </div>
  );
}
function ExpenseForm({ trip, itemId }: { trip: Trip; itemId?: string }) {
  const ctx = useNomade();
  const original = trip.expenses.find((e) => e.id === itemId);
  const [title, setTitle] = useState(original?.title || "");
  const [category, setCategory] = useState(original?.category || "Hospedagem");
  const [cost, setCost] = useState((original?.cost || 0) / 100);
  return (
    <form
      className="editor-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (title.trim().length < 3) return;
        const expense = {
          id: original?.id || uid(),
          title: title.trim(),
          category,
          cost: Math.round(cost * 100),
        };
        ctx.updateTrip(trip.id, (t) => ({
          ...t,
          expenses: original
            ? t.expenses.map((e) => (e.id === original.id ? expense : e))
            : [...t.expenses, expense],
        }));
        ctx.toast("Estimativa atualizada no orçamento do grupo.");
        ctx.close();
      }}
    >
      <label>
        O que você quer estimar?
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          minLength={3}
          maxLength={100}
          required
          placeholder="Hospedagem, deslocamentos, uma boa ideia..."
        />
      </label>
      <div className="form-grid">
        <label>
          Categoria
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {["Hospedagem", "Transporte", "Alimentação", "Outros"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Valor total do grupo (R$)
          <input
            type="number"
            value={cost}
            onChange={(e) => setCost(Number(e.target.value))}
            min="0"
            max="1000000"
            step="0.01"
            required
          />
        </label>
      </div>
      <p className="form-note">
        O valor é do grupo inteiro e não é multiplicado pelo número de
        viajantes. Estimativa fictícia, sem cobrança.
      </p>
      <div className="modal-actions">
        {original && (
          <button
            type="button"
            className="delete-link"
            onClick={() =>
              ctx.open({
                kind: "confirm",
                title: "Remover esta estimativa?",
                text: `“${original.title}” deixará de fazer parte do orçamento.`,
                action: () => {
                  ctx.updateTrip(trip.id, (t) => ({
                    ...t,
                    expenses: t.expenses.filter((e) => e.id !== original.id),
                  }));
                  ctx.toast("Estimativa removida.");
                },
              })
            }
          >
            <Icon name="trash" size={15} />
            Remover
          </button>
        )}
        <button className="button outline" type="button" onClick={ctx.close}>
          Cancelar
        </button>
        <button
          className="button primary"
          type="submit"
          disabled={title.trim().length < 3}
        >
          Salvar estimativa <Icon name="check" size={16} />
        </button>
      </div>
    </form>
  );
}
function MapModal({ trip, dayId }: { trip: Trip; dayId: string }) {
  const [active, setActive] = useState("");
  const item = trip.days
    .find((d) => d.id === dayId)
    ?.items.find((a) => a.id === active);
  return (
    <div className="large-map-body">
      <MapView
        trip={trip}
        dayId={dayId}
        active={active}
        onSelect={setActive}
        large
      />
      {item ? (
        <p className="map-selected">
          <Icon name={categoryIcon(item.category)} size={18} />
          <strong>
            {item.time} · {item.title}
          </strong>
          {item.duration} min
        </p>
      ) : (
        <p className="form-note">
          Selecione um marcador para ver a experiência. O mapa é um esquema
          fictício, sem coordenadas ou distâncias reais.
        </p>
      )}
    </div>
  );
}
