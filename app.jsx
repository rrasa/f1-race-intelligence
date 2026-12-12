import React, { useEffect, useMemo, useState as use, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  ChartNoAxesCombined,
  Timer,
  Play,
  Pause,
  ChevronDown,
  MapPin,
  Flag,
  Route,
  Layers,
  RotateCcw,
  FastForward,
  SkipBack,
  SkipForward,
  Maximize,
  Minimize,
  ArrowLeftRight,
  Database,
  Workflow,
  Gauge,
  ZoomIn,
  ZoomOut,
  Settings2,
  Radio,
  ChartSpline,
  Clock,
  Car,
  ArrowDown,
  ArrowUp,
  ChevronsRight,
  GitCompareArrows,
  Map as TrackIcon,
  Info,
  Disc3,
  BrainCircuit,
} from "lucide-react";
import "@fontsource/barlow/latin-500.css";
import "@fontsource/barlow/latin-600.css";
import "@fontsource/barlow/latin-700.css";
import "@fontsource/barlow/latin-800-italic.css";
import "@fontsource/barlow-condensed/latin-700-italic.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./styles.css";
const events = [
  ["Italian", "Monza", "Autodromo Nazionale Monza", "it"],
  ["British", "Silverstone", "Silverstone Circuit", "uk"],
  ["Japanese", "Suzuka", "Suzuka International Racing Course", "jp"],
];
const drivers = {
  1: ["VER", "Max Verstappen", "Red Bull Racing", "red-bull-racing"],
  16: ["LEC", "Charles Leclerc", "Ferrari", "ferrari"],
  4: ["NOR", "Lando Norris", "McLaren", "mclaren"],
  44: ["HAM", "Lewis Hamilton", "Mercedes", "mercedes"],
};
const codes = {
  11: "PER",
  55: "SAI",
  63: "RUS",
  81: "PIA",
  14: "ALO",
  18: "STR",
  10: "GAS",
  31: "OCO",
  22: "TSU",
  3: "RIC",
  77: "BOT",
  24: "ZHO",
  20: "MAG",
  27: "HUL",
  23: "ALB",
  43: "COL",
  2: "SAR",
  ...Object.fromEntries(Object.entries(drivers).map(([n, d]) => [n, d[0]])),
};
const colors = ["#19dbce", "#ff484e"],
  ty = ["Soft", "Medium", "Hard"],
  tc = ["#ff444c", "#ffd54a", "#e1e7f0"];
const fmt = (t) =>
    Math.floor(t / 60) + ":" + (t % 60).toFixed(3).padStart(6, "0"),
  sign = (t) => (t >= 0 ? "+" : "") + t.toFixed(3),
  clamp = (x, l, h) => Math.min(h, Math.max(l, x));
