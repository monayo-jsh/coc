import type { CurrentWar, WarMember, WarTeam } from '../api/types';
import { formatMinuteSecond, formatRemainTime } from './format';

export const getAttacks = (team: WarTeam) => team.members.flatMap(({ attacks }) => attacks ?? []);
export const sortByMapPosition = (members: WarMember[]) => [...members].sort((a, b) => a.mapPosition - b.mapPosition);

export function getRemainText({ state, startTime, endTime }: CurrentWar) {
  if (state === 'preparation') return `${formatRemainTime(startTime)} 후 시작`;
  if (state === 'inWar') return `${formatRemainTime(endTime)} 남음`;
  return '';
}

/** 상대 홀 중 아직 완파하지 못한 수 */
export function countRemainHalls(team: WarTeam, opponent: WarTeam) {
  const destroyed = new Set(getAttacks(team).filter(({ stars }) => stars === 3).map(({ defenderTag }) => defenderTag));
  return opponent.members.length - destroyed.size;
}

export function getAverageDuration(team: WarTeam) {
  const attacks = getAttacks(team);
  if (!attacks.length) return '-';
  return formatMinuteSecond(attacks.reduce((sum, { duration }) => sum + (duration ?? 0), 0) / attacks.length);
}

export function getWinner({ clan, opponent }: CurrentWar) {
  const diff = clan.stars - opponent.stars || clan.destructionPercentage - opponent.destructionPercentage;
  if (!diff) return null;
  return diff > 0 ? 'clan' : 'opponent';
}

/** 공격이 남은 클랜원 */
export const getMissingMembers = ({ clan, attacksPerMember }: CurrentWar) =>
  sortByMapPosition(clan.members).filter(({ attacks = [] }) => attacks.length < attacksPerMember);
