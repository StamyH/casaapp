import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Avatar,
  IconButton,
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
} from '@mui/material';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DialogEliminaUtente from '../components/DialogEliminaUtente';
import { useApp, MAX_UTENTI } from '../context/AppContext';
import { useSpese } from '../context/SpeseContext';
import { useAttivita } from '../context/AttivitaContext';
import { NOME_DOPPIO } from '../utils/helpers';

function ImpostazioniUtenti() {
  const { utenti, utenteAttivo, aggiungiUtente, modificaUtente } = useApp();
  const { aggiornaRiferimentiUtente: aggiornaSpese } = useSpese();
  const { aggiornaRiferimentiUtente: aggiornaAttivita } = useAttivita();
  const [dialogAggiungi, setDialogAggiungi] = useState(false);
  const [dialogModifica, setDialogModifica] = useState(null);
  const [confermaElimina, setConfermaElimina] = useState(null);
  const [nuovoNome, setNuovoNome] = useState('');
  const [nomeModifica, setNomeModifica] = useState('');
  const [erroreNome, setErroreNome] = useState('');
  const [erroreModifica, setErroreModifica] = useState('');

  const handleAggiungi = () => {
    const nome = nuovoNome.trim();
    if (!nome) return;
    const risultato = aggiungiUtente(nome);
    if (risultato === null) {
      setErroreNome(NOME_DOPPIO);
      return;
    }
    setNuovoNome('');
    setErroreNome('');
    setDialogAggiungi(false);
  };

  const handleModifica = () => {
    const nome = nomeModifica.trim();
    if (!nome || !dialogModifica) return;
    const vecchioNome = dialogModifica.nome;
    const ok = modificaUtente(dialogModifica.id, { nome });
    if (!ok) {
      setErroreModifica(NOME_DOPPIO);
      return;
    }
    if (nome !== vecchioNome) {
      aggiornaSpese(vecchioNome, nome);
      aggiornaAttivita(vecchioNome, nome);
    }
    setErroreModifica('');
    setDialogModifica(null);
    setNomeModifica('');
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
        Gestisci gli utenti della casa. Non puoi eliminare l'ultimo utente rimasto.
      </Typography>

      <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', mb: 3 }}>
        {utenti.map((u, i) => (
          <React.Fragment key={u.id}>
            {i > 0 && <Divider />}
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: u.coloreAvatar, fontWeight: 700 }}>{u.nome[0]}</Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ fontWeight: 600 }}>{u.nome}</Typography>
                  {u.id === utenteAttivo?.id && (
                    <Typography variant="caption" color="primary">
                      Sei tu
                    </Typography>
                  )}
                </Box>
                <IconButton
                  size="small"
                  aria-label={`Modifica nome di ${u.nome}`}
                  onClick={() => {
                    setDialogModifica(u);
                    setNomeModifica(u.nome);
                  }}
                  sx={{ color: 'text.secondary' }}
                >
                  <EditRoundedIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  aria-label={`Elimina ${u.nome}`}
                  onClick={() => setConfermaElimina(u)}
                  disabled={utenti.length <= 1}
                  sx={{ color: 'error.main' }}
                >
                  <DeleteRoundedIcon fontSize="small" />
                </IconButton>
              </Box>
            </CardContent>
          </React.Fragment>
        ))}
      </Card>

      {utenti.length >= MAX_UTENTI ? (
        <Box sx={{ p: 2, borderRadius: 3, bgcolor: 'action.hover', textAlign: 'center' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Massimo {MAX_UTENTI} utenti raggiunto (uno per colore disponibile)
          </Typography>
        </Box>
      ) : (
        <Button
          fullWidth
          variant="outlined"
          startIcon={<AddRoundedIcon />}
          onClick={() => setDialogAggiungi(true)}
          sx={{ borderRadius: 3, py: 1.5 }}
        >
          Aggiungi utente
        </Button>
      )}

      {/* Dialog aggiungi */}
      <Dialog
        open={dialogAggiungi}
        onClose={() => {
          setDialogAggiungi(false);
          setErroreNome('');
        }}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Nuovo utente</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="Nome"
            value={nuovoNome}
            onChange={(e) => {
              setNuovoNome(e.target.value);
              setErroreNome('');
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleAggiungi()}
            error={!!erroreNome}
            helperText={erroreNome}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => {
              setDialogAggiungi(false);
              setErroreNome('');
            }}
          >
            Annulla
          </Button>
          <Button variant="contained" onClick={handleAggiungi} disabled={!nuovoNome.trim()}>
            Crea
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog modifica nome */}
      <Dialog
        open={!!dialogModifica}
        onClose={() => {
          setDialogModifica(null);
          setErroreModifica('');
        }}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Modifica nome</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="Nome"
            value={nomeModifica}
            onChange={(e) => {
              setNomeModifica(e.target.value);
              setErroreModifica('');
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleModifica()}
            error={!!erroreModifica}
            helperText={erroreModifica}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => {
              setDialogModifica(null);
              setErroreModifica('');
            }}
          >
            Annulla
          </Button>
          <Button variant="contained" onClick={handleModifica} disabled={!nomeModifica.trim()}>
            Salva
          </Button>
        </DialogActions>
      </Dialog>

      <DialogEliminaUtente utente={confermaElimina} onChiudi={() => setConfermaElimina(null)} />
    </Box>
  );
}

export default ImpostazioniUtenti;
