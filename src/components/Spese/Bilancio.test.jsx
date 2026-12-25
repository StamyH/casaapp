import React from 'react';
import { screen } from '@testing-library/react';
import { renderConContesti } from '../../utils/testUtils';
import Bilancio from './Bilancio';

describe('Bilancio', () => {
  test('renderizza senza crashare', () => {
    renderConContesti(<Bilancio />);
    expect(screen.getByText(/Bilancio/i)).toBeInTheDocument();
  });

  test('mostra la sezione pagato da Anna', () => {
    renderConContesti(<Bilancio />);
    expect(screen.getByText(/Pagato da Anna/i)).toBeInTheDocument();
  });

  test('mostra la sezione pagato da Bruno', () => {
    renderConContesti(<Bilancio />);
    expect(screen.getByText(/Pagato da Bruno/i)).toBeInTheDocument();
  });

  test('con nessuna spesa mostra "Siete in pari"', () => {
    renderConContesti(<Bilancio />);
    expect(screen.getByText(/Siete in pari/i)).toBeInTheDocument();
  });
});
