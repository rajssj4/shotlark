"use client";
import { useCallback, useEffect, useReducer, useState } from "react";
import { initialProject, isProject, type Project } from "@/lib/project";

type History = {
  past: Project[];
  present: Project;
  future: Project[];
  group?: string;
  ready: boolean;
};
type Action =
  | { type: "change"; update: (project: Project) => Project; group?: string }
  | { type: "load"; project: Project }
  | { type: "undo" | "redo" | "end-group" };
function reducer(state: History, action: Action): History {
  if (action.type === "load")
    return { past: [], present: action.project, future: [], ready: true };
  if (action.type === "end-group") return { ...state, group: undefined };
  if (action.type === "undo") {
    if (!state.past.length) return state;
    return {
      ...state,
      past: state.past.slice(0, -1),
      present: state.past.at(-1)!,
      future: [state.present, ...state.future],
      group: undefined,
    };
  }
  if (action.type === "redo") {
    if (!state.future.length) return state;
    return {
      ...state,
      past: [...state.past, state.present],
      present: state.future[0],
      future: state.future.slice(1),
      group: undefined,
    };
  }
  if (action.type === "change") {
    const updated = action.update(state.present);
    if (updated === state.present) return state;
    return {
      ...state,
      past:
        action.group && action.group === state.group
          ? state.past
          : [...state.past, state.present].slice(-40),
      present: updated,
      future: [],
      group: action.group,
    };
  }
  return state;
}
export function useProject() {
  const [history, dispatch] = useReducer(reducer, {
    past: [],
    present: initialProject,
    future: [],
    ready: false,
  });
  const [saveStatus, setSaveStatus] = useState("Opening project");
  useEffect(() => {
    let project = initialProject;
    try {
      const value = JSON.parse(
        localStorage.getItem("shotlark-project") || "null",
      );
      if (isProject(value)) project = value;
    } catch {
      /* Keep the starter project when browser storage is unavailable. */
    }
    const style = new URLSearchParams(window.location.search).get("style");
    if (
      style === "portrait" ||
      style === "editorial" ||
      style === "bold" ||
      style === "blank"
    )
      project = {
        ...project,
        shots: project.shots.map((s) => ({ ...s, layout: style })),
      };
    if (style) {
      const url = new URL(window.location.href);
      url.searchParams.delete("style");
      window.history.replaceState(null, "", url);
    }
    dispatch({ type: "load", project });
  }, []);
  useEffect(() => {
    if (!history.ready) return;
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(
          "shotlark-project",
          JSON.stringify(history.present),
        );
        setSaveStatus("Saved on this device");
      } catch {
        setSaveStatus("Storage full — save a project file");
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [history.present, history.ready]);
  const change = useCallback(
    (update: (p: Project) => Project, group?: string) => {
      setSaveStatus("Saving…");
      dispatch({ type: "change", update, group });
    },
    [],
  );
  return {
    project: history.present,
    ready: history.ready,
    saveStatus,
    change,
    undo: () => dispatch({ type: "undo" }),
    redo: () => dispatch({ type: "redo" }),
    canUndo: !!history.past.length,
    canRedo: !!history.future.length,
    endGroup: () => dispatch({ type: "end-group" }),
    load: (project: Project) => dispatch({ type: "load", project }),
  };
}
