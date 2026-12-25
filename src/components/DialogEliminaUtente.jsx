import React from 'react';
import { Button, Dialog, DialogTitle, DialogContent, DialogActions, Typography } from '@mui/material';
import { useApp } from '../context/AppContext';
import { useSpese } from '../context/SpeseContext';
import { haContiAperti } from '../utils/helpers';

function DialogEliminaUtente({ utente, onChiudi }) {
  const { persone, eliminaUtente } = useApp();
  const { spese } = useSpese();
  const bloccato = !!utente && haContiAperti(spese, persone, utente.id);

  return (
    <Dialog open={!!utente} onClose={onChiudi} fullWidth maxWidth="xs">
      <DialogTitle sx={{ fontWeight: 700 }}>Elimina utente</DialogTitle>
      <DialogContent>
        {bloccato ? (
          <Typography>Prima salda i conti con questa persona.</Typography>
        ) : (
          <Typography>
            Sei sicuro di voler eliminare <strong>{utente?.nome}</strong>? Le sue spese e attività rimarranno
            registrate.
          </Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onChiudi}>Annulla</Button>
        <Button
          variant="contained"
          color="error"
          disabled={bloccato}
          onClick={() => {
            eliminaUtente(utente.id);
            onChiudi();
          }}
        >
          Elimina
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default DialogEliminaUtente;
