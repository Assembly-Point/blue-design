import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChessBoard } from './ChessBoard';

function squares(container: HTMLElement) {
  return Array.from(container.querySelectorAll<HTMLElement>('[data-square]'));
}

describe('ChessBoard', () => {
  it('draws 32 pieces on the right squares for the starting position', () => {
    const { container } = render(<ChessBoard fen="startpos" />);
    const pieces = squares(container).filter((el) => el.dataset.piece);
    expect(pieces).toHaveLength(32);
    const byName = Object.fromEntries(pieces.map((el) => [el.dataset.square, el.dataset.piece]));
    expect(byName.e1).toBe('wK');
    expect(byName.d8).toBe('bQ');
    expect(byName.a2).toBe('wP');
    expect(byName.e4).toBeUndefined();
  });

  it('highlights exactly the two squares of the last move', () => {
    const { container } = render(<ChessBoard fen="startpos" lastMove={{ from: 'e2', to: 'e4' }} />);
    const highlighted = squares(container)
      .filter((el) => el.dataset.lastMove === 'true')
      .map((el) => el.dataset.square);
    expect(highlighted.sort()).toEqual(['e2', 'e4']);
  });

  it('names each square and its piece for a screen reader', () => {
    render(<ChessBoard fen="startpos" />);
    expect(screen.getByRole('gridcell', { name: 'e1, roi blanc' })).toBeTruthy();
    expect(screen.getByRole('gridcell', { name: 'e4, vide' })).toBeTruthy();
  });

  it('flips the board so h1 is the first square read', () => {
    const { container } = render(<ChessBoard fen="startpos" flipped />);
    expect(squares(container)[0]?.dataset.square).toBe('h1');
    expect(squares(container)[63]?.dataset.square).toBe('a8');
  });

  it('moves the roving tab stop with the arrow keys', () => {
    const { container } = render(<ChessBoard fen="startpos" />);
    const grid = screen.getByRole('grid');
    fireEvent.keyDown(grid, { key: 'ArrowRight' });
    fireEvent.keyDown(grid, { key: 'ArrowDown' });
    const stops = squares(container).filter((el) => el.tabIndex === 0);
    expect(stops.map((el) => el.dataset.square)).toEqual(['b7']);
    fireEvent.keyDown(grid, { key: 'End' });
    expect(squares(container).find((el) => el.tabIndex === 0)?.dataset.square).toBe('h1');
  });

  it('shows an alert, not a board, for an invalid FEN', () => {
    render(<ChessBoard fen="not a position" />);
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.queryByRole('grid')).toBeNull();
  });
});
