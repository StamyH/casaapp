import React from 'react';
import { Card } from '@mui/material';
import { useApp } from '../context/AppContext';
import { sfumatura } from '../tema';

// La scheda in cima alle pagine, con i colori scelti da chi usa l'app
function SchedaColorata({ sx, ...props }) {
  const { utenteAttivo } = useApp();
  const background = sfumatura(utenteAttivo?.coloreApp, utenteAttivo?.coloreSecondario);
  return <Card sx={{ mb: 3, border: 0, color: 'white', background, ...sx }} {...props} />;
}

export default SchedaColorata;
