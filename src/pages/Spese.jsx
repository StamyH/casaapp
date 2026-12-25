import React, { useState } from 'react';
import { useFilters } from '../hooks/useFilters';
import {
  Box,
  Typography,
  Fab,
  MenuItem,
  TextField,
  IconButton,
  Tooltip,
  Collapse,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import FilterListRoundedIcon from '@mui/icons-material/FilterListRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded';
import { useSpese } from '../context/SpeseContext';
import { useApp } from '../context/AppContext';
import { useImpostazioni } from '../context/ImpostazioniContext';
import SpesaCard from '../components/Spese/SpesaCard';
import Bilancio from '../components/Spese/Bilancio';
import AggiuntaSpesa from '../components/Spese/AggiuntaSpesa';
import { raggruppaPerMese } from '../utils/helpers';

const ORDINAMENTI = [
  { value: 'data_desc', label: 'Data (recenti)' },
  { value: 'data_asc', label: 'Data (vecchie)' },
  { value: 'importo_desc', label: 'Importo ↓' },
  { value: 'importo_asc', label: 'Importo ↑' },
];

// Tra virgolette, e con un apostrofo se Excel la prenderebbe per una formula
const cella = (testo) => `"${testo.replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;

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
  const { spese } = useSpese();
  const { utenti, persona } = useApp();
  const { impostazioni } = useImpostazioni();

  const [apriForm, setApriForm] = useState(false);
  const [spesaInModifica, setSpesaInModifica] = useState(null);
  const [snackMsg, setSnackMsg] = useState('');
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
    const intestazione = [
      'Data',
      'Descrizione',
      'Importo (€)',
      'Categoria',
      'Pagatore',
      'Divisione',
      'Ricorrente',
    ];
    const righe = speseDaEsportare.map((s) => [
      s.data,
      cella(s.descrizione),
      (s.centesimi / 100).toFixed(2).replace('.', ','),
      cella(s.categoria),
      cella(persona(s.pagatoreId).nome),
      s.divisione,
      s.ricorrente ? 'Sì' : 'No',
    ]);
    const csv = '﻿' + [intestazione, ...righe].map((r) => r.join(';')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const suffisso =
      periodoCSV.da || periodoCSV.a
        ? `${periodoCSV.da || 'inizio'}_${periodoCSV.a || 'oggi'}`
        : new Date().toISOString().slice(0, 10);
    a.download = `spese_${suffisso}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDialogCSV(false);
  };

  return (
    <Box sx={{ p: 2 }}>
      <Bilancio />

      {/* Banner filtri */}
      <Box
        onClick={() => setFiltriAperti((p) => !p)}
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          p: 1.5,
          mb: 1.5,
          borderRadius: 3,
          border: '1px solid',
          borderColor: filtriAttiviCount > 0 ? 'primary.main' : 'divider',
          cursor: 'pointer',
          bgcolor: filtriAttiviCount > 0 ? 'primary.light' : 'background.paper',
          transition: 'background-color 220ms var(--ease-out), border-color 220ms var(--ease-out)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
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
        </Box>
        {filtriAperti ? (
          <ExpandLessRoundedIcon sx={{ color: 'text.secondary' }} />
        ) : (
          <ExpandMoreRoundedIcon sx={{ color: 'text.secondary' }} />
        )}
      </Box>

      {/* Pannello filtri */}
      <Collapse in={filtriAperti}>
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
                onClick={() => setDialogCSV(true)}
                size="small"
                sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}
              >
                <DownloadRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Collapse>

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
        onSuccess={(msg) => setSnackMsg(msg)}
      />

      <Snackbar
        open={!!snackMsg}
        onClose={() => setSnackMsg('')}
        message={snackMsg}
        autoHideDuration={2500}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ bottom: 'calc(90px + env(safe-area-inset-bottom))' }}
      />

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
