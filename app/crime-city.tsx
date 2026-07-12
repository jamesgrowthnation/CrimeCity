"use client";

import { useEffect, useMemo, useState } from "react";

type SeatType = "human" | "bot";
type ActionId = "claim" | "recruit" | "racket" | "rally" | "laylow";

type Crew = {
  id: number;
  name: string;
  motto: string;
  color: string;
  tint: string;
  seat: SeatType;
  cash: number;
  members: number;
  heat: number;
  morale: number;
  notoriety: number;
  blocks: number;
};

type Block = {
  id: number;
  x: number;
  y: number;
  owner: number | null;
  value: number;
  district: string;
  building: string;
};

type GameState = {
  size: number;
  blocks: Block[];
  crews: Crew[];
  activeCrew: number;
  round: number;
  log: string[];
  winner: number | null;
};

type GameResult = {
  id: string;
  finishedAt: string;
  citySize: number;
  round: number;
  winnerId: number;
  victory: "Turf control" | "Notoriety";
  positions: Array<Pick<Crew, "id" | "name" | "color" | "seat" | "blocks" | "notoriety" | "cash" | "members">>;
};

const HISTORY_KEY = "crimecity-game-history-v1";

const CREW_BASE = [
  { name: "Red Crowns", motto: "Rule by reputation", color: "#ff3b3b", tint: "255,59,59" },
  { name: "Glass Tigers", motto: "Quiet. Fast. Final.", color: "#25d6e8", tint: "37,214,232" },
  { name: "Gold Saints", motto: "Every favor has a price", color: "#f0ad3d", tint: "240,173,61" },
  { name: "Violet Hand", motto: "Information owns the street", color: "#aa7cff", tint: "170,124,255" },
  { name: "Iron Foxes", motto: "Take ground, keep ground", color: "#58d68d", tint: "88,214,141" },
  { name: "Blue Razors", motto: "Cold plans, clean exits", color: "#4f8cff", tint: "79,140,255" },
];

const DISTRICTS = ["The Narrows", "South Market", "Foundry", "Canal Ward", "Old Station", "Highline"];
const BUILDINGS = ["Tenements", "Warehouse", "Night Market", "Garage", "Club", "Offices"];

const ACTIONS: { id: ActionId; label: string; hint: string; needsTarget?: boolean }[] = [
  { id: "claim", label: "Claim block", hint: "Expand into adjacent turf", needsTarget: true },
  { id: "recruit", label: "Recruit", hint: "Add 3–6 crew for $120" },
  { id: "racket", label: "Run rackets", hint: "Cash out your controlled blocks" },
  { id: "rally", label: "Rally crew", hint: "Spend $90 to restore morale" },
  { id: "laylow", label: "Lay low", hint: "Reduce heat and notoriety" },
];

function seededValue(id: number, salt: number) {
  const x = Math.sin(id * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createGame(size: number, seats: SeatType[]): GameState {
  const starts = [
    [0, 0],
    [size - 1, size - 1],
    [size - 1, 0],
    [0, size - 1],
    [Math.floor(size / 2), 0],
    [Math.floor(size / 2), size - 1],
  ];
  const crews = CREW_BASE.map((crew, id) => ({
    ...crew,
    id,
    seat: seats[id] ?? "bot",
    cash: 520,
    members: 12,
    heat: 8,
    morale: 72,
    notoriety: 10,
    blocks: 1,
  }));
  const blocks: Block[] = [];
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const id = y * size + x;
      const startOwner = starts.findIndex(([sx, sy]) => sx === x && sy === y);
      blocks.push({
        id,
        x,
        y,
        owner: startOwner >= 0 ? startOwner : null,
        value: 35 + Math.floor(seededValue(id, size) * 66),
        district: DISTRICTS[(x + Math.floor(y / 2)) % DISTRICTS.length],
        building: BUILDINGS[Math.floor(seededValue(id, 9) * BUILDINGS.length)],
      });
    }
  }
  return {
    size,
    blocks,
    crews,
    activeCrew: 0,
    round: 1,
    log: ["Six crews enter the city. No block stays neutral for long."],
    winner: null,
  };
}

