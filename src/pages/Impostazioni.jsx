import React from 'react';
import { Link } from 'react-router-dom';
import {
  Card,
  CardContent,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
} from '@mui/material';
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import GroupRoundedIcon from '@mui/icons-material/GroupRounded';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import PaletteRoundedIcon from '@mui/icons-material/PaletteRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import StorageRoundedIcon from '@mui/icons-material/StorageRounded';
import Backup from '../components/Backup';
import Riga from '../components/Riga';
import SchedaColorata from '../components/SchedaColorata';
import { useApp } from '../context/AppContext';
import { useImpostazioni } from '../context/ImpostazioniContext';
import { leggibile } from '../tema';

const VOCI = [
  ['/impostazioni/profilo', PersonRoundedIcon, 'Profilo', 'Visualizza nome e avatar', '#5C6BC0'],
  ['/impostazioni/tema', PaletteRoundedIcon, 'Tema', 'Colori e modalità chiara/scura', '#26A69A'],
  ['/impostazioni/utenti', GroupRoundedIcon, 'Utenti', 'Gestisci gli utenti della casa', '#AB47BC'],
  [
    '/impostazioni/categorie',
    CategoryRoundedIcon,
    'Categorie spese',
    'Gestisci le categorie personalizzate',
    '#FF7043',
  ],
  ['/impostazioni/casa', HomeRoundedIcon, 'La tua casa', 'Modifica il nome della casa', '#FFA726'],
  [
    '/impostazioni/backend',
    StorageRoundedIcon,
    'Backend & Sincronizzazione',
    'Locale, Firebase o Raspberry Pi',
    '#546E7A',
  ],
];

function Voce({ via, Icona, titolo, descrizione, colore }) {
  return (
    <ListItem disablePadding>
      <ListItemButton component={Link} to={via} sx={{ py: 1.5, px: 2 }}>
        <ListItemIcon sx={{ minWidth: 44 }}>
          <Riga
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              justifyContent: 'center',
              bgcolor: `${colore}20`,
              color: (t) => leggibile(colore, t.palette.mode),
            }}
          >
            <Icona />
          </Riga>
        </ListItemIcon>
        <ListItemText
          primary={titolo}
          secondary={descrizione}
          slotProps={{ primary: { sx: { fontWeight: 600 } } }}
        />
        <ChevronRightRoundedIcon sx={{ color: 'text.secondary' }} />
      </ListItemButton>
    </ListItem>
  );
}

function Impostazioni() {
  const { utenteAttivo } = useApp();
  const { impostazioni } = useImpostazioni();

  return (
    <Box sx={{ p: 2 }}>
      <SchedaColorata>
        <CardContent sx={{ p: 2.5 }}>
          <Typography variant="caption">Utente attivo</Typography>
          <Typography variant="h6">👤 {utenteAttivo?.nome}</Typography>
          <Riga sx={{ gap: 0.5 }}>
            <Typography variant="caption">{impostazioni.nomeCasa}</Typography>
            <IconButton
              size="small"
              aria-label="Modifica il nome della casa"
              component={Link}
              to="/impostazioni/casa"
              sx={{ color: 'white' }}
            >
              <EditRoundedIcon sx={{ fontSize: 14 }} />
            </IconButton>
          </Riga>
        </CardContent>
      </SchedaColorata>

      <Card>
        <List disablePadding>
          {VOCI.map(([via, Icona, titolo, descrizione, colore], i) => (
            <React.Fragment key={via}>
              {i > 0 && <Divider component="li" aria-hidden />}
              <Voce via={via} Icona={Icona} titolo={titolo} descrizione={descrizione} colore={colore} />
            </React.Fragment>
          ))}
        </List>
      </Card>
      <Backup />
    </Box>
  );
}

export default Impostazioni;
