/* ═══════════════════════════════════════════════════════════
   AI PARALLEL UNIVERSE GENERATOR – APP ENGINE
   Prediction Engine, Charts, Animations, Interactivity
   ═══════════════════════════════════════════════════════════ */

(() => {
    'use strict';

    // ══════════════════════════════════════
    // DOM REFERENCES
    // ══════════════════════════════════════
    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => document.querySelectorAll(sel);

    const introOverlay = $('#intro-overlay');
    const enterBtn = $('#enter-btn');
    const app = $('#app');
    const headerStatus = $('#header-status');
    const resetBtn = $('#reset-btn');

    const studySlider = $('#study-hours');
    const studyVal = $('#study-hours-val');
    const riskSlider = $('#risk-level');
    const riskVal = $('#risk-level-val');
    const careerSelect = $('#career-path');
    const goalSelect = $('#goal-focus');

    const generateBtn = $('#generate-btn');
    const placeholderState = $('#placeholder-state');
    const generatedResults = $('#generated-results');

    let growthChart = null;
    let radarChart = null;
    let riskRewardChart = null;
    let generatedData = null;

    // ══════════════════════════════════════
    // PARTICLES
    // ══════════════════════════════════════
    function createIntroParticles() {
        const container = $('#intro-particles');
        for (let i = 0; i < 50; i++) {
            const p = document.createElement('div');
            p.className = 'particle';
            p.style.left = Math.random() * 100 + '%';
            p.style.animationDuration = (4 + Math.random() * 6) + 's';
            p.style.animationDelay = Math.random() * 5 + 's';
            p.style.width = p.style.height = (2 + Math.random() * 3) + 'px';
            container.appendChild(p);
        }
    }

    function createBgParticles() {
        const container = $('#bg-particles');
        for (let i = 0; i < 30; i++) {
            const p = document.createElement('div');
            p.className = 'particle-bg';
            p.style.left = Math.random() * 100 + '%';
            p.style.top = Math.random() * 100 + '%';
            p.style.setProperty('--dx', (Math.random() * 200 - 100) + 'px');
            p.style.setProperty('--dy', (Math.random() * 200 - 100) + 'px');
            p.style.animationDuration = (8 + Math.random() * 12) + 's';
            p.style.animationDelay = Math.random() * 8 + 's';
            container.appendChild(p);
        }
    }

    // ══════════════════════════════════════
    // INTRO SCREEN
    // ══════════════════════════════════════
    function handleEnter() {
        introOverlay.classList.add('fade-out');
        setTimeout(() => {
            introOverlay.style.display = 'none';
            app.classList.remove('hidden');
            createBgParticles();
        }, 800);
    }

    // ══════════════════════════════════════
    // INPUT CONTROLS
    // ══════════════════════════════════════
    function updateSliderDisplay() {
        studyVal.textContent = studySlider.value + ' hrs';
        riskVal.textContent = riskSlider.value + ' / 10';
    }

    function getInputValues() {
        return {
            studyHours: parseInt(studySlider.value),
            career: careerSelect.value,
            riskLevel: parseInt(riskSlider.value),
            learningSpeed: document.querySelector('input[name="learning"]:checked')?.value || 'medium',
            lifestyle: document.querySelector('input[name="lifestyle"]:checked')?.value || 'balanced',
            goal: goalSelect.value,
        };
    }

    // Quick Scenario Presets
    const PRESETS = {
        hustler: { study: 10, career: 'tech', risk: 8, learning: 'fast', lifestyle: 'work', goal: 'wealth' },
        balanced: { study: 6, career: 'business', risk: 5, learning: 'medium', lifestyle: 'balanced', goal: 'happiness' },
        creative: { study: 5, career: 'arts', risk: 7, learning: 'medium', lifestyle: 'balanced', goal: 'innovation' },
        scholar: { study: 10, career: 'research', risk: 3, learning: 'fast', lifestyle: 'work', goal: 'mastery' },
        entrepreneur: { study: 7, career: 'business', risk: 9, learning: 'fast', lifestyle: 'work', goal: 'wealth' },
        explorer: { study: 4, career: 'arts', risk: 6, learning: 'slow', lifestyle: 'leisure', goal: 'happiness' },
    };

    function applyPreset(name) {
        const p = PRESETS[name];
        if (!p) return;
        studySlider.value = p.study;
        careerSelect.value = p.career;
        riskSlider.value = p.risk;
        goalSelect.value = p.goal;
        document.querySelectorAll('input[name="learning"]').forEach(r => { r.checked = r.value === p.learning; });
        document.querySelectorAll('input[name="lifestyle"]').forEach(r => { r.checked = r.value === p.lifestyle; });
        updateSliderDisplay();
        $$('.scenario-btn').forEach(b => b.classList.toggle('active', b.dataset.scenario === name));
    }

    // ══════════════════════════════════════
    // AI PREDICTION ENGINE
    // ══════════════════════════════════════
    const CAREER_MULTIPLIERS = {
        tech:     { skill: 1.3, career: 1.25, stress: 1.1, productivity: 1.2, baseSuccess: 72 },
        medical:  { skill: 1.2, career: 1.3,  stress: 1.3, productivity: 1.15, baseSuccess: 68 },
        arts:     { skill: 1.1, career: 0.9,  stress: 0.8, productivity: 1.0, baseSuccess: 55 },
        business: { skill: 1.0, career: 1.35, stress: 1.2, productivity: 1.25, baseSuccess: 65 },
        research: { skill: 1.35, career: 1.0, stress: 1.0, productivity: 1.1, baseSuccess: 60 },
    };

    const LEARNING_MULTIPLIERS = { slow: 0.7, medium: 1.0, fast: 1.4 };
    const LIFESTYLE_EFFECTS = {
        work:     { stressMod: 1.3, productivityMod: 1.3, skillMod: 1.15, happinessMod: 0.7 },
        balanced: { stressMod: 1.0, productivityMod: 1.0, skillMod: 1.0,  happinessMod: 1.0 },
        leisure:  { stressMod: 0.6, productivityMod: 0.7, skillMod: 0.8,  happinessMod: 1.4 },
    };

    const GOAL_BOOSTS = {
        wealth:     { career: 1.2, skill: 0.9, stress: 1.1 },
        impact:     { career: 1.0, skill: 1.1, stress: 0.9 },
        mastery:    { career: 0.9, skill: 1.3, stress: 1.0 },
        happiness:  { career: 0.8, skill: 0.9, stress: 0.7 },
        innovation: { career: 1.1, skill: 1.2, stress: 1.0 },
    };

    const NARRATIVES = {
        tech: {
            alpha: "In this universe, you become a leading AI engineer, founding a tech startup that disrupts the industry. Your relentless drive and early investments in skill pay off exponentially.",
            beta: "You build a solid career in software engineering at a major tech company. Steady growth, good income, and consistent skill development define your journey.",
            gamma: "You take a cautious approach, working as a reliable developer. While success is modest, stability and low stress keep you grounded.",
        },
        medical: {
            alpha: "You become a pioneering surgeon, publishing groundbreaking research. Years of intense study lead to recognition and a position at a prestigious hospital.",
            beta: "You establish yourself as a competent physician with a thriving practice. The journey is demanding but rewarding, with a balanced lifestyle.",
            gamma: "You choose a quieter medical path, perhaps in research support or teaching. Lower stress but fewer career peaks define this reality.",
        },
        arts: {
            alpha: "Your creative vision catches fire — exhibitions, viral projects, and brand collaborations turn your art into a movement. Risk-taking pays off big.",
            beta: "You build a sustainable creative career mixing freelance work and personal projects. Recognition grows organically over time.",
            gamma: "You maintain art as a passion alongside stable work. Creative fulfillment comes without the pressure of commercial success.",
        },
        business: {
            alpha: "You become a serial entrepreneur, scaling multiple ventures. Your high risk appetite and business instincts create generational wealth.",
            beta: "You climb the corporate ladder or run a successful small business. Strategic decisions and networking build a comfortable, growing career.",
            gamma: "You take a conservative business path — stable corporate roles with steady income. Security is prioritized over explosive growth.",
        },
        research: {
            alpha: "You make breakthrough discoveries that reshape your field. Grants, publications, and global recognition follow decades of focused effort.",
            beta: "You become a respected researcher at a university or lab. Consistent output and solid methodology earn you tenure and peer respect.",
            gamma: "You contribute to research as part of larger teams. The impact is real but shared, and the journey is steady and predictable.",
        },
    };

    function generateUniverses(inputs) {
        const cm = CAREER_MULTIPLIERS[inputs.career];
        const lm = LEARNING_MULTIPLIERS[inputs.learningSpeed];
        const le = LIFESTYLE_EFFECTS[inputs.lifestyle];
        const gb = GOAL_BOOSTS[inputs.goal];

        const studyFactor = inputs.studyHours / 12;
        const riskFactor = inputs.riskLevel / 10;

        // Base metrics (0-100)
        const baseSkill = Math.min(100, (studyFactor * 60 + 20) * cm.skill * lm * le.skillMod * gb.skill);
        const baseCareer = Math.min(100, (studyFactor * 50 + 25) * cm.career * le.productivityMod * gb.career);
        const baseStress = Math.min(100, (studyFactor * 40 + 20) * cm.stress * le.stressMod * gb.stress);
        const baseProductivity = Math.min(100, (studyFactor * 55 + 20) * cm.productivity * le.productivityMod);
        const baseSuccess = Math.min(100, cm.baseSuccess * (0.5 + studyFactor * 0.5) * lm);

        const riskVariance = riskFactor * 25;

        // Alpha (Optimistic)
        const alpha = {
            name: 'UNIVERSE ALPHA',
            tag: 'OPTIMISTIC',
            success: Math.min(100, Math.round(baseSuccess + riskVariance * 0.8 + Math.random() * 5)),
            skillGrowth: Math.min(100, Math.round(baseSkill + riskVariance * 0.6 + Math.random() * 5)),
            careerIndex: Math.min(100, Math.round(baseCareer + riskVariance * 0.7 + Math.random() * 5)),
            stressLevel: Math.max(5, Math.round(baseStress + riskVariance * 0.3)),
            productivity: Math.min(100, Math.round(baseProductivity + riskVariance * 0.4 + Math.random() * 5)),
            narrative: NARRATIVES[inputs.career].alpha,
        };

        // Beta (Realistic)
        const beta = {
            name: 'UNIVERSE BETA',
            tag: 'REALISTIC',
            success: Math.min(100, Math.round(baseSuccess + Math.random() * 5)),
            skillGrowth: Math.min(100, Math.round(baseSkill + Math.random() * 3)),
            careerIndex: Math.min(100, Math.round(baseCareer + Math.random() * 3)),
            stressLevel: Math.max(5, Math.round(baseStress)),
            productivity: Math.min(100, Math.round(baseProductivity + Math.random() * 3)),
            narrative: NARRATIVES[inputs.career].beta,
        };

        // Gamma (Cautious)
        const gamma = {
            name: 'UNIVERSE GAMMA',
            tag: 'CAUTIOUS',
            success: Math.min(100, Math.round(baseSuccess - riskVariance * 0.3 + Math.random() * 3)),
            skillGrowth: Math.min(100, Math.round(baseSkill - riskVariance * 0.2 + Math.random() * 3)),
            careerIndex: Math.min(100, Math.round(baseCareer - riskVariance * 0.4 + Math.random() * 3)),
            stressLevel: Math.max(5, Math.round(baseStress - riskVariance * 0.5)),
            productivity: Math.min(100, Math.round(baseProductivity - riskVariance * 0.2 + Math.random() * 3)),
            narrative: NARRATIVES[inputs.career].gamma,
        };

        // Growth curves (10 years)
        const generateGrowthCurve = (base, variance, speed) => {
            const curve = [];
            let value = 10 + Math.random() * 5;
            for (let year = 0; year <= 10; year++) {
                curve.push(Math.round(Math.min(100, Math.max(0, value))));
                const growth = (base / 100) * speed * (8 + Math.random() * variance);
                value += growth;
            }
            return curve;
        };

        const speedMap = { slow: 0.7, medium: 1.0, fast: 1.4 };
        const speed = speedMap[inputs.learningSpeed];

        alpha.growthCurve = generateGrowthCurve(alpha.skillGrowth, 6, speed * 1.3);
        beta.growthCurve = generateGrowthCurve(beta.skillGrowth, 3, speed);
        gamma.growthCurve = generateGrowthCurve(gamma.skillGrowth, 2, speed * 0.8);

        // Risk-reward data
        alpha.riskScore = Math.min(100, Math.round(riskFactor * 90 + Math.random() * 10));
        alpha.rewardScore = Math.min(100, Math.round(alpha.success * 0.9 + alpha.careerIndex * 0.1));
        beta.riskScore = Math.min(100, Math.round(riskFactor * 55 + Math.random() * 10));
        beta.rewardScore = Math.min(100, Math.round(beta.success * 0.8 + beta.careerIndex * 0.2));
        gamma.riskScore = Math.max(5, Math.round(riskFactor * 25 + Math.random() * 5));
        gamma.rewardScore = Math.min(100, Math.round(gamma.success * 0.7 + gamma.careerIndex * 0.3));

        return { alpha, beta, gamma, inputs };
    }

    // ══════════════════════════════════════
    // RENDERING
    // ══════════════════════════════════════
    function renderMetricBars(containerId, data, colorClass) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';

        const metrics = [
            { label: 'SKILL GROWTH', value: data.skillGrowth, cls: 'metric-skill' },
            { label: 'CAREER INDEX', value: data.careerIndex, cls: 'metric-career' },
            { label: 'STRESS LEVEL', value: data.stressLevel, cls: 'metric-stress' },
            { label: 'PRODUCTIVITY', value: data.productivity, cls: 'metric-productivity' },
        ];

        metrics.forEach((m, i) => {
            const bar = document.createElement('div');
            bar.className = `metric-bar ${m.cls}`;
            bar.innerHTML = `
                <div class="metric-bar-header">
                    <span class="metric-bar-label">${m.label}</span>
                    <span class="metric-bar-value">${m.value}%</span>
                </div>
                <div class="metric-bar-track">
                    <div class="metric-bar-fill" style="transition-delay: ${i * 0.15}s"></div>
                </div>
            `;
            container.appendChild(bar);

            // Animate fill
            requestAnimationFrame(() => {
                setTimeout(() => {
                    bar.querySelector('.metric-bar-fill').style.width = m.value + '%';
                }, 100);
            });
        });
    }

    function renderGauge(id, value) {
        const circumference = 326.7;
        const offset = circumference - (value / 100) * circumference;
        const fillEl = document.getElementById('gauge-fill-' + id);
        const valEl = document.getElementById('gauge-value-' + id);

        fillEl.style.strokeDashoffset = circumference;
        requestAnimationFrame(() => {
            setTimeout(() => {
                fillEl.style.strokeDashoffset = offset;
            }, 200);
        });

        // Animate number
        animateCounter(valEl, 0, value, 1500, '%');
    }

    function animateCounter(el, from, to, duration, suffix = '') {
        const start = performance.now();
        function update(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(from + (to - from) * eased);
            el.textContent = current + suffix;
            if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
    }

    function renderUniverseCard(id, data) {
        const card = document.getElementById('card-' + id);
        renderGauge(id, data.success);
        renderMetricBars('metrics-' + id, data);
        document.getElementById('narrative-' + id).textContent = data.narrative;

        setTimeout(() => {
            card.classList.add('visible');
        }, id === 'alpha' ? 200 : id === 'beta' ? 500 : 800);
    }

    // ══════════════════════════════════════
    // CHARTS (Chart.js)
    // ══════════════════════════════════════
    const CHART_DEFAULTS = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: '#8892b0',
                    font: { family: "'Rajdhani', sans-serif", size: 12, weight: 600 },
                    padding: 16,
                    usePointStyle: true,
                    pointStyleWidth: 10,
                },
            },
            tooltip: {
                backgroundColor: 'rgba(10, 14, 30, 0.95)',
                titleColor: '#e8eaf6',
                bodyColor: '#8892b0',
                borderColor: 'rgba(0, 240, 255, 0.3)',
                borderWidth: 1,
                titleFont: { family: "'Orbitron', monospace", size: 11, weight: 700 },
                bodyFont: { family: "'Inter', sans-serif", size: 12 },
                padding: 12,
                cornerRadius: 8,
                displayColors: true,
            },
        },
    };

    function createGrowthChart(data) {
        const ctx = document.getElementById('growth-chart').getContext('2d');
        if (growthChart) growthChart.destroy();

        const years = Array.from({ length: 11 }, (_, i) => `Year ${i}`);

        growthChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: years,
                datasets: [
                    {
                        label: 'Universe α (Optimistic)',
                        data: data.alpha.growthCurve,
                        borderColor: '#00f0ff',
                        backgroundColor: 'rgba(0, 240, 255, 0.08)',
                        borderWidth: 2.5,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 4,
                        pointHoverRadius: 7,
                        pointBackgroundColor: '#00f0ff',
                        pointBorderColor: '#05060f',
                        pointBorderWidth: 2,
                    },
                    {
                        label: 'Universe β (Realistic)',
                        data: data.beta.growthCurve,
                        borderColor: '#bf00ff',
                        backgroundColor: 'rgba(191, 0, 255, 0.08)',
                        borderWidth: 2.5,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 4,
                        pointHoverRadius: 7,
                        pointBackgroundColor: '#bf00ff',
                        pointBorderColor: '#05060f',
                        pointBorderWidth: 2,
                    },
                    {
                        label: 'Universe γ (Cautious)',
                        data: data.gamma.growthCurve,
                        borderColor: '#ff8800',
                        backgroundColor: 'rgba(255, 136, 0, 0.08)',
                        borderWidth: 2.5,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 4,
                        pointHoverRadius: 7,
                        pointBackgroundColor: '#ff8800',
                        pointBorderColor: '#05060f',
                        pointBorderWidth: 2,
                    },
                ],
            },
            options: {
                ...CHART_DEFAULTS,
                scales: {
                    x: {
                        grid: { color: 'rgba(0, 240, 255, 0.05)', drawBorder: false },
                        ticks: { color: '#4a5280', font: { family: "'Rajdhani', sans-serif", size: 11 } },
                    },
                    y: {
                        min: 0,
                        max: 100,
                        grid: { color: 'rgba(0, 240, 255, 0.05)', drawBorder: false },
                        ticks: {
                            color: '#4a5280',
                            font: { family: "'Rajdhani', sans-serif", size: 11 },
                            callback: v => v + '%',
                        },
                    },
                },
                animation: {
                    duration: 1500,
                    easing: 'easeOutQuart',
                },
            },
        });
    }

    function createRadarChart(data) {
        const ctx = document.getElementById('radar-chart').getContext('2d');
        if (radarChart) radarChart.destroy();

        radarChart = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: ['Skill Growth', 'Career Index', 'Productivity', 'Success Rate', 'Happiness'],
                datasets: [
                    {
                        label: 'Universe α',
                        data: [data.alpha.skillGrowth, data.alpha.careerIndex, data.alpha.productivity, data.alpha.success, Math.max(10, 100 - data.alpha.stressLevel)],
                        borderColor: '#00f0ff',
                        backgroundColor: 'rgba(0, 240, 255, 0.12)',
                        borderWidth: 2,
                        pointBackgroundColor: '#00f0ff',
                        pointRadius: 4,
                    },
                    {
                        label: 'Universe β',
                        data: [data.beta.skillGrowth, data.beta.careerIndex, data.beta.productivity, data.beta.success, Math.max(10, 100 - data.beta.stressLevel)],
                        borderColor: '#bf00ff',
                        backgroundColor: 'rgba(191, 0, 255, 0.12)',
                        borderWidth: 2,
                        pointBackgroundColor: '#bf00ff',
                        pointRadius: 4,
                    },
                    {
                        label: 'Universe γ',
                        data: [data.gamma.skillGrowth, data.gamma.careerIndex, data.gamma.productivity, data.gamma.success, Math.max(10, 100 - data.gamma.stressLevel)],
                        borderColor: '#ff8800',
                        backgroundColor: 'rgba(255, 136, 0, 0.12)',
                        borderWidth: 2,
                        pointBackgroundColor: '#ff8800',
                        pointRadius: 4,
                    },
                ],
            },
            options: {
                ...CHART_DEFAULTS,
                scales: {
                    r: {
                        min: 0,
                        max: 100,
                        ticks: {
                            stepSize: 20,
                            display: false,
                        },
                        grid: { color: 'rgba(0, 240, 255, 0.08)' },
                        angleLines: { color: 'rgba(0, 240, 255, 0.08)' },
                        pointLabels: {
                            color: '#8892b0',
                            font: { family: "'Rajdhani', sans-serif", size: 11, weight: 600 },
                        },
                    },
                },
                animation: {
                    duration: 1500,
                    easing: 'easeOutQuart',
                },
            },
        });
    }

    function createRiskRewardChart(data) {
        const ctx = document.getElementById('risk-reward-chart').getContext('2d');
        if (riskRewardChart) riskRewardChart.destroy();

        riskRewardChart = new Chart(ctx, {
            type: 'bubble',
            data: {
                datasets: [
                    {
                        label: 'Universe α',
                        data: [{ x: data.alpha.riskScore, y: data.alpha.rewardScore, r: 18 }],
                        backgroundColor: 'rgba(0, 240, 255, 0.35)',
                        borderColor: '#00f0ff',
                        borderWidth: 2,
                    },
                    {
                        label: 'Universe β',
                        data: [{ x: data.beta.riskScore, y: data.beta.rewardScore, r: 15 }],
                        backgroundColor: 'rgba(191, 0, 255, 0.35)',
                        borderColor: '#bf00ff',
                        borderWidth: 2,
                    },
                    {
                        label: 'Universe γ',
                        data: [{ x: data.gamma.riskScore, y: data.gamma.rewardScore, r: 12 }],
                        backgroundColor: 'rgba(255, 136, 0, 0.35)',
                        borderColor: '#ff8800',
                        borderWidth: 2,
                    },
                ],
            },
            options: {
                ...CHART_DEFAULTS,
                scales: {
                    x: {
                        min: 0,
                        max: 100,
                        title: { display: true, text: 'RISK LEVEL', color: '#4a5280', font: { family: "'Rajdhani', sans-serif", size: 12, weight: 700 } },
                        grid: { color: 'rgba(0, 240, 255, 0.05)' },
                        ticks: { color: '#4a5280', font: { family: "'Rajdhani', sans-serif", size: 11 } },
                    },
                    y: {
                        min: 0,
                        max: 100,
                        title: { display: true, text: 'REWARD POTENTIAL', color: '#4a5280', font: { family: "'Rajdhani', sans-serif", size: 12, weight: 700 } },
                        grid: { color: 'rgba(0, 240, 255, 0.05)' },
                        ticks: { color: '#4a5280', font: { family: "'Rajdhani', sans-serif", size: 11 } },
                    },
                },
                animation: {
                    duration: 1500,
                    easing: 'easeOutBounce',
                },
            },
        });
    }

    // ══════════════════════════════════════
    // DECISION TREE (Canvas)
    // ══════════════════════════════════════
    function drawDecisionTree(data) {
        const canvas = document.getElementById('decision-tree');
        const parent = canvas.parentElement;
        canvas.width = parent.clientWidth - 32;
        canvas.height = 320;
        const ctx = canvas.getContext('2d');
        const W = canvas.width;
        const H = canvas.height;

        ctx.clearRect(0, 0, W, H);

        // Tree layout
        const rootX = W / 2, rootY = 40;
        const midY = 130;
        const leafY = 230;

        const branches = [
            { label: 'α Optimistic', x: W * 0.17, color: '#00f0ff', score: data.alpha.success },
            { label: 'β Realistic', x: W * 0.5, color: '#bf00ff', score: data.beta.success },
            { label: 'γ Cautious', x: W * 0.83, color: '#ff8800', score: data.gamma.success },
        ];

        const decisions = [
            `${data.inputs.studyHours}h study`,
            `${data.inputs.career.charAt(0).toUpperCase() + data.inputs.career.slice(1)}`,
            `Risk ${data.inputs.riskLevel}/10`,
        ];

        // Draw connections: root -> mid -> leaf
        branches.forEach((b, i) => {
            // Root to mid
            const midX = W / 2 + (i - 1) * (W * 0.25);
            ctx.beginPath();
            ctx.moveTo(rootX, rootY + 16);
            ctx.quadraticCurveTo(rootX, midY - 20, midX, midY);
            ctx.strokeStyle = b.color + '55';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Mid to leaf
            ctx.beginPath();
            ctx.moveTo(midX, midY + 16);
            ctx.quadraticCurveTo(midX, leafY - 20, b.x, leafY);
            ctx.strokeStyle = b.color + '88';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Decision node (mid)
            ctx.beginPath();
            ctx.arc(midX, midY, 14, 0, Math.PI * 2);
            ctx.fillStyle = b.color + '22';
            ctx.fill();
            ctx.strokeStyle = b.color + '88';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            ctx.fillStyle = '#8892b0';
            ctx.font = '600 10px Rajdhani, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(decisions[i] || '', midX, midY + 4);

            // Leaf node (universe)
            // Outer glow
            const gradient = ctx.createRadialGradient(b.x, leafY, 0, b.x, leafY, 40);
            gradient.addColorStop(0, b.color + '22');
            gradient.addColorStop(1, 'transparent');
            ctx.fillStyle = gradient;
            ctx.fillRect(b.x - 40, leafY - 40, 80, 80);

            ctx.beginPath();
            ctx.arc(b.x, leafY, 22, 0, Math.PI * 2);
            ctx.fillStyle = b.color + '18';
            ctx.fill();
            ctx.strokeStyle = b.color;
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.fillStyle = b.color;
            ctx.font = '700 14px Orbitron, monospace';
            ctx.textAlign = 'center';
            ctx.fillText(b.score + '%', b.x, leafY + 5);

            // Label below leaf
            ctx.fillStyle = '#8892b0';
            ctx.font = '600 11px Rajdhani, sans-serif';
            ctx.fillText(b.label, b.x, leafY + 48);

            // Sub label
            ctx.fillStyle = '#4a5280';
            ctx.font = '500 10px Rajdhani, sans-serif';
            ctx.fillText('Success Rate', b.x, leafY + 62);
        });

        // Root node
        ctx.beginPath();
        ctx.arc(rootX, rootY, 18, 0, Math.PI * 2);
        const rootGrad = ctx.createRadialGradient(rootX, rootY, 0, rootX, rootY, 18);
        rootGrad.addColorStop(0, 'rgba(0,240,255,0.2)');
        rootGrad.addColorStop(1, 'rgba(191,0,255,0.1)');
        ctx.fillStyle = rootGrad;
        ctx.fill();
        ctx.strokeStyle = '#00f0ff88';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#e8eaf6';
        ctx.font = '700 9px Orbitron, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('YOU', rootX, rootY + 3);

        // Title
        ctx.fillStyle = '#4a5280';
        ctx.font = '500 10px Rajdhani, sans-serif';
        ctx.fillText('YOUR DECISION', rootX, rootY - 24);
    }

    // ══════════════════════════════════════
    // GENERATION FLOW
    // ══════════════════════════════════════
    function createLoadingOverlay() {
        const overlay = document.createElement('div');
        overlay.className = 'generation-overlay';
        overlay.id = 'generation-overlay';
        overlay.innerHTML = `
            <div class="generation-spinner"></div>
            <div class="generation-text">GENERATING PARALLEL UNIVERSES</div>
        `;
        document.body.appendChild(overlay);
        return overlay;
    }

    async function handleGenerate() {
        const inputs = getInputValues();

        // Show loading
        let overlay = $('#generation-overlay') || createLoadingOverlay();
        overlay.classList.add('active');
        generateBtn.classList.add('generating');
        headerStatus.textContent = 'COMPUTING REALITIES';
        headerStatus.classList.remove('active');

        // Simulate processing time for dramatic effect
        await new Promise(resolve => setTimeout(resolve, 1800));

        // Generate data
        generatedData = generateUniverses(inputs);

        // Hide loading
        overlay.classList.remove('active');
        generateBtn.classList.remove('generating');

        // Show results
        placeholderState.classList.add('hidden');
        generatedResults.classList.remove('hidden');

        // Reset card states
        $$('.universe-card').forEach(c => c.classList.remove('visible'));
        $$('.dashboard-card').forEach(c => c.classList.remove('visible'));

        // Render universe cards with stagger
        renderUniverseCard('alpha', generatedData.alpha);
        renderUniverseCard('beta', generatedData.beta);
        renderUniverseCard('gamma', generatedData.gamma);

        // Render charts with delay
        setTimeout(() => {
            createGrowthChart(generatedData);
            $$('.dashboard-card').forEach((c, i) => {
                setTimeout(() => c.classList.add('visible'), i * 200);
            });
        }, 600);

        setTimeout(() => createRadarChart(generatedData), 900);
        setTimeout(() => createRiskRewardChart(generatedData), 1100);
        setTimeout(() => drawDecisionTree(generatedData), 1300);

        // Update header
        setTimeout(() => {
            headerStatus.textContent = 'UNIVERSES GENERATED';
            headerStatus.classList.add('active');
        }, 1500);

        // Play generation sound (Web Audio API - short beep)
        playGenerationSound();

        // Scroll to results
        setTimeout(() => {
            generatedResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 400);
    }

    function handleReset() {
        placeholderState.classList.remove('hidden');
        generatedResults.classList.add('hidden');
        headerStatus.textContent = 'AWAITING INPUT';
        headerStatus.classList.remove('active');
        $$('.universe-card').forEach(c => c.classList.remove('visible'));
        $$('.dashboard-card').forEach(c => c.classList.remove('visible'));
        $$('.scenario-btn').forEach(b => b.classList.remove('active'));

        // Reset gauges
        ['alpha', 'beta', 'gamma'].forEach(id => {
            const fill = document.getElementById('gauge-fill-' + id);
            const val = document.getElementById('gauge-value-' + id);
            if (fill) fill.style.strokeDashoffset = '326.7';
            if (val) val.textContent = '0%';
        });

        if (growthChart) { growthChart.destroy(); growthChart = null; }
        if (radarChart) { radarChart.destroy(); radarChart = null; }
        if (riskRewardChart) { riskRewardChart.destroy(); riskRewardChart = null; }

        generatedData = null;

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // ══════════════════════════════════════
    // SOUND EFFECTS (Web Audio API)
    // ══════════════════════════════════════
    function playGenerationSound() {
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

            // Sci-fi sweep up
            const osc1 = audioCtx.createOscillator();
            const gain1 = audioCtx.createGain();
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(200, audioCtx.currentTime);
            osc1.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.3);
            gain1.gain.setValueAtTime(0.08, audioCtx.currentTime);
            gain1.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
            osc1.connect(gain1).connect(audioCtx.destination);
            osc1.start(audioCtx.currentTime);
            osc1.stop(audioCtx.currentTime + 0.5);

            // Confirmation ping
            const osc2 = audioCtx.createOscillator();
            const gain2 = audioCtx.createGain();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(880, audioCtx.currentTime + 0.3);
            gain2.gain.setValueAtTime(0.06, audioCtx.currentTime + 0.3);
            gain2.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.8);
            osc2.connect(gain2).connect(audioCtx.destination);
            osc2.start(audioCtx.currentTime + 0.3);
            osc2.stop(audioCtx.currentTime + 0.8);
        } catch (e) {
            // Audio not supported — fail silently
        }
    }

    // ══════════════════════════════════════
    // EVENT LISTENERS
    // ══════════════════════════════════════
    enterBtn.addEventListener('click', handleEnter);
    generateBtn.addEventListener('click', handleGenerate);
    resetBtn.addEventListener('click', handleReset);
    studySlider.addEventListener('input', updateSliderDisplay);
    riskSlider.addEventListener('input', updateSliderDisplay);

    // Quick scenario buttons
    $$('.scenario-btn').forEach(btn => {
        btn.addEventListener('click', () => applyPreset(btn.dataset.scenario));
    });

    // Keyboard shortcut: Enter to generate
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !introOverlay.style.display) {
            if (!app.classList.contains('hidden')) {
                handleGenerate();
            }
        }
        if (e.key === 'Enter' && introOverlay.style.display !== 'none') {
            handleEnter();
        }
    });

    // Resize handler for decision tree
    window.addEventListener('resize', () => {
        if (generatedData) drawDecisionTree(generatedData);
    });

    // ══════════════════════════════════════
    // INIT
    // ══════════════════════════════════════
    createIntroParticles();
    updateSliderDisplay();

})();
