import React, { useState } from 'react';
import { IconButton, TextField } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { useCategorie } from '../hooks/useCategorie';
import Riga from './Riga';

// Il campo per aggiungere una categoria, con l'icona scelta accanto (children)
function NuovaCategoria({ icona, onAggiunta, children }) {
  const { aggiungi } = useCategorie();
  const [nome, setNome] = useState('');
  const [errore, setErrore] = useState('');

  const salva = () => {
    const nuova = nome.trim().toLowerCase();
    if (!nuova) return;
    if (!aggiungi(nuova, icona.trim())) {
      setErrore('Questa categoria esiste già');
      return;
    }
    setNome('');
    onAggiunta();
  };

  return (
    <Riga sx={{ alignItems: 'flex-start' }}>
      {children}
      <TextField
        label="Nuova categoria"
        fullWidth
        size="small"
        value={nome}
        onChange={(e) => {
          setNome(e.target.value);
          setErrore('');
        }}
        onKeyDown={(e) => e.key === 'Enter' && salva()}
        placeholder="es. palestra"
        slotProps={{ htmlInput: { maxLength: 30 } }}
        error={!!errore}
        helperText={errore}
      />
      <IconButton
        aria-label="Aggiungi categoria"
        onClick={salva}
        disabled={!nome.trim()}
        sx={{
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          borderRadius: 2,
          '&:hover': { bgcolor: 'primary.dark' },
        }}
      >
        <AddRoundedIcon />
      </IconButton>
    </Riga>
  );
}

export default NuovaCategoria;
