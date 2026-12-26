import React from 'react';
import { Box, ButtonBase, Checkbox, Typography } from '@mui/material';
import { useApp } from '../../context/AppContext';
import { useAttivita } from '../../context/AttivitaContext';
import { COLORE_NEUTRO } from '../../tema';
import { completamentoDel, formattaData, getAttivitaPerData, oggiLocale, periodo } from '../../utils/helpers';
import Riga from '../Riga';

const FREQUENZA = {
  giornaliera: 'Ogni giorno',
  settimanale: 'Settimanale',
  mensile: 'Mensile',
  specifica: '📌 Una tantum',
};

const Pallino = ({ colore }) => (
  <Box sx={{ width: 10, height: 10, borderRadius: '50%', flexShrink: 0, bgcolor: colore }} />
);

function Conteggio({ utente, attivita, fatta }) {
  const sue = attivita.filter((t) => !t.assegnatoId || t.assegnatoId === utente.id);
  if (sue.length === 0) return null;
  const fatte = sue.filter(fatta).length;
  const tutte = fatte === sue.length;
  return (
    <Riga
      sx={{ gap: 0.5, px: 1, py: 0.25, borderRadius: 2, bgcolor: tutte ? 'success.light' : 'action.hover' }}
    >
      <Pallino colore={utente.coloreAvatar} />
      <Typography variant="caption" sx={{ fontWeight: 700, color: tutte ? 'success.dark' : 'text.primary' }}>
        {utente.nome}
      </Typography>
      <Typography variant="caption" color="textSecondary">
        {fatte}/{sue.length}
      </Typography>
    </Riga>
  );
}

function AttivitaDelGiorno({ data, onModifica }) {
  const { attivita, storicoCompletamenti, toggleAttivita } = useAttivita();
  const { utenteAttivo, utenti, persona } = useApp();
  const delGiorno = getAttivitaPerData(attivita, data);
  const fatta = (task) => !!completamentoDel(task, storicoCompletamenti, data);
  // Si può spuntare solo nel periodo in corso
  const bloccata = ({ frequenza }) => periodo(frequenza, data) !== periodo(frequenza, oggiLocale());

  return (
    <>
      <Typography variant="subtitle1" sx={{ fontWeight: 700, textTransform: 'capitalize', mb: 0.75 }}>
        {formattaData(data, { weekday: 'long', day: 'numeric', month: 'long' })}
      </Typography>
      <Riga sx={{ flexWrap: 'wrap', mb: 1.5 }}>
        {utenti.map((u) => (
          <Conteggio key={u.id} utente={u} attivita={delGiorno} fatta={fatta} />
        ))}
      </Riga>

      {delGiorno.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography sx={{ fontSize: '2rem' }}>🎉</Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
            Nessuna attività per questo giorno
          </Typography>
        </Box>
      )}
      {delGiorno.map((task) => (
        <Riga key={task.id} sx={{ p: 1.5, mb: 1, borderRadius: 2, bgcolor: 'action.hover' }}>
          <Checkbox
            checked={fatta(task)}
            disabled={bloccata(task)}
            slotProps={{ input: { 'aria-label': task.titolo } }}
            onChange={() => toggleAttivita(task.id, utenteAttivo?.id)}
            size="small"
            sx={{ p: 0.5, '&.Mui-checked': { color: 'success.main' } }}
          />
          <ButtonBase
            onClick={() => onModifica(task)}
            sx={{ flex: 1, minWidth: 0, minHeight: 44, display: 'block', textAlign: 'left' }}
          >
            <Typography
              variant="body2"
              noWrap
              sx={{ fontWeight: 600, textDecoration: fatta(task) ? 'line-through' : 'none' }}
            >
              {task.titolo}
            </Typography>
            <Typography variant="caption" color="textSecondary">
              {FREQUENZA[task.frequenza]}
            </Typography>
          </ButtonBase>
          <Pallino colore={task.assegnatoId ? persona(task.assegnatoId).coloreAvatar : COLORE_NEUTRO} />
        </Riga>
      ))}
    </>
  );
}

export default AttivitaDelGiorno;
