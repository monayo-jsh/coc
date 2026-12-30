// 전투 기록 화면 공통 함수

function createElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text !== undefined && text !== null) element.textContent = text;
  return element;
}

function createStars(stars) {
  const element = createElement('span', 'stars');
  element.setAttribute('role', 'img');
  element.setAttribute('aria-label', `별 ${stars}개`);
  for (let i = 0; i < 3; i++) {
    element.appendChild(createElement('i', i < stars ? 'on' : '', '★'));
  }
  return element;
}

// 남은 시간 - 예) 5일 2시간, 9시간 22분, 3분
function formatRemainTime(time) {
  const minutes = Math.max(0, dayjs(time).diff(dayjs(), 'minute'));
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor(minutes % 1440 / 60);

  if (days) return `${days}일 ${hours}시간`;
  if (hours) return `${hours}시간 ${minutes % 60}분`;
  return `${minutes}분`;
}

// 라디오 탭 (options: [값, 이름] 목록)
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

// 게임에서 조회하는 동안 자리를 잡아 두는 클랜 카드
function createClanLoadingCard({ name }, league) {
  const card = createElement('article', 'clan-loading panel');
  card.setAttribute('aria-busy', true);
  const identity = createElement('div', 'identity');
  identity.appendChild(createElement('h2', 'name', name));
  if (league) identity.appendChild(createElement('div', 'meta', convLeagueName(league.name)));
  card.append(identity, createElement('span', 'loading-text', '불러오는 중'));
  return card;
}
