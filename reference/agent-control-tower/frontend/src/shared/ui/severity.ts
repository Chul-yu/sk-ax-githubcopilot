/**
 * Threshold states shared by every widget (team-design D5).
 * Colors come from --ct-color-ok/warn/alert/nodata; SeverityBadge adds a shape and a word.
 */
export type Severity = 'ok' | 'warn' | 'alert' | 'nodata';

export interface Thresholds {
  /** Values beyond this are "주의". */
  warn: number;
  /** Values beyond this are "위험". */
  alert: number;
  /** true (default): higher is worse, such as error rate or budget use. */
  higherIsWorse?: boolean;
}

export const SEVERITY_LABELS: Readonly<Record<Severity, string>> = {
  ok: '정상',
  warn: '주의',
  alert: '위험',
  nodata: '데이터 없음',
};

/** Sort key: the most severe first. */
export const SEVERITY_RANK: Readonly<Record<Severity, number>> = {
  alert: 0,
  warn: 1,
  ok: 2,
  nodata: 3,
};

/** "Beyond" is strict: a value equal to the threshold is not a breach. */
export function severityOf(value: number | null | undefined, thresholds: Thresholds): Severity {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return 'nodata';
  }
  const higherIsWorse = thresholds.higherIsWorse ?? true;
  const beyond = (limit: number) => (higherIsWorse ? value > limit : value < limit);
  if (beyond(thresholds.alert)) {
    return 'alert';
  }
  if (beyond(thresholds.warn)) {
    return 'warn';
  }
  return 'ok';
}
