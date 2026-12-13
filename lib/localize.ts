import type { Locale } from './i18n';
export type Translations = Record<string, string>;
export function translate(text: string, language: Locale, catalog: Translations): string {
  if (language === 'en') return text;
  const core = text.trim();
  if (Object.prototype.hasOwnProperty.call(catalog, core)) return text.replace(core, catalog[core]);
  // Dynamic interface labels retain their numeric values and proper names.
  const patterns: [RegExp, string][] = [
    [/^(\d+) \/ Specialized processing$/, '$1 / Traitement spécialisé'],
    [/^Checkpoint (\d+): current$/, 'Point $1 : actuel'], [/^Checkpoint (\d+): reached$/, 'Point $1 : atteint'], [/^Checkpoint (\d+): pending$/, 'Point $1 : en attente'],
    [/^Current checkpoint (\d+)\. Awaiting driver confirmation\.$/, 'Point actuel $1. En attente de confirmation du conducteur.'],
    [/^(\d+) of nine checkpoints, (\d+)% checkpoint completion$/, '$1 points atteints sur neuf, progression de $2 %'],
    [/^Fictional route: (\d+) of nine checkpoints reached(.*)\. Current checkpoint (\d+)\.$/, 'Itinéraire fictif : $1 points atteints sur neuf. Point actuel $3.'],
    [/^Explore introductory learning resources for (.+)\.$/, 'Découvrir des ressources pour débuter avec $1.'],
    [/^(.+) logo$/, 'Logo $1'],

    [/^Enlarge (.+)$/, 'Agrandir $1'], [/^Screenshot (\d+): (.+)$/, 'Capture $1 : $2'],
    [/^(.+) case study$/, 'étude de cas : $1'], [/^(.+) of (.+)$/, '$1 sur $2'],
  ];
  for (const [pattern, replacement] of patterns) if (pattern.test(core)) return core.replace(pattern, replacement).replace(/\band\b/g,'et');
  return text;
}
const identifiers = new Set(['id','slug','src','image','logo','icon','key','from','to','kind','direction','accent','experienceType','concept']);
export function localizeTree<T>(value: T, t: (text: string) => string): T {
  if (typeof value === 'string') return t(value) as T;
  if (Array.isArray(value)) return value.map(item => localizeTree(item,t)) as T;
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key,item]) => [key,identifiers.has(key)?item:localizeTree(item,t)])) as T;
  return value;
}
