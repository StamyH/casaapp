import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Button, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import AvatarPersona from '../components/AvatarPersona';
import FinestraNome from '../components/FinestraNome';
import { MAX_UTENTI, useApp } from '../context/AppContext';
import { useImpostazioni } from '../context/ImpostazioniContext';
import { sfumatura } from '../tema';

function Carta({ posto, bordo = '2px solid rgba(255,255,255,0.3)', ...props }) {
  return (
    <Button
      sx={{
        flexDirection: 'column',
        gap: 2,
        p: 3,
        width: 130,
        height: 150,
        borderRadius: 4,
        color: 'white',
        background: 'rgba(0,0,0,0.12)',
        backdropFilter: 'blur(10px)',
        border: bordo,
        animation: `welcomeCard var(--dur-lg) var(--spring-gentle) ${80 + posto * 80}ms backwards`,
        transition: 'transform 380ms var(--spring), background-color 220ms var(--ease-out)',
        '&:hover': { background: 'rgba(0,0,0,0.2)', transform: 'scale(1.05)' },
        '&:active': { transform: 'scale(0.95)' },
      }}
      {...props}
    />
  );
}

function Benvenuto() {
  const { utenti, setUtenteAttivoId, aggiungiUtente } = useApp();
  const { impostazioni } = useImpostazioni();
  const navigate = useNavigate();
  const [aperta, setAperta] = useState(false);

  const entra = (id) => {
    setUtenteAttivoId(id);
    navigate('/');
  };
  const crea = (nome) => {
    const id = aggiungiUtente(nome);
    if (id) entra(id);
    return !!id;
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: sfumatura(),
        gap: 4,
        p: 3,
      }}
    >
      <Box sx={{ textAlign: 'center', color: 'white' }}>
        <Typography variant="h3" component="div" aria-hidden sx={{ fontWeight: 800, mb: 1 }}>
          🏠
        </Typography>
        <Typography variant="h5" component="h1" sx={{ fontWeight: 700 }}>
          {impostazioni.nomeCasa}
        </Typography>
        <Typography sx={{ mt: 1 }}>Chi sei?</Typography>
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 2 }}>
        {utenti.map((u, i) => (
          <Carta key={u.id} posto={i} onClick={() => entra(u.id)}>
            <AvatarPersona persona={u} size={64} />
            <Typography sx={{ fontWeight: 700, fontSize: '1.1rem' }}>{u.nome}</Typography>
          </Carta>
        ))}
        {utenti.length < MAX_UTENTI && (
          <Carta
            posto={utenti.length}
            bordo="2px dashed rgba(255,255,255,0.4)"
            onClick={() => setAperta(true)}
          >
            <AddRoundedIcon sx={{ fontSize: 32 }} />
            <Typography variant="caption" sx={{ fontWeight: 600, textTransform: 'none' }}>
              Nuovo utente
            </Typography>
          </Carta>
        )}
      </Box>

      <FinestraNome
        aperta={aperta}
        titolo="Nuovo utente"
        conferma="Crea"
        onSalva={crea}
        onChiudi={() => setAperta(false)}
      />
    </Box>
  );
}

export default Benvenuto;
