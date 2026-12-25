import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  Checkbox,
  FormControlLabel,
  IconButton,
  TextField,
  Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { useAvvisi } from '../context/AvvisiContext';
import { useLocalStorage } from '../hooks/useLocalStorage';

const uguali = (a, b) => a.toLowerCase() === b.toLowerCase();

function Lista() {
  const [lista, setLista] = useLocalStorage('casaapp_lista', () => []);
  const [nome, setNome] = useState('');
  const avvisa = useAvvisi();

  const daPrendere = lista.filter((v) => !v.presa);
  const prese = lista.filter((v) => v.presa);

  const aggiungi = (e) => {
    e.preventDefault();
    const nuovo = nome.trim();
    if (!nuovo) return;
    // Se c'era già torna tra le cose da prendere, senza doppioni
    setLista((prev) => [
      ...prev.filter((v) => !uguali(v.nome, nuovo)),
      { id: crypto.randomUUID(), nome: nuovo, presa: false },
    ]);
    setNome('');
  };

  const spunta = (id) => setLista((prev) => prev.map((v) => (v.id === id ? { ...v, presa: !v.presa } : v)));

  const togliPrese = () => {
    setLista(daPrendere);
    avvisa(prese.length === 1 ? '1 voce tolta' : `${prese.length} voci tolte`, () =>
      setLista((prev) => [...prev, ...prese]),
    );
  };

  const righe = (voci) =>
    voci.map((v) => (
      <Box component="li" key={v.id}>
        <FormControlLabel
          control={<Checkbox checked={v.presa} onChange={() => spunta(v.id)} />}
          label={v.nome}
          sx={{
            display: 'flex',
            m: 0,
            px: 1,
            overflowWrap: 'anywhere',
            ...(v.presa && { color: 'text.secondary', textDecoration: 'line-through' }),
          }}
        />
      </Box>
    ));

  return (
    <Box sx={{ p: 2 }}>
      <Box component="form" onSubmit={aggiungi} sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <TextField
          fullWidth
          size="small"
          label="Cosa manca?"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          slotProps={{ htmlInput: { maxLength: 60, enterKeyHint: 'done' } }}
        />
        <IconButton type="submit" aria-label="Aggiungi alla lista" color="primary" disabled={!nome.trim()}>
          <AddRoundedIcon />
        </IconButton>
      </Box>

      {daPrendere.length > 0 ? (
        <Card variant="outlined" component="ul" sx={{ m: 0, p: 1, listStyle: 'none' }}>
          {righe(daPrendere)}
        </Card>
      ) : (
        <Typography sx={{ color: 'text.secondary', textAlign: 'center', py: 4 }}>
          {prese.length > 0 ? 'Preso tutto! 🎉' : 'La lista è vuota'}
        </Typography>
      )}

      {prese.length > 0 && (
        <>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              Prese
            </Typography>
            <Button onClick={togliPrese}>Togli le prese</Button>
          </Box>
          <Box component="ul" sx={{ m: 0, p: 1, listStyle: 'none' }}>
            {righe(prese)}
          </Box>
        </>
      )}
    </Box>
  );
}

export default Lista;
