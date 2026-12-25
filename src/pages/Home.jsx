import React, { useMemo } from 'react';
import { Box, Typography, Card, CardContent, Chip, Divider, Checkbox } from '@mui/material';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useSpese } from '../context/SpeseContext';
import { useAttivita } from '../context/AttivitaContext';
import {
  cadeIl,
  formattaImporto,
  calcolaDebiti,
  isSaldo,
  oggiLocale,
  formatoData,
  getAttivitaPerData,
} from '../utils/helpers';
import { useImpostazioni } from '../context/ImpostazioniContext';
import { sfumatura } from '../tema';
import AvatarPersona from '../components/AvatarPersona';
import { visuallyHidden } from '@mui/utils';
import { useLocalStorage } from '../hooks/useLocalStorage';

const GIORNI_BREVI = ['D', 'L', 'M', 'M', 'G', 'V', 'S'];

// La prossima data dopo oggi. Due mesi bastano per tutte le attività ricorrenti.
function prossimaData(task, oggiStr) {
  if (task.frequenza === 'specifica') return task.dataSpecifica > oggiStr ? task.dataSpecifica : null;
  const d = new Date(oggiStr + 'T00:00:00');
  for (let i = 0; i < 62; i++) {
    d.setDate(d.getDate() + 1);
    if (cadeIl(task, formatoData(d))) return formatoData(d);
  }
  return null;
}

function etichettaData(dataStr, oggiStr) {
  const data = new Date(dataStr + 'T00:00:00');
  const diff = Math.round((data - new Date(oggiStr + 'T00:00:00')) / 86400000);
  if (diff === 1) return 'domani';
  return data.toLocaleDateString(
    'it-IT',
    diff < 7 ? { weekday: 'short' } : { day: '2-digit', month: 'short' },
  );
}

function getSettimana(dataStr, primoGiorno = 1) {
  const d = new Date(dataStr + 'T00:00:00');
  const inizio = new Date(d);
  inizio.setDate(d.getDate() - ((d.getDay() - primoGiorno + 7) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const giornata = new Date(inizio);
    giornata.setDate(inizio.getDate() + i);
    return formatoData(giornata);
  });
}

