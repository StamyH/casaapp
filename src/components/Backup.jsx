import React, { useState } from 'react';
import { Alert, Button, Card, CardContent, Typography } from '@mui/material';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import UploadRoundedIcon from '@mui/icons-material/UploadRounded';
import { creaBackup, leggiBackup, ripristinaBackup } from '../utils/backup';
import { oggiLocale } from '../utils/helpers';
import { scarica } from '../utils/scarica';
import BottoneFile from './BottoneFile';
import Finestra from './Finestra';
import Riga from './Riga';

const TASTO = { fullWidth: true, variant: 'outlined', sx: { borderRadius: 2, py: 1 } };

function Backup() {
  const [letto, setLetto] = useState(null);
  const [errore, setErrore] = useState('');

  const esporta = async () => {
    setErrore('');
    try {
      const testo = JSON.stringify(await creaBackup());
      scarica(testo, 'application/json', `casaapp_backup_${oggiLocale()}.json`);
    } catch {
      setErrore('Backup non riuscito: riprova.');
    }
  };

  const leggi = async (file) => {
    setErrore('');
    try {
      setLetto(leggiBackup(await file.text()));
    } catch (e) {
      setErrore(e.message);
    }
  };

  const ripristina = async () => {
    try {
      await ripristinaBackup(letto);
      window.location.reload();
    } catch {
      setLetto(null);
      setErrore('Ripristino non riuscito: i dati di prima sono rimasti.');
    }
  };

  return (
    <Card sx={{ mt: 2 }}>
      <CardContent sx={{ p: 2.5 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
          💾 Backup & Ripristino
        </Typography>
        <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mb: 2 }}>
          Esporta tutti i dati dell'app in un file JSON o ripristinali da un backup precedente.
        </Typography>
        {errore && (
          <Alert severity="error" sx={{ mb: 1.5, borderRadius: 2 }}>
            {errore}
          </Alert>
        )}
        <Riga sx={{ gap: 1.5 }}>
          <Button {...TASTO} startIcon={<DownloadRoundedIcon />} onClick={esporta}>
            Esporta
          </Button>
          <BottoneFile {...TASTO} startIcon={<UploadRoundedIcon />} accept=".json" onFile={leggi}>
            Importa
          </BottoneFile>
        </Riga>
      </CardContent>

      <Finestra
        aperta={!!letto}
        titolo="⚠️ Conferma ripristino"
        conferma="Ripristina"
        pericolo
        onConferma={ripristina}
        onChiudi={() => setLetto(null)}
      >
        <Typography variant="body2" sx={{ mb: 1 }}>
          Stai per sostituire <strong>tutti i dati</strong> dell'app con quelli del backup del{' '}
          <strong>{letto?.esportato ? new Date(letto.esportato).toLocaleDateString('it-IT') : '—'}</strong>.
        </Typography>
        <Typography variant="body2" sx={{ color: 'error.main' }}>
          I dati attuali andranno persi. L'app si ricaricherà automaticamente.
        </Typography>
      </Finestra>
    </Card>
  );
}

export default Backup;
