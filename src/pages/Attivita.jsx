import React, { useState } from 'react';
import { Box, FormControlLabel, Switch, Typography } from '@mui/material';
import AggiuntaTask, { FREQUENZE, PRIORITA } from '../components/Attivita/AggiuntaTask';
import RiepilogoAttivita from '../components/Attivita/RiepilogoAttivita';
import StoricoCompletamenti from '../components/Attivita/StoricoCompletamenti';
import TaskList from '../components/Attivita/TaskList';
import BottoneAggiungi from '../components/BottoneAggiungi';
import Filtri from '../components/Filtri';
import Riga from '../components/Riga';
import Tendina from '../components/Tendina';
import { useApp } from '../context/AppContext';
import { useAttivita } from '../context/AttivitaContext';
import { useFiltri } from '../hooks/useFiltri';

const TUTTE = { value: 'tutte', label: 'Tutte' };
const ORDINI = {
  priorita: ['Priorità', () => 0], // ci pensa TaskList
  titolo_asc: ['Titolo A→Z', (a, b) => a.titolo.localeCompare(b.titolo)],
  titolo_desc: ['Titolo Z→A', (a, b) => b.titolo.localeCompare(a.titolo)],
};
const ORDINAMENTI = Object.entries(ORDINI).map(([value, [label]]) => ({ value, label }));

const SENZA_FILTRI = {
  ricerca: '',
  utente: 'tutti',
  frequenza: 'tutte',
  priorita: 'tutte',
  mostraCompletate: true,
  ordinamento: 'priorita',
};

const filtra = (attivita, { ricerca, utente, frequenza, priorita, ordinamento }) =>
  attivita
    .filter(
      (t) =>
        t.titolo.toLowerCase().includes(ricerca.toLowerCase()) &&
        [t.frequenza, 'tutte'].includes(frequenza) &&
        [t.priorita ?? 'media', 'tutte'].includes(priorita) &&
        (!t.assegnatoId || [t.assegnatoId, 'tutti'].includes(utente)),
    )
    .sort(ORDINI[ordinamento][1]);

function Attivita() {
  const { attivita } = useAttivita();
  const { utenti } = useApp();
  const filtri = useFiltri(SENZA_FILTRI);
  const { attivi, campo } = filtri;
  const [aperto, setAperto] = useState(false);
  const [inModifica, setInModifica] = useState(null);

  const persone = [
    { value: 'tutti', label: 'Tutti' },
    ...utenti.map((u) => ({ value: u.id, label: u.nome })),
  ];
  const completate = campo('mostraCompletate');
  const apri = (task) => {
    setInModifica(task);
    setAperto(true);
  };

  return (
    <Box sx={{ p: 2 }}>
      <RiepilogoAttivita />

      <Filtri filtri={filtri} cerca="Cerca attività...">
        <Riga>
          <Tendina size="small" label="Utente" opzioni={persone} {...campo('utente')} />
          <Tendina size="small" label="Frequenza" opzioni={[TUTTE, ...FREQUENZE]} {...campo('frequenza')} />
        </Riga>
        <Riga>
          <Tendina size="small" label="Priorità" opzioni={[TUTTE, ...PRIORITA]} {...campo('priorita')} />
          <Tendina size="small" label="Ordina per" opzioni={ORDINAMENTI} {...campo('ordinamento')} />
        </Riga>
        <FormControlLabel
          control={
            <Switch
              size="small"
              checked={completate.value}
              onChange={(e) => completate.onScegli(e.target.checked)}
            />
          }
          label={<Typography variant="body2">Mostra completate</Typography>}
          sx={{ ml: 0 }}
        />
      </Filtri>

      <TaskList
        attivita={filtra(attivita, attivi)}
        onModifica={apri}
        mostraCompletate={attivi.mostraCompletate}
      />
      <StoricoCompletamenti />

      <BottoneAggiungi nome="Aggiungi attività" onClick={() => apri(null)} />
      <AggiuntaTask aperto={aperto} onChiudi={() => setAperto(false)} attivitaInModifica={inModifica} />
    </Box>
  );
}

export default Attivita;
