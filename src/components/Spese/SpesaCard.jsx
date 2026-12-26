import React from 'react';
import { Card, CardContent, Box, Typography, Chip, IconButton } from '@mui/material';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import RepeatRoundedIcon from '@mui/icons-material/RepeatRounded';
import HandshakeRoundedIcon from '@mui/icons-material/HandshakeRounded';
import { formattaImporto, formattaData, calcolaQuote, isSaldo } from '../../utils/helpers';
import { useApp } from '../../context/AppContext';
import { useImpostazioni } from '../../context/ImpostazioniContext';
import { COLORI_CATEGORIE, leggibile } from '../../tema';
import PhotoCameraRoundedIcon from '@mui/icons-material/PhotoCameraRounded';

const DIVISIONE_LABEL = {
  metà: 'Metà/Metà',
  tutto_mio: 'Tutto mio',
  tutto_altro: 'Tutto suo',
  percentuale: 'Personalizzata',
};

function SpesaCard({ spesa, onModifica, animIndex = 0 }) {
  const { persona } = useApp();
  const { impostazioni } = useImpostazioni();
  const idx = impostazioni.categorie.findIndex((c) => c.nome === spesa.categoria);
  const catObj = impostazioni.categorie[idx] || { nome: spesa.categoria, icona: '📦' };
  const colore = COLORI_CATEGORIE[idx >= 0 ? idx % COLORI_CATEGORIE.length : COLORI_CATEGORIE.length - 1];

  const altriId = spesa.partecipantiId.filter((id) => id !== spesa.pagatoreId);
  const quote = calcolaQuote(spesa);

  if (isSaldo(spesa)) {
    return (
      <Card
        elevation={0}
        sx={{
          mb: 2,
          borderRadius: 3,
          border: '1px dashed',
          borderColor: 'success.main',
          animationName: 'itemEnter',
          animationDuration: 'var(--dur-md)',
          animationTimingFunction: 'var(--spring-gentle)',
          animationFillMode: 'both',
          animationDelay: `${Math.min(animIndex, 6) * 45}ms`,
          willChange: 'transform, opacity',
        }}
      >
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'success.light',
                flexShrink: 0,
              }}
            >
              <HandshakeRoundedIcon sx={{ color: 'success.dark' }} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontWeight: 600, color: 'success.dark' }}>Saldo debito</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {persona(spesa.pagatoreId).nome} → {persona(altriId[0]).nome} · {formattaData(spesa.data)}
              </Typography>
            </Box>
            <Typography sx={{ fontWeight: 700, color: 'success.dark' }}>
              {formattaImporto(spesa.centesimi)}
            </Typography>
            <IconButton
              size="small"
              aria-label={`Modifica ${spesa.descrizione}`}
              onClick={() => onModifica(spesa)}
              sx={{ color: 'text.secondary', flexShrink: 0 }}
            >
              <EditRoundedIcon fontSize="small" />
            </IconButton>
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      elevation={0}
      sx={{
        mb: 2,
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        transition: 'box-shadow 220ms var(--ease-out)',
        '&:hover': { boxShadow: 3 },
        animationName: 'itemEnter',
        animationDuration: 'var(--dur-md)',
        animationTimingFunction: 'var(--spring-gentle)',
        animationFillMode: 'both',
        animationDelay: `${Math.min(animIndex, 6) * 45}ms`,
        willChange: 'transform, opacity',
      }}
    >
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.4rem',
              bgcolor: `${colore}20`,
              flexShrink: 0,
            }}
          >
            {catObj.icona}
          </Box>

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}>
                <Typography noWrap sx={{ fontWeight: 600 }}>
                  {spesa.descrizione}
                </Typography>
                {spesa.foto && (
                  <PhotoCameraRoundedIcon
                    titleAccess="Con foto"
                    sx={{ fontSize: '0.9rem', color: 'text.secondary', flexShrink: 0 }}
                  />
                )}
                {spesa.ricorrente && (
                  <RepeatRoundedIcon
                    titleAccess="Ricorrente"
                    sx={{ fontSize: '0.9rem', color: 'text.secondary', flexShrink: 0 }}
                  />
                )}
              </Box>
              <Typography sx={{ fontWeight: 700, color: 'text.primary', ml: 1, flexShrink: 0 }}>
                {formattaImporto(spesa.centesimi)}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Pagato da <strong>{persona(spesa.pagatoreId).nome}</strong>
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                ·
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {formattaData(spesa.data)}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1, flexWrap: 'wrap' }}>
              <Chip
                label={altriId.length > 1 ? 'Parti uguali' : DIVISIONE_LABEL[spesa.divisione] || 'Metà/Metà'}
                size="small"
                sx={{
                  bgcolor: `${colore}15`,
                  color: (t) => leggibile(colore, t.palette.mode),
                  fontWeight: 600,
                }}
              />
              {altriId.length > 0 && (
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {[spesa.pagatoreId, ...altriId]
                    .map((id) => `${persona(id).nome}: ${formattaImporto(quote[id])}`)
                    .join(' · ')}
                </Typography>
              )}
            </Box>
          </Box>

          <IconButton
            size="small"
            aria-label={`Modifica ${spesa.descrizione}`}
            onClick={() => onModifica(spesa)}
            sx={{ color: 'primary.main', flexShrink: 0 }}
          >
            <EditRoundedIcon fontSize="small" />
          </IconButton>
        </Box>
      </CardContent>
    </Card>
  );
}

export default SpesaCard;
