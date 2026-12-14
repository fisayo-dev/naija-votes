import { STATE_SHAPES, type StateShapeName } from "@/configs/state-shapes";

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
