"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Expand,
  FolderOpen,
  Grip,
  ImagePlus,
  Keyboard,
  Layers3,
  LayoutGrid,
  LoaderCircle,
  Minus,
  MousePointer2,
  Palette,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Settings2,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
  X,
} from "lucide-react";
import { Brand } from "./brand";
import { ShotArtwork } from "./shot-artwork";
import { BlankSettings } from "./blank-settings";
import {
  createShot,
  formats,
  isProject,
  layouts,
  palettes,
  type Format,
  type Shot,
} from "@/lib/project";
import { useProject } from "@/hooks/use-project";
import {
  download,
  exportCollection,
  rasterize,
  readScreenshot,
} from "@/lib/export";

function IconButton({
  label,
  children,
  onClick,
  disabled = false,
  active = false,
}: {
  label: string;
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
}) {
  return (
    <button
      className={`icon-button ${active ? "is-active" : ""}`}
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
    >
      <div className="modal-header">
        <h2>{title}</h2>
        <IconButton label="Close dialog" onClick={() => ref.current?.close()}>
          <X size={19} />
        </IconButton>
      </div>
      {children}
    </dialog>
  );
}

export function Studio() {
  const {
    project,
    ready,
    saveStatus,
    change,
    undo,
    redo,
    canUndo,
    canRedo,
    endGroup,
  } = useProject();
  const [selectedId, setSelectedId] = useState("sunday-1");
  const [panel, setPanel] = useState<"design" | "screens" | "uploads">(
    "design",
  );
  const [view, setView] = useState<"focus" | "overview">("focus");
  const [zoom, setZoom] = useState(100);
  const [exportOpen, setExportOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [exportMode, setExportMode] = useState<"all" | "selected">("all");
  const [exporting, setExporting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [toast, setToast] = useState("");
  const [mobilePanel, setMobilePanel] = useState<"canvas" | "design" | "edit">(
    "canvas",
  );
  const fileRef = useRef<HTMLInputElement>(null);
  const projectFileRef = useRef<HTMLInputElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);
  const selected =
    project.shots.find((s) => s.id === selectedId) || project.shots[0];
  const selectedIndex = project.shots.indexOf(selected);
  const next = project.shots[(selectedIndex + 1) % project.shots.length];
  const spec = formats[project.format];
  const isBlank = selected.layout === "blank";
  const exportShots = exportMode === "all" ? project.shots : [selected];
  const missingScreens = exportShots.filter(
    (shot) => shot.layout === "blank" && !shot.image,
  );
  const exportProblem = missingScreens.length
    ? `Add a screenshot to ${missingScreens.map((shot) => `screen ${project.shots.indexOf(shot) + 1}`).join(", ")} before exporting.`
    : "";
  const notify = (message: string) => setToast(message);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3800);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, select, [contenteditable], dialog"))
        return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        download(
          new Blob([JSON.stringify(project, null, 2)], {
            type: "application/json",
          }),
          "shotlark-project.json",
        );
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setSelectedId(
          project.shots[Math.min(selectedIndex + 1, project.shots.length - 1)]
            .id,
        );
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setSelectedId(project.shots[Math.max(selectedIndex - 1, 0)].id);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [project, selectedIndex, undo, redo]);

  const patch = (values: Partial<Shot>, group?: string) =>
    change(
      (p) => ({
        ...p,
        shots: p.shots.map((s) =>
          s.id === selected.id ? { ...s, ...values } : s,
        ),
      }),
      group ? `${selected.id}-${group}` : undefined,
    );
  function addShot(duplicate = false) {
    if (project.shots.length >= 10) return;
    const shot = duplicate
      ? { ...selected, id: crypto.randomUUID() }
      : {
          ...createShot(crypto.randomUUID(), project.shots.length),
          ...(isBlank
            ? {
                layout: "blank" as const,
                screenshotFit: selected.screenshotFit,
                screenshotBackground: selected.screenshotBackground,
              }
            : {}),
        };
    change((p) => ({
      ...p,
      shots: [
        ...p.shots.slice(0, selectedIndex + 1),
        shot,
        ...p.shots.slice(selectedIndex + 1),
      ],
    }));
    setSelectedId(shot.id);
  }
  function deleteShot() {
    if (project.shots.length === 1) return;
    change((p) => ({
      ...p,
      shots: p.shots.filter((s) => s.id !== selected.id),
    }));
    setSelectedId(
      project.shots[selectedIndex === 0 ? 1 : selectedIndex - 1].id,
    );
    notify("Screen removed. Undo is always here.");
  }
  function reorder(direction: -1 | 1) {
    const to = selectedIndex + direction;
    if (to < 0 || to >= project.shots.length) return;
    change((p) => {
      const shots = [...p.shots];
      [shots[selectedIndex], shots[to]] = [shots[to], shots[selectedIndex]];
      return { ...p, shots };
    });
  }
  async function upload(file?: File) {
    if (!file) return;
    setUploading(true);
    const target = selected.id;
    try {
      const image = await readScreenshot(file);
      change((p) => ({
        ...p,
        shots: p.shots.map((s) => (s.id === target ? { ...s, image } : s)),
      }));
      notify("Your app has entered the frame.");
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not upload this image.",
      );
    } finally {
      setUploading(false);
    }
  }
  async function runExport() {
    if (exportProblem || uploading) return;
    setExporting(true);
    const name =
      project.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "shotlark";
    try {
      const elements = Array.from(
        exportRef.current?.querySelectorAll("svg[data-export]") || [],
      ) as SVGSVGElement[];
      if (exportMode === "selected") {
        const svg = elements[selectedIndex];
        if (!svg) throw new Error("The preview is still loading. Try again.");
        download(
          await rasterize(svg, project.format),
          `${name}-${project.format}-${String(selectedIndex + 1).padStart(2, "0")}.png`,
        );
      } else {
        if (elements.length !== project.shots.length)
          throw new Error("The preview is still loading. Try again.");
        await exportCollection(
          elements.map((svg, i) => ({
            svg,
            name: `${String(i + 1).padStart(2, "0")}-${project.format}.png`,
          })),
          project.format,
          name,
        );
      }
      setExportOpen(false);
      notify("A great entrance, ready to download.");
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : "Export failed. Please try again.",
      );
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className={`studio-shell mobile-${mobilePanel}`}>
      <header className="studio-header">
        <div className="studio-wordmark">
          <Brand />
          <span className="studio-badge">STUDIO</span>
        </div>
        <div className="project-title">
          <span className="header-divider" />
          <input
            aria-label="Project name"
            value={project.name}
            maxLength={100}
            onChange={(e) =>
              change((p) => ({ ...p, name: e.target.value }), "project-name")
            }
            onBlur={endGroup}
          />
          <span className="project-local">LOCAL PROJECT</span>
        </div>
        <div className="header-actions">
          <span className="save-status">
            <CheckCheck size={14} />
            {saveStatus}
          </span>
          <IconButton
            label="Open project"
            onClick={() => projectFileRef.current?.click()}
          >
            <FolderOpen size={17} />
          </IconButton>
          <IconButton
            label="Save project file"
            onClick={() => {
              download(
                new Blob([JSON.stringify(project, null, 2)], {
                  type: "application/json",
                }),
                "shotlark-project.json",
              );
              notify("Project file saved.");
            }}
          >
            <Save size={17} />
          </IconButton>
          <button
            className="button button-orange export-trigger"
            disabled={!ready}
            onClick={() => setExportOpen(true)}
          >
            Export <ArrowUpRight size={16} />
          </button>
        </div>
      </header>
      <div className="studio-body">
        <nav className="tool-rail" aria-label="Studio tools">
          <div className="rail-tools">
            <button
              className={panel === "design" ? "active" : ""}
              onClick={() => {
                setPanel("design");
                setMobilePanel("design");
              }}
              aria-label="Design library"
            >
              <Palette size={21} />
              <span>Design</span>
            </button>
            <button
              className={panel === "screens" ? "active" : ""}
              onClick={() => {
                setPanel("screens");
                setMobilePanel("design");
              }}
              aria-label="Manage screens"
            >
              <Layers3 size={21} />
              <span>Screens</span>
            </button>
            <button
              className={panel === "uploads" ? "active" : ""}
              onClick={() => {
                setPanel("uploads");
                setMobilePanel("design");
              }}
              aria-label="Upload library"
            >
              <ImagePlus size={21} />
              <span>Uploads</span>
            </button>
          </div>
          <div className="rail-bottom">
            <button
              onClick={() => setShortcutsOpen(true)}
              aria-label="Keyboard shortcuts"
            >
              <Keyboard size={20} />
            </button>
            <span className="rail-monogram">
              S<span>✦</span>
            </span>
          </div>
        </nav>
        <aside className="library-panel">
          <div className="panel-heading">
            <h2>
              {panel === "design"
                ? "Find your look"
                : panel === "screens"
                  ? "Your storyboard"
                  : "Bring your app"}
            </h2>
            <span>
              {panel === "design" ? "01" : panel === "screens" ? "02" : "03"}
            </span>
          </div>
          <p className="panel-intro">
            {panel === "design"
              ? "A starting point. Make it your own."
              : panel === "screens"
                ? "Every screen is a part of the story."
                : "Your screens. Their main character moment."}
          </p>
          {panel === "design" && (
            <>
              <div className="library-label">
                LAYOUT COLLECTION{" "}
                <span>{String(layouts.length).padStart(2, "0")}</span>
              </div>
              <button
                className={`blank-layout-option ${isBlank ? "chosen" : ""}`}
                onClick={() => patch({ layout: "blank" })}
                aria-label="Blank screen"
                aria-pressed={isBlank}
              >
                <span className="blank-layout-icon">
                  <ImagePlus size={21} />
                </span>
                <span>
                  <strong>Blank screen</strong>
                  <small>Just your screenshot.</small>
                </span>
                {isBlank ? <Check size={14} /> : <Plus size={14} />}
              </button>
              <div className="layout-options">
                {layouts
                  .filter((layout) => layout.id !== "blank")
                  .map((layout, i) => (
                    <button
                      key={layout.id}
                      className={`layout-option ${selected.layout === layout.id ? "chosen" : ""}`}
                      onClick={() => patch({ layout: layout.id })}
                      aria-label={layout.name}
                      aria-pressed={selected.layout === layout.id}
                    >
                      <div className={`layout-preview layout-preview-${i}`}>
                        <ShotArtwork
                          shot={{
                            ...createShot(`preview-${i}`, i),
                            layout: layout.id,
                            fontSize: 57,
                          }}
                        />
                        <span className="layout-index">0{i + 1}</span>
                      </div>
                      <div className="layout-caption">
                        <span>{layout.name}</span>
                        {selected.layout === layout.id ? (
                          <span className="layout-check">
                            <Check size={11} />
                          </span>
                        ) : (
                          <ArrowUpRight size={13} />
                        )}
                      </div>
                    </button>
                  ))}
              </div>
              {!isBlank && (
                <>
                  <div className="library-label palette-label">
                    A CHANGE OF MOOD
                  </div>
                  <div className="palette-options">
                    {palettes.map((p) => (
                      <button
                        key={p.name}
                        title={p.name}
                        aria-label={`Use ${p.name} palette`}
                        onClick={() =>
                          patch({
                            background: p.background,
                            foreground: p.foreground,
                            accent: p.accent,
                          })
                        }
                        className={
                          selected.background === p.background ? "chosen" : ""
                        }
                      >
                        <span style={{ background: p.background }} />
                        <span style={{ background: p.foreground }} />
                        <span style={{ background: p.accent }} />
                      </button>
                    ))}
                  </div>
                </>
              )}
              <button
                className="apply-all"
                onClick={() => {
                  change((p) => ({
                    ...p,
                    shots: p.shots.map((s) => ({
                      ...s,
                      background: selected.background,
                      foreground: selected.foreground,
                      accent: selected.accent,
                      layout: selected.layout,
                      screenshotFit: selected.screenshotFit,
                      screenshotBackground: selected.screenshotBackground,
                    })),
                  }));
                  notify("One cohesive look, across your whole story.");
                }}
              >
                <CheckCheck size={13} />{" "}
                {isBlank
                  ? "Make all screens screenshot-only"
                  : "Apply this look to all screens"}
              </button>
              <div className="library-note">
                <Sparkles size={16} />
                <p>
                  A good story has a rhythm.
                  <br />
                  Mix your layouts. Keep your colors close.
                </p>
              </div>
            </>
          )}
          {panel === "screens" && (
            <>
              <div className="screen-list">
                {project.shots.map((shot, i) => (
                  <button
                    key={shot.id}
                    className={shot.id === selected.id ? "chosen" : ""}
                    onClick={() => setSelectedId(shot.id)}
                  >
                    <span className="screen-list-thumbnail">
                      <ShotArtwork shot={shot} format={project.format} />
                    </span>
                    <span>
                      <small>SCREEN {String(i + 1).padStart(2, "0")}</small>
                      <strong>{shot.title.split("\n")[0]}</strong>
                    </span>
                    <Grip size={13} />
                  </button>
                ))}
              </div>
              <button
                className="button button-outline wide"
                onClick={() => addShot()}
                disabled={project.shots.length >= 10}
              >
                <Plus size={15} /> Add a screen
              </button>
              <div className="library-label reorder-label">
                MOVE SELECTED SCREEN
              </div>
              <div className="reorder-buttons">
                <button
                  className="button button-outline"
                  onClick={() => reorder(-1)}
                  disabled={selectedIndex === 0}
                >
                  <ArrowUp size={14} /> Earlier
                </button>
                <button
                  className="button button-outline"
                  onClick={() => reorder(1)}
                  disabled={selectedIndex === project.shots.length - 1}
                >
                  <ArrowDown size={14} /> Later
                </button>
              </div>
              <p className="muted-help">
                Up to 10 screens per collection. Use the arrow keys to move
                between screens.
              </p>
            </>
          )}
          {panel === "uploads" && (
            <>
              <button
                className="upload-library"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
              >
                <Upload size={26} />
                <strong>
                  {uploading
                    ? "Opening image…"
                    : "Drop your app into the story"}
                </strong>
                <span>Choose a screenshot</span>
                <small>PNG, JPG, WebP · up to 10 MB</small>
              </button>
              <p className="muted-help">
                Your image replaces the demo on the selected screen. You can
                also drop an image directly onto the canvas.
              </p>
              <div className="uploaded-list">
                {project.shots
                  .filter((s) => s.image)
                  .map((s) => (
                    <button
                      key={s.id}
                      onClick={() => {
                        setSelectedId(s.id);
                        setMobilePanel("canvas");
                      }}
                    >
                      <ShotArtwork shot={s} format={project.format} />
                      <span>Screen {project.shots.indexOf(s) + 1}</span>
                    </button>
                  ))}
              </div>
              {project.shots.every((s) => !s.image) && (
                <div className="empty-library">
                  <ImagePlus size={26} />
                  <p>
                    A little empty, for now.
                    <br />
                    Your uploaded screens will live here.
                  </p>
                </div>
              )}
            </>
          )}
        </aside>
        <main className="canvas-workspace">
          <div className="canvas-toolbar">
            <div className="breadcrumb">
              Collection <ChevronRight size={12} />
              <strong>
                Screen {String(selectedIndex + 1).padStart(2, "0")}
              </strong>
            </div>
            <div className="history-controls">
              <IconButton label="Undo" onClick={undo} disabled={!canUndo}>
                <Undo2 size={16} />
              </IconButton>
              <IconButton label="Redo" onClick={redo} disabled={!canRedo}>
                <Redo2 size={16} />
              </IconButton>
              <span className="toolbar-separator" />
              <IconButton
                label={
                  view === "focus"
                    ? "Show all screens"
                    : "Focus selected screen"
                }
                onClick={() => setView(view === "focus" ? "overview" : "focus")}
                active={view === "overview"}
              >
                <LayoutGrid size={16} />
              </IconButton>
            </div>
          </div>
          <div className="stage-topline">
            <div>
              <span className="live-dot" /> THE BIG PICTURE
            </div>
            <label className="format-select">
              <Smartphone size={13} />
              <select
                aria-label="Device format"
                value={project.format}
                onChange={(e) =>
                  change((p) => ({ ...p, format: e.target.value as Format }))
                }
              >
                {Object.entries(formats).map(([key, f]) => (
                  <option value={key} key={key}>
                    {f.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={12} />
            </label>
          </div>
          <div
            className={`canvas-stage ${view} ${dragOver ? "drag-over" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              upload(e.dataTransfer.files[0]);
            }}
          >
            {view === "focus" ? (
              <div className="focus-composition">
                <div
                  className="artboard-wrap"
                  style={
                    {
                      "--zoom": zoom / 100,
                      "--ratio": spec.width / spec.height,
                    } as CSSProperties
                  }
                >
                  <div className="artboard-label">
                    <span>
                      0{selectedIndex + 1}{" "}
                      <span>
                        /{" "}
                        {isBlank
                          ? "screenshot only"
                          : selected.eyebrow.toLowerCase()}
                      </span>
                    </span>
                    <span>PNG</span>
                  </div>
                  <div
                    className="artboard selected-artboard"
                    data-testid="active-artboard"
                  >
                    <ShotArtwork shot={selected} format={project.format} />
                    {isBlank && !selected.image && (
                      <button
                        className="blank-canvas-upload"
                        onClick={() => fileRef.current?.click()}
                        disabled={uploading}
                      >
                        <ImagePlus size={27} />
                        <strong>
                          {uploading
                            ? "Opening image…"
                            : "Your screenshot goes here"}
                        </strong>
                        <span>Click to upload or drop an image</span>
                        <small>
                          {spec.width} × {spec.height} px on export
                        </small>
                      </button>
                    )}
                    <span className="selection-corner tl" />
                    <span className="selection-corner tr" />
                    <span className="selection-corner bl" />
                    <span className="selection-corner br" />
                  </div>
                  <div className="artboard-dimensions">
                    {spec.width} × {spec.height} px <span>•</span> {spec.name}
                  </div>
                </div>
                {project.shots.length > 1 && (
                  <button
                    className="next-artboard"
                    onClick={() => setSelectedId(next.id)}
                    aria-label="Go to next screen"
                  >
                    <span>
                      UP NEXT <ArrowRight size={12} />
                    </span>
                    <ShotArtwork shot={next} format={project.format} />
                  </button>
                )}
              </div>
            ) : (
              <div className="overview-grid">
                {project.shots.map((shot, i) => (
                  <button
                    key={shot.id}
                    onClick={() => {
                      setSelectedId(shot.id);
                      setView("focus");
                    }}
                    className={shot.id === selected.id ? "chosen" : ""}
                  >
                    <span>SCREEN {String(i + 1).padStart(2, "0")}</span>
                    <ShotArtwork shot={shot} format={project.format} />
                  </button>
                ))}
              </div>
            )}
            {dragOver && (
              <div className="drop-message">
                <ImagePlus size={32} /> Drop to replace this app screen
              </div>
            )}
          </div>
          <div className="canvas-bottom-tools">
            <span>
              <MousePointer2 size={12} /> A little tweak. A big difference.
            </span>
            <div className="zoom-controls">
              <IconButton
                label="Zoom out"
                disabled={zoom <= 70}
                onClick={() => setZoom((z) => z - 10)}
              >
                <Minus size={13} />
              </IconButton>
              <span>{zoom}%</span>
              <IconButton
                label="Zoom in"
                disabled={zoom >= 130}
                onClick={() => setZoom((z) => z + 10)}
              >
                <Plus size={13} />
              </IconButton>
              <span className="toolbar-separator" />
              <IconButton label="Reset zoom" onClick={() => setZoom(100)}>
                <Expand size={13} />
              </IconButton>
            </div>
          </div>
          <div className="storyboard">
            <div className="storyboard-heading">
              <span>
                YOUR STORY{" "}
                <b>{String(project.shots.length).padStart(2, "0")}</b>
              </span>
              <span>ONE GOOD FRAME AFTER ANOTHER</span>
            </div>
            <div className="filmstrip">
              {project.shots.map((shot, i) => (
                <button
                  key={shot.id}
                  className={`film-frame ${shot.id === selected.id ? "selected" : ""}`}
                  aria-label={`Select screen ${i + 1}`}
                  aria-pressed={shot.id === selected.id}
                  onClick={() => setSelectedId(shot.id)}
                >
                  <div className="film-art">
                    <ShotArtwork shot={shot} format={project.format} />
                  </div>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                </button>
              ))}
              <button
                className="add-frame"
                onClick={() => addShot()}
                disabled={project.shots.length >= 10}
                aria-label="Add screen"
              >
                <Plus size={21} />
                <span>Add screen</span>
              </button>
            </div>
          </div>
        </main>
        <aside className="inspector-panel">
          <div className="panel-heading">
            <h2>The details</h2>
            <SlidersHorizontal size={15} />
          </div>
          <div className="inspector-subhead">
            <span>SCREEN {String(selectedIndex + 1).padStart(2, "0")}</span>
            <div>
              <IconButton
                label="Previous screen"
                disabled={selectedIndex === 0}
                onClick={() =>
                  setSelectedId(project.shots[selectedIndex - 1].id)
                }
              >
                <ChevronLeft size={13} />
              </IconButton>
              <IconButton
                label="Next screen"
                disabled={selectedIndex === project.shots.length - 1}
                onClick={() =>
                  setSelectedId(project.shots[selectedIndex + 1].id)
                }
              >
                <ChevronRight size={13} />
              </IconButton>
            </div>
          </div>
          {!isBlank && (
            <>
              <section className="inspector-section">
                <h3>
                  <span>01</span> Tell the story
                </h3>
                <label className="field-label" htmlFor="eyebrow">
                  Little introduction
                </label>
                <input
                  id="eyebrow"
                  className="text-input eyebrow-input"
                  value={selected.eyebrow}
                  maxLength={50}
                  onChange={(e) =>
                    patch({ eyebrow: e.target.value }, "eyebrow")
                  }
                  onBlur={endGroup}
                />
                <div className="field-label-row">
                  <label className="field-label" htmlFor="headline">
                    The headline
                  </label>
                  <span>{selected.title.length}/100</span>
                </div>
                <textarea
                  id="headline"
                  className="text-input headline-input"
                  value={selected.title}
                  maxLength={100}
                  rows={3}
                  onChange={(e) => patch({ title: e.target.value }, "title")}
                  onBlur={endGroup}
                />
                <label className="field-label" htmlFor="subtitle">
                  A little more context
                </label>
                <textarea
                  id="subtitle"
                  className="text-input"
                  value={selected.subtitle}
                  maxLength={150}
                  rows={2}
                  onChange={(e) =>
                    patch({ subtitle: e.target.value }, "subtitle")
                  }
                  onBlur={endGroup}
                />
                <div className="range-heading">
                  <label htmlFor="headline-size">Headline size</label>
                  <span>
                    {selected.fontSize} <small>px</small>
                  </span>
                </div>
                <input
                  id="headline-size"
                  type="range"
                  min="35"
                  max="76"
                  value={selected.fontSize}
                  onChange={(e) =>
                    patch({ fontSize: Number(e.target.value) }, "fontSize")
                  }
                  onPointerUp={endGroup}
                  onBlur={endGroup}
                />
              </section>
              <section className="inspector-section">
                <h3>
                  <span>02</span> Set the mood
                </h3>
                <div className="color-fields">
                  {(
                    [
                      { key: "background", label: "Background" },
                      { key: "foreground", label: "Type" },
                    ] as const
                  ).map(({ key, label }) => (
                    <label key={key} className="color-field">
                      <span>{label}</span>
                      <div>
                        <input
                          type="color"
                          aria-label={`${label} color`}
                          value={selected[key]}
                          onChange={(e) =>
                            patch({ [key]: e.target.value }, key)
                          }
                          onBlur={endGroup}
                        />
                        <span>{selected[key].toUpperCase()}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </section>
            </>
          )}
          <section className="inspector-section">
            <h3>
              <span>{isBlank ? "01" : "03"}</span>{" "}
              {isBlank ? "Your screenshot" : "The main character"}
            </h3>
            <button
              className={`upload-target ${selected.image ? "has-image" : ""}`}
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
            >
              <span className="upload-icon">
                {uploading ? (
                  <LoaderCircle className="spinning" size={19} />
                ) : (
                  <ImagePlus size={19} />
                )}
              </span>
              <span>
                <strong>
                  {uploading
                    ? "Opening image…"
                    : selected.image
                      ? "Screenshot added"
                      : "Add your app screen"}
                </strong>
                <small>
                  {selected.image
                    ? "Click to replace it"
                    : "Or drop it onto the canvas"}
                </small>
              </span>
              <Plus size={15} />
            </button>
            {selected.image && (
              <button
                className="reset-demo"
                onClick={() => patch({ image: null })}
              >
                <RotateCcw size={11} />{" "}
                {isBlank ? "Remove screenshot" : "Back to the demo"}
              </button>
            )}
            {!isBlank && (
              <>
                <div className="range-heading">
                  <label htmlFor="device-scale">Device scale</label>
                  <span>
                    {selected.deviceScale}
                    <small>%</small>
                  </span>
                </div>
                <input
                  id="device-scale"
                  type="range"
                  min="65"
                  max="115"
                  value={selected.deviceScale}
                  onChange={(e) =>
                    patch(
                      { deviceScale: Number(e.target.value) },
                      "deviceScale",
                    )
                  }
                  onPointerUp={endGroup}
                  onBlur={endGroup}
                />
                <label className="toggle-row">
                  Device frame
                  <input
                    type="checkbox"
                    checked={selected.frame}
                    onChange={(e) => patch({ frame: e.target.checked })}
                  />
                  <span className="toggle-track" />
                </label>
              </>
            )}
          </section>
          {isBlank && (
            <BlankSettings shot={selected} patch={patch} endGroup={endGroup} />
          )}
          <div className="inspector-actions">
            <button
              onClick={() => addShot(true)}
              disabled={project.shots.length >= 10}
            >
              <Copy size={13} /> Duplicate
            </button>
            <button
              className="delete-screen"
              onClick={deleteShot}
              disabled={project.shots.length === 1}
            >
              <Trash2 size={13} /> Delete
            </button>
          </div>
          <div className="inspector-footer">
            <span className="status-dot" /> Looking good. Keep going.
          </div>
        </aside>
      </div>
      <nav className="mobile-studio-tabs" aria-label="Mobile studio panels">
        <button
          className={mobilePanel === "design" ? "active" : ""}
          onClick={() => setMobilePanel("design")}
        >
          <Palette size={17} /> Design
        </button>
        <button
          className={mobilePanel === "canvas" ? "active" : ""}
          onClick={() => setMobilePanel("canvas")}
        >
          <Layers3 size={17} /> Canvas
        </button>
        <button
          className={mobilePanel === "edit" ? "active" : ""}
          onClick={() => setMobilePanel("edit")}
        >
          <Settings2 size={17} /> Edit
        </button>
      </nav>
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        aria-label="Upload screenshot"
        hidden
        onChange={(e) => {
          upload(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <input
        ref={projectFileRef}
        type="file"
        accept="application/json,.json"
        aria-label="Open project file"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          try {
            if (file.size > 80 * 1024 * 1024) throw new Error();
            const imported = JSON.parse(await file.text());
            if (!isProject(imported)) throw new Error();
            change(() => imported);
            setSelectedId(imported.shots[0].id);
            notify(
              "Project opened. Undo to return to your previous collection.",
            );
          } catch {
            notify("Choose a valid Shotlark project file (up to 80 MB).");
          }
        }}
      />
      <div ref={exportRef} className="export-artwork" aria-hidden="true">
        {project.shots.map((shot) => (
          <ExportArtwork key={shot.id} shot={shot} format={project.format} />
        ))}
      </div>
      {exportOpen && (
        <Modal
          title="Ready for the world."
          onClose={() => setExportOpen(false)}
        >
          <p className="modal-description">
            Your story, in full resolution. No watermarks, ever.
          </p>
          <div className="export-preview">
            <div>
              <ShotArtwork shot={selected} format={project.format} />
            </div>
            <span>
              <strong>{project.name || "Your collection"}</strong>
              <small>
                {spec.name} · {spec.width} × {spec.height} px
              </small>
              <small>PNG · Full resolution · No transparency</small>
            </span>
          </div>
          <div className="export-choices">
            <label className={exportMode === "all" ? "chosen" : ""}>
              <input
                type="radio"
                name="export-mode"
                value="all"
                checked={exportMode === "all"}
                onChange={() => setExportMode("all")}
                disabled={exporting}
              />
              <span>
                <strong>The whole story</strong>
                <small>{project.shots.length} screenshots in one ZIP</small>
              </span>
              <Layers3 size={18} />
            </label>
            <label className={exportMode === "selected" ? "chosen" : ""}>
              <input
                type="radio"
                name="export-mode"
                value="selected"
                checked={exportMode === "selected"}
                onChange={() => setExportMode("selected")}
                disabled={exporting}
              />
              <span>
                <strong>Just this frame</strong>
                <small>
                  Screen {String(selectedIndex + 1).padStart(2, "0")} as a PNG
                </small>
              </span>
              <ImagePlus size={18} />
            </label>
          </div>
          {exportProblem && (
            <p className="export-error" role="alert">
              {exportProblem}
            </p>
          )}
          <button
            className="button button-orange wide export-download"
            disabled={exporting || uploading || !!exportProblem}
            onClick={runExport}
          >
            {exporting ? (
              <>
                <LoaderCircle className="spinning" size={17} /> Making it
                picture-perfect…
              </>
            ) : (
              <>
                <Download size={17} /> Download{" "}
                {exportMode === "all" ? "collection" : "screenshot"}
              </>
            )}
          </button>
          <p className="export-footnote">
            <Check size={12} /> Made by you. Ready for your next launch.
          </p>
        </Modal>
      )}
      {shortcutsOpen && (
        <Modal
          title="A few little shortcuts."
          onClose={() => setShortcutsOpen(false)}
        >
          <div className="shortcut-list">
            <div>
              <span>Undo</span>
              <kbd>⌘ / Ctrl + Z</kbd>
            </div>
            <div>
              <span>Redo</span>
              <kbd>⌘ / Ctrl + Shift + Z</kbd>
            </div>
            <div>
              <span>Save project</span>
              <kbd>⌘ / Ctrl + S</kbd>
            </div>
            <div>
              <span>Previous / next screen</span>
              <kbd>← / →</kbd>
            </div>
          </div>
          <p className="modal-description">
            Your work saves on this device. Save a project file to keep a
            portable copy, images and all.
          </p>
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          <Check size={15} />
          {toast}
          <button
            aria-label="Dismiss notification"
            onClick={() => setToast("")}
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

function ExportArtwork({ shot, format }: { shot: Shot; format: Format }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector("svg")?.setAttribute("data-export", "true");
  }, []);
  return (
    <div ref={ref}>
      <ShotArtwork shot={shot} format={format} />
    </div>
  );
}
