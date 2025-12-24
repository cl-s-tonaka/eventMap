// シンプルなルーティングと都道府県画面雛形
// hash routing: #/pref/JP13 など


// 都道府県コード→名称
const CODE_TO_PREF = {
  "JP01":"北海道","JP02":"青森県","JP03":"岩手県","JP04":"宮城県","JP05":"秋田県",
  "JP06":"山形県","JP07":"福島県","JP08":"茨城県","JP09":"栃木県","JP10":"群馬県",
  "JP11":"埼玉県","JP12":"千葉県","JP13":"東京都","JP14":"神奈川県","JP15":"新潟県",
  "JP16":"富山県","JP17":"石川県","JP18":"福井県","JP19":"山梨県","JP20":"長野県",
  "JP21":"岐阜県","JP22":"静岡県","JP23":"愛知県","JP24":"三重県","JP25":"滋賀県",
  "JP26":"京都府","JP27":"大阪府","JP28":"兵庫県","JP29":"奈良県","JP30":"和歌山県",
  "JP31":"鳥取県","JP32":"島根県","JP33":"岡山県","JP34":"広島県","JP35":"山口県",
  "JP36":"徳島県","JP37":"香川県","JP38":"愛媛県","JP39":"高知県","JP40":"福岡県",
  "JP41":"佐賀県","JP42":"長崎県","JP43":"熊本県","JP44":"大分県","JP45":"宮崎県",
  "JP46":"鹿児島県","JP47":"沖縄県",
};

// 地図画面描画
function renderMap() {
  document.getElementById('main').innerHTML = `
    <h1>都道府県クリック検知</h1>
    <div id="map"></div>
    <p id="out">クリックした都道府県: （まだ）</p>
  `;
  fetch('./japan.svg').then(res => res.text()).then(svgText => {
    document.querySelector('#map').innerHTML = svgText;
    const root = document.querySelector('#map svg');
    const out = document.querySelector('#out');
    root.addEventListener('click', (e) => {
      const withId = e.target.closest('[id]');
      if (!withId) return;
      const code = withId.id;
      out.textContent = `クリックした都道府県: ${CODE_TO_PREF[code] || code}`;
      location.hash = `/pref/${code}`;
    });
  });
}

// 都道府県画面描画

async function renderPref(prefCode) {
  const prefName = CODE_TO_PREF[prefCode] || prefCode;
  document.getElementById('main').innerHTML = `
    <button id="backBtn">← 地図に戻る</button>
    <h2>${prefName}（${prefCode}）のビラ一覧</h2>
    <div id="flyer-list">読み込み中...</div>
    <button id="addBtn">ビラを登録</button>
    <div id="flyer-form" style="display:none;margin:20px 0;"></div>
  `;
  document.getElementById('backBtn').onclick = () => { location.hash = ''; };

  // APIからビラ一覧取得
  let flyers = [];
  try {
    const res = await fetch(`http://localhost:3000/api/flyers?prefCode=${prefCode}`);
    if (res.ok) {
      flyers = await res.json();
    }
  } catch (e) {
    document.getElementById('flyer-list').innerHTML = 'API取得エラー';
    return;
  }
  flyers = flyers.sort((a, b) => b.likeCount - a.likeCount);
  const flyerList = document.getElementById('flyer-list');
  if (flyers.length === 0) {
    flyerList.innerHTML = 'ビラはまだありません。';
  } else {
    flyerList.innerHTML = `<table border="1" style="width:100%;max-width:600px;text-align:center;">
      <tr><th>順位</th><th>タイトル</th><th>いいね</th><th>作成日時</th></tr>
      ${flyers.map((f, i) => `
        <tr>
          <td>${i + 1}</td>
          <td>${f.title}</td>
          <td>
            <span id="like-count-${f.id}">${f.likeCount}</span>
            <button class="like-btn" data-id="${f.id}" style="margin-left:8px;">👍いいね</button>
          </td>
          <td>${new Date(f.createdAt).toLocaleString('ja-JP')}</td>
        </tr>
      `).join('')}
    </table>`;
    // Likeボタンイベント
    flyerList.querySelectorAll('.like-btn').forEach(btn => {
      btn.onclick = async () => {
        btn.disabled = true;
        const flyerId = btn.getAttribute('data-id');
        try {
          const res = await fetch('http://localhost:3000/api/flyers/like', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: flyerId })
          });
          if (res.ok) {
            const updated = await res.json();
            document.getElementById(`like-count-${flyerId}`).textContent = updated.likeCount;
            btn.disabled = false;
          } else {
            btn.textContent = 'エラー';
          }
        } catch {
          btn.textContent = 'APIエラー';
        }
      };
    });
  }

  // 登録ボタンでフォーム表示
  document.getElementById('addBtn').onclick = () => {
    const form = document.getElementById('flyer-form');
    form.style.display = 'block';
    form.innerHTML = `
      <h3>新規ビラ登録</h3>
      <form id="regForm">
        <input type="hidden" name="prefCode" value="${prefCode}">
        <div>タイトル（必須）<br><input name="title" required></div>
        <div>場所<br><input name="place"></div>
        <div>イベント期間<br><input name="eventPeriod"></div>
        <div>説明<br><textarea name="description"></textarea></div>
        <div>画像URL<br><input name="image"></div>
        <div>参考URL<br><input name="url"></div>
        <button type="submit">登録</button>
      </form>
    `;
    document.getElementById('regForm').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const flyer = {
        id: Date.now().toString(),
        prefCode: fd.get('prefCode'),
        title: fd.get('title'),
        place: fd.get('place'),
        eventPeriod: fd.get('eventPeriod'),
        description: fd.get('description'),
        image: fd.get('image'),
        url: fd.get('url'),
        likeCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      // API送信
      try {
        const res = await fetch('http://localhost:3000/api/flyers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(flyer)
        });
        if (res.ok) {
          form.innerHTML = '登録しました。';
          setTimeout(() => renderPref(prefCode), 1000);
        } else {
          form.innerHTML = '登録失敗';
        }
      } catch {
        form.innerHTML = 'APIエラー';
      }
    };
  };
}

function router() {
  const hash = location.hash.replace(/^#\/?/, '');
  if (hash.startsWith('pref/')) {
    const prefCode = hash.split('/')[1];
    renderPref(prefCode);
  } else {
    renderMap();
  }
}

window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', () => {
  document.body.innerHTML = '<div id="main"></div>';
  router();
});
