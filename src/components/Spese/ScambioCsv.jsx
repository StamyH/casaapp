import React, { useState } from 'react';
import { Box, IconButton, TextField, Tooltip, Typography } from '@mui/material';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import UploadRoundedIcon from '@mui/icons-material/UploadRounded';
import { useApp } from '../../context/AppContext';
import { useAvvisi } from '../../context/AvvisiContext';
import { useSpese } from '../../context/SpeseContext';
import { useCategorie } from '../../hooks/useCategorie';
import { leggiCsv, leggiTesto, scriviCsv } from '../../utils/csv';
import { formattaImporto, oggiLocale } from '../../utils/helpers';
import { scarica } from '../../utils/scarica';
import { totale } from '../../utils/statistiche';
import BottoneFile from '../BottoneFile';
import Finestra from '../Finestra';

const BORDO = { border: '1px solid', borderColor: 'divider', borderRadius: 2 };

function Riepilogo({ nuove, giaPresenti, entrate, sconosciuti, illeggibili }) {
  const saltate = [
    [giaPresenti, 'textSecondary', `Già presenti, saltate: ${giaPresenti}`],
    [entrate, 'textSecondary', `Entrate, saltate: ${entrate}`],
    [sconosciuti.length, 'error', `Saltate le spese con chi non è in casa: ${sconosciuti.join(', ')}`],
    [illeggibili, 'error', `Righe senza data o importo, saltate: ${illeggibili}`],
  ];
  return (
    <>
      <Typography>Spese nuove: {nuove.length}</Typography>
      <Typography>Totale: {formattaImporto(totale(nuove))}</Typography>
      {saltate
        .filter(([quante]) => quante > 0)
        .map(([, colore, testo]) => (
          <Typography key={testo} color={colore}>
            {testo}
          </Typography>
        ))}
    </>
  );
}

function Importa() {
  const { spese, aggiungiSpese } = useSpese();
  const { utenteAttivo, persone } = useApp();
  const { categorie } = useCategorie();
  const avvisa = useAvvisi();
  const [letto, setLetto] = useState(null);

  const leggi = async (file) => {
    try {
      const testo = leggiTesto(await file.arrayBuffer());
      const nomi = categorie.map((c) => c.nome);
      setLetto(leggiCsv(testo, { persone, utenteId: utenteAttivo.id, categorie: nomi, spese }));
    } catch (errore) {
      avvisa(errore.message);
    }
  };

  const importa = () => {
    const quante = letto.nuove.length;
    avvisa(quante === 1 ? '1 spesa importata' : `${quante} spese importate`, aggiungiSpese(letto.nuove));
    setLetto(null);
  };

  return (
    <>
      <Tooltip title="Importa CSV">
        <BottoneFile Tasto={IconButton} accept=".csv,text/csv" onFile={leggi} size="small" sx={BORDO}>
          <UploadRoundedIcon fontSize="small" />
        </BottoneFile>
      </Tooltip>
      <Finestra
        aperta={!!letto}
        titolo="Importa CSV"
        conferma="Importa"
        bloccata={!letto?.nuove.length}
        onConferma={importa}
        onChiudi={() => setLetto(null)}
      >
        {letto && <Riepilogo {...letto} />}
      </Finestra>
    </>
  );
}

function Esporta({ spese }) {
  const { persona } = useApp();
  const [aperto, setAperto] = useState(false);
  const [{ da, a }, setPeriodo] = useState({ da: '', a: '' });

  const esporta = () => {
    const scelte = spese.filter((s) => (!da || s.data >= da) && (!a || s.data <= a));
    const periodo = da || a ? `${da || 'inizio'}_${a || 'oggi'}` : oggiLocale();
    const testo = scriviCsv(scelte, (id) => persona(id).nome);
    scarica(testo, 'text/csv;charset=utf-8', `spese_${periodo}.csv`);
    setAperto(false);
  };

  const data = (campo, label, value, aiuto) => (
    <TextField
      fullWidth
      size="small"
      type="date"
      label={label}
      value={value}
      onChange={(e) => setPeriodo((p) => ({ ...p, [campo]: e.target.value }))}
      slotProps={{ inputLabel: { shrink: true } }}
      helperText={aiuto}
    />
  );

  return (
    <>
      <Tooltip title="Esporta CSV">
        <IconButton onClick={() => setAperto(true)} size="small" sx={BORDO}>
          <DownloadRoundedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Finestra
        aperta={aperto}
        titolo="📥 Esporta CSV"
        conferma="Esporta"
        onConferma={esporta}
        onChiudi={() => setAperto(false)}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          {data('da', 'Dal', da, 'Lascia vuoto per includere tutte le spese')}
          {data('a', 'Al', a)}
        </Box>
      </Finestra>
    </>
  );
}

// I due pulsanti per scambiare le spese con Excel. Si esportano quelle filtrate
function ScambioCsv({ spese }) {
  return (
    <>
      <Esporta spese={spese} />
      <Importa />
    </>
  );
}

export default ScambioCsv;
