import React from 'react';
import { Box, Typography } from '@mui/material';
import AvatarPersona from '../components/AvatarPersona';
import Riga from '../components/Riga';
import SceltaModalita from '../components/SceltaModalita';
import { ColoreApp, ColoreAvatar } from '../components/SelettoreColore';
import { useApp } from '../context/AppContext';

function Sezione({ titolo, spiegazione, children }) {
  return (
    <Box>
      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: spiegazione ? 0.5 : 1.5 }}>
        {titolo}
      </Typography>
      {spiegazione && (
        <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mb: 2 }}>
          {spiegazione}
        </Typography>
      )}
      {children}
    </Box>
  );
}

function ImpostazioniTema() {
  const { utenteAttivo } = useApp();
  if (!utenteAttivo) return null;

  return (
    <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Sezione titolo="Modalità">
        <SceltaModalita sxTasto={{ gap: 1, py: 1.2 }} />
      </Sezione>
      <Sezione titolo="Colore dell'app" spiegazione="Colore dei pulsanti e degli elementi principali">
        <ColoreApp titolo="Colore dell'app" />
      </Sezione>
      <Sezione
        titolo="Colore del tuo avatar"
        spiegazione="Come appari nei task e nelle spese condivise. I colori già usati da altri non sono disponibili."
      >
        <Riga sx={{ gap: 2, mb: 2 }}>
          <AvatarPersona persona={utenteAttivo} size={40} />
          <Typography variant="body2" color="textSecondary">
            {utenteAttivo.nome}
          </Typography>
        </Riga>
        <ColoreAvatar titolo="Colore del tuo avatar" />
      </Sezione>
    </Box>
  );
}

export default ImpostazioniTema;
