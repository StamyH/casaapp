import React from 'react';
import { Box, Divider, TextField, Typography } from '@mui/material';
import { useApp } from '../../context/AppContext';
import { useAttivita } from '../../context/AttivitaContext';
import { useAvvisi } from '../../context/AvvisiContext';
import { useModulo } from '../../hooks/useModulo';
import { GIORNI, oggiLocale } from '../../utils/helpers';
import Pannello from '../Pannello';
import Scelta from '../Scelta';

export const FREQUENZE = [
  { value: 'giornaliera', label: '☀️ Giornaliera' },
  { value: 'settimanale', label: '📅 Settimanale' },
  { value: 'mensile', label: '🗓️ Mensile' },
  { value: 'specifica', label: '📌 Data specifica' },
];

export const PRIORITA = [
  { value: 'alta', label: '🔴 Alta' },
  { value: 'media', label: '🟠 Media' },
  { value: 'bassa', label: '⚪ Bassa' },
];

const GIORNI_DA_LUNEDI = [1, 2, 3, 4, 5, 6, 0].map((value) => ({ value, label: GIORNI[value] }));
const TUTTI = 'tutti';
const A_TURNO = 'turno';

const daForm = (form) => ({
  titolo: form.titolo.trim(),
  frequenza: form.frequenza,
  priorita: form.priorita,
  giornoSettimana: form.frequenza === 'settimanale' ? form.giornoSettimana : null,
  giornoMese: form.frequenza === 'mensile' ? Math.min(31, Math.max(1, parseInt(form.giornoMese) || 1)) : null,
  dataSpecifica: form.frequenza === 'specifica' ? form.dataSpecifica : null,
  dataFine: (form.frequenza !== 'specifica' && form.dataFine) || null,
  assegnatoId: [TUTTI, A_TURNO].includes(form.assegnato) ? null : form.assegnato,
  aTurno: form.assegnato === A_TURNO,
});

const NUOVA = {
  titolo: '',
  frequenza: 'giornaliera',
  priorita: 'media',
  giornoSettimana: 1,
  giornoMese: 1,
  dataSpecifica: '',
  dataFine: '',
};

const versoForm = (task = {}) => ({
  ...Object.fromEntries(Object.entries(NUOVA).map(([campo, valore]) => [campo, task[campo] ?? valore])),
  assegnato: task.aTurno ? A_TURNO : (task.assegnatoId ?? TUTTI),
});

function errori({ titolo, frequenza, dataSpecifica }) {
  const passata = dataSpecifica < oggiLocale() && 'La data non può essere nel passato';
  return {
    titolo: !titolo.trim() && "Inserisci un titolo per l'attività",
    dataSpecifica: frequenza === 'specifica' && (dataSpecifica ? passata : 'Seleziona una data'),
  };
}

function Titoletto({ children }) {
  return (
    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
      {children}
    </Typography>
  );
}

function Quando({ modulo }) {
  const { frequenza } = modulo.form;
  const giorno = (campo, nome, limiti) => (
    <TextField
      fullWidth
      size="small"
      {...modulo.testo(campo)}
      type={campo === 'giornoMese' ? 'number' : 'date'}
      slotProps={{ htmlInput: { ...limiti, 'aria-label': nome } }}
    />
  );
  const daOggi = { min: oggiLocale() };
  const parti = {
    settimanale: [
      'Quale giorno?',
      <Scelta
        key="giorno"
        titolo="Giorno della settimana"
        opzioni={GIORNI_DA_LUNEDI}
        sxTasto={{ fontSize: '0.65rem', py: 0.8, minWidth: 0 }}
        {...modulo.scelta('giornoSettimana')}
      />,
    ],
    mensile: ['Quale giorno del mese?', giorno('giornoMese', 'Giorno del mese', { min: 1, max: 31 })],
    specifica: ['Seleziona la data', giorno('dataSpecifica', 'Data', daOggi)],
    fine: [
      "Data di fine (opzionale) — l'attività smette di comparire dopo questa data",
      giorno('dataFine', 'Data di fine', daOggi),
    ],
  };

  return [frequenza, frequenza !== 'specifica' && 'fine']
    .filter((parte) => parti[parte])
    .map((parte) => (
      <Box key={parte} sx={{ mb: 2 }}>
        <Typography variant="caption" color="textSecondary" sx={{ mb: 1, display: 'block' }}>
          {parti[parte][0]}
        </Typography>
        {parti[parte][1]}
      </Box>
    ));
}

function AggiuntaTask({ aperto, onChiudi, attivitaInModifica }) {
  const { aggiungiAttivita, modificaAttivita, eliminaAttivita } = useAttivita();
  const { utenti } = useApp();
  const avvisa = useAvvisi();
  const modulo = useModulo(() => versoForm(attivitaInModifica ?? undefined), aperto);
  const { form, testo, scelta } = modulo;

  const assegnazioni = [
    ...utenti.map((u) => ({ value: u.id, label: `👤 ${u.nome}` })),
    { value: TUTTI, label: '👥 Tutti' },
    ...(utenti.length > 1 ? [{ value: A_TURNO, label: '🔄 A turno' }] : []),
  ];

  const salva = () => {
    if (!modulo.valido(errori(form))) return;
    if (attivitaInModifica) modificaAttivita(attivitaInModifica.id, daForm(form));
    else aggiungiAttivita(daForm(form));
    avvisa(attivitaInModifica ? 'Attività aggiornata' : 'Attività aggiunta');
    onChiudi();
  };

  const elimina = () => {
    avvisa('Attività eliminata', eliminaAttivita(attivitaInModifica.id));
    onChiudi();
  };

  return (
    <Pannello
      aperto={aperto}
      nome="attività"
      icona="✅"
      modificato={modulo.modificato}
      onSalva={salva}
      onElimina={attivitaInModifica && elimina}
      onChiudi={onChiudi}
    >
      <TextField
        label="Titolo attività"
        fullWidth
        {...testo('titolo')}
        sx={{ mb: 2 }}
        placeholder="es. Portare la spazzatura"
        slotProps={{ htmlInput: { maxLength: 80 } }}
      />

      <Titoletto>Priorità</Titoletto>
      <Scelta
        titolo="Priorità"
        opzioni={PRIORITA}
        sx={{ mb: 3 }}
        sxTasto={{ fontSize: '0.75rem', py: 1 }}
        {...scelta('priorita')}
      />
      <Divider sx={{ mb: 2 }} />

      <Titoletto>Frequenza</Titoletto>
      <Scelta
        titolo="Frequenza"
        opzioni={FREQUENZE}
        sx={{ mb: 2 }}
        sxTasto={{ fontSize: '0.7rem', py: 1 }}
        {...scelta('frequenza')}
      />
      <Quando modulo={modulo} />
      <Divider sx={{ mb: 2 }} />

      <Titoletto>Assegna a</Titoletto>
      <Scelta
        titolo="Assegna a"
        opzioni={assegnazioni}
        sx={{ mb: 1, flexWrap: 'wrap' }}
        sxTasto={{ fontSize: '0.75rem', py: 1 }}
        {...scelta('assegnato')}
      />
      <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mb: 2 }}>
        {form.assegnato === A_TURNO && 'Ogni volta che è fatta passa alla persona dopo.'}
      </Typography>
    </Pannello>
  );
}

export default AggiuntaTask;
