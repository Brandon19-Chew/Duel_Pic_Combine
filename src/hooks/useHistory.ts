import { useCallback, useReducer, useEffect } from "react";

const MAX_HISTORY = 50;

interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
}

type HistoryAction<T> =
  | { type: "SET"; state: T }
  | { type: "UNDO" }
  | { type: "REDO" }
  | { type: "RESET"; state: T };

function createReducer<T>() {
  return function reducer(
    state: HistoryState<T>,
    action: HistoryAction<T>
  ): HistoryState<T> {
    switch (action.type) {
      case "SET": {
        const newPast = [...state.past, state.present];
        if (newPast.length > MAX_HISTORY) newPast.shift();
        return { past: newPast, present: action.state, future: [] };
      }
      case "UNDO": {
        if (state.past.length === 0) return state;
        const newPast = [...state.past];
        const previous = newPast.pop()!;
        return {
          past: newPast,
          present: previous,
          future: [state.present, ...state.future],
        };
      }
      case "REDO": {
        if (state.future.length === 0) return state;
        const newFuture = [...state.future];
        const next = newFuture.shift()!;
        return {
          past: [...state.past, state.present],
          present: next,
          future: newFuture,
        };
      }
      case "RESET": {
        return { past: [], present: action.state, future: [] };
      }
      default:
        return state;
    }
  };
}

export interface HistoryControls<T> {
  state: T;
  set: (newState: T) => void;
  undo: () => void;
  redo: () => void;
  reset: (newState: T) => void;
  canUndo: boolean;
  canRedo: boolean;
  undoCount: number;
  redoCount: number;
}

export function useHistory<T>(initialState: T): HistoryControls<T> {
  const reducer = useCallback(createReducer<T>(), []);
  const [historyState, dispatch] = useReducer(reducer, {
    past: [],
    present: initialState,
    future: [],
  });

  const set = useCallback(
    (newState: T) => dispatch({ type: "SET", state: newState }),
    []
  );

  const undo = useCallback(() => dispatch({ type: "UNDO" }), []);
  const redo = useCallback(() => dispatch({ type: "REDO" }), []);
  const reset = useCallback(
    (newState: T) => dispatch({ type: "RESET", state: newState }),
    []
  );

  // Keyboard shortcuts: Ctrl+Z = undo, Ctrl+Shift+Z / Ctrl+Y = redo
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const isMeta = e.metaKey || e.ctrlKey;
      if (!isMeta) return;

      if (e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        dispatch({ type: "UNDO" });
      } else if ((e.key === "z" && e.shiftKey) || e.key === "y") {
        e.preventDefault();
        dispatch({ type: "REDO" });
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return {
    state: historyState.present,
    set,
    undo,
    redo,
    reset,
    canUndo: historyState.past.length > 0,
    canRedo: historyState.future.length > 0,
    undoCount: historyState.past.length,
    redoCount: historyState.future.length,
  };
}
