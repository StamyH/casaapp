import React from 'react';
import { Box, Divider, FormControlLabel, Switch, TextField, Typography } from '@mui/material';
import { useApp } from '../../context/AppContext';
import { useAvvisi } from '../../context/AvvisiContext';
import { useSpese } from '../../context/SpeseContext';
import { useCategorie } from '../../hooks/useCategorie';
import { useFoto } from '../../hooks/useFoto';
import { useModulo } from '../../hooks/useModulo';
import { salvaFoto } from '../../utils/foto';
import { oggiLocale } from '../../utils/helpers';
import Pannello from '../Pannello';
import Riga from '../Riga';
import Tendina from '../Tendina';
import { ComeDividere, DividiCon } from './Divisione';
import FotoScontrino from './FotoScontrino';

const versoForm = (spesa) => ({
  descrizione: spesa.descrizione,
  importo: String(spesa.centesimi / 100),
  data: spesa.data ?? '',
  categoria: spesa.categoria,
  divisione: !spesa.divisione || spesa.divisione === 'equa' ? 'metà' : spesa.divisione,
  percentuale: spesa.percentuale ?? 50,
  pagatoreId: spesa.pagatoreId,
  altriId: spesa.partecipantiId.filter((id) => id !== spesa.pagatoreId),
  ricorrente: !!spesa.ricorrente,
});

const daForm = ({ importo, altriId, ...form }) => ({
  ...form,
  descrizione: form.descrizione.trim(),
  centesimi: Math.round(parseFloat(importo) * 100),
  divisione: ['tutto_mio', form.divisione][altriId.length] ?? 'equa',
  partecipantiId: [form.pagatoreId, ...altriId],
});

const errori = (spesa) => ({
  descrizione: !spesa.descrizione && 'Inserisci una descrizione',
  importo: !(spesa.centesimi > 0) && 'Inserisci un importo valido maggiore di 0',
  data: !spesa.data && 'Inserisci la data',
});

function Ricorrente({ value, onScegli }) {
  return (
    <FormControlLabel
      control={<Switch checked={value} onChange={(e) => onScegli(e.target.checked)} />}
      label={
        <>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            Spesa ricorrente
          </Typography>
          <Typography variant="caption" color="textSecondary">
            Viene riproposta automaticamente ogni mese
          </Typography>
        </>
      }
      sx={{ mb: 3, alignItems: 'flex-start', ml: 0 }}
    />
  );
}

function AggiuntaSpesa({ aperto, onChiudi, spesaInModifica }) {
  const { utenteAttivo, utenti, persone, persona } = useApp();
  const { aggiungiSpesa, modificaSpesa, eliminaSpesa } = useSpese();
  const { opzioni: categorie } = useCategorie();
  const avvisa = useAvvisi();
  const { foto, preparando, scegli, togli } = useFoto(spesaInModifica, aperto);

  const altriDa = (id) => utenti.filter((u) => u.id !== id).map((u) => u.id);
  const nuova = () => ({
    descrizione: '',
    importo: '',
    data: oggiLocale(),
    categoria: categorie[0].value,
    divisione: 'metà',
    percentuale: 50,
    pagatoreId: utenteAttivo?.id ?? '',
    altriId: altriDa(utenteAttivo?.id),
    ricorrente: false,
  });
  const modulo = useModulo(() => (spesaInModifica ? versoForm(spesaInModifica) : nuova()), aperto);
  const { form, testo, scelta, aggiorna } = modulo;
  const spesa = daForm(form);

  // Chi è stato eliminato resta solo nelle spese in cui c'era già
  const presenti = persone
    .filter((p) => !p.eliminato || spesaInModifica?.partecipantiId.includes(p.id))
    .map((p) => ({ id: p.id, nome: persona(p.id).nome }));

  const scegliFoto = (file) =>
    scegli(file).then(
      (ancoraAperto) => ancoraAperto && aggiorna({}),
      () => avvisa('Questa immagine non si apre'),
    );

  const salva = () => {
    if (!modulo.valido(errori(spesa))) return;
    const dati = { ...spesa, foto: foto !== null };
    const id = spesaInModifica?.id ?? aggiungiSpesa(dati);
    if (spesaInModifica) modificaSpesa(id, dati);
    if (foto) salvaFoto({ [id]: foto }).catch(() => avvisa('La foto non è stata salvata: memoria piena'));
    avvisa(spesaInModifica ? 'Spesa aggiornata' : 'Spesa aggiunta');
    onChiudi();
  };

  const elimina = () => {
    avvisa('Spesa eliminata', eliminaSpesa(spesaInModifica.id));
    onChiudi();
  };

  return (
    <Pannello
      aperto={aperto}
      nome="spesa"
      icona="💸"
      modificato={modulo.modificato}
      bloccato={preparando}
      onSalva={salva}
      onElimina={spesaInModifica && elimina}
      onChiudi={onChiudi}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 2 }}>
        <TextField
          label="Descrizione"
          fullWidth
          {...testo('descrizione')}
          placeholder="es. Spesa supermercato"
          slotProps={{ htmlInput: { maxLength: 100 } }}
        />
        <Riga sx={{ gap: 1.5, alignItems: 'flex-start' }}>
          <TextField
            label="Importo (€)"
            fullWidth
            type="number"
            {...testo('importo')}
            placeholder="0.00"
            slotProps={{ htmlInput: { min: 0.01, step: 0.01 } }}
          />
          <TextField
            label="Data"
            type="date"
            {...testo('data')}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={{ minWidth: 150 }}
          />
        </Riga>
        <Riga sx={{ gap: 1.5 }}>
          <Tendina label="Categoria" opzioni={categorie} {...scelta('categoria')} />
          <Tendina
            label="Chi ha pagato"
            opzioni={presenti.map((p) => ({ value: p.id, label: p.nome }))}
            value={form.pagatoreId}
            onScegli={(pagatoreId) => aggiorna({ pagatoreId, altriId: altriDa(pagatoreId) })}
          />
        </Riga>
      </Box>

      <DividiCon
        altri={presenti.filter((p) => p.id !== form.pagatoreId)}
        scelti={form.altriId}
        onCambia={(altriId) => aggiorna({ altriId })}
      />
      <Divider sx={{ mb: 2 }} />
      <ComeDividere spesa={spesa} scelta={scelta} />
      <Divider sx={{ mb: 2 }} />

      <FotoScontrino
        foto={foto}
        onFile={scegliFoto}
        onTogli={() => {
          togli();
          aggiorna({});
        }}
      />
      <Ricorrente {...scelta('ricorrente')} />
    </Pannello>
  );
}

export default AggiuntaSpesa;
