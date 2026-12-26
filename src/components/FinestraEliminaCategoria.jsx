import React, { useState } from 'react';
import { Typography } from '@mui/material';
import { useCategorie } from '../hooks/useCategorie';
import Finestra from './Finestra';
import Tendina from './Tendina';

// Chiede dove spostare le spese della categoria che si toglie
function FinestraEliminaCategoria({ nome, onChiudi }) {
  const { opzioni, etichetta, elimina } = useCategorie();
  const [scelta, setScelta] = useState(null);
  const altre = opzioni.filter((o) => o.value !== nome);
  const nuova = altre.some((o) => o.value === scelta) ? scelta : altre[0]?.value;

  return (
    <Finestra
      aperta={!!nome}
      titolo="Elimina categoria"
      conferma="Elimina"
      pericolo
      onConferma={() => {
        elimina(nome, nuova);
        onChiudi();
      }}
      onChiudi={onChiudi}
    >
      <Typography sx={{ mb: 2 }}>
        Le spese in <strong>{nome && etichetta(nome)}</strong> verranno spostate in:
      </Typography>
      <Tendina
        size="small"
        label="Nuova categoria"
        opzioni={altre}
        value={nuova ?? ''}
        onScegli={setScelta}
      />
    </Finestra>
  );
}

export default FinestraEliminaCategoria;
