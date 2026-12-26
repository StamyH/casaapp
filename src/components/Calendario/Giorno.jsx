import React from 'react';
import { Box, ButtonBase, Typography } from '@mui/material';
import { useApp } from '../../context/AppContext';
import { useAttivita } from '../../context/AttivitaContext';
import { completamentoDel, formattaData, getAttivitaPerData, giorno } from '../../utils/helpers';

const opacita = (parte) => (parte === 1 ? 1 : parte > 0 ? 0.55 : 0.3);

// Un pallino per colore, con la parte più alta di attività fatte
function pallini(attivita, storico, data, { utenti, persona }) {
  const parti = {};
  new Set(attivita.map((t) => t.assegnatoId)).forEach((id) => {
    const sue = attivita.filter((t) => t.assegnatoId === id);
    const parte = sue.filter((t) => completamentoDel(t, storico, data)).length / sue.length;
    (id ? [persona(id)] : utenti).forEach(({ coloreAvatar }) => {
      parti[coloreAvatar] = Math.max(parte, parti[coloreAvatar] ?? 0);
    });
  });
  return Object.entries(parti).slice(0, 3);
}

function Giorno({ data, oggi, scelto, onScegli }) {
  const app = useApp();
  const { attivita, storicoCompletamenti } = useAttivita();
  const delGiorno = getAttivitaPerData(attivita, data);

  return (
    <ButtonBase
      aria-pressed={scelto}
      aria-label={`${formattaData(data, { day: 'numeric', month: 'long' })}, ${delGiorno.length} attività`}
      onClick={() => onScegli(data)}
      sx={{
        height: 44,
        flexDirection: 'column',
        borderRadius: 1.5,
        bgcolor: scelto ? 'primary.main' : oggi && 'action.selected',
        '&:hover': { bgcolor: scelto ? 'primary.dark' : 'action.hover' },
        transition: 'background-color 0.15s',
      }}
    >
      <Typography
        variant="caption"
        sx={{
          fontWeight: oggi || scelto ? 800 : 400,
          color: scelto ? 'primary.contrastText' : oggi ? 'primary.main' : 'text.primary',
          lineHeight: 1.2,
        }}
      >
        {giorno(data).getDate()}
      </Typography>
      {delGiorno.length > 0 && (
        <Box sx={{ display: 'flex', gap: '2px', mt: '3px' }}>
          {pallini(delGiorno, storicoCompletamenti, data, app).map(([colore, parte]) => (
            <Box
              key={colore}
              sx={{
                width: 5,
                height: 5,
                borderRadius: '50%',
                bgcolor: scelto ? 'rgba(255,255,255,0.9)' : colore,
                opacity: scelto ? 1 : opacita(parte),
              }}
            />
          ))}
        </Box>
      )}
    </ButtonBase>
  );
}

export default Giorno;
