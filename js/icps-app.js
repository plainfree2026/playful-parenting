/**
 * ICPS 社会能力游戏 - 主应用逻辑
 * 基于默娜·B·舒尔博士《如何培养孩子的社会能力》
 * 
 * ICPS (Interpersonal Cognitive Problem Solving)
 * 人际认知问题解决法
 */

(function() {
  'use strict';

  // ====== State ======
  const state = {
    currentView: 'home',        // home | word-games | emotions | scenarios | scenario-detail | guide
    selectedAge: 'all',
    selectedScenario: null,
    currentStep: 0
  };

  // ====== DOM Cache ======
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);
  const content = () => $('#icps-content');

  // ====== Navigation ======
  function navigateTo(view, data) {
    state.currentView = view;
    if (data) Object.assign(state, data);

    // Scroll to top
    const c = content();
    if (c) c.scrollTop = 0;

    render(view);
  }

  function goBack() {
    if (state.currentView === 'scenario-detail') {
      navigateTo('scenarios');
    } else if (state.currentView === 'home') {
      // Go back to the main site
      window.location.href = 'index.html';
    } else {
      navigateTo('home');
    }
  }

  // ====== Render ======
  function render(view) {
    const c = content();
    if (!c) return;

    switch (view) {
      case 'home': renderHome(c); break;
      case 'word-games': renderWordGames(c); break;
      case 'emotions': renderEmotions(c); break;
      case 'scenarios': renderScenarios(c); break;
      case 'scenario-detail': renderScenarioDetail(c); break;
      case 'guide': renderGuide(c); break;
      default: renderHome(c);
    }
  }

  // ====== Home Page ======
  function renderHome(container) {
    const randomScenario = ICPS_DATA.scenarios[Math.floor(Math.random() * ICPS_DATA.scenarios.length)];

    container.innerHTML = `
      <div class="icps-hero">
        <div class="icps-hero-icon">🧠</div>
        <h1>社会能力小游戏</h1>
        <p>基于默娜·B·舒尔博士《如何培养孩子的社会能力》<br>用 ICPS 方法，帮孩子学会自己解决社交问题</p>
        <div class="icps-hero-tag">📖 3-14岁 · 对话式学习</div>
      </div>

      <div class="icps-modules">
        <div class="icps-module-card" onclick="ICPS_APP.navigateTo('word-games')">
          <div class="icps-module-icon" style="background:var(--icps-primary-light)">
            <span>🧩</span>
          </div>
          <div class="icps-module-info">
            <h3>字词游戏</h3>
            <p>6对关键概念词 · 是/不 · 和/或者 · 相同/不同 …… 打好思考基础</p>
          </div>
          <div class="icps-module-arrow">›</div>
        </div>

        <div class="icps-module-card" onclick="ICPS_APP.navigateTo('emotions')">
          <div class="icps-module-icon" style="background:var(--icps-warm-light)">
            <span>💖</span>
          </div>
          <div class="icps-module-info">
            <h3>情绪认知</h3>
            <p>12种情绪 · 开心/生气/沮丧/担心 …… 学会识别和表达感受</p>
          </div>
          <div class="icps-module-arrow">›</div>
        </div>

        <div class="icps-module-card" onclick="ICPS_APP.navigateTo('scenarios')">
          <div class="icps-module-icon" style="background:var(--icps-accent-light)">
            <span>🎭</span>
          </div>
          <div class="icps-module-info">
            <h3>社交情景练习</h3>
            <p>12个真实冲突场景 · 抢玩具/被排挤/作弊难题 …… 一起讨论解决办法</p>
          </div>
          <div class="icps-module-arrow">›</div>
        </div>

        <div class="icps-module-card" onclick="ICPS_APP.navigateTo('guide')">
          <div class="icps-module-icon" style="background:var(--icps-yellow-light)">
            <span>📘</span>
          </div>
          <div class="icps-module-info">
            <h3>给父母的话</h3>
            <p>ICPS 核心理念 · 对话技巧 · 你的任务是提问，不是给答案</p>
          </div>
          <div class="icps-module-arrow">›</div>
        </div>
      </div>

      <div class="icps-quote">
        <div class="quote-text">你的任务是提问题，不是给答案。</div>
        <div class="quote-author">— 默娜·B·舒尔博士</div>
      </div>

      <div class="icps-section-title">📌 ICPS 五步对话法</div>
      <div class="icps-flow-steps">
        ${ICPS_DATA.conversationFlow.steps.map(s => `
          <div class="icps-flow-step">
            <div class="fs-icon">${s.icon}</div>
            <div class="fs-content">
              <div class="fs-label">${s.label}</div>
              <div class="fs-desc">${s.purpose}</div>
              <div class="fs-question">💬 ${s.question}</div>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="icps-section-title">🎯 试试这个情景</div>
      <div class="icps-scenario-card" onclick="ICPS_APP.navigateTo('scenario-detail', {selectedScenario:'${randomScenario.id}'})">
        <div class="sc-age">${randomScenario.ageRange}岁</div>
        <div class="sc-title">${randomScenario.title}</div>
        <div class="sc-scene">${randomScenario.scene}</div>
        <div style="font-size:12px;color:var(--icps-primary);font-weight:500">试试 ICPS 对话 →</div>
      </div>

      <div style="height:20px"></div>
    `;
  }

  // ====== Word Games ======
  function renderWordGames(container) {
    container.innerHTML = `
      <div class="icps-section-title">🧩 字词游戏</div>
      <div class="icps-guide-section" style="padding:12px 14px">
        <div class="gs-intro" style="font-size:13px;margin-bottom:0;padding:0;background:transparent">
          在正式开始解决社交问题之前，先用这6对字词做游戏。这些是孩子思考和表达的工具，是 ICPS 方法的基础。
        </div>
      </div>
      <div class="icps-word-pairs">
        ${ICPS_DATA.wordPairs.map(wp => `
          <div class="icps-word-card" data-id="${wp.id}" onclick="ICPS_APP.toggleWordGames('${wp.id}')">
            <div class="wc-header">
              <div class="wc-emoji">${wp.emoji}</div>
              <div style="flex:1">
                <div class="wc-label">${wp.label}</div>
                <div class="wc-words">${wp.words.join('  ·  ')}</div>
              </div>
              <div style="font-size:20px;color:var(--icps-text-muted);transition:transform 0.3s" id="arrow-${wp.id}">▾</div>
            </div>
            <div class="wc-desc">${wp.description}</div>
            <div class="wc-games" id="games-${wp.id}">
              ${wp.games.map(g => `
                <div class="wc-game-item">
                  <div class="wc-game-name">${g.name}</div>
                  <div class="wc-game-scene">${g.scene}</div>
                  <div class="wc-game-how">${g.howTo}</div>
                  <div class="wc-game-tips">${g.tips}</div>
                </div>
              `).join('')}
            </div>
            <button class="wc-expand-btn" onclick="event.stopPropagation();ICPS_APP.toggleWordGames('${wp.id}')">
              查看玩法 ▾
            </button>
          </div>
        `).join('')}
      </div>
      <div style="height:20px"></div>
    `;
  }

  // ====== Emotions ======
  function renderEmotions(container) {
    let html = `
      <div class="icps-section-title">💖 情绪认知卡</div>
      <div class="icps-guide-section" style="padding:12px 14px">
        <div class="gs-intro" style="font-size:13px;margin-bottom:0;padding:0;background:transparent">
          认识情绪是解决社交问题的第一步。每天跟孩子一起指一指——"你现在是什么感受？"点击情绪卡可查看亲子对话示例。
        </div>
      </div>
      <div class="icps-emotions">
        ${ICPS_DATA.emotions.map(e => `
          <div class="icps-emotion-card" onclick="ICPS_APP.selectEmotion('${e.id}')" id="emo-${e.id}">
            <span class="ec-icon">${e.icon}</span>
            <span class="ec-label">${e.label}</span>
          </div>
        `).join('')}
      </div>
      <div id="emotion-tips" style="display:none"></div>
      <div style="height:20px"></div>
    `;
    container.innerHTML = html;
  }

  // ====== Scenarios List ======
  function renderScenarios(container) {
    let scenarios = ICPS_DATA.scenarios;
    if (state.selectedAge !== 'all') {
      scenarios = scenarios.filter(s => s.ageRange === state.selectedAge);
    }

    container.innerHTML = `
      <div class="icps-section-title">🎭 社交情景练习</div>
      <div class="icps-guide-section" style="padding:12px 14px">
        <div class="gs-intro" style="font-size:13px;margin-bottom:0;padding:0;background:transparent">
          用真实场景和孩子一起练习 ICPS 五步对话法。点击一个情景，按步骤引导孩子自己想出解决办法。
        </div>
      </div>
      <div class="icps-age-filter">
        <div class="icps-age-chip ${state.selectedAge === 'all' ? 'active' : ''}" onclick="ICPS_APP.filterScenarios('all')">全部</div>
        <div class="icps-age-chip ${state.selectedAge === '3-6' ? 'active' : ''}" onclick="ICPS_APP.filterScenarios('3-6')">3-6岁</div>
        <div class="icps-age-chip ${state.selectedAge === '6-9' ? 'active' : ''}" onclick="ICPS_APP.filterScenarios('6-9')">6-9岁</div>
        <div class="icps-age-chip ${state.selectedAge === '9-14' ? 'active' : ''}" onclick="ICPS_APP.filterScenarios('9-14')">9-14岁</div>
      </div>
      <div class="icps-scenarios">
        ${scenarios.length === 0
          ? '<div class="icps-empty"><div class="empty-icon">🔍</div><div class="empty-text">该年龄段暂时没有情景</div></div>'
          : scenarios.map(s => `
            <div class="icps-scenario-card" onclick="ICPS_APP.navigateTo('scenario-detail', {selectedScenario:'${s.id}', currentStep:0})">
              <div class="sc-age">${s.ageRange}岁</div>
              <div class="sc-title">${s.title}</div>
              <div class="sc-scene">${s.scene.substring(0, 60)}${s.scene.length > 60 ? '…' : ''}</div>
              <div style="font-size:12px;color:var(--icps-primary);font-weight:500;margin-top:4px">开始对话 →</div>
            </div>
          `).join('')
        }
      </div>
      <div style="height:20px"></div>
    `;
  }

  // ====== Scenario Detail ======
  function renderScenarioDetail(container) {
    const scenario = ICPS_DATA.scenarios.find(s => s.id === state.selectedScenario);
    if (!scenario) { renderScenarios(container); return; }

    const step = state.currentStep || 0;
    const steps = ICPS_DATA.conversationFlow.steps;
    const totalSteps = steps.length;
    const hasAlternatives = scenario.alternatives && scenario.alternatives.length > 0;

    let html = `
      <div class="icps-scenario-detail">
        <div class="sd-header">
          <div class="sd-age">${scenario.ageRange}岁 · ${scenario.characters.join('、')}</div>
          <div class="sd-title">${scenario.title}</div>
          <div class="sd-scene-box">📖 ${scenario.scene}</div>
        </div>

        <div class="icps-progress">
          ${steps.map((s, i) => `
            <div class="dot ${i < step ? 'done' : i === step ? 'active' : ''}"></div>
          `).join('')}
        </div>

        <div class="icps-dialogue">
          ${step < totalSteps ? `
            <div class="icps-dialogue-step icps-animate-in">
              <div class="ds-header">
                <span class="ds-icon">${steps[step].icon}</span>
                <span class="ds-label">${steps[step].label}</span>
              </div>
              <div class="ds-question">💬 ${steps[step].question}</div>
              <div class="ds-purpose">🎯 ${steps[step].purpose}</div>

              ${step === 3 && hasAlternatives ? `
                <div class="ds-alternatives">
                  <div class="ds-alt-title">💡 可以参考的思路：</div>
                  ${scenario.alternatives.map(a => `
                    <div class="ds-alt-item">${a}</div>
                  `).join('')}
                </div>
              ` : ''}

              ${step === 2 && hasAlternatives ? `
                <div class="ds-alternatives">
                  <div class="ds-alt-title">💡 引导孩子想更多的办法：</div>
                  ${scenario.alternatives.map(a => `
                    <div class="ds-alt-item">${a}</div>
                  `).join('')}
                </div>
              ` : ''}

              ${step >= 4 ? `
                <div style="margin-top:12px;background:var(--icps-accent-light);padding:12px;border-radius:8px">
                  <div style="font-size:13px;font-weight:500;margin-bottom:4px">✨ ${scenario.tips}</div>
                </div>
              ` : ''}
            </div>
          ` : `
            <div class="icps-bubble teacher icps-animate-in">
              <div class="bubble-label">👩‍🏫 对话完成！</div>
              <div class="bubble-text">你带着孩子走完了 ICPS 五步对话法。记住：<strong>过程比结果重要</strong>——孩子的思考习惯才是真正的收获。</div>
            </div>
            <div style="margin-top:12px;background:var(--icps-accent-light);padding:14px;border-radius:8px">
              <div style="font-size:13px;font-weight:500;margin-bottom:4px">💡 给父母的提醒</div>
              <div style="font-size:13px;color:var(--icps-text-secondary);line-height:1.6">${scenario.tips}</div>
            </div>
          `}
        </div>

        <div class="icps-btn-row">
          ${step > 0 ? `<button class="icps-btn icps-btn-secondary" onclick="ICPS_APP.prevStep()">← 上一步</button>` : ''}
          ${step < totalSteps
            ? `<button class="icps-btn icps-btn-primary" onclick="ICPS_APP.nextStep()">${step === totalSteps - 1 ? '✨ 完成对话' : '下一步 →'}</button>`
            : `<button class="icps-btn icps-btn-primary" onclick="ICPS_APP.navigateTo('scenarios')">🎭 再练一个</button>`
          }
        </div>

        ${step < totalSteps ? `
          <div style="margin-top:16px;font-size:12px;color:var(--icps-text-muted);line-height:1.5;padding:10px;background:var(--icps-card);border-radius:8px;border:1px solid var(--icps-border)">
            <strong>👩 对话小贴士：</strong> 问完问题后，<strong>等待</strong>孩子回答。不要急着给答案。如果孩子说"不知道"，可以问"如果你是小明，你会怎么做？"
          </div>
        ` : ''}
      </div>
      <div style="height:20px"></div>
    `;
    container.innerHTML = html;
  }

  // ====== Parent Guide ======
  function renderGuide(container) {
    const guide = ICPS_DATA.parentGuide;
    container.innerHTML = `
      <div class="icps-section-title">📘 给父母的话</div>
      <div class="icps-guide-section">
        <div class="gs-intro">${guide.intro}</div>
        <div class="icps-guide-points">
          ${guide.keyPoints.map(kp => `
            <div class="icps-guide-point">
              <div class="gp-icon">${kp.icon}</div>
              <div>
                <div class="gp-title">${kp.title}</div>
                <div class="gp-content">${kp.content}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="icps-section-title">📋 ICPS 五步对话法</div>
      <div class="icps-flow-steps">
        ${ICPS_DATA.conversationFlow.steps.map(s => `
          <div class="icps-flow-step">
            <div class="fs-icon">${s.icon}</div>
            <div class="fs-content">
              <div class="fs-label">${s.label}</div>
              <div class="fs-desc">${s.purpose}</div>
              <div class="fs-question">💬 ${s.question}</div>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="icps-quote">
        <div class="quote-text">孩子自己想到的办法，才能真正内化为他的能力。</div>
        <div class="quote-author">— 默娜·B·舒尔博士</div>
      </div>

      <div class="icps-guide-section">
        <div class="icps-subsection-title">⭐ 黄金法则</div>
        <div style="display:flex;flex-direction:column;gap:8px">
          ${ICPS_DATA.conversationFlow.goldenRules.map((r, i) => `
            <div style="display:flex;align-items:flex-start;gap:8px;padding:8px;background:var(--icps-bg);border-radius:6px">
              <span style="font-size:16px;flex-shrink:0;width:20px;text-align:center">${i+1}.</span>
              <span style="font-size:13px;color:var(--icps-text-secondary);line-height:1.5">${r}</span>
            </div>
          `).join('')}
        </div>
      </div>
      <div style="height:20px"></div>
    `;
  }

  // ====== Actions ======

  // Toggle word games sub-games
  window.ICPS_APP_TOGGLE = {};
  function toggleWordGames(id) {
    const gamesEl = document.getElementById('games-' + id);
    const arrowEl = document.getElementById('arrow-' + id);
    if (!gamesEl) return;

    const isOpen = gamesEl.classList.toggle('open');
    if (arrowEl) {
      arrowEl.style.transform = isOpen ? 'rotate(180deg)' : 'rotate(0deg)';
    }
  }

  // Select emotion
  function selectEmotion(id) {
    // Deselect all
    $$('.icps-emotion-card').forEach(c => c.classList.remove('selected'));
    // Select this one
    const card = document.getElementById('emo-' + id);
    if (card) card.classList.add('selected');

    const emotion = ICPS_DATA.emotions.find(e => e.id === id);
    if (!emotion) return;

    const tipsEl = document.getElementById('emotion-tips');
    if (!tipsEl) return;

    tipsEl.style.display = 'block';
    tipsEl.innerHTML = `
      <div class="icps-bubble teacher icps-animate-in">
        <div class="bubble-label">👩‍👧 试试这样跟孩子说</div>
        <div class="bubble-text">
          "你今天有没有感到 <strong>${emotion.label}</strong>？<br>
          什么时候会感到 ${emotion.label}？<br>
          你 ${emotion.label} 的时候，身体有什么感觉？<br>
          你觉得妈妈/爸爸什么时候会 ${emotion.label}？"
        </div>
      </div>
      <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">
        <span style="font-size:11px;background:var(--icps-primary-light);color:var(--icps-primary);padding:4px 10px;border-radius:10px">识别情绪</span>
        <span style="font-size:11px;background:var(--icps-accent-light);color:var(--icps-accent);padding:4px 10px;border-radius:10px">共情练习</span>
        <span style="font-size:11px;background:var(--icps-warm-light);color:var(--icps-warm);padding:4px 10px;border-radius:10px">日常聊天</span>
      </div>
    `;
  }

  // Filter scenarios by age
  function filterScenarios(age) {
    state.selectedAge = age;
    renderScenarios(content());
  }

  // Step navigation
  function nextStep() {
    const totalSteps = ICPS_DATA.conversationFlow.steps.length;
    if (state.currentStep < totalSteps) {
      state.currentStep++;
      renderScenarioDetail(content());
    }
  }

  function prevStep() {
    if (state.currentStep > 0) {
      state.currentStep--;
      renderScenarioDetail(content());
    }
  }

  // ====== Init ======
  function init() {
    navigateTo('home');
  }

  // Expose to window
  window.ICPS_APP = {
    navigateTo,
    goBack,
    toggleWordGames,
    selectEmotion,
    filterScenarios,
    nextStep,
    prevStep
  };

  // Initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
