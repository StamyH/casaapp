import React from 'react';
import { Box, Button, Divider, Drawer, IconButton, Typography } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import SwapHorizRoundedIcon from '@mui/icons-material/SwapHorizRounded';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import AvatarPersona from '../AvatarPersona';
import GestioneUtenti from '../GestioneUtenti';
import Riga from '../Riga';
import CasaMenu from './CasaMenu';
import CategorieMenu from './CategorieMenu';
import Sezione from './Sezione';
import TemaMenu from './TemaMenu';

function ChiSei({ vai }) {
  const { utenteAttivo, setUtenteAttivoId } = useApp();
  const esci = () => {
    setUtenteAttivoId(null);
    vai('/benvenuto');
  };
  const tasto = { size: 'small', variant: 'outlined', sx: { borderRadius: 3 } };
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5, py: 1 }}>
      <AvatarPersona persona={utenteAttivo} size={72} />
      <Typography variant="h6">{utenteAttivo.nome}</Typography>
      <Riga>
        <Button {...tasto} startIcon={<SwapHorizRoundedIcon />} onClick={() => vai('/benvenuto')}>
          Cambia
        </Button>
        <Button {...tasto} color="error" startIcon={<LogoutRoundedIcon />} onClick={esci}>
          Esci
        </Button>
      </Riga>
    </Box>
  );
}

// Il menu laterale, dall'avatar in alto a destra
function Menu({ aperto, onChiudi }) {
  const navigate = useNavigate();
  const { utenteAttivo } = useApp();
  const vai = (pagina) => {
    onChiudi();
    navigate(pagina);
  };
  if (!utenteAttivo) return null;

  return (
    <Drawer
      anchor="right"
      open={aperto}
      onClose={onChiudi}
      slotProps={{
        paper: { 'aria-label': 'Impostazioni', sx: { width: { xs: '100%', sm: 360 }, maxWidth: '100vw' } },
      }}
    >
      <Riga larga sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          Impostazioni
        </Typography>
        <IconButton aria-label="Chiudi" onClick={onChiudi} size="small">
          <CloseRoundedIcon />
        </IconButton>
      </Riga>

      <Box sx={{ flex: 1, overflowY: 'auto', p: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
        <ChiSei vai={vai} />
        <Divider />
        <Sezione titolo="Tema">
          <TemaMenu />
        </Sezione>
        <Sezione titolo="Casa">
          <CasaMenu />
        </Sezione>
        <Sezione titolo="Utenti">
          <GestioneUtenti piccola contenitore={React.Fragment} />
        </Sezione>
        <Sezione titolo="Categorie spese">
          <CategorieMenu />
        </Sezione>
        <Button
          onClick={() => vai('/impostazioni')}
          sx={{
            borderRadius: 3,
            py: 1.5,
            px: 2,
            mb: 4,
            color: 'text.secondary',
            justifyContent: 'flex-start',
          }}
        >
          Tutte le impostazioni →
        </Button>
      </Box>
    </Drawer>
  );
}

export default Menu;
