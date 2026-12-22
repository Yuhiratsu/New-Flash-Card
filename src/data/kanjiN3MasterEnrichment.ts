import { KanjiItem, KanjiVocabItem } from '../types/flashcard';
import { hiraganaToRomaji } from './kanjiN3MasterHelper';
import { getMasterVocabForKanji, getP164VocabForKanji } from './kanjiN3MasterLookup';

interface MasterReadingSpec {
  onyomi: string;
  kunyomi: string;
}

/**
 * Cara baca (On'yomi katakana & Kun'yomi hiragana dengan tanda `-` okurigana)
 * persis sesuai buku Kanji Master N3 untuk 259 kanji tumpang tindih
 * yang sudah ada sebelumnya pada level N5, N4, N3, N2, dan N1.
 */
export const N3_MASTER_OVERLAP_READINGS: Record<string, MasterReadingSpec> = {
  // Bab 1
  '起': { onyomi: 'キ', kunyomi: 'お-きる・お-こる・お-こす' },
  '湯': { onyomi: 'トウ', kunyomi: 'ゆ' },
  '干': { onyomi: 'カン', kunyomi: 'ほ-す・ひ-る' },
  '活': { onyomi: 'カツ', kunyomi: '-' },
  '末': { onyomi: 'マツ・バツ', kunyomi: 'すえ' },
  '予': { onyomi: 'ヨ', kunyomi: '-' },
  '用': { onyomi: 'ヨウ', kunyomi: 'もち-いる' },
  '定': { onyomi: 'テイ・ジョウ', kunyomi: 'さだ-まる・さだ-める・さだ-か' },
  '事': { onyomi: 'ジ・ズ', kunyomi: 'こと' },

  // Bab 2
  '引': { onyomi: 'イン', kunyomi: 'ひ-く・ひ-ける' },
  '取': { onyomi: 'シュ', kunyomi: 'と-る' },
  '消': { onyomi: 'ショウ', kunyomi: 'き-える・け-す' },
  '階': { onyomi: 'カイ', kunyomi: '-' },
  '段': { onyomi: 'ダン', kunyomi: '-' },
  '植': { onyomi: 'ショク', kunyomi: 'う-わる・う-える' },
  '実': { onyomi: 'ジツ', kunyomi: 'みの-る・み' },
  '根': { onyomi: 'コン', kunyomi: 'ね' },
  '築': { onyomi: 'チク', kunyomi: 'きず-く' },
  '構': { onyomi: 'コウ', kunyomi: 'かま-う・かま-える' },
  '造': { onyomi: 'ゾウ', kunyomi: 'つく-る' },
  '設': { onyomi: 'セツ', kunyomi: 'もう-ける' },
  '庫': { onyomi: 'コ・ク', kunyomi: '-' },
  '向': { onyomi: 'コウ', kunyomi: 'む-く・む-ける・む-かう・む-こう' },

  // Bab 3
  '冷': { onyomi: 'レイ', kunyomi: 'ひ-える・ひ-やす・さ-める・さ-ます・ひ-やかす・つめ-たい・ひ-や' },
  '温': { onyomi: 'オン', kunyomi: 'あたた-まる・あたた-める・あたた-かい・あたた-か' },
  '度': { onyomi: 'ド・ト・タク', kunyomi: 'たび' },
  '材': { onyomi: 'ザイ', kunyomi: '-' },
  '器': { onyomi: 'キ', kunyomi: 'うつわ' },
  '果': { onyomi: 'カ', kunyomi: 'は-たす・は-てる・は-て' },
  '杯': { onyomi: 'ハイ', kunyomi: 'さかずき' },
  '量': { onyomi: 'リョウ', kunyomi: 'はか-る' },

  // Bab 4
  '頭': { onyomi: 'トウ・ズ・ト', kunyomi: 'あたま・かしら' },
  '顔': { onyomi: 'ガン', kunyomi: 'かお' },
  '首': { onyomi: 'シュ', kunyomi: 'くび' },
  '鼻': { onyomi: 'ビ', kunyomi: 'はな' },
  '検': { onyomi: 'ケン', kunyomi: '-' },
  '査': { onyomi: 'サ', kunyomi: '-' },
  '痛': { onyomi: 'ツウ', kunyomi: 'いた-む・いた-める・いた-い' },
  '血': { onyomi: 'ケツ', kunyomi: 'ち' },
  '液': { onyomi: 'エキ', kunyomi: '-' },
  '帯': { onyomi: 'タイ', kunyomi: 'お-びる・おび' },
  '救': { onyomi: 'キュウ', kunyomi: 'すく-う' },
  '助': { onyomi: 'ジョ', kunyomi: 'たす-かる・たす-ける・すけ' },
  '死': { onyomi: 'シ', kunyomi: 'し-ぬ' },

  // Bab 5
  '戦': { onyomi: 'セン', kunyomi: 'たたか-う・いくさ' },
  '決': { onyomi: 'ケツ', kunyomi: 'き-まる・き-める' },
  '勝': { onyomi: 'ショウ', kunyomi: 'か-つ・まさ-る' },
  '負': { onyomi: 'フ', kunyomi: 'ま-ける・ま-かす・お-う' },
  '代': { onyomi: 'ダイ・タイ', kunyomi: 'か-わる・か-える・よ・しろ' },
  '表': { onyomi: 'ヒョウ', kunyomi: 'あらわ-れる・あらわ-す・おもて' },
  '第': { onyomi: 'ダイ', kunyomi: '-' },
  '回': { onyomi: 'カイ・エ', kunyomi: 'まわ-る・まわ-す' },
  '記': { onyomi: 'キ', kunyomi: 'しる-す' },
  '録': { onyomi: 'ロク', kunyomi: '-' },
  '優': { onyomi: 'ユウ', kunyomi: 'すぐ-れる・やさ-しい' },
  '賞': { onyomi: 'ショウ', kunyomi: '-' },
  '差': { onyomi: 'サ', kunyomi: 'さ-す' },
  '順': { onyomi: 'ジュン', kunyomi: '-' },
  '投': { onyomi: 'トウ', kunyomi: 'な-げる' },
  '点': { onyomi: 'テン', kunyomi: '-' },

  // Bab 6
  '感': { onyomi: 'カン', kunyomi: '-' },
  '情': { onyomi: 'ジョウ・セイ', kunyomi: 'なさ-け' },
  '愛': { onyomi: 'アイ', kunyomi: '-' },
  '信': { onyomi: 'シン', kunyomi: '-' },
  '想': { onyomi: 'ソウ・ソ', kunyomi: '-' },
  '伝': { onyomi: 'デン', kunyomi: 'つた-わる・つた-える・つた-う' },
  '苦': { onyomi: 'ク', kunyomi: 'くる-しむ・くる-しめる・にが-る・くる-しい・にが-い' },
  '悩': { onyomi: 'ノウ', kunyomi: 'なや-む・なや-ます' },
  '困': { onyomi: 'コン', kunyomi: 'こま-る' },
  '難': { onyomi: 'ナン', kunyomi: 'むずか-しい・かた-い' },
  '悲': { onyomi: 'ヒ', kunyomi: 'かな-しむ・かな-しい' },
  '笑': { onyomi: 'ショウ', kunyomi: 'わら-う・え-む' },
  '喜': { onyomi: 'キ', kunyomi: 'よろこ-ぶ' },
  '残': { onyomi: 'ザン', kunyomi: 'のこ-る・のこ-す' },
  '念': { onyomi: 'ネン', kunyomi: '-' },

  // Bab 7
  '結': { onyomi: 'ケツ', kunyomi: 'むす-ぶ・ゆ-う・ゆ-わえる' },
  '婚': { onyomi: 'コン', kunyomi: '-' },
  '独': { onyomi: 'ドク', kunyomi: 'ひと-り' },
  '期': { onyomi: 'キ・ゴ', kunyomi: '-' },
  '介': { onyomi: 'カイ', kunyomi: '-' },
  '約': { onyomi: 'ヤク', kunyomi: '-' },
  '束': { onyomi: 'ソク', kunyomi: 'たば' },
  '必': { onyomi: 'ヒツ', kunyomi: 'かなら-ず' },
  '守': { onyomi: 'シュ・ス', kunyomi: 'まも-る・もり' },
  '式': { onyomi: 'シキ', kunyomi: '-' },
  '列': { onyomi: 'レツ', kunyomi: '-' },
  '祝': { onyomi: 'シュク・シュウ', kunyomi: 'いわ-う' },
  '幸': { onyomi: 'コウ', kunyomi: 'さいわ-い・さち・しあわ-せ' },
  '福': { onyomi: 'フク', kunyomi: '-' },

  // Bab 8
  '関': { onyomi: 'カン', kunyomi: 'せき・かか-わる' },
  '和': { onyomi: 'ワ・オ', kunyomi: 'やわ-らぐ・やわ-らげる・なご-む・なご-やか' },
  '付': { onyomi: 'フ', kunyomi: 'つ-く・つ-ける' },
  '婦': { onyomi: 'フ', kunyomi: '-' },
  '仲': { onyomi: 'チュウ', kunyomi: 'なか' },
  '他': { onyomi: 'タ', kunyomi: 'ほか' },
  '再': { onyomi: 'サイ・サ', kunyomi: 'ふたた-び' },
  '性': { onyomi: 'セイ・ショウ', kunyomi: '-' },
  '各': { onyomi: 'カク', kunyomi: 'おのおの' },
  '格': { onyomi: 'カク・コウ', kunyomi: '-' },

  // Bab 9
  '単': { onyomi: 'タン', kunyomi: '-' },
  '複': { onyomi: 'フク', kunyomi: '-' },
  '全': { onyomi: 'ゼン', kunyomi: 'まった-く・すべ-て' },
  '以': { onyomi: 'イ', kunyomi: '-' },
  '満': { onyomi: 'マン', kunyomi: 'み-ちる・み-たす' },
  '無': { onyomi: 'ム・ブ', kunyomi: 'な-い' },
  '非': { onyomi: 'ヒ', kunyomi: '-' },

  // Bab 10
  '幼': { onyomi: 'ヨウ', kunyomi: 'おさな-い' },
  '児': { onyomi: 'ジ・ニ', kunyomi: '-' },
  '童': { onyomi: 'ドウ', kunyomi: 'わらべ' },
  '担': { onyomi: 'タン', kunyomi: 'かつ-ぐ・にな-う' },
  '任': { onyomi: 'ニン', kunyomi: 'まか-せる・まか-す' },
  '師': { onyomi: 'シ', kunyomi: '-' },
  '組': { onyomi: 'ソ', kunyomi: 'く-む・くみ' },
  '机': { onyomi: 'キ', kunyomi: 'つくえ' },
  '座': { onyomi: 'ザ', kunyomi: 'すわ-る' },
  '筆': { onyomi: 'ヒツ', kunyomi: 'ふで' },
  '借': { onyomi: 'シャク', kunyomi: 'か-りる' },
  '返': { onyomi: 'ヘン', kunyomi: 'かえ-る・かえ-す' },
  '具': { onyomi: 'グ', kunyomi: '-' },

  // Bab 11
  '希': { onyomi: 'キ', kunyomi: '-' },
  '望': { onyomi: 'ボウ・モウ', kunyomi: 'のぞ-む' },
  '夢': { onyomi: 'ム', kunyomi: 'ゆめ' },
  '的': { onyomi: 'テキ', kunyomi: 'まと' },
  '能': { onyomi: 'ノウ', kunyomi: '-' },
  '調': { onyomi: 'チョウ', kunyomi: 'しら-べる・ととの-う・ととの-える' },
  '選': { onyomi: 'セン', kunyomi: 'えら-ぶ' },
  '面': { onyomi: 'メン', kunyomi: 'おも・おもて・つら' },
  '接': { onyomi: 'セツ', kunyomi: 'つ-ぐ' },
  '率': { onyomi: 'ソツ・リツ', kunyomi: 'ひき-いる' },
  '平': { onyomi: 'ヘイ・ビョウ', kunyomi: 'たい-ら・ひら' },
  '均': { onyomi: 'キン', kunyomi: '-' },
  '成': { onyomi: 'セイ・ジョウ', kunyomi: 'な-る・な-す' },
  '績': { onyomi: 'セキ', kunyomi: '-' },
  '良': { onyomi: 'リョウ', kunyomi: 'よ-い' },
  '悪': { onyomi: 'アク・オ', kunyomi: 'わる-い' },

  // Bab 12
  '業': { onyomi: 'ギョウ・ゴウ', kunyomi: 'わざ' },
  '欠': { onyomi: 'ケツ', kunyomi: 'か-ける・か-く' },
  '例': { onyomi: 'レイ', kunyomi: 'たと-える' },
  '易': { onyomi: 'エキ・イ', kunyomi: 'やさ-しい' },
  '解': { onyomi: 'カイ・ゲ', kunyomi: 'と-ける・と-く・と-かす' },
  '説': { onyomi: 'セツ・ゼイ', kunyomi: 'と-く' },
  '覚': { onyomi: 'カク', kunyomi: 'おぼ-える・さ-ます・さ-める' },
  '忘': { onyomi: 'ボウ', kunyomi: 'わす-れる' },
  '努': { onyomi: 'ド', kunyomi: 'つと-める' },
  '続': { onyomi: 'ゾク', kunyomi: 'つづ-く・つづ-ける' },
  '要': { onyomi: 'ヨウ', kunyomi: 'い-る・かなめ' },
  '復': { onyomi: 'フク', kunyomi: '-' },
  '補': { onyomi: 'ホ', kunyomi: 'おぎな-う' },
  '効': { onyomi: 'コウ', kunyomi: 'き-く' },

  // Bab 13
  '種': { onyomi: 'シュ', kunyomi: 'たね' },
  '存': { onyomi: 'ソン・ゾン', kunyomi: '-' },
  '在': { onyomi: 'ザイ', kunyomi: 'あ-る' },
  '河': { onyomi: 'カ', kunyomi: 'かわ' },
  '候': { onyomi: 'コウ', kunyomi: 'そうろう' },
  '暖': { onyomi: 'ダン', kunyomi: 'あたた-まる・あたた-める・あたた-かい・あたた-か' },
  '流': { onyomi: 'リュウ・ル', kunyomi: 'なが-れる・なが-す' },
  '形': { onyomi: 'ケイ・ギョウ', kunyomi: 'かた・かたち' },
  '底': { onyomi: 'テイ', kunyomi: 'そこ' },
  '深': { onyomi: 'シン', kunyomi: 'ふか-まる・ふか-める・ふか-い' },
  '島': { onyomi: 'トウ', kunyomi: 'しま' },

  // Bab 14
  '準': { onyomi: 'ジュン', kunyomi: '-' },
  '迎': { onyomi: 'ゲイ', kunyomi: 'むか-える' },
  '変': { onyomi: 'ヘン', kunyomi: 'か-わる・か-える' },
  '飛': { onyomi: 'ヒ', kunyomi: 'と-ぶ・と-ばす' },
  '移': { onyomi: 'イ', kunyomi: 'うつ-る・うつ-す' },
  '団': { onyomi: 'ダン・トン', kunyomi: '-' },
  '欧': { onyomi: 'オウ', kunyomi: '-' },
  '州': { onyomi: 'シュウ', kunyomi: 'す' },
  '観': { onyomi: 'カン', kunyomi: '-' },
  '演': { onyomi: 'エン', kunyomi: '-' },
  '神': { onyomi: 'シン・ジン', kunyomi: 'かみ・かん・こう' },
  '絵': { onyomi: 'カイ・エ', kunyomi: '-' },

  // Bab 15
  '角': { onyomi: 'カク', kunyomi: 'かど・つの' },
  '曲': { onyomi: 'キョク', kunyomi: 'ま-がる・ま-げる' },
  '折': { onyomi: 'セツ', kunyomi: 'お-る・おり・お-れる' },
  '路': { onyomi: 'ロ', kunyomi: 'じ' },
  '追': { onyomi: 'ツイ', kunyomi: 'お-う' },
  '突': { onyomi: 'トツ', kunyomi: 'つ-く' },
  '転': { onyomi: 'テン', kunyomi: 'ころ-がる・ころ-げる・ころ-がす・ころ-ぶ' },
  '位': { onyomi: 'イ', kunyomi: 'くらい' },
  '置': { onyomi: 'チ', kunyomi: 'お-く' },
  '直': { onyomi: 'チョク・ジキ', kunyomi: 'ただ-ちに・なお-す・なお-る' },
  '線': { onyomi: 'セン', kunyomi: '-' },
  '注': { onyomi: 'チュウ', kunyomi: 'そそ-ぐ' },
  '意': { onyomi: 'イ', kunyomi: '-' },
  '進': { onyomi: 'シン', kunyomi: 'すす-む・すす-める' },

  // Bab 16
  '仕': { onyomi: 'シ・ジ', kunyomi: 'つか-える' },
  '職': { onyomi: 'ショク', kunyomi: '-' },
  '求': { onyomi: 'キュウ', kunyomi: 'もと-める' },
  '探': { onyomi: 'タン', kunyomi: 'さぐ-る・さが-す' },
  '常': { onyomi: 'ジョウ', kunyomi: 'つね・とこ' },
  '識': { onyomi: 'シキ', kunyomi: '-' },
  '失': { onyomi: 'シツ', kunyomi: 'うしな-う' },
  '礼': { onyomi: 'レイ・ライ', kunyomi: '-' },
  '労': { onyomi: 'ロウ', kunyomi: '-' },
  '員': { onyomi: 'イン', kunyomi: '-' },
  '官': { onyomi: 'カン', kunyomi: '-' },
  '局': { onyomi: 'キョク', kunyomi: '-' },
  '辞': { onyomi: 'ジ', kunyomi: 'や-める' },
  '積': { onyomi: 'セキ', kunyomi: 'つ-もる・つ-む' },
  '給': { onyomi: 'キュウ', kunyomi: '-' },
  '収': { onyomi: 'シュウ', kunyomi: 'おさ-まる・おさ-める' },
  '支': { onyomi: 'シ', kunyomi: 'ささ-える' },

  // Bab 17
  '議': { onyomi: 'ギ', kunyomi: '-' },
  '賛': { onyomi: 'サン', kunyomi: '-' },
  '反': { onyomi: 'ハン・ホン・タン', kunyomi: 'そ-る・そ-らす' },
  '対': { onyomi: 'タイ・ツイ', kunyomi: '-' },
  '否': { onyomi: 'ヒ', kunyomi: 'いな' },
  '保': { onyomi: 'ホ', kunyomi: 'たも-つ' },
  '留': { onyomi: 'リュウ・ル', kunyomi: 'と-まる・と-める' },
  '判': { onyomi: 'ハン・バン', kunyomi: '-' },
  '断': { onyomi: 'ダン', kunyomi: 'た-つ・ことわ-る' },
  '確': { onyomi: 'カク', kunyomi: 'たし-かめる・たし-か' },
  '認': { onyomi: 'ニン', kunyomi: 'みと-める' },
  '報': { onyomi: 'ホウ', kunyomi: 'むく-いる' },
  '告': { onyomi: 'コク', kunyomi: 'つ-げる' },
  '連': { onyomi: 'レン', kunyomi: 'つら-なる・つら-ねる・つ-れる' },
  '絡': { onyomi: 'ラク', kunyomi: 'から-まる・から-める・から-む' },
  '相': { onyomi: 'ソウ・ショウ', kunyomi: 'あい' },
  '指': { onyomi: 'シ', kunyomi: 'さ-す・ゆび' },
  '示': { onyomi: 'ジ・シ', kunyomi: 'しめ-す' },

  // Bab 18
  '最': { onyomi: 'サイ', kunyomi: 'もっと-も' },
  '副': { onyomi: 'フク', kunyomi: '-' },
  '者': { onyomi: 'シャ', kunyomi: 'もの' },
  '現': { onyomi: 'ゲン', kunyomi: 'あらわ-れる・あらわ-す' },
  '旧': { onyomi: 'キュウ', kunyomi: '-' },
  '昔': { onyomi: 'セキ・シャク', kunyomi: 'むかし' },
  '次': { onyomi: 'ジ・シ', kunyomi: 'つ-ぐ・つぎ' },
  '費': { onyomi: 'ヒ', kunyomi: 'つい-える・つい-やす' },
  '算': { onyomi: 'サン', kunyomi: '-' },
  '供': { onyomi: 'キョウ・ク', kunyomi: 'とも・そな-える' },
  '税': { onyomi: 'ゼイ', kunyomi: '-' },

  // Bab 19
  '産': { onyomi: 'サン', kunyomi: 'う-まれる・う-む・うぶ' },
  '農': { onyomi: 'ノウ', kunyomi: '-' },
  '商': { onyomi: 'ショウ', kunyomi: 'あきな-う' },
  '機': { onyomi: 'キ', kunyomi: 'はた' },
  '械': { onyomi: 'カイ', kunyomi: '-' },
  '危': { onyomi: 'キ', kunyomi: 'あや-ぶむ・あや-うい・あぶ-ない' },
  '険': { onyomi: 'ケン', kunyomi: 'けわ-しい' },
  '技': { onyomi: 'ギ', kunyomi: 'わざ' },
  '術': { onyomi: 'ジュツ', kunyomi: '-' },
  '貧': { onyomi: 'ヒン・ビン', kunyomi: 'まず-しい' },
  '富': { onyomi: 'フ・フウ', kunyomi: 'と-む・とみ' },
  '豊': { onyomi: 'ホウ', kunyomi: 'ゆた-か' },
  '等': { onyomi: 'トウ', kunyomi: 'ひと-しい' },

  // Bab 20
  '法': { onyomi: 'ホウ・ハッ・ホッ', kunyomi: '-' },
  '規': { onyomi: 'キ', kunyomi: '-' },
  '禁': { onyomi: 'キン', kunyomi: '-' },
  '許': { onyomi: 'キョ', kunyomi: 'ゆる-す' },
  '件': { onyomi: 'ケン', kunyomi: '-' },
  '犯': { onyomi: 'ハン', kunyomi: 'おか-す' },
  '罪': { onyomi: 'ザイ', kunyomi: 'つみ' },
  '容': { onyomi: 'ヨウ', kunyomi: '-' },
  '疑': { onyomi: 'ギ', kunyomi: 'うたが-う' },
  '争': { onyomi: 'ソウ', kunyomi: 'あらそ-う' },
  '敗': { onyomi: 'ハイ', kunyomi: 'やぶ-れる' },
  '軍': { onyomi: 'グン', kunyomi: '-' },
  '役': { onyomi: 'ヤク・エキ', kunyomi: '-' },
  '臣': { onyomi: 'シン・ジン', kunyomi: '-' },
};

