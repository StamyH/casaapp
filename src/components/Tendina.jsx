import React from 'react';
import { MenuItem, TextField } from '@mui/material';

function Tendina({ opzioni, onScegli, ...props }) {
  return (
    <TextField select fullWidth onChange={(e) => onScegli(e.target.value)} {...props}>
      {opzioni.map((o) => (
        <MenuItem key={o.value} value={o.value}>
          {o.label}
        </MenuItem>
      ))}
    </TextField>
  );
}

export default Tendina;
