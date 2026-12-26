import React from 'react';
import { Box, Typography } from '@mui/material';
import { useApp } from '../../context/AppContext';
import AvatarPersona from '../AvatarPersona';
import Riga from '../Riga';
import SceltaModalita from '../SceltaModalita';
import { ColoreApp, ColoreAvatar } from '../SelettoreColore';
import { Etichetta } from './Sezione';

function TemaMenu() {
  const { utenteAttivo } = useApp();
  return (
    <>
      <Etichetta>Modalità</Etichetta>
      <SceltaModalita size="small" sx={{ mb: 2.5 }} sxTasto={{ gap: 0.5 }} />

      <Etichetta>Colore app</Etichetta>
      <Box sx={{ mb: 2.5 }}>
        <ColoreApp titolo="Colore app" />
      </Box>

      <Etichetta>Colore avatar</Etichetta>
      <Riga sx={{ mb: 1 }}>
        <AvatarPersona persona={utenteAttivo} size={28} />
        <Typography variant="caption">{utenteAttivo.nome}</Typography>
      </Riga>
      <ColoreAvatar titolo="Colore avatar" />
    </>
  );
}

export default TemaMenu;
