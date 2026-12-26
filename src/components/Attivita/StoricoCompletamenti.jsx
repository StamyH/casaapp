import React, { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useApp } from '../../context/AppContext';
import { useAttivita } from '../../context/AttivitaContext';
import { formattaData } from '../../utils/helpers';
import Apribile from '../Apribile';
import Riga from '../Riga';

const QUANTI = 20;

function StoricoCompletamenti() {
  const { storicoCompletamenti: storico } = useAttivita();
  const { persona } = useApp();
  const [aperto, setAperto] = useState(false);
  if (storico.length === 0) return null;

  return (
    <Box sx={{ mt: 3 }}>
      <Apribile
        aperto={aperto}
        onCambia={() => setAperto(!aperto)}
        titolo={
          <Typography variant="subtitle2" component="span" color="textSecondary" sx={{ fontWeight: 700 }}>
            📋 Storico completamenti ({storico.length})
          </Typography>
        }
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
          {storico
            .slice(-QUANTI)
            .reverse()
            .map((s) => (
              <Riga key={s.id} larga sx={{ p: 1.25, borderRadius: 2, bgcolor: 'action.hover' }}>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {s.titolo}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    👤 {persona(s.utenteId).nome}
                  </Typography>
                </Box>
                <Typography variant="caption" color="textSecondary">
                  {formattaData(s.data)}
                </Typography>
              </Riga>
            ))}
        </Box>
      </Apribile>
    </Box>
  );
}

export default StoricoCompletamenti;
