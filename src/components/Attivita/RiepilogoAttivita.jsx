import React, { useEffect, useState } from 'react';
import { Box, CardContent, Collapse, Divider, IconButton, Typography } from '@mui/material';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import { useApp } from '../../context/AppContext';
import { useAttivita } from '../../context/AttivitaContext';
import { useImpostazioni } from '../../context/ImpostazioniContext';
import { cadeIl, formattaData, oggiLocale, settimanaDi } from '../../utils/helpers';
import Riga from '../Riga';
import SchedaColorata from '../SchedaColorata';

const TUTTO_FATTO = 'Tutto fatto oggi! 🎉';

function Conteggi({ oggi }) {
  const { storicoCompletamenti } = useAttivita();
  const { utenti } = useApp();
  const { impostazioni } = useImpostazioni();
  const [inizio] = settimanaDi(oggi, impostazioni.primoGiornoSettimana);
  const settimana = storicoCompletamenti.filter((s) => s.data >= inizio && s.data <= oggi).length;
  const fatteDa = (id) => storicoCompletamenti.filter((s) => s.data === oggi && s.utenteId === id).length;

  return (
    <Riga larga sx={{ flexWrap: 'wrap' }}>
      {[
        ...utenti.map((u) => [`Completate da ${u.nome}`, `${fatteDa(u.id)} oggi`]),
        ['Questa settimana', `${settimana} totali`],
      ].map(([titolo, valore]) => (
        <Box key={titolo}>
          <Typography variant="caption">{titolo}</Typography>
          <Typography sx={{ fontWeight: 700 }}>{valore}</Typography>
        </Box>
      ))}
    </Riga>
  );
}

function RiepilogoAttivita() {
  const { attivita } = useAttivita();
  const oggi = oggiLocale();
  const diOggi = attivita.filter((t) => cadeIl(t, oggi));
  const fatte = diOggi.filter((t) => t.completato).length;
  const tuttoFatto = diOggi.length > 0 && fatte === diOggi.length;

  const [aperto, setAperto] = useState(!tuttoFatto);
  useEffect(() => setAperto(!tuttoFatto), [tuttoFatto]);

  const Freccia = aperto ? ExpandLessRoundedIcon : ExpandMoreRoundedIcon;
  const data = formattaData(oggi, { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <SchedaColorata>
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        <Riga larga>
          <Riga>
            {!aperto && <CheckCircleOutlineRoundedIcon fontSize="small" />}
            <Typography
              variant="subtitle2"
              sx={{ textTransform: 'capitalize', fontWeight: aperto ? 400 : 700 }}
            >
              {aperto ? `✅ ${data}` : TUTTO_FATTO}
            </Typography>
          </Riga>
          {tuttoFatto && (
            <IconButton
              size="small"
              aria-label="Dettagli di oggi"
              aria-expanded={aperto}
              onClick={() => setAperto(!aperto)}
              sx={{ color: 'white' }}
            >
              <Freccia fontSize="small" />
            </IconButton>
          )}
        </Riga>

        <Collapse in={aperto}>
          <Riga sx={{ mt: 1.5, mb: 2 }}>
            {tuttoFatto && <CheckCircleOutlineRoundedIcon />}
            <Typography variant="h6">
              {diOggi.length === 0 && 'Nessuna attività per oggi 🎉'}
              {tuttoFatto && TUTTO_FATTO}
              {fatte < diOggi.length && `${fatte}/${diOggi.length} attività completate`}
            </Typography>
          </Riga>
          <Divider sx={{ borderColor: 'rgba(255,255,255,0.2)', mb: 2 }} />
          <Conteggi oggi={oggi} />
        </Collapse>
      </CardContent>
    </SchedaColorata>
  );
}

export default RiepilogoAttivita;
