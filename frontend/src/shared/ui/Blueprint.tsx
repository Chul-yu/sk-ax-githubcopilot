import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { formatPercent } from './format';
import { SeverityBadge } from './SeverityBadge';
import { SEVERITY_LABELS, SEVERITY_RANK } from './severity';
import type { Severity } from './severity';
import { STANDARD_LABEL } from './standard';
import { useElementWidth } from './useElementWidth';

/**
 * Blueprint (도면): team-design pattern T9, "Overview first, zoom and filter, then details-on-demand".
 * A zoomable sunburst drawn on blueprint paper: the centre is the whole, the inner ring its groups,
 * the outer ring their items. Pressing a group makes it the new centre; the sheet beside the drawing
 * lists the focused node's children in words. Hand-written SVG, no chart library.
 */
export interface BlueprintNode {
  id: string;
  label: string;
  /** Slice size, for example cost in USD. Groups may omit it: the sum of their children is used. */
  value?: number;
  /** Items: their own state. Groups: the worst child when omitted. */
  severity?: Severity;
  /** One line for the sheet: "예산 142.0% · 11/09 견적 자동화 batch 배포". */
  note?: string;
  children?: BlueprintNode[];
}

export interface BlueprintTitleBlock {
  /** Project name in the title block: "Agent Control Tower". */
  project: string;
  /** Drawing number: "CT-01". */
  sheet?: string;
  /** Period in mono: "2026-11-01 – 11-30". */
  period?: string;
}

export interface BlueprintProps {
  root: BlueprintNode;
  titleBlock: BlueprintTitleBlock;
  /** Names of the two rings, used in the sheet and legend: ['부서', 'agent']. */
  levels?: [string, string];
  formatValue?: (value: number) => string;
  /** Accessible name of the drawing. */
  label?: string;
}

/** Leaves with a group key → root → groups → leaves, groups sorted by size. */
export function groupBlueprint(
  root: { id: string; label: string },
  leaves: ReadonlyArray<BlueprintNode & { group: string }>,
): BlueprintNode {
  const groups = new Map<string, BlueprintNode[]>();
  for (const { group, ...leaf } of leaves) {
    groups.set(group, [...(groups.get(group) ?? []), leaf]);
  }
  const children = [...groups.entries()].map(([group, items]) => ({
    id: `group-${group}`,
    label: group,
    children: items.sort((a, b) => (b.value ?? 0) - (a.value ?? 0)),
  }));
  return { ...root, children: children.sort((a, b) => sizeOf(b) - sizeOf(a)) };
}

interface Placed {
  node: BlueprintNode;
  parent: Placed | null;
  depth: number;
  a0: number;
  a1: number;
  size: number;
  severity: Severity;
  color: number;
}

const TAU = Math.PI * 2;
const VIEW = { width: 960, height: 620, cx: 480, cy: 300 };
const R_CORE = 74;
const RING = 76;
const R_TICK = R_CORE + RING * 2 + 10;
const R_DIM = R_TICK + 22;
const DURATION = 750;
const COLUMNS = ['A', 'B', 'C', 'D', 'E', 'F'];
const ROWS = ['1', '2', '3', '4'];
const SHAPES: Readonly<Record<Severity, string>> = { alert: '▲', warn: '◆', ok: '●', nodata: '○' };

function sizeOf(node: BlueprintNode): number {
  if (node.children?.length) {
    return node.children.reduce((sum, child) => sum + sizeOf(child), 0);
  }
  return Math.max(0, node.value ?? 0);
}

function worst(levels: Severity[]): Severity {
  return levels.reduce<Severity>((acc, level) => (SEVERITY_RANK[level] < SEVERITY_RANK[acc] ? level : acc), 'nodata');
}

function place(root: BlueprintNode): Map<string, Placed> {
  const placed = new Map<string, Placed>();
  const visit = (node: BlueprintNode, parent: Placed | null, depth: number, a0: number, a1: number, color: number): Placed => {
    const entry: Placed = { node, parent, depth, a0, a1, size: sizeOf(node), severity: node.severity ?? 'nodata', color };
    placed.set(node.id, entry);
    const children = node.children ?? [];
    const total = entry.size || 1;
    let cursor = a0;
    children.forEach((child, index) => {
      const span = ((a1 - a0) * sizeOf(child)) / total;
      visit(child, entry, depth + 1, cursor, cursor + span, depth === 0 ? index % 8 : color);
      cursor += span;
    });
    if (!node.severity && children.length) {
      entry.severity = worst(children.map((child) => placed.get(child.id)?.severity ?? 'nodata'));
    }
    return entry;
  };
  visit(root, null, 0, 0, TAU, 0);
  return placed;
}

