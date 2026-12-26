import React from 'react';
import { Card, CardContent, Divider, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import { entrata } from '../../tema';
import Riga from '../Riga';

// Una scheda della Home; il titolo porta alle Attività
function Riquadro({ titolo, accanto, ritardo, voci, riga }) {
  return (
    <Card sx={{ mb: 2, ...entrata(ritardo) }}>
      <CardContent sx={{ p: 2.5 }}>
        <Riga component={Link} to="/attivita" sx={{ minHeight: 44 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            {titolo}
          </Typography>
          <ChevronRightRoundedIcon fontSize="small" sx={{ color: 'text.secondary', mr: 'auto' }} />
          {accanto}
        </Riga>
        {voci.map((voce, i) => (
          <React.Fragment key={voce.id}>
            {i > 0 && <Divider sx={{ my: 1 }} />}
            <Riga larga>{riga(voce)}</Riga>
          </React.Fragment>
        ))}
        {voci.length === 0 && (
          <Typography variant="body2" color="textSecondary">
            Nessuna attività per oggi 🎉
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}

export default Riquadro;
