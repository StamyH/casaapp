import React from 'react';
import { Box, Typography } from '@mui/material';

function Vuoto({ simbolo, testo }) {
  return (
    <Box sx={{ textAlign: 'center', mt: 6 }}>
      <Typography sx={{ fontSize: '2.5rem' }}>{simbolo}</Typography>
      <Typography color="textSecondary" sx={{ mt: 1 }}>
        {testo}
      </Typography>
    </Box>
  );
}

export default Vuoto;
