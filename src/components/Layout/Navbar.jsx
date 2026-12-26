import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AppBar, Toolbar, Typography, IconButton, Box } from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import { useApp } from '../../context/AppContext';
import ImpostazioniDrawer from '../ImpostazioniDrawer';
import AvatarPersona from '../AvatarPersona';

const TITOLI = {
  '/': 'Home',
  '/spese': 'Spese',
  '/attivita': 'Attività',
  '/calendario': 'Calendario',
  '/statistiche': 'Statistiche',
  '/lista': 'Lista della spesa',
  '/impostazioni': 'Impostazioni',
  '/impostazioni/profilo': 'Profilo',
  '/impostazioni/tema': 'Tema',
  '/impostazioni/utenti': 'Utenti',
  '/impostazioni/categorie': 'Categorie spese',
  '/impostazioni/casa': 'La tua casa',
  '/impostazioni/backend': 'Sincronizzazione',
};

function Navbar() {
  const { utenteAttivo } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [drawerAperto, setDrawerAperto] = useState(false);

  const titolo = TITOLI[location.pathname] || 'CasaApp';
  const isSottoPagina = location.pathname.split('/').length > 2 || location.pathname === '/lista';

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        color="inherit"
        sx={{
          bgcolor: 'background.paper',
          borderBottom: '1px solid',
          borderColor: 'divider',
          // Estende la navbar sotto la status bar (black-translucent su iOS)
          paddingTop: 'env(safe-area-inset-top)',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {isSottoPagina && (
              <IconButton
                aria-label="Indietro"
                onClick={() => navigate(-1)}
                size="small"
                sx={{ color: 'text.primary' }}
              >
                <ArrowBackRoundedIcon />
              </IconButton>
            )}
            <Typography
              key={titolo}
              variant="h6"
              component="h1"
              sx={{
                fontWeight: 700,
                color: 'text.primary',
                animationName: 'titleSlide',
                animationDuration: 'var(--dur-sm)',
                animationTimingFunction: 'var(--spring-gentle)',
                animationFillMode: 'both',
              }}
            >
              {titolo}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {utenteAttivo?.nome}
            </Typography>
            {utenteAttivo && (
              <IconButton
                aria-label={`Menu di ${utenteAttivo.nome}`}
                onClick={() => setDrawerAperto(true)}
                size="small"
              >
                <AvatarPersona persona={utenteAttivo} size={34} />
              </IconButton>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      <ImpostazioniDrawer aperto={drawerAperto} onChiudi={() => setDrawerAperto(false)} />
    </>
  );
}

export default Navbar;
