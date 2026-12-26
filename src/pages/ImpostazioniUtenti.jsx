import React from 'react';
import { Box, Card, Divider, Stack, Typography } from '@mui/material';
import GestioneUtenti from '../components/GestioneUtenti';

const Elenco = ({ children }) => (
  <Card sx={{ mb: 3 }}>
    <Stack divider={<Divider />}>{children}</Stack>
  </Card>
);

function ImpostazioniUtenti() {
  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
        Gestisci gli utenti della casa. Non puoi eliminare l'ultimo utente rimasto.
      </Typography>
      <GestioneUtenti contenitore={Elenco} />
    </Box>
  );
}

export default ImpostazioniUtenti;