function Home() {
  const { utenteAttivo, utenti, persone, persona } = useApp();
  const { impostazioni } = useImpostazioni();
  const { spese } = useSpese();
  const { attivita, toggleAttivita } = useAttivita();
  const oggi = new Date();
  const oggiStr = oggiLocale();
  const [lista] = useLocalStorage('casaapp_lista', () => []);
  const daPrendere = lista.filter((v) => !v.presa).length;
  const meseKey = `${oggi.getFullYear()}-${String(oggi.getMonth() + 1).padStart(2, '0')}`;

  const settimana = useMemo(
    () => getSettimana(oggiStr, impostazioni.primoGiornoSettimana),
    [oggiStr, impostazioni.primoGiornoSettimana],
  );
  const speseDelMese = useMemo(
    () => spese.filter((s) => s.data?.startsWith(meseKey) && !isSaldo(s)),
    [spese, meseKey],
  );
  const debiti = useMemo(() => calcolaDebiti(spese, persone), [spese, persone]);
  const totaleDelMese = useMemo(() => speseDelMese.reduce((acc, s) => acc + s.centesimi, 0), [speseDelMese]);

  const attivitaOggi = useMemo(() => attivita.filter((t) => cadeIl(t, oggiStr)), [attivita, oggiStr]);

  const prossimeAttivita = useMemo(
    () =>
      attivita
        .filter((t) => !t.completato && t.frequenza !== 'giornaliera' && !cadeIl(t, oggiStr))
        .map((task) => ({ task, data: prossimaData(task, oggiStr) }))
        .filter(({ data }) => data)
        .sort((a, b) => a.data.localeCompare(b.data))
        .slice(0, 3),
    [attivita, oggiStr],
  );

  const attivitaInRitardo = useMemo(
    () =>
      attivita.filter(
        (t) => t.frequenza === 'specifica' && t.dataSpecifica && t.dataSpecifica < oggiStr && !t.completato,
      ),
    [attivita, oggiStr],
  );

  const inPari = debiti.length === 0;
  const completateOggi = attivitaOggi.filter((t) => t.completato).length;
  const percCompletate =
    attivitaOggi.length > 0 ? Math.round((completateOggi / attivitaOggi.length) * 100) : 100;

  return (
    <Box sx={{ p: 2 }}>
      <Box
        sx={{
          mb: 3,
          animationName: 'itemEnter',
          animationDuration: 'var(--dur-md)',
          animationTimingFunction: 'var(--spring-gentle)',
          animationFillMode: 'both',
        }}
      >
        <Typography variant="h5" sx={{ fontWeight: 800 }}>
          👋 Ciao, {utenteAttivo?.nome}!
        </Typography>
        <Typography
          variant="h6"
          component="p"
          sx={{ fontWeight: 600, color: 'text.secondary', textTransform: 'capitalize' }}
        >
          {oggi.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })}
        </Typography>
      </Box>

      {/* Banner attività in ritardo */}
      {attivitaInRitardo.length > 0 && (
        <Card
          elevation={0}
          component={Link}
          to="/attivita"
          sx={{
            mb: 2,
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'error.light',
            bgcolor: 'error.light',
            animationName: 'itemEnter',
            animationDuration: 'var(--dur-md)',
            animationTimingFunction: 'var(--spring-gentle)',
            animationFillMode: 'both',
          }}
        >
          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 700, color: 'error.dark' }}>
                  ⚠️{' '}
                  {attivitaInRitardo.length === 1
                    ? '1 attività in ritardo'
                    : `${attivitaInRitardo.length} attività in ritardo`}
                </Typography>
                <Typography variant="caption" sx={{ color: 'error.dark' }}>
                  Vai ad Attività per completarle o eliminarle
                </Typography>
              </Box>
              <ChevronRightRoundedIcon sx={{ color: 'error.dark' }} />
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Bilancio — cliccabile → /spese */}
      <Card
        elevation={0}
        component={Link}
        to="/spese"
        sx={{
          mb: 2,
          borderRadius: 3,
          background: sfumatura(utenteAttivo?.coloreApp, utenteAttivo?.coloreSecondario),
          color: 'white',
          transition: 'transform 380ms var(--spring), opacity 250ms var(--ease-out)',
          animationName: 'welcomeCard',
          animationDuration: 'var(--dur-lg)',
          animationTimingFunction: 'var(--spring-gentle)',
          animationFillMode: 'both',
          animationDelay: '60ms',
          willChange: 'transform, opacity',
          '&:active': { transform: 'scale(0.97)', opacity: 0.9 },
        }}
      >
        <CardContent sx={{ p: 2.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Box>
              <Typography variant="caption">📊 Bilancio</Typography>
              {inPari && (
                <Typography variant="h6" component="p" sx={{ fontWeight: 700, mt: 0.5 }}>
                  Siete in pari! 🎉
                </Typography>
              )}
              {debiti.map((d) => (
                <Typography
                  key={d.debitoreId + d.creditoreId}
                  variant={debiti.length > 1 ? 'subtitle1' : 'h6'}
                  component="p"
                  sx={{ fontWeight: 700, mt: 0.5 }}
                >
                  {persona(d.debitoreId).nome} deve {formattaImporto(d.centesimi)} a{' '}
                  {persona(d.creditoreId).nome}
                </Typography>
              ))}
            </Box>
            <ChevronRightRoundedIcon sx={{ mt: 0.5 }} />
          </Box>
        </CardContent>
      </Card>

      {/* Statistiche rapide del mese */}
      <Card
        elevation={0}
        sx={{
          mb: 2,
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          animationName: 'itemEnter',
          animationDuration: 'var(--dur-md)',
          animationTimingFunction: 'var(--spring-gentle)',
          animationFillMode: 'both',
          animationDelay: '120ms',
          willChange: 'transform, opacity',
        }}
      >
        <CardContent sx={{ p: 2 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
            <Box
              component={Link}
              to="/spese"
              sx={{
                p: 1.5,
                borderRadius: 2,
                bgcolor: 'action.hover',
                transition: 'transform 300ms var(--spring), background-color 220ms var(--ease-out)',
                '&:hover': { bgcolor: 'action.selected' },
                '&:active': { transform: 'scale(0.96)' },
              }}
            >
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                💸 Speso questo mese
              </Typography>
              <Typography variant="h6" component="p" sx={{ fontWeight: 800, mt: 0.25 }}>
                {formattaImporto(totaleDelMese)}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {speseDelMese.length} {speseDelMese.length === 1 ? 'spesa' : 'spese'}
              </Typography>
            </Box>
            <Box
              component={Link}
              to="/attivita"
              sx={{
                p: 1.5,
                borderRadius: 2,
                bgcolor: 'action.hover',
                transition: 'transform 300ms var(--spring), background-color 220ms var(--ease-out)',
                '&:hover': { bgcolor: 'action.selected' },
                '&:active': { transform: 'scale(0.96)' },
              }}
            >
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                ✅ Attività oggi
              </Typography>
              <Typography
                variant="h6"
                component="p"
                sx={{
                  fontWeight: 800,
                  mt: 0.25,
                  color: percCompletate === 100 ? 'success.main' : 'text.primary',
                }}
              >
                {percCompletate}%
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {completateOggi}/{attivitaOggi.length} completate
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Card
        variant="outlined"
        component={Link}
        to="/lista"
        sx={{ mb: 2, borderRadius: 3, animation: 'itemEnter var(--dur-md) var(--spring-gentle) 150ms both' }}
      >
        <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1, '&&': { py: 1.5 } }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, flex: 1 }}>
            🛒 Lista della spesa
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {daPrendere > 0 ? `${daPrendere} da prendere` : 'vuota'}
          </Typography>
          <ChevronRightRoundedIcon fontSize="small" />
        </CardContent>
      </Card>

      {/* Strip settimanale */}
      <Card
        elevation={0}
        sx={{
          mb: 2,
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          animationName: 'itemEnter',
          animationDuration: 'var(--dur-md)',
          animationTimingFunction: 'var(--spring-gentle)',
          animationFillMode: 'both',
          animationDelay: '180ms',
          willChange: 'transform, opacity',
        }}
      >
        <CardContent sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              📅 Questa settimana
            </Typography>
            <Typography
              variant="caption"
              color="primary"
              sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', minHeight: 44 }}
              component={Link}
              to="/calendario"
            >
              Vedi tutto →
            </Typography>
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>
            {settimana.map((data) => {
              const d = new Date(data + 'T00:00:00');
              const tasks = getAttivitaPerData(attivita, data);
              const isOggi = data === oggiStr;
              const utentiPresenti = [...new Set(tasks.map((t) => t.assegnatoId ?? '__tutti__'))].slice(0, 3);

              return (
                <Box
                  key={data}
                  component={Link}
                  to="/calendario"
                  state={{ data }}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    py: 1,
                    minWidth: 0,
                    borderRadius: 2,
                    bgcolor: isOggi ? 'primary.main' : 'transparent',
                    '&:hover': { bgcolor: isOggi ? 'primary.dark' : 'action.hover' },
                    '&:active': { transform: 'scale(0.9)' },
                    transition: 'background-color 220ms var(--ease-out), transform 300ms var(--spring)',
                  }}
                >
                  <Box component="span" sx={visuallyHidden}>
                    {d.toLocaleDateString('it-IT', { weekday: 'long' })}, {tasks.length} attività
                  </Box>
                  <Typography
                    aria-hidden
                    variant="caption"
                    sx={{
                      color: isOggi ? 'primary.contrastText' : 'text.secondary',
                      fontWeight: 600,
                      lineHeight: 1.2,
                      fontSize: '0.7rem',
                    }}
                  >
                    {GIORNI_BREVI[d.getDay()]}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: isOggi ? 800 : 500,
                      color: isOggi ? 'primary.contrastText' : 'text.primary',
                      lineHeight: 1.4,
                    }}
                  >
                    {d.getDate()}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: '2px', mt: '2px', minHeight: 6 }}>
                    {utentiPresenti.map((nome, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          width: 4,
                          height: 4,
                          borderRadius: '50%',
                          bgcolor:
                            nome === '__tutti__'
                              ? isOggi
                                ? 'rgba(255,255,255,0.7)'
                                : 'text.secondary'
                              : persona(nome).coloreAvatar,
                        }}
                      />
                    ))}
                  </Box>
                </Box>
              );
            })}
          </Box>
        </CardContent>
      </Card>

      {/* Attività di oggi — cliccabile → /attivita */}
      <Card
        elevation={0}
        sx={{
          mb: 2,
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          animationName: 'itemEnter',
          animationDuration: 'var(--dur-md)',
          animationTimingFunction: 'var(--spring-gentle)',
          animationFillMode: 'both',
          animationDelay: '240ms',
          willChange: 'transform, opacity',
        }}
      >
        <CardContent sx={{ p: 2.5 }}>
          <Box
            component={Link}
            to="/attivita"
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              minHeight: 44,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                ☀️ Oggi
              </Typography>
              <ChevronRightRoundedIcon fontSize="small" sx={{ color: 'text.secondary' }} />
            </Box>
            <Chip
              label={`${completateOggi}/${attivitaOggi.length}`}
              size="small"
              color={attivitaOggi.every((t) => t.completato) ? 'success' : 'default'}
            />
          </Box>

          {attivitaOggi.length === 0 ? (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Nessuna attività per oggi 🎉
            </Typography>
          ) : (
            attivitaOggi.map((task, i) => (
              <Box key={task.id}>
                {i > 0 && <Divider sx={{ my: 1 }} />}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Checkbox
                      checked={task.completato}
                      slotProps={{ input: { 'aria-label': task.titolo } }}
                      onChange={() => toggleAttivita(task.id, utenteAttivo?.id)}
                      size="small"
                      sx={{ p: 0.5, '&.Mui-checked': { color: 'success.main' } }}
                    />
                    <Typography
                      variant="body2"
                      sx={{
                        color: task.completato ? 'text.secondary' : 'text.primary',
                        textDecoration: task.completato ? 'line-through' : 'none',
                      }}
                    >
                      {task.titolo}
                    </Typography>
                  </Box>
                  <Chip
                    label={task.assegnatoId ? `👤 ${persona(task.assegnatoId).nome}` : '👥 Tutti'}
                    size="small"
                    sx={{ fontSize: '0.65rem' }}
                  />
                </Box>
              </Box>
            ))
          )}
        </CardContent>
      </Card>

      {/* In arrivo — cliccabile → /attivita */}
      {prossimeAttivita.length > 0 && (
        <Card
          elevation={0}
          sx={{
            mb: 2,
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
            animationName: 'itemEnter',
            animationDuration: 'var(--dur-md)',
            animationTimingFunction: 'var(--spring-gentle)',
            animationFillMode: 'both',
            animationDelay: '300ms',
            willChange: 'transform, opacity',
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            <Box
              component={Link}
              to="/attivita"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                minHeight: 44,
              }}
            >
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                📅 In arrivo
              </Typography>
              <ChevronRightRoundedIcon fontSize="small" sx={{ color: 'text.secondary' }} />
            </Box>
            {prossimeAttivita.map(({ task, data: nextData }, i) => {
              return (
                <Box key={task.id}>
                  {i > 0 && <Divider sx={{ my: 1 }} />}
                  <Box
                    sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0, flex: 1 }}>
                      {(task.assegnatoId ? [persona(task.assegnatoId)] : utenti).map((u) => (
                        <AvatarPersona key={u.nome} persona={u} size={20} parlante />
                      ))}
                      <Typography variant="body2" noWrap>
                        {task.titolo}
                      </Typography>
                    </Box>
                    <Chip
                      label={nextData ? etichettaData(nextData, oggiStr) : '—'}
                      size="small"
                      sx={{ fontSize: '0.65rem', flexShrink: 0 }}
                    />
                  </Box>
                </Box>
              );
            })}
          </CardContent>
        </Card>
      )}
    </Box>
  );
}

export default Home;
