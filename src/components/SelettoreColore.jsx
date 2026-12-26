import React from 'react';
import { Box, ButtonBase, Typography } from '@mui/material';
import { useApp } from '../context/AppContext';
import { COLORI_TEMA } from '../tema';

// I colori degli altri si vedono ma non si possono scegliere
function SelettoreColore({ titolo, scelto, occupati = [], onScegli }) {
  return (
    <Box role="group" aria-label={titolo} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
      {COLORI_TEMA.map((c) => {
        const occupato = c.valore !== scelto && occupati.includes(c.valore);
        return (
          <ButtonBase
            key={c.valore}
            aria-pressed={c.valore === scelto}
            disabled={occupato}
            onClick={() => onScegli(c)}
            sx={{ flexDirection: 'column', gap: 0.5, minWidth: 48, borderRadius: 2 }}
          >
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                bgcolor: c.valore,
                border: '3px solid',
                borderColor: c.valore === scelto ? 'text.primary' : 'transparent',
                opacity: occupato ? 0.4 : 1,
              }}
            />
            <Typography variant="caption">
              {c.nome}
              {occupato && ' 🔒'}
            </Typography>
          </ButtonBase>
        );
      })}
    </Box>
  );
}

export function ColoreApp({ titolo }) {
  const { utenteAttivo, modificaUtente } = useApp();
  return (
    <SelettoreColore
      titolo={titolo}
      scelto={utenteAttivo.coloreApp}
      onScegli={(c) =>
        modificaUtente(utenteAttivo.id, { coloreApp: c.valore, coloreSecondario: c.secondario })
      }
    />
  );
}

export function ColoreAvatar({ titolo }) {
  const { utenteAttivo, utenti, modificaUtente } = useApp();
  return (
    <SelettoreColore
      titolo={titolo}
      scelto={utenteAttivo.coloreAvatar}
      occupati={utenti.filter((u) => u.id !== utenteAttivo.id).map((u) => u.coloreAvatar)}
      onScegli={(c) => modificaUtente(utenteAttivo.id, { coloreAvatar: c.valore })}
    />
  );
}
