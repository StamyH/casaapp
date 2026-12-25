import React, { useState } from 'react';
import { Box, TextField, Typography, IconButton, InputAdornment } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { useImpostazioni } from '../context/ImpostazioniContext';
import { useSpese } from '../context/SpeseContext';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';

function ImpostazioniCategorie() {
  const { impostazioni, aggiornaImpostazioni } = useImpostazioni();
  const { riassegnaCategoria } = useSpese();
  const [nuovaCategoria, setNuovaCategoria] = useState('');
  const [icona, setIcona] = useState('');
  const [errore, setErrore] = useState('');

  const aggiungi = () => {
    const valore = nuovaCategoria.trim().toLowerCase();
    if (!valore) return;

    if (impostazioni.categorie.some((c) => c.nome === valore)) {
      setErrore('Questa categoria esiste già');
      return;
    }

    aggiornaImpostazioni({
      categorie: [...impostazioni.categorie, { nome: valore, icona: icona.trim() || '📦' }],
    });
    setNuovaCategoria('');
    setIcona('');
    setErrore('');
  };

  const cambiaBudget = (cat, euro) => {
    const budget = Math.round(parseFloat(euro) * 100);
    aggiornaImpostazioni({
      categorie: impostazioni.categorie.map((c) =>
        c.nome === cat.nome ? { ...c, budget: budget > 0 ? budget : undefined } : c,
      ),
    });
  };

  const elimina = (cat) => {
    if (impostazioni.categorie.length <= 1) return;
    const rimanenti = impostazioni.categorie.filter((c) => c.nome !== cat.nome);
    riassegnaCategoria(cat.nome, rimanenti[0].nome);
    aggiornaImpostazioni({ categorie: rimanenti });
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
        Il budget è quanto vuoi spendere al massimo ogni mese: lo segui nelle Statistiche. Deve rimanere
        almeno una categoria.
      </Typography>

      <Box component="ul" sx={{ m: 0, mb: 3, p: 0, listStyle: 'none' }}>
        {impostazioni.categorie.map((cat) => {
          const nome = cat.nome.charAt(0).toUpperCase() + cat.nome.slice(1);
          return (
            <Box component="li" key={cat.nome} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Typography sx={{ flex: 1, minWidth: 0, fontWeight: 600, overflowWrap: 'anywhere' }}>
                {cat.icona} {nome}
              </Typography>
              <TextField
                type="number"
                size="small"
                defaultValue={cat.budget ? cat.budget / 100 : ''}
                onChange={(e) => cambiaBudget(cat, e.target.value)}
                placeholder="Budget"
                slotProps={{
                  htmlInput: {
                    min: 1,
                    step: 1,
                    inputMode: 'decimal',
                    'aria-label': `Budget al mese per ${nome}`,
                  },
                  input: { endAdornment: <InputAdornment position="end">€</InputAdornment> },
                }}
                sx={{ width: 130 }}
              />
              <IconButton
                aria-label={`Rimuovi ${nome}`}
                disabled={impostazioni.categorie.length <= 1}
                onClick={() => elimina(cat)}
              >
                <DeleteRoundedIcon fontSize="small" />
              </IconButton>
            </Box>
          );
        })}
      </Box>

      <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
        {/* Campo emoji libero */}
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
        <TextField
          label="Nuova categoria"
          fullWidth
          size="small"
          value={nuovaCategoria}
          onChange={(e) => {
            setNuovaCategoria(e.target.value);
            setErrore('');
          }}
          onKeyDown={(e) => e.key === 'Enter' && aggiungi()}
          placeholder="es. palestra"
          error={!!errore}
          helperText={errore}
        />
        <IconButton
          color="primary"
          aria-label="Aggiungi categoria"
          onClick={aggiungi}
          disabled={!nuovaCategoria.trim()}
          sx={{
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            borderRadius: 2,
            '&:hover': { bgcolor: 'primary.dark' },
            mt: 0.25,
          }}
        >
          <AddRoundedIcon />
        </IconButton>
      </Box>
    </Box>
  );
}

export default ImpostazioniCategorie;
