import React, { useState } from 'react';
import { Chip, Typography } from '@mui/material';
import { useCategorie } from '../../hooks/useCategorie';
import ChipRimovibile from '../ChipRimovibile';
import Finestra from '../Finestra';
import Riga from '../Riga';
import Scelta from '../Scelta';

const SU_COLORE = {
  '& .MuiToggleButton-root': {
    color: 'white',
    borderColor: 'rgba(255,255,255,0.4)',
    fontSize: '0.75rem',
    py: 0.5,
    '&.Mui-selected': { bgcolor: 'rgba(0,0,0,0.25)', color: 'white', fontWeight: 700 },
    '&:hover': { bgcolor: 'rgba(0,0,0,0.15)' },
  },
};

// Le categorie da contare nel bilancio: nessuna scelta = tutte
function FiltroBilancio({ presenti, scelte, onCambia }) {
  const { etichetta } = useCategorie();
  const [aperto, setAperto] = useState(false);
  const togli = (cat) => onCambia(scelte.filter((c) => c !== cat));
  const azzera = () => {
    onCambia([]);
    setAperto(false);
  };

  return (
    <>
      <Scelta
        titolo="Categorie nel bilancio"
        fullWidth={false}
        size="small"
        value={scelte.length > 0 ? 'selezione' : 'tutte'}
        // Premere di nuovo "Seleziona" riapre la finestra
        onChange={(_, nuovo) => (nuovo === 'tutte' ? azzera() : setAperto(true))}
        opzioni={[
          { value: 'tutte', label: 'Tutte' },
          { value: 'selezione', label: `Seleziona ${scelte.length > 0 ? `(${scelte.length})` : ''}` },
        ]}
        sx={{ ...SU_COLORE, mb: scelte.length > 0 ? 1 : 2 }}
      />

      {scelte.length > 0 && (
        <Riga sx={{ gap: 0.5, flexWrap: 'wrap', mb: 2 }}>
          {scelte.map((cat) => (
            <ChipRimovibile
              key={cat}
              label={etichetta(cat)}
              onRimuovi={() => togli(cat)}
              sx={{ bgcolor: 'rgba(0,0,0,0.2)', color: 'white' }}
            />
          ))}
        </Riga>
      )}

      <Finestra
        aperta={aperto}
        titolo="Seleziona categorie"
        annulla="Azzera"
        onAnnulla={azzera}
        conferma="Applica"
        onConferma={() => setAperto(false)}
        onChiudi={() => setAperto(false)}
      >
        <Riga sx={{ flexWrap: 'wrap', pt: 1 }}>
          {presenti.length === 0 && <Typography color="textSecondary">Nessuna spesa registrata</Typography>}
          {presenti.map((cat) => {
            const scelta = scelte.includes(cat);
            return (
              <Chip
                key={cat}
                aria-pressed={scelta}
                label={etichetta(cat)}
                onClick={() => (scelta ? togli(cat) : onCambia([...scelte, cat]))}
                color={scelta ? 'primary' : 'default'}
                variant={scelta ? 'filled' : 'outlined'}
                sx={{ fontWeight: 600 }}
              />
            );
          })}
        </Riga>
      </Finestra>
    </>
  );
}

export default FiltroBilancio;
