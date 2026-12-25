import React from 'react';
import { render } from '@testing-library/react';
import { AppProvider } from '../context/AppContext';
import { SpeseProvider } from '../context/SpeseContext';
import { AttivitaProvider } from '../context/AttivitaContext';
import { ImpostazioniProvider } from '../context/ImpostazioniContext';
import { AvvisiProvider } from '../context/AvvisiContext';

const UTENTI = [
  { id: 'u_a', nome: 'Anna', coloreAvatar: '#5C6BC0' },
  { id: 'u_b', nome: 'Bruno', coloreAvatar: '#26A69A' },
];

// Con Anna attiva e Bruno in casa
export function renderConContesti(ui, dati = {}) {
  localStorage.clear();
  const valori = { casaapp_versione: 2, casaapp_utenti: UTENTI, ...dati };
  Object.entries(valori).forEach(([k, v]) => localStorage.setItem(k, JSON.stringify(v)));
  localStorage.setItem('casaapp_utente', 'u_a');
  return render(
    <AppProvider>
      <SpeseProvider>
        <AttivitaProvider>
          <ImpostazioniProvider>
            <AvvisiProvider>{ui}</AvvisiProvider>
          </ImpostazioniProvider>
        </AttivitaProvider>
      </SpeseProvider>
    </AppProvider>,
  );
}
