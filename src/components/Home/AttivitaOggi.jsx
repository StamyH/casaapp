import React from 'react';
import { Checkbox, Chip, Typography } from '@mui/material';
import { useApp } from '../../context/AppContext';
import { useAttivita } from '../../context/AttivitaContext';
import Riga from '../Riga';
import Riquadro from './Riquadro';

function AttivitaOggi({ attivita, fatte }) {
  const { utenteAttivo, persona } = useApp();
  const { toggleAttivita } = useAttivita();

  return (
    <Riquadro
      titolo="☀️ Oggi"
      ritardo={240}
      accanto={
        <Chip
          label={`${fatte}/${attivita.length}`}
          size="small"
          color={fatte === attivita.length ? 'success' : 'default'}
        />
      }
      voci={attivita}
      riga={(task) => (
        <>
          <Riga>
            <Checkbox
              checked={task.completato}
              slotProps={{ input: { 'aria-label': task.titolo } }}
              onChange={() => toggleAttivita(task.id, utenteAttivo?.id)}
              size="small"
              sx={{ p: 0.5, '&.Mui-checked': { color: 'success.main' } }}
            />
            <Typography
              variant="body2"
              sx={task.completato && { color: 'text.secondary', textDecoration: 'line-through' }}
            >
              {task.titolo}
            </Typography>
          </Riga>
          <Chip
            label={task.assegnatoId ? `👤 ${persona(task.assegnatoId).nome}` : '👥 Tutti'}
            size="small"
            sx={{ fontSize: '0.65rem' }}
          />
        </>
      )}
    />
  );
}

export default AttivitaOggi;
