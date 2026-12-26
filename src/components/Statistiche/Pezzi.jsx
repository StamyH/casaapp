import React from 'react';
import { Box, Card, CardContent, Chip, Typography } from '@mui/material';
import AvatarPersona from '../AvatarPersona';
import Riga from '../Riga';

export function Riquadro({ titolo, accanto, sotto, children }) {
  return (
    <Card>
      <CardContent sx={{ p: 2.5 }}>
        <Riga larga sx={{ mb: sotto ? 0.5 : 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            {titolo}
          </Typography>
          {accanto}
        </Riga>
        {sotto && (
          <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mb: 2 }}>
            {sotto}
          </Typography>
        )}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>{children}</Box>
      </CardContent>
    </Card>
  );
}

export function Barra({ valore, massimo, colore }) {
  return (
    <Box sx={{ height: 8, borderRadius: 4, bgcolor: 'action.hover', overflow: 'hidden', mt: 0.75 }}>
      <Box
        sx={{
          height: '100%',
          width: `${Math.round((valore / massimo) * 100)}%`,
          bgcolor: colore,
          borderRadius: 4,
          transition: 'width 0.5s ease',
        }}
      />
    </Box>
  );
}

// Una persona con la sua barra
export function RigaPersona({ persona, sotto, accanto, ...barra }) {
  return (
    <div>
      <Riga larga>
        <Riga>
          <AvatarPersona persona={persona} size={28} />
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {persona.nome}
            </Typography>
            {sotto && (
              <Typography variant="caption" color="textSecondary">
                {sotto}
              </Typography>
            )}
          </Box>
        </Riga>
        {accanto}
      </Riga>
      <Barra colore={persona.coloreAvatar} {...barra} />
    </div>
  );
}

// La differenza dal mese prima
export function Tendenza({ differenza, unita = '', prima, colore }) {
  if (!differenza) return null;
  return (
    <Chip
      label={`${differenza > 0 ? '▲ +' : '▼ '}${differenza}${unita} vs ${prima}`}
      size="small"
      color={colore}
      sx={{ fontSize: '0.65rem', height: 22 }}
    />
  );
}
