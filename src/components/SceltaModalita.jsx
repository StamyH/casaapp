import React from 'react';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import SettingsBrightnessRoundedIcon from '@mui/icons-material/SettingsBrightnessRounded';
import { useApp } from '../context/AppContext';
import Scelta from './Scelta';

const voce = (value, Icona, nome) => ({
  value,
  label: (
    <>
      <Icona fontSize="small" /> {nome}
    </>
  ),
});
const MODALITA = [
  voce('light', LightModeRoundedIcon, 'Chiara'),
  voce('auto', SettingsBrightnessRoundedIcon, 'Auto'),
  voce('dark', DarkModeRoundedIcon, 'Scura'),
];

function SceltaModalita(props) {
  const { utenteAttivo, modificaUtente } = useApp();
  return (
    <Scelta
      titolo="Modalità"
      value={utenteAttivo.modalita}
      opzioni={MODALITA}
      onScegli={(modalita) => modificaUtente(utenteAttivo.id, { modalita })}
      {...props}
    />
  );
}

export default SceltaModalita;
