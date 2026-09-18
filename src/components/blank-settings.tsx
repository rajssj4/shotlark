import { Crop, Scan } from "lucide-react";
import type { Shot } from "@/lib/project";

export function BlankSettings({
  shot,
  patch,
  endGroup,
}: {
  shot: Shot;
  patch: (values: Partial<Shot>, group?: string) => void;
  endGroup: () => void;
}) {
  const fit = shot.screenshotFit ?? "contain";
  return (
    <section className="inspector-section blank-settings">
      <h3>
        <span>02</span> Fit it to the store
      </h3>
      <div
        className="image-fit-options"
        role="group"
        aria-label="Screenshot fit"
      >
        <button
          aria-pressed={fit === "contain"}
          onClick={() => patch({ screenshotFit: "contain" })}
        >
          <Scan size={17} />
          <span>
            <strong>Keep full image</strong>
            <small>No cropping. No stretching.</small>
          </span>
        </button>
        <button
          aria-pressed={fit === "cover"}
          onClick={() => patch({ screenshotFit: "cover" })}
        >
          <Crop size={17} />
          <span>
            <strong>Fill canvas</strong>
            <small>Crop edges to fit. No stretching.</small>
          </span>
        </button>
      </div>
      <p className="fit-explanation">
        {fit === "contain"
          ? "If the image has a different shape, empty space uses the canvas color below."
          : "The preview shows exactly which edges will be cropped in your export."}
      </p>
      <label className="color-field blank-color">
        <span>Canvas color</span>
        <div>
          <input
            type="color"
            aria-label="Canvas color"
            value={shot.screenshotBackground ?? "#ffffff"}
            onChange={(e) =>
              patch(
                { screenshotBackground: e.target.value },
                "screenshotBackground",
              )
            }
            onBlur={endGroup}
          />
          <span>{(shot.screenshotBackground ?? "#ffffff").toUpperCase()}</span>
        </div>
      </label>
      <p className="blank-export-note">
        Your screenshot only. No added text, device frame, shadows, or
        watermarks.
      </p>
    </section>
  );
}
