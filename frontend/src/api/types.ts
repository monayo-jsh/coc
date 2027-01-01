// 서버는 값이 없는 필드를 응답에서 뺀다(non_null)
export type Yn = 'Y' | 'N';

export interface IconUrls { tiny?: string; small?: string; medium?: string; large?: string }
export interface League { id: number; name: string; iconUrls?: IconUrls; iconUrl?: IconUrls }
export interface Label { id: number; name: string; iconUrl?: IconUrls; iconUrls?: IconUrls }

export interface ClanContent {
  tag?: string;
  clanWarYn: Yn;
  clanWarLeagueYn: Yn;
  clanCapitalYn: Yn;
  clanWarParallelYn: Yn;
}

/** GET /api/clans */
export interface Clan {
  tag: string;
  name: string;
  warLeague?: { name: string };
  capitalLeague?: { name: string };
  clanCapitalPoints?: number;
  /** tier 1 은 상위 리그 */
  clanCapital?: { capitalHallLevel?: number; tier?: number };
  isMaxWar?: boolean;
  isOccupy?: boolean;
  isLeagueOccupy?: boolean;
  warDescription?: string;
  order: number;
  clanContent?: ClanContent;
}

export interface ClanSimple { tag: string; name: string; clanLevel?: number; order?: number; badgeUrl?: IconUrls; badgeUrls?: IconUrls }

export interface HeroEquipment {
  code: number;
  rarity?: string;
  name: string;
  koreanName?: string;
  village?: string;
  level: number;
  maxLevel: number;
  heroName?: string;
  heroCode?: number;
}

export interface Hero {
  code: number;
  name: string;
  koreanName?: string;
  village: string;
  level: number;
  maxLevel: number;
  equipments?: HeroEquipment[];
}

export interface Troop {
  code?: number;
  type?: string;
  name: string;
  koreanName?: string;
  level: number;
  maxLevel: number;
  village?: string;
  order?: number;
}

export interface UpgradeProgress {
  percent: number;
  level: number;
  maxLevel: number;
  items: { type: string; percent: number; level: number; maxLevel: number }[];
}

export interface Player {
  tag: string;
  name: string;
  nickname?: string;
  supportYn?: Yn;
  expLevel: number;
  townHallLevel: number;
  trophies: number;
  bestTrophies: number;
  attackWins: number;
  defenseWins: number;
  warStars: number;
  league?: League;
  role?: string;
  warPreference?: string;
  clan?: ClanSimple;
  donations: number;
  donationsReceived: number;
  heroes?: Hero[];
  heroEquipments?: HeroEquipment[];
  spells?: Troop[];
  units?: Troop[];
  pets?: Troop[];
  siegeMachines?: Troop[];
  heroTotalLevel: number;
  heroTotalMaxLevel: number;
  upgradeProgress?: UpgradeProgress;
}

export interface WarAttack {
  attackerTag: string;
  defenderTag: string;
  destructionPercentage: number;
  duration?: number;
  stars: number;
  order: number;
}
export interface WarMember {
  tag: string;
  name: string;
  townHallLevel: number;
  mapPosition: number;
  attacks?: WarAttack[];
  bestOpponentAttack?: WarAttack;
}
export interface WarTeam {
  tag: string;
  name: string;
  badge?: IconUrls;
  attacks: number;
  stars: number;
  destructionPercentage: number;
  members: WarMember[];
}
export type WarState = 'preparation' | 'inWar' | 'warEnded' | 'notInWar' | (string & {});

/** 게임에서 조회한 현재 전쟁 */
export interface CurrentWar {
  state: WarState;
  battleModifier?: string;
  teamSize: number;
  attacksPerMember: number;
  startTime: number;
  endTime: number;
  clan: WarTeam;
  opponent: WarTeam;
}

/** 수집해 둔 전쟁 */
export type WarType = 'NONE' | 'PARALLEL' | 'LEAGUE';
export interface ClanWar {
  warId: number;
  type: WarType;
  startTime: number;
  endTime: number;
  clanTag: string;
  clanName: string;
  state: WarState;
  battleType?: string;
  teamSize: number;
  attacksPerMember: number;
}
export interface ClanWarParticipant {
  warId: number;
  mapPosition: number;
  tag: string;
  name: string;
  necessaryAttackYn: Yn;
  attacks: { warId: number; tag: string; stars: number; destructionPercentage: number; duration?: number; order: number }[];
}
export interface ClanWarDetail extends ClanWar { members: ClanWarParticipant[] }

export interface Notice {
  id: number;
  type: 'NOTICE' | 'EVENT' | 'COUPON';
  oneLine: string;
  postingStartDate: string;
  postingEndDate: string;
  timerEnabled: boolean;
  isVisible: boolean;
  content?: string;
}
