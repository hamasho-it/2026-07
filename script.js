// カサピタ アプリ共通 JavaScript
document.addEventListener('DOMContentLoaded', () => {
    const LOCATION_PERM_KEY = 'kasapita_location_permission';

    // 位置情報「常に許可」モーダルの生成・表示制御
    const appContainer = document.querySelector('.app-container');
    let locationModal = null;

    function createLocationModal() {
        if (!appContainer || document.getElementById('location-permission-modal')) return;

        const backdrop = document.createElement('div');
        backdrop.id = 'location-permission-modal';
        backdrop.className = 'location-modal-backdrop';
        backdrop.innerHTML = `
            <div class="location-modal" role="dialog" aria-modal="true" aria-labelledby="loc-modal-title">
                <div class="location-modal-icon">
                    <span class="material-symbols-rounded">my_location</span>
                </div>
                <div id="loc-modal-title" class="location-modal-title">
                    位置情報を「常に許可」にしてください
                </div>
                <div class="location-modal-desc">
                    <strong>【なぜ「常に許可」が必要？】</strong><br>
                    お店を出てスマホをポケットに入れたまま（画面オフ中）でも、<strong>お店から離れたことを自動検知して置き忘れ通知を出すため</strong>にバックグラウンド位置情報を使用します。
                </div>
                <div class="location-os-dialog">
                    <button type="button" class="location-os-option is-recommended" data-perm="always">
                        ★ 常に許可（推奨・置き忘れ防止ON）
                    </button>
                    <button type="button" class="location-os-option" data-perm="while_using">
                        Appの使用中は許可（画面オフ時は通知不可）
                    </button>
                    <button type="button" class="location-os-option" data-perm="deny" style="color: #D9534F;">
                        許可しない
                    </button>
                </div>
                <p id="loc-modal-feedback" style="font-size: 13px; color: var(--color-danger); min-height: 20px; font-weight: bold;"></p>
            </div>
        `;
        appContainer.appendChild(backdrop);
        locationModal = backdrop;

        backdrop.querySelectorAll('.location-os-option').forEach(btn => {
            btn.addEventListener('click', () => {
                const choice = btn.getAttribute('data-perm');
                const feedbackEl = document.getElementById('loc-modal-feedback');

                if (choice === 'always') {
                    localStorage.setItem(LOCATION_PERM_KEY, 'always');
                    if ('geolocation' in navigator) {
                        navigator.geolocation.getCurrentPosition(
                            () => {},
                            () => {},
                            { enableHighAccuracy: true, timeout: 4000 }
                        );
                    }
                    backdrop.classList.remove('is-open');
                    updateLocationStatusUI();
                } else {
                    localStorage.setItem(LOCATION_PERM_KEY, choice);
                    if (feedbackEl) {
                        feedbackEl.textContent = '※退店時の自動通知を受け取るには「常に許可」を選択してください。';
                    }
                    updateLocationStatusUI();
                }
            });
        });
    }

    function openLocationModal() {
        createLocationModal();
        if (locationModal) {
            const feedbackEl = document.getElementById('loc-modal-feedback');
            if (feedbackEl) feedbackEl.textContent = '';
            locationModal.classList.add('is-open');
        }
    }

    function updateLocationStatusUI() {
        const status = localStorage.getItem(LOCATION_PERM_KEY);
        const isAlways = status === 'always';

        document.querySelectorAll('.js-location-status-badge').forEach(badge => {
            if (isAlways) {
                badge.classList.remove('is-warning');
                badge.innerHTML = '<span class="material-symbols-rounded" style="font-size:16px;">verified_user</span>位置情報：常に許可（バックグラウンド検知ON）';
            } else {
                badge.classList.add('is-warning');
                badge.innerHTML = '<span class="material-symbols-rounded" style="font-size:16px;">warning</span>位置情報：未設定（タップして「常に許可」にする）';
            }
        });

        const radioAlways = document.getElementById('loc-perm-always');
        const radioWhile = document.getElementById('loc-perm-while');
        if (radioAlways && radioWhile) {
            radioAlways.checked = isAlways;
            radioWhile.checked = !isAlways;
        }
    }

    const currentPath = window.location.pathname;
    const isIndexPage = currentPath.endsWith('index.html') || currentPath.endsWith('/');
    if (!isIndexPage && localStorage.getItem(LOCATION_PERM_KEY) !== 'always') {
        openLocationModal();
    }

    document.querySelectorAll('.js-open-location-modal').forEach(el => {
        el.addEventListener('click', (e) => {
            e.preventDefault();
            openLocationModal();
        });
    });

    const radioAlways = document.getElementById('loc-perm-always');
    const radioWhile = document.getElementById('loc-perm-while');
    if (radioAlways) {
        radioAlways.addEventListener('change', () => {
            if (radioAlways.checked) {
                localStorage.setItem(LOCATION_PERM_KEY, 'always');
                updateLocationStatusUI();
                alert('位置情報を「常に許可」に設定しました。退店時に自動で置き忘れをお知らせします。');
            }
        });
    }
    if (radioWhile) {
        radioWhile.addEventListener('change', () => {
            if (radioWhile.checked) {
                localStorage.setItem(LOCATION_PERM_KEY, 'while_using');
                updateLocationStatusUI();
                openLocationModal();
            }
        });
    }

    updateLocationStatusUI();

    // 履歴削除ボタン機能
    const btnDeleteHistory = document.getElementById('btn-delete-history');
    if (btnDeleteHistory) {
        btnDeleteHistory.addEventListener('click', () => {
            const historyList = document.getElementById('history-list');
            if (historyList) {
                historyList.innerHTML = '<p style="text-align:center; padding: 20px; color: var(--color-text-sub); font-size: 16px;">履歴はありません</p>';
                alert('履歴を削除しました。');
            }
        });
    }

    // フォーム送信のイベント処理
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const action = form.getAttribute('action');
            if (action) {
                window.location.href = action;
            } else {
                alert('送信を完了しました。');
            }
        });
    });
});
