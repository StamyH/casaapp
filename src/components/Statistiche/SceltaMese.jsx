import React, { useState } from 'react';
import { Box, ButtonBase, Dialog, DialogContent, DialogTitle, Typography } from '@mui/material';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import { formattaData, maiuscola } from '../../utils/helpers';
import { meseSpostato } from '../../utils/statistiche';
import Scorri from '../Scorri';

const MESI = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));

// Il mese da guardare, dagli ultimi due anni a quello di oggi
function SceltaMese({ mese, corrente, onScegli }) {
  const [anno, setAnno] = useState(null); // null = finestra chiusa
  const primo = meseSpostato(corrente, -24);

  return (
    <>
      <Scorri
        di="Mese"
        onScorri={(di) => onScegli(meseSpostato(mese, di))}
        primo={mese <= primo}
        ultimo={mese >= corrente}
        sx={{ bgcolor: 'action.hover', borderRadius: 3, px: 1 }}
      >
        <ButtonBase
          onClick={() => setAnno(+mese.slice(0, 4))}
          sx={{ gap: 0.75, minHeight: 44, borderRadius: 2, px: 1 }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 700, textTransform: 'capitalize' }}>
            {formattaData(`${mese}-01`, { month: 'long', year: 'numeric' })}
          </Typography>
          <CalendarMonthRoundedIcon
            titleAccess="scegli il mese"
            sx={{ fontSize: '1rem', color: 'text.secondary' }}
          />
        </ButtonBase>
      </Scorri>

      <Dialog open={!!anno} onClose={() => setAnno(null)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ pb: 1 }}>
          <Scorri
            di="Anno"
            onScorri={(di) => setAnno(anno + di)}
            primo={`${anno}` <= primo.slice(0, 4)}
            ultimo={`${anno}` >= corrente.slice(0, 4)}
          >
            <Typography sx={{ fontWeight: 700 }}>{anno}</Typography>
          </Scorri>
        </DialogTitle>
        <DialogContent sx={{ pb: 3 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1 }}>
            {MESI.map((numero) => {
              const questo = `${anno}-${numero}`;
              const scelto = questo === mese;
              return (
                <ButtonBase
                  key={numero}
                  aria-pressed={scelto}
                  disabled={questo > corrente || questo < primo}
                  onClick={() => {
                    onScegli(questo);
                    setAnno(null);
                  }}
                  sx={{
                    p: 1,
                    minHeight: 44,
                    borderRadius: 2,
                    typography: 'body2',
                    fontWeight: scelto ? 700 : 400,
                    color: scelto && 'primary.contrastText',
                    bgcolor: scelto ? 'primary.main' : 'action.hover',
                    '&:hover': { bgcolor: scelto ? 'primary.dark' : 'action.selected' },
                    '&.Mui-disabled': { opacity: 0.3, bgcolor: 'transparent' },
                  }}
                >
                  {maiuscola(formattaData(`2000-${numero}-01`, { month: 'short' }))}
                </ButtonBase>
              );
            })}
          </Box>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default SceltaMese;
