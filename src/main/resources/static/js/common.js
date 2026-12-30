function renderPage(uri) {
  location.href = uri;
}

function newRenderPage(uri) {
  window.open(uri);
}

function launchAppWithOpenClanProfile(tag) {
  if (!confirm("게임을 실행하시겠습니까?")) {
    return;
  }

  location.href = `clashofclans://action=OpenClanProfile&tag=${tag}`;
}

function addClassDim(element) {
  element.classList.add('dim')
}
// 조회하는 동안 내용을 흐리게 하고 화면 가운데에 불러오는 중을 표시한다
function showPageLoading(dimSelector) {
  setTimeout(() => {
    document.querySelector(dimSelector).classList.add('opacity-01');
    if (document.querySelector('#page-loading')) return;

    // 흐려지는 영역 밖에 두어야 표시가 함께 흐려지지 않는다
    const loading = document.createElement('div');
    loading.id = 'page-loading';
    loading.className = 'loading-text';
    loading.textContent = '불러오는 중';
    document.body.appendChild(loading);
  }, 100)
}

function hidePageLoading(dimSelector) {
  setTimeout(() => {
    document.querySelector(dimSelector).classList.remove('opacity-01');
    document.querySelector('#page-loading')?.remove();
  }, 100)
}

// 조회하는 동안 표의 기존 행을 숨기고 불러오는 중을 표시한다
function showTableLoading(bodySelector) {
  const body = document.querySelector(bodySelector);
  if (body.querySelector('.loading-row')) return;

  const headerCells = [...body.closest('table').querySelector('tr').cells];
  const row = document.createElement('tr');
  row.className = 'loading-row';
  const cell = row.insertCell();
  cell.colSpan = headerCells.reduce((count, { colSpan }) => count + colSpan, 0);
  cell.innerHTML = '<div class="loading-text">불러오는 중</div>';
  body.prepend(row);
}

function hideTableLoading(bodySelector) {
  document.querySelector(`${bodySelector} > .loading-row`)?.remove();
}
