import React, { useState } from 'react';
import { Box, Divider, Typography } from '@mui/material';
import { useLocation } from 'react-router-dom';
import AggiuntaTask from '../components/Attivita/AggiuntaTask';
import BottoneAggiungi from '../components/BottoneAggiungi';
import AttivitaDelGiorno from '../components/Calendario/AttivitaDelGiorno';
import Giorno from '../components/Calendario/Giorno';
import Scorri from '../components/Scorri';
import { useImpostazioni } from '../context/ImpostazioniContext';
import { formattaData, GIORNI, giorno, oggiLocale, settimaneDelMese } from '../utils/helpers';
import { meseSpostato } from '../utils/statistiche';

const SETTE_COLONNE = { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' };

function Calendario() {
  const oggi = oggiLocale();
  const { state } = useLocation();
  const { impostazioni } = useImpostazioni();
  const [scelto, setScelto] = useState(state?.data ?? oggi);
  const [mese, setMese] = useState(scelto.slice(0, 7));
  const [aperto, setAperto] = useState(false);
  const [inModifica, setInModifica] = useState(null);

  const giorni = settimaneDelMese(mese, impostazioni.primoGiornoSettimana);
  const apri = (task) => {
    setInModifica(task);
    setAperto(true);
  };

  return (
    <Box sx={{ p: 2, pb: 10 }}>
      <Scorri
        di="Mese"
        onScorri={(di) => setMese(meseSpostato(mese, di))}
        sx={{ bgcolor: 'action.hover', borderRadius: 3, px: 1, mb: 1.5 }}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 700, textTransform: 'capitalize' }}>
          {formattaData(`${mese}-01`, { month: 'long', year: 'numeric' })}
        </Typography>
      </Scorri>

      <Box sx={{ ...SETTE_COLONNE, mb: 0.5 }}>
        {giorni.slice(0, 7).map((data) => (
          <Typography
            key={data}
            variant="caption"
            color="textSecondary"
            sx={{ fontWeight: 700, textAlign: 'center', fontSize: '0.7rem' }}
          >
            {GIORNI[giorno(data).getDay()]}
          </Typography>
        ))}
      </Box>
      <Box sx={{ ...SETTE_COLONNE, gap: '2px', mb: 2 }}>
        {giorni.map((data) =>
          data.startsWith(mese) ? (
            <Giorno
              key={data}
              data={data}
              oggi={data === oggi}
              scelto={data === scelto}
              onScegli={setScelto}
            />
          ) : (
            <Box key={data} sx={{ height: 44 }} />
          ),
        )}
      </Box>
      <Divider sx={{ mb: 2 }} />

      <AttivitaDelGiorno data={scelto} onModifica={apri} />

      <BottoneAggiungi nome="Aggiungi attività" size="medium" onClick={() => apri(null)} />
      <AggiuntaTask aperto={aperto} onChiudi={() => setAperto(false)} attivitaInModifica={inModifica} />
    </Box>
  );
}

export default Calendario;
