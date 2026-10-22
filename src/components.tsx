import { Icon, categoryIcon } from "./Icon";
import { type Trip, dateLabel, shiftDate, tripTotals, money } from "./model";
import { destinationById, type Experience } from "./data";
import { useNomade } from "./context";
export const base = import.meta.env.BASE_URL;
export function TripCard({ trip }: { trip: Trip }) {
  const { open } = useNomade();
  const d = destinationById(trip.destination);
  const n = tripTotals(trip);
  return (
    <article className="trip-card">
      <a className="trip-card-image" href={`#/viagem/${trip.id}`}>
        <img
          src={`${base}images/${d.id}.svg`}
          width="800"
          height="500"
          alt={`Ilustração de ${d.name}`}
          loading="lazy"
        />
        <span className="trip-badge">{d.country}</span>
      </a>
      <div className="trip-card-copy">
        <div className="trip-card-heading">
          <a href={`#/viagem/${trip.id}`}>
            <h3>{trip.title}</h3>
          </a>
          <button
            className="icon-button"
            onClick={() => open({ kind: "trip", tripId: trip.id })}
            aria-label={`Editar ${trip.title}`}
          >
            <Icon name="edit" size={16} />
          </button>
        </div>
        <p>
          <Icon name="pin" size={13} />
          {d.name}, {d.country}
        </p>
        <div className="trip-card-meta">
          <span>
            <Icon name="calendar" size={14} />
            {dateLabel(trip.start)} –{" "}
            {dateLabel(shiftDate(trip.start, trip.days.length - 1))}
          </span>
          <span>
            <Icon name="users" size={14} />
            {trip.travelers}
          </span>
        </div>
        <div className="trip-card-bottom">
          <span>
            {trip.days.length} dias <i /> {n.count} experiências
          </span>
          <a
            href={`#/viagem/${trip.id}`}
            aria-label={`Abrir roteiro ${trip.title}`}
          >
            <Icon name="arrow" size={19} />
          </a>
        </div>
      </div>
    </article>
  );
}
export function ExperienceCard({
  experience: e,
  compact = false,
}: {
  experience: Experience;
  compact?: boolean;
}) {
  const { state, open, toggleFavorite } = useNomade();
  const favorite = state.favorites.includes(e.id);
  return (
    <article className={`experience-card ${compact ? "compact" : ""}`}>
      <span className={`category-symbol cat-${e.category}`}>
        <Icon name={categoryIcon(e.category)} size={22} />
      </span>
      <div>
        <span className="experience-kicker">
          {destinationById(e.destination).name} · {e.category}
        </span>
        <h3>
          <button
            onClick={() => open({ kind: "experience", experienceId: e.id })}
          >
            {e.title}
          </button>
        </h3>
        <p>
          <Icon name="clock" size={13} />
          {e.duration} min <i />{" "}
          {e.cost ? `${money(e.cost)} / pessoa` : "Sem custo estimado"}
        </p>
      </div>
      <button
        className={`icon-button favorite ${favorite ? "selected" : ""}`}
        aria-label={`${favorite ? "Remover" : "Salvar"} ${e.title} ${favorite ? "dos" : "nos"} favoritos`}
        aria-pressed={favorite}
        onClick={() => toggleFavorite(e.id)}
      >
        <Icon name="heart" size={18} />
      </button>
    </article>
  );
}
export function Empty({
  icon = "compass",
  title,
  text,
  children,
}: {
  icon?: string;
  title: string;
  text: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="empty">
      <span>
        <Icon name={icon} size={32} />
      </span>
      <h2>{title}</h2>
      <p>{text}</p>
      {children}
    </div>
  );
}
export function MapView({
  trip,
  dayId,
  active,
  onSelect,
  large = false,
}: {
  trip: Trip;
  dayId: string;
  active: string;
  onSelect: (id: string) => void;
  large?: boolean;
}) {
  const { open } = useNomade();
  const d = destinationById(trip.destination);
  const day = trip.days.find((day) => day.id === dayId)!;
  return (
    <div className={`map-panel ${large ? "large" : ""}`}>
      <div className="map-heading">
        <div>
          <Icon name="map" size={17} />
          <strong>Pequenas descobertas em {d.name}</strong>
        </div>
        {!large && (
          <button
            className="icon-button"
            aria-label="Ampliar mapa ilustrado"
            onClick={() => open({ kind: "map", tripId: trip.id, dayId })}
          >
            <Icon name="expand" size={16} />
          </button>
        )}
      </div>
      <div
        className="map-canvas"
        role="group"
        aria-label="Mapa esquemático. Não representa localizações reais."
      >
        <svg
          className="map-drawing"
          viewBox="0 0 600 500"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <rect width="600" height="500" fill="#eef0e8" />
          <path d="M-20 440q200-150 270-30t370-80v210H-20Z" fill="#c3d9e6" />
          <path
            d="M90 0v350M250 0v360M450 0v330M0 110h600M0 250h600M0 340l600-40"
            stroke="#fff"
            strokeWidth="23"
          />
          <path
            d="m30 0 400 430M400 0 100 500M600 120 70 480"
            stroke="#fff"
            strokeWidth="11"
          />
          <path
            d="M90 0v350M250 0v360M450 0v330M0 110h600M0 250h600M0 340l600-40"
            stroke="#dde2d6"
            strokeWidth="1"
          />
          <rect x="290" y="25" width="105" height="62" rx="16" fill="#d9e3c9" />
          <rect x="118" y="145" width="96" height="75" rx="18" fill="#dce6d0" />
          <rect x="480" y="145" width="75" height="80" rx="12" fill="#dce6d0" />
          <path d="m330 340 80-25 30 45-90 10Z" fill="#e2ddcf" />
          <path
            d="M160 0v90m160 50v85M20 150h45m295-30v100m160 40v35M15 390h120M495 20v65"
            stroke="#e2e5db"
            strokeWidth="10"
          />
          <g fill="#899781" fontFamily="Arial" fontSize="11">
            <text x="305" y="60">
              Jardim das ideias
            </text>
            <text x="130" y="180">
              Praça da pausa
            </text>
            <text x="470" y="420" fill="#7497ab">
              Águas do caminho
            </text>
            <text x="280" y="298">
              Centro imaginário
            </text>
          </g>
          {day.items.length > 1 && (
            <polyline
              points={day.items
                .map((a, i) => {
                  const e = experiencesForMap(a.experienceId, i);
                  return `${e.x * 6},${e.y * 5}`;
                })
                .join(" ")}
              fill="none"
              stroke="#788aa7"
              strokeWidth="3"
              strokeDasharray="6 7"
            />
          )}
        </svg>
        {day.items.map((a, i) => {
          const e = experiencesForMap(a.experienceId, i);
          return (
            <button
              key={a.id}
              className={`map-pin ${active === a.id ? "active" : ""}`}
              style={{ left: `${e.x}%`, top: `${e.y}%` }}
              aria-label={`Selecionar ${a.title} no mapa ilustrado`}
              aria-pressed={active === a.id}
              onClick={() => onSelect(a.id)}
            >
              {i + 1}
            </button>
          );
        })}
        <span className="map-north">
          N <Icon name="compass" size={21} />
        </span>
        <span className="map-demo">Mapa ilustrativo · sem navegação real</span>
      </div>
      <div className="map-caption">
        <span>
          <i />
          {day.items.length} paradas no seu dia
        </span>
        <span>Locais e distâncias fictícios</span>
      </div>
    </div>
  );
}
import { experienceById } from "./data";
function experiencesForMap(id: string, index: number) {
  return (
    experienceById(id) || {
      x: 25 + (index % 3) * 23,
      y: 26 + Math.floor((index % 12) / 3) * 17,
    }
  );
}
