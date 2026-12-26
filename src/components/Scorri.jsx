import React from 'react';
import { IconButton } from '@mui/material';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import Riga from './Riga';

// "di" è cosa si scorre: un mese o un anno
function Scorri({ di, onScorri, primo, ultimo, children, ...props }) {
  return (
    <Riga larga {...props}>
      <IconButton aria-label={`${di} precedente`} onClick={() => onScorri(-1)} disabled={primo}>
        <ChevronLeftRoundedIcon />
      </IconButton>
      {children}
      <IconButton aria-label={`${di} successivo`} onClick={() => onScorri(1)} disabled={ultimo}>
        <ChevronRightRoundedIcon />
      </IconButton>
    </Riga>
  );
}

export default Scorri;
