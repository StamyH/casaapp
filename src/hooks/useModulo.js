import { useEffect, useState } from 'react';

// Lo stato di un modulo: riparte da "iniziale" ogni volta che si apre
export function useModulo(iniziale, aperto) {
  const vuoto = () => ({ form: iniziale(), errori: {}, modificato: false });
  const [stato, setStato] = useState(vuoto);
  const { form, errori, modificato } = stato;

  useEffect(() => {
    if (aperto) setStato(vuoto());
    // Solo quando si apre: altrimenti si perderebbe ciò che si sta scrivendo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aperto]);

  const aggiorna = (campi) =>
    setStato((prev) => ({
      form: { ...prev.form, ...campi },
      errori: Object.fromEntries(Object.entries(prev.errori).filter(([campo]) => !(campo in campi))),
      modificato: true,
    }));

  return {
    form,
    modificato,
    aggiorna,
    // Da passare a un campo di testo, o a Scelta e Tendina
    testo: (campo) => ({
      value: form[campo],
      onChange: (e) => aggiorna({ [campo]: e.target.value }),
      error: !!errori[campo],
      helperText: errori[campo],
    }),
    scelta: (campo) => ({ value: form[campo], onScegli: (valore) => aggiorna({ [campo]: valore }) }),
    // Mostra gli errori (campo → messaggio) e risponde se non ce ne sono
    valido: (trovati) => {
      const veri = Object.fromEntries(Object.entries(trovati).filter(([, messaggio]) => messaggio));
      setStato((prev) => ({ ...prev, errori: veri }));
      return Object.keys(veri).length === 0;
    },
  };
}
