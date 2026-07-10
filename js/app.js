/**
 * 游戏力育儿 - 主应用逻辑
 * 基于李岩《游戏力》和科恩博士的 Playful Parenting 理论
 */

(function() {
  'use strict';

  // ====== 常量 ======
  const CATEGORY_EMOJIS = {
    connection: '🤝',
    emotion: '💖',
    confidence: '🌟',
    behavior: '🔄',
    social: '👥',
    release: '💨'
  };

  const CATEGORY_EMOJIS_LIGHT = {
    connection: '#FFE8E2',
    emotion: '#EDE8FF',
    confidence: '#E0F7F0',
    behavior: '#FEF3D1',
    social: '#E1F0FF',
    release: '#FFE8E2'
  };

  // ====== State ======
  const state = {
    currentPage: 'home',
    selectedAge: 'all',
    selectedCategory: 'all',
    favorites: JSON.parse(localStorage.getItem('playful_favorites') || '[]'),
    currentGame: null
  };

  // ====== DOM Cache ======
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  // ====== Navigation ======
  function initNavigation() {
    const navItems = $$('.nav-item');
    navItems.forEach(item => {
      item.addEventListener('click', () => {
        const page = item.dataset.page;
        navigateTo(page);
      });
    });
  }

  function navigateTo(page) {
    state.currentPage = page;
    // Update URL hash (WeChat deep linking)
    if (page === 'home') {
      history.replaceState(null, '', window.location.pathname);
    } else {
      history.replaceState(null, '', '#' + page);
    }
    // Update nav
    $$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.page === page));
    // Update pages
    $$('.page').forEach(p => p.classList.toggle('active', p.id === page + '-page'));
    // Scroll to top
    const main = $('.main-content');
    if (main) main.scrollTop = 0;

    // Render page
    switch (page) {
      case 'home': renderHome(); break;
      case 'category': renderCategory(); break;
      case 'favorites': renderFavorites(); break;
      case 'tips': renderTips(); break;
    }
  }

  // ====== Color helpers ======
function adjustColor(hex, amount) {
  // Darken or lighten a hex color
  let r = parseInt(hex.slice(1,3), 16);
  let g = parseInt(hex.slice(3,5), 16);
  let b = parseInt(hex.slice(5,7), 16);
  r = Math.max(0, Math.min(255, r + amount));
  g = Math.max(0, Math.min(255, g + amount));
  b = Math.max(0, Math.min(255, b + amount));
  return '#' + [r,g,b].map(c => c.toString(16).padStart(2,'0')).join('');
}

