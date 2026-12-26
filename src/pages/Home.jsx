import React from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import { Link } from 'react-router-dom';
import AttivitaOggi from '../components/Home/AttivitaOggi';
import InArrivo from '../components/Home/InArrivo';
import Settimana from '../components/Home/Settimana';
import Riga from '../components/Riga';
import SchedaColorata from '../components/SchedaColorata';
import { useApp } from '../context/AppContext';
import { useAttivita } from '../context/AttivitaContext';
import { useLista } from '../context/ListaContext';
import { useSpese } from '../context/SpeseContext';
import { entrata } from '../tema';
import {
  cadeIl,
  calcolaDebiti,
  formattaData,
  formattaImporto,
  inRitardo,
  oggiLocale,
} from '../utils/helpers';
import { speseDelMese, totale } from '../utils/statistiche';

function Ritardi({ quante }) {
  if (quante === 0) return null;
  return (
    <Card
      component={Link}
      to="/attivita"
      sx={{ mb: 2, borderColor: 'error.light', bgcolor: 'error.light', color: 'error.dark', ...entrata() }}
    >
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Riga larga>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              ⚠️ {quante} attività in ritardo
            </Typography>
            <Typography variant="caption">Vai ad Attività per completarle o eliminarle</Typography>
          </Box>
          <ChevronRightRoundedIcon />
        </Riga>
      </CardContent>
    </Card>
  );
}

function Bilancio() {
  const { spese } = useSpese();
  const { persone, persona } = useApp();
  const debiti = calcolaDebiti(spese, persone);
  const righe = debiti.map(
    (d) =>
      `${persona(d.debitoreId).nome} deve ${formattaImporto(d.centesimi)} a ${persona(d.creditoreId).nome}`,
  );

  return (
    <SchedaColorata
      component={Link}
      to="/spese"
      sx={{
        mb: 2,
        transition: 'transform 380ms var(--spring), opacity 250ms var(--ease-out)',
        animation: 'welcomeCard var(--dur-lg) var(--spring-gentle) 60ms both',
        '&:active': { transform: 'scale(0.97)', opacity: 0.9 },
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Riga larga sx={{ alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="caption">📊 Bilancio</Typography>
            {(debiti.length > 0 ? righe : ['Siete in pari! 🎉']).map((riga) => (
              <Typography
                key={riga}
                variant={debiti.length > 1 ? 'subtitle1' : 'h6'}
                component="p"
                sx={{ fontWeight: 700, mt: 0.5 }}
              >
                {riga}
              </Typography>
            ))}
          </Box>
          <ChevronRightRoundedIcon sx={{ mt: 0.5 }} />
        </Riga>
      </CardContent>
    </SchedaColorata>
  );
}

function Numero({ to, titolo, valore, sotto, colore }) {
  return (
    <Box
      component={Link}
      to={to}
      sx={{
        p: 1.5,
        borderRadius: 2,
        bgcolor: 'action.hover',
        transition: 'transform 300ms var(--spring), background-color 220ms var(--ease-out)',
        '&:hover': { bgcolor: 'action.selected' },
        '&:active': { transform: 'scale(0.96)' },
      }}
    >
      <Typography variant="caption" color="textSecondary" sx={{ display: 'block' }}>
        {titolo}
      </Typography>
      <Typography variant="h6" component="p" sx={{ fontWeight: 800, mt: 0.25, color: colore }}>
        {valore}
      </Typography>
      <Typography variant="caption" color="textSecondary">
        {sotto}
      </Typography>
    </Box>
  );
}

function Lista() {
  const [lista] = useLista();
  const daPrendere = lista.filter((v) => !v.presa).length;
  return (
    <Card component={Link} to="/lista" sx={{ mb: 2, ...entrata(150) }}>
      <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1, '&&': { py: 1.5 } }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, flex: 1 }}>
          🛒 Lista della spesa
        </Typography>
        <Typography variant="body2" color="textSecondary">
          {daPrendere > 0 ? `${daPrendere} da prendere` : 'vuota'}
        </Typography>
        <ChevronRightRoundedIcon fontSize="small" />
      </CardContent>
    </Card>
  );
}

function Home() {
  const { utenteAttivo } = useApp();
  const { spese } = useSpese();
  const { attivita } = useAttivita();
  const oggi = oggiLocale();

  const delMese = speseDelMese(spese, oggi.slice(0, 7));
  const diOggi = attivita.filter((t) => cadeIl(t, oggi));
  const fatte = diOggi.filter((t) => t.completato).length;
  const parte = diOggi.length > 0 ? Math.round((fatte / diOggi.length) * 100) : 100;

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ mb: 3, ...entrata() }}>
        <Typography variant="h5" sx={{ fontWeight: 800 }}>
          👋 Ciao, {utenteAttivo?.nome}!
        </Typography>
        <Typography
          variant="h6"
          component="p"
          color="textSecondary"
          sx={{ fontWeight: 600, textTransform: 'capitalize' }}
        >
          {formattaData(oggi, { weekday: 'long', day: 'numeric', month: 'long' })}
        </Typography>
      </Box>

      <Ritardi quante={attivita.filter((t) => inRitardo(t, oggi)).length} />
      <Bilancio />
      <Card sx={{ mb: 2, ...entrata(120) }}>
        <CardContent sx={{ p: 2, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
          <Numero
            to="/spese"
            titolo="💸 Speso questo mese"
            valore={formattaImporto(totale(delMese))}
            sotto={`${delMese.length} ${delMese.length === 1 ? 'spesa' : 'spese'}`}
          />
          <Numero
            to="/attivita"
            titolo="✅ Attività oggi"
            valore={`${parte}%`}
            sotto={`${fatte}/${diOggi.length} completate`}
            colore={parte === 100 ? 'success.main' : undefined}
          />
        </CardContent>
      </Card>
      <Lista />
      <Settimana oggi={oggi} />
      <AttivitaOggi attivita={diOggi} fatte={fatte} />
      <InArrivo oggi={oggi} />
    </Box>
  );
}

export default Home;
