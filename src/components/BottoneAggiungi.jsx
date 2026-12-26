import React from 'react';
import { Fab } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';

// Il "+" sempre visibile in basso a destra
function BottoneAggiungi({ nome, ...props }) {
  return (
    <Fab
      color="primary"
      aria-label={nome}
      sx={{
        position: 'fixed',
        bottom: 'calc(80px + env(safe-area-inset-bottom))',
        right: 24,
        boxShadow: 4,
        animation: 'fabPop var(--dur-lg) var(--spring) 120ms both',
      }}
      {...props}
    >
      <AddRoundedIcon />
    </Fab>
  );
}

export default BottoneAggiungi;
