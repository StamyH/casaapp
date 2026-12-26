import React from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';

// Una domanda con due risposte
function Finestra({
  aperta,
  titolo,
  children,
  conferma,
  onConferma,
  annulla = 'Annulla',
  onAnnulla,
  onChiudi,
  bloccata,
  pericolo,
}) {
  return (
    <Dialog open={aperta} onClose={onChiudi} fullWidth maxWidth="xs">
      <DialogTitle sx={{ fontWeight: 700 }}>{titolo}</DialogTitle>
      <DialogContent>{children}</DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onAnnulla ?? onChiudi}>{annulla}</Button>
        <Button
          variant="contained"
          color={pericolo ? 'error' : 'primary'}
          disabled={bloccata}
          onClick={onConferma}
        >
          {conferma}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default Finestra;
