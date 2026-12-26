import React, { useState } from 'react';
import { Box, Button, ButtonBase, Dialog, DialogActions, DialogContent } from '@mui/material';
import PhotoCameraRoundedIcon from '@mui/icons-material/PhotoCameraRounded';
import BottoneFile from '../BottoneFile';
import Riga from '../Riga';

function FotoScontrino({ foto, onFile, onTogli }) {
  const [grande, setGrande] = useState(false);
  if (!foto)
    return (
      <BottoneFile accept="image/*" onFile={onFile} startIcon={<PhotoCameraRoundedIcon />} sx={{ mb: 2 }}>
        Foto dello scontrino
      </BottoneFile>
    );

  const immagine = (sx) => <Box component="img" src={foto} alt="Scontrino" sx={sx} />;
  return (
    <Riga sx={{ mb: 2 }}>
      <ButtonBase onClick={() => setGrande(true)} sx={{ borderRadius: '12px', overflow: 'hidden' }}>
        {immagine({ width: 72, height: 72, objectFit: 'cover' })}
      </ButtonBase>
      <Button color="error" onClick={onTogli}>
        Togli foto
      </Button>
      <Dialog
        open={grande}
        onClose={() => setGrande(false)}
        maxWidth="md"
        slotProps={{ paper: { 'aria-label': 'Foto dello scontrino' } }}
      >
        <DialogContent sx={{ p: 1 }}>{immagine({ width: '100%', display: 'block' })}</DialogContent>
        <DialogActions>
          <Button onClick={() => setGrande(false)}>Chiudi</Button>
        </DialogActions>
      </Dialog>
    </Riga>
  );
}

export default FotoScontrino;
