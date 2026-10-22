import { useState } from "react";
import { useNomade } from "./context";
import {
  destinations,
  experiences,
  destinationById,
  categories,
  type Destination,
} from "./data";
import {
  dateLabel,
  shiftDate,
  tripTotals,
  money,
  normalize,
  moveActivity,
  uid,
  type Trip,
} from "./model";
import { conflicts } from "./model";
import { TripCard, ExperienceCard, Empty, MapView, base } from "./components";
import { Icon, categoryIcon } from "./Icon";
export function Home() {
  const { state, open } = useNomade();
  const nearest = [...state.trips].sort((a, b) =>
    a.start.localeCompare(b.start),
  )[0];
  const activities = state.trips.reduce((n, t) => n + tripTotals(t).count, 0);
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">UM POUCO DE VONTADE DE IR</p>
          <h1>
            Olá, Lia<span className="hello-sun">✳</span>
          </h1>
          <p>O próximo capítulo da sua história pode ser lá fora.</p>
        </div>
        <button
          className="button primary"
          onClick={() => open({ kind: "trip" })}
        >
          <Icon name="plus" size={17} />
          Planejar viagem
        </button>
      </div>
      <section className="home-hero">
        <div>
          <span className="hero-tag">
            <span />
            PLANOS QUE VIRAM MEMÓRIAS
          </span>
          <h2>
            Mais espaço
            <br />
            para <em>descobrir.</em>
          </h2>
          <p>
            Um roteiro bem pensado deixa tempo
            <br className="desktop-only" /> para o que você ainda não imaginou.
          </p>
          <a className="button dark" href="#/explorar">
            Encontre seu próximo destino <Icon name="arrow" size={17} />
          </a>
          <span className="hero-small">
            Seu ritmo. Seu caminho. Suas histórias.
          </span>
        </div>
        <img
          src={`${base}images/hero.svg`}
          width="850"
          height="600"
          alt="Ilustração de um bonde amarelo entre fachadas coloridas de Lisboa"
        />
        <span className="hero-label">
          <Icon name="pin" size={15} />
          Lisboa, Portugal <i />
          Uma cidade, muitas descobertas
        </span>
      </section>
      <section className="overview-stats" aria-label="Resumo das viagens">
        <div>
          <span className="stat-icon blue">
            <Icon name="bag" />
          </span>
          <p>
            <strong>{state.trips.length}</strong>
            <span>viagens nos seus planos</span>
          </p>
        </div>
        <div>
          <span className="stat-icon peach">
            <Icon name="pin" />
          </span>
          <p>
            <strong>{activities}</strong>
            <span>experiências no roteiro</span>
          </p>
        </div>
        <div>
          <span className="stat-icon green">
            <Icon name="heart" />
          </span>
          <p>
            <strong>{state.favorites.length}</strong>
            <span>ideias para guardar</span>
          </p>
        </div>
      </section>
      <div className="home-columns">
        <section>
          <div className="section-title">
            <div>
              <p className="eyebrow">O MUNDO CABE NOS SEUS PLANOS</p>
              <h2>Suas próximas histórias</h2>
            </div>
            <a className="text-link" href="#/viagens">
              Ver todas <Icon name="arrow" size={15} />
            </a>
          </div>
          {state.trips.length ? (
            <div className="home-trip-grid">
              {state.trips.slice(0, 2).map((t) => (
                <TripCard key={t.id} trip={t} />
              ))}
            </div>
          ) : (
            <Empty
              title="O primeiro capítulo é seu."
              text="Crie uma viagem e comece a imaginar o caminho."
            >
              <button
                className="button primary"
                onClick={() => open({ kind: "trip" })}
              >
                Planejar viagem
              </button>
            </Empty>
          )}
        </section>
        <aside className="next-trip">
          <span className="eyebrow">UM LEMBRETE GENTIL</span>
          <div className="little-route" aria-hidden="true">
            <Icon name="plane" size={29} />
            <span />
            <Icon name="pin" size={27} />
          </div>
          <h3>
            Vai com calma.
            <br />O caminho também
            <br />
            faz parte.
          </h3>
          <p>
            {nearest
              ? `Seu roteiro de ${destinationById(nearest.destination).name} está esperando por mais pequenas descobertas.`
              : "Sua próxima viagem pode começar com uma ideia pequena."}
          </p>
          {nearest ? (
            <a href={`#/viagem/${nearest.id}`}>
              Continuar meu roteiro <Icon name="arrow" size={16} />
            </a>
          ) : (
            <a href="#/explorar">
              Encontrar uma ideia <Icon name="arrow" size={16} />
            </a>
          )}
          <span className="tiny-note">
            Tudo demonstrativo. Só a vontade de ir é real.
          </span>
        </aside>
      </div>
      <section className="home-discover">
        <div className="section-title">
          <div>
            <p className="eyebrow">PARA QUANDO BATE A VONTADE DE IR</p>
            <h2>Um destino pode ser um começo</h2>
          </div>
          <a className="text-link" href="#/explorar">
            Explorar destinos <Icon name="arrow" size={15} />
          </a>
        </div>
        <div className="mini-destinations">
          {destinations.slice(3, 6).map((d) => (
            <button
              key={d.id}
              onClick={() => open({ kind: "destination", destination: d.id })}
            >
              <img
                src={`${base}images/${d.id}.svg`}
                width="800"
                height="500"
                alt=""
                loading="lazy"
              />
              <span>
                <strong>{d.name}</strong>
                <small>{d.country}</small>
              </span>
              <Icon name="arrow" size={18} />
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
export function Trips() {
  const { state, open } = useNomade();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("date");
  const trips = state.trips
    .filter((t) =>
      normalize(`${t.title} ${destinationById(t.destination).name}`).includes(
        normalize(query),
      ),
    )
    .sort((a, b) =>
      sort === "name"
        ? a.title.localeCompare(b.title, "pt-BR")
        : a.start.localeCompare(b.start),
    );
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">GUARDE MAIS HISTÓRIAS, NÃO MAIS ABAS</p>
          <h1>
            Minhas viagens<span className="title-dot">.</span>
          </h1>
          <p>Todos os seus planos, em um lugar só.</p>
        </div>
        <button
          className="button primary"
          onClick={() => open({ kind: "trip" })}
        >
          <Icon name="plus" size={17} />
          Planejar viagem
        </button>
      </div>
      <div className="list-toolbar">
        <label className="search-field">
          <Icon name="search" size={17} />
          <span className="sr-only">Buscar viagem</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar uma viagem ou destino"
            maxLength={100}
          />
        </label>
        <div>
          <span role="status">
            {trips.length} {trips.length === 1 ? "viagem" : "viagens"}
          </span>
          <label>
            <span className="sr-only">Ordenar viagens</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="date">Data de início</option>
              <option value="name">Nome: A–Z</option>
            </select>
          </label>
        </div>
      </div>
      {trips.length ? (
        <div className="trips-grid">
          {trips.map((t) => (
            <TripCard key={t.id} trip={t} />
          ))}
          <button
            className="new-trip-card"
            onClick={() => open({ kind: "trip" })}
          >
            <span>
              <Icon name="plus" size={27} />
            </span>
            <strong>O próximo destino?</strong>
            <p>Você decide. A gente organiza.</p>
          </button>
        </div>
      ) : (
        <Empty
          icon="bag"
          title="Ainda sem planos por aqui."
          text="Experimente outra busca ou comece uma nova viagem."
        >
          <button
            className="button primary"
            onClick={() => open({ kind: "trip" })}
          >
            Criar minha viagem
          </button>
        </Empty>
      )}
    </>
  );
}
export function Explore() {
  const { open } = useNomade();
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("Todos");
  const result = destinations.filter(
    (d) =>
      (region === "Todos" || d.region === region) &&
      normalize(`${d.name} ${d.country} ${d.vibe}`).includes(normalize(query)),
  );
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">ESCOLHA UMA DIREÇÃO. DEPOIS, UM NOVO OLHAR.</p>
          <h1>
            Por onde <em>começar?</em>
          </h1>
          <p>Pequenas inspirações para grandes memórias.</p>
        </div>
        <span className="demo-pill">
          <Icon name="compass" size={15} />
          Coleção demonstrativa
        </span>
      </div>
      <div className="explore-banner">
        <Icon name="sun" size={35} />
        <p>
          Não precisa conhecer o mundo inteiro.
          <br />
          <strong>Um novo lugar já muda o seu olhar.</strong>
        </p>
        <span aria-hidden="true">↗</span>
      </div>
      <div className="list-toolbar">
        <div
          className="filter-tabs"
          role="group"
          aria-label="Filtrar destinos por região"
        >
          {["Todos", "Brasil", "América do Sul", "Europa"].map((r) => (
            <button
              key={r}
              aria-pressed={r === region}
              onClick={() => setRegion(r)}
            >
              {r}
            </button>
          ))}
        </div>
        <label className="search-field compact">
          <Icon name="search" size={17} />
          <span className="sr-only">Buscar destino</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Qual destino te chama?"
            maxLength={100}
          />
        </label>
      </div>
      <p className="result-label" role="status">
        {result.length} destinos para imaginar
      </p>
      <div className="destination-grid">
        {result.map((d) => (
          <DestinationCard destination={d} key={d.id} />
        ))}
      </div>
      {!result.length && (
        <Empty
          icon="search"
          title="Esse destino ainda não está no mapa."
          text="A coleção tem seis destinos demonstrativos. Experimente outra busca."
        />
      )}
      <p className="section-note">
        Destinos reais, experiências fictícias. Sem dados de localização,
        reservas ou valores atualizados.
      </p>
    </>
  );
}
function DestinationCard({ destination: d }: { destination: Destination }) {
  const { open } = useNomade();
  return (
    <article className="destination-card">
      <button
        className="destination-image"
        onClick={() => open({ kind: "destination", destination: d.id })}
        aria-label={`Explorar ${d.name}`}
      >
        <img
          src={`${base}images/${d.id}.svg`}
          width="800"
          height="500"
          alt={`Ilustração de ${d.name}`}
          loading="lazy"
        />
        <span>{d.country}</span>
      </button>
      <div>
        <p className="eyebrow">{d.vibe}</p>
        <h2>
          {d.name}
          <button
            className="icon-button"
            onClick={() => open({ kind: "destination", destination: d.id })}
            aria-label={`Ver detalhes de ${d.name}`}
          >
            <Icon name="arrow" size={19} />
          </button>
        </h2>
        <p>{d.description}</p>
        <span className="destination-days">
          <Icon name="calendar" size={14} />
          {d.days} dias para começar <i />
          Roteiro de exemplo
        </span>
      </div>
    </article>
  );
}
export function Favorites() {
  const { state } = useNomade();
  const [category, setCategory] = useState("Todos");
  const all = experiences.filter((e) => state.favorites.includes(e.id));
  const result = all.filter(
    (e) => category === "Todos" || e.category === category,
  );
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">IDEIAS BOAS MERECEM UM LUGAR</p>
          <h1>
            Para ir <em>depois.</em>
          </h1>
          <p>Suas experiências favoritas, prontas para entrar num roteiro.</p>
        </div>
        <span className="count-pill">{all.length} ideias guardadas</span>
      </div>
      <div
        className="filter-tabs standalone"
        role="group"
        aria-label="Categorias de favoritos"
      >
        {["Todos", ...categories].map((c) => (
          <button
            key={c}
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>
      {result.length ? (
        <div className="favorites-grid">
          {result.map((e) => (
            <ExperienceCard key={e.id} experience={e} />
          ))}
        </div>
      ) : (
        <Empty
          icon="heart"
          title="Um espaço para novas ideias."
          text="Explore os destinos e toque no coração de uma experiência para guardá-la."
        >
          <a className="button primary" href="#/explorar">
            Explorar destinos <Icon name="arrow" size={17} />
          </a>
        </Empty>
      )}
      <div className="soft-note">
        <Icon name="info" size={18} />
        <p>
          Favoritos ficam neste navegador. Pessoas, valores e experiências são
          demonstrativos.
        </p>
      </div>
    </>
  );
}
export function TripPage({ id }: { id: string }) {
  const { state, open, updateTrip, toast, exportTrip } = useNomade();
  const trip = state.trips.find((t) => t.id === id);
  const [tab, setTab] = useState("roteiro");
  const [dayIndex, setDayIndex] = useState(0);
  const [active, setActive] = useState("");
  const [map, setMap] = useState(true);
  if (!trip)
    return (
      <Empty
        icon="bag"
        title="Essa viagem não está por aqui."
        text="Ela pode ter sido excluída deste navegador."
      >
        <a className="button primary" href="#/viagens">
          Voltar às viagens
        </a>
      </Empty>
    );
  const d = destinationById(trip.destination);
  const totals = tripTotals(trip);
  const day = trip.days[Math.min(dayIndex, trip.days.length - 1)];
  const overlaps = conflicts(day.items);
  function selectActivity(itemId: string) {
    setActive(itemId);
    document
      .getElementById(`activity-${itemId}`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  return (
    <>
      <a className="back-link" href="#/viagens">
        <Icon name="arrow" size={14} />
        Todas as viagens
      </a>
      <section className="trip-header">
        <div>
          <span className="trip-location">
            <Icon name="pin" size={14} />
            {d.name}, {d.country}
          </span>
          <h1>{trip.title}</h1>
          <div className="trip-meta">
            <span>
              <Icon name="calendar" size={15} />
              {dateLabel(trip.start)} –{" "}
              {dateLabel(shiftDate(trip.start, trip.days.length - 1), true)}
            </span>
            <span>
              <Icon name="users" size={15} />
              {trip.travelers} {trip.travelers === 1 ? "viajante" : "viajantes"}
            </span>
            <span>
              <Icon name="sun" size={15} />
              {trip.days.length} dias para descobrir
            </span>
          </div>
        </div>
        <div className="trip-header-actions">
          <button
            className="button outline"
            onClick={() => open({ kind: "trip", tripId: id })}
          >
            <Icon name="edit" size={15} />
            Editar viagem
          </button>
          <button className="button primary" onClick={() => exportTrip(trip)}>
            <Icon name="download" size={15} />
            Exportar roteiro
          </button>
        </div>
      </section>
      <div className="trip-tabs" role="group" aria-label="Seções da viagem">
        {[
          ["roteiro", "Roteiro", "map"],
          ["orcamento", "Orçamento", "wallet"],
          ["bagagem", "Bagagem", "bag"],
        ].map(([key, label, icon]) => (
          <button
            key={key}
            aria-pressed={tab === key}
            onClick={() => setTab(key)}
          >
            <Icon name={icon} size={17} />
            {label}
            {key === "bagagem" && (
              <span>
                {totals.packing}/{trip.packing.length}
              </span>
            )}
          </button>
        ))}
        <span className="local-label">
          <i />
          Salvo neste dispositivo
        </span>
      </div>
      {tab === "roteiro" && (
        <>
          <div className="day-toolbar">
            <div className="day-tabs" role="group" aria-label="Dias do roteiro">
              {trip.days.map((day, i) => (
                <button
                  key={day.id}
                  aria-pressed={i === Math.min(dayIndex, trip.days.length - 1)}
                  onClick={() => {
                    setDayIndex(i);
                    setActive("");
                  }}
                >
                  <strong>Dia {i + 1}</strong>
                  <span>{dateLabel(shiftDate(trip.start, i))}</span>
                </button>
              ))}
              <button
                className="add-day"
                aria-label="Adicionar dia ao roteiro"
                disabled={trip.days.length >= 7}
                onClick={() => {
                  updateTrip(id, (t) => ({
                    ...t,
                    days: [...t.days, { id: uid(), items: [] }],
                  }));
                  setDayIndex(trip.days.length);
                  toast("Mais um dia para descobrir.");
                }}
              >
                <Icon name="plus" size={17} />
              </button>
            </div>
            <button
              className="map-toggle"
              aria-pressed={map}
              onClick={() => setMap(!map)}
            >
              <Icon name="map" size={16} />
              {map ? "Ocultar mapa" : "Mostrar mapa"}
            </button>
          </div>
          <div className={`itinerary-layout ${!map ? "no-map" : ""}`}>
            <section className="day-plan">
              <div className="day-title">
                <div>
                  <p className="eyebrow">UM DIA DO SEU JEITO</p>
                  <h2>
                    {new Date(
                      `${shiftDate(trip.start, dayIndex)}T12:00:00`,
                    ).toLocaleDateString("pt-BR", { weekday: "long" })}
                    <span>
                      {day.items.length} experiências ·{" "}
                      {money(day.items.reduce((n, a) => n + a.cost, 0))} /
                      pessoa
                    </span>
                  </h2>
                </div>
                <button
                  className="icon-button"
                  onClick={() =>
                    open({ kind: "picker", tripId: id, dayId: day.id })
                  }
                  aria-label="Adicionar experiência neste dia"
                >
                  <Icon name="plus" size={21} />
                </button>
              </div>
              {day.items.length ? (
                <ol className="activity-list">
                  {day.items.map((a, i) => (
                    <li
                      id={`activity-${a.id}`}
                      key={a.id}
                      className={`${active === a.id ? "highlighted" : ""} ${a.done ? "completed" : ""}`}
                    >
                      <div className="time-column">
                        <strong>{a.time}</strong>
                        <span>{a.duration} min</span>
                      </div>
                      <div className="activity-card">
                        <div className="activity-top">
                          <span
                            className={`activity-category cat-${a.category}`}
                          >
                            <Icon name={categoryIcon(a.category)} size={13} />
                            {a.category}
                          </span>
                          <button
                            className="icon-button"
                            aria-label={`Editar ${a.title}`}
                            onClick={() =>
                              open({
                                kind: "activity",
                                tripId: id,
                                dayId: day.id,
                                itemId: a.id,
                              })
                            }
                          >
                            <Icon name="edit" size={15} />
                          </button>
                        </div>
                        <button
                          className="activity-name"
                          onClick={() =>
                            open({
                              kind: "activity",
                              tripId: id,
                              dayId: day.id,
                              itemId: a.id,
                            })
                          }
                        >
                          {a.title}
                        </button>
                        {a.notes && (
                          <p className="activity-notes">
                            <Icon name="note" size={13} />
                            {a.notes}
                          </p>
                        )}
                        <div className="activity-bottom">
                          <span>
                            {a.cost
                              ? `${money(a.cost)} / pessoa`
                              : "Sem custo estimado"}
                          </span>
                          <div>
                            <button
                              className="icon-button"
                              aria-label={`Mover ${a.title} para cima`}
                              disabled={i === 0}
                              onClick={() =>
                                updateTrip(id, (t) =>
                                  moveActivity(t, day.id, a.id, -1),
                                )
                              }
                            >
                              <Icon name="up" size={14} />
                            </button>
                            <button
                              className="icon-button"
                              aria-label={`Mover ${a.title} para baixo`}
                              disabled={i === day.items.length - 1}
                              onClick={() =>
                                updateTrip(id, (t) =>
                                  moveActivity(t, day.id, a.id, 1),
                                )
                              }
                            >
                              <Icon name="down" size={14} />
                            </button>
                            <button
                              className={`icon-button check-activity ${a.done ? "checked" : ""}`}
                              aria-label={`Marcar ${a.title} como ${a.done ? "pendente" : "concluída"}`}
                              aria-pressed={a.done}
                              onClick={() =>
                                updateTrip(id, (t) => ({
                                  ...t,
                                  days: t.days.map((d) =>
                                    d.id === day.id
                                      ? {
                                          ...d,
                                          items: d.items.map((item) =>
                                            item.id === a.id
                                              ? { ...item, done: !item.done }
                                              : item,
                                          ),
                                        }
                                      : d,
                                  ),
                                }))
                              }
                            >
                              <Icon name="check" size={14} />
                            </button>
                          </div>
                        </div>
                        {overlaps.has(a.id) && (
                          <p className="overlap-warning">
                            <Icon name="info" size={13} />
                            Este horário se sobrepõe a outra experiência.
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <Empty
                  icon="sun"
                  title="Um dia em branco. Muitas possibilidades."
                  text="Explore as sugestões ou adicione uma ideia sua."
                />
              )}
              <button
                className="add-experience"
                onClick={() =>
                  open({ kind: "picker", tripId: id, dayId: day.id })
                }
              >
                <Icon name="plus" size={19} />
                Adicionar uma experiência
                <span>Um café, um passeio, uma boa ideia...</span>
              </button>
              <p className="reorder-help">
                Use as setas para reorganizar. Os horários são ajustados no
                editor.
              </p>
            </section>
            {map && (
              <aside className="itinerary-map">
                <MapView
                  trip={trip}
                  dayId={day.id}
                  active={active}
                  onSelect={selectActivity}
                />
                <div className="map-moment">
                  <span>✳</span>
                  <p>
                    <strong>Deixe um espaço para o inesperado.</strong>Os
                    melhores momentos nem sempre cabem no roteiro.
                  </p>
                </div>
              </aside>
            )}
          </div>
        </>
      )}
      {tab === "orcamento" && <Budget trip={trip} />}{" "}
      {tab === "bagagem" && <Packing trip={trip} />}
    </>
  );
}
function Budget({ trip }: { trip: Trip }) {
  const { open } = useNomade();
  const totals = tripTotals(trip);
  const percent = trip.budget
    ? Math.min(100, Math.round((totals.total / trip.budget) * 100))
    : 0;
  return (
    <>
      <div className="budget-heading">
        <div>
          <p className="eyebrow">CLAREZA PARA VIAJAR MAIS LEVE</p>
          <h2>Seus planos em números</h2>
          <p>Estimativas fictícias em reais para o grupo inteiro.</p>
        </div>
        <button
          className="button primary"
          onClick={() => open({ kind: "expense", tripId: trip.id })}
        >
          <Icon name="plus" size={17} />
          Adicionar estimativa
        </button>
      </div>
      <div className="budget-stats">
        <article>
          <span>Orçamento definido</span>
          <strong>{money(trip.budget)}</strong>
          <button onClick={() => open({ kind: "trip", tripId: trip.id })}>
            Ajustar orçamento <Icon name="edit" size={13} />
          </button>
        </article>
        <article>
          <span>Total estimado do grupo</span>
          <strong>{money(totals.total)}</strong>
          <p>{money(totals.perPerson)} por pessoa, aproximadamente</p>
        </article>
        <article className={totals.remaining < 0 ? "over-budget" : ""}>
          <span>
            {totals.remaining < 0
              ? "Acima do orçamento"
              : "Espaço para novas descobertas"}
          </span>
          <strong>{money(Math.abs(totals.remaining))}</strong>
          <p>
            {totals.remaining < 0
              ? "Que tal rever alguns planos?"
              : "Um pouco de margem faz bem."}
          </p>
        </article>
      </div>
      <div className="budget-columns">
        <section className="panel budget-panel">
          <div className="section-title">
            <h3>Para onde vai a estimativa</h3>
            <span>{percent}% do orçamento</span>
          </div>
          <progress
            value={percent}
            max="100"
            aria-label="Percentual do orçamento previsto"
          />
          {totals.byCategory.map((row, i) => (
            <div className="budget-category" key={row.category}>
              <span>
                <i
                  style={{
                    background: [
                      "#7586bc",
                      "#d9a86c",
                      "#82a993",
                      "#b99ab5",
                      "#92a7bd",
                    ][i % 5],
                  }}
                />
                {row.category}
              </span>
              <strong>{money(row.cost)}</strong>
              <div
                style={{
                  width: `${totals.total ? (row.cost / totals.total) * 100 : 0}%`,
                  background: [
                    "#7586bc",
                    "#d9a86c",
                    "#82a993",
                    "#b99ab5",
                    "#92a7bd",
                  ][i % 5],
                }}
              />
            </div>
          ))}
          {!totals.total && (
            <p className="muted">
              Sem custos previstos. Adicione experiências ou uma estimativa.
            </p>
          )}
          <p className="calculation-note">
            Custos das experiências × {trip.travelers} viajantes + estimativas
            extras do grupo. Valores ilustrativos, sem conversão cambial ou
            cotações reais.
          </p>
        </section>
        <section className="panel expenses-panel">
          <div className="section-title">
            <h3>Além das experiências</h3>
            <Icon name="wallet" size={20} />
          </div>
          {trip.expenses.map((e) => (
            <button
              className="expense-row"
              key={e.id}
              onClick={() =>
                open({ kind: "expense", tripId: trip.id, itemId: e.id })
              }
            >
              <span className="expense-icon">
                <Icon name="wallet" size={18} />
              </span>
              <span>
                <strong>{e.title}</strong>
                <small>{e.category} · valor do grupo</small>
              </span>
              <b>{money(e.cost)}</b>
              <Icon name="edit" size={14} />
            </button>
          ))}
          {!trip.expenses.length && (
            <p className="small-empty">
              Hospedagem, transporte ou outra estimativa do grupo podem entrar
              aqui.
            </p>
          )}
          <button
            className="text-link"
            onClick={() => open({ kind: "expense", tripId: trip.id })}
          >
            Adicionar estimativa <Icon name="plus" size={15} />
          </button>
        </section>
      </div>
    </>
  );
}
function Packing({ trip }: { trip: Trip }) {
  const { updateTrip, open, toast } = useNomade();
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("Todos");
  const total = trip.packing.length,
    done = trip.packing.filter((p) => p.done).length;
  const result = trip.packing.filter(
    (p) => filter === "Todos" || (filter === "Pendentes" ? !p.done : p.done),
  );
  return (
    <>
      <div className="budget-heading">
        <div>
          <p className="eyebrow">LEVE O ESSENCIAL. TRAGA MEMÓRIAS.</p>
          <h2>Já está na mala?</h2>
          <p>Uma lista pessoal para não esquecer dos pequenos detalhes.</p>
        </div>
        <span className="packing-count">
          <Icon name="bag" size={24} />
          <strong>
            {done}
            <span>/{total}</span>
          </strong>
          itens separados
        </span>
      </div>
      <div className="packing-layout">
        <section className="panel packing-panel">
          <div className="packing-top">
            <div
              className="filter-tabs"
              role="group"
              aria-label="Filtrar bagagem"
            >
              {["Todos", "Pendentes", "Separados"].map((f) => (
                <button
                  key={f}
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>
            <span role="status">{result.length} itens</span>
          </div>
          {result.map((item) => (
            <div className="packing-item" key={item.id}>
              <label>
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() =>
                    updateTrip(trip.id, (t) => ({
                      ...t,
                      packing: t.packing.map((p) =>
                        p.id === item.id ? { ...p, done: !p.done } : p,
                      ),
                    }))
                  }
                />
                <span className={item.done ? "struck" : ""}>
                  {item.text}
                  <small>{item.category}</small>
                </span>
              </label>
              <button
                className="icon-button"
                aria-label={`Remover ${item.text} da bagagem`}
                onClick={() =>
                  open({
                    kind: "confirm",
                    title: "Remover este item?",
                    text: `“${item.text}” será removido apenas da bagagem desta viagem.`,
                    action: () => {
                      updateTrip(trip.id, (t) => ({
                        ...t,
                        packing: t.packing.filter((p) => p.id !== item.id),
                      }));
                      toast("Item removido da bagagem.");
                    },
                  })
                }
              >
                <Icon name="close" size={15} />
              </button>
            </div>
          ))}
          {!result.length && (
            <p className="small-empty">
              Nenhum item nesta seleção. Um pouco mais de espaço na mala.
            </p>
          )}
          <form
            className="packing-add"
            onSubmit={(e) => {
              e.preventDefault();
              if (!text.trim()) return;
              updateTrip(trip.id, (t) => ({
                ...t,
                packing: [
                  ...t.packing,
                  {
                    id: uid(),
                    text: text.trim(),
                    done: false,
                    category: "Meus itens",
                  },
                ],
              }));
              setText("");
              toast("Um novo item na sua lista.");
            }}
          >
            <label className="sr-only" htmlFor="packing-text">
              Novo item da bagagem
            </label>
            <input
              id="packing-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={120}
              placeholder="Algo que não pode faltar..."
              required
            />
            <button
              type="submit"
              disabled={!text.trim()}
              aria-label="Adicionar item à bagagem"
            >
              <Icon name="plus" size={21} />
            </button>
          </form>
        </section>
        <aside className="packing-note">
          <span>✳</span>
          <h3>
            A melhor bagagem
            <br />é a que deixa
            <br />
            espaço para voltar.
          </h3>
          <p>
            Esta é uma lista demonstrativa. Ajuste os itens ao seu estilo e aos
            planos que você imaginou.
          </p>
          <progress
            max={Math.max(total, 1)}
            value={done}
            aria-label="Progresso da bagagem"
          />
          <small>
            {total ? Math.round((done / total) * 100) : 0}% da lista separado
          </small>
        </aside>
      </div>
    </>
  );
}
