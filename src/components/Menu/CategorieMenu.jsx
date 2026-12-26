import React, { useState } from 'react';
import { ButtonBase, TextField } from '@mui/material';
import { ICONA_BASE, useCategorie } from '../../hooks/useCategorie';
import ChipRimovibile from '../ChipRimovibile';
import FinestraEliminaCategoria from '../FinestraEliminaCategoria';
import NuovaCategoria from '../NuovaCategoria';
import Riga from '../Riga';
import { Etichetta } from './Sezione';

const EMOJI = '🛒 ⚡ 🏠 📦 🍕 🚌 💡 💊 👗 🎮 🐾 🍺 🎁 ✈️ 🏋️ 📚 🔧 🌿 💰 🎵'.split(' ');

// L'ultima scritta: una emoji può essere fatta di più caratteri
const ultimaEmoji = (testo) => [...new Intl.Segmenter().segment(testo)].at(-1)?.segment ?? ICONA_BASE;

const riquadro = (scelta) => ({
  borderRadius: 1.5,
  border: '2px solid',
  borderColor: scelta ? 'primary.main' : 'transparent',
  bgcolor: scelta ? 'action.selected' : 'action.hover',
});

function CategorieMenu() {
  const { categorie, etichetta } = useCategorie();
  const [icona, setIcona] = useState(ICONA_BASE);
  const [daEliminare, setDaEliminare] = useState(null);

  return (
    <>
      <Riga sx={{ flexWrap: 'wrap', mb: 2 }}>
        {categorie.map(({ nome }) => (
          <ChipRimovibile
            key={nome}
            label={etichetta(nome)}
            onRimuovi={categorie.length > 1 ? () => setDaEliminare(nome) : undefined}
          />
        ))}
      </Riga>

      <Etichetta>Icona</Etichetta>
      <Riga sx={{ flexWrap: 'wrap', gap: 0.75, mb: 1 }}>
        {EMOJI.map((e) => (
          <ButtonBase
            key={e}
            aria-label={`Icona ${e}`}
            aria-pressed={icona === e}
            onClick={() => setIcona(e)}
            sx={{ width: 44, height: 44, fontSize: '1.1rem', ...riquadro(icona === e) }}
          >
            {e}
          </ButtonBase>
        ))}
      </Riga>
      <Riga sx={{ mb: 1.5 }}>
        <TextField
          size="small"
          label="O digita un'emoji"
          placeholder="😀"
          value={EMOJI.includes(icona) ? '' : icona}
          onChange={(e) => setIcona(ultimaEmoji(e.target.value))}
          slotProps={{ htmlInput: { style: { fontSize: '1.3rem', textAlign: 'center' } } }}
          sx={{ width: 140 }}
        />
        <Riga sx={{ width: 40, height: 40, fontSize: '1.4rem', justifyContent: 'center', ...riquadro(true) }}>
          {icona}
        </Riga>
      </Riga>

      <NuovaCategoria icona={icona} onAggiunta={() => setIcona(ICONA_BASE)} />
      <FinestraEliminaCategoria nome={daEliminare} onChiudi={() => setDaEliminare(null)} />
    </>
  );
}

export default CategorieMenu;
