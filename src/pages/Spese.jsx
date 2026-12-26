import React, { useState } from 'react';
import { Box, Typography } from '@mui/material';
import BottoneAggiungi from '../components/BottoneAggiungi';
import Filtri from '../components/Filtri';
import Riga from '../components/Riga';
import AggiuntaSpesa from '../components/Spese/AggiuntaSpesa';
import Bilancio from '../components/Spese/Bilancio';
import ScambioCsv from '../components/Spese/ScambioCsv';
import SpesaCard from '../components/Spese/SpesaCard';
import Tendina from '../components/Tendina';
import Vuoto from '../components/Vuoto';
import { useApp } from '../context/AppContext';
import { useSpese } from '../context/SpeseContext';
import { useCategorie } from '../hooks/useCategorie';
import { useFiltri } from '../hooks/useFiltri';
import { raggruppaPerMese } from '../utils/helpers';

const ORDINI = {
  data_desc: ['Data (recenti)', (a, b) => b.data.localeCompare(a.data)],
  data_asc: ['Data (vecchie)', (a, b) => a.data.localeCompare(b.data)],
  importo_desc: ['Importo ↓', (a, b) => b.centesimi - a.centesimi],
  importo_asc: ['Importo ↑', (a, b) => a.centesimi - b.centesimi],
};
const ORDINAMENTI = Object.entries(ORDINI).map(([value, [label]]) => ({ value, label }));

const SENZA_FILTRI = { ricerca: '', categoria: 'tutte', pagatore: 'tutti', ordinamento: 'data_desc' };

const filtra = (spese, { ricerca, categoria, pagatore, ordinamento }) =>
  spese
    .filter(
      (s) =>
        [s.categoria, 'tutte'].includes(categoria) &&
        [s.pagatoreId, 'tutti'].includes(pagatore) &&
        s.descrizione.toLowerCase().includes(ricerca.toLowerCase()),
    )
    .sort(ORDINI[ordinamento][1]);

function Spese() {
  const { spese } = useSpese();
  const { utenti } = useApp();
  const { opzioni: categorie } = useCategorie();
  const filtri = useFiltri(SENZA_FILTRI);
  const { campo } = filtri;
  const [aperto, setAperto] = useState(false);
  const [inModifica, setInModifica] = useState(null);

  const scelte = filtra(spese, filtri.attivi);
  const apri = (spesa) => {
    setInModifica(spesa);
    setAperto(true);
  };

  return (
    <Box sx={{ p: 2 }}>
      <Bilancio />

      <Filtri filtri={filtri} cerca="Cerca spesa..." azioni={<ScambioCsv spese={scelte} />}>
        <Riga>
          <Tendina
            size="small"
            label="Categoria"
            opzioni={[{ value: 'tutte', label: 'Tutte' }, ...categorie]}
            {...campo('categoria')}
          />
          <Tendina
            size="small"
            label="Pagatore"
            opzioni={[
              { value: 'tutti', label: 'Tutti' },
              ...utenti.map((u) => ({ value: u.id, label: u.nome })),
            ]}
            {...campo('pagatore')}
          />
        </Riga>
        <Tendina size="small" label="Ordina per" opzioni={ORDINAMENTI} {...campo('ordinamento')} />
      </Filtri>

      {scelte.length === 0 && (
        <Vuoto
          simbolo="💸"
          testo={filtri.quanti > 0 ? 'Nessuna spesa trovata' : 'Nessuna spesa registrata'}
        />
      )}
      {Object.entries(raggruppaPerMese(scelte)).map(([mese, delMese]) => (
        <Box key={mese} sx={{ mb: 3 }}>
          <Riga larga sx={{ mb: 1 }}>
            <Typography
              variant="subtitle2"
              color="textSecondary"
              sx={{ fontWeight: 700, textTransform: 'capitalize' }}
            >
              {mese}
            </Typography>
            <Typography variant="caption" color="textSecondary">
              {delMese.length} {delMese.length === 1 ? 'spesa' : 'spese'}
            </Typography>
          </Riga>
          {delMese.map((spesa, i) => (
            <SpesaCard key={spesa.id} spesa={spesa} onModifica={apri} animIndex={i} />
          ))}
        </Box>
      ))}

      <BottoneAggiungi nome="Aggiungi spesa" onClick={() => apri(null)} />
      <AggiuntaSpesa aperto={aperto} onChiudi={() => setAperto(false)} spesaInModifica={inModifica} />
    </Box>
  );
}

export default Spese;
