import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App shell', () => {
  it('shows the app name and the team standard badge', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent("Agent Control Tower");
    expect(screen.getByText(/^team-web-standards \d+\.\d+\.\d+$/)).toBeInTheDocument();
  });
});
