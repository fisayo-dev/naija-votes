import { STATE_SHAPES, type StateShapeName } from "@/configs/state-shapes";
import { NIGERIA_MAP, NIGERIA_STATE_PATHS, type NigeriaMapState } from "@/configs/nigeria-map";

export const isMapState = (name: string | null | undefined): name is NigeriaMapState => !!name && name in NIGERIA_STATE_PATHS;

/**
 * The map of Nigeria as on the home hero, sized for a share card: faint state borders, a stronger
 * country outline, and `highlight` states filled green with their name (Satori: no patterns, so no dots).
 */
export function OgNigeria({ left, top, height, highlight = [] }: { left: number; top: number; height: number; highlight?: NigeriaMapState[] }) {
  const { w, h, outline } = NIGERIA_MAP;
  const k = height / h;
  const width = Math.round(w * k);
  return (
    <div style={{ display: "flex", position: "absolute", left, top, width, height }}>
      <svg width={width} height={height} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {Object.entries(NIGERIA_STATE_PATHS).map(([name, s]) => (
          <path key={name} d={s.d} fill="rgba(255,255,255,0.025)" stroke="rgba(255,255,255,0.09)" strokeWidth={1.2 / k} strokeLinejoin="round" />
        ))}
        {highlight.map((name) => (
          <path key={name} d={NIGERIA_STATE_PATHS[name].d} fill="rgba(60,207,124,0.16)" stroke="rgba(60,207,124,0.7)" strokeWidth={1.6 / k} strokeLinejoin="round" />
        ))}
        <path d={outline} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={2 / k} strokeLinejoin="round" />
      </svg>
      {highlight.map((name) => {
        const { x, y } = NIGERIA_STATE_PATHS[name];
        return (
          <div
            key={name}
            style={{ display: "flex", position: "absolute", left: x * k, top: y * k, transform: "translate(-50%, -50%)", padding: "4px 12px", borderRadius: 999, background: "#13301f", color: "#3ccf7c", fontSize: 15, fontWeight: 500 }}
          >
            {name}
          </div>
        );
      })}
    </div>
  );
}

/** Faint state outlines behind a share card, echoing the home hero (Satori: no patterns or masks, so outline only). */
const PLACES: { name: StateShapeName; left: number; top: number; width: number }[] = [
  { name: "Borno", left: 990, top: -40, width: 260 },
  { name: "Oyo", left: -60, top: 300, width: 230 },
  { name: "Kano", left: 560, top: -70, width: 210 },
  { name: "Rivers", left: 470, top: 470, width: 200 },
  { name: "Lagos", left: 340, top: 560, width: 150 },
];

export function OgStates({ color = "rgba(255,255,255,0.1)" }: { color?: string }) {
  return (
    <div style={{ display: "flex", position: "absolute", left: 0, top: 0, width: "100%", height: "100%" }}>
      {PLACES.map(({ name, left, top, width }) => {
        const s = STATE_SHAPES[name];
        const height = Math.round((width * (s.h + 4)) / (s.w + 4));
        return (
          <svg
            key={name}
            width={width}
            height={height}
            viewBox={`-2 -2 ${s.w + 4} ${s.h + 4}`}
            style={{ position: "absolute", left, top }}
          >
            <path d={s.d} fill="none" stroke={color} strokeWidth={100 / width} strokeLinejoin="round" />
          </svg>
        );
      })}
    </div>
  );
}

/** Static Nigerian flag on a pole, with soft folds, sized for share cards. */
export function OgFlag({ width = 84 }: { width?: number }) {
  const height = Math.round(width * 0.62);
  return (
    <div style={{ display: "flex", alignItems: "flex-start" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 6, height: height * 1.6, marginRight: 1 }}>
        <div style={{ display: "flex", width: 11, height: 11, marginTop: -6, borderRadius: 999, background: "rgba(244,244,245,0.75)" }} />
        <div style={{ display: "flex", flex: 1, width: 5, borderRadius: 999, backgroundImage: "linear-gradient(to bottom, rgba(244,244,245,0.6), rgba(244,244,245,0))" }} />
      </div>
      <div
        style={{
          display: "flex",
          width,
          height,
          backgroundImage:
            "linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.18) 18%, rgba(0,0,0,0) 36%, rgba(0,0,0,0.16) 58%, rgba(0,0,0,0) 78%, rgba(0,0,0,0.14) 100%), linear-gradient(90deg, #008751 0%, #008751 33.34%, #ffffff 33.34%, #ffffff 66.66%, #008751 66.66%, #008751 100%)",
        }}
      />
    </div>
  );
}
