// Fa funzionare l'app senza rete. Quando una versione nuova è pronta chiama onAggiornamento
export function registraServiceWorker(onAggiornamento) {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;

  window.addEventListener('load', async () => {
    try {
      const registrazione = await navigator.serviceWorker.register(
        `${import.meta.env.BASE_URL}service-worker.js`,
      );
      // Senza un service worker già attivo è la prima installazione, non un aggiornamento
      const controlla = () =>
        registrazione.waiting && navigator.serviceWorker.controller && onAggiornamento(registrazione);
      const segui = () => registrazione.installing?.addEventListener('statechange', controlla);

      controlla();
      segui();
      registrazione.addEventListener('updatefound', segui);
      await registrazione.update();
    } catch (errore) {
      console.error('Service worker non registrato:', errore);
    }
  });
}
