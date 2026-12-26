import React, { useState } from 'react';
import { Box } from '@mui/material';
import Andamento from '../components/Statistiche/Andamento';
import Faccende from '../components/Statistiche/Faccende';
import SceltaMese from '../components/Statistiche/SceltaMese';
import Soldi from '../components/Statistiche/Soldi';
import { useSpese } from '../context/SpeseContext';
import { formattaData, oggiLocale } from '../utils/helpers';
import { meseSpostato, speseDelMese } from '../utils/statistiche';

function Statistiche() {
  const { spese } = useSpese();
  const corrente = oggiLocale().slice(0, 7);
  const [mese, setMese] = useState(corrente);
  const mesePrima = meseSpostato(mese, -1);
  const prima = formattaData(`${mesePrima}-01`, { month: 'long' });

  return (
    <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <SceltaMese mese={mese} corrente={corrente} onScegli={setMese} />
      <Soldi spese={speseDelMese(spese, mese)} speseDiPrima={speseDelMese(spese, mesePrima)} prima={prima} />
      <Faccende mese={mese} mesePrima={mesePrima} prima={prima} />
      <Andamento mese={mese} />
    </Box>
  );
}

export default Statistiche;
