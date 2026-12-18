/* Loads editable content from content/site.json (edited by the team in Pages CMS).
   If the file can't be loaded, the static HTML already on the page stays as it is. */
(function () {
    const CAT_LABEL = { architecture: 'Architecture', interior: 'Interiors', landscape: 'Landscape' };

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[c]));
    }

    function renderFounder(f) {
        if (!f) return;
        const sec = document.getElementById('studio-leadership');
        if (!sec) return;
        const title = sec.querySelector('.section-title');
        const ps = sec.querySelectorAll('.text-body-v2');
        const img = sec.querySelector('.about-img-main');
        if (title && f.name) title.textContent = f.name;
        if (ps[0] && f.bio) ps[0].textContent = f.bio;
        if (ps[1] && f.role) ps[1].textContent = f.role + '.';
        if (img && f.photo) { img.src = f.photo; img.alt = (f.name || '') + ' ' + (f.role || ''); }
    }

    function renderTeam(team) {
        const sec = document.getElementById('team');
        const grid = document.getElementById('teamGrid');
        if (!sec || !grid) return;
        const members = (team || []).filter(m => m && m.name);
        if (!members.length) { sec.hidden = true; return; }
        grid.innerHTML = members.map(m => `
            <div class="team-card">
                <div class="team-photo">${m.photo
                    ? `<img src="${esc(m.photo)}" alt="${esc(m.name)}" loading="lazy" />`
                    : `<span>${esc(m.name.replace(/^Ar\.\s*/, '').charAt(0))}</span>`}</div>
                <div class="team-name">${esc(m.name)}</div>
                <div class="team-role">${esc(m.role)}</div>
                ${m.bio ? `<p class="team-bio">${esc(m.bio)}</p>` : ''}
            </div>`).join('');
        sec.hidden = false;
    }

    function renderProjects(projects) {
        const grid = document.getElementById('portfolioGrid');
        if (!grid || !projects || !projects.length) return;
        grid.innerHTML = projects.filter(p => p && p.image).map(p => {
            const size = ['large', 'wide', 'tall'].includes(p.size) ? ' ' + p.size : '';
            const meta = [p.location, p.year].filter(Boolean).join(' · ');
            const label = CAT_LABEL[p.category] || p.category || '';
            return `
            <div class="port-item${size}" data-cat="${esc(p.category)}">
                <img src="${esc(p.image)}" alt="${esc(p.title)} – Dhananjay Malhotra Architects" loading="lazy" />
                <div class="port-overlay">
                    <div class="port-cat">${esc(label)}${meta ? ' · ' + esc(meta) : ''}</div>
                    <div class="port-name">${esc(p.title)}</div>
                </div>
                <button class="port-zoom" data-src="${esc(p.image)}" aria-label="Enlarge ${esc(p.title)}"><i class="bi bi-zoom-in"></i></button>
            </div>`;
        }).join('');
        grid.querySelectorAll('.port-zoom').forEach(b =>
            b.addEventListener('click', () => openLB(b.dataset.src)));
        const active = document.querySelector('.filter-btn-v2.active');
        if (active) active.click();
    }

    function renderTestimonials(list) {
        const wrap = document.querySelector('.testi-right');
        if (!wrap || !list || !list.length) return;
        testiData = list.map(t => ({
            text: '"' + String(t.text || '').replace(/^"|"$/g, '') + '"',
            name: t.name || 'Client',
            role: t.place || '',
            avatar: t.photo || ''
        }));
        wrap.innerHTML = testiData.map((t, i) => `
            <div class="testi-card${i === 0 ? ' active' : ''}" data-testi="${i}" onclick="selectTesti(${i})">
                <div class="testi-stars">★★★★★</div>
                <div class="testi-card-text">${esc(t.text)}</div>
                <div class="testi-card-author">
                    ${t.avatar ? `<img class="testi-card-avatar" src="${esc(t.avatar)}" alt="${esc(t.name)}" />` : ''}
                    <div>
                        <div class="testi-card-name">${esc(t.name)}</div>
                        <div class="testi-card-role">${esc(t.role)}</div>
                    </div>
                </div>
            </div>`).join('');
        selectTesti(0);
    }

    fetch('content/site.json', { cache: 'no-cache' })
        .then(r => r.ok ? r.json() : Promise.reject(r.status))
        .then(d => {
            renderFounder(d.founder);
            renderTeam(d.team);
            renderProjects(d.projects);
            renderTestimonials(d.testimonials);
        })
        .catch(() => { const t = document.getElementById('team'); if (t) t.hidden = true; });
})();
