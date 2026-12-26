import React from 'react';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';

// Pulsanti affiancati di cui se ne sceglie uno solo
function Scelta({ titolo, opzioni, onScegli, sxTasto, ...props }) {
  return (
    <ToggleButtonGroup
      exclusive
      fullWidth
      aria-label={titolo}
      onChange={(_, nuovo) => nuovo !== null && onScegli(nuovo)}
      {...props}
    >
      {opzioni.map((o) => (
        <ToggleButton key={o.value} value={o.value} sx={sxTasto}>
          {o.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

export default Scelta;
