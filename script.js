const themes = ['light', 'dark'];
const themeLabels = { 'light': '🌞 Light Mode', 'dark': '🌙 Dark Mode' };
let currentThemeIndex = 0;
let currentAnalysisData = null;

document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('recruiterLensTheme') || 'light';
    currentThemeIndex = themes.indexOf(savedTheme);
    if (currentThemeIndex === -1) currentThemeIndex = 0;
    
    const theme = themes[currentThemeIndex];
    document.body.setAttribute('data-theme', theme);
    document.getElementById('theme-toggle').innerText = themeLabels[theme];

    renderHistory();
});

function toggleTheme() {
    currentThemeIndex = (currentThemeIndex + 1) % themes.length;
    const theme = themes[currentThemeIndex];
    document.body.setAttribute('data-theme', theme);
    document.getElementById('theme-toggle').innerText = themeLabels[theme];
    localStorage.setItem('recruiterLensTheme', theme);
}

async function analyze() {
    const username = document.getElementById("username").value;
    const resultDiv = document.getElementById("result");
    
    if (!username) {
        alert("Please enter a username");
        return;
    }

    resultDiv.innerHTML = "Analyzing...";

    try {
        const response = await fetch(`http://localhost:8000/analyze?username=${username}`);
        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }
        const data = await response.json();
        data.username = username; // Store username in data object
        currentAnalysisData = data;

        if (data.error) {
            resultDiv.innerHTML = `<p style="color: red">Error: ${data.error}</p>`;
            return;
        }

        saveToHistory(username, data);
        renderResult(data);

    } catch (err) {
        resultDiv.innerHTML = `<p style="color: red">Failed to connect to backend.</p>`;
    }
}

