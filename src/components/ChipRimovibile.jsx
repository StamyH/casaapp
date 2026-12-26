import React from 'react';
import { Box, IconButton } from '@mui/material';
import CancelRoundedIcon from '@mui/icons-material/CancelRounded';

function ChipRimovibile({ label, onRimuovi, sx }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        minHeight: 44,
        pl: 1.75,
        pr: onRimuovi ? 0 : 1.75,
        borderRadius: 22,
        bgcolor: 'action.selected',
        fontSize: '0.8125rem',
        fontWeight: 600,
        ...sx,
      }}
    >
      {label}
      {onRimuovi && (
        <IconButton aria-label={`Rimuovi ${label}`} color="inherit" onClick={onRimuovi}>
          <CancelRoundedIcon fontSize="small" />
        </IconButton>
      )}
    </Box>
  );
}

export default ChipRimovibile;
