import type { ReactNode } from 'react';

export interface SplitLayoutProps {
  /** Input or filter panel. Comes first on narrow screens, sticky on wide screens. */
  aside: ReactNode;
  /** Results area. */
  children: ReactNode;
}

/** Split Workspace (team-design P2): aside and main side by side from 1024px. */
export function SplitLayout({ aside, children }: SplitLayoutProps) {
  return (
    <div className="ct-split">
      <div className="ct-split__aside">{aside}</div>
      <div className="ct-split__main">{children}</div>
    </div>
  );
}
