import React, { createContext, useCallback, useContext, useState } from 'react';
import { Button, Snackbar } from '@mui/material';

const AvvisiContext = createContext();

// Un messaggio in basso, con "Annulla" se si può tornare indietro
export function AvvisiProvider({ children }) {
  const [avviso, setAvviso] = useState(null);
  const avvisa = useCallback((testo, annulla) => setAvviso({ id: crypto.randomUUID(), testo, annulla }), []);

  return (
    <AvvisiContext.Provider value={avvisa}>
      {children}
      <Snackbar
        key={avviso?.id}
        open={!!avviso}
        message={avviso?.testo}
        autoHideDuration={avviso?.annulla ? 7000 : 2500}
        onClose={(_, motivo) => motivo !== 'clickaway' && setAvviso(null)}
        action={
          avviso?.annulla && (
            <Button
              color="inherit"
              sx={{ fontWeight: 700 }}
              onClick={() => {
                avviso.annulla();
                setAvviso(null);
              }}
            >
              Annulla
            </Button>
          )
        }
        sx={{ bottom: 'calc(90px + env(safe-area-inset-bottom))' }}
      />
    </AvvisiContext.Provider>
  );
}

export function useAvvisi() {
  const context = useContext(AvvisiContext);
  if (!context) throw new Error('useAvvisi deve essere usato dentro AvvisiProvider');
  return context;
}
