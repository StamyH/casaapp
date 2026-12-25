import React from 'react';
import { Box, Typography, ToggleButton, ToggleButtonGroup } from '@mui/material';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import SettingsBrightnessRoundedIcon from '@mui/icons-material/SettingsBrightnessRounded';
import { useApp } from '../context/AppContext';
import SelettoreColore from '../components/SelettoreColore';
import AvatarPersona from '../components/AvatarPersona';

function ImpostazioniTema() {
  const { utenteAttivo, utenti, modificaUtente } = useApp();

  if (!utenteAttivo) return null;

  const aggiorna = (dati) => modificaUtente(utenteAttivo.id, dati);

  // Colori avatar già usati dagli ALTRI utenti (non modificabile dal corrente)
  const coloriAvatarAltri = utenti.filter((u) => u.id !== utenteAttivo.id).map((u) => u.coloreAvatar);

  return (
    <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
          Modalità
        </Typography>
        <ToggleButtonGroup
          value={utenteAttivo.modalita}
          aria-label="Modalità"
          exclusive
          onChange={(e, val) => val && aggiorna({ modalita: val })}
          fullWidth
        >
          <ToggleButton value="light" sx={{ gap: 1, py: 1.2 }}>
            <LightModeRoundedIcon fontSize="small" /> Chiara
          </ToggleButton>
          <ToggleButton value="auto" sx={{ gap: 1, py: 1.2 }}>
            <SettingsBrightnessRoundedIcon fontSize="small" /> Auto
          </ToggleButton>
          <ToggleButton value="dark" sx={{ gap: 1, py: 1.2 }}>
            <DarkModeRoundedIcon fontSize="small" /> Scura
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
          Colore dell'app
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 2 }}>
          Colore dei pulsanti e degli elementi principali
        </Typography>
        <SelettoreColore
          titolo="Colore dell'app"
          scelto={utenteAttivo.coloreApp}
          onScegli={(c) => aggiorna({ coloreApp: c.valore, coloreSecondario: c.secondario })}
        />
      </Box>

      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
          Colore del tuo avatar
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 2 }}>
          Come appari nei task e nelle spese condivise. I colori già usati da altri non sono disponibili.
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <AvatarPersona persona={utenteAttivo} size={40} />
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {utenteAttivo.nome}
          </Typography>
        </Box>
        <SelettoreColore
          titolo="Colore del tuo avatar"
          scelto={utenteAttivo.coloreAvatar}
          occupati={coloriAvatarAltri}
          onScegli={(c) => aggiorna({ coloreAvatar: c.valore })}
        />
      </Box>
    </Box>
  );
}

export default ImpostazioniTema;
