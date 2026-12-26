import React from 'react';
import { Divider, Typography } from '@mui/material';
import { useApp } from '../../context/AppContext';
import { useCategorie } from '../../hooks/useCategorie';
import { calcolaDebiti, formattaImporto } from '../../utils/helpers';
import { pagatoEQuota, perCategoria, totale } from '../../utils/statistiche';
import AvatarPersona from '../AvatarPersona';
import Riga from '../Riga';
import { Barra, Riquadro, RigaPersona, Tendenza } from './Pezzi';

function Quote({ spese }) {
  const { persone, persona } = useApp();
  const debiti = calcolaDebiti(spese, persone);
  if (spese.length === 0)
    return (
      <Typography variant="body2" color="textSecondary">
        Nessuna spesa questo mese.
      </Typography>
    );
  if (debiti.length === 0)
    return (
      <Typography variant="body2" sx={{ fontWeight: 600, color: 'success.main' }}>
        Quote del mese in pari 🎉
      </Typography>
    );
  return (
    <div>
      {debiti.map((d) => (
        <Riga key={d.debitoreId + d.creditoreId} sx={{ mb: 1 }}>
          <AvatarPersona persona={persona(d.debitoreId)} size={28} />
          <Typography variant="body2">
            Quota di <strong>{persona(d.debitoreId).nome}</strong> per{' '}
            <strong>{persona(d.creditoreId).nome}</strong>: <strong>{formattaImporto(d.centesimi)}</strong>
          </Typography>
        </Riga>
      ))}
      <Typography variant="caption" color="textSecondary">
        Senza contare i saldi già fatti.
      </Typography>
    </div>
  );
}

function Categoria({ nome, speso, totaleMese, massimo }) {
  const { categorie, etichetta } = useCategorie();
  const budget = categorie.find((c) => c.nome === nome)?.budget;
  const oltre = speso > budget; // senza budget è sempre falso
  return (
    <div>
      <Riga larga>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {etichetta(nome)}
        </Typography>
        <Riga>
          <Typography variant="caption" color="textSecondary">
            {Math.round((speso / totaleMese) * 100)}%
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 700 }}>
            {formattaImporto(speso)}
          </Typography>
        </Riga>
      </Riga>
      <Barra
        valore={oltre ? budget : speso}
        massimo={budget ?? massimo}
        colore={oltre ? 'error.main' : 'primary.main'}
      />
      {budget && (
        <Typography variant="caption" color={oltre ? 'error' : 'textSecondary'}>
          {oltre
            ? `⚠️ ${formattaImporto(speso - budget)} oltre il budget di ${formattaImporto(budget)}`
            : `Restano ${formattaImporto(budget - speso)} su ${formattaImporto(budget)}`}
        </Typography>
      )}
    </div>
  );
}

// Totale, categorie e pagamenti del mese
function Soldi({ spese, speseDiPrima, prima }) {
  const { utenti } = useApp();
  const totaleMese = totale(spese);
  const totalePrima = totale(speseDiPrima);
  const differenza = totalePrima > 0 ? Math.round(((totaleMese - totalePrima) / totalePrima) * 100) : 0;
  const categorie = perCategoria(spese);
  const pagamenti = utenti.map((persona) => ({ persona, ...pagatoEQuota(spese, persona.id) }));
  const massimo = Math.max(...pagamenti.map((p) => p.pagato), 1);

  return (
    <>
      <Riquadro
        titolo="💰 Spese del mese"
        accanto={
          <Tendenza
            differenza={differenza}
            unita="%"
            prima={prima}
            colore={differenza > 0 ? 'error' : 'success'}
          />
        }
      >
        <Riga larga>
          <Typography variant="body2" color="textSecondary">
            Totale spese
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 700 }}>
            {formattaImporto(totaleMese)}
          </Typography>
        </Riga>
        <Divider />
        <Quote spese={spese} />
      </Riquadro>

      {spese.length > 0 && (
        <>
          <Riquadro titolo="🗂️ Per categoria">
            {categorie.map(([nome, speso]) => (
              <Categoria
                key={nome}
                nome={nome}
                speso={speso}
                totaleMese={totaleMese}
                massimo={categorie[0][1]}
              />
            ))}
          </Riquadro>
          <Riquadro titolo="💳 Pagamenti">
            {pagamenti.map(({ persona, pagato, quota }) => (
              <RigaPersona
                key={persona.id}
                persona={persona}
                sotto={`quota ${formattaImporto(quota)}`}
                accanto={
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {formattaImporto(pagato)}
                  </Typography>
                }
                valore={pagato}
                massimo={massimo}
              />
            ))}
          </Riquadro>
        </>
      )}
    </>
  );
}

export default Soldi;
