const NOTICE_NAMES: Record<string, string> = { NOTICE: '공지', EVENT: '이벤트', COUPON: '쿠폰' };
export const convertNoticeName = (type: string) => NOTICE_NAMES[type] ?? type;

const HERO_NAMES: Record<string, string> = {
  'Barbarian King': '바바리안 킹',
  'Archer Queen': '아처 퀸',
  'Grand Warden': '그랜드 워든',
  'Royal Champion': '로얄 챔피언',
  'Minion Prince': '미니언 프린스',
  'Dragon Duke': '드래곤 듀크',
};
export const convertHeroName = (name: string) => HERO_NAMES[name] ?? name;

const ROLE_NAMES: Record<string, string> = { LEADER: '대표', COLEADER: '공동대표', ADMIN: '장로', MEMBER: '일반' };
export const convertRoleName = (role = '') => ROLE_NAMES[role.toUpperCase()] ?? role;

const LEAGUE_NAMES: Record<string, string> = {
  Bronze: '브론즈', Silver: '실버', Gold: '골드', Crystal: '크리스탈', Master: '마스터', Champion: '챔피언',
  Skeleton: '해골', Barbarian: '바바리안', Archer: '아처', Wizard: '마법사', Valkyrie: '발키리', Witch: '마녀', Golem: '골렘',
  'P.E.K.K.A': 'P.E.K.K.A', Titan: '타이탄', Dragon: '드래곤', Electro: '일렉트로', Legend: '전설',
};
/** 예) Electro League 33 → 일렉트로 리그 33, Legend League → 전설 리그 */
export function convertLeagueName(name = '') {
  if (name === 'Unranked') return '랭크되지 않음';
  if (name === 'Legend League') return '전설 리그';
  const [, tier, step] = name.match(/^(.+) League (\d+|I{1,3})$/) ?? [];
  return LEAGUE_NAMES[tier] ? `${LEAGUE_NAMES[tier]} 리그 ${step}` : name;
}

const JOIN_TYPE_NAMES: Record<string, string> = { open: '공개', inviteonly: '초대 한정', closed: '비공개' };
export const convertJoinTypeName = (type = '') => JOIN_TYPE_NAMES[type.toLowerCase()] ?? type;

const WAR_TYPE_NAMES: Record<string, string> = { none: '클랜전', league: '리그전', parallel: '병행클랜전' };
export const convertWarTypeName = (type = '') => WAR_TYPE_NAMES[type.toLowerCase()] ?? type;

const WAR_TYPE_COLORS: Record<string, string> = { none: 'bg-green', league: 'bg-crimson', parallel: 'bg-orange' };
export const getWarTypeColor = (type = '') => WAR_TYPE_COLORS[type.toLowerCase()] ?? '';

export const convertBattleTypeName = (type = 'none') => (type === 'none' ? '일반 모드' : '하드 모드');

const WAR_STATE_NAMES: Record<string, string> = { preparation: '준비일', inWar: '전쟁 중', warEnded: '전쟁 종료' };
export const convertWarState = (state: string) => WAR_STATE_NAMES[state] ?? '전쟁 중이 아님';

/** CSS 의 이미지 class 이름 - 예) P.E.K.K.A → pekka, Archer Queen → archer_queen */
export const toImageClass = (name: string) => name.toLowerCase().replace(/\s/g, '_').replaceAll('.', '');
