import React from 'react';
import { Avatar } from '@mui/material';
import { COLORE_NEUTRO } from '../tema';

// VoiceOver lo legge solo con "parlante": di solito il nome è già scritto accanto
function AvatarPersona({ persona, size = 40, parlante = false }) {
  const colore = persona.coloreAvatar ?? COLORE_NEUTRO;
  return (
    <Avatar
      {...(parlante ? { role: 'img', 'aria-label': persona.nome } : { 'aria-hidden': true })}
      sx={{
        width: size,
        height: size,
        bgcolor: colore,
        color: (t) => t.palette.getContrastText(colore),
        fontSize: size * 0.42,
        fontWeight: 700,
        flexShrink: 0,
      }}
    >
      {persona.nome[0]}
    </Avatar>
  );
}

export default AvatarPersona;