function mergeVocabLists(primary: KanjiVocabItem[], secondary: KanjiVocabItem[]): KanjiVocabItem[] {
  const seen = new Set<string>();
  const result: KanjiVocabItem[] = [];
  for (const v of [...primary, ...secondary]) {
    const key = `${v.word}|${v.reading}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(v);
  }
  return result;
}

function getFallbackExampleItem(item: KanjiItem): KanjiVocabItem[] {
  if (!item.exampleWord || !item.exampleReading) return [];
  return [
    {
      word: item.exampleWord,
      reading: item.exampleReading,
      romaji: hiraganaToRomaji(item.exampleReading),
      meaning: item.exampleMeaning,
    },
  ];
}

/**
 * Memperkaya kanji tumpang tindih dengan cara baca & kosakata dari Kanji Master N3
 * serta menyisipkan kosakata khusus hal. 164 untuk kanji di luar 376 kanji buku.
 */
export function applyN3MasterEnrichment(list: KanjiItem[]): KanjiItem[] {
  return list.map((item) => {
    const overlapReading = N3_MASTER_OVERLAP_READINGS[item.kanji];
    if (overlapReading) {
      const masterVocab = getMasterVocabForKanji(item.kanji);
      const existingVocab =
        item.commonVocab && item.commonVocab.length > 0
          ? item.commonVocab
          : getFallbackExampleItem(item);
      const merged = mergeVocabLists(masterVocab, existingVocab);
      return {
        ...item,
        onyomi: overlapReading.onyomi,
        kunyomi: overlapReading.kunyomi,
        commonVocab: merged.length > 0 ? merged : item.commonVocab,
      };
    }

    const p164Vocab = getP164VocabForKanji(item.kanji);
    if (item.kanji === '兄') {
      p164Vocab.push({
        word: '姉さん',
        reading: 'ねえさん',
        romaji: 'neesan',
        meaning: 'Kakak perempuan',
      });
    }
    if (p164Vocab.length > 0) {
      const existingVocab =
        item.commonVocab && item.commonVocab.length > 0
          ? item.commonVocab
          : getFallbackExampleItem(item);
      const merged = mergeVocabLists(existingVocab, p164Vocab);
      return {
        ...item,
        commonVocab: merged,
      };
    }

    return item;
  });
}
