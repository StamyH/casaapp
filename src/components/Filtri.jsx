import React, { useState } from 'react';
import { Box, Button, Chip, TextField, Typography } from '@mui/material';
import FilterListRoundedIcon from '@mui/icons-material/FilterListRounded';
import Apribile from './Apribile';
import Riga from './Riga';

// Ricerca, filtri della pagina (children) e pulsanti; "filtri" arriva da useFiltri
function Filtri({ filtri, cerca, azioni, children }) {
  const [aperto, setAperto] = useState(false);
  const { quanti, modificati, campo } = filtri;
  const etichetta = (testo, color) => (
    <Chip label={testo} size="small" color={color} sx={{ height: 20, fontSize: '0.65rem' }} />
  );

  return (
    <Apribile
      aperto={aperto}
      onCambia={() => setAperto(!aperto)}
      titolo={
        <>
          <FilterListRoundedIcon
            sx={{ fontSize: '1.1rem', color: quanti > 0 ? 'primary.main' : 'text.secondary' }}
          />
          <Typography
            variant="body2"
            sx={{ fontWeight: 600, color: quanti > 0 ? 'primary.main' : 'text.primary' }}
          >
            Filtri e ordinamento
          </Typography>
          {quanti > 0 && etichetta(quanti === 1 ? '1 attivo' : `${quanti} attivi`, 'primary')}
          {modificati && etichetta('non applicato', 'warning')}
        </>
      }
      sx={{
        p: 1.5,
        mb: 1.5,
        borderRadius: 3,
        border: '1px solid',
        borderColor: quanti > 0 ? 'primary.main' : 'divider',
        bgcolor: quanti > 0 ? 'action.selected' : 'background.paper',
      }}
    >
      <Box
        sx={{
          p: 2,
          mb: 2,
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
        }}
      >
        <TextField
          fullWidth
          size="small"
          label="Ricerca"
          placeholder={cerca}
          value={campo('ricerca').value}
          onChange={(e) => campo('ricerca').onScegli(e.target.value)}
        />
        {children}
        <Riga sx={{ mt: 0.5 }}>
          <Button fullWidth variant="outlined" size="small" onClick={filtri.azzera} sx={{ borderRadius: 2 }}>
            Azzera
          </Button>
          <Button
            fullWidth
            variant="contained"
            size="small"
            onClick={filtri.applica}
            disabled={!modificati}
            sx={{ borderRadius: 2 }}
          >
            Applica
          </Button>
          {azioni}
        </Riga>
      </Box>
    </Apribile>
  );
}

export default Filtri;