function renderResult(data) {
    const resultDiv = document.getElementById("result");
        // Helper to highlight key points (text before first colon or period)
        const formatItem = (text) => {
            return text.replace(/^([^:.]+[:.])/, '<strong>$1</strong>');
        };

        // Calculate percentages for bars
        const docPct = (data.documentation_score / 20) * 100;
        const actPct = (data.activity_score / 15) * 100;
        const impPct = (data.impact_score / 15) * 100;
        const specPct = (data.specialization_score / 10) * 100;
        const scorePct = data.score;

        let html = `
            <div class="audit-container">
                <div class="audit-header">
                    <div class="audit-score-container">
                        <div class="audit-score-circle" style="background: conic-gradient(var(--primary) ${scorePct}%, var(--divider-color) 0);">
                            <span class="audit-score-text">${data.score}</span>
                        </div>
                        <div class="audit-verdict">
                            <div class="audit-user-label">Report for</div>
                            <h2 class="audit-username">${data.username}</h2>
                            <h3 class="audit-verdict-text">${data.verdict}</h3>
                            <p class="audit-date">Generated on ${new Date().toLocaleDateString()}</p>
                        </div>
                    </div>
                </div>

                <div class="audit-body">
                    <div class="audit-metrics">
                        <h4 style="margin-top:0; margin-bottom:1.5rem; color:var(--text);">Performance Metrics</h4>
                        
                        <div class="metric-row">
                            <div class="metric-header">
                                <span>Project Clarity</span>
                                <span>${data.documentation_score}/20</span>
                            </div>
                            <div class="metric-bar"><div class="metric-fill" style="width: ${docPct}%"></div></div>
                        </div>

                        <div class="metric-row">
                            <div class="metric-header">
                                <span>Consistency</span>
                                <span>${data.activity_score}/15</span>
                            </div>
                            <div class="metric-bar"><div class="metric-fill" style="width: ${actPct}%"></div></div>
                        </div>

                        <div class="metric-row">
                            <div class="metric-header">
                                <span>Social Proof</span>
                                <span>${data.impact_score}/15</span>
                            </div>
                            <div class="metric-bar"><div class="metric-fill" style="width: ${impPct}%"></div></div>
                        </div>

                        <div class="metric-row">
                            <div class="metric-header">
                                <span>Tech Focus</span>
                                <span>${data.specialization_score}/10</span>
                            </div>
                            <div class="metric-bar"><div class="metric-fill" style="width: ${specPct}%"></div></div>
                        </div>
                    </div>

                    <div class="audit-feedback">
                        <h4 style="margin-top:0; margin-bottom:1.5rem; color:var(--text);">Key Improvements</h4>
                        
                        ${(data.red_flags && data.red_flags.length > 0) ? 
                            data.red_flags.map(f => `
                                <div class="feedback-item">
                                    <div class="feedback-icon icon-red">!</div>
                                    <div>${formatItem(f)}</div>
                                </div>
                            `).join('') : ''}
                        
                        ${(data.suggestions && data.suggestions.length > 0) ? 
                            data.suggestions.map(s => `
                                <div class="feedback-item">
                                    <div class="feedback-icon icon-green">✓</div>
                                    <div>${formatItem(s)}</div>
                                </div>
                            `).join('') : ''}
                            
                        ${(!data.red_flags?.length && !data.suggestions?.length) ? 
                            '<p>No specific improvements found. Great profile!</p>' : ''}
                    </div>
                </div>

                <div class="audit-details">
                    <h4 style="margin-top:0; margin-bottom:1rem; color:var(--text);">Profile Highlights</h4>
                    <div class="audit-highlights-grid">
                        <div>
                            <h5 style="margin:0 0 0.5rem 0; color:var(--text-light); font-size:0.85rem; text-transform:uppercase;">Top Repositories</h5>
                            <ul class="highlight-list">
                                ${data.top_repos && data.top_repos.length > 0 ? data.top_repos.map(r => `
                                    <li class="highlight-item">
                                        <span><strong>${r.name}</strong> <span style="color:var(--text-light); font-size: 0.8rem;">(${r.language})</span></span>
                                        <span>${r.stars} ⭐</span>
                                    </li>
                                `).join('') : '<li style="color:var(--text-light); font-size: 0.9rem;">No repositories found.</li>'}
                            </ul>
                        </div>
                        <div>
                            <h5 style="margin:0 0 0.5rem 0; color:var(--text-light); font-size:0.85rem; text-transform:uppercase;">Language Distribution</h5>
                            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                                ${data.languages && Object.keys(data.languages).length > 0 ? Object.entries(data.languages).map(([lang, count]) => `
                                    <span class="lang-tag">
                                        ${lang} <span style="font-weight:bold; color:var(--primary); margin-left:4px;">${count}</span>
                                    </span>
                                `).join('') : '<span style="color:var(--text-light); font-size: 0.9rem;">No languages detected.</span>'}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        resultDiv.innerHTML = html;
}

function saveToHistory(username, data) {
    const history = JSON.parse(localStorage.getItem('recruiterLensHistory') || '[]');
    // Remove duplicates for same username to keep latest
    const filteredHistory = history.filter(h => h.username.toLowerCase() !== username.toLowerCase());
    
    const newEntry = {
        username: username,
        score: data.score,
        verdict: data.verdict,
        date: new Date().toLocaleDateString(),
        fullData: data
    };
    
    filteredHistory.unshift(newEntry); // Add to top
    if (filteredHistory.length > 5) filteredHistory.pop(); // Keep last 5
    
    localStorage.setItem('recruiterLensHistory', JSON.stringify(filteredHistory));
    renderHistory();
}

function renderHistory() {
    const history = JSON.parse(localStorage.getItem('recruiterLensHistory') || '[]');
    const historyDiv = document.getElementById('history-list');
    if (!historyDiv) return;

    if (history.length === 0) {
        historyDiv.innerHTML = '<p style="font-size: 0.9rem; color: var(--text-light);">No recent analyses.</p>';
        return;
    }

    historyDiv.innerHTML = history.map((item, index) => `
        <div class="history-item" onclick="loadFromHistory(${index})">
            <div class="history-info">
                <strong>${item.username}</strong>
                <span style="font-size: 0.8rem; color: var(--text-light)">${item.date}</span>
            </div>
            <div class="history-score ${getScoreClass(item.score)}">${item.score}</div>
        </div>
    `).join('');
}

function loadFromHistory(index) {
    const history = JSON.parse(localStorage.getItem('recruiterLensHistory') || '[]');
    if (history[index]) {
        currentAnalysisData = history[index].fullData;
        // Ensure username is present for older history items
        if (!currentAnalysisData.username) {
            currentAnalysisData.username = history[index].username;
        }
        renderResult(currentAnalysisData);
        document.getElementById("result").scrollIntoView({ behavior: 'smooth' });
    }
}

function getScoreClass(score) {
    if (score >= 75) return 'score-good';
    if (score >= 50) return 'score-avg';
    return 'score-bad';
}