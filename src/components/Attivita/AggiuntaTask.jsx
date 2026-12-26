import React, { useState, useEffect } from 'react';
import {
  Drawer,
  Box,
  Typography,
  TextField,
  Button,
  ToggleButton,
  ToggleButtonGroup,
  IconButton,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { useAttivita } from '../../context/AttivitaContext';
import { useApp } from '../../context/AppContext';
import { oggiLocale } from '../../utils/helpers';
import { useAvvisi } from '../../context/AvvisiContext';

const FREQUENZE = [
  { value: 'giornaliera', label: '☀️ Giornaliera' },
  { value: 'settimanale', label: '📅 Settimanale' },
  { value: 'mensile', label: '🗓️ Mensile' },
  { value: 'specifica', label: '📌 Data specifica' },
];

const GIORNI_SETTIMANA = [
  { value: 1, label: 'Lun' },
  { value: 2, label: 'Mar' },
  { value: 3, label: 'Mer' },
  { value: 4, label: 'Gio' },
  { value: 5, label: 'Ven' },
  { value: 6, label: 'Sab' },
  { value: 0, label: 'Dom' },
];

const PRIORITA = [
  { value: 'alta', label: '🔴 Alta' },
  { value: 'media', label: '🟠 Media' },
  { value: 'bassa', label: '⚪ Bassa' },
];

const TUTTI = 'tutti';
const A_TURNO = 'turno';

function AggiuntaTask({ aperto, onChiudi, attivitaInModifica }) {
  const { aggiungiAttivita, modificaAttivita, eliminaAttivita } = useAttivita();
  const { utenti } = useApp();
  const avvisa = useAvvisi();
  const [errori, setErrori] = useState({});
  const [confermaElimina, setConfermaElimina] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [confermaChiudi, setConfermaChiudi] = useState(false);

  const assegnazioni = [
    ...utenti.map((u) => ({ value: u.id, label: `👤 ${u.nome}` })),
    { value: TUTTI, label: '👥 Tutti' },
    ...(utenti.length > 1 ? [{ value: A_TURNO, label: '🔄 A turno' }] : []),
  ];

  const formIniziale = () => ({
    titolo: '',
    frequenza: 'giornaliera',
    giornoSettimana: 1,
    giornoMese: 1,
    dataSpecifica: '',
    dataFine: '',
    assegnato: TUTTI,
    priorita: 'media',
  });

  const [form, setForm] = useState(formIniziale);

  useEffect(() => {
    setConfermaElimina(false);
    setErrori({});
    setIsDirty(false);
    setConfermaChiudi(false);
    if (attivitaInModifica) {
      setForm({
        titolo: attivitaInModifica.titolo,
        frequenza: attivitaInModifica.frequenza,
        giornoSettimana: attivitaInModifica.giornoSettimana ?? 1,
        giornoMese: attivitaInModifica.giornoMese ?? 1,
        dataSpecifica: attivitaInModifica.dataSpecifica ?? '',
        dataFine: attivitaInModifica.dataFine ?? '',
        assegnato: attivitaInModifica.aTurno ? A_TURNO : (attivitaInModifica.assegnatoId ?? TUTTI),
        priorita: attivitaInModifica.priorita ?? 'media',
      });
    } else {
      setForm(formIniziale());
    }
  }, [attivitaInModifica, aperto]);

  const aggiorna = (campo, valore) => {
    setIsDirty(true);
    setForm((prev) => ({ ...prev, [campo]: valore }));
  };

  const handleChiudi = () => {
    if (isDirty) {
      setConfermaChiudi(true);
    } else {
      onChiudi();
    }
  };

  const handleSubmit = () => {
    const nuoviErrori = {};
    if (!form.titolo.trim()) nuoviErrori.titolo = "Inserisci un titolo per l'attività";
    if (form.frequenza === 'specifica') {
      if (!form.dataSpecifica) {
        nuoviErrori.dataSpecifica = 'Seleziona una data';
      } else if (form.dataSpecifica < oggiLocale()) {
        nuoviErrori.dataSpecifica = 'La data non può essere nel passato';
      }
    }
    if (Object.keys(nuoviErrori).length > 0) {
      setErrori(nuoviErrori);
      return;
    }
    setErrori({});

    const ricorrente = form.frequenza !== 'specifica';

    const dati = {
      titolo: form.titolo.trim(),
      frequenza: form.frequenza,
      giornoSettimana: form.frequenza === 'settimanale' ? form.giornoSettimana : null,
      giornoMese: form.frequenza === 'mensile' ? form.giornoMese : null,
      dataSpecifica: form.frequenza === 'specifica' ? form.dataSpecifica : null,
      dataFine: ricorrente && form.dataFine ? form.dataFine : null,
      assegnatoId: [TUTTI, A_TURNO].includes(form.assegnato) ? null : form.assegnato,
      aTurno: form.assegnato === A_TURNO,
      priorita: form.priorita,
    };

    if (attivitaInModifica) {
      modificaAttivita(attivitaInModifica.id, dati);
    } else {
      aggiungiAttivita(dati);
    }
    avvisa(attivitaInModifica ? 'Attività aggiornata' : 'Attività aggiunta');
    onChiudi();
  };

  const ricorrente = form.frequenza !== 'specifica';

  return (
    <>
      <Drawer
        anchor="bottom"
        open={aperto}
        onClose={handleChiudi}
        slotProps={{
          paper: { 'aria-label': 'Attività', sx: { borderRadius: '24px 24px 0 0', maxHeight: '92vh' } },
        }}
      >
        <Box sx={{ p: 3, overflowY: 'auto' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {attivitaInModifica ? '✏️ Modifica attività' : '✅ Nuova attività'}
            </Typography>
            <IconButton aria-label="Chiudi" onClick={handleChiudi} size="small">
              <CloseRoundedIcon />
            </IconButton>
          </Box>

          <TextField
            label="Titolo attività"
            fullWidth
            value={form.titolo}
            onChange={(e) => {
              aggiorna('titolo', e.target.value);
              setErrori((p) => ({ ...p, titolo: '' }));
            }}
            sx={{ mb: 2 }}
            placeholder="es. Portare la spazzatura"
            slotProps={{ htmlInput: { maxLength: 80 } }}
            error={!!errori.titolo}
            helperText={errori.titolo}
          />

          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
            Priorità
          </Typography>
          <ToggleButtonGroup
            value={form.priorita}
            aria-label="Priorità"
            exclusive
            onChange={(e, val) => val && aggiorna('priorita', val)}
            fullWidth
            sx={{ mb: 3 }}
          >
            {PRIORITA.map((p) => (
              <ToggleButton key={p.value} value={p.value} sx={{ fontSize: '0.75rem', py: 1 }}>
                {p.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>

          <Divider sx={{ mb: 2 }} />

          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
            Frequenza
          </Typography>
          <ToggleButtonGroup
            value={form.frequenza}
            aria-label="Frequenza"
            exclusive
            onChange={(e, val) => val && aggiorna('frequenza', val)}
            fullWidth
            sx={{ mb: 2 }}
          >
            {FREQUENZE.map((f) => (
              <ToggleButton key={f.value} value={f.value} sx={{ fontSize: '0.7rem', py: 1 }}>
                {f.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>

          {form.frequenza === 'settimanale' && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', mb: 1, display: 'block' }}>
                Quale giorno?
              </Typography>
              <ToggleButtonGroup
                value={form.giornoSettimana}
                aria-label="Giorno della settimana"
                exclusive
                onChange={(e, val) => val !== null && aggiorna('giornoSettimana', val)}
                fullWidth
              >
                {GIORNI_SETTIMANA.map((g) => (
                  <ToggleButton
                    key={g.value}
                    value={g.value}
                    sx={{ fontSize: '0.65rem', py: 0.8, minWidth: 0 }}
                  >
                    {g.label}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Box>
          )}

          {form.frequenza === 'mensile' && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', mb: 1, display: 'block' }}>
                Quale giorno del mese?
              </Typography>
              <TextField
                type="number"
                fullWidth
                size="small"
                value={form.giornoMese}
                onChange={(e) =>
                  aggiorna('giornoMese', Math.min(31, Math.max(1, parseInt(e.target.value) || 1)))
                }
                slotProps={{ htmlInput: { min: 1, max: 31, 'aria-label': 'Giorno del mese' } }}
              />
            </Box>
          )}

          {form.frequenza === 'specifica' && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', mb: 1, display: 'block' }}>
                Seleziona la data
              </Typography>
              <TextField
                type="date"
                fullWidth
                size="small"
                value={form.dataSpecifica}
                onChange={(e) => {
                  aggiorna('dataSpecifica', e.target.value);
                  setErrori((p) => ({ ...p, dataSpecifica: '' }));
                }}
                slotProps={{ htmlInput: { min: oggiLocale(), 'aria-label': 'Data' } }}
                error={!!errori.dataSpecifica}
                helperText={errori.dataSpecifica}
              />
            </Box>
          )}

          {ricorrente && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', mb: 1, display: 'block' }}>
                Data di fine (opzionale) — l'attività smette di comparire dopo questa data
              </Typography>
              <TextField
                type="date"
                fullWidth
                size="small"
                value={form.dataFine}
                onChange={(e) => aggiorna('dataFine', e.target.value)}
                slotProps={{ htmlInput: { min: oggiLocale(), 'aria-label': 'Data di fine' } }}
              />
            </Box>
          )}

          <Divider sx={{ mb: 2 }} />

          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
            Assegna a
          </Typography>
          <ToggleButtonGroup
            value={form.assegnato}
            aria-label="Assegna a"
            exclusive
            onChange={(e, val) => val && aggiorna('assegnato', val)}
            fullWidth
            sx={{ mb: 1, flexWrap: 'wrap' }}
          >
            {assegnazioni.map((a) => (
              <ToggleButton key={a.value} value={a.value} sx={{ fontSize: '0.75rem', py: 1 }}>
                {a.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 2 }}>
            {form.assegnato === A_TURNO && 'Ogni volta che è fatta passa alla persona dopo.'}
          </Typography>

          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={handleSubmit}
            sx={{ borderRadius: 3, py: 1.5, fontWeight: 700 }}
          >
            {attivitaInModifica ? 'Salva modifiche' : 'Aggiungi attività'}
          </Button>

          {attivitaInModifica && !confermaElimina && (
            <Button
              fullWidth
              variant="text"
              color="error"
              onClick={() => setConfermaElimina(true)}
              sx={{ mt: 1 }}
            >
              Elimina attività
            </Button>
          )}

          {confermaElimina && (
            <Box
              sx={{
                mt: 2,
                p: 2,
                borderRadius: 2,
                bgcolor: 'error.light',
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 700, color: 'error.dark' }}>
                Sei sicuro di voler eliminare questa attività?
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => setConfermaElimina(false)}
                  sx={{ borderColor: 'error.dark', color: 'error.dark' }}
                >
                  Annulla
                </Button>
                <Button
                  fullWidth
                  variant="contained"
                  color="error"
                  onClick={() => {
                    avvisa('Attività eliminata', eliminaAttivita(attivitaInModifica.id));
                    onChiudi();
                  }}
                >
                  Elimina
                </Button>
              </Box>
            </Box>
          )}
        </Box>
      </Drawer>

      <Dialog open={confermaChiudi} onClose={() => setConfermaChiudi(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Modifiche non salvate</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            Hai modificato l'attività ma non hai salvato. Vuoi uscire senza salvare?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setConfermaChiudi(false)}>Continua</Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              setConfermaChiudi(false);
              setIsDirty(false);
              onChiudi();
            }}
          >
            Esci senza salvare
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default AggiuntaTask;
