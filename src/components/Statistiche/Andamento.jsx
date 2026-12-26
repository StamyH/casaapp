import React from 'react';
import { Box, Divider, Typography } from '@mui/material';
import { useAttivita } from '../../context/AttivitaContext';
import { useSpese } from '../../context/SpeseContext';
import { formattaData } from '../../utils/helpers';
import { andamento } from '../../utils/statistiche';
import { Riquadro } from './Pezzi';

const PICCOLO = { fontSize: '0.6rem' };

// Una colonna per mese; l'ultima, quella del mese scelto, è più scura
function Colonne({ titolo, voci, colore }) {
  const massimo = Math.max(...voci.map((v) => v.valore), 1);
  return (
    <div>
      <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, display: 'block', mb: 1 }}>
        {titolo}
      </Typography>
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
        {voci.map(({ mese, valore, testo }, i) => (
          <Box
            key={mese}
            sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}
          >
            <Typography variant="caption" color="textSecondary" sx={{ ...PICCOLO, fontWeight: 600 }}>
              {valore > 0 && testo}
            </Typography>
            <Box
              sx={{
                width: '100%',
                height: Math.max(4, Math.round((valore / massimo) * 72)),
                bgcolor: `${colore}.${i === voci.length - 1 ? 'main' : 'light'}`,
                borderRadius: '4px 4px 0 0',
                transition: 'height 0.4s ease',
                opacity: valore === 0 ? 0.3 : 1,
              }}
            />
            <Typography variant="caption" color="textSecondary" sx={PICCOLO}>
              {formattaData(`${mese}-01`, { month: 'short' })}
            </Typography>
          </Box>
        ))}
      </Box>
    </div>
  );
}

function Andamento({ mese }) {
  const { spese } = useSpese();
  const { storicoCompletamenti } = useAttivita();
  const mesi = andamento(spese, storicoCompletamenti, mese);
  return (
    <Riquadro titolo="📈 Andamento ultimi 6 mesi">
      <Colonne
        titolo="Attività completate"
        colore="primary"
        voci={mesi.map((m) => ({ mese: m.mese, valore: m.fatte, testo: m.fatte }))}
      />
      <Divider />
      <Colonne
        titolo="Spese totali"
        colore="secondary"
        voci={mesi.map((m) => ({
          mese: m.mese,
          valore: m.centesimi,
          testo: `€${Math.round(m.centesimi / 100)}`,
        }))}
      />
    </Riquadro>
  );
}

export default Andamento;
