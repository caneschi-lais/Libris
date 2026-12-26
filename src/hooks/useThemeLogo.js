import { useState, useEffect } from 'react';
import logoDark from '../assets/logo3.webp';
import logoLight from '../assets/logo-light.webp';
import logoNotebook from '../assets/logo-notebook.webp';

export function getLogoForTheme(theme) {
  if (theme === 'caderno') return logoNotebook;
  if (theme === 'librisLight' || theme === 'light') return logoLight;
  return logoDark;
}

/**
 * Hook que retorna a logo adequada ao tema atual e reage automaticamente
 * sempre que o atributo `data-theme` do documento mudar.
 */
export function useThemeLogo(explicitTheme) {
  const [currentTheme, setCurrentTheme] = useState(() => {
    if (explicitTheme) return explicitTheme;
    return (
      document.documentElement.getAttribute('data-theme') ||
      localStorage.getItem('libris-theme') ||
      'librisDark'
    );
  });

  useEffect(() => {
    if (explicitTheme) {
      setCurrentTheme(explicitTheme);
      return;
    }

    const syncTheme = () => {
      const active =
        document.documentElement.getAttribute('data-theme') ||
        localStorage.getItem('libris-theme') ||
        'librisDark';
      setCurrentTheme(active);
    };

    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    return () => observer.disconnect();
  }, [explicitTheme]);

  return getLogoForTheme(currentTheme);
}
