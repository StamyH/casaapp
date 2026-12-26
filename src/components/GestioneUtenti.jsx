import React, { useState } from 'react';
import { Box, Button, IconButton, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import { MAX_UTENTI, useApp } from '../context/AppContext';
import { useAvvisi } from '../context/AvvisiContext';
import AvatarPersona from './AvatarPersona';
import FinestraEliminaUtente from './FinestraEliminaUtente';
import FinestraNome from './FinestraNome';
import Riga from './Riga';

function RigaUtente({ utente, piccola, onModifica, onElimina }) {
  const { utenti, utenteAttivo } = useApp();
  const seiTu = utente.id === utenteAttivo?.id;
  return (
    <Riga sx={piccola ? { gap: 1.5, mb: 1.5 } : { gap: 2, p: 2 }}>
      <AvatarPersona persona={utente} size={piccola ? 36 : 40} />
      <Box sx={{ flex: 1 }}>
        <Typography variant={piccola ? 'body2' : 'body1'} sx={{ fontWeight: 600 }}>
          {utente.nome}
        </Typography>
        {seiTu && (
          <Typography variant="caption" color="primary">
            Sei tu
          </Typography>
        )}
      </Box>
      {/* Dal menu si cambia solo il proprio nome */}
      {(seiTu || !piccola) && (
        <IconButton
          size="small"
          aria-label={`Modifica nome di ${utente.nome}`}
          onClick={() => onModifica(utente)}
          sx={{ color: 'text.secondary' }}
        >
          <EditRoundedIcon fontSize="small" />
        </IconButton>
      )}
      <IconButton
        size="small"
        aria-label={`Elimina ${utente.nome}`}
        onClick={() => onElimina(utente)}
        disabled={utenti.length <= 1}
        sx={{ color: 'error.main' }}
      >
        <DeleteRoundedIcon fontSize="small" />
      </IconButton>
    </Riga>
  );
}

// Chi vive in casa: si aggiunge, si rinomina, si elimina. "piccola" nel menu laterale
function GestioneUtenti({ piccola, contenitore: Contenitore }) {
  const { utenti, aggiungiUtente, modificaUtente } = useApp();
  const avvisa = useAvvisi();
  const [aggiungi, setAggiungi] = useState(false);
  const [daModificare, setDaModificare] = useState(null);
  const [daEliminare, setDaEliminare] = useState(null);

  const rinomina = (nome) => {
    const riuscito = modificaUtente(daModificare.id, { nome });
    if (riuscito) avvisa('Nome aggiornato!');
    return riuscito;
  };

  return (
    <>
      <Contenitore>
        {utenti.map((u) => (
          <RigaUtente
            key={u.id}
            utente={u}
            piccola={piccola}
            onModifica={setDaModificare}
            onElimina={setDaEliminare}
          />
        ))}
      </Contenitore>

      <Button
        fullWidth
        variant="outlined"
        size={piccola ? 'small' : 'medium'}
        startIcon={<AddRoundedIcon />}
        onClick={() => setAggiungi(true)}
        disabled={utenti.length >= MAX_UTENTI}
        sx={piccola ? { borderRadius: 2 } : { borderRadius: 3, py: 1.5 }}
      >
        {utenti.length < MAX_UTENTI ? 'Aggiungi utente' : `Massimo ${MAX_UTENTI} utenti raggiunto`}
      </Button>

      <FinestraNome
        aperta={aggiungi}
        titolo="Nuovo utente"
        conferma="Crea"
        onSalva={aggiungiUtente}
        onChiudi={() => setAggiungi(false)}
      />
      <FinestraNome
        aperta={!!daModificare}
        titolo="Modifica nome"
        iniziale={daModificare?.nome}
        conferma="Salva"
        onSalva={rinomina}
        onChiudi={() => setDaModificare(null)}
      />
      <FinestraEliminaUtente utente={daEliminare} onChiudi={() => setDaEliminare(null)} />
    </>
  );
}

export default GestioneUtenti;
