import { useState } from 'react';
import type { ReactNode } from 'react';
import type { Severity } from './severity';

export interface DataTableColumn<Row> {
  key: string;
  header: string;
  /** "end" for numbers: right aligned, tabular figures. */
  align?: 'start' | 'end';
  render: (row: Row) => ReactNode;
  /** Makes the column sortable. */
  sortValue?: (row: Row) => number | string;
}

export interface DataTableProps<Row> {
  /** Accessible table name. */
  caption: string;
  columns: ReadonlyArray<DataTableColumn<Row>>;
  /** Rows in their meaningful default order, such as risk first. */
  rows: ReadonlyArray<Row>;
  rowKey: (row: Row) => string;
  /** warn and alert rows get a colored edge; pair it with a SeverityBadge column. */
  rowSeverity?: (row: Row) => Severity | undefined;
  /** Shown when there are no rows. */
  empty?: string;
  /** Scrolls inside the widget beyond this height, keeping the header visible. */
  maxHeight?: number;
}

interface SortState {
  key: string;
  direction: 'ascending' | 'descending';
}

/** Dense table with sortable columns and severity rows (Datadog Table). */
export function DataTable<Row>({ caption, columns, rows, rowKey, rowSeverity, empty = '데이터 없음', maxHeight }: DataTableProps<Row>) {
  const [sort, setSort] = useState<SortState | null>(null);

  const column = sort ? columns.find((item) => item.key === sort.key) : undefined;
  const ordered =
    column?.sortValue && sort
      ? [...rows].sort((left, right) => {
          const a = column.sortValue?.(left) ?? '';
          const b = column.sortValue?.(right) ?? '';
          const result = typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), 'ko');
          return sort.direction === 'ascending' ? result : -result;
        })
      : rows;

  const toggle = (key: string) =>
    setSort((current) =>
      current?.key === key
        ? { key, direction: current.direction === 'descending' ? 'ascending' : 'descending' }
        : { key, direction: 'descending' },
    );

  return (
    <div className="ct-table-wrap" style={maxHeight ? { maxHeight } : undefined}>
      <table className="ct-table">
        <caption className="ct-visually-hidden">{caption}</caption>
        <thead>
          <tr>
            {columns.map((item) => (
              <th
                key={item.key}
                scope="col"
                className={item.align === 'end' ? 'ct-num' : undefined}
                aria-sort={sort?.key === item.key ? sort.direction : item.sortValue ? 'none' : undefined}
              >
                {item.sortValue ? (
                  <button type="button" className="ct-sort" onClick={() => toggle(item.key)}>
                    {item.header}
                    <span className="ct-sort__icon" aria-hidden="true">
                      {sort?.key === item.key ? (sort.direction === 'ascending' ? '↑' : '↓') : '↕'}
                    </span>
                  </button>
                ) : (
                  item.header
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ordered.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>{empty}</td>
            </tr>
          ) : (
            ordered.map((row) => {
              const severity = rowSeverity?.(row);
              return (
                <tr key={rowKey(row)} className={severity === 'warn' || severity === 'alert' ? `ct-row--${severity}` : undefined}>
                  {columns.map((item) => (
                    <td key={item.key} className={item.align === 'end' ? 'ct-num' : undefined}>
                      {item.render(row)}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
