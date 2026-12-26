import { useEffect, useRef, useState } from 'react';
import { leggiFoto, preparaFoto } from '../utils/foto';

// La foto della spesa aperta nel modulo: null = non c'è, undefined = c'è ma non è ancora letta
export function useFoto(spesa, aperto) {
  const [foto, setFoto] = useState(null);
  const [preparando, setPreparando] = useState(false);
  const apertura = useRef(0); // per ignorare una foto arrivata a modulo già chiuso

  useEffect(() => {
    const questa = ++apertura.current;
    setPreparando(false);
    setFoto(spesa?.foto ? undefined : null);
    if (spesa?.foto)
      leggiFoto(spesa.id).then(
        (f) => questa === apertura.current && setFoto(f ?? null),
        () => {},
      );
  }, [spesa, aperto]);

  // Risponde false se il modulo nel frattempo è stato chiuso
  const scegli = async (file) => {
    const questa = apertura.current;
    setPreparando(true);
    try {
      const pronta = await preparaFoto(file);
      if (questa === apertura.current) setFoto(pronta);
    } finally {
      if (questa === apertura.current) setPreparando(false);
    }
    return questa === apertura.current;
  };

  return { foto, preparando, scegli, togli: () => setFoto(null) };
}
