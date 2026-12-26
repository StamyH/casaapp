import React from 'react';
import { Typography } from '@mui/material';
import { useApp } from '../context/AppContext';
import { useSpese } from '../context/SpeseContext';
import { haContiAperti } from '../utils/helpers';
import Finestra from './Finestra';

function FinestraEliminaUtente({ utente, onChiudi }) {
  const { persone, eliminaUtente } = useApp();
  const { spese } = useSpese();
  const bloccata = !!utente && haContiAperti(spese, persone, utente.id);

  return (
    <Finestra
      aperta={!!utente}
      titolo="Elimina utente"
      conferma="Elimina"
      pericolo
      bloccata={bloccata}
      onConferma={() => {
        eliminaUtente(utente.id);
        onChiudi();
      }}
      onChiudi={onChiudi}
    >
      <Typography>
        {bloccata ? (
          'Prima salda i conti con questa persona.'
        ) : (
          <>
            Sei sicuro di voler eliminare <strong>{utente?.nome}</strong>? Le sue spese e attività rimarranno
            registrate.
          </>
        )}
      </Typography>
    </Finestra>
  );
}

export default FinestraEliminaUtente;
