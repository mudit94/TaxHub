'use client';

import { useEffect, useSyncExternalStore } from 'react';

const translations = {
  en: {
    explore: 'Explore', dashboard: 'Dashboard', calculator: 'Calculator', savings: 'Tax savings', comparison: 'Compare', planning: 'Planning',
    glossary: 'Glossary', 'salary-comparator': 'Job offers', saved: 'Favorites', advisors: 'Find a CA', more: 'More', language: 'Interface language',
    headline: 'Navigate taxes with confidence.', description: 'Explore tax rules worldwide, estimate your take-home pay, discover savings and find local experts.',
    search: 'Search', placeholder: 'Search countries and tax topics…', popular: 'Popular countries', map: 'Explore the world', mapDescription: 'Choose a highlighted country to open its tax guide, or use the region shortcuts to browse every country.',
    languageScope: 'Choose the language for TaxHub.'
  },
  es: {
    explore: 'Explorar', dashboard: 'Panel', calculator: 'Calculadora', savings: 'Ahorro fiscal', comparison: 'Comparar', planning: 'Planificación',
    glossary: 'Glosario', 'salary-comparator': 'Ofertas de empleo', saved: 'Favoritos', advisors: 'Buscar asesor', more: 'Más', language: 'Idioma de interfaz',
    headline: 'Entiende tus impuestos con confianza.', description: 'Explora las reglas fiscales del mundo, calcula tu salario neto, descubre ahorros y encuentra expertos locales.',
    search: 'Buscar', placeholder: 'Buscar países y temas fiscales…', popular: 'Países populares', map: 'Explora el mundo', mapDescription: 'Selecciona un país destacado o una región para explorar sus guías fiscales.',
    languageScope: 'Traducción automática del contenido. Consulta las fuentes originales para confirmar las reglas fiscales.'
  },
  fr: {
    explore: 'Explorer', dashboard: 'Tableau de bord', calculator: 'Calculateur', savings: 'Économies fiscales', comparison: 'Comparer', planning: 'Planification',
    glossary: 'Glossaire', 'salary-comparator': 'Offres d’emploi', saved: 'Favoris', advisors: 'Trouver un expert', more: 'Plus', language: 'Langue de l’interface',
    headline: 'Comprenez vos impôts en confiance.', description: 'Explorez la fiscalité mondiale, estimez votre revenu net, découvrez les économies possibles et trouvez des experts locaux.',
    search: 'Rechercher', placeholder: 'Rechercher un pays ou un sujet…', popular: 'Pays populaires', map: 'Explorez le monde', mapDescription: 'Choisissez un pays sur la carte ou une région pour consulter ses guides fiscaux.',
    languageScope: 'Traduction automatique du contenu. Consultez les sources originales pour confirmer les règles fiscales.'
  },
  hi: {
    explore: 'देश खोजें', dashboard: 'डैशबोर्ड', calculator: 'कैलकुलेटर', savings: 'कर बचत', comparison: 'तुलना', planning: 'योजना',
    glossary: 'शब्दावली', 'salary-comparator': 'नौकरी के प्रस्ताव', saved: 'पसंदीदा', advisors: 'सीए खोजें', more: 'अधिक', language: 'इंटरफ़ेस भाषा',
    headline: 'आत्मविश्वास के साथ कर समझें।', description: 'दुनिया भर के कर नियम समझें, शुद्ध आय का अनुमान लगाएँ, कर बचत खोजें और स्थानीय विशेषज्ञों से जुड़ें।',
    search: 'खोजें', placeholder: 'देश और कर विषय खोजें…', popular: 'लोकप्रिय देश', map: 'दुनिया खोजें', mapDescription: 'कर गाइड खोलने के लिए मानचित्र पर देश या क्षेत्र चुनें।',
    languageScope: 'सामग्री का स्वचालित अनुवाद। कर नियमों की पुष्टि मूल स्रोतों से करें।'
  }
};

export type Locale = keyof typeof translations;
const locales = Object.keys(translations) as Locale[];
export const languageOptions: Record<Locale, string> = { en: 'English', es: 'Español', fr: 'Français', hi: 'हिन्दी' };
let locale: Locale = 'en';
let loaded = false;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
const getLocale = () => locale;

export function setLocale(next: Locale) {
  if (!locales.includes(next)) return;
  locale = next;
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.locale = next;
    document.documentElement.lang = next;
    try { localStorage.setItem('taxhub-locale', next); } catch {}
    window.dispatchEvent(new Event('taxhub:locale'));
  }
  listeners.forEach(listener => listener());
}

export function useLocale() {
  const selected = useSyncExternalStore(subscribe, getLocale, () => 'en' as Locale);
  useEffect(() => {
    if (loaded) return;
    loaded = true;
    try {
      const saved = localStorage.getItem('taxhub-locale') as Locale;
      if (locales.includes(saved)) setLocale(saved);
    } catch {}
  }, []);
  return { locale: selected, t: translations[selected] };
}
