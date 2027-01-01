import type { MissingAttack } from '../api/clanWar';
import { dayjs } from './format';
import { groupBy } from './group';
import { convertWarTypeName } from './names';

/** 하루 미공을 클랜별로 정리한 메시지. 필수 공격이 아닌 인원은 뺀다 */
export function toMissingMessage(date: string, players: MissingAttack[], now = Date.now()) {
  const missing = players.filter(({ necessaryAttackYn }) => necessaryAttackYn === 'Y')
                         .sort((a, b) => a.warType.localeCompare(b.warType) || a.clanOrder - b.clanOrder);
  const lines = [`${date} 미공 (${missing.length}명)\n`];
  for (const [clanName, members] of groupBy(missing, (player) => player.clanName)) {
    const [{ warState, warType, endTime }] = members;
    const isInWar = warState === 'inWar';
    lines.push(`[${convertWarTypeName(warType)}${isInWar ? ' 진행중' : ''}] ${clanName} (${members.length}명)`);
    lines.push(`=> ${members.map(({ name }) => name).join(', ')}\n`);
    if (isInWar) {
      const left = dayjs.duration(Math.max(0, endTime - now));
      lines.push(`남은 시간: ${Math.floor(left.asHours())}시간 ${left.format('mm분')}\n`);
    }
  }
  return lines.join('\n');
}
