import { SITE_URL } from './site-url.mjs';

const MFIT_SIGNUP_BASE = 'https://client.mfitpersonal.com.br/out/signup-link/MjMzODc3';

export function mfitLink(placement: string): string {
  const url = new URL(MFIT_SIGNUP_BASE);
  url.searchParams.set('utm_source', 'site');
  url.searchParams.set('utm_medium', 'landing');
  url.searchParams.set('utm_content', placement);
  return url.toString();
}

export const site = {
  url: SITE_URL,
  name: 'Luiz Henrique Campos',
  shortName: 'LH Campos',
  role: 'Personal Trainer',
  title: 'Luiz Henrique Campos | Personal Trainer e Consultoria Online',
  description:
    'Consultoria online e treino personalizado com o personal trainer Luiz Henrique Campos no app MFIT Personal: hipertrofia, emagrecimento e condicionamento.',
  locale: 'pt_BR',
  instagram: {
    handle: '@personal_luizhenriquecampos_10',
    url: 'https://www.instagram.com/personal_luizhenriquecampos_10/',
  },
  ogImage: '/og-image.png',
} as const;