function point(angle: number, radius: number): [number, number] {
  return [VIEW.cx + radius * Math.sin(angle), VIEW.cy - radius * Math.cos(angle)];
}

function arcPath(a0: number, a1: number, r0: number, r1: number): string {
  const end = Math.min(a1, a0 + TAU - 1e-4);
  const large = end - a0 > Math.PI ? 1 : 0;
  const [x0, y0] = point(a0, r1);
  const [x1, y1] = point(end, r1);
  const [x2, y2] = point(end, r0);
  const [x3, y3] = point(a0, r0);
  return `M${x0},${y0}A${r1},${r1} 0 ${large} 1 ${x1},${y1}L${x2},${y2}A${r0},${r0} 0 ${large} 0 ${x3},${y3}Z`;
}

function lineArc(a0: number, a1: number, r: number): string {
  const [x0, y0] = point(a0, r);
  const [x1, y1] = point(a1, r);
  return `M${x0},${y0}A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1},${y1}`;
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function prefersReducedMotion(): boolean {
  return typeof window === 'undefined' || typeof window.matchMedia !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface View {
  w0: number;
  w1: number;
  depth: number;
  sweep: number;
}

function useAnimatedView(target: View): View {
  const [view, setView] = useState<View>(() => (prefersReducedMotion() ? target : { ...target, sweep: 0 }));
  const current = useRef(view);
  current.current = view;
  useEffect(() => {
    if (prefersReducedMotion()) {
      setView(target);
      return undefined;
    }
    const from = current.current;
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = ease(Math.min(1, (now - start) / DURATION));
      setView({
        w0: from.w0 + (target.w0 - from.w0) * t,
        w1: from.w1 + (target.w1 - from.w1) * t,
        depth: from.depth + (target.depth - from.depth) * t,
        sweep: from.sweep + (target.sweep - from.sweep) * t,
      });
      if (t < 1) {
        frame = requestAnimationFrame(step);
      }
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target.w0, target.w1, target.depth, target.sweep]);
  return view;
}

export function Blueprint({ root, titleBlock, levels = ['그룹', '항목'], formatValue = (value) => value.toLocaleString('ko-KR'), label }: BlueprintProps) {
  const ids = useId().replace(/:/g, '');
  const placed = useMemo(() => place(root), [root]);
  const [focusId, setFocusId] = useState(root.id);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [ref, width] = useElementWidth<HTMLDivElement>(960);
  const narrow = width < 560;

  const focus = placed.get(focusId) ?? placed.get(root.id)!;
  const view = useAnimatedView({ w0: focus.a0, w1: focus.a1, depth: focus.depth, sweep: 1 });
  const total = placed.get(root.id)?.size ?? 0;

  const project = (angle: number) => {
    const span = view.w1 - view.w0 || TAU;
    return Math.max(0, Math.min(TAU, ((angle - view.w0) / span) * TAU)) * view.sweep;
  };

  const zoom = (entry: Placed) => {
    if (entry.node.children?.length) {
      setFocusId(entry.node.id);
      setSelectedId(null);
    } else {
      setSelectedId(entry.node.id);
      if (entry.parent && entry.parent.node.id !== focus.node.id) {
        setFocusId(entry.parent.node.id);
      }
    }
  };
  const zoomOut = () => setFocusId(focus.parent?.node.id ?? root.id);
  const onKey = (event: KeyboardEvent, action: () => void) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      action();
    }
  };

  const rings = [...placed.values()]
    .map((entry) => {
      const rel = entry.depth - view.depth;
      if (rel <= 0 || rel >= 3) {
        return null;
      }
      const a0 = project(entry.a0);
      const a1 = project(entry.a1);
      if (a1 - a0 < 1e-3) {
        return null;
      }
      const r0 = Math.max(R_CORE, R_CORE + (rel - 1) * RING);
      const r1 = Math.min(R_CORE + RING * 2, R_CORE + rel * RING);
      const opacity = Math.max(0, Math.min(1, rel, 3 - rel));
      return { entry, a0, a1, r0, r1, opacity, rel };
    })
    .filter((ring): ring is NonNullable<typeof ring> => ring !== null && ring.r1 - ring.r0 > 1);

  const children = [...(focus.node.children ?? [])]
    .map((child) => placed.get(child.id)!)
    .sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity] || b.size - a.size);
  const viewBox = narrow
    ? `${VIEW.cx - R_DIM - 26} ${VIEW.cy - R_DIM - 26} ${(R_DIM + 26) * 2} ${(R_DIM + 26) * 2}`
    : `0 0 ${VIEW.width} ${VIEW.height}`;
  const highlighted = hoverId ?? selectedId;

  return (
    <div ref={ref} className={`ct-blueprint${narrow ? ' ct-blueprint--narrow' : ''}`}>
      <figure className="ct-blueprint__paper">
        <svg viewBox={viewBox} role="group" aria-label={label ?? `${titleBlock.project} 도면`} className="ct-blueprint__svg">
          <defs>
            <pattern id={`${ids}-minor`} width="12" height="12" patternUnits="userSpaceOnUse">
              <path d="M12 0H0V12" className="ct-bp-grid-minor" />
            </pattern>
            <pattern id={`${ids}-major`} width="60" height="60" patternUnits="userSpaceOnUse">
              <rect width="60" height="60" fill={`url(#${ids}-minor)`} />
              <path d="M60 0H0V60" className="ct-bp-grid-major" />
            </pattern>
            <pattern id={`${ids}-hatch`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="7" className="ct-bp-hatch" />
            </pattern>
          </defs>

          <rect x="0" y="0" width={VIEW.width} height={VIEW.height} className="ct-bp-paper" />
          <rect x="0" y="0" width={VIEW.width} height={VIEW.height} fill={`url(#${ids}-major)`} />
          {narrow ? null : (
            <g aria-hidden="true" className="ct-bp-frame">
              <rect x="14" y="14" width={VIEW.width - 28} height={VIEW.height - 28} />
              <rect x="22" y="22" width={VIEW.width - 44} height={VIEW.height - 44} />
              {COLUMNS.map((column, index) => {
                const x = 22 + ((VIEW.width - 44) / COLUMNS.length) * (index + 0.5);
                return (
                  <g key={column}>
                    <text x={x} y="20" className="ct-bp-coord">{column}</text>
                    <text x={x} y={VIEW.height - 16} className="ct-bp-coord">{column}</text>
                  </g>
                );
              })}
              {ROWS.map((row, index) => {
                const y = 22 + ((VIEW.height - 44) / ROWS.length) * (index + 0.5);
                return (
                  <g key={row}>
                    <text x="18" y={y} className="ct-bp-coord">{row}</text>
                    <text x={VIEW.width - 18} y={y} className="ct-bp-coord">{row}</text>
                  </g>
                );
              })}
            </g>
          )}

          <g aria-hidden="true" className="ct-bp-ticks" opacity={view.sweep}>
            <circle cx={VIEW.cx} cy={VIEW.cy} r={R_TICK} />
            {Array.from({ length: 72 }, (_, index) => {
              const angle = (index / 72) * TAU;
              const major = index % 18 === 0;
              const [x0, y0] = point(angle, R_TICK);
              const [x1, y1] = point(angle, R_TICK + (major ? 9 : index % 6 === 0 ? 6 : 3));
              return <line key={index} x1={x0} y1={y0} x2={x1} y2={y1} className={major ? 'ct-bp-tick--major' : undefined} />;
            })}
            {[0, 25, 50, 75].map((pct) => {
              const [x, y] = point((pct / 100) * TAU, R_TICK - 9);
              return (
                <text key={pct} x={x} y={y} className="ct-bp-tick-label">
                  {pct}%
                </text>
              );
            })}
          </g>

          <g className="ct-bp-rings">
            {rings.map(({ entry, a0, a1, r0, r1, opacity, rel }) => {
              const mid = (a0 + a1) / 2;
              const [lx, ly] = point(mid, (r0 + r1) / 2);
              const arcLength = (a1 - a0) * ((r0 + r1) / 2);
              const isGroup = Boolean(entry.node.children?.length);
              const share = entry.size / (focus.size || 1);
              const active = highlighted === entry.node.id;
              const live = rel > 0.5 && rel < 2.5;
              const classes = [
                'ct-bp-slice',
                isGroup ? `ct-bp-slice--group ct-bp-cat-${entry.color + 1}` : `ct-bp-slice--item ct-bp-sev--${entry.severity}`,
                active ? 'is-active' : '',
              ].join(' ');
              return (
                <g
                  key={entry.node.id}
                  opacity={opacity}
                  role={live ? 'button' : undefined}
                  tabIndex={live ? 0 : -1}
                  aria-hidden={live ? undefined : true}
                  aria-label={`${entry.node.label} ${formatValue(entry.size)}, ${formatPercent(share)}${isGroup ? `, ${SEVERITY_LABELS[entry.severity]}. 눌러서 펼치기` : `, ${SEVERITY_LABELS[entry.severity]}`}`}
                  className={classes}
                  onClick={() => zoom(entry)}
                  onKeyDown={(event) => onKey(event, () => zoom(entry))}
                  onMouseEnter={() => setHoverId(entry.node.id)}
                  onMouseLeave={() => setHoverId(null)}
                >
                  <path d={arcPath(a0, a1, r0 + 1.5, r1 - 1.5)} className="ct-bp-slice__fill" />
                  {!isGroup && entry.severity === 'alert' ? <path d={arcPath(a0, a1, r0 + 1.5, r1 - 1.5)} fill={`url(#${ids}-hatch)`} /> : null}
                  {arcLength > (isGroup ? 64 : 22) && view.sweep > 0.9 ? (
                    <text x={lx} y={ly} className="ct-bp-slice__label" aria-hidden="true">
                      {isGroup || arcLength > 92 ? (
                        <>
                          {isGroup ? null : <tspan className="ct-bp-slice__shape">{SHAPES[entry.severity]} </tspan>}
                          {truncate(entry.node.label, Math.floor(arcLength / 8.5))}
                        </>
                      ) : (
                        <tspan className="ct-bp-slice__shape">{SHAPES[entry.severity]}</tspan>
                      )}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </g>

          {rings
            .filter(({ rel, a1, a0 }) => Math.abs(rel - 1) < 0.01 && a1 - a0 > 0.16)
            .map(({ entry, a0, a1 }) => {
              const mid = (a0 + a1) / 2;
              const [tx, ty] = point(mid, R_DIM + 14);
              const [s0x, s0y] = point(a0 + 0.01, R_DIM - 5);
              const [s1x, s1y] = point(a0 + 0.01, R_DIM + 5);
              const [e0x, e0y] = point(a1 - 0.01, R_DIM - 5);
              const [e1x, e1y] = point(a1 - 0.01, R_DIM + 5);
              return (
                <g key={`dim-${entry.node.id}`} aria-hidden="true" className="ct-bp-dim">
                  <path d={lineArc(a0 + 0.01, a1 - 0.01, R_DIM)} />
                  <line x1={s0x} y1={s0y} x2={s1x} y2={s1y} />
                  <line x1={e0x} y1={e0y} x2={e1x} y2={e1y} />
                  <text x={tx} y={ty} className="ct-bp-dim__label">
                    {formatPercent(entry.size / (focus.size || 1), 0)}
                  </text>
                </g>
              );
            })}

          <g
            className="ct-bp-core"
            role={focus.parent ? 'button' : undefined}
            tabIndex={focus.parent ? 0 : undefined}
            aria-label={focus.parent ? `${focus.node.label}에서 상위로` : undefined}
            onClick={focus.parent ? zoomOut : undefined}
            onKeyDown={focus.parent ? (event) => onKey(event, zoomOut) : undefined}
          >
            <circle cx={VIEW.cx} cy={VIEW.cy} r={R_CORE - 4} className="ct-bp-core__disc" />
            <circle cx={VIEW.cx} cy={VIEW.cy} r={R_CORE - 10} className="ct-bp-core__ring" />
            <text x={VIEW.cx} y={VIEW.cy - 16} className="ct-bp-core__kicker" aria-hidden="true">
              {focus.depth === 0 ? '00 · 전체' : `${String(focus.depth).padStart(2, '0')} · ${levels[0]}`}
            </text>
            <text x={VIEW.cx} y={VIEW.cy + 6} className="ct-bp-core__label" aria-hidden="true">
              {truncate(focus.node.label, 9)}
            </text>
            <text x={VIEW.cx} y={VIEW.cy + 26} className="ct-bp-core__value" aria-hidden="true">
              {formatValue(focus.size)}
            </text>
            {focus.parent ? (
              <text x={VIEW.cx} y={VIEW.cy + 44} className="ct-bp-core__back" aria-hidden="true">
                ↑ 상위로
              </text>
            ) : null}
          </g>

          {narrow ? null : (
            <g aria-hidden="true" className="ct-bp-legend" transform="translate(38 486)">
              <text x="0" y="0" className="ct-bp-legend__title">LEGEND</text>
              <text x="0" y="20">안쪽 고리 · {levels[0]} (면적 = 값)</text>
              <text x="0" y="38">바깥 고리 · {levels[1]} 상태</text>
              {(['alert', 'warn', 'ok'] as const).map((severity, index) => (
                <g key={severity} transform={`translate(${index * 62} 52)`}>
                  <rect width="14" height="14" className={`ct-bp-sev--${severity} ct-bp-legend__swatch`} />
                  <text x="20" y="11">
                    {SHAPES[severity]} {SEVERITY_LABELS[severity]}
                  </text>
                </g>
              ))}
            </g>
          )}

          {narrow ? null : (
            <g aria-hidden="true" className="ct-bp-titleblock" transform={`translate(${VIEW.width - 316} ${VIEW.height - 132})`}>
              <rect width="286" height="104" />
              <line x1="0" y1="30" x2="286" y2="30" />
              <line x1="0" y1="56" x2="286" y2="56" />
              <line x1="0" y1="80" x2="286" y2="80" />
              <line x1="160" y1="30" x2="160" y2="104" />
              <text x="10" y="21" className="ct-bp-titleblock__project">{titleBlock.project}</text>
              <text x="10" y="47">SHEET {titleBlock.sheet ?? 'A-01'}</text>
              <text x="170" y="47">SCALE 면적 = 값</text>
              <text x="10" y="72">{titleBlock.period ?? ''}</text>
              <text x="170" y="72">TOTAL {formatValue(total)}</text>
              <text x="10" y="96">{STANDARD_LABEL}</text>
              <text x="170" y="96">{focus.depth === 0 ? 'VIEW 전체' : `VIEW ${truncate(focus.node.label, 9)}`}</text>
            </g>
          )}
        </svg>
      </figure>

      <aside className="ct-blueprint__sheet" role="complementary" aria-label={`${focus.node.label} 상세`} aria-live="polite">
        <p className="ct-blueprint__kicker">
          SHEET · {focus.depth === 0 ? `전체 → ${levels[0]}` : `${focus.node.label} → ${levels[1]}`}
        </p>
        <h4 className="ct-blueprint__title">{focus.node.label}</h4>
        <p className="ct-blueprint__figure">
          {formatValue(focus.size)}
          {focus.parent ? <span className="ct-blueprint__share"> · 전체의 {formatPercent(focus.size / (total || 1))}</span> : null}
        </p>
        {focus.parent ? (
          <button type="button" className="ct-blueprint__back" onClick={zoomOut}>
            ← 상위 도면 ({focus.parent.node.label})
          </button>
        ) : (
          <p className="ct-blueprint__hint">안쪽 고리({levels[0]})나 아래 줄을 누르면 그 안의 {levels[1]} 도면으로 펼쳐집니다.</p>
        )}
        <ol className="ct-blueprint__list">
          {children.map((entry) => {
            const share = entry.size / (focus.size || 1);
            const isGroup = Boolean(entry.node.children?.length);
            return (
              <li key={entry.node.id} className={highlighted === entry.node.id ? 'is-active' : undefined}>
                <button
                  type="button"
                  className="ct-blueprint__row"
                  aria-pressed={selectedId === entry.node.id ? true : undefined}
                  onClick={() => zoom(entry)}
                  onMouseEnter={() => setHoverId(entry.node.id)}
                  onMouseLeave={() => setHoverId(null)}
                  onFocus={() => setHoverId(entry.node.id)}
                  onBlur={() => setHoverId(null)}
                >
                  <span className="ct-blueprint__row-head">
                    <SeverityBadge severity={entry.severity} />
                    <span className="ct-blueprint__row-label">{entry.node.label}</span>
                    <span className="ct-blueprint__row-value">{formatValue(entry.size)}</span>
                  </span>
                  <span className="ct-blueprint__bar" aria-hidden="true">
                    <span
                      className={isGroup ? `ct-bp-cat-${entry.color + 1}` : `ct-bp-sev--${entry.severity}`}
                      style={{ width: `${Math.max(2, share * 100)}%` }}
                    />
                  </span>
                  <span className="ct-blueprint__row-note">
                    {formatPercent(share)}
                    {entry.node.note ? ` · ${entry.node.note}` : isGroup ? ` · ${entry.node.children?.length}개 ${levels[1]}` : ''}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </aside>
    </div>
  );
}

function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, Math.max(1, max - 1))}…` : text;
}
