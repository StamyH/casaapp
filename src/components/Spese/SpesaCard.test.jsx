import React from 'react';
import { screen } from '@testing-library/react';
import { renderConContesti } from '../../utils/testUtils';
import SpesaCard from './SpesaCard';

const spesaTest = {
  id: 'a',
  descrizione: 'Spesa test supermercato',
  centesimi: 10000,
  categoria: 'spesa',
  pagatoreId: 'u_a',
  partecipantiId: ['u_a', 'u_b'],
  divisione: 'metà',
  percentuale: 50,
  data: '2024-01-15',
};

describe('SpesaCard', () => {
  test('renderizza la descrizione della spesa', () => {
    renderConContesti(<SpesaCard spesa={spesaTest} onModifica={() => {}} />);
    expect(screen.getByText('Spesa test supermercato')).toBeInTheDocument();
  });

  test('renderizza il testo pagato da', () => {
    renderConContesti(<SpesaCard spesa={spesaTest} onModifica={() => {}} />);
    expect(screen.getByText(/Pagato da/i)).toBeInTheDocument();
  });

  test('mostra il bottone modifica', () => {
    renderConContesti(<SpesaCard spesa={spesaTest} onModifica={() => {}} />);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  test('mostra l importo correttamente', () => {
    renderConContesti(<SpesaCard spesa={spesaTest} onModifica={() => {}} />);
    expect(screen.getByText(/100/)).toBeInTheDocument();
  });

  test('in tre si vedono tutte le quote', () => {
    const casa = [...'abc'].map((l) => ({ id: `u_${l}`, nome: { a: 'Anna', b: 'Bruno', c: 'Carla' }[l] }));
    const spesa = { ...spesaTest, centesimi: 9000, partecipantiId: casa.map((u) => u.id), divisione: 'equa' };
    renderConContesti(<SpesaCard spesa={spesa} onModifica={() => {}} />, { casaapp_utenti: casa });
    expect(screen.getByText(/Anna: 30,00.*Bruno: 30,00.*Carla: 30,00/)).toBeInTheDocument();
    expect(screen.getByText('Parti uguali')).toBeInTheDocument();
  });
});
