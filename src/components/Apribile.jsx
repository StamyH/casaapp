import React from 'react';
import { Box, ButtonBase, Collapse } from '@mui/material';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';

// Una riga che apre e chiude ciò che sta sotto
function Apribile({ titolo, aperto, onCambia, children, sx }) {
  return (
    <>
      <ButtonBase
        aria-expanded={aperto}
        onClick={onCambia}
        sx={{ width: '100%', minHeight: 44, justifyContent: 'space-between', borderRadius: 2, gap: 1, ...sx }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0 }}>{titolo}</Box>
        <ExpandMoreRoundedIcon
          fontSize="small"
          sx={{
            transform: aperto ? 'rotate(180deg)' : 'none',
            transition: 'transform 220ms var(--ease-out)',
          }}
        />
      </ButtonBase>
      <Collapse in={aperto}>{children}</Collapse>
    </>
  );
}

export default Apribile;
