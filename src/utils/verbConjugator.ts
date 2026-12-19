import { VerbItem } from '../data/verbData';

export interface VerbConjugationForms {
  dictionary: string;
  masu: string;
  negative: string;
  past: string;
  te: string;
  potential: string;
  volitional: string;
  imperative: string;
  prohibitive: string;
  conditional: string;
  passive: string;
  causative: string;
}

export interface VerbConjugations extends VerbConjugationForms {
  readings: VerbConjugationForms;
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

const GODAN_E_MAP: Record<string, string> = {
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

function computeTeForm(text: string, group: VerbItem['group']): string {
  if (group === 'Tidak Beraturan') {
    if (text === '来る') return '来て';
    if (text === 'くる') return 'きて';
    if (text.endsWith('する')) return `${text.slice(0, -2)}して`;
  }
  if (group === 'Ichidan' && text.endsWith('る')) {
    return `${text.slice(0, -1)}て`;
  }
  if (text === '行く' || text === 'いく') {
    return `${text.slice(0, -1)}って`;
  }
  const stem = text.slice(0, -1);
  const last = text.slice(-1);
  if (last === 'う' || last === 'つ' || last === 'る') return `${stem}って`;
  if (last === 'む' || last === 'ぶ' || last === 'ぬ') return `${stem}んで`;
  if (last === 'く') return `${stem}いて`;
  if (last === 'ぐ') return `${stem}いで`;
  if (last === 'す') return `${stem}して`;
  return text;
}

function teToTa(teForm: string): string {
  if (teForm.endsWith('て')) return `${teForm.slice(0, -1)}た`;
  if (teForm.endsWith('で')) return `${teForm.slice(0, -1)}だ`;
  return teForm;
}

function conjugateSurface(
  surface: string,
  group: VerbItem['group'],
  canonicalDict: string,
  providedMasu?: string,
  providedTe?: string
): VerbConjugationForms {
  const text = surface.trim();
  const stem = text.slice(0, -1);
  const last = text.slice(-1);

  const cleanedProvidedTe = providedTe ? normalizeCleanTe(providedTe, text) : '';
  const te = cleanedProvidedTe || computeTeForm(text, group);
  const past = teToTa(te);

  // Group 3: Tidak Beraturan (する, 〜する, 来る)
  if (group === 'Tidak Beraturan') {
    if (text === '来る' || text === 'くる') {
      const kiPrefix = text === '来る' ? '来' : 'き';
      const koPrefix = text === '来る' ? '来' : 'こ';
      const kuPrefix = text === '来る' ? '来' : 'く';
      return {
        dictionary: text,
        masu: providedMasu || `${kiPrefix}ます`,
        negative: `${koPrefix}ない`,
        past,
        te,
        potential: `${koPrefix}られる`,
        volitional: `${koPrefix}よう`,
        imperative: `${koPrefix}い`,
        prohibitive: `${kuPrefix}るな`,
        conditional: `${kuPrefix}れば`,
        passive: `${koPrefix}られる`,
        causative: `${koPrefix}させる`,
      };
    }

    const base = text.endsWith('する') ? text.slice(0, -2) : text;
    return {
      dictionary: text,
      masu: providedMasu || `${base}します`,
      negative: `${base}しない`,
      past,
      te,
      potential: `${base}できる`,
      volitional: `${base}しよう`,
      imperative: `${base}しろ`,
      prohibitive: `${base}するな`,
      conditional: `${base}すれば`,
      passive: `${base}される`,
      causative: `${base}させる`,
    };
  }

  // Group 2: Ichidan (一段動詞)
  if (group === 'Ichidan') {
    const ichiStem = text.endsWith('る') ? stem : text;
    const isStativeIchidan =
      canonicalDict === 'できる' ||
      canonicalDict === '聞こえる' ||
      canonicalDict === '見える' ||
      canonicalDict === '足りる';

    return {
      dictionary: text,
      masu: providedMasu || `${ichiStem}ます`,
      negative: `${ichiStem}ない`,
      past,
      te,
      potential: isStativeIchidan ? '—' : `${ichiStem}られる`,
      volitional: isStativeIchidan ? '—' : `${ichiStem}よう`,
      imperative: isStativeIchidan ? '—' : `${ichiStem}ろ`,
      prohibitive: isStativeIchidan ? '—' : `${text}な`,
      conditional: `${ichiStem}れば`,
      passive: isStativeIchidan ? '—' : `${ichiStem}られる`,
      causative: isStativeIchidan ? '—' : `${ichiStem}させる`,
    };
  }

  // Group 1: Godan (五段動詞)
  const masuKana = GODAN_MASU_MAP[last] ?? last;
  const naiKana = GODAN_NAI_MAP[last] ?? last;
  const eKana = GODAN_E_MAP[last] ?? last;
  const volKana = GODAN_VOLITIONAL_MAP[last] ?? `${last}う`;

  const isAru = canonicalDict === 'ある' || text === 'ある';
  const isWakaru = canonicalDict === '分かる' || canonicalDict === 'わかる';
  const isNeedIru = canonicalDict === '要る';
  const isNonVolitionalGodan = isAru || isWakaru || isNeedIru;

  return {
    dictionary: text,
    masu: providedMasu || `${stem}${masuKana}ます`,
    negative: isAru ? 'ない' : `${stem}${naiKana}ない`,
    past,
    te,
    potential: isNonVolitionalGodan ? '—' : `${stem}${eKana}る`,
    volitional: isNeedIru ? '—' : `${stem}${volKana}`,
    imperative: isNonVolitionalGodan ? '—' : `${stem}${eKana}`,
    prohibitive: isAru || isNeedIru ? '—' : `${text}な`,
    conditional: `${stem}${eKana}ば`,
    passive: isNonVolitionalGodan ? '—' : `${stem}${naiKana}れる`,
    causative: isNonVolitionalGodan ? '—' : `${stem}${naiKana}せる`,
  };
}

export function conjugateVerb(verb: VerbItem): VerbConjugations {
  const dict = verb.dictionary.trim();
  const reading = (verb.reading || verb.dictionary).trim();

  const surfaceForms = conjugateSurface(
    dict,
    verb.group,
    dict,
    verb.masuForm || undefined,
    verb.teForm || undefined
  );
  const readingForms = conjugateSurface(reading, verb.group, dict);

  return {
    ...surfaceForms,
    readings: readingForms,
  };
}
