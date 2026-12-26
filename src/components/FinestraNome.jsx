import React, { useEffect, useState } from 'react';
import { TextField } from '@mui/material';
import { MAX_NOME, NOME_DOPPIO } from '../utils/helpers';
import Finestra from './Finestra';

// Il nome di una persona. onSalva risponde se è andato bene: se no, il nome c'è già
function FinestraNome({ aperta, titolo, iniziale = '', conferma, onSalva, onChiudi }) {
  const [nome, setNome] = useState(iniziale);
  const [errore, setErrore] = useState('');

  useEffect(() => {
    if (!aperta) return;
    setNome(iniziale);
    setErrore('');
  }, [aperta, iniziale]);

  const salva = () => {
    if (!nome.trim()) return;
    if (onSalva(nome.trim())) onChiudi();
    else setErrore(NOME_DOPPIO);
  };

  return (
    <Finestra
      aperta={aperta}
      titolo={titolo}
      conferma={conferma}
      onConferma={salva}
      onChiudi={onChiudi}
      bloccata={!nome.trim()}
    >
      <TextField
        autoFocus
        fullWidth
        label="Nome"
        value={nome}
        onChange={(e) => {
          setNome(e.target.value);
          setErrore('');
        }}
        onKeyDown={(e) => e.key === 'Enter' && salva()}
        slotProps={{ htmlInput: { maxLength: MAX_NOME } }}
        error={!!errore}
        helperText={errore || `${nome.length}/${MAX_NOME}`}
        sx={{ mt: 1 }}
      />
    </Finestra>
  );
}

export default FinestraNome;
