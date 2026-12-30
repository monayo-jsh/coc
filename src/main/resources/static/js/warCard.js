// 전쟁 카드: 클랜전·리그전 화면에서 함께 사용 (battle.js, util.js, dayjs duration 필요)

function convWarState(state) {
  switch (state) {
    case 'preparation': return '준비일';
    case 'inWar': return '전쟁 중';
    case 'warEnded': return '전쟁 종료';
  }
  return '전쟁 중이 아님';
}

function getRemainText({ state, startTime, endTime }) {
  if (state === 'preparation') return `${formatRemainTime(startTime)} 후 시작`;
  if (state === 'inWar') return `${formatRemainTime(endTime)} 남음`;
  return '';
}

const getAttacks = (team) => team.members.flatMap(({ attacks }) => attacks ?? []);
const sortByMapPosition = (members) => [...members].sort((a, b) => a.mapPosition - b.mapPosition);

// 상대 홀 중 아직 완파하지 못한 수
function countRemainHalls(team, opponent) {
  const destroyed = new Set(getAttacks(team).filter(({ stars }) => stars === 3).map(({ defenderTag }) => defenderTag));
  return opponent.members.length - destroyed.size;
}

function getAverageDuration(team) {
  const attacks = getAttacks(team);
  if (!attacks.length) return '-';
  return formatMinuteSecond(attacks.reduce((sum, { duration }) => sum + duration, 0) / attacks.length);
}

function getWinner({ clan, opponent }) {
  const diff = clan.stars - opponent.stars || clan.destructionPercentage - opponent.destructionPercentage;
  return diff > 0 ? 'clan' : diff < 0 ? 'opponent' : '';
}

function createTeam(team) {
  const element = createElement('div', 'team');
  const badge = createElement('img', 'badge');
  badge.alt = '';
  if (team.badge?.small) badge.src = team.badge.small;
  element.append(badge, createElement('div', 'team-name', team.name));
  return element;
}

function createCompareRow(label, clanValue, opponentValue) {
  const row = createElement('div', 'compare-row');
  row.append(createElement('b', '', clanValue), createElement('span', '', label), createElement('b', '', opponentValue));
  return row;
}

function createWarCard(clanTag, war, onRefresh) {
  const { clan, opponent, state, teamSize, attacksPerMember, battleModifier } = war;
  const card = createElement('article', `war-card panel ${state}`);
  card.dataset.tag = clanTag;

  const center = createElement('div', 'versus');
  center.append(createElement('div', 'state', convWarState(state)),
                createElement('div', 'remain', getRemainText(war)),
                createElement('div', 'size', `${teamSize} vs ${teamSize}`));
  if (battleModifier && battleModifier !== 'none') {
    center.appendChild(createElement('div', 'size', convBattleTypeName(battleModifier)));
  }

  const header = createElement('div', 'war-header');
  header.append(createTeam(clan), center, createTeam(opponent));
  card.appendChild(header);

  if (state !== 'preparation') {
    const winner = getWinner(war);
    const score = createElement('div', 'score');
    for (const [side, team] of [ ['clan', clan], ['opponent', opponent] ]) {
      const value = createElement('div', `score-value ${side === winner ? 'win' : ''}`);
      value.append(createElement('strong', '', `★ ${team.stars}`),
                   createElement('span', '', `${Number(team.destructionPercentage).toFixed(2)}%`));
      score.appendChild(value);
    }

    const maxAttacks = teamSize * attacksPerMember;
    const compare = createElement('div', 'compare');
    compare.append(createCompareRow('공격', `${clan.attacks}/${maxAttacks}`, `${opponent.attacks}/${maxAttacks}`),
                   createCompareRow('남은 홀', countRemainHalls(clan, opponent), countRemainHalls(opponent, clan)),
                   createCompareRow('평균 시간', getAverageDuration(clan), getAverageDuration(opponent)));
    card.append(score, compare);
  }

  const detail = createElement('div', 'war-detail');
  detail.hidden = true;

  const actions = createElement('div', 'war-actions');
  const detailButton = createElement('button', 'ghost-button', '세부 정보');
  detailButton.type = 'button';
  detailButton.setAttribute('aria-expanded', false);
  detailButton.onclick = () => {
    detail.hidden = !detail.hidden;
    if (!detail.children.length) renderDetail(detail, clanTag, war);
    detailButton.textContent = detail.hidden ? '세부 정보' : '접기';
    detailButton.setAttribute('aria-expanded', !detail.hidden);
  };

  actions.appendChild(detailButton);

  if (onRefresh) {
    const refreshButton = createElement('button', 'ghost-button', '새로고침');
    refreshButton.type = 'button';
    refreshButton.onclick = () => {
      refreshButton.disabled = true;
      onRefresh();
    };
    actions.appendChild(refreshButton);
  }
  card.append(detail, actions);
  return card;
}

