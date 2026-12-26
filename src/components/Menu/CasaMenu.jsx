import React, { useState } from 'react';
import { Button, TextField } from '@mui/material';
import { useImpostazioni } from '../../context/ImpostazioniContext';
import Riga from '../Riga';
import Scelta from '../Scelta';
import { Etichetta } from './Sezione';

const PRIMO_GIORNO = [
  { value: 1, label: 'Lunedì' },
  { value: 0, label: 'Domenica' },
];

function CasaMenu() {
  const { impostazioni, aggiornaImpostazioni } = useImpostazioni();
  const [nome, setNome] = useState(impostazioni.nomeCasa);
  const nuovo = nome.trim();
  const salva = () => nuovo && aggiornaImpostazioni({ nomeCasa: nuovo });

  return (
    <>
      <Riga sx={{ mb: 2.5 }}>
        <TextField
          label="Nome della casa"
          fullWidth
          size="small"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && salva()}
        />
        <Button
          variant="contained"
          onClick={salva}
          disabled={!nuovo || nuovo === impostazioni.nomeCasa}
          sx={{ borderRadius: 2, flexShrink: 0 }}
        >
          Salva
        </Button>
      </Riga>

      <Etichetta>Primo giorno della settimana</Etichetta>
      <Scelta
        titolo="Primo giorno della settimana"
        size="small"
        opzioni={PRIMO_GIORNO}
        value={impostazioni.primoGiornoSettimana}
        onScegli={(primoGiornoSettimana) => aggiornaImpostazioni({ primoGiornoSettimana })}
      />
    </>
  );
}

export default CasaMenu;
