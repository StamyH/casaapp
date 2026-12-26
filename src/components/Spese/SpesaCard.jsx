import React from 'react';
import { Box, Card, CardContent, Chip, IconButton, Typography } from '@mui/material';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import HandshakeRoundedIcon from '@mui/icons-material/HandshakeRounded';
import PhotoCameraRoundedIcon from '@mui/icons-material/PhotoCameraRounded';
import RepeatRoundedIcon from '@mui/icons-material/RepeatRounded';
import { useApp } from '../../context/AppContext';
import { ICONA_BASE, useCategorie } from '../../hooks/useCategorie';
import { COLORI_CATEGORIE, entrata, leggibile } from '../../tema';
import { calcolaQuote, formattaData, formattaImporto, isSaldo } from '../../utils/helpers';
import Riga from '../Riga';

const DIVISIONE_LABEL = {
  metà: 'Metà/Metà',
  tutto_mio: 'Tutto mio',
  tutto_altro: 'Tutto suo',
  percentuale: 'Personalizzata',
};
const SIMBOLO = { fontSize: '0.9rem', color: 'text.secondary', flexShrink: 0 };

// Riquadro con l'icona, contenuto, "Modifica"
function Scheda({ spesa, onModifica, animIndex, icona, sfondo, sx, coloreModifica, children }) {
  return (
    <Card sx={{ mb: 2, ...entrata(Math.min(animIndex, 6) * 45), ...sx }}>
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Riga sx={{ gap: 2, alignItems: isSaldo(spesa) ? 'center' : 'flex-start' }}>
          <Riga
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2,
              justifyContent: 'center',
              fontSize: '1.4rem',
              bgcolor: sfondo,
              flexShrink: 0,
            }}
          >
            {icona}
          </Riga>
          {children}
          <IconButton
            size="small"
            aria-label={`Modifica ${spesa.descrizione}`}
            onClick={() => onModifica(spesa)}
            sx={{ color: coloreModifica, flexShrink: 0 }}
          >
            <EditRoundedIcon fontSize="small" />
          </IconButton>
        </Riga>
      </CardContent>
    </Card>
  );
}

function SaldoCard({ spesa, ...props }) {
  const { persona } = useApp();
  const creditore = spesa.partecipantiId.find((id) => id !== spesa.pagatoreId);
  return (
    <Scheda
      spesa={spesa}
      icona={<HandshakeRoundedIcon sx={{ color: 'success.dark' }} />}
      sfondo="success.light"
      sx={{ borderStyle: 'dashed', borderColor: 'success.main' }}
      coloreModifica="text.secondary"
      {...props}
    >
      <Box sx={{ flex: 1 }}>
        <Typography sx={{ fontWeight: 600, color: 'success.dark' }}>Saldo debito</Typography>
        <Typography variant="caption" color="textSecondary">
          {persona(spesa.pagatoreId).nome} → {persona(creditore).nome} · {formattaData(spesa.data)}
        </Typography>
      </Box>
      <Typography sx={{ fontWeight: 700, color: 'success.dark' }}>
        {formattaImporto(spesa.centesimi)}
      </Typography>
    </Scheda>
  );
}

function SpesaCard({ spesa, animIndex = 0, ...props }) {
  const { persona } = useApp();
  const { categorie } = useCategorie();
  if (isSaldo(spesa)) return <SaldoCard spesa={spesa} animIndex={animIndex} {...props} />;

  const posto = categorie.findIndex((c) => c.nome === spesa.categoria);
  const colore = COLORI_CATEGORIE.at(posto < 0 ? -1 : posto % COLORI_CATEGORIE.length);
  const quote = calcolaQuote(spesa);
  const divisa = spesa.partecipantiId.length;

  return (
    <Scheda
      spesa={spesa}
      icona={categorie[posto]?.icona ?? ICONA_BASE}
      sfondo={`${colore}20`}
      sx={{ transition: 'box-shadow 220ms var(--ease-out)', '&:hover': { boxShadow: 3 } }}
      coloreModifica="primary.main"
      animIndex={animIndex}
      {...props}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Riga larga sx={{ alignItems: 'flex-start' }}>
          <Riga sx={{ gap: 0.75, minWidth: 0 }}>
            <Typography noWrap sx={{ fontWeight: 600 }}>
              {spesa.descrizione}
            </Typography>
            {spesa.foto && <PhotoCameraRoundedIcon titleAccess="Con foto" sx={SIMBOLO} />}
            {spesa.ricorrente && <RepeatRoundedIcon titleAccess="Ricorrente" sx={SIMBOLO} />}
          </Riga>
          <Typography sx={{ fontWeight: 700, flexShrink: 0 }}>{formattaImporto(spesa.centesimi)}</Typography>
        </Riga>
        <Typography variant="caption" color="textSecondary" component="p" sx={{ mt: 0.5 }}>
          Pagato da <strong>{persona(spesa.pagatoreId).nome}</strong> · {formattaData(spesa.data)}
        </Typography>
        <Riga sx={{ mt: 1, flexWrap: 'wrap' }}>
          <Chip
            label={divisa > 2 ? 'Parti uguali' : (DIVISIONE_LABEL[spesa.divisione] ?? DIVISIONE_LABEL.metà)}
            size="small"
            sx={{
              bgcolor: `${colore}15`,
              color: (t) => leggibile(colore, t.palette.mode),
              fontWeight: 600,
            }}
          />
          {divisa > 1 && (
            <Typography variant="caption" color="textSecondary">
              {spesa.partecipantiId
                .map((id) => `${persona(id).nome}: ${formattaImporto(quote[id])}`)
                .join(' · ')}
            </Typography>
          )}
        </Riga>
      </Box>
    </Scheda>
  );
}

export default SpesaCard;
