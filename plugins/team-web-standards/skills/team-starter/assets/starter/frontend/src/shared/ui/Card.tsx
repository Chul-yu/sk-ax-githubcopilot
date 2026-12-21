import type { ReactNode } from 'react';

export interface CardProps {
  title?: string;
  /** Cards sit under the PageHeader (h2), so their titles default to h3. */
  headingLevel?: 2 | 3 | 4;
  as?: 'section' | 'article' | 'div';
  className?: string;
  children: ReactNode;
}

export function Card({ title, headingLevel = 3, as: Element = 'section', className, children }: CardProps) {
  const Heading = headingLevel === 2 ? 'h2' : headingLevel === 3 ? 'h3' : 'h4';
  const classes = ['ct-card', className].filter(Boolean).join(' ');
  return (
    <Element className={classes}>
      {title ? <Heading className="ct-card__title">{title}</Heading> : null}
      {children}
    </Element>
  );
}
