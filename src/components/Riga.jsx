import React from 'react';
import { Box } from '@mui/material';

// Elementi affiancati; con "larga" vanno ai due lati
function Riga({ larga, sx, ...props }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        ...(larga && { justifyContent: 'space-between' }),
        ...sx,
      }}
      {...props}
    />
  );
}

export default Riga;