function adjacentIds(block: Block, size: number) {
  const ids: number[] = [];
  if (block.x > 0) ids.push(block.id - 1);
  if (block.x < size - 1) ids.push(block.id + 1);
  if (block.y > 0) ids.push(block.id - size);
  if (block.y < size - 1) ids.push(block.id + size);
  return ids;
}

function claimableBlocks(state: GameState, crewId: number) {
  const owned = state.blocks.filter((block) => block.owner === crewId);
  const ids = new Set<number>();
  owned.forEach((block) => {
    adjacentIds(block, state.size).forEach((id) => {
      if (state.blocks[id].owner !== crewId) ids.add(id);
    });
  });
  return [...ids];
}

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function resolveAction(state: GameState, action: ActionId, targetId?: number): GameState {
  if (state.winner !== null) return state;
  const crews = state.crews.map((crew) => ({ ...crew }));
  const blocks = state.blocks.map((block) => ({ ...block }));
  const crew = crews[state.activeCrew];
  let report = "";

  if (action === "recruit") {
    if (crew.cash < 120) {
      report = `${crew.name} came up short on recruitment cash.`;
    } else {
      const gain = 3 + Math.floor(Math.random() * 4);
      crew.cash -= 120;
      crew.members += gain;
      crew.heat = clamp(crew.heat + 3);
      crew.morale = clamp(crew.morale + 2);
      report = `${crew.name} recruited ${gain} new operators.`;
    }
  }

  if (action === "racket") {
    const income = blocks
      .filter((block) => block.owner === crew.id)
      .reduce((sum, block) => sum + block.value, 0);
    crew.cash += income;
    crew.heat = clamp(crew.heat + Math.max(4, Math.ceil(crew.blocks * 1.5)));
    crew.notoriety = clamp(crew.notoriety + 4);
    report = `${crew.name} collected $${income} across ${crew.blocks} block${crew.blocks === 1 ? "" : "s"}.`;
  }

  if (action === "rally") {
    if (crew.cash < 90) {
      report = `${crew.name} could not afford to rally the crew.`;
    } else {
      crew.cash -= 90;
      crew.morale = clamp(crew.morale + 16);
      report = `${crew.name} threw a back-room party. Morale is up.`;
    }
  }

  if (action === "laylow") {
    const heatDrop = 14 + Math.floor(Math.random() * 8);
    crew.heat = clamp(crew.heat - heatDrop);
    crew.notoriety = clamp(crew.notoriety - 2);
    crew.cash += 30;
    report = `${crew.name} went quiet and shed ${heatDrop} heat.`;
  }

  if (action === "claim" && targetId !== undefined) {
    const target = blocks[targetId];
    const valid = claimableBlocks(state, crew.id).includes(targetId);
    if (!valid) {
      report = `${crew.name} could not reach that block.`;
    } else if (crew.members < 4) {
      report = `${crew.name} lacks the people to push into new turf.`;
    } else {
      const defender = target.owner === null ? null : crews[target.owner];
      const attack = crew.members * (0.65 + crew.morale / 180) + Math.random() * 15;
      const defence = defender
        ? defender.members * (0.45 + defender.morale / 220) + target.value / 8 + Math.random() * 14
        : target.value / 6 + Math.random() * 10;
      crew.heat = clamp(crew.heat + 7);
      if (attack >= defence) {
        if (defender) {
          defender.blocks = Math.max(0, defender.blocks - 1);
          defender.members = Math.max(3, defender.members - 2);
          defender.morale = clamp(defender.morale - 8);
        }
        target.owner = crew.id;
        crew.blocks += 1;
        crew.members = Math.max(3, crew.members - 1);
        crew.notoriety = clamp(crew.notoriety + (defender ? 9 : 5));
        report = defender
          ? `${crew.name} forced ${defender.name} out of ${target.district}.`
          : `${crew.name} took a ${target.building.toLowerCase()} block in ${target.district}.`;
      } else {
        crew.members = Math.max(3, crew.members - 2);
        crew.morale = clamp(crew.morale - 6);
        report = `${crew.name} was turned back at ${target.district}.`;
      }
    }
  }

  const nextCrew = (state.activeCrew + 1) % crews.length;
  let round = state.round;
  if (nextCrew === 0) {
    round += 1;
    crews.forEach((c) => {
      const passive = blocks.filter((block) => block.owner === c.id).reduce((sum, block) => sum + Math.round(block.value * 0.3), 0);
      const upkeep = Math.ceil(c.members * 4.5);
      c.cash = Math.max(0, c.cash + passive - upkeep);
      c.morale = clamp(c.morale - (c.cash === 0 ? 8 : 2));
      c.heat = clamp(c.heat - 2);
    });
  }

  const targetBlocks = Math.max(7, Math.ceil(blocks.length * 0.28));
  const winner = crews.find((c) => c.blocks >= targetBlocks || c.notoriety >= 100)?.id ?? null;
  if (winner !== null) report = `${crews[winner].name} controls the city.`;

  return {
    ...state,
    blocks,
    crews,
    activeCrew: nextCrew,
    round,
    winner,
    log: [report, ...state.log].filter(Boolean).slice(0, 8),
  };
}