function Select({ label, options, value, set, children }) {
  return (
    <span className="select">
      {children || options[value]}
      <ChevronDown size={15} />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => set(e.target.value)}
      >
        {Object.entries(options).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
    </span>
  );
}
function Panel({ icon: Icon, title, extra, children, cls = "" }) {
  return (
    <section className={cls}>
      <header>
        <Icon size={19} />
        <h2>{title}</h2>
        {extra}
      </header>
      {children}
    </section>
  );
}
function Driver({ id, set, i, d }) {
  let [code, name, team, img] = drivers[id];
  return (
    <div className="driver" style={{ "--accent": colors[i] }}>
      <div>
        <small>
          <b>{code}</b> #{id}
        </small>
        <Select
          label={"Driver " + (i + 1)}
          options={Object.fromEntries(
            Object.entries(drivers).map(([n, x]) => [n, x[1]]),
          )}
          value={id}
          set={set}
        >
          {name}
        </Select>
        <div className="muted">{team}</div>
      </div>
      <img src={img + ".png"} alt={team} />
      <div className="timing">
        <small>FASTEST LAP</small>
        <strong>{fmt(d[1])}</strong>
        <span className="muted">Lap {d[0]}</span>
      </div>
    </div>
  );
}
function App() {
  const [idx, I] = use(0),
    [tab, T] = use(0),
    [q, Q] = use("R"),
    [ids, D] = use(["1", "16"]),
    [db, B] = use(null);
  useEffect(() => {
    Promise.all(
      ["0", "1", "2", "model"].map((x) =>
        fetch(x + ".json").then((r) => r.json()),
      ),
    )
      .then(B)
      .catch(() => B(false));
  }, []);
  if (!db)
    return (
      <main>
        {db === false ? (
          <button onClick={() => location.reload()}>
            Retry loading session
          </button>
        ) : (
          "Loading race archive…"
        )}
      </main>
    );
  let data = db[idx],
    e = events[idx],
    s = data[tab ? "R" : q],
    pair = ids.map((id) => s[id]),
    props = { data, idx, ids, pair, s, model: db[3] };
  return (
    <>
      <nav>
        <div className="wrap">
          <div className="brand">
            <svg width="52" height="28" viewBox="0 0 60 32">
              <path
                fill="#fb302c"
                d="M0 29 19 6Q22 2 28 2H60L53 10H28Q25 10 23 12L9 29ZM14 29 27 14H42L35 22H30L24 29ZM35 29 48 14H58L45 29Z"
              />
            </svg>
            F1 <em>ANALYTICS</em>
          </div>
          <div className="tabs">
            {[Activity, ChartNoAxesCombined, Play, Workflow].map((X, i) => (
              <button
                key={i}
                onClick={() => T(i)}
                className={tab === i ? "active" : ""}
              >
                <X size={17} />
                {["Telemetry", "Strategy", "Race Replay", "Architecture"][i]}
              </button>
            ))}
          </div>
          <div className="status">
            <i />
            2024 Season
          </div>
        </div>
      </nav>
      <main className="wrap">
        <div className="top">
          <div>
            <h1>
              <span className={"flag " + e[3]} />
              {e[0]} Grand Prix
            </h1>
            <div className="details">
              <MapPin />
              {e[2]}
              <i />
              <Route />
              {(data.length / 1000).toFixed(3)} km
              <i />
              <Flag />
              {data.laps} laps
            </div>
          </div>
          <div className="filters">
            <label>
              GRAND PRIX
              <Select
                label="Grand Prix"
                value={idx}
                options={events.map((x) => x[1])}
                set={(x) => I(+x)}
              />
            </label>
            {!tab && (
              <label>
                SESSION
                <Select
                  label="Session"
                  options={{ R: "Race", Q: "Qualifying" }}
                  value={q}
                  set={Q}
                />
              </label>
            )}
          </div>
        </div>
        {tab < 2 && (
          <div className="drivers">
            {ids.map((id, i) => (
              <Driver
                key={i}
                id={id}
                i={i}
                d={pair[i]}
                set={(x) =>
                  D(
                    ids.includes(x)
                      ? [...ids].reverse()
                      : ids.map((n, j) => (i === j ? x : n)),
                  )
                }
              />
            ))}
            <button
              title="Swap drivers"
              aria-label="Swap drivers"
              className="swap"
              onClick={() => D([...ids].reverse())}
            >
              <ArrowLeftRight size={16} />
            </button>
          </div>
        )}
        <React.Fragment key={[idx, q, ...ids, tab].join("-")}>
          {tab === 0 ? (
            <Telemetry {...props} />
          ) : tab === 1 ? (
            <Strategy {...props} />
          ) : tab === 2 ? (
            <Replay {...props} />
          ) : (
            <About {...props} />
          )}
        </React.Fragment>
        <footer>
          F1 ANALYTICS / Race Intelligence{" "}
          <span>
            2024 archive ·{" "}
            <a href="https://openf1.org" target="_blank">
              OpenF1
            </a>{" "}
            · Independent project by Rasya
          </span>
        </footer>
      </main>
    </>
  );
}
const palette = ["#ff4347", "#ff8636", "#ffdb34", "#92ed64", "#12dcc6"];
function hue(v) {
  let u = clamp((v - 90) / 220, 0, 0.9999) * 4,
    i = Math.floor(u);
  return (
    "color-mix(in srgb," +
    palette[i] +
    " " +
    100 * (1 - u + i) +
    "%," +
    palette[i + 1] +
    ")"
  );
}
function Circuit({ s, ids, pair, pos, set, marks, mode }) {
  let xy = s.map,
    v = pair[0][4],
    peak = v.indexOf(Math.max(...v));
  let turns = v
    .map((z, i) => i)
    .filter(
      (i) =>
        i > 16 &&
        i < 585 &&
        v[i] < 230 &&
        v[i] === Math.min(...v.slice(i - 16, i + 17)) &&
        v[i - 1] > v[i],
    );
  let label = (i, txt, c) => {
    let [x, y] = xy[i];
    return (
      <text
        key={i}
        x={x}
        y={clamp(y + (i === peak ? -34 : y < 135 ? -13 : 22), 12, 282)}
        fill={c}
        textAnchor="middle"
      >
        {txt}
      </text>
    );
  };
  return (
    <div className="circuit">
      <svg
        viewBox="0 0 480 290"
        role="img"
        aria-label="Circuit speed and position"
      >
        <path
          d={"M" + xy.join(" L") + "Z"}
          stroke="#08090a"
          strokeWidth="13"
          fill="none"
        />
        {xy.slice(1).map(([x, y], i) => (
          <line
            key={i}
            x1={xy[i][0]}
            y1={xy[i][1]}
            x2={x}
            y2={y}
            strokeWidth="7"
            strokeLinecap="round"
            stroke={mode === "1" ? colors[+(v[i] < pair[1][4][i])] : hue(v[i])}
          />
        ))}
        {!marks && turns.map((i) => label(i, v[i] + "", "#b2bac6"))}
        {!marks && label(peak, v[peak] + " km/h", colors[0])}
        <g transform={"translate(" + xy[0] + ")"}>
          <path d="M0 0V-26" stroke="white" strokeWidth="2" />
          {Array.from({ length: 15 }, (_, i) => (
            <rect
              key={i}
              x={(i % 5) * 4}
              y={-26 + 4 * Math.floor(i / 5)}
              width="4"
              height="4"
              fill={i % 2 ? "#111" : "white"}
            />
          ))}
        </g>
        {(marks || [[pos, colors[0]]]).map(([i, c], j) => (
          <g key={j} transform={"translate(" + xy[i] + ")"}>
            <circle r="16" fill={c} opacity=".24" />
            <circle r="7" stroke="white" strokeWidth="3" fill={c} />
          </g>
        ))}
        {set &&
          xy.map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="5"
              fill="transparent"
              style={{ cursor: "crosshair" }}
              onPointerEnter={() => set(i)}
              onClick={() => set(i)}
            />
          ))}
      </svg>
      {!marks &&
        (mode === "0" ? (
          <div className="scale">
            Slow <i /> Fast
          </div>
        ) : (
          <div className="scale">
            {ids.map((n, i) => (
              <b key={n} style={{ color: colors[i] }}>
                {codes[n]} faster
              </b>
            ))}
          </div>
        ))}
    </div>
  );
}
function Sectors({ ids, pair }) {
  return (
    <Panel icon={Timer} title="Sector times" extra={<small>SECONDS</small>}>
      <table>
        <thead>
          <tr>
            <th>Driver</th>
            <th>S1</th>
            <th>S2</th>
            <th>S3</th>
          </tr>
        </thead>
        <tbody>
          {pair.map((a, i) => (
            <tr key={i}>
              <td style={{ color: colors[i] }}>● {codes[ids[i]]}</td>
              {a[2].map((z, j) => (
                <td key={j} className={z < pair[1 - i][2][j] ? "best" : ""}>
                  {z.toFixed(3)}
                </td>
              ))}
            </tr>
          ))}
          <tr>
            <td>Delta</td>
            {pair[0][2].map((z, j) => (
              <td key={j}>{sign(z - pair[1][2][j])}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </Panel>
  );
}
function Channel({
  series,
  range,
  ticks,
  title,
  unit,
  pos,
  set,
  from,
  to,
  height,
  delta,
}) {
  let y = (v) => 4 + ((range[1] - v) / (range[1] - range[0])) * (height - 8),
    x = (i) => ((i - from) / (to - from)) * 900;
  return (
    <div className="channel">
      <div className="channelTitle">
        {title} <span>{unit}</span>
        {series.map((a, i) => (
          <b key={i} style={{ color: delta ? "#ce99ff" : colors[i] }}>
            {delta ? sign(a[pos]) : a[pos]}
          </b>
        ))}
      </div>
      <div
        className="plot"
        style={{ height }}
        onPointerMove={(e) => {
          if (e.pointerType === "touch") return;
          let r = e.currentTarget.getBoundingClientRect();
          set(
            clamp(
              Math.round(from + ((to - from) * (e.clientX - r.left)) / r.width),
              from,
              to,
            ),
          );
        }}
        onClick={(e) => {
          let r = e.currentTarget.getBoundingClientRect();
          set(
            Math.round(from + ((to - from) * (e.clientX - r.left)) / r.width),
          );
        }}
      >
        {ticks.map((v) => (
          <small key={v} style={{ top: y(v) }}>
            {v}
          </small>
        ))}
        <svg
          width="100%"
          height={height}
          viewBox={"0 0 900 " + height}
          preserveAspectRatio="none"
        >
          {ticks.map((v) => (
            <path
              key={v}
              d={"M0 " + y(v) + "h900"}
              stroke="#30343c"
              strokeDasharray="4 4"
            />
          ))}
          {series.map((a, i) => {
            let d = a
                .slice(from, to + 1)
                .map((v, j) => (j ? "L" : "M") + x(j + from) + "," + y(v))
                .join(""),
              c = delta ? "#be88ff" : colors[i];
            return (
              <g key={i}>
                <path d={d + "V" + height + "H0Z"} fill={c} opacity=".055" />
                <path
                  d={d}
                  stroke={c}
                  strokeWidth="1.9"
                  fill="none"
                  vectorEffect="non-scaling-stroke"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
        </svg>
        <div className="cursor" style={{ left: x(pos) / 9 + "%" }}>
          {series.map((a, i) => (
            <i
              key={i}
              style={{
                top: y(a[pos]),
                background: delta ? "#be88ff" : colors[i],
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
function Controls({ v, max, set, play, P, rate, R, label, step = 1 }) {
  return (
    <div className="controls">
      <button aria-label="Back" onClick={() => set(Math.max(0, v - step))}>
        <SkipBack />
      </button>
      <button
        className="play"
        aria-label={play ? "Pause" : "Play"}
        onClick={() => {
          if (v >= max) set(0);
          P(!play);
        }}
      >
        {play ? <Pause /> : <Play />}
      </button>
      <button aria-label="Forward" onClick={() => set(Math.min(max, v + step))}>
        <SkipForward />
      </button>
      <strong>{label}</strong>
      <input
        aria-label="Replay position"
        type="range"
        min={0}
        max={max}
        step="any"
        value={v}
        style={{ "--fill": (100 * v) / max + "%" }}
        onChange={(e) => set(+e.target.value)}
      />
      <Select
        label="Playback speed"
        value={rate}
        set={(x) => R(+x)}
        options={{ 1: "1×", 2: "2×", 4: "4×", 8: "8×" }}
      />
    </div>
  );
}
function usePlayer(max, start) {
  const [v, V] = use(start),
    [play, P] = use(false),
    [rate, R] = use(1);
  useEffect(() => {
    if (!play) return;
    let t = setInterval(() => V((z) => Math.min(max, z + rate * 0.05)), 50);
    return () => clearInterval(t);
  }, [play, rate, max]);
  useEffect(() => {
    if (v >= max) P(false);
  }, [v]);
  return { v, set: V, play, P, rate, R, max };
}
function Telemetry(props) {
  let { data, pair, ids, s } = props,
    a = pair[0],
    b = pair[1],
    player = usePlayer(a[1], a[3][215]),
    pos = clamp(
      a[3].findIndex((z) => z >= player.v),
      0,
      600,
    ),
    [zoom, Z] = use(1),
    [mode, M] = use("0"),
    [wide, W] = use(false);
  let [anchor, centerAt] = use(215),
    width = 600 / zoom,
    from = clamp(Math.round(anchor - width / 2), 0, 600 - width),
    to = from + width;
  useEffect(() => {
    if (pos < from || pos > to) centerAt(pos);
  }, [pos, from, to]);
  const set = (i) => {
    if (!player.play) player.set(a[3][clamp(i, 0, 600)]);
  };
  let delta = a[3].map((z, i) => z - b[3][i]),
    lim = Math.max(0.25, Math.ceil(Math.max(...delta.map(Math.abs)) * 4) / 4);
  return (
    <>
      <div className={"grid " + (wide ? "wide" : "")}>
        <Panel
          cls="graphs"
          icon={Activity}
          title="Telemetry comparison"
          extra={
            <div className="legend">
              {ids.map((n, i) => (
                <span key={n}>
                  <i style={{ background: colors[i] }} />
                  {codes[n]}
                </span>
              ))}
              <button
                title="Zoom in"
                disabled={zoom === 4}
                onClick={() => {
                  centerAt(pos);
                  Z(zoom * 2);
                }}
              >
                <ZoomIn />
              </button>
              <button
                title="Zoom out"
                disabled={zoom === 1}
                onClick={() => {
                  centerAt(pos);
                  Z(zoom / 2);
                }}
              >
                <ZoomOut />
              </button>
              <button title="Expand chart" onClick={() => W(!wide)}>
                {wide ? <Minimize /> : <Maximize />}
              </button>
            </div>
          }
        >
          <div className="plots">
            {[
              ["Speed", "km/h", [0, 360], [0, 100, 200, 300], 143],
              ["Throttle", "%", [0, 100], [0, 50, 100], 68],
              ["Brake", "%", [0, 100], [0, 100], 45],
              ["Gear", "", [0, 8], [0, 4, 8], 55],
              ["Time delta", "s", [-lim, lim], [-lim, 0, lim], 68],
            ].map(([title, unit, range, ticks, height], j) => (
              <Channel
                key={j}
                {...{ title, unit, range, ticks, height, pos, set, from, to }}
                delta={j === 4}
                series={j === 4 ? [delta] : pair.map((d) => d[4 + j])}
              />
            ))}
            <div className="axis">
              {Array.from({ length: 7 }, (_, i) => (
                <span key={i}>
                  {Math.round(((from + (i * width) / 6) * data.length) / 600)}
                </span>
              ))}
            </div>
            <center>
              Distance (m) · Delta {codes[ids[0]]} − {codes[ids[1]]}
            </center>
          </div>
        </Panel>
        {!wide && (
          <aside>
            <Panel
              icon={TrackIcon}
              title="Circuit map"
              extra={
                <Select
                  label="Map mode"
                  value={mode}
                  set={M}
                  options={["Speed", "Dominance"]}
                />
              }
            >
              <Circuit {...props} {...{ mode, pos, set }} />
              <div className="stats">
                {[
                  ["Distance", Math.round((pos * data.length) / 600), "m"],
                  [codes[ids[0]] + " speed", a[4][pos], "km/h"],
                  ["Lap delta", sign(delta[pos]), "s"],
                ].map(([l, v, u]) => (
                  <div key={l}>
                    <small>{l}</small>
                    <strong>
                      {v} <sub>{u}</sub>
                    </strong>
                  </div>
                ))}
              </div>
            </Panel>
            <Sectors {...props} />
          </aside>
        )}
      </div>
      <Controls {...player} label={fmt(player.v)} step={5} />
    </>
  );
}
function Replay(props) {
  let { data, ids, pair } = props;
  const times = data.times,
    win = Math.min(
      ...Object.values(times).map((t) => t[data.laps] || Infinity),
    ),
    finish = Math.max(...Object.values(times).flatMap((t) => Object.values(t))),
    player = usePlayer(finish, 0);
  let order = Object.entries(times)
    .map(([k, t]) => {
      let laps = [[0, 0], ...Object.entries(t).map(([l, x]) => [+l, x])],
        end = laps.findIndex(([l, x]) => x > player.v);
      let [l, a] = laps[end < 0 ? laps.length - 1 : end - 1],
        [m, b] = laps[end] || [l + 1, a + 90],
        progress = end < 0 ? l : l + ((player.v - a) / (b - a)) * (m - l);
      return { k, l, progress, a, t, out: end < 0 && a < win };
    })
    .sort(
      (a, b) => b.l - a.l || a.a - b.a || (a.t[1] || 1e6) - (b.t[1] || 1e6),
    );
  let leader = order[0],
    lap = Math.min(data.laps, leader.l + 1);
  return (
    <div className="grid">
      <div>
        <Panel
          icon={Play}
          title="Race replay"
          extra={
            <b>
              Lap {lap} / {data.laps}
            </b>
          }
        >
          <Circuit
            {...props}
            marks={ids.map((n, i) => [
              Math.round((order.find((d) => d.k === n).progress % 1) * 600),
              colors[i],
            ])}
          />
          <div className="stats">
            {ids.map((n, i) => (
              <strong style={{ color: colors[i] }} key={n}>
                P{order.findIndex((d) => d.k === n) + 1} · {codes[n]}
              </strong>
            ))}
          </div>
          <Controls {...player} step={90} label={fmt(player.v)} />
        </Panel>
        <p>
          Estimated positions between recorded lap crossings. Order updates at
          lap crossings. Before the first crossing, lap 1 order is shown. Gaps
          use the latest common lap. Session interruptions are included in
          elapsed time.
        </p>
      </div>
      <Panel icon={Flag} title="Timing tower">
        <table>
          <thead>
            <tr>
              <th>Pos</th>
              <th>Driver</th>
              <th>Gap</th>
              <th>Interval</th>
            </tr>
          </thead>
          <tbody>
            {order.map(({ k, l, a, out }, i) => {
              let gap = (x) =>
                !l || !x?.t[l]
                  ? "—"
                  : x.l > l && (player.v === finish || a < x.t[x.l - 1])
                    ? "+" + (x.l - l) + "L"
                    : a < x.t[l]
                      ? "—"
                      : sign(a - x.t[l]);
              return (
                <tr key={k} style={{ color: colors[ids.indexOf(k)] }}>
                  <td>{i + 1}</td>
                  <td>{codes[k] || k}</td>
                  <td>{out ? "OUT" : i ? gap(leader) : "Leader"}</td>
                  <td>{out ? "—" : gap(order[i - 1])}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
function Range({ label, v, set, min, max, unit = "" }) {
  return (
    <label className="range">
      {label}
      <b>
        {v}
        {unit}
      </b>
      <input
        aria-label={label}
        type="range"
        value={v}
        min={min}
        max={max}
        onChange={(e) => set(+e.target.value)}
      />
    </label>
  );
}
function Tyres({ data, ids }) {
  let ref = useRef(),
    [driver, F] = use("all");
  let traces = [],
    stats = ty.map((c, i) => {
      let rows = data.tyres.filter(
          (r) => r[1] === i && (driver === "all" || r[0] == driver),
        ),
        x = rows.map((r) => r[2]),
        y = rows.map((r) => r[3]);
      let avg = (a) => a.reduce((s, t) => s + t, 0) / a.length,
        m = avg(x),
        v = avg(y),
        slope =
          avg(x.map((z, j) => (z - m) * (y[j] - v))) /
          avg(x.map((z) => (z - m) ** 2));
      let jumps = rows
        .filter((r) => {
          let prev = rows.filter(
            (t) =>
              t[0] === r[0] && t[5] === r[5] && t[2] >= r[2] - 3 && t[2] < r[2],
          );
          return (
            r[2] >= 8 &&
            prev.length === 3 &&
            r[3] > avg(prev.map((z) => z[3])) + 1
          );
        })
        .map((r) => r[2]);
      if (x.length) {
        traces.push({
          x,
          y,
          text: rows.map((r) => codes[r[0]] + " · L" + r[4]),
          mode: "markers",
          marker: { color: tc[i], size: 5, opacity: 0.55 },
          name: c,
        });
        let xx = [Math.min(...x), Math.max(...x)];
        if (isFinite(slope))
          traces.push({
            x: xx,
            y: xx.map((z) => v + slope * (z - m)),
            mode: "lines",
            line: { color: tc[i] },
            name: c,
          });
      }
      return (
        <tr key={i}>
          <td style={{ color: tc[i] }}>{c}</td>
          <td>{x.length}</td>
          <td>{isFinite(slope) ? sign(slope) : "—"}</td>
          <td>{jumps.length ? "Age " + Math.min(...jumps) : "—"}</td>
        </tr>
      );
    });
  useEffect(() => {
    let el = ref.current;
    let draw = () =>
      window.Plotly.react(
        el,
        traces,
        {
          height: 310,
          margin: { l: 50, t: 18, r: 20, b: 48 },
          paper_bgcolor: "transparent",
          plot_bgcolor: "transparent",
          font: { color: "#adb6c2", family: "Barlow" },
          xaxis: { title: { text: "Tyre age (laps)" }, gridcolor: "#303640" },
          yaxis: { title: { text: "Lap time (s)" }, gridcolor: "#303640" },
          showlegend: false,
          annotations: traces.length
            ? []
            : [{ text: "No dry laps after filtering", showarrow: false }],
        },
        { responsive: true, displayModeBar: false },
      );
    if (window.Plotly) draw();
    else {
      let script = document.createElement("script");
      script.src = "plotly.js";
      script.onload = draw;
      document.head.append(script);
    }
    return () => window.Plotly?.purge(el);
  }, [driver]);
  return (
    <Panel
      icon={Disc3}
      title="Tyre degradation"
      extra={
        <Select
          label="Stint filter"
          options={{
            all: "All drivers",
            ...Object.fromEntries(ids.map((n) => [n, codes[n]])),
          }}
          value={driver}
          set={F}
        />
      }
    >
      <div ref={ref} />
      <table>
        <thead>
          <tr>
            <th>Tyre</th>
            <th>Laps</th>
            <th>s/lap</th>
            <th>Cliff alert</th>
          </tr>
        </thead>
        <tbody>{stats}</tbody>
      </table>
      <p>
        Raw pace trend includes fuel and traffic. Alert = first lap after age 7
        more than 1s slower than the previous three in a stint.
      </p>
    </Panel>
  );
}
function Strategy(props) {
  let { data, idx, model, ids } = props,
    N = data.laps;
  let [p, A] = use(23),
    [r, B] = use(16),
    [t, C] = use(35),
    [loss, L] = use(23),
    [seq, U] = use([1, 2, 0, 1, 2]),
    [age, G] = use(12),
    [lap, H] = use(24),
    [temp, K] = use(data.temp),
    [c, O] = use(1);
  let pred = (n, l, a, k) => {
    let f = [idx, a, k, 100 * (1 - l / N), temp, +n];
    function run(tree) {
      return typeof tree === "number"
        ? tree
        : run(tree[f[tree[0]] < tree[1] ? 2 : 3]);
    }
    return model.trees.reduce((s, z) => s + run(z), 90);
  };
  let totals = [
    [p, N],
    [r, t, N],
  ].map((ends, j) => {
    let start = 0,
      sum = loss * (ends.length - 1);
    ends.forEach((end, h) => {
      let k = seq[h + j * 2];
      for (let l = start + 1; l <= end; l++) {
        let age = l - start;
        sum +=
          pred(ids[j], l, age, k) +
          Math.max(0, age - [15, 24, 33][k]) ** 2 * 0.009;
      }
      start = end;
    });
    return sum;
  });
  let diff = totals[0] - totals[1];
  return (
    <div className="grid strategy">
      <aside>
        <Panel icon={GitCompareArrows} title="Pit strategy simulator">
          <div className="pad">
            {[0, 1].map((j) => (
              <div className="plan" key={j}>
                <strong style={{ color: colors[j] }}>
                  {codes[ids[j]]} · {j + 1} stop{j ? "s" : ""}{" "}
                  <b>{fmt(totals[j])}</b>
                </strong>
                <div className="row">
                  {(j ? [2, 3, 4] : [0, 1]).map((i) => (
                    <Select
                      key={i}
                      label={"Stint " + (i + 1)}
                      options={ty}
                      value={seq[i]}
                      set={(x) => U(seq.map((z, h) => (i === h ? +x : z)))}
                    />
                  ))}
                </div>
                {j ? (
                  <>
                    <Range
                      label="First stop"
                      min={2}
                      max={t - 1}
                      v={r}
                      set={B}
                    />
                    <Range
                      label="Second stop"
                      min={r + 1}
                      max={N - 1}
                      v={t}
                      set={C}
                    />
                  </>
                ) : (
                  <Range label="Pit lap" min={2} max={N - 1} v={p} set={A} />
                )}
              </div>
            ))}
            <Range
              label="Pit lane loss"
              unit=" s"
              min={15}
              max={35}
              v={loss}
              set={L}
            />
            <h3>
              {codes[ids[+(diff > 0)]]} ahead by {Math.abs(diff).toFixed(2)}s
            </h3>
            {r === p
              ? "Same first stop"
              : codes[ids[+(r < p)]] + " pits first · undercut attempt"}
            {(seq[0] === seq[1] || new Set(seq.slice(2)).size === 1) && (
              <p>
                Practice only · choose two different dry compounds for each
                driver.
              </p>
            )}
          </div>
          <p>
            Dry race scenario. XGBoost pace plus pit losses and an assumed wear
            penalty after 15 / 24 / 33 laps. No traffic, safety cars or standing
            start.
          </p>
        </Panel>
      </aside>
      <aside>
        <Tyres {...props} />
        <Panel
          icon={BrainCircuit}
          title="XGBoost lap prediction"
          extra={<b>{codes[ids[0]]}</b>}
        >
          <div className="pad">
            <div className="row">
              <Select
                label="Compound"
                options={ty}
                value={c}
                set={(x) => O(+x)}
              />
              <strong>{fmt(pred(ids[0], lap, age, c))}</strong>
            </div>
            <Range label="Target lap" min={1} max={N} v={lap} set={H} />
            <Range label="Tyre age" min={1} max={50} v={age} set={G} />
            <Range
              label="Track temperature · both tools"
              unit="°C"
              min={15}
              max={60}
              v={temp}
              set={K}
            />
          </div>
        </Panel>
      </aside>
    </div>
  );
}
function About({ model: m }) {
  return (
    <div className="grid">
      <Panel icon={Workflow} title="System architecture">
        <article>
          {[
            [
              "01   OpenF1 · 2024",
              "Six archived sessions across Monza, Silverstone and Suzuka. The comparison uses the quickest recorded complete sector set per driver, without a separate deleted-lap audit.",
            ],
            [
              "02   Python · Pandas · NumPy",
              "Integrate speed over time, normalize to track length and interpolate at 601 distance points. Brake is binary, not pressure. The map uses Verstappen’s XY trace. Dominance compares local speed.",
            ],
            [
              "03   XGBoost · offline training",
              "Exclude opening laps, stint boundaries, recorded caution windows and laps over 108% of session best. Dry compounds only. Race progress estimates fuel remaining. Unseen tyre or weather combinations are less reliable.",
            ],
            [
              "04   React · SVG · Plotly",
              "Static JSON snapshots and compact decision trees run locally. The replay interpolates lap progress, not GPS. Driver colors follow comparison slots.",
            ],
          ].map(([h, p]) => (
            <div key={h}>
              <h3>{h}</h3>
              <p>{p}</p>
            </div>
          ))}
          <a href="https://openf1.org/">Data · OpenF1 ↗</a> · Car images ·
          Formula1.com
        </article>
      </Panel>
      <Panel icon={BrainCircuit} title="Model evaluation">
        <div className="stats">
          {["mae", "rmse", "r2"].map((k) => (
            <div key={k}>
              <small>{k.toUpperCase()}</small>
              <strong>
                {m[k].toFixed(3)}
                {k === "r2" ? "" : "s"}
              </strong>
            </div>
          ))}
        </div>
        <article>
          Training on the first 80% of each race ({m.count} samples). Test on
          the final segment ({m.test} samples). Pooled metrics across three
          tracks, not validation on unseen races.
          <h3>Feature importance · gain</h3>
          {m.importance.map((v, i) => (
            <div key={i}>
              {
                [
                  "Circuit",
                  "Tyre age",
                  "Compound",
                  "Fuel proxy",
                  "Track temperature",
                  "Driver number",
                ][i]
              }{" "}
              · {(v * 100).toFixed(1)}%
              <div className="bar" style={{ width: 100 * v + "%" }} />
            </div>
          ))}
        </article>
      </Panel>
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
