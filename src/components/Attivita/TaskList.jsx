import React, { useState } from 'react';
import { Box, Typography } from '@mui/material';
import TaskCard from './TaskCard';
import { oggiLocale } from '../../utils/helpers';
import Apribile from '../Apribile';
import { COLORI_FREQUENZA, leggibile } from '../../tema';

const SEZIONI = [
  { frequenza: 'giornaliera', titolo: '☀️ Oggi' },
  { frequenza: 'settimanale', titolo: '📅 Questa settimana' },
  { frequenza: 'mensile', titolo: '🗓️ Questo mese' },
  { frequenza: 'specifica', titolo: '📌 Data specifica' },
];

const PRIORITA_ORDINE = { alta: 0, media: 1, bassa: 2 };

function TaskList({ attivita, onModifica, mostraCompletate }) {
  const oggi = oggiLocale();
  const [completateAperte, setCompletateAperte] = useState(false);

  const attivitaFiltrate = attivita.filter((t) => {
    if (t.dataFine && t.frequenza !== 'specifica' && t.dataFine < oggi) return false;
    return true;
  });

  const inRitardo = attivitaFiltrate.filter(
    (t) => t.frequenza === 'specifica' && t.dataSpecifica && t.dataSpecifica < oggi && !t.completato,
  );

  // Attività completate: sezione collassabile
  const attivitaComplete = mostraCompletate
    ? attivitaFiltrate.filter((t) => t.completato && !(t.frequenza === 'specifica' && t.dataSpecifica < oggi))
    : [];

  // Attività non completate: suddivise per frequenza
  const attivitaNonComplete = attivitaFiltrate.filter((t) => !t.completato);

  /* Contatore globale per lo stagger progressivo tra sezioni */
  let animIdx = 0;

  return (
    <Box>
      {inRitardo.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'error.main' }}>
              ⚠️ In ritardo
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {inRitardo.length} attività
            </Typography>
          </Box>
          {inRitardo.map((task) => (
            <TaskCard key={task.id} task={task} onModifica={onModifica} animIndex={animIdx++} />
          ))}
        </Box>
      )}

      {SEZIONI.map(({ frequenza, titolo }) => {
        const tasks = attivitaNonComplete
          .filter(
            (t) =>
              t.frequenza === frequenza &&
              !(t.frequenza === 'specifica' && t.dataSpecifica && t.dataSpecifica < oggi),
          )
          .sort(
            (a, b) =>
              (PRIORITA_ORDINE[a.priorita ?? 'media'] ?? 1) - (PRIORITA_ORDINE[b.priorita ?? 'media'] ?? 1),
          );

        if (tasks.length === 0) return null;

        return (
          <Box key={frequenza} sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 700, color: (t) => leggibile(COLORI_FREQUENZA[frequenza], t.palette.mode) }}
              >
                {titolo}
                {frequenza === 'giornaliera' && (
                  <Typography
                    component="span"
                    variant="caption"
                    sx={{ color: 'text.secondary', fontWeight: 400, ml: 1 }}
                  >
                    — {new Date().toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })}
                  </Typography>
                )}
                {frequenza === 'mensile' && (
                  <Typography
                    component="span"
                    variant="caption"
                    sx={{ color: 'text.secondary', fontWeight: 400, ml: 1 }}
                  >
                    — {new Date().toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })}
                  </Typography>
                )}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {tasks.length} attività
              </Typography>
            </Box>

            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} onModifica={onModifica} animIndex={animIdx++} />
            ))}
          </Box>
        );
      })}

      {/* Sezione completate — retraibile */}
      {attivitaComplete.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Apribile
            aperto={completateAperte}
            onCambia={() => setCompletateAperte((p) => !p)}
            titolo={
              <Typography
                variant="subtitle2"
                component="span"
                sx={{ fontWeight: 700, color: 'success.main' }}
              >
                ✅ Completate ({attivitaComplete.length})
              </Typography>
            }
          >
            {attivitaComplete.map((task, i) => (
              <TaskCard key={task.id} task={task} onModifica={onModifica} animIndex={i} />
            ))}
          </Apribile>
        </Box>
      )}

      {attivitaFiltrate.filter((t) => !t.completato).length === 0 && attivitaComplete.length === 0 && (
        <Box sx={{ textAlign: 'center', mt: 6 }}>
          <Typography sx={{ fontSize: '2.5rem' }}>✅</Typography>
          <Typography sx={{ color: 'text.secondary', mt: 1 }}>Nessuna attività trovata</Typography>
        </Box>
      )}
    </Box>
  );
}

export default TaskList;
