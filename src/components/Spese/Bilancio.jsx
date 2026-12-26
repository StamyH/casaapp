import React, { useState } from 'react';
import { Box, Button, CardContent, Divider, Typography } from '@mui/material';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import { useApp } from '../../context/AppContext';
import { useAvvisi } from '../../context/AvvisiContext';
import { useSpese } from '../../context/SpeseContext';
import { calcolaDebiti, formattaData, formattaImporto, isSaldo, oggiLocale } from '../../utils/helpers';
import { totale } from '../../utils/statistiche';
import Apribile from '../Apribile';
import Finestra from '../Finestra';
import Riga from '../Riga';
import SchedaColorata from '../SchedaColorata';
import FiltroBilancio from './FiltroBilancio';

const STILE_SALDA = {
  bgcolor: 'rgba(0,0,0,0.2)',
  color: 'white',
  fontWeight: 700,
  borderRadius: 3,
  '&:hover': { bgcolor: 'rgba(0,0,0,0.3)' },
  '&.Mui-disabled': { bgcolor: 'rgba(0,0,0,0.1)', color: 'rgba(255,255,255,0.6)' },
};

function Debiti({ debiti, bloccati, onSalda }) {
  const { persona } = useApp();
  if (debiti.length === 0)
    return (
      <Riga>
        <CheckCircleOutlineRoundedIcon />
        <Typography variant="h6">Siete in pari! 🎉</Typography>
      </Riga>
    );
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      {debiti.map((d) => (
        <Riga key={d.debitoreId + d.creditoreId} larga sx={{ flexWrap: 'wrap' }}>
          <Typography sx={{ fontWeight: 700, fontSize: debiti.length > 1 ? '0.95rem' : '1.25rem' }}>
            {persona(d.debitoreId).nome} deve {formattaImporto(d.centesimi)} a {persona(d.creditoreId).nome}
          </Typography>
          <Button
            variant="contained"
            size="small"
            disabled={bloccati}
            onClick={() => onSalda(d)}
            sx={STILE_SALDA}
          >
            Salda
          </Button>
        </Riga>
      ))}
    </Box>
  );
}

function Sezione({ titolo, children }) {
  const [aperta, setAperta] = useState(false);
  return (
    <Apribile
      aperto={aperta}
      onCambia={() => setAperta(!aperta)}
      titolo={
        <Typography variant="caption" sx={{ fontWeight: 600 }}>
          {titolo}
        </Typography>
      }
    >
      {children}
    </Apribile>
  );
}

function QuotePagate({ spese }) {
  const { utenti } = useApp();
  return (
    <Sezione titolo={`💰 Quote pagate (${utenti.length})`}>
      <Riga larga sx={{ flexWrap: 'wrap', mb: 1.5 }}>
        {utenti.map((u) => (
          <Box key={u.id}>
            <Typography variant="caption" sx={{ opacity: 0.8 }}>
              Pagato da {u.nome}
            </Typography>
            <Typography sx={{ fontWeight: 700 }}>
              {formattaImporto(totale(spese.filter((s) => !isSaldo(s) && s.pagatoreId === u.id)))}
            </Typography>
          </Box>
        ))}
      </Riga>
    </Sezione>
  );
}

function StoricoSaldi({ saldi }) {
  const { persona } = useApp();
  if (saldi.length === 0) return null;
  return (
    <Sezione titolo={`💳 Storico saldi (${saldi.length})`}>
      <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
        {saldi.map((s) => (
          <Riga key={s.id} larga>
            <Typography variant="caption" sx={{ opacity: 0.9 }}>
              {persona(s.pagatoreId).nome} →{' '}
              {persona(s.partecipantiId.find((id) => id !== s.pagatoreId)).nome}
            </Typography>
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="caption" sx={{ fontWeight: 700 }}>
                {formattaImporto(s.centesimi)}
              </Typography>
              <Typography variant="caption" sx={{ display: 'block', fontSize: '0.6rem' }}>
                {formattaData(s.data)}
              </Typography>
            </Box>
          </Riga>
        ))}
      </Box>
    </Sezione>
  );
}

function Bilancio() {
  const { spese, aggiungiSpesa, eliminaSpesa } = useSpese();
  const { persone, persona } = useApp();
  const avvisa = useAvvisi();
  const [daSaldare, setDaSaldare] = useState(null);
  const [categorie, setCategorie] = useState([]);

  const filtrato = categorie.length > 0;
  const vere = spese.filter((s) => !isSaldo(s));
  const contate = filtrato ? spese.filter((s) => categorie.includes(s.categoria) || isSaldo(s)) : spese;
  const debiti = calcolaDebiti(contate, persone);

  const salda = () => {
    const { debitoreId, creditoreId, centesimi } = daSaldare;
    const id = aggiungiSpesa({
      descrizione: 'Saldo debito',
      centesimi,
      categoria: 'saldo',
      pagatoreId: debitoreId,
      partecipantiId: [debitoreId, creditoreId],
      divisione: 'tutto_altro',
      percentuale: 100,
      data: oggiLocale(),
      ricorrente: false,
      tipo: 'saldo',
    });
    avvisa('Debito saldato', () => eliminaSpesa(id));
    setDaSaldare(null);
  };

  return (
    <SchedaColorata>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
          📊 Bilancio
        </Typography>
        <FiltroBilancio
          presenti={[...new Set(vere.map((s) => s.categoria))]}
          scelte={categorie}
          onCambia={setCategorie}
        />
        {filtrato && debiti.length > 0 && (
          <Typography variant="caption" sx={{ display: 'block', mb: 1 }}>
            Rimuovi il filtro categoria per poter saldare il debito totale
          </Typography>
        )}
        <Debiti debiti={debiti} bloccati={filtrato} onSalda={setDaSaldare} />
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.2)', my: 2 }} />
        <QuotePagate spese={contate} />
        <StoricoSaldi saldi={spese.filter(isSaldo).sort((a, b) => b.data.localeCompare(a.data))} />
      </CardContent>

      <Finestra
        aperta={!!daSaldare}
        titolo="💳 Conferma saldo"
        conferma="Conferma"
        onConferma={salda}
        onChiudi={() => setDaSaldare(null)}
      >
        {daSaldare && (
          <>
            <Typography>
              <strong>{persona(daSaldare.debitoreId).nome}</strong> pagherà{' '}
              <strong>{formattaImporto(daSaldare.centesimi)}</strong> a{' '}
              <strong>{persona(daSaldare.creditoreId).nome}</strong>.
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
              Verrà registrata una spesa di saldo e il bilancio tornerà a zero.
            </Typography>
          </>
        )}
      </Finestra>
    </SchedaColorata>
  );
}

export default Bilancio;
