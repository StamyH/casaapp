import React from 'react';
import { Chip, Typography } from '@mui/material';
import { useApp } from '../../context/AppContext';
import { useAttivita } from '../../context/AttivitaContext';
import { etichettaData, prossime } from '../../utils/helpers';
import AvatarPersona from '../AvatarPersona';
import Riga from '../Riga';
import Riquadro from './Riquadro';

function InArrivo({ oggi }) {
  const { utenti, persona } = useApp();
  const { attivita } = useAttivita();
  const voci = prossime(attivita, oggi);
  if (voci.length === 0) return null;

  return (
    <Riquadro
      titolo="📅 In arrivo"
      ritardo={300}
      voci={voci}
      riga={({ titolo, assegnatoId, data }) => (
        <>
          <Riga sx={{ gap: 0.75, minWidth: 0 }}>
            {(assegnatoId ? [persona(assegnatoId)] : utenti).map((u) => (
              <AvatarPersona key={u.nome} persona={u} size={20} parlante />
            ))}
            <Typography variant="body2" noWrap>
              {titolo}
            </Typography>
          </Riga>
          <Chip label={etichettaData(data, oggi)} size="small" sx={{ fontSize: '0.65rem', flexShrink: 0 }} />
        </>
      )}
    />
  );
}

export default InArrivo;
