import { act, renderHook } from '@testing-library/react';
import { AppProvider, MAX_UTENTI, useApp } from './AppContext';

const salvati = () => JSON.parse(localStorage.getItem('casaapp_utenti'));
const apri = () => renderHook(() => useApp(), { wrapper: AppProvider }).result;
const aggiungi = (app, nome) => {
  let id;
  act(() => {
    id = app.current.aggiungiUtente(nome);
  });
  return id;
};

beforeEach(() => localStorage.clear());

test('una persona nuova si salva senza spazi e con un colore libero', () => {
  const app = apri();
  aggiungi(app, ' Anna ');
  aggiungi(app, 'Bruno');
  expect(salvati().map((u) => u.nome)).toEqual(['Anna', 'Bruno']);
  expect(new Set(salvati().map((u) => u.coloreAvatar)).size).toBe(2);
});

test('nomi doppi e persone oltre il limite si rifiutano', () => {
  const app = apri();
  aggiungi(app, 'Anna');
  expect(aggiungi(app, 'ANNA ')).toBeNull();
  for (let i = 1; i < MAX_UTENTI; i++) aggiungi(app, `P${i}`);
  expect(aggiungi(app, 'Una di troppo')).toBeNull();
  expect(salvati()).toHaveLength(MAX_UTENTI);
});

test('si cambia nome, ma non in quello di un altro', () => {
  const app = apri();
  const id = aggiungi(app, 'Anna');
  aggiungi(app, 'Bruno');
  const esiti = [];
  act(() => esiti.push(app.current.modificaUtente(id, { nome: 'bruno' })));
  act(() => esiti.push(app.current.modificaUtente(id, { nome: ' Annalisa ' })));
  act(() => esiti.push(app.current.modificaUtente(id, { modalita: 'dark' })));
  expect(esiti).toEqual([false, true, true]);
  expect(salvati()[0]).toMatchObject({ nome: 'Annalisa', modalita: 'dark' });
});

test('chi è eliminato dà ancora un nome allo storico, e se torna ritrova il suo id', () => {
  const app = apri();
  const id = aggiungi(app, 'Anna');
  aggiungi(app, 'Bruno');
  act(() => app.current.eliminaUtente(id));
  expect(app.current.utenti.map((u) => u.nome)).toEqual(['Bruno']);
  expect(app.current.persona(id).nome).toBe('Anna (eliminato)');
  expect(app.current.persona('mai visto').nome).toBe('Sconosciuto');
  expect(aggiungi(app, 'anna')).toBe(id);
  expect(app.current.persona(id).nome).toBe('anna');
});

test('eliminare la persona attiva fa uscire', () => {
  const app = apri();
  const id = aggiungi(app, 'Anna');
  act(() => app.current.setUtenteAttivoId(id));
  expect(app.current.utenteAttivo.nome).toBe('Anna');
  act(() => app.current.eliminaUtente(id));
  expect(app.current.utenteAttivo).toBeNull();
  expect(localStorage.getItem('casaapp_utente')).toBeNull();
});
