import React from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useAttivita } from '../../context/AttivitaContext';
import { useImpostazioni } from '../../context/ImpostazioniContext';
import { entrata } from '../../tema';
import { formattaData, getAttivitaPerData, GIORNI, giorno, settimanaDi } from '../../utils/helpers';
import Riga from '../Riga';

function Giorno({ data, oggi }) {
  const { persona } = useApp();
  const { attivita } = useAttivita();
  const delGiorno = getAttivitaPerData(attivita, data);
  const persone = [...new Set(delGiorno.map((t) => t.assegnatoId))].slice(0, 3);
  const deiTutti = oggi ? 'rgba(255,255,255,0.7)' : 'text.secondary';

  return (
    <Box
      component={Link}
      to="/calendario"
      state={{ data }}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        py: 1,
        minWidth: 0,
        borderRadius: 2,
        color: oggi && 'primary.contrastText',
        bgcolor: oggi && 'primary.main',
        '&:hover': { bgcolor: oggi ? 'primary.dark' : 'action.hover' },
        '&:active': { transform: 'scale(0.9)' },
        transition: 'background-color 220ms var(--ease-out), transform 300ms var(--spring)',
      }}
    >
      <Box component="span" sx={visuallyHidden}>
        {formattaData(data, { weekday: 'long' })}, {delGiorno.length} attività
      </Box>
      <Typography
        aria-hidden
        variant="caption"
        color={oggi ? 'inherit' : 'textSecondary'}
        sx={{ fontWeight: 600, lineHeight: 1.2, fontSize: '0.7rem' }}
      >
        {GIORNI[giorno(data).getDay()][0]}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: oggi ? 800 : 500, lineHeight: 1.4 }}>
        {giorno(data).getDate()}
      </Typography>
      <Box sx={{ display: 'flex', gap: '2px', mt: '2px', minHeight: 6 }}>
        {persone.map((id) => (
          <Box
            key={id}
            sx={{
              width: 4,
              height: 4,
              borderRadius: '50%',
              bgcolor: id ? persona(id).coloreAvatar : deiTutti,
            }}
          />
        ))}
      </Box>
    </Box>
  );
}

function Settimana({ oggi }) {
  const { impostazioni } = useImpostazioni();
  return (
    <Card sx={{ mb: 2, ...entrata(180) }}>
      <CardContent sx={{ p: 2 }}>
        <Riga larga sx={{ mb: 1.5 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            📅 Questa settimana
          </Typography>
          <Typography
            variant="caption"
            color="primary"
            sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', minHeight: 44 }}
            component={Link}
            to="/calendario"
          >
            Vedi tutto →
          </Typography>
        </Riga>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>
          {settimanaDi(oggi, impostazioni.primoGiornoSettimana).map((data) => (
            <Giorno key={data} data={data} oggi={data === oggi} />
          ))}
        </Box>
      </CardContent>
    </Card>
  );
}

export default Settimana;
