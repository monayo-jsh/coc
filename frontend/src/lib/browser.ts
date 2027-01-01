/** 화면 아래 가운데에 잠깐 표시하고, 이어서 누르면 새 알림으로 바꾼다 */
export function toastMessage(message: string) {
  document.querySelector('.toast-message')?.remove();
  const toast = document.createElement('div');
  toast.className = 'toast-message';
  toast.setAttribute('role', 'status');
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2000);
}

export async function copyClipboard(value: string, name = value) {
  if (window.isSecureContext && navigator.clipboard) {
    await navigator.clipboard.writeText(value);
  } else {
    // http 에서는 clipboard API 를 쓸 수 없다
    const textArea = document.createElement('textarea');
    textArea.value = value;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    textArea.remove();
  }
  toastMessage(`✓ ${name} 복사됨`);
}

export function openClanProfile(tag: string) {
  if (!confirm('게임을 실행하시겠습니까?')) return;
  location.href = `clashofclans://action=OpenClanProfile&tag=${tag}`;
}

/** 늦게 나타난 회전 아이콘도 먼저 돌던 것과 같은 각도로 돌게 한다 (common.css 의 loading-spin) */
export function syncSpinners() {
  document.addEventListener('animationstart', ({ animationName }) => {
    if (animationName !== 'loading-spin') return;
    for (const animation of document.getAnimations()) {
      if (animation instanceof CSSAnimation && animation.animationName === animationName) animation.startTime = 0;
    }
  });
}
