import React, { useState } from 'react';
import { Box, IconButton, InputAdornment, TextField, Typography } from '@mui/material';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import FinestraEliminaCategoria from '../components/FinestraEliminaCategoria';
import NuovaCategoria from '../components/NuovaCategoria';
import Riga from '../components/Riga';
import { useCategorie } from '../hooks/useCategorie';
import { maiuscola } from '../utils/helpers';

function ImpostazioniCategorie() {
  const { categorie, etichetta, cambiaBudget } = useCategorie();
  const [icona, setIcona] = useState('');
  const [daEliminare, setDaEliminare] = useState(null);

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
        Il budget è quanto vuoi spendere al massimo ogni mese: lo segui nelle Statistiche. Deve rimanere
        almeno una categoria.
      </Typography>

      <Box component="ul" sx={{ m: 0, mb: 3, p: 0, listStyle: 'none' }}>
        {categorie.map(({ nome, budget }) => (
          <Riga component="li" key={nome} sx={{ mb: 1 }}>
            <Typography sx={{ flex: 1, minWidth: 0, fontWeight: 600, overflowWrap: 'anywhere' }}>
              {etichetta(nome)}
            </Typography>
            <TextField
              type="number"
              size="small"
              defaultValue={budget ? budget / 100 : ''}
              onChange={(e) => cambiaBudget(nome, e.target.value)}
              placeholder="Budget"
              slotProps={{
                htmlInput: {
                  min: 1,
                  step: 1,
                  inputMode: 'decimal',
                  'aria-label': `Budget al mese per ${maiuscola(nome)}`,
                },
                input: { endAdornment: <InputAdornment position="end">€</InputAdornment> },
              }}
              sx={{ width: 130 }}
            />
            <IconButton
              aria-label={`Rimuovi ${maiuscola(nome)}`}
              disabled={categorie.length <= 1}
              onClick={() => setDaEliminare(nome)}
            >
              <DeleteRoundedIcon fontSize="small" />
            </IconButton>
          </Riga>
        ))}
      </Box>

      <NuovaCategoria icona={icona} onAggiunta={() => setIcona('')}>
        <TextField
          label="Emoji"
          size="small"
          value={icona}
          onChange={(e) => setIcona(e.target.value)}
          placeholder="🛒"
          slotProps={{
            htmlInput: {
              maxLength: 16,
              style: { fontSize: '1.4rem', textAlign: 'center', width: 40, padding: '6px 4px' },
            },
          }}
          sx={{ width: 76, flexShrink: 0 }}
        />
      </NuovaCategoria>
      <FinestraEliminaCategoria nome={daEliminare} onChiudi={() => setDaEliminare(null)} />
    </Box>
  );
}

export default ImpostazioniCategorie;
