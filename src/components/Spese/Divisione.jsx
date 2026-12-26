import React from 'react';
import { Box, Chip, Slider, Typography } from '@mui/material';
import { useApp } from '../../context/AppContext';
import { calcolaQuote, formattaImporto } from '../../utils/helpers';
import Riga from '../Riga';
import Scelta from '../Scelta';

const DIVISIONI = [
  { value: 'metà', label: '50/50' },
  { value: 'tutto_mio', label: 'Tutto mio' },
  { value: 'tutto_altro', label: 'Tutto suo' },
  { value: 'percentuale', label: 'Custom %' },
];

// Con chi si divide la spesa
export function DividiCon({ altri, scelti, onCambia }) {
  if (altri.length === 0) return null;
  const cambia = (id) => onCambia(scelti.includes(id) ? scelti.filter((p) => p !== id) : [...scelti, id]);
  return (
    <Box sx={{ mb: 2 }}>
      <Typography variant="caption" color="textSecondary" sx={{ mb: 1, display: 'block' }}>
        Dividi con
      </Typography>
      <Riga sx={{ flexWrap: 'wrap' }}>
        {altri.map(({ id, nome }) => (
          <Chip
            key={id}
            label={nome}
            aria-pressed={scelti.includes(id)}
            onClick={() => cambia(id)}
            color={scelti.includes(id) ? 'primary' : 'default'}
            variant={scelti.includes(id) ? 'filled' : 'outlined'}
            sx={{ fontWeight: 600 }}
          />
        ))}
      </Riga>
      {scelti.length === 0 && (
        <Typography variant="caption" color="textSecondary" sx={{ mt: 0.75, display: 'block' }}>
          Spesa solo tua — non influisce sul bilancio condiviso
        </Typography>
      )}
    </Box>
  );
}

function Percentuale({ spesa, value, onScegli }) {
  const { persona } = useApp();
  const [mio, altro] = spesa.partecipantiId.map((id) => persona(id).nome);
  return (
    <Box sx={{ px: 1, mb: 2 }}>
      <Riga larga sx={{ mb: 1 }}>
        <Typography variant="caption">
          {mio}: {value}%
        </Typography>
        <Typography variant="caption">
          {altro}: {100 - value}%
        </Typography>
      </Riga>
      <Slider
        aria-label={`Parte di ${mio}`}
        value={value}
        onChange={(_, nuova) => onScegli(nuova)}
        step={5}
        marks
        valueLabelDisplay="auto"
        valueLabelFormat={(v) => `${v}%`}
      />
    </Box>
  );
}

// Come si divide, con l'anteprima delle parti
export function ComeDividere({ spesa, scelta }) {
  const { persona } = useApp();
  const quante = spesa.partecipantiId.length;
  const quote = calcolaQuote(spesa);

  return (
    <>
      <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
        Come dividere?
      </Typography>

      {quante === 2 ? (
        <Scelta
          titolo="Come dividere"
          opzioni={DIVISIONI}
          sx={{ mb: 2 }}
          sxTasto={{ fontSize: '0.75rem', py: 1 }}
          {...scelta('divisione')}
        />
      ) : (
        <Box sx={{ p: 1.5, mb: 2, borderRadius: 2, bgcolor: 'action.hover' }}>
          <Typography variant="body2" color="textSecondary">
            {quante === 1 ? 'Spesa solo tua — nessuna divisione' : `Divisione equa tra ${quante} persone`}
          </Typography>
        </Box>
      )}
      {spesa.divisione === 'percentuale' && <Percentuale spesa={spesa} {...scelta('percentuale')} />}

      {quante > 1 && spesa.centesimi > 0 && (
        <Box sx={{ p: 2, borderRadius: 2, bgcolor: 'action.hover', mb: 2 }}>
          <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mb: 1 }}>
            Anteprima divisione
          </Typography>
          {spesa.partecipantiId.map((id) => (
            <Riga key={id} larga>
              <Typography variant="body2">
                {persona(id).nome}
                {id === spesa.pagatoreId && ' (ha pagato)'}
              </Typography>
              <Typography variant="body2" component="strong" sx={{ fontWeight: 'bold' }}>
                {formattaImporto(quote[id])}
              </Typography>
            </Riga>
          ))}
        </Box>
      )}
    </>
  );
}