// ====== Category emoji helper ======
  function getGameEmoji(category) {
    return CATEGORY_EMOJIS[category] || '🎮';
  }

  function getGameBgColor(category) {
    return CATEGORY_EMOJIS_LIGHT[category] || '#F0ECEA';
  }

  function getCategoryColor(categoryId) {
    const cat = getCategoryInfo(categoryId);
    return cat ? cat.color : '#FF7E67';
  }

  // ====== Render Functions ======

  // Home Page
  function renderHome() {
    const container = $('#home-page .home-content');
    if (!container) return;

    const dailyGame = getDailyGame();
    const catEmoji = getGameEmoji(dailyGame.category);
    const catInfo = getCategoryInfo(dailyGame.category);
    const ageLabel = `${dailyGame.ageMin}-${dailyGame.ageMax}岁`;

    let html = '';

    // Daily Banner
    html += `
      <div class="daily-banner" onclick="APP.openGame('${dailyGame.id}')">
        <div class="daily-label">🌟 今日推荐</div>
        <div class="daily-title">${catEmoji} ${dailyGame.name}</div>
        <div class="daily-desc">${dailyGame.description}</div>
        <div class="daily-meta">
          <span>👶 ${ageLabel}</span>
          <span>⏱ ${dailyGame.time}</span>
          <span>${catInfo ? catInfo.icon : '📂'} ${catInfo ? catInfo.label : ''}</span>
        </div>
        <div class="daily-arrow">→</div>
      </div>`;

    // Age Filter
    html += `<div class="age-filter" id="age-filter">`;
    html += `<div class="age-chip ${state.selectedAge === 'all' ? 'active' : ''}" data-age="all">全部</div>`;
    GAMES_DATA.ageGroups.forEach(g => {
      html += `<div class="age-chip ${state.selectedAge === g.id ? 'active' : ''}" data-age="${g.id}">${g.icon} ${g.label}</div>`;
    });
    html += `</div>`;

    // Categories
    html += `<div class="section-title"><h2>游戏分类</h2></div>`;
    html += `<div class="category-grid">`;
    GAMES_DATA.categories.forEach(cat => {
      html += `<div class="cat-card" onclick="APP.navigateToCategory('${cat.id}')" style="border-top: 3px solid ${cat.color}">
        <span class="cat-icon">${cat.icon}</span>
        <span class="cat-label">${cat.label}</span>
      </div>`;
    });
    html += `</div>`;

    // ICPS Entry
    html += `
      <div class="icps-home-entry" onclick="location.href='icps.html'">
        <div class="icps-entry-icon">🧠</div>
        <div class="icps-entry-info">
          <div class="icps-entry-title">社会能力小游戏</div>
          <div class="icps-entry-desc">基于《如何培养孩子的社会能力》· ICPS 方法</div>
        </div>
        <div class="icps-entry-arrow">→</div>
      </div>`;

    // Featured Games
    let filteredGames = state.selectedAge === 'all'
      ? getAllGames()
      : getGamesByAge(state.selectedAge);
    filteredGames = filteredGames.slice(0, 6);

    html += `<div class="section-title"><h2>${state.selectedAge === 'all' ? '最近浏览' : GAMES_DATA.ageGroups.find(a => a.id === state.selectedAge)?.label + '游戏'}</h2>
      <button class="see-all" onclick="APP.navigateTo('category')">查看全部</button></div>`;
    html += `<div class="game-list">`;
    filteredGames.forEach(game => {
      const bgColor = getGameBgColor(game.category);
      html += renderGameCard(game, bgColor);
    });
    html += `</div>`;

    container.innerHTML = html;

    // Age filter events
    container.querySelectorAll('.age-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        state.selectedAge = chip.dataset.age;
        renderHome();
      });
    });
  }

  // Game Card
  function renderGameCard(game, bgColor) {
    const catInfo = getCategoryInfo(game.category);
    const scenePreview = game.scene ? game.scene.substring(0, 20) + '...' : '';
    const catColor = catInfo ? catInfo.color : '#FF7E67';
    return `<div class="game-card" onclick="APP.openGame('${game.id}')">
      <div class="game-thumb" style="background: linear-gradient(135deg, ${catColor}, ${catColor}dd)">
        <div class="thumb-emoji">${getGameEmoji(game.category)}</div>
        <div class="thumb-dot"></div>
        <div class="thumb-dot"></div>
      </div>
      <div class="game-info">
        <div class="game-name">${game.name}</div>
        <div class="game-meta">
          <span>👶 ${game.ageMin}-${game.ageMax}岁</span>
          <span>⏱ ${game.time}</span>
          ${catInfo ? `<span>${catInfo.icon}</span>` : ''}
        </div>
        ${game.scene ? `<div class="game-preview">${scenePreview}</div>` : ''}
      </div>
      <div class="game-arrow">›</div>
    </div>`;
  }

  // Category Page
  function renderCategory() {
    const container = $('#category-page .category-content');
    if (!container) return;

    let html = '';
    html += `<div class="cat-page-header">
      <div class="cat-title">🎮 游戏大全</div>
      <div class="cat-desc">按分类浏览，找到适合你和孩子的游戏</div>
    </div>`;

    // Category tabs
    html += `<div class="cat-tabs" id="cat-tabs">`;
    html += `<div class="cat-tab ${state.selectedCategory === 'all' ? 'active' : ''}" data-cat="all">全部</div>`;
    GAMES_DATA.categories.forEach(cat => {
      html += `<div class="cat-tab ${state.selectedCategory === cat.id ? 'active' : ''}" data-cat="${cat.id}">${cat.icon} ${cat.label}</div>`;
    });
    html += `</div>`;

    // Age filter
    html += `<div class="age-filter" id="cat-age-filter">`;
    html += `<div class="age-chip ${state.selectedAge === 'all' ? 'active' : ''}" data-age="all">全部年龄</div>`;
    GAMES_DATA.ageGroups.forEach(g => {
      html += `<div class="age-chip ${state.selectedAge === g.id ? 'active' : ''}" data-age="${g.id}">${g.icon} ${g.label}</div>`;
    });
    html += `</div>`;

    // Game count
    let games = getGamesByAgeAndCategory(state.selectedAge, state.selectedCategory);
    html += `<div style="font-size:13px;color:var(--text-muted);margin-bottom:12px;">共 ${games.length} 个游戏</div>`;

    // Game list
    html += `<div class="game-list">`;
    if (games.length === 0) {
      html += `<div class="empty-state">
        <div class="empty-icon">🔍</div>
        <div class="empty-title">没有找到游戏</div>
        <div class="empty-desc">试试其他分类或年龄段</div>
      </div>`;
    } else {
      games.forEach(game => {
        const bgColor = getGameBgColor(game.category);
        html += renderGameCard(game, bgColor);
      });
    }
    html += `</div>`;

    container.innerHTML = html;

    // Category tab events
    container.querySelectorAll('#cat-tabs .cat-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        state.selectedCategory = tab.dataset.cat;
        renderCategory();
      });
    });

    // Age filter events
    container.querySelectorAll('#cat-age-filter .age-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        state.selectedAge = chip.dataset.age;
        renderCategory();
      });
    });
  }

  // Game Detail
  function openGame(gameId) {
    const game = getAllGames().find(g => g.id === gameId);
    if (!game) return;

    state.currentGame = game;
    const catInfo = getCategoryInfo(game.category);
    const isFav = state.favorites.includes(game.id);
    const ageLabel = `${game.ageMin}-${game.ageMax}岁`;
    const isDailyRecommended = game.daily;

    const detail = $('#game-detail');
    if (!detail) return;

    let html = '';

    // Header
    html += `<div class="detail-header">
      <button class="back-btn" onclick="APP.closeGame()">←</button>
      <div class="detail-title">${game.name}</div>
      <button class="back-btn" onclick="APP.shareGame()" style="font-size:16px;">📤</button>
    </div>`;

    // Body
    html += `<div class="detail-body">`;

    // Hero Image (v2.0 参考图片)
    const catColor = catInfo ? catInfo.color : '#FF7E67';
    html += `<div class="detail-hero-image" style="background: linear-gradient(135deg, ${catColor}, ${adjustColor(catColor, -30)})">
      <div class="hi-dot"></div>
      <div class="hi-dot"></div>
      <div class="hi-dot"></div>
      <div class="hi-dot"></div>
      <div class="hi-emoji">${getGameEmoji(game.category)}</div>
      <div class="hi-scene">${game.scene || game.description}</div>
      <div class="hi-scene-sub">
        <span class="hi-badge">👶 ${ageLabel}</span>
        <span class="hi-badge">⏱ ${game.time}</span>
        ${isDailyRecommended ? '<span class="hi-badge">📅 每日推荐</span>' : ''}
        <span class="hi-badge">${catInfo?.icon} ${catInfo?.label}</span>
      </div>
    </div>`;

    // Materials
    if (game.materials && game.materials !== '无需材料') {
      html += `<div class="detail-section">
        <div class="section-label">🧰 所需材料</div>
        <div class="section-desc">${game.materials}</div>
      </div>`;
    } else if (game.materials === '无需材料') {
      html += `<div class="detail-section">
        <div class="section-label">🧰 所需材料</div>
        <div class="section-desc" style="color:var(--accent-green);">✅ 无需任何材料，随时可以开始</div>
      </div>`;
    }

    // Description
    html += `<div class="detail-section">
      <div class="section-label">📖 游戏说明</div>
      <div class="section-desc">${game.description}</div>
    </div>`;

    // Steps
    html += `<div class="detail-section">
      <div class="section-label">📝 玩法步骤</div>
      <div class="step-list">`;
    game.steps.forEach(step => {
      html += `<div class="step-item">${step}</div>`;
    });
    html += `</div></div>`;

    // Tips
    html += `<div class="tips-box">
      <div class="section-label">💡 父母锦囊</div>
      <div class="tips-text">${game.tips}</div>
    </div>`;

    // Benefits
    html += `<div class="detail-section">
      <div class="section-label">✨ 游戏价值</div>
      <div class="benefits-list">`;
    game.benefits.forEach(b => {
      html += `<span class="benefit-item">✓ ${b}</span>`;
    });
    html += `</div></div>`;

    // Favorite button
    html += `<button class="fav-btn ${isFav ? 'active' : ''}" onclick="APP.toggleFavorite('${game.id}')">
      ${isFav ? '❤️ 已收藏' : '🤍 收藏游戏'}
    </button>`;

    // Related games
    const related = getRelatedGames(game.id);
    if (related.length > 0) {
      html += `<div style="margin-top:20px;">
        <div class="section-label" style="margin-bottom:10px;">🔗 相关游戏推荐</div>
        <div class="game-list">`;
      related.forEach(rg => {
        html += renderGameCard(rg, getGameBgColor(rg.category));
      });
      html += `</div></div>`;
    }

    html += `</div>`; // end body

    detail.innerHTML = html;
    detail.classList.add('open');

    // Related game clicks are handled via inline onclick from renderGameCard
    
  }

  function closeGame() {
    const detail = $('#game-detail');
    if (detail) {
      detail.classList.remove('open');
      state.currentGame = null;
    }
  }

  // ====== Favorites ======
  function renderFavorites() {
    const container = $('#favorites-page .favorites-content');
    if (!container) return;

    let html = '';
    html += `<div class="tips-page-header">
      <div class="tips-title">❤️ 我的收藏</div>
      <div class="tips-desc">你收藏的游戏，随时可以查看</div>
    </div>`;

    const favGames = getAllGames().filter(g => state.favorites.includes(g.id));

    if (favGames.length === 0) {
      html += `<div class="empty-state">
        <div class="empty-icon">❤️</div>
        <div class="empty-title">还没有收藏</div>
        <div class="empty-desc">浏览游戏时点击"收藏"按钮，<br>喜欢的游戏就会出现在这里</div>
      </div>`;
    } else {
      html += `<div style="font-size:13px;color:var(--text-muted);margin-bottom:12px;">共 ${favGames.length} 个收藏</div>`;
      html += `<div class="game-list">`;
      favGames.forEach(game => {
        html += renderGameCard(game, getGameBgColor(game.category));
      });
      html += `</div>`;
    }

    container.innerHTML = html;
  }

  function toggleFavorite(gameId) {
    const idx = state.favorites.indexOf(gameId);
    if (idx > -1) {
      state.favorites.splice(idx, 1);
    } else {
      state.favorites.push(gameId);
    }
    localStorage.setItem('playful_favorites', JSON.stringify(state.favorites));

    // Update UI if detail is open
    const detail = $('#game-detail');
    if (detail && detail.classList.contains('open')) {
      const favBtn = detail.querySelector('.fav-btn');
      if (favBtn) {
        const isFav = state.favorites.includes(gameId);
        favBtn.classList.toggle('active', isFav);
        favBtn.innerHTML = isFav ? '❤️ 已收藏' : '🤍 收藏游戏';
      }
    }

    // Update favorites page if it's active
    if (state.currentPage === 'favorites') {
      renderFavorites();
    }
  }

  // ====== Share ======
  function shareGame() {
    if (!state.currentGame) return;
    const game = state.currentGame;
    const text = `🎮 游戏力推荐：${game.name}\n👶 ${game.ageMin}-${game.ageMax}岁 | ⏱ ${game.time}\n${game.description}\n\n——来自「游戏力育儿」小程序`;
    if (navigator.share) {
      navigator.share({ title: game.name, text: text }).catch(() => {});
    } else {
      // Fallback: copy to clipboard
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      showToast('已复制到剪贴板 📋');
    }
  }

  // ====== Tips Page ======
  function renderTips() {
    const container = $('#tips-page .tips-content');
    if (!container) return;

    let html = '';
    html += `<div class="tips-page-header">
      <div class="tips-title">📚 父母锦囊</div>
      <div class="tips-desc">游戏力育儿理念与实践技巧</div>
    </div>`;

    html += `<div class="tips-list">`;
    GAMES_DATA.parentTips.forEach(tip => {
      const preview = tip.content.length > 80 ? tip.content.substring(0, 80) + '...' : tip.content;
      html += `<div class="tip-article" onclick="APP.expandTip(this)">
        <div class="tip-header">
          <div class="tip-icon">${tip.icon}</div>
          <div class="tip-title">${tip.title}</div>
        </div>
        <div class="tip-preview">${preview}</div>
        <div class="tip-full" style="display:none;font-size:13px;color:var(--text-secondary);line-height:1.6;margin-top:8px;">${tip.content}</div>
      </div>`;
    });
    html += `</div>`;

    container.innerHTML = html;
  }

  function expandTip(el) {
    const preview = el.querySelector('.tip-preview');
    const full = el.querySelector('.tip-full');
    if (full && preview) {
      const isExpanded = full.style.display === 'block';
      full.style.display = isExpanded ? 'none' : 'block';
      preview.style.display = isExpanded ? '-webkit-box' : 'none';
    }
  }

  // ====== Search ======
  function initSearch() {
    const searchBtn = $('#search-btn');
    const searchOverlay = $('#search-overlay');
    const searchInput = $('#search-input');
    const searchCancel = $('#search-cancel');
    const searchResults = $('#search-results');

    if (!searchBtn || !searchOverlay) return;

    searchBtn.addEventListener('click', () => {
      searchOverlay.classList.add('open');
      searchInput.value = '';
      searchResults.innerHTML = '<div class="empty-state"><div class="empty-icon">🔍</div><div class="empty-title">搜索游戏</div><div class="empty-desc">输入游戏名称或关键词<br>如"情绪""自信""联结"</div></div>';
      setTimeout(() => searchInput.focus(), 200);
    });

    searchCancel.addEventListener('click', () => {
      searchOverlay.classList.remove('open');
    });

    // Debounced search
    let searchTimer;
    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        const q = searchInput.value.trim();
        if (q.length < 1) {
          searchResults.innerHTML = '<div class="empty-state"><div class="empty-icon">🔍</div><div class="empty-title">输入关键词</div><div class="empty-desc">试试"情绪""自信""联结""愤怒"</div></div>';
          return;
        }
        const results = searchGames(q);
        if (results.length === 0) {
          searchResults.innerHTML = `<div class="empty-state"><div class="empty-icon">🔍</div><div class="empty-title">没有找到"${q}"</div><div class="empty-desc">试试其他关键词</div></div>`;
        } else {
          let html = `<div style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">找到 ${results.length} 个游戏</div>
            <div class="game-list">`;
          results.forEach(game => {
            html += renderGameCard(game, getGameBgColor(game.category));
          });
          html += `</div>`;
          searchResults.innerHTML = html;
        }
      }, 200);
    });

    // Close search on escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') searchOverlay.classList.remove('open');
    });
  }

  // ====== Toast ======
  let toastTimer;

  function showToast(msg) {
    let toast = $('#toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.style.cssText = `
        position: fixed; bottom: 100px; left: 50%; transform: translateX(-50%);
        background: #2D3436; color: white; padding: 10px 20px;
        border-radius: 20px; font-size: 14px; z-index: 999;
        opacity: 0; transition: opacity 0.3s;
        max-width: 80%; text-align: center; pointer-events: none;
        max-width: 480px;
      `;
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.style.opacity = '1';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.style.opacity = '0'; }, 2000);
  }

  // ====== Init ======
  function init() {
    initNavigation();
    initSearch();

    // Check URL hash for deep linking
    var hash = window.location.hash.replace('#', '');
    var validPages = {home:1, category:1, favorites:1, tips:1};
    if (hash && validPages[hash]) {
      navigateTo(hash);
    } else {
      // Default to home
      navigateTo('home');
    }

    // Listen for hash changes (back/forward)
    window.addEventListener('hashchange', function() {
      var h = window.location.hash.replace('#', '') || 'home';
      if (validPages[h] && h !== state.currentPage) {
        navigateTo(h);
      }
    });

    // Expose to window for inline onclick
    window.APP = {
      navigateTo,
      navigateToCategory: (catId) => {
        state.selectedCategory = catId;
        navigateTo('category');
      },
      openGame,
      closeGame,
      toggleFavorite,
      shareGame,
      expandTip,
      showToast
    };
  }

  // Wait for DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
