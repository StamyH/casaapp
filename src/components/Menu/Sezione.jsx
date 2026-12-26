import React from 'react';
import { Box, Divider, Typography } from '@mui/material';

export function Etichetta({ children }) {
  return (
    <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mb: 1 }}>
      {children}
    </Typography>
  );
}

function Sezione({ titolo, children }) {
  return (
    <>
      <Box>
        <Typography
          variant="overline"
          component="h3"
          color="textSecondary"
          sx={{ fontWeight: 700, display: 'block', mb: 1.5, letterSpacing: 1 }}
        >
          {titolo}
        </Typography>
        {children}
      </Box>
      <Divider />
    </>
  );
}

export default Sezione;
