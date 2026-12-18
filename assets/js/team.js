/* Team page: founder + team members come from content/site.json (edited in /admin). */
(function () {
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const initials = n => n.replace(/^Ar\.\s*/, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();

    fetch('content/site.json', { cache: 'no-cache' })
        .then(r => r.ok ? r.json() : Promise.reject(r.status))
        .then(d => {
            const f = d.founder || {};
            if (f.name) document.getElementById('founderName').textContent = f.name;
            if (f.role) document.getElementById('founderRole').textContent = f.role;
            if (f.bio) document.getElementById('founderBio').textContent = f.bio;
            if (f.photo) { const i = document.getElementById('founderPhoto'); i.src = f.photo; i.alt = f.name || ''; }

            const members = (d.team || []).filter(m => m && m.name);
            const sec = document.getElementById('team');
            if (!members.length) { sec.hidden = true; return; }
            document.getElementById('teamGrid').innerHTML = members.map((m, i) => `
                <div class="flip-card" data-aos="fade-up" style="transition-delay:${(i % 3) * 80}ms" tabindex="0" role="button" aria-label="${esc(m.name)} – show details">
                    <div class="flip-inner">
                        <div class="flip-face flip-front">
                            <div class="team-photo">${m.photo
                                ? `<img src="${esc(m.photo)}" alt="${esc(m.name)}, ${esc(m.role)}" loading="lazy" />`
                                : `<span>${esc(initials(m.name))}</span>`}</div>
                            <div class="flip-caption">
                                <div class="team-name">${esc(m.name)}</div>
                                <div class="team-role">${esc(m.role)}</div>
                            </div>
                            <i class="bi bi-arrow-repeat flip-hint" aria-hidden="true"></i>
                        </div>
                        <div class="flip-face flip-back">
                            <div class="flip-back-mono">${esc(initials(m.name))}</div>
                            <div class="team-name">${esc(m.name)}</div>
                            <div class="team-role">${esc(m.role)}</div>
                            <div class="flip-rule"></div>
                            <p class="team-bio">${esc(m.bio || 'Part of the Dhananjay Malhotra Architects studio team in Jaipur.')}</p>
                        </div>
                    </div>
                </div>`).join('');
            document.querySelectorAll('#teamGrid .flip-card').forEach(c => {
                const t = () => c.classList.toggle('flipped');
                c.addEventListener('click', () => { if (!matchMedia('(hover: hover)').matches) t(); });
                c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t(); } });
            });
            const obs = new IntersectionObserver(es => es.forEach(e => {
                if (e.isIntersecting) { e.target.classList.add('aos-animate'); obs.unobserve(e.target); }
            }), { threshold: .15 });
            document.querySelectorAll('#teamGrid [data-aos]').forEach(el => obs.observe(el));
        })
        .catch(() => { document.getElementById('team').hidden = true; });
})();
