import React, { useRef, useState } from 'react';
import { useFilters } from '../hooks/useFilters';
import {
  Box,
  Typography,
  Fab,
  MenuItem,
  TextField,
  IconButton,
  Tooltip,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import FilterListRoundedIcon from '@mui/icons-material/FilterListRounded';
import { useSpese } from '../context/SpeseContext';
import { useApp } from '../context/AppContext';
import { useImpostazioni } from '../context/ImpostazioniContext';
import SpesaCard from '../components/Spese/SpesaCard';
import Bilancio from '../components/Spese/Bilancio';
import AggiuntaSpesa from '../components/Spese/AggiuntaSpesa';
import { formattaImporto, oggiLocale, raggruppaPerMese } from '../utils/helpers';
import Apribile from '../components/Apribile';
import UploadRoundedIcon from '@mui/icons-material/UploadRounded';
import { useAvvisi } from '../context/AvvisiContext';
import { leggiCsv, leggiTesto, scriviCsv } from '../utils/csv';
import { scarica } from '../utils/scarica';

const ORDINAMENTI = [
  { value: 'data_desc', label: 'Data (recenti)' },
  { value: 'data_asc', label: 'Data (vecchie)' },
  { value: 'importo_desc', label: 'Importo ↓' },
  { value: 'importo_asc', label: 'Importo ↑' },
];

const FILTRI_VUOTI = { ricerca: '', categoria: 'tutte', pagatore: 'tutti', ordinamento: 'data_desc' };

function contaFiltriAttivi(f) {
  return [
    f.ricerca !== '',
    f.categoria !== 'tutte',
    f.pagatore !== 'tutti',
    f.ordinamento !== 'data_desc',
  ].filter(Boolean).length;
}

function Spese() {
  const { spese, aggiungiSpese } = useSpese();
  const avvisa = useAvvisi();
  const inputCSV = useRef(null);
  const [importazione, setImportazione] = useState(null);
  const { utenteAttivo, utenti, persone, persona } = useApp();
  const { impostazioni } = useImpostazioni();

  const [apriForm, setApriForm] = useState(false);
  const [spesaInModifica, setSpesaInModifica] = useState(null);
  const [dialogCSV, setDialogCSV] = useState(false);
  const [periodoCSV, setPeriodoCSV] = useState({ da: '', a: '' });
  const [filtriAperti, setFiltriAperti] = useState(false);
  const {
    filtriStaged,
    filtriAttivi,
    filtriModificati,
    filtriAttiviCount,
    aggiornaStagedFiltro,
    applicaFiltri,
    azzeraFiltri,
  } = useFilters(FILTRI_VUOTI, contaFiltriAttivi);

  const speseElaborate = spese
    .filter((s) => {
      if (filtriAttivi.categoria !== 'tutte' && s.categoria !== filtriAttivi.categoria) return false;
      if (filtriAttivi.pagatore !== 'tutti' && s.pagatoreId !== filtriAttivi.pagatore) return false;
      if (filtriAttivi.ricerca && !s.descrizione.toLowerCase().includes(filtriAttivi.ricerca.toLowerCase()))
        return false;
      return true;
    })
    .sort((a, b) => {
      if (filtriAttivi.ordinamento === 'data_desc') return new Date(b.data) - new Date(a.data);
      if (filtriAttivi.ordinamento === 'data_asc') return new Date(a.data) - new Date(b.data);
      if (filtriAttivi.ordinamento === 'importo_desc') return b.centesimi - a.centesimi;
      if (filtriAttivi.ordinamento === 'importo_asc') return a.centesimi - b.centesimi;
      return 0;
    });

  const spesePerMese = raggruppaPerMese(speseElaborate);

  const esportaCSV = () => {
    const speseDaEsportare = speseElaborate.filter((s) => {
      if (periodoCSV.da && s.data < periodoCSV.da) return false;
      if (periodoCSV.a && s.data > periodoCSV.a) return false;
      return true;
    });
    const { da, a } = periodoCSV;
    const suffisso = da || a ? `${da || 'inizio'}_${a || 'oggi'}` : oggiLocale();
    scarica(
      scriviCsv(speseDaEsportare, (id) => persona(id).nome),
      'text/csv;charset=utf-8',
      `spese_${suffisso}.csv`,
    );
    setDialogCSV(false);
  };

  const scegliCSV = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const categorie = impostazioni.categorie.map((c) => c.nome);
      setImportazione(
        leggiCsv(leggiTesto(await file.arrayBuffer()), {
          persone,
          utenteId: utenteAttivo.id,
          categorie,
          spese,
        }),
      );
    } catch (errore) {
      avvisa(errore.message);
    }
  };

  const importaCSV = () => {
    const { nuove } = importazione;
    avvisa(
      nuove.length === 1 ? '1 spesa importata' : `${nuove.length} spese importate`,
      aggiungiSpese(nuove),
    );
    setImportazione(null);
  };

  return (
    <Box sx={{ p: 2 }}>
      <Bilancio />

      {/* Banner filtri */}
      <Apribile
        aperto={filtriAperti}
        onCambia={() => setFiltriAperti((p) => !p)}
        titolo={
          <>
            <FilterListRoundedIcon
              sx={{ fontSize: '1.1rem', color: filtriAttiviCount > 0 ? 'primary.main' : 'text.secondary' }}
            />
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, color: filtriAttiviCount > 0 ? 'primary.main' : 'text.primary' }}
            >
              Filtri e ordinamento
            </Typography>
            {filtriAttiviCount > 0 && (
              <Chip
                label={`${filtriAttiviCount} attivo${filtriAttiviCount > 1 ? 'i' : ''}`}
                size="small"
                color="primary"
                sx={{ height: 20, fontSize: '0.65rem' }}
              />
            )}
            {filtriModificati && (
              <Chip
                label="non applicato"
                size="small"
                color="warning"
                sx={{ height: 20, fontSize: '0.65rem' }}
              />
            )}
          </>
        }
        sx={{
          p: 1.5,
          mb: 1.5,
          borderRadius: 3,
          border: '1px solid',
          borderColor: filtriAttiviCount > 0 ? 'primary.main' : 'divider',
          bgcolor: filtriAttiviCount > 0 ? 'action.selected' : 'background.paper',
        }}
      >
        <Box
          sx={{
            p: 2,
            mb: 2,
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            flexDirection: 'column',
            gap: 1.5,
          }}
        >
          <TextField
            fullWidth
            size="small"
            placeholder="Cerca spesa..."
            label="Ricerca"
            value={filtriStaged.ricerca}
            onChange={(e) => aggiornaStagedFiltro('ricerca', e.target.value)}
          />

          <Box sx={{ display: 'flex', gap: 1 }}>
            <TextField
              select
              fullWidth
              size="small"
              value={filtriStaged.categoria}
              onChange={(e) => aggiornaStagedFiltro('categoria', e.target.value)}
              label="Categoria"
            >
              <MenuItem value="tutte">Tutte</MenuItem>
              {impostazioni.categorie.map((cat) => (
                <MenuItem key={cat.nome} value={cat.nome}>
                  {cat.icona} {cat.nome.charAt(0).toUpperCase() + cat.nome.slice(1)}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              fullWidth
              size="small"
              value={filtriStaged.pagatore}
              onChange={(e) => aggiornaStagedFiltro('pagatore', e.target.value)}
              label="Pagatore"
            >
              <MenuItem value="tutti">Tutti</MenuItem>
              {utenti.map((u) => (
                <MenuItem key={u.id} value={u.id}>
                  {u.nome}
                </MenuItem>
              ))}
            </TextField>
          </Box>

          <TextField
            select
            fullWidth
            size="small"
            value={filtriStaged.ordinamento}
            onChange={(e) => aggiornaStagedFiltro('ordinamento', e.target.value)}
            label="Ordina per"
          >
            {ORDINAMENTI.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>

          <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
            <Button fullWidth variant="outlined" size="small" onClick={azzeraFiltri} sx={{ borderRadius: 2 }}>
              Azzera
            </Button>
            <Button
              fullWidth
              variant="contained"
              size="small"
              onClick={applicaFiltri}
              disabled={!filtriModificati}
              sx={{ borderRadius: 2 }}
            >
              Applica
            </Button>
            <Tooltip title="Esporta CSV">
              <IconButton
                aria-label="Esporta CSV"
                onClick={() => setDialogCSV(true)}
                size="small"
                sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}
              >
                <DownloadRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Importa CSV">
              <IconButton
                aria-label="Importa CSV"
                onClick={() => inputCSV.current.click()}
                size="small"
                sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}
              >
                <UploadRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <input ref={inputCSV} type="file" accept=".csv,text/csv" hidden onChange={scegliCSV} />
          </Box>
        </Box>
      </Apribile>

      {/* Lista spese raggruppate per mese */}
      {Object.keys(spesePerMese).length === 0 ? (
        <Box sx={{ textAlign: 'center', mt: 6 }}>
          <Typography sx={{ fontSize: '2.5rem' }}>💸</Typography>
          <Typography sx={{ color: 'text.secondary', mt: 1 }}>
            {filtriAttiviCount > 0 ? 'Nessuna spesa trovata' : 'Nessuna spesa registrata'}
          </Typography>
        </Box>
      ) : (
        Object.entries(spesePerMese).map(([mese, speseDelMese]) => (
          <Box key={mese} sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'capitalize' }}
              >
                {mese}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {speseDelMese.length} {speseDelMese.length === 1 ? 'spesa' : 'spese'}
              </Typography>
            </Box>
            {speseDelMese.map((spesa, i) => (
              <SpesaCard key={spesa.id} spesa={spesa} onModifica={setSpesaInModifica} animIndex={i} />
            ))}
          </Box>
        ))
      )}

      <Fab
        aria-label="Aggiungi spesa"
        color="primary"
        onClick={() => setApriForm(true)}
        sx={{
          position: 'fixed',
          bottom: 'calc(80px + env(safe-area-inset-bottom))',
          right: 24,
          boxShadow: 4,
          animationName: 'fabPop',
          animationDuration: 'var(--dur-lg)',
          animationTimingFunction: 'var(--spring)',
          animationFillMode: 'both',
          animationDelay: '120ms',
          willChange: 'transform, opacity',
        }}
      >
        <AddRoundedIcon />
      </Fab>

      <AggiuntaSpesa
        aperto={apriForm || !!spesaInModifica}
        onChiudi={() => {
          setApriForm(false);
          setSpesaInModifica(null);
        }}
        spesaInModifica={spesaInModifica}
      />

      <Dialog open={!!importazione} onClose={() => setImportazione(null)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ fontWeight: 700 }}>Importa CSV</DialogTitle>
        {importazione && (
          <DialogContent>
            <Typography>Spese nuove: {importazione.nuove.length}</Typography>
            <Typography>
              Totale: {formattaImporto(importazione.nuove.reduce((somma, s) => somma + s.centesimi, 0))}
            </Typography>
            {importazione.giaPresenti > 0 && (
              <Typography sx={{ color: 'text.secondary' }}>
                Già presenti, saltate: {importazione.giaPresenti}
              </Typography>
            )}
            {importazione.entrate > 0 && (
              <Typography sx={{ color: 'text.secondary' }}>
                Entrate, saltate: {importazione.entrate}
              </Typography>
            )}
            {importazione.sconosciuti.length > 0 && (
              <Typography sx={{ color: 'error.main' }}>
                Saltate le spese con chi non è in casa: {importazione.sconosciuti.join(', ')}
              </Typography>
            )}
            {importazione.illeggibili > 0 && (
              <Typography sx={{ color: 'error.main' }}>
                Righe senza data o importo, saltate: {importazione.illeggibili}
              </Typography>
            )}
          </DialogContent>
        )}
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setImportazione(null)}>Annulla</Button>
          <Button variant="contained" disabled={!importazione?.nuove.length} onClick={importaCSV}>
            Importa
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={dialogCSV} onClose={() => setDialogCSV(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ fontWeight: 700 }}>📥 Esporta CSV</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
          <TextField
            label="Dal"
            type="date"
            value={periodoCSV.da}
            onChange={(e) => setPeriodoCSV((p) => ({ ...p, da: e.target.value }))}
            slotProps={{ inputLabel: { shrink: true } }}
            fullWidth
            size="small"
            helperText="Lascia vuoto per includere tutte le spese"
          />
          <TextField
            label="Al"
            type="date"
            value={periodoCSV.a}
            onChange={(e) => setPeriodoCSV((p) => ({ ...p, a: e.target.value }))}
            slotProps={{ inputLabel: { shrink: true } }}
            fullWidth
            size="small"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDialogCSV(false)}>Annulla</Button>
          <Button variant="contained" onClick={esportaCSV}>
            Esporta
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default Spese;