function chooseBotMove(state: GameState): { action: ActionId; target?: number } {
  const crew = state.crews[state.activeCrew];
  const targets = claimableBlocks(state, crew.id);
  if (crew.heat > 66) return { action: "laylow" };
  if (crew.morale < 42 && crew.cash >= 90) return { action: "rally" };
  if (crew.members < 9 && crew.cash >= 120) return { action: "recruit" };
  if (targets.length && crew.members >= 4 && Math.random() > 0.22) {
    const ranked = [...targets].sort((a, b) => {
      const aEnemy = state.blocks[a].owner === null ? 0 : 30;
      const bEnemy = state.blocks[b].owner === null ? 0 : 30;
      return state.blocks[b].value - bEnemy - (state.blocks[a].value - aEnemy);
    });
    return { action: "claim", target: ranked[0] };
  }
  return { action: "racket" };
}

function CrewMark({ crew, compact = false }: { crew: Crew; compact?: boolean }) {
  return (
    <span className={`crew-mark ${compact ? "compact" : ""}`} style={{ "--crew": crew.color } as React.CSSProperties}>
      {crew.id + 1}
    </span>
  );
}

export default function CrimeCity() {
  const [screen, setScreen] = useState<"home" | "setup" | "game" | "history">("home");
  const [citySize, setCitySize] = useState(8);
  const [seats, setSeats] = useState<SeatType[]>(["human", "bot", "bot", "bot", "bot", "bot"]);
  const [game, setGame] = useState<GameState | null>(null);
  const [selectedAction, setSelectedAction] = useState<ActionId>("claim");
  const [selectedBlock, setSelectedBlock] = useState<number | null>(null);
  const [botAuto, setBotAuto] = useState(true);
  const [showRules, setShowRules] = useState(false);
  const [history, setHistory] = useState<GameResult[]>([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(HISTORY_KEY);
      if (saved) setHistory(JSON.parse(saved));
    } catch {
      // A blocked storage setting should never stop the game itself.
    }
  }, []);

  useEffect(() => {
    if (!game || game.winner === null) return;
    const resultId = `${game.size}-${game.round}-${game.winner}-${game.log[0]}`;
    setHistory((current) => {
      if (current.some((result) => result.id === resultId)) return current;
      const winner = game.crews[game.winner];
      const positions = [...game.crews]
        .sort((a, b) => b.blocks - a.blocks || b.notoriety - a.notoriety || b.cash - a.cash)
        .map(({ id, name, color, seat, blocks, notoriety, cash, members }) => ({ id, name, color, seat, blocks, notoriety, cash, members }));
      const next: GameResult[] = [{
        id: resultId,
        finishedAt: new Date().toISOString(),
        citySize: game.size,
        round: game.round,
        winnerId: game.winner,
        victory: winner.blocks >= Math.max(7, Math.ceil(game.blocks.length * 0.28)) ? "Turf control" : "Notoriety",
        positions,
      }, ...current].slice(0, 50);
      try { window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, [game]);

  const active = game ? game.crews[game.activeCrew] : null;
  const claimable = useMemo(() => (game ? new Set(claimableBlocks(game, game.activeCrew)) : new Set<number>()), [game]);

  useEffect(() => {
    if (!game || screen !== "game" || game.winner !== null || !botAuto) return;
    const current = game.crews[game.activeCrew];
    if (current.seat !== "bot") return;
    const timer = window.setTimeout(() => {
      const move = chooseBotMove(game);
      setGame((latest) => (latest ? resolveAction(latest, move.action, move.target) : latest));
      setSelectedBlock(null);
    }, 620);
    return () => window.clearTimeout(timer);
  }, [game, screen, botAuto]);

  function startGame() {
    setGame(createGame(citySize, seats));
    setSelectedAction("claim");
    setSelectedBlock(null);
    setScreen("game");
  }

  function executeHumanAction() {
    if (!game || !active || active.seat !== "human") return;
    const needsTarget = selectedAction === "claim";
    if (needsTarget && selectedBlock === null) return;
    setGame(resolveAction(game, selectedAction, selectedBlock ?? undefined));
    setSelectedBlock(null);
  }

  function toggleSeat(id: number) {
    setSeats((current) => current.map((seat, index) => (index === id ? (seat === "human" ? "bot" : "human") : seat)));
  }

  if (screen === "game" && game) {
    const targetBlocks = Math.max(7, Math.ceil(game.blocks.length * 0.28));
    return (
      <main className="game-shell">
        <header className="game-header">
          <button className="wordmark" onClick={() => setScreen("home")} aria-label="Return to CrimeCity home">CRIMECITY</button>
          <div className="round-chip"><span>City</span>{game.size}×{game.size}<i /> <span>Round</span>{game.round}</div>
          <div className="game-header-actions">
            <button className="quiet-button" onClick={() => setScreen("history")}>History</button>
            <button className="quiet-button" onClick={() => setShowRules(true)}>Rules</button>
            <button className="quiet-button" onClick={() => setScreen("setup")}>New city</button>
          </div>
        </header>

        <section className="game-layout">
          <aside className="game-sidebar left-sidebar">
            <div className="panel-heading"><span>City standings</span><b>First to {targetBlocks}</b></div>
            <div className="standings-list">
              {[...game.crews].sort((a, b) => b.blocks - a.blocks || b.notoriety - a.notoriety).map((crew) => (
                <article className={`standing ${crew.id === game.activeCrew ? "active" : ""}`} key={crew.id} style={{ "--crew": crew.color, "--crew-rgb": crew.tint } as React.CSSProperties}>
                  <CrewMark crew={crew} compact />
                  <div><strong>{crew.name}</strong><small>{crew.seat} · {crew.members} crew</small></div>
                  <div className="standing-score"><b>{crew.blocks}</b><small>blocks</small></div>
                </article>
              ))}
            </div>
            <div className="intel-panel">
              <div className="panel-heading"><span>Street wire</span><b>Live</b></div>
              <div className="log-list">
                {game.log.map((item, i) => <p key={`${item}-${i}`}><span>{String(i + 1).padStart(2, "0")}</span>{item}</p>)}
              </div>
            </div>
          </aside>

          <section className="board-stage">
            <div className="board-toolbar">
              <div>
                <span>Active crew</span>
                <strong style={{ color: active?.color }}>{active?.name}</strong>
              </div>
              <div className="turn-state">
                <span className={`status-dot ${active?.seat}`} />
                {game.winner !== null ? "City decided" : active?.seat === "bot" ? (botAuto ? "Bot calculating…" : "Bot paused") : "Awaiting your order"}
              </div>
            </div>

            <div className="city-wrap">
              <div className="coordinate top-coordinate">{Array.from({ length: game.size }, (_, i) => <span key={i}>{String.fromCharCode(65 + i)}</span>)}</div>
              <div className="coordinate side-coordinate">{Array.from({ length: game.size }, (_, i) => <span key={i}>{i + 1}</span>)}</div>
              <div className="city-grid" style={{ gridTemplateColumns: `repeat(${game.size}, 1fr)`, gridTemplateRows: `repeat(${game.size}, 1fr)` }}>
                {game.blocks.map((block) => {
                  const owner = block.owner === null ? null : game.crews[block.owner];
                  const canClaim = active?.seat === "human" && selectedAction === "claim" && claimable.has(block.id);
                  const selected = selectedBlock === block.id;
                  return (
                    <button
                      key={block.id}
                      className={`city-block ${owner ? "owned" : "neutral"} ${canClaim ? "claimable" : ""} ${selected ? "selected" : ""}`}
                      style={{
                        "--owner": owner?.color ?? "#343c43",
                        "--owner-rgb": owner?.tint ?? "52,60,67",
                        "--h": `${22 + Math.floor(seededValue(block.id, 21) * 48)}%`,
                      } as React.CSSProperties}
                      onClick={() => canClaim && setSelectedBlock(block.id)}
                      aria-label={`${block.district}, ${block.building}, ${owner ? `controlled by ${owner.name}` : "neutral"}, value $${block.value}`}
                    >
                      <i className="building one" /><i className="building two" /><i className="building three" />
                      {owner && <span className="owner-pip">{owner.id + 1}</span>}
                      <span className="block-tooltip"><b>{block.district}</b>{block.building}<em>${block.value}/turn</em></span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="board-legend"><span><i className="legend-box neutral" />Neutral</span><span><i className="legend-box available" />Available target</span><span>Hover a block for intelligence</span></div>
          </section>

          <aside className="game-sidebar action-sidebar">
            <div className="active-card" style={{ "--crew": active?.color, "--crew-rgb": active?.tint } as React.CSSProperties}>
              {active && <CrewMark crew={active} />}
              <div><span>{active?.seat} seat · crew {active ? active.id + 1 : ""}</span><h2>{active?.name}</h2><p>{active?.motto}</p></div>
            </div>
            <div className="metrics-grid">
              <div><span>Cash</span><strong>${active?.cash.toLocaleString()}</strong></div>
              <div><span>Crew</span><strong>{active?.members}</strong></div>
              <div><span>Heat</span><strong>{active?.heat}%</strong><i><b style={{ width: `${active?.heat}%` }} /></i></div>
              <div><span>Morale</span><strong>{active?.morale}%</strong><i><b style={{ width: `${active?.morale}%` }} /></i></div>
              <div><span>Notoriety</span><strong>{active?.notoriety}</strong></div>
              <div><span>Turf</span><strong>{active?.blocks}/{targetBlocks}</strong></div>
            </div>

            {game.winner !== null ? (
              <div className="winner-panel" style={{ "--crew": game.crews[game.winner].color } as React.CSSProperties}>
                <span>City claimed</span>
                <h2>{game.crews[game.winner].name} wins</h2>
                <p>They built the city&apos;s dominant network of turf and influence.</p>
                <button className="primary-button" onClick={() => setScreen("setup")}>Start another city <span>→</span></button>
              </div>
            ) : active?.seat === "human" ? (
              <div className="orders-panel">
                <div className="panel-heading"><span>Issue one order</span><b>{selectedAction === "claim" ? "Select turf" : "Ready"}</b></div>
                <div className="action-list">
                  {ACTIONS.map((action) => (
                    <button key={action.id} className={selectedAction === action.id ? "selected" : ""} onClick={() => { setSelectedAction(action.id); setSelectedBlock(null); }}>
                      <span>{action.label}</span><small>{action.hint}</small><i />
                    </button>
                  ))}
                </div>
                <button className="primary-button resolve-button" onClick={executeHumanAction} disabled={selectedAction === "claim" && selectedBlock === null}>
                  {selectedAction === "claim" && selectedBlock === null ? "Select an outlined block" : "Resolve order"}<span>→</span>
                </button>
              </div>
            ) : (
              <div className="bot-panel">
                <span className="bot-icon">BOT</span>
                <h3>{botAuto ? "Planning the next move" : "Autoplay paused"}</h3>
                <p>Bots weigh turf value, crew strength, heat and morale before acting.</p>
                <button className="primary-button" onClick={() => setBotAuto((value) => !value)}>{botAuto ? "Pause autoplay" : "Resume autoplay"}<span>{botAuto ? "Ⅱ" : "▶"}</span></button>
              </div>
            )}
          </aside>
        </section>
        {showRules && <RulesModal onClose={() => setShowRules(false)} />}
      </main>
    );
  }

  return (
    <main className="site-shell">
      <header className="site-header">
        <button className="wordmark" onClick={() => setScreen("home")}>CRIMECITY</button>
        <nav aria-label="Main navigation">
          <button className={screen === "home" ? "active" : ""} onClick={() => setScreen("home")}>Game</button>
          <button className={screen === "history" ? "active" : ""} onClick={() => setScreen("history")}>History</button>
          <button onClick={() => document.getElementById("how")?.scrollIntoView({ behavior: "smooth" })}>How it plays</button>
          <button onClick={() => document.getElementById("crews")?.scrollIntoView({ behavior: "smooth" })}>Crews</button>
        </nav>
        <button className="outline-button" onClick={() => setScreen("setup")}>Start city</button>
      </header>

      {screen === "setup" ? (
        <SetupScreen citySize={citySize} setCitySize={setCitySize} seats={seats} toggleSeat={toggleSeat} onStart={startGame} onBack={() => setScreen("home")} />
      ) : screen === "history" ? (
        <HistoryScreen history={history} onBack={() => setScreen(game ? "game" : "home")} onNewGame={() => setScreen("setup")} />
      ) : (
        <>
          <section className="hero">
            <div className="hero-copy">
              <span className="eyebrow">Six crews. One city.</span>
              <h1>The city is<br />yours to take.</h1>
              <p>Recruit your crew, seize the blocks and run the rackets in a tactical strategy game built for humans, bots—or both.</p>
              <div className="hero-actions">
                <button className="primary-button hero-primary" onClick={() => setScreen("setup")}>Start a new city <span>→</span></button>
                <button className="text-button" onClick={() => document.getElementById("how")?.scrollIntoView({ behavior: "smooth" })}>How it plays <span>→</span></button>
              </div>
              <div className="hero-chips"><span><i>6</i> crews</span><span><i>H+B</i> human + bot</span><span><i>▦</i> custom blocks</span></div>
            </div>
            <div className="hero-art" aria-label="Isometric CrimeCity tactical board">
              {/* Generated game art is intentionally rendered as a native responsive image. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/crimecity-board.png" alt="An isometric dark city divided between six rival crews" />
              <div className="art-scanline" />
            </div>
            <div className="hero-metrics">
              <article><span>Turf</span><div className="mini-map">{Array.from({ length: 28 }, (_, i) => <i key={i} className={i < 9 ? "red" : i > 18 ? "cyan" : "empty"} />)}</div><p><b>42%</b> contested city blocks</p></article>
              <article><span>Heat</span><div className="heat-meter"><i /><i /><i /><i /><i /><i /><i /><i /></div><p><b>6 / 10</b> pressure rising</p></article>
              <article><span>Morale</span><div className="morale-ring"><b>72%</b></div><p>Keep your crew loyal, paid and ready.</p></article>
            </div>
          </section>

          <section className="how-section" id="how">
            <div className="section-kicker"><span>01</span> How it plays</div>
            <div className="section-heading"><h2>One order.<br />Then the city answers.</h2><p>The original postal-game tension, rebuilt for a fast browser session. Every crew makes one consequential move before the next round begins.</p></div>
            <div className="step-grid">
              <article><b>01</b><h3>Build your crew</h3><p>Recruit operators, raise morale and turn modest street income into a force that can hold ground.</p></article>
              <article><b>02</b><h3>Read the map</h3><p>Every adjacent block has a different value. Expand into easy ground or challenge a rival&apos;s key racket.</p></article>
              <article><b>03</b><h3>Manage the heat</h3><p>Fast money attracts attention. Push too hard and your strongest turn may become a forced retreat.</p></article>
              <article><b>04</b><h3>Own the city</h3><p>Control 28% of the blocks or drive notoriety to 100 before another crew does.</p></article>
            </div>
          </section>

          <section className="crews-section" id="crews">
            <div className="section-kicker"><span>02</span> Meet the crews</div>
            <div className="crew-showcase">
              {CREW_BASE.map((crew, id) => (
                <article key={crew.name} style={{ "--crew": crew.color, "--crew-rgb": crew.tint } as React.CSSProperties}>
                  <CrewMark crew={{ ...crew, id, seat: "bot", cash: 0, members: 0, heat: 0, morale: 0, notoriety: 0, blocks: 0 }} />
                  <span>Crew {String(id + 1).padStart(2, "0")}</span><h3>{crew.name}</h3><p>{crew.motto}</p>
                </article>
              ))}
            </div>
            <button className="primary-button centered-cta" onClick={() => setScreen("setup")}>Choose your city <span>→</span></button>
          </section>

          <footer><button className="wordmark" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>CRIMECITY</button><p>An original browser strategy game inspired by the diplomacy and uncertainty of classic play-by-mail worlds.</p><button className="text-button" onClick={() => setShowRules(true)}>Read the rules →</button></footer>
        </>
      )}
      {showRules && <RulesModal onClose={() => setShowRules(false)} />}
    </main>
  );
}

function HistoryScreen({ history, onBack, onNewGame }: { history: GameResult[]; onBack: () => void; onNewGame: () => void }) {
  return (
    <section className="history-screen">
      <button className="back-button" onClick={onBack}>← Back</button>
      <div className="history-heading">
        <div><span>City archive</span><h1>Games won.<br />Positions settled.</h1></div>
        <p>Every completed city is recorded on this device, including the winning crew and the final order of all six rivals.</p>
      </div>
      {history.length === 0 ? (
        <div className="history-empty"><span>00</span><h2>No city has fallen yet.</h2><p>Complete a game and its final standings will appear here.</p><button className="primary-button" onClick={onNewGame}>Start a city <span>→</span></button></div>
      ) : (
        <div className="history-list">
          {history.map((result, gameIndex) => {
            const winner = result.positions.find((crew) => crew.id === result.winnerId)!;
            return (
              <article className="history-card" key={result.id}>
                <header><span>Game {String(history.length - gameIndex).padStart(2, "0")}</span><time>{new Date(result.finishedAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</time><b>{result.citySize}×{result.citySize} · Round {result.round}</b></header>
                <div className="history-winner" style={{ "--crew": winner.color } as React.CSSProperties}><CrewMark crew={{ ...winner, tint: "", motto: "", heat: 0, morale: 0 }} /><div><span>Winner · {result.victory}</span><h2>{winner.name}</h2><p>{winner.blocks} blocks · {winner.notoriety} notoriety</p></div></div>
                <div className="history-positions">
                  {result.positions.map((crew, index) => <div key={crew.id} style={{ "--crew": crew.color } as React.CSSProperties}><strong>{index + 1}</strong><i /><span><b>{crew.name}</b><small>{crew.seat}</small></span><em>{crew.blocks} blocks</em><em>{crew.notoriety} notoriety</em><em>${crew.cash.toLocaleString()}</em></div>)}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function SetupScreen({ citySize, setCitySize, seats, toggleSeat, onStart, onBack }: { citySize: number; setCitySize: (size: number) => void; seats: SeatType[]; toggleSeat: (id: number) => void; onStart: () => void; onBack: () => void }) {
  const humanCount = seats.filter((seat) => seat === "human").length;
  return (
    <section className="setup-screen">
      <button className="back-button" onClick={onBack}>← Back to overview</button>
      <div className="setup-heading"><span>City configuration</span><h1>Set the board.<br />Choose the players.</h1><p>Every game has exactly six crews. Put a human behind any seat or let the bots fight the whole city out.</p></div>
      <div className="setup-layout">
        <section className="setup-panel city-size-panel">
          <div className="setup-panel-title"><span>01</span><div><h2>City size</h2><p>{citySize * citySize} playable blocks</p></div></div>
          <div className="size-options">
            {[6, 8, 10, 12].map((size) => <button className={citySize === size ? "active" : ""} key={size} onClick={() => setCitySize(size)}><i className={`size-icon size-${size}`} /> <b>{size}×{size}</b><span>{size === 6 ? "Quick" : size === 8 ? "Standard" : size === 10 ? "Long" : "Empire"}</span></button>)}
          </div>
          <label className="size-slider"><span>Blocks per side</span><b>{citySize}</b><input type="range" min="6" max="12" step="1" value={citySize} onChange={(event) => setCitySize(Number(event.target.value))} /></label>
          <div className="map-preview" style={{ gridTemplateColumns: `repeat(${citySize}, 1fr)` }}>{Array.from({ length: citySize * citySize }, (_, i) => <i key={i} className={i === 0 ? "c1" : i === citySize - 1 ? "c3" : i === citySize * (citySize - 1) ? "c4" : i === citySize * citySize - 1 ? "c2" : i === Math.floor(citySize / 2) ? "c5" : i === citySize * (citySize - 1) + Math.floor(citySize / 2) ? "c6" : ""} />)}</div>
        </section>
        <section className="setup-panel seats-panel">
          <div className="setup-panel-title"><span>02</span><div><h2>Six crew seats</h2><p>{humanCount === 0 ? "Full bot simulation" : `${humanCount} human ${humanCount === 1 ? "player" : "players"}`}</p></div></div>
          <div className="seat-list">
            {CREW_BASE.map((crew, id) => (
              <button key={crew.name} className={seats[id] === "human" ? "human" : "bot"} onClick={() => toggleSeat(id)} style={{ "--crew": crew.color, "--crew-rgb": crew.tint } as React.CSSProperties}>
                <CrewMark crew={{ ...crew, id, seat: seats[id], cash: 0, members: 0, heat: 0, morale: 0, notoriety: 0, blocks: 0 }} compact />
                <span><b>{crew.name}</b><small>{crew.motto}</small></span>
                <em>{seats[id] === "human" ? "Human" : "Bot"}</em>
              </button>
            ))}
          </div>
        </section>
      </div>
      <div className="setup-summary"><div><span>Game profile</span><p><b>{citySize * citySize}</b> blocks · <b>6</b> crews · <b>{humanCount}</b> human · <b>{6 - humanCount}</b> bot</p></div><button className="primary-button" onClick={onStart}>Build this city <span>→</span></button></div>
    </section>
  );
}

function RulesModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="CrimeCity rules">
      <section className="rules-modal">
        <button className="modal-close" onClick={onClose} aria-label="Close rules">×</button>
        <span className="eyebrow">Field manual // CC-01</span><h2>How to take the city</h2>
        <div className="rules-grid">
          <article><b>01</b><h3>Take one turn</h3><p>Each crew issues one order. After all six act, passive block income lands, upkeep is paid, morale slips and a new round begins.</p></article>
          <article><b>02</b><h3>Expand carefully</h3><p>You can claim only blocks next to your existing turf. Neutral blocks resist based on value; rival blocks also use the defender&apos;s crew and morale.</p></article>
          <article><b>03</b><h3>Balance the crew</h3><p>Recruiting adds people. Rackets generate cash and heat. Rallying repairs morale. Laying low reduces police attention at the cost of momentum.</p></article>
          <article><b>04</b><h3>Win two ways</h3><p>Control 28% of the city&apos;s blocks or reach 100 notoriety. A compact city ends quickly; an empire rewards long-term positioning.</p></article>
        </div>
        <button className="primary-button" onClick={onClose}>Understood <span>→</span></button>
      </section>
    </div>
  );
}