// 내 팀·적 팀 × 공격·방어
function createSegment(name, options, onChange) {
  const segment = createElement('div', 'segment');
  options.forEach(([value, text], index) => {
    const label = createElement('label');
    const input = createElement('input');
    input.type = 'radio';
    input.name = name;
    input.value = value;
    input.checked = index === 0;
    input.onchange = () => onChange(value);
    label.append(input, createElement('span', '', text));
    segment.appendChild(label);
  });
  return segment;
}

function renderDetail(detail, clanTag, war) {
  const view = { team: 'clan', side: 'attack' };
  const list = createElement('div', 'war-members');
  const draw = () => {
    const [team, enemy] = view.team === 'clan' ? [war.clan, war.opponent] : [war.opponent, war.clan];
    const createRow = view.side === 'attack' ? createAttackRow : createDefenseRow;
    list.replaceChildren(...sortByMapPosition(team.members).map(member => createRow(member, enemy, war)));
  };

  detail.append(createSegment(`team-${clanTag}`, [ ['clan', '내 팀'], ['opponent', '적 팀'] ], value => { view.team = value; draw(); }),
                createSegment(`side-${clanTag}`, [ ['attack', '공격'], ['defense', '방어'] ], value => { view.side = value; draw(); }),
                list);
  draw();
}

function createMemberRow({ mapPosition, name, townHallLevel }) {
  const row = createElement('div', 'war-member');
  const member = createElement('div', 'member-title');
  const hall = createElement('span', `town-hall th${townHallLevel}`);
  hall.setAttribute('role', 'img');
  hall.setAttribute('aria-label', `홀 ${townHallLevel}`);
  member.append(createElement('span', 'no', mapPosition), hall, createElement('span', 'name', name));
  row.appendChild(member);
  return [row, member];
}

function createAttackLine(target, attack) {
  const line = createElement('div', 'attack-line');
  line.append(createElement('span', 'name', target ? `${target.mapPosition}. ${target.name}` : '알 수 없음'),
              createElement('span', 'percentage', `${attack.destructionPercentage}%`),
              createStars(attack.stars));
  if (attack.duration) line.appendChild(createElement('span', 'duration', formatMinuteSecond(attack.duration)));
  return line;
}

function createAttackRow(member, enemy, { attacksPerMember }) {
  const attacks = member.attacks ?? [];
  const [row, title] = createMemberRow(member);
  title.appendChild(createElement('span', 'total', `★ ${attacks.reduce((sum, { stars }) => sum + stars, 0)}`));

  for (const attack of attacks) {
    row.appendChild(createAttackLine(enemy.members.find(({ tag }) => tag === attack.defenderTag), attack));
  }
  for (let no = attacks.length + 1; no <= attacksPerMember; no++) {
    const line = createElement('div', 'attack-line unused');
    line.append(createElement('span', 'name', `공격 ${no}`), createElement('span', '', '사용 안 함'));
    row.appendChild(line);
  }
  return row;
}

function createDefenseRow(member, enemy) {
  const received = getAttacks(enemy).filter(({ defenderTag }) => defenderTag === member.tag);
  const [row, title] = createMemberRow(member);
  title.appendChild(createElement('span', 'total', `3별 막음 ${received.filter(({ stars }) => stars < 3).length}/${received.length}`));

  if (!received.length) {
    const line = createElement('div', 'attack-line unused');
    line.appendChild(createElement('span', 'name', '공격받지 않음'));
    row.appendChild(line);
    return row;
  }

  const best = [...received].sort((a, b) => b.stars - a.stars || b.destructionPercentage - a.destructionPercentage)[0];
  row.append(createElement('div', 'line-label', '적의 최고 공격'),
             createAttackLine(enemy.members.find(({ tag }) => tag === best.attackerTag), best));
  return row;
}

// 남은 공격 (미공)
function createMissing(clanTag, war) {
  const { clan, attacksPerMember, optionalTags } = war;
  const members = sortByMapPosition(clan.members).filter(({ attacks }) => (attacks ?? []).length < attacksPerMember);
  if (!members.length) return null;

  const section = createElement('section', 'missing panel');
  const title = createElement('h2');
  title.append(createElement('span', '', `${clan.name} ${members.length}명`),
               createElement('span', 'remain', war.state === 'warEnded' ? '전쟁 종료' : getRemainText(war)));
  section.appendChild(title);

  for (const member of members) {
    const [row, memberTitle] = createMemberRow(member);
    if (optionalTags.has(member.tag)) memberTitle.appendChild(createElement('span', 'chip', '강참'));
    memberTitle.appendChild(createElement('span', 'total', `${attacksPerMember - (member.attacks ?? []).length}회 남음`));
    section.appendChild(row);
  }
  return section;
}
