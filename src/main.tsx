import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/dm-sans";
import "./style.css";
import { Provider, useNomade } from "./context";
import { Icon } from "./Icon";
import { ModalHost } from "./modals";
const Home = lazy(() => import("./pages").then((m) => ({ default: m.Home })));
const Trips = lazy(() => import("./pages").then((m) => ({ default: m.Trips })));
const Explore = lazy(() =>
  import("./pages").then((m) => ({ default: m.Explore })),
);
const Favorites = lazy(() =>
  import("./pages").then((m) => ({ default: m.Favorites })),
);
const TripPage = lazy(() =>
  import("./pages").then((m) => ({ default: m.TripPage })),
);
const links = [
  { path: "/", label: "Visão geral", icon: "grid" },
  { path: "/viagens", label: "Minhas viagens", icon: "bag" },
  { path: "/explorar", label: "Explorar destinos", icon: "compass" },
  { path: "/favoritos", label: "Favoritos", icon: "heart" },
];
function App() {
  const { state, open, warning } = useNomade();
  const [route, setRoute] = useState(location.hash.slice(1) || "/");
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    const handler = () => setRoute(location.hash.slice(1) || "/");
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);
  const tripId = route.startsWith("/viagem/") ? route.slice(8) : "";
  const label = tripId
    ? "Meu roteiro"
    : links.find((l) => l.path === route)?.label || "Nômade";
  useEffect(() => {
    document.title = `${label} — Nômade`;
    main.current?.focus();
    window.scrollTo(0, 0);
  }, [route, label]);
  return (
    <>
      <a
        className="skip-link"
        href="#conteudo"
        onClick={(e) => {
          e.preventDefault();
          main.current?.focus();
        }}
      >
        Pular para o conteúdo
      </a>
      <div className="app-shell">
        <aside className="sidebar">
          <a className="brand" href="#/" aria-label="Nômade, início">
            <span className="brand-icon">
              <Icon name="compass" size={28} />
            </span>
            nômade<span className="brand-arrow">↗</span>
          </a>
          <p className="sidebar-intro">
            PLANOS LEVES.
            <br />
            MEMÓRIAS GRANDES.
          </p>
          <span className="nav-label">SEU PRÓXIMO CAPÍTULO</span>
          <nav aria-label="Principal">
            {links.map((link) => (
              <a
                key={link.path}
                href={`#${link.path}`}
                className={
                  route === link.path || (tripId && link.path === "/viagens")
                    ? "active"
                    : ""
                }
                aria-current={route === link.path ? "page" : undefined}
              >
                <Icon name={link.icon} size={19} />
                {link.label}
                {link.path === "/viagens" && (
                  <small>{state.trips.length}</small>
                )}
                {link.path === "/favoritos" && state.favorites.length > 0 && (
                  <small>{state.favorites.length}</small>
                )}
              </a>
            ))}
          </nav>
          <button
            className="sidebar-create"
            onClick={() => open({ kind: "trip" })}
          >
            <Icon name="plus" size={18} />
            Planejar uma viagem
          </button>
          <div className="sidebar-postcard">
            <span>✳</span>
            <p>
              A melhor parte
              <br />
              ainda está
              <br />
              <em>por vir.</em>
            </p>
            <i />
            <small>
              Deixe a curiosidade
              <br />
              escolher uma direção.
            </small>
          </div>
          <button
            className="about-link"
            onClick={() => open({ kind: "about" })}
          >
            <Icon name="info" size={17} />
            Sobre esta experiência
          </button>
          <div className="profile">
            <span className="avatar">LC</span>
            <div>
              <strong>Lia Costa</strong>
              <small>Perfil de demonstração</small>
            </div>
            <span className="local-dot" />
          </div>
        </aside>
        <div className="main-shell">
          <header className="topbar">
            <button
              className="icon-button mobile-menu"
              onClick={() => open({ kind: "menu" })}
              aria-label="Abrir navegação"
            >
              <Icon name="menu" />
            </button>
            <div className="breadcrumbs">
              <span>Meu espaço</span>
              <span>›</span>
              <strong>{label}</strong>
            </div>
            <span className="topbar-phrase">
              Onde a vontade de ir encontra um plano.
            </span>
            <button
              className="local-demo"
              onClick={() => open({ kind: "about" })}
            >
              <i />
              Demo local
            </button>
            <span className="avatar small">LC</span>
          </header>
          <main ref={main} id="conteudo" tabIndex={-1}>
            {warning && (
              <div className="storage-warning" role="status">
                <Icon name="info" size={18} />
                {warning}
              </div>
            )}
            <Suspense
              fallback={
                <div className="loading" role="status">
                  <span className="loading-icon">
                    <Icon name="compass" size={35} />
                  </span>
                  Preparando um novo olhar...
                </div>
              }
            >
              {tripId ? (
                <TripPage key={tripId} id={tripId} />
              ) : route === "/viagens" ? (
                <Trips />
              ) : route === "/explorar" ? (
                <Explore />
              ) : route === "/favoritos" ? (
                <Favorites />
              ) : route === "/" ? (
                <Home />
              ) : (
                <div className="empty">
                  <h1>Esse caminho ainda não está nos planos.</h1>
                  <a className="button primary" href="#/">
                    Voltar ao início
                  </a>
                </div>
              )}
            </Suspense>
            <footer className="app-footer">
              <span>
                nômade<span>↗</span>
              </span>
              <p>O próximo capítulo é lá fora.</p>
              <button onClick={() => open({ kind: "about" })}>
                Dados fictícios · planos salvos neste navegador
                <Icon name="info" size={13} />
              </button>
            </footer>
          </main>
        </div>
      </div>
      <ModalHost />
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Provider>
      <App />
    </Provider>
  </React.StrictMode>,
);
