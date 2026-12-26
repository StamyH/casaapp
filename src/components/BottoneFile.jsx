import React, { useRef } from 'react';
import { Button } from '@mui/material';

// Un pulsante che fa scegliere un file
function BottoneFile({ Tasto = Button, accept, onFile, ...props }) {
  const input = useRef(null);
  const scelto = (e) => {
    const file = e.target.files[0];
    e.target.value = ''; // così si può scegliere di nuovo lo stesso
    if (file) onFile(file);
  };
  return (
    <>
      <Tasto onClick={() => input.current.click()} {...props} />
      <input ref={input} type="file" accept={accept} hidden onChange={scelto} />
    </>
  );
}

export default BottoneFile;
