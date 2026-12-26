import React, { useEffect, useState } from 'react';
import { Box, Button, Drawer, IconButton, Typography } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import Finestra from './Finestra';
import Riga from './Riga';

function Elimina({ nome, onElimina }) {
  const [conferma, setConferma] = useState(false);
  if (!conferma)
    return (
      <Button fullWidth color="error" onClick={() => setConferma(true)} sx={{ mt: 1 }}>
        Elimina {nome}
      </Button>
    );
  return (
    <Box sx={{ mt: 2, p: 2, borderRadius: 2, bgcolor: 'error.light' }}>
      <Typography variant="body2" sx={{ mb: 1, fontWeight: 700, color: 'error.dark' }}>
        Sei sicuro di voler eliminare questa {nome}?
      </Typography>
      <Riga>
        <Button
          fullWidth
          variant="outlined"
          onClick={() => setConferma(false)}
          sx={{ borderColor: 'error.dark', color: 'error.dark' }}
        >
          Annulla
        </Button>
        <Button fullWidth variant="contained" color="error" onClick={onElimina}>
          Elimina
        </Button>
      </Riga>
    </Box>
  );
}

// Il modulo che sale dal basso per aggiungere o modificare ("nome": spesa o attività).
// Senza onElimina è un'aggiunta. Se ci sono modifiche chiede prima di chiudere.
function Pannello({ aperto, nome, icona, modificato, bloccato, onSalva, onElimina, onChiudi, children }) {
  const [confermaUscita, setConfermaUscita] = useState(false);
  useEffect(() => setConfermaUscita(false), [aperto]);

  const chiudi = () => (modificato ? setConfermaUscita(true) : onChiudi());

  return (
    <>
      <Drawer
        anchor="bottom"
        open={aperto}
        onClose={chiudi}
        slotProps={{
          paper: {
            'aria-label': nome[0].toUpperCase() + nome.slice(1),
            sx: { borderRadius: '24px 24px 0 0', maxHeight: '92vh' },
          },
        }}
      >
        <Box sx={{ p: 3, overflowY: 'auto' }}>
          <Riga larga sx={{ mb: 3 }}>
            <Typography variant="h6">
              {onElimina ? `✏️ Modifica ${nome}` : `${icona} Nuova ${nome}`}
            </Typography>
            <IconButton aria-label="Chiudi" onClick={chiudi} size="small">
              <CloseRoundedIcon />
            </IconButton>
          </Riga>

          {children}

          <Button
            fullWidth
            variant="contained"
            size="large"
            disabled={bloccato}
            onClick={onSalva}
            sx={{ borderRadius: 3, py: 1.5, fontWeight: 700 }}
          >
            {onElimina ? 'Salva modifiche' : `Aggiungi ${nome}`}
          </Button>
          {onElimina && <Elimina nome={nome} onElimina={onElimina} />}
        </Box>
      </Drawer>

      <Finestra
        aperta={confermaUscita}
        titolo="Modifiche non salvate"
        annulla="Continua"
        conferma="Esci senza salvare"
        pericolo
        onConferma={onChiudi}
        onChiudi={() => setConfermaUscita(false)}
      >
        <Typography variant="body2">
          Hai modificato {nome[0] === 'a' ? "l'" : 'la '}
          {nome} ma non hai salvato. Vuoi uscire senza salvare?
        </Typography>
      </Finestra>
    </>
  );
}

export default Pannello;
