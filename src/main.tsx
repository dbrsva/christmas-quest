import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import App from './ui/App';
import './ui/styles.css';

function Site() {
  useEffect(() => {
    for (const file of ['motion.js', 'moments/moments.js']) {
      const src = `${import.meta.env.BASE_URL}taste/${file}`;
      if (document.querySelector(`script[src="${src}"]`)) continue;
      const script = document.createElement('script');
      script.type = 'module';
      script.src = src;
      document.head.append(script);
    }
  }, []);
  return <App />;
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><Site /></React.StrictMode>);
