import React, { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { COLORI_FREQUENZA, leggibile } from '../../tema';
import { formattaData, inRitardo, oggiLocale } from '../../utils/helpers';
import Apribile from '../Apribile';
import Riga from '../Riga';
import Vuoto from '../Vuoto';
import TaskCard from './TaskCard';

const SEZIONI = [
  { frequenza: 'giornaliera', titolo: '☀️ Oggi', data: { day: 'numeric', month: 'long' } },
  { frequenza: 'settimanale', titolo: '📅 Questa settimana' },
  { frequenza: 'mensile', titolo: '🗓️ Questo mese', data: { month: 'long', year: 'numeric' } },
  { frequenza: 'specifica', titolo: '📌 Data specifica' },
];

const ORDINE = { alta: 0, media: 1, bassa: 2 };
const urgenza = (task) => ORDINE[task.priorita] ?? ORDINE.media;

function TaskList({ attivita, onModifica, mostraCompletate }) {
  const oggi = oggiLocale();
  const [completateAperte, setCompletateAperte] = useState(false);

  const valide = attivita.filter((t) => t.frequenza === 'specifica' || !t.dataFine || t.dataFine >= oggi);
  const fatte = valide.filter(
    (t) => mostraCompletate && t.completato && !(t.frequenza === 'specifica' && t.dataSpecifica < oggi),
  );
  const daFare = valide.filter((t) => !t.completato);

  const gruppi = [
    { titolo: '⚠️ In ritardo', colore: 'error.main', voci: daFare.filter((t) => inRitardo(t, oggi)) },
    ...SEZIONI.map(({ frequenza, titolo, data }) => ({
      titolo,
      data,
      colore: (t) => leggibile(COLORI_FREQUENZA[frequenza], t.palette.mode),
      voci: daFare
        .filter((t) => t.frequenza === frequenza && !inRitardo(t, oggi))
        .sort((a, b) => urgenza(a) - urgenza(b)),
    })),
  ].filter(({ voci }) => voci.length > 0);

  // Le schede entrano una dopo l'altra, anche tra un gruppo e il seguente
  const ordine = gruppi.flatMap(({ voci }) => voci);
  const scheda = (task, i) => <TaskCard key={task.id} task={task} onModifica={onModifica} animIndex={i} />;

  return (
    <>
      {gruppi.map(({ titolo, data, colore, voci }) => (
        <Box key={titolo} sx={{ mb: 3 }}>
          <Riga larga sx={{ mb: 1.5 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: colore }}>
              {titolo}
              {data && (
                <Typography
                  component="span"
                  variant="caption"
                  color="textSecondary"
                  sx={{ fontWeight: 400, ml: 1 }}
                >
                  — {formattaData(oggi, data)}
                </Typography>
              )}
            </Typography>
            <Typography variant="caption" color="textSecondary">
              {voci.length} attività
            </Typography>
          </Riga>
          {voci.map((task) => scheda(task, ordine.indexOf(task)))}
        </Box>
      ))}

      {fatte.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Apribile
            aperto={completateAperte}
            onCambia={() => setCompletateAperte(!completateAperte)}
            titolo={
              <Typography
                variant="subtitle2"
                component="span"
                sx={{ fontWeight: 700, color: 'success.main' }}
              >
                ✅ Completate ({fatte.length})
              </Typography>
            }
          >
            {fatte.map(scheda)}
          </Apribile>
        </Box>
      )}

      {daFare.length + fatte.length === 0 && <Vuoto simbolo="✅" testo="Nessuna attività trovata" />}
    </>
  );
}

export default TaskList;
