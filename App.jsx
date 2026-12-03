import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./styles.css";

const Sec = ({ title, children }) => <section><h2>{title}</h2>{children}</section>;

const Photo = ({ p }) => <section className="wide"><img src={p.img} alt={p.name} /></section>;

function Levels({ p }) {
  const keys = Object.keys(p.levels);
  const [k, setK] = useState(keys[1]);
  return (
    <Sec title="Quel est votre niveau ?">
      <div className="seg">{keys.map(x => <button key={x} aria-pressed={x === k} onClick={() => setK(x)}>{x}</button>)}</div>
      <p>{p.levels[k]}</p>
    </Sec>
  );
}

function Hotspots({ p }) {
  const [cur, setCur] = useState(-1);
  const [tour, setTour] = useState(false);
  const [pos, setPos] = useState({ left: 0, top: 0 });
  const box = useRef(null);
  const card = useRef(null);
  useEffect(() => {
    if (!tour) return;
    const t = setInterval(() => setCur(c => (c + 1) % p.hot.length), 3200);
    return () => clearInterval(t);
  }, [tour, p.hot.length]);
  useLayoutEffect(() => {
    if (cur < 0 || !card.current) return;
    const W = box.current.offsetWidth, H = box.current.offsetHeight;
    const cw = card.current.offsetWidth, ch = card.current.offsetHeight;
    const h = p.hot[cur], px = h.x * W / 100, py = h.y * H / 100;
    const l = px > W / 2 ? px - cw - 24 : px + 24;
    setPos({ left: Math.max(8, Math.min(W - cw - 8, l)), top: Math.max(8, Math.min(H - ch - 8, py - ch / 2)) });
  }, [cur, p]);
  const pick = i => { setTour(false); setCur(i === cur ? -1 : i); };
  const h = p.hot[cur];
  return (
    <section className={"hs" + (cur >= 0 ? " dim" : "")} ref={box}>
      <img src={p.img} alt={p.name} onClick={() => { setTour(false); setCur(-1); }} />
      {p.hot.map((x, i) => (
        <button key={x.t} className="pin" aria-label={x.t} aria-expanded={i === cur}
          style={{ left: x.x + "%", top: x.y + "%", "--i": i }} onClick={() => pick(i)}>{i + 1}</button>
      ))}
      {h && <div className="card" role="status" ref={card} style={pos}><b>{h.t}</b>{h.d}</div>}
      <button className="tour" onClick={() => { if (!tour) setCur(0); setTour(t => !t); }}>{tour ? "❚❚ Pause" : "▶ Visite guidée"}</button>
    </section>
  );
}

const Specs = ({ p }) => (
  <Sec title="Fiche technique">
    <dl>{Object.entries(p.specs).map(([k, v]) => <><dt key={k}>{k}</dt><dd>{v}</dd></>)}</dl>
  </Sec>
);

function Size({ p }) {
  const [h, setH] = useState(175);
  const f = p.sizes.find(s => h >= s[1] && h <= s[2]);
  return (
    <Sec title="Trouver ma taille">
      <label>Votre taille : <b>{h}</b> cm<input type="range" min="155" max="200" value={h} onChange={e => setH(+e.target.value)} /></label>
      <p className="big">Taille {f ? f[0] : "?"}</p>
    </Sec>
  );
}

function Gear({ p }) {
  const [ch, setCh] = useState(p.chainrings[1]);
  const [cad, setCad] = useState(85);
  const v = cog => (cad * (ch / cog) * 2.15 * 60 / 1000).toFixed(1);
  return (
    <Sec title="Simulateur de vitesse">
      <label>Plateau <select value={ch} onChange={e => setCh(+e.target.value)}>{p.chainrings.map(c => <option key={c}>{c}</option>)}</select> dents</label>
      <label><br />Cadence : <b>{cad}</b> tr/min<input type="range" min="50" max="120" value={cad} onChange={e => setCad(+e.target.value)} /></label>
      <div className="row">
        <div><span className="big">{v(p.cassette[1])}</span> km/h<br />plus petit braquet</div>
        <div><span className="big">{v(p.cassette[0])}</span> km/h<br />plus grand braquet</div>
      </div>
    </Sec>
  );
}

function Colors({ p }) {
  const [i, setI] = useState(0);
  return (
    <Sec title="Choisissez votre couleur">
      <div className="sw">{p.colors.map((c, j) => <button key={c[0]} aria-label={c[0]} aria-pressed={i === j} style={{ background: c[1] }} onClick={() => setI(j)} />)}</div>
      <svg viewBox="0 0 120 150" width="160" role="img" aria-label="Chaussette">
        <path fill={p.colors[i][1]} d="M40 10h40v70l30 30c8 10 4 30-12 30H50c-14 0-22-14-14-26l4-6z" />
      </svg>
      <p>{p.colors[i][0]}</p>
    </Sec>
  );
}

function Shoe({ p }) {
  const [s, setS] = useState(p.shoes[0][1]);
  return (
    <Sec title="Quelle pointure ?">
      <select value={s} onChange={e => setS(e.target.value)}>{p.shoes.map(x => <option key={x[1]} value={x[1]}>{x[0]}</option>)}</select>
      <p className="big">Taille {s}</p>
    </Sec>
  );
}

function Story({ p }) {
  const [km, setKm] = useState(0);
  const line = [...p.story].reverse().find(x => km >= x[0])[1];
  return (
    <Sec title="Vos pieds après…">
      <label><b>{km}</b> km de marche<input type="range" min="0" max="25" value={km} onChange={e => setKm(+e.target.value)} /></label>
      <p style={{ font: "500 1.3rem var(--display)" }}>{line}</p>
    </Sec>
  );
}

const Care = ({ p }) => <Sec title="Entretien"><ul>{p.care.map(c => <li key={c}>{c}</li>)}</ul></Sec>;

const MODULES = { hotspots: Hotspots, photo: Photo, levels: Levels, specs: Specs, size: Size, gear: Gear, colors: Colors, shoe: Shoe, story: Story, care: Care };

export default function App() {
  const [items, setItems] = useState([]);
  const [i, setI] = useState(0);
  const [out, setOut] = useState(false);
  useEffect(() => { fetch("/api/products").then(r => r.json()).then(setItems); }, []);
  const p = items[i];
  useEffect(() => { if (p) document.body.dataset.p = p.profile; }, [p]);
  const pick = n => { setOut(true); setTimeout(() => { setI(n); setOut(false); }, 300); };
  if (!p) return <main>Chargement…</main>;
  return (
    <>
      <header>{items.map((x, n) => <button key={x.id} aria-pressed={n === i} onClick={() => pick(n)}>{x.name}</button>)}</header>
      <main className={out ? "out" : ""}>
        <div className="hero"><h1>{p.name}</h1><p className="tag">{p.tagline}</p><div className="price">{p.price}</div></div>
        <div className="mods" key={p.id}>{p.modules.map(m => { const C = MODULES[m]; return <C key={m} p={p} />; })}</div>
      </main>
    </>
  );
}
