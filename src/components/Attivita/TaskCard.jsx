import React, { useRef } from 'react';
import { Box, Card, CardContent, Checkbox, Chip, IconButton, Typography } from '@mui/material';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import { useApp } from '../../context/AppContext';
import { useAttivita } from '../../context/AttivitaContext';
import { COLORI_FREQUENZA, COLORI_PRIORITA, entrata, leggibile } from '../../tema';
import { formattaData, GIORNI, inRitardo, oggiLocale } from '../../utils/helpers';
import AvatarPersona from '../AvatarPersona';
import Riga from '../Riga';

function Dettagli({ task, scaduta }) {
  const { persona } = useApp();
  const quando = {
    settimanale: task.giornoSettimana != null && `ogni ${GIORNI[task.giornoSettimana]}`,
    mensile: task.giornoMese && `ogni ${task.giornoMese}° del mese`,
    specifica: task.dataSpecifica && formattaData(task.dataSpecifica),
  };
  const voci = [
    { label: task.aTurno && `🔄 tocca a ${persona(task.assegnatoId).nome}` },
    { label: quando[task.frequenza], sx: scaduta && { bgcolor: 'error.light', color: 'error.dark' } },
    { label: scaduta && '⚠️ In ritardo', color: 'error' },
    {
      label: task.dataFine && `fino al ${formattaData(task.dataFine, { day: '2-digit', month: 'short' })}`,
      sx: { color: 'text.secondary' },
    },
  ].filter((v) => v.label);
  if (voci.length === 0) return null;
  return (
    <Riga sx={{ mt: 0.5, flexWrap: 'wrap' }}>
      {voci.map(({ sx, ...voce }) => (
        <Chip key={voce.label} size="small" {...voce} sx={{ fontSize: '0.7rem', ...sx }} />
      ))}
    </Riga>
  );
}

function Spunta({ task }) {
  const { utenteAttivo } = useApp();
  const { toggleAttivita } = useAttivita();
  const casella = useRef(null);

  const cambia = () => {
    const icona = casella.current.querySelector('svg');
    icona.classList.remove('check-bounce');
    void icona.offsetWidth; // così l'animazione riparte
    icona.classList.add('check-bounce');
    toggleAttivita(task.id, utenteAttivo?.id);
  };

  return (
    <Checkbox
      ref={casella}
      checked={task.completato}
      slotProps={{ input: { 'aria-label': task.titolo } }}
      onChange={cambia}
      sx={{
        color: (t) => leggibile(COLORI_FREQUENZA[task.frequenza], t.palette.mode),
        '&.Mui-checked': { color: 'success.main' },
        p: 0.5,
        flexShrink: 0,
        '& .MuiSvgIcon-root': { transition: 'color 280ms var(--ease-out)' },
      }}
    />
  );
}

// Il bordo dice se è in ritardo, fatta o quanto è urgente
function bordo(task, scaduta) {
  if (task.completato) return { borderColor: 'success.light' };
  const colore = COLORI_PRIORITA[scaduta ? 'alta' : task.priorita];
  return {
    ...(scaduta && { borderColor: 'error.light' }),
    ...(colore && { borderLeft: `4px solid ${colore}` }),
  };
}

function TaskCard({ task, onModifica, animIndex = 0 }) {
  const { utenti, persona } = useApp();
  const scaduta = inRitardo(task, oggiLocale());
  const { completato } = task;

  return (
    <Card
      sx={{
        mb: 1.5,
        ...bordo(task, scaduta),
        '&:hover': { boxShadow: completato ? 0 : 2 },
        ...entrata(Math.min(animIndex, 7) * 40),
      }}
    >
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Riga sx={{ gap: 1.5 }}>
          <Spunta task={task} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Riga sx={{ gap: 0.75 }}>
              {task.assegnatoId ? (
                <AvatarPersona persona={persona(task.assegnatoId)} size={20} parlante />
              ) : (
                <Riga sx={{ gap: '2px', flexShrink: 0 }}>
                  {utenti.map((u) => (
                    <AvatarPersona key={u.id} persona={u} size={18} parlante />
                  ))}
                </Riga>
              )}
              <Typography
                noWrap
                sx={{
                  fontWeight: 600,
                  transition: 'color 300ms var(--ease-out)',
                  ...(completato && { textDecoration: 'line-through', color: 'text.secondary' }),
                }}
              >
                {task.titolo}
              </Typography>
              {task.priorita === 'alta' && !completato && (
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    bgcolor: COLORI_PRIORITA.alta,
                    flexShrink: 0,
                  }}
                />
              )}
            </Riga>
            {!completato && <Dettagli task={task} scaduta={scaduta} />}
            {task.completatoDaId && (
              <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 600 }}>
                ✓ {persona(task.completatoDaId).nome}
              </Typography>
            )}
          </Box>
          <IconButton
            size="small"
            aria-label={`Modifica ${task.titolo}`}
            onClick={() => onModifica(task)}
            sx={{ color: 'primary.main', flexShrink: 0 }}
          >
            <EditRoundedIcon fontSize="small" />
          </IconButton>
        </Riga>
      </CardContent>
    </Card>
  );
}

export default TaskCard;
