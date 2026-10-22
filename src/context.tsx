import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { sanitize, seed, type State, type Trip, itineraryText } from "./model";
export interface ModalState {
  kind: string;
  tripId?: string;
  dayId?: string;
  itemId?: string;
  destination?: string;
  experienceId?: string;
  title?: string;
  text?: string;
  action?: () => void;
}
interface AppContextType {
  state: State;
  update: (fn: (state: State) => State) => void;
  updateTrip: (id: string, fn: (trip: Trip) => Trip) => void;
  modal: ModalState | null;
  open: (modal: ModalState) => void;
  close: () => void;
  toast: (text: string) => void;
  warning: string;
  toggleFavorite: (id: string) => void;
  exportTrip: (trip: Trip) => void;
  reset: () => void;
}
const Context = createContext<AppContextType | null>(null);
function load() {
  try {
    const raw = localStorage.getItem("nomade-workspace");
    if (raw) {
      const data = sanitize(JSON.parse(raw));
      if (data) return { data, warning: "" };
      return {
        data: seed(),
        warning:
          "Os dados locais eram incompatíveis. Um novo exemplo foi carregado.",
      };
    }
  } catch {
    return {
      data: seed(),
      warning:
        "Não foi possível recuperar os dados locais. O exemplo foi carregado nesta sessão.",
    };
  }
  return { data: seed(), warning: "" };
}
export function Provider({ children }: { children: ReactNode }) {
  const [initial] = useState(load);
  const [state, setState] = useState(initial.data);
  const [warning, setWarning] = useState(initial.warning);
  const [modal, setModal] = useState<ModalState | null>(null);
  const [notice, setNotice] = useState("");
  const trigger = useRef<HTMLElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    try {
      localStorage.setItem("nomade-workspace", JSON.stringify(state));
    } catch {
      setWarning(
        "Não foi possível salvar neste navegador. As alterações ficam apenas nesta sessão.",
      );
    }
  }, [state]);
  useEffect(() => () => clearTimeout(timer.current), []);
  function toast(text: string) {
    clearTimeout(timer.current);
    setNotice(text);
    timer.current = setTimeout(() => setNotice(""), 3500);
  }
  function open(next: ModalState) {
    if (!modal) trigger.current = document.activeElement as HTMLElement;
    setModal(next);
  }
  function close() {
    setModal(null);
    queueMicrotask(() => {
      if (trigger.current?.isConnected) trigger.current.focus();
      else document.querySelector<HTMLElement>("main")?.focus();
    });
  }
  function exportTrip(trip: Trip) {
    const url = URL.createObjectURL(
      new Blob([itineraryText(trip)], { type: "text/plain;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "nomade-roteiro-demonstrativo.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("Roteiro demonstrativo preparado para download.");
  }
  return (
    <Context.Provider
      value={{
        state,
        update: setState,
        updateTrip: (id, fn) =>
          setState((s) => ({
            ...s,
            trips: s.trips.map((t) => (t.id === id ? fn(t) : t)),
          })),
        modal,
        open,
        close,
        toast,
        warning,
        toggleFavorite: (id) => {
          const exists = state.favorites.includes(id);
          setState((s) => ({
            ...s,
            favorites: exists
              ? s.favorites.filter((f) => f !== id)
              : [...s.favorites, id],
          }));
          toast(
            exists
              ? "Ideia removida dos favoritos."
              : "Uma nova ideia guardada nos favoritos.",
          );
        },
        exportTrip,
        reset: () => {
          setState(seed());
          location.hash = "/";
          close();
          toast("Viagens e favoritos restaurados para o exemplo inicial.");
        },
      }}
    >
      {children}
      <div className={`toast ${notice ? "show" : ""}`} role="status">
        {notice}
      </div>
    </Context.Provider>
  );
}
export function useNomade() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error("Workspace indisponível");
  return ctx;
}
