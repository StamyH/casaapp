import React, { useState, useEffect, useRef } from 'react';
import {
  Drawer,
  Box,
  ButtonBase,
  Typography,
  TextField,
  Button,
  MenuItem,
  ToggleButton,
  ToggleButtonGroup,
  Slider,
  Divider,
  IconButton,
  Switch,
  FormControlLabel,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { useApp } from '../../context/AppContext';
import { useSpese } from '../../context/SpeseContext';
import { useImpostazioni } from '../../context/ImpostazioniContext';
import { formattaImporto, calcolaQuote, oggiLocale } from '../../utils/helpers';
import { useAvvisi } from '../../context/AvvisiContext';
import PhotoCameraRoundedIcon from '@mui/icons-material/PhotoCameraRounded';
import { leggiFoto, preparaFoto, salvaFoto } from '../../utils/foto';

const DIVISIONI_BASE = [
  { value: 'metà', label: '50/50' },
  { value: 'tutto_mio', label: 'Tutto mio' },
  { value: 'tutto_altro', label: 'Tutto suo' },
  { value: 'percentuale', label: 'Custom %' },
];

function AggiuntaSpesa({ aperto, onChiudi, spesaInModifica }) {
  const { utenteAttivo, utenti, persone: tutte, persona } = useApp();
  const { aggiungiSpesa, modificaSpesa, eliminaSpesa } = useSpese();
  const { impostazioni } = useImpostazioni();

  // Chi è stato eliminato resta solo nelle spese in cui c'era già
  const coinvolti = spesaInModifica?.partecipantiId ?? [];
  const persone = tutte.filter((p) => !p.eliminato || coinvolti.includes(p.id));
  const altriDa = (id) => utenti.filter((u) => u.id !== id).map((u) => u.id);

  const formIniziale = () => {
    if (!spesaInModifica) {
      return {
        descrizione: '',
        importo: '',
        data: oggiLocale(),
        categoria: impostazioni.categorie[0]?.nome || 'altro',
        divisione: 'metà',
        percentuale: 50,
        pagatoreId: utenteAttivo?.id ?? '',
        altriId: altriDa(utenteAttivo?.id),
        ricorrente: false,
      };
    }
    const { pagatoreId, partecipantiId, centesimi, divisione, percentuale, data, ...resto } = spesaInModifica;
    return {
      descrizione: resto.descrizione,
      categoria: resto.categoria,
      ricorrente: resto.ricorrente || false,
      importo: String(centesimi / 100),
      data: data || '',
      divisione: !divisione || divisione === 'equa' ? 'metà' : divisione,
      percentuale: percentuale ?? 50,
      pagatoreId,
      altriId: partecipantiId.filter((id) => id !== pagatoreId),
    };
  };
  const [form, setForm] = useState(formIniziale);
  const avvisa = useAvvisi();
  const [foto, setFoto] = useState(null); // undefined = c'è ma non è ancora letta
  const inputFoto = useRef(null);
  const apertura = useRef(0); // per ignorare una foto arrivata a pannello già chiuso
  const [preparando, setPreparando] = useState(false);
  const [fotoAperta, setFotoAperta] = useState(false);
  const [errori, setErrori] = useState({});
  const [confermaElimina, setConfermaElimina] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [confermaChiudi, setConfermaChiudi] = useState(false);

  useEffect(() => {
    setConfermaElimina(false);
    setErrori({});
    setIsDirty(false);
    setConfermaChiudi(false);
    setForm(formIniziale());
    const questa = ++apertura.current;
    setPreparando(false);
    setFoto(spesaInModifica?.foto ? undefined : null);
    if (spesaInModifica?.foto)
      leggiFoto(spesaInModifica.id).then(
        (f) => questa === apertura.current && setFoto(f ?? null),
        () => {},
      );
    // Solo quando si apre: altrimenti si perderebbe ciò che si sta scrivendo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spesaInModifica, aperto]);

  const aggiorna = (campo, valore) => {
    setIsDirty(true);
    setForm((prev) => ({ ...prev, [campo]: valore }));
  };

  const scegliFoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const questa = apertura.current;
    setPreparando(true);
    try {
      const pronta = await preparaFoto(file);
      if (questa !== apertura.current) return;
      setFoto(pronta);
      setIsDirty(true);
    } catch {
      avvisa('Questa immagine non si apre');
    }
    if (questa === apertura.current) setPreparando(false);
  };

  const aggiornaPagatore = (pagatoreId) => {
    setIsDirty(true);
    setForm((prev) => ({ ...prev, pagatoreId, altriId: altriDa(pagatoreId) }));
  };

  const togglePartecipante = (id) => {
    setIsDirty(true);
    setForm((prev) => ({
      ...prev,
      altriId: prev.altriId.includes(id) ? prev.altriId.filter((p) => p !== id) : [...prev.altriId, id],
    }));
  };

  const handleChiudi = () => {
    if (isDirty) {
      setConfermaChiudi(true);
    } else {
      onChiudi();
    }
  };

  const altriUtenti = persone.filter((u) => u.id !== form.pagatoreId);
  const solaMia = form.altriId.length === 0;
  const multiSplit = form.altriId.length > 1;
  const daSalvare = {
    centesimi: Math.round(parseFloat(form.importo) * 100),
    divisione: solaMia ? 'tutto_mio' : multiSplit ? 'equa' : form.divisione,
    percentuale: form.percentuale,
    pagatoreId: form.pagatoreId,
    partecipantiId: [form.pagatoreId, ...form.altriId],
  };
  const quote = daSalvare.centesimi > 0 && !solaMia ? calcolaQuote(daSalvare) : null;

  const handleSubmit = () => {
    const nuoviErrori = {};
    if (!form.descrizione.trim()) nuoviErrori.descrizione = 'Inserisci una descrizione';
    if (!(daSalvare.centesimi > 0)) nuoviErrori.importo = 'Inserisci un importo valido maggiore di 0';
    if (Object.keys(nuoviErrori).length > 0) {
      setErrori(nuoviErrori);
      return;
    }
    setErrori({});

    const dati = {
      ...daSalvare,
      descrizione: form.descrizione.trim(),
      categoria: form.categoria,
      ricorrente: form.ricorrente,
      data: form.data,
    };
    dati.foto = foto !== null;
    const id = spesaInModifica?.id ?? aggiungiSpesa(dati);
    if (spesaInModifica) modificaSpesa(id, dati);
    if (foto) salvaFoto({ [id]: foto }).catch(() => avvisa('La foto non è stata salvata: memoria piena'));
    avvisa(spesaInModifica ? 'Spesa aggiornata' : 'Spesa aggiunta');
    onChiudi();
  };

  return (
    <>
      <Drawer
        anchor="bottom"
        open={aperto}
        onClose={handleChiudi}
        slotProps={{
          paper: { 'aria-label': 'Spesa', sx: { borderRadius: '24px 24px 0 0', maxHeight: '92vh' } },
        }}
      >
        <Box sx={{ p: 3, overflowY: 'auto' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {spesaInModifica ? '✏️ Modifica spesa' : '💸 Nuova spesa'}
            </Typography>
            <IconButton aria-label="Chiudi" onClick={handleChiudi} size="small">
              <CloseRoundedIcon />
            </IconButton>
          </Box>

          <TextField
            label="Descrizione"
            fullWidth
            value={form.descrizione}
            onChange={(e) => {
              aggiorna('descrizione', e.target.value);
              setErrori((p) => ({ ...p, descrizione: '' }));
            }}
            sx={{ mb: 2 }}
            placeholder="es. Spesa supermercato"
            slotProps={{ htmlInput: { maxLength: 100 } }}
            error={!!errori.descrizione}
            helperText={errori.descrizione}
          />

          <Box sx={{ display: 'flex', gap: 1.5, mb: 2 }}>
            <TextField
              label="Importo (€)"
              fullWidth
              type="number"
              value={form.importo}
              onChange={(e) => {
                aggiorna('importo', e.target.value);
                setErrori((p) => ({ ...p, importo: '' }));
              }}
              placeholder="0.00"
              slotProps={{ htmlInput: { min: 0.01, step: 0.01 } }}
              error={!!errori.importo}
              helperText={errori.importo}
            />
            <TextField
              label="Data"
              type="date"
              value={form.data}
              onChange={(e) => aggiorna('data', e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              sx={{ minWidth: 150 }}
            />
          </Box>

          <Box sx={{ display: 'flex', gap: 1.5, mb: 2 }}>
            <TextField
              label="Categoria"
              fullWidth
              select
              value={form.categoria}
              onChange={(e) => aggiorna('categoria', e.target.value)}
            >
              {impostazioni.categorie.map((cat) => (
                <MenuItem key={cat.nome} value={cat.nome}>
                  {cat.icona} {cat.nome.charAt(0).toUpperCase() + cat.nome.slice(1)}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Chi ha pagato"
              fullWidth
              select
              value={form.pagatoreId}
              onChange={(e) => aggiornaPagatore(e.target.value)}
            >
              {persone.map((u) => (
                <MenuItem key={u.id} value={u.id}>
                  {persona(u.id).nome}
                </MenuItem>
              ))}
            </TextField>
          </Box>

          {altriUtenti.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', mb: 1, display: 'block' }}>
                Dividi con
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {altriUtenti.map((u) => (
                  <Chip
                    key={u.id}
                    label={persona(u.id).nome}
                    aria-pressed={form.altriId.includes(u.id)}
                    onClick={() => togglePartecipante(u.id)}
                    color={form.altriId.includes(u.id) ? 'primary' : 'default'}
                    variant={form.altriId.includes(u.id) ? 'filled' : 'outlined'}
                    sx={{ fontWeight: 600 }}
                  />
                ))}
              </Box>
              {solaMia && (
                <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.75, display: 'block' }}>
                  Spesa solo tua — non influisce sul bilancio condiviso
                </Typography>
              )}
            </Box>
          )}

          <Divider sx={{ mb: 2 }} />

          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
            Come dividere?
          </Typography>

          {solaMia ? (
            <Box sx={{ p: 1.5, mb: 2, borderRadius: 2, bgcolor: 'action.hover' }}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Spesa solo tua — nessuna divisione
              </Typography>
            </Box>
          ) : multiSplit ? (
            <Box sx={{ p: 1.5, mb: 2, borderRadius: 2, bgcolor: 'action.hover' }}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Divisione equa tra {daSalvare.partecipantiId.length} persone
              </Typography>
            </Box>
          ) : (
            <ToggleButtonGroup
              value={form.divisione}
              aria-label="Come dividere"
              exclusive
              onChange={(e, val) => val && aggiorna('divisione', val)}
              fullWidth
              sx={{ mb: 2 }}
            >
              {DIVISIONI_BASE.map((d) => (
                <ToggleButton key={d.value} value={d.value} sx={{ fontSize: '0.75rem', py: 1 }}>
                  {d.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          )}

          {!solaMia && !multiSplit && form.divisione === 'percentuale' && (
            <Box sx={{ px: 1, mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="caption">
                  {persona(form.pagatoreId).nome}: {form.percentuale}%
                </Typography>
                <Typography variant="caption">
                  {persona(form.altriId[0]).nome}: {100 - form.percentuale}%
                </Typography>
              </Box>
              <Slider
                aria-label={`Parte di ${persona(form.pagatoreId).nome}`}
                value={form.percentuale}
                onChange={(e, val) => aggiorna('percentuale', val)}
                min={0}
                max={100}
                step={5}
                marks
                valueLabelDisplay="auto"
                valueLabelFormat={(v) => `${v}%`}
              />
            </Box>
          )}

          {quote && (
            <Box sx={{ p: 2, borderRadius: 2, bgcolor: 'action.hover', mb: 2 }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1 }}>
                Anteprima divisione
              </Typography>
              {daSalvare.partecipantiId.map((id) => (
                <Box key={id} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">
                    {persona(id).nome}
                    {id === form.pagatoreId ? ' (ha pagato)' : ''}
                  </Typography>
                  <Typography variant="body2">
                    <strong>{formattaImporto(quote[id])}</strong>
                  </Typography>
                </Box>
              ))}
            </Box>
          )}

          <Divider sx={{ mb: 2 }} />

          {foto ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <ButtonBase
                onClick={() => setFotoAperta(true)}
                sx={{ borderRadius: '12px', overflow: 'hidden' }}
              >
                <Box
                  component="img"
                  src={foto}
                  alt="Scontrino"
                  sx={{ width: 72, height: 72, objectFit: 'cover' }}
                />
              </ButtonBase>
              <Button
                color="error"
                onClick={() => {
                  setFoto(null);
                  setIsDirty(true);
                }}
              >
                Togli foto
              </Button>
            </Box>
          ) : (
            <>
              <Button
                startIcon={<PhotoCameraRoundedIcon />}
                onClick={() => inputFoto.current.click()}
                sx={{ mb: 2 }}
              >
                Foto dello scontrino
              </Button>
              <input ref={inputFoto} type="file" accept="image/*" hidden onChange={scegliFoto} />
            </>
          )}

          <FormControlLabel
            control={
              <Switch
                checked={form.ricorrente}
                onChange={(e) => aggiorna('ricorrente', e.target.checked)}
                color="primary"
              />
            }
            label={
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Spesa ricorrente
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Viene riproposta automaticamente ogni mese
                </Typography>
              </Box>
            }
            sx={{ mb: 3, alignItems: 'flex-start', ml: 0 }}
          />

          <Button
            fullWidth
            variant="contained"
            size="large"
            disabled={preparando}
            onClick={handleSubmit}
            sx={{ borderRadius: 3, py: 1.5, fontWeight: 700 }}
          >
            {spesaInModifica ? 'Salva modifiche' : 'Aggiungi spesa'}
          </Button>

          {spesaInModifica && !confermaElimina && (
            <Button
              fullWidth
              variant="text"
              color="error"
              onClick={() => setConfermaElimina(true)}
              sx={{ mt: 1 }}
            >
              Elimina spesa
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
                Sei sicuro di voler eliminare questa spesa?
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
                    avvisa('Spesa eliminata', eliminaSpesa(spesaInModifica.id));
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

      <Dialog
        open={fotoAperta}
        onClose={() => setFotoAperta(false)}
        maxWidth="md"
        slotProps={{ paper: { 'aria-label': 'Foto dello scontrino' } }}
      >
        <DialogContent sx={{ p: 1 }}>
          <Box component="img" src={foto} alt="Scontrino" sx={{ width: '100%', display: 'block' }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFotoAperta(false)}>Chiudi</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={confermaChiudi} onClose={() => setConfermaChiudi(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Modifiche non salvate</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            Hai modificato la spesa ma non hai salvato. Vuoi uscire senza salvare?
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

export default AggiuntaSpesa;
