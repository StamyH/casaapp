import React, { useEffect, useState, useMemo, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline, Snackbar, Button, Box, CircularProgress } from '@mui/material';
import { AppProvider, useApp } from './context/AppContext';
import { SpeseProvider } from './context/SpeseContext';
import { AttivitaProvider } from './context/AttivitaContext';
import { ImpostazioniProvider } from './context/ImpostazioniContext';
import { BackendProvider } from './context/BackendContext';
import Navbar from './components/Layout/Navbar';
import BottomNav from './components/Layout/BottomNav';
import ErrorBoundary from './components/ErrorBoundary';
import { creaTema } from './tema';
import { AvvisiProvider } from './context/AvvisiContext';
import { ListaProvider } from './context/ListaContext';
// Pagine principali — caricate subito
import Home from './pages/Home';
import Benvenuto from './pages/Benvenuto';
// Pagine secondarie — caricate solo quando necessario (lazy)
const Spese = lazy(() => import('./pages/Spese'));
const Attivita = lazy(() => import('./pages/Attivita'));
const Lista = lazy(() => import('./pages/Lista'));
const Statistiche = lazy(() => import('./pages/Statistiche'));
const Calendario = lazy(() => import('./pages/Calendario'));
const Impostazioni = lazy(() => import('./pages/Impostazioni'));
const ImpostazioniProfilo = lazy(() => import('./pages/ImpostazioniProfilo'));
const ImpostazioniTema = lazy(() => import('./pages/ImpostazioniTema'));
const ImpostazioniUtenti = lazy(() => import('./pages/ImpostazioniUtenti'));
const ImpostazioniCategorie = lazy(() => import('./pages/ImpostazioniCategorie'));
const ImpostazioniCasa = lazy(() => import('./pages/ImpostazioniCasa'));
const ImpostazioniBackend = lazy(() => import('./pages/ImpostazioniBackend'));

function AuthGuard() {
  const { utenteAttivo } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const [swReg, setSwReg] = useState(null);

  useEffect(() => {
    const handler = (e) => setSwReg(e.detail);
    window.addEventListener('swUpdateAvailable', handler);
    return () => window.removeEventListener('swUpdateAvailable', handler);
  }, []);

  const aggiornaSW = () => {
    if (!swReg?.waiting) return;
    // Ricarica la pagina quando il nuovo service worker prende il controllo
    const reloadOnce = () => window.location.reload();
    navigator.serviceWorker.addEventListener('controllerchange', reloadOnce, { once: true });
    swReg.waiting.postMessage({ type: 'SKIP_WAITING' });
  };

  const mediaQuery = useMemo(() => window.matchMedia('(prefers-color-scheme: dark)'), []);
  const [preferenzaSistema, setPreferenzaSistema] = useState(mediaQuery.matches ? 'dark' : 'light');

  useEffect(() => {
    const handler = (e) => setPreferenzaSistema(e.matches ? 'dark' : 'light');
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [mediaQuery]);

  const modalitaUtente = utenteAttivo?.modalita || 'auto';
  const modalitaEffettiva = modalitaUtente === 'auto' ? preferenzaSistema : modalitaUtente;

  const theme = useMemo(
    () => creaTema(modalitaEffettiva, utenteAttivo?.coloreApp),
    [modalitaEffettiva, utenteAttivo?.coloreApp],
  );

  useEffect(() => {
    if (!utenteAttivo && location.pathname !== '/benvenuto') {
      navigate('/benvenuto');
    }
  }, [utenteAttivo, navigate, location]);

  const mostraNav = location.pathname !== '/benvenuto';

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AvvisiProvider>
        {mostraNav && <Navbar />}
        <Box
          key={location.key}
          component="main"
          sx={{
            paddingBottom: mostraNav ? 'calc(70px + env(safe-area-inset-bottom))' : '0',
            animationName: 'pageEnter',
            animationDuration: 'var(--dur-md)',
            animationTimingFunction: 'var(--spring-gentle)',
            animationFillMode: 'both',
          }}
        >
          <Suspense
            fallback={
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', pt: 10 }}>
                <CircularProgress aria-label="Caricamento" />
              </Box>
            }
          >
            <Routes>
              <Route path="/benvenuto" element={<Benvenuto />} />
              <Route path="/" element={<Home />} />
              <Route path="/spese" element={<Spese />} />
              <Route path="/attivita" element={<Attivita />} />
              <Route path="/lista" element={<Lista />} />
              <Route path="/statistiche" element={<Statistiche />} />
              <Route path="/calendario" element={<Calendario />} />
              <Route path="/impostazioni" element={<Impostazioni />} />
              <Route path="/impostazioni/profilo" element={<ImpostazioniProfilo />} />
              <Route path="/impostazioni/tema" element={<ImpostazioniTema />} />
              <Route path="/impostazioni/utenti" element={<ImpostazioniUtenti />} />
              <Route path="/impostazioni/categorie" element={<ImpostazioniCategorie />} />
              <Route path="/impostazioni/casa" element={<ImpostazioniCasa />} />
              <Route path="/impostazioni/backend" element={<ImpostazioniBackend />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </Box>
        {mostraNav && <BottomNav />}
      </AvvisiProvider>

      <Snackbar
        open={!!swReg}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        message="🆕 Nuova versione disponibile"
        action={
          <Button color="inherit" size="small" sx={{ fontWeight: 700 }} onClick={aggiornaSW}>
            Aggiorna
          </Button>
        }
        sx={{ top: 'calc(env(safe-area-inset-top) + 8px)' }}
      />
    </ThemeProvider>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <BackendProvider>
        <AppProvider>
          <SpeseProvider>
            <AttivitaProvider>
              <ImpostazioniProvider>
                <ListaProvider>
                  <BrowserRouter basename={import.meta.env.BASE_URL}>
                    <AuthGuard />
                  </BrowserRouter>
                </ListaProvider>
              </ImpostazioniProvider>
            </AttivitaProvider>
          </SpeseProvider>
        </AppProvider>
      </BackendProvider>
    </ErrorBoundary>
  );
}

export default App;
