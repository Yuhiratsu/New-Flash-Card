import { VerbItem } from '../data/verbData';

export interface VerbConjugations {
  dictionary: string;
  masu: string;
  negative: string;
  past: string;
  te: string;
  potential: string;
  volitional: string;
}

const GODAN_MASU_MAP: Record<string, string> = {
  う: 'い',
  く: 'き',
  ぐ: 'ぎ',
  す: 'し',
  つ: 'ち',
  ぬ: 'に',
  ぶ: 'び',
  む: 'み',
  る: 'り',
};

const GODAN_NAI_MAP: Record<string, string> = {
  う: 'わ',
  く: 'か',
  ぐ: 'が',
  す: 'さ',
  つ: 'た',
  ぬ: 'な',
  ぶ: 'ば',
  む: 'ま',
  る: 'ら',
};

const GODAN_POTENTIAL_MAP: Record<string, string> = {
  う: 'え',
  く: 'け',
  ぐ: 'げ',
  す: 'せ',
  つ: 'て',
  ぬ: 'ね',
  ぶ: 'べ',
  む: 'め',
  る: 'れ',
};

const GODAN_VOLITIONAL_MAP: Record<string, string> = {
  う: 'おう',
  く: 'こう',
  ぐ: 'ごう',
  す: 'そう',
  つ: 'とう',
  ぬ: 'のう',
  ぶ: 'ぼう',
  む: 'もう',
  る: 'ろう',
};

function normalizeCleanTe(rawTe: string, dictionary: string): string {
  const trimmed = rawTe.trim();
  if (!trimmed) return '';
  if (dictionary === '従う' && trimmed === 'に従って') {
    return '従って';
  }
  return trimmed;
}

function computeTeForm(dictionary: string, group: VerbItem['group']): string {
  if (group === 'Tidak Beraturan') {
    if (dictionary === '来る') return '来て';
    if (dictionary === 'くる') return 'きて';
    if (dictionary.endsWith('する')) return `${dictionary.slice(0, -2)}して`;
  }
  if (group === 'Ichidan' && dictionary.endsWith('る')) {
    return `${dictionary.slice(0, -1)}て`;
  }
  if (dictionary === '行く' || dictionary === 'いく') {
    return `${dictionary.slice(0, -1)}って`;
  }
  const stem = dictionary.slice(0, -1);
  const last = dictionary.slice(-1);
  if (last === 'う' || last === 'つ' || last === 'る') return `${stem}って`;
  if (last === 'む' || last === 'ぶ' || last === 'ぬ') return `${stem}んで`;
  if (last === 'く') return `${stem}いて`;
  if (last === 'ぐ') return `${stem}いで`;
  if (last === 'す') return `${stem}して`;
  return dictionary;
}

function teToTa(teForm: string): string {
  if (teForm.endsWith('て')) return `${teForm.slice(0, -1)}た`;
  if (teForm.endsWith('で')) return `${teForm.slice(0, -1)}だ`;
  return teForm;
}

export function conjugateVerb(verb: VerbItem): VerbConjugations {
  const dict = verb.dictionary.trim();
  const group = verb.group;
  const stem = dict.slice(0, -1);
  const last = dict.slice(-1);

  const cleanedProvidedTe = normalizeCleanTe(verb.teForm || '', dict);
  const te = cleanedProvidedTe || computeTeForm(dict, group);
  const past = teToTa(te);

  if (group === 'Tidak Beraturan') {
    if (dict === '来る' || dict === 'くる') {
      const kPrefix = dict === '来る' ? '来' : 'き';
      const koPrefix = dict === '来る' ? '来' : 'こ';
      return {
        dictionary: dict,
        masu: verb.masuForm || `${kPrefix}ます`,
        negative: `${koPrefix}ない`,
        past,
        te,
        potential: `${koPrefix}られる`,
        volitional: `${koPrefix}よう`,
      };
    }

    const base = dict.endsWith('する') ? dict.slice(0, -2) : dict;
    return {
      dictionary: dict,
      masu: verb.masuForm || `${base}します`,
      negative: `${base}しない`,
      past,
      te,
      potential: `${base}できる`,
      volitional: `${base}しよう`,
    };
  }

  if (group === 'Ichidan') {
    const ichiStem = dict.endsWith('る') ? stem : dict;
    return {
      dictionary: dict,
      masu: verb.masuForm || `${ichiStem}ます`,
      negative: `${ichiStem}ない`,
      past,
      te,
      potential: `${ichiStem}られる`,
      volitional: `${ichiStem}よう`,
    };
  }

  // Group 1 (Godan)
  const masuKana = GODAN_MASU_MAP[last] ?? last;
  const naiKana = GODAN_NAI_MAP[last] ?? last;
  const potKana = GODAN_POTENTIAL_MAP[last] ?? last;
  const volKana = GODAN_VOLITIONAL_MAP[last] ?? `${last}う`;

  return {
    dictionary: dict,
    masu: verb.masuForm || `${stem}${masuKana}ます`,
    negative: `${stem}${naiKana}ない`,
    past,
    te,
    potential: `${stem}${potKana}る`,
    volitional: `${stem}${volKana}`,
  };
}
