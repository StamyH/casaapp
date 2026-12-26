import React from 'react';
import { Chip, LinearProgress, Typography } from '@mui/material';
import { useApp } from '../../context/AppContext';
import { useAttivita } from '../../context/AttivitaContext';
import { oggiLocale } from '../../utils/helpers';
import { delMese, trascurate } from '../../utils/statistiche';
import Riga from '../Riga';
import { Riquadro, RigaPersona, Tendenza } from './Pezzi';

const colore = (tasso) => (tasso >= 80 ? 'success' : tasso >= 50 ? 'warning' : 'error');

function Completate({ fatte, fattePrima, prima }) {
  const { utenti } = useApp();
  const di = (voci, id) => voci.filter((c) => c.utenteId === id).length;
  const massimo = Math.max(...utenti.map((u) => di(fatte, u.id)), 1);
  const tendenza = (differenza) => (
    <Tendenza differenza={differenza} prima={prima} colore={differenza > 0 ? 'success' : 'default'} />
  );

  return (
    <Riquadro titolo="✅ Attività completate" accanto={tendenza(fatte.length - fattePrima.length)}>
      {fatte.length === 0 && (
        <Typography variant="body2" color="textSecondary">
          Nessuna attività completata questo mese.
        </Typography>
      )}
      {fatte.length > 0 &&
        utenti.map((u) => {
          const sue = di(fatte, u.id);
          return (
            <RigaPersona
              key={u.id}
              persona={u}
              accanto={
                <Riga>
                  {tendenza(sue - di(fattePrima, u.id))}
                  <Chip label={sue} size="small" color={sue > 0 ? 'success' : 'default'} />
                </Riga>
              }
              valore={sue}
              massimo={massimo}
            />
          );
        })}
    </Riquadro>
  );
}

function Trascurate({ mese }) {
  const { attivita, storicoCompletamenti } = useAttivita();
  const voci = trascurate(attivita, storicoCompletamenti, mese, oggiLocale());
  if (voci.length === 0) return null;
  return (
    <Riquadro titolo="📉 Attività più trascurate" sotto="Tasso di completamento rispetto alle attese">
      {voci.map(({ task, attesi, effettivi, tasso }) => (
        <div key={task.id}>
          <Riga larga>
            <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
              {task.titolo}
            </Typography>
            <Riga sx={{ gap: 0.75, flexShrink: 0 }}>
              <Typography variant="caption" color="textSecondary">
                {effettivi}/{attesi}
              </Typography>
              <Chip
                label={`${tasso}%`}
                size="small"
                color={colore(tasso)}
                sx={{ height: 20, fontSize: '0.65rem' }}
              />
            </Riga>
          </Riga>
          <LinearProgress
            variant="determinate"
            aria-label={task.titolo}
            value={Math.min(tasso, 100)}
            color={colore(tasso)}
            sx={{ mt: 0.75, height: 6, borderRadius: 3, bgcolor: 'action.hover' }}
          />
        </div>
      ))}
    </Riquadro>
  );
}

function Faccende({ mese, mesePrima, prima }) {
  const { storicoCompletamenti: storico } = useAttivita();
  return (
    <>
      <Completate fatte={delMese(storico, mese)} fattePrima={delMese(storico, mesePrima)} prima={prima} />
      <Trascurate mese={mese} />
    </>
  );
}

export default Faccende;
