import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('App shell', () => {
  it('shows the app name, the briefing, and the team standard badge', () => {
    // The control tower stays in its loading state; feature tests cover the data.
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => undefined)));
    render(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Agent Control Tower');
    expect(screen.getByText('불러오는 중')).toBeInTheDocument();
    expect(screen.getByText(/^team-web-standards \d+\.\d+\.\d+$/)).toBeInTheDocument();
  });

  it('links each dashboard navigation item to its section', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => undefined)));
    render(<App />);

    const navigation = screen.getByRole('navigation', { name: '대시보드' });
    const links = [
      ['개요', '#main-content'],
      ['비용 분석', '#widget-blueprint'],
      ['Agent 현황', '#widget-agents'],
    ];
    for (const [label, target] of links) {
      const link = screen.getByRole('link', { name: label });
      expect(navigation).toContainElement(link);
      expect(link).toHaveAttribute('href', target);
      expect(document.getElementById(target.slice(1))).toBeInTheDocument();
    }
  });
});
