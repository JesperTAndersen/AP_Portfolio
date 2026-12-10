// RSA Secret Messenger: knapperne og visningen. Selve beregningerne ligger i rsa.js
// (samme løkker som SimpleRsa og MainRsa). Små primtal = samme værdier som MainRsa.
(() => {
    const { keySets, WRONG_D, MESSAGE, generateKeys, encryptText, decryptText, modPowSteps, trialDivision, toChar, digits, bits, short } = RsaDemo;

    // =====================================================================
    // Tilstand
    // =====================================================================
    const STEPS = ['Bob genererer nøgler', 'Public key sendes til Alice', 'Alice krypterer & sender', 'Eva opsnapper', 'Bob dekrypterer'];
    const HINTS = [
        'Næste: <strong>Bob</strong> trykker på <strong>Generate keys</strong>.',
        'Næste: <strong>Bob</strong> sender sin public key (n, e) til Alice — over den usikre kanal.',
        'Næste: <strong>Alice</strong> skriver en besked og trykker <strong>Encrypt &amp; send</strong>.',
        'Beskeden er på vej…',
        'Næste: <strong>Bob</strong> dekrypterer med sin private key. Eva kan også <strong>forsøge at knække</strong> nøglen.',
        '✓ Færdig! Prøv <strong>forkert private key</strong> hos Bob, lad Eva forsøge at knække nøglen, eller skift til <strong>store primtal</strong>.',
    ];

    let mode = 'small', state, busy, keys, sent, cracked, decrypted, activeTab, selected;
    const $ = id => document.getElementById(id);
    const stage = $('stage');
    const isBig = () => mode === 'big';

    function esc(s) {
        return s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    }

    // Store tal forkortes (fx 173322…120883). Hele tallet står i tooltip.
    function num(x) {
        const s = x.toString();
        return s.length <= 14 ? s : `<span class="big" title="${s} (${s.length} cifre)">${short(x)}</span>`;
    }

    // Viser tegn pænt – mellemrum og ikke-printbare tegn (fx fra forkert nøgle)
    function showChar(ch) {
        if (ch === ' ') return '␣';
        if (/[\p{C}]/u.test(ch)) return '�';
        return esc(ch);
    }
    function showText(text) {
        return [...text].map(ch => /[\p{C}]/u.test(ch) ? '�' : esc(ch)).join('');
    }

    const sleep = ms => new Promise(r => setTimeout(r, ms));

    // =====================================================================
    // Tilbage: før hver handling gemmes et øjebliksbillede af siden, så den kan fortrydes
    // =====================================================================
    const history = [];
    const SAVED_HTML = ['keyGrid', 'bobPair', 'aliceKey', 'evaKey', 'aliceCipher', 'evaCipher', 'evaNoKey',
        'crackLive', 'crackResult', 'bobInbox', 'bobResult', 'msgErr'];

    function remember() {
        history.push({
            vars: { state, keys, sent, cracked, decrypted, activeTab, selected },
            html: Object.fromEntries(SAVED_HTML.map(id => [id, $(id).innerHTML])),
            crackOut: $('crackOut').style.display,
            verdict: { cls: $('bobVerdict').className, text: $('bobVerdict').textContent },
            compare: $('compare').classList.contains('show'),
            wrongKey: $('wrongKey').checked,
        });
    }

    function goBack() {
        if (busy || !history.length) return;
        const snap = history.pop();
        ({ state, keys, sent, cracked, decrypted, activeTab, selected } = snap.vars);
        for (const [id, html] of Object.entries(snap.html)) $(id).innerHTML = html;
        $('crackOut').style.display = snap.crackOut;
        $('bobVerdict').className = snap.verdict.cls;
        $('bobVerdict').textContent = snap.verdict.text;
        $('wrongKey').checked = snap.wrongKey;
        if (snap.compare) renderCompare(); else $('compare').classList.remove('show');
        render();
    }

    // Næste: den handling, hinten peger på (Eva og forkert d har deres egne knapper)
    function nextAction() {
        if (state === 0) return onGenerateKeys;
        if (state === 1) return onSharePublicKey;
        if (state === 2) return onSend;
        if (state === 4) return onDecrypt;
        return null;
    }

    // =====================================================================
    // Animation: et token flyver fra et element til et andet
    // =====================================================================
    function centerOf(el) {
        const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
        return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 };
    }

    function fly(html, from, to, cls, ms = 1000) {
        return new Promise(resolve => {
            const t = document.createElement('div');
            t.className = 'token ' + cls;
            t.innerHTML = html;
            stage.appendChild(t);
            const a = centerOf(from), b = centerOf(to);
            t.style.left = a.x + 'px';
            t.style.top = a.y + 'px';
            t.offsetWidth; // tving browseren til at tegne startpositionen
            t.style.transition = `left ${ms}ms ease-in-out, top ${ms}ms ease-in-out`;
            t.style.left = b.x + 'px';
            t.style.top = b.y + 'px';
            setTimeout(() => { t.remove(); resolve(); }, ms + 30);
        });
    }

    // Afsender → kanal → (modtager + kopi til Eva)
    async function transmit(html, cls, from, to, evaTarget) {
        await fly(html, from, $('tap'), cls, 900);
        await Promise.all([
            fly(html, $('tap'), to, cls, 900),
            fly(html, $('tap'), evaTarget, cls + ' copy', 700),
        ]);
    }

    // =====================================================================
    // Handlinger
    // =====================================================================
    async function onGenerateKeys() {
        remember();
        busy = true; render();
        const set = keySets[mode];
        keys = generateKeys(set.p, set.q, set.e);

        const rows = [
            ['p', keys.p, 'priv'], ['q', keys.q, 'priv'],
            ['n', keys.n, 'pub'],  ['φ(n)', keys.phi, 'priv'],
            ['e', keys.e, 'pub'],  ['d', keys.d, 'priv'],
        ];
        $('keyGrid').innerHTML = rows.map(([k, v, t]) =>
            `<div class="k">${k}</div><div class="v">${num(v)}</div><div class="tag ${t}">${t === 'pub' ? 'public' : 'private'}</div>`
        ).join('');

        setTab('keys');
        // Afslør værdierne én række ad gangen
        const cells = [...$('keyGrid').children];
        for (let i = 0; i < cells.length; i += 3) {
            cells.slice(i, i + 3).forEach(c => c.classList.add('show'));
            await sleep(300);
        }

        $('bobPair').innerHTML =
            `Public: <span class="pub">(${num(keys.n)}, ${num(keys.e)})</span><br>Private: <span class="priv">(${num(keys.n)}, ${num(keys.d)})</span>`;

        state = 1; busy = false; render();
    }

    async function onSharePublicKey() {
        remember();
        busy = true; render();
        await transmit(`🔑 (n=${short(keys.n)}, e=${keys.e})`, 'key', $('bobAvatar'), $('aliceKey'), $('evaKey'));

        const pair = `<span class="pub">(n = ${num(keys.n)}, e = ${num(keys.e)})</span>`;
        $('aliceKey').innerHTML = pair;
        $('evaKey').innerHTML = pair;
        state = 2; busy = false; render();
    }

    async function onSend() {
        const text = $('message').value;
        $('msgErr').textContent = '';
        if (text.length === 0) { $('msgErr').textContent = 'Skriv en besked først.'; return; }
        let encrypted;
        try {
            encrypted = encryptText(text, keys);
        } catch (err) {
            $('msgErr').textContent = err.message;
            return;
        }

        remember();
        sent = encrypted;
        busy = true; state = 3; render();
        const chips = sent.map(x => `<span class="chip cipher">${num(x.c)}</span>`).join('');
        $('aliceCipher').innerHTML = chips;
        selected = 0;
        setTab('encrypt');

        await transmit(`✉ 🔒 ${sent.length} tal`, 'msg', $('aliceAvatar'), $('bobInbox'), $('evaCipher'));

        $('evaCipher').innerHTML = chips;
        $('bobInbox').innerHTML = chips;
        renderCompare();
        state = 4; busy = false; render();
    }

    async function onDecrypt() {
        remember();
        busy = true; render();
        const wrong = $('wrongKey').checked;
        const d = wrong ? WRONG_D : keys.d;

        // Tallene i indbakken bliver til tegn ét ad gangen. Med store primtal tager hvert tal en
        // mærkbar brøkdel af et sekund (2046 runder i modPow), så det ses, at Bob faktisk regner.
        const chips = [...$('bobInbox').children];
        chips.forEach(c => c.className = 'chip cipher');
        $('bobResult').innerHTML = '';
        $('bobVerdict').textContent = '';
        const rows = [];
        for (let i = 0; i < sent.length; i++) {
            const row = decryptText([sent[i].c], keys, d)[0];
            rows.push(row);
            chips[i].className = 'chip plain';
            chips[i].innerHTML = showChar(row.ch);
            $('bobResult').innerHTML += showText(row.ch);
            await sleep(isBig() ? 10 : 70);
        }
        decrypted = { wrong, d, rows };
        selected = 0;
        setTab('decrypt');

        const original = sent.map(x => x.ch).join('');
        const result = rows.map(x => x.ch).join('');
        const ok = original === result;
        $('bobVerdict').className = 'verdict ' + (ok ? 'ok' : 'bad');
        $('bobVerdict').textContent = ok
            ? '✓ Samme besked som Alice sendte'
            : `✗ Forkert private key (d = ${d}) giver volapyk — kun den rigtige d ophæver krypteringen med e`;

        await sleep(1200);
        // Vis tallene igen, så man kan dekryptere på ny (fx med/uden forkert nøgle)
        chips.forEach((c, i) => { c.className = 'chip cipher'; c.innerHTML = num(sent[i].c); });

        state = 5; busy = false; render();
    }

    async function onCrack() {
        remember();
        busy = true; render();
        $('crackOut').style.display = 'block';
        $('crackResult').innerHTML = '';
        const n = keys.n;
        const maxTries = keySets[mode].maxTries;

        // Vis divisorerne der prøves. Med store primtal i bidder, så siden ikke fryser.
        const chunk = isBig() ? 2500 : 1;
        // Samme rækkefølge som MainRsa.trialDivision: 2, så 3, 5, 7, …
        for (let k = 2n, tries = 1; tries <= maxTries && k * k <= n; k = k === 2n ? 3n : k + 2n, tries++) {
            const r = n % k;
            if (tries % chunk === 0 || r === 0n) {
                $('crackLive').innerHTML = r === 0n
                    ? `<span class="hit">${num(n)} mod ${k} = 0 ✓</span>  (forsøg nr. ${tries})`
                    : `${num(n)} mod ${k} = ${num(r)}  (forsøg nr. ${tries.toLocaleString('da-DK')})`;
                await sleep(isBig() ? 0 : k < 20n ? 60 : 12);
            }
            if (r === 0n) break;
        }

        const crack = trialDivision(n, maxTries);
        if (crack.divisor === null) {
            cracked = { failed: true, tries: crack.tries, last: crack.last };
            const sqrtDigits = Math.ceil(digits(n) / 2);
            $('crackResult').innerHTML = `
                <div class="label">Eva giver op</div>
                <div class="box eq">Ingen faktor efter ${crack.tries.toLocaleString('da-DK')} forsøg.<br>
                    Hun skal op til √n, som har ${sqrtDigits} cifre.</div>
                <div class="label">Eva læser</div>
                <div class="box result">ingenting — kun tal uden mening</div>
                <div class="note">Med en milliard forsøg i sekundet ville det tage over <strong>10<sup>${Math.floor(sqrtDigits - 1 - 9 - 7.5)}</sup> år</strong>.
                Det er derfor, rigtig RSA bruger så store primtal.</div>`;
            $('evaNoKey').innerHTML = 'Eva fandt ingen faktor — d forbliver hemmelig';
        } else {
            const p = crack.divisor, q = n / crack.divisor;
            const stolen = generateKeys(p, q, keys.e);
            const text = decryptText(sent.map(x => x.c), stolen, stolen.d).map(x => x.ch).join('');
            cracked = { p, q, tries: crack.tries, stolen, text };

            $('crackResult').innerHTML = `
                <div class="label">Eva regner baglæns</div>
                <div class="box eq">
                    n = ${n} = ${p} × ${q}<br>
                    φ(n) = ${p - 1n} × ${q - 1n} = ${stolen.phi}<br>
                    d = ${keys.e}⁻¹ mod ${stolen.phi} = <span class="stolen">${stolen.d}</span>
                </div>
                <div class="label">Eva læser</div>
                <div class="box result stolen">${showText(text)}</div>
                <div class="note">Knækket på <strong>${crack.tries} forsøg</strong>, fordi n er lille.
                Prøv <strong>store primtal</strong>: så giver Eva op.</div>`;
            $('evaNoKey').innerHTML = `<span class="stolen">Eva har fundet d = ${stolen.d}!</span>`;
        }
        setTab('eva');
        busy = false; render();
    }

    // =====================================================================
    // Visning
    // =====================================================================
    function render() {
        // Den state hvor hvert trin regnes som færdigt (afsendelse + Eva er færdige når beskeden er ankommet)
        const doneAt = [1, 2, 4, 4, 5];
        const firstOpen = doneAt.findIndex(s => state < s);
        $('stepper').innerHTML = STEPS.map((s, i) => {
            const done = state >= doneAt[i];
            const active = i === firstOpen;
            return `<div class="step ${done ? 'done' : active ? 'active' : ''}"><b>${done ? '✓' : i + 1}</b>${s}</div>`;
        }).join('');
        $('hint').innerHTML = HINTS[state];

        document.querySelectorAll('#modes button').forEach(b => {
            b.classList.toggle('on', b.dataset.mode === mode);
            b.disabled = busy;
        });
        $('btnKeys').disabled = busy || state !== 0;
        $('btnShare').disabled = busy || state !== 1;
        $('btnSend').disabled = busy || state !== 2;
        $('message').disabled = state > 2;
        $('btnDecrypt').disabled = busy || state < 4;
        $('wrongKey').disabled = busy || state < 4;
        $('btnCrack').disabled = busy || state < 4 || !!cracked;
        $('back').disabled = busy || history.length === 0;
        $('forward').disabled = busy || !nextAction();
        renderTabs();
    }

    function renderCompare() {
        $('compare').classList.add('show');
        $('cmpRow').innerHTML = sent.map(x =>
            `<div class="tile" data-c="${x.c}"><div class="t-plain">${showChar(x.ch)}</div><div class="t-cipher">${num(x.c)}</div></div>`
        ).join('');

        document.querySelectorAll('#cmpRow .tile').forEach(tile => {
            tile.addEventListener('mouseenter', () => {
                document.querySelectorAll(`#cmpRow .tile[data-c="${tile.dataset.c}"]`).forEach(t => t.classList.add('same'));
            });
            tile.addEventListener('mouseleave', () => {
                document.querySelectorAll('#cmpRow .tile.same').forEach(t => t.classList.remove('same'));
            });
        });

        // Find tegnet der går mest igen (helst ikke mellemrum) – samme tegn giver altid samme ciphertext
        const count = {};
        sent.forEach(x => count[x.ch] = (count[x.ch] || 0) + (x.ch.trim() ? 1 : 0.5));
        const [ch, times] = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
        const c = sent.find(x => x.ch === ch).c;
        $('cmpNote').innerHTML = times > 1
            ? `Eva kan ikke læse tallene, men hun kan se mønstre: <strong>'${showChar(ch)}'</strong> optræder ${sent.filter(x => x.ch === ch).length} gange og bliver hver gang til <strong>${num(c)}</strong>.
               Fordi hvert tegn krypteres for sig, kan Eva lave frekvensanalyse — derfor bruger rigtig RSA padding (fx OAEP).`
            : 'Hvert tegn krypteres for sig — samme tegn ville altid give samme tal, hvilket Eva kunne udnytte med frekvensanalyse.';
    }

    // ---------- Beregnings-faner ----------
    const TABS = [
        { id: 'keys',    label: '1. Key generation', ready: () => !!keys },
        { id: 'encrypt', label: '2. Encryption',     ready: () => !!sent },
        { id: 'eva',     label: '3. Evas angreb',    ready: () => !!cracked },
        { id: 'decrypt', label: '4. Decryption',     ready: () => !!decrypted },
    ];

    function setTab(id) { activeTab = id; renderTabs(); }

    function renderTabs() {
        $('tabs').innerHTML = TABS.map(t =>
            `<button class="tab ${activeTab === t.id ? 'active' : ''}" data-tab="${t.id}" ${t.ready() ? '' : 'disabled'}>${t.label}</button>`
        ).join('');
        document.querySelectorAll('.tab').forEach(b => b.onclick = () => setTab(b.dataset.tab));

        const body = $('calcBody');
        if (activeTab === 'keys' && keys) body.innerHTML = keysCalc();
        else if (activeTab === 'encrypt' && sent) body.innerHTML = cipherCalc(sent, keys.e, 'encrypt');
        else if (activeTab === 'eva' && cracked) body.innerHTML = evaCalc();
        else if (activeTab === 'decrypt' && decrypted) body.innerHTML = cipherCalc(decrypted.rows, decrypted.d, 'decrypt');
        else body.innerHTML = '<span style="color:var(--muted)">Beregningerne bag RSA vises her trin for trin, efterhånden som du går frem.</span>';

        // Klik på en række viser square-and-multiply for det tegn
        body.querySelectorAll('tr.pick').forEach(tr => tr.onclick = () => { selected = +tr.dataset.i; renderTabs(); });
    }

    // Lange tabeller (2046 runder for et stort d) vises som start og slutning
    function trim(rows, columns, keep = 4) {
        if (rows.length <= 20) return rows.join('');
        return [...rows.slice(0, keep), `<tr class="gap"><td colspan="${columns}">… ${rows.length - 2 * keep} runder mere …</td></tr>`, ...rows.slice(-keep)].join('');
    }

    function keysCalc() {
        const k = keys;
        const big = isBig();
        const euclid = k.euclid.rows.map(r => `<tr><td>${num(r.a)}</td><td>${num(r.b)}</td><td>${num(r.tmp)}</td></tr>`).join('');
        const inv = k.inverse.rows.map((r, i) =>
            `<tr><td>${i}</td><td>${r.quotient === null ? '' : num(r.quotient)}</td><td>${num(r.r)}</td><td>${num(r.t)}</td></tr>`).join('');
        return `
            <div class="calc-h">Trin 1 — vælg to primtal</div>
            ${big
                ? `<div>p og q er to primtal på ${digits(k.p)} og ${digits(k.q)} cifre (1024 bit hver):</div>
                   <div class="full">p = ${k.p}</div><div class="full">q = ${k.q}</div>
                   <div>Store primtal findes kun her på siden: Java-versionen bruger <span class="eq">long</span>, og (n − 1)² skal kunne ligge i en long.
                   Siden regner med samme løkker, bare med JavaScripts BigInt.</div>`
                : `<div class="eq">p = ${k.p}, q = ${k.q}</div>`}
            <div>I Java tjekkes de med <span class="eq">BigInteger.isProbablePrime(40)</span> (Miller-Rabin):
            et sammensat tal slipper igennem med sandsynlighed højst 2<sup>-40</sup>.</div>

            <div class="calc-h">Trin 2 — modulus</div>
            <div class="eq">n = p × q = ${num(k.p)} × ${num(k.q)} = <span class="hl">${num(k.n)}</span>${big ? ` (${digits(k.n)} cifre, ${bits(k.n)} bit)` : ''}</div>

            <div class="calc-h">Trin 3 — Euler's totient</div>
            <div class="eq">φ(n) = (p − 1) × (q − 1) = ${num(k.p - 1n)} × ${num(k.q - 1n)} = <span class="hl">${num(k.phi)}</span></div>

            <div class="calc-h">Trin 4 — tjek public exponent e = ${k.e}</div>
            <div>1 &lt; ${k.e} &lt; φ(n) ✓ og gcd(e, φ(n)) med Euklids algoritme (<span class="eq">SimpleRsa.gcd</span>, én række pr. runde):</div>
            <table><tr><th>a</th><th>b</th><th>tmp = a % b</th></tr>${euclid}</table>
            <div class="eq">→ gcd = <span class="hl">${k.euclid.gcd}</span> ✓ &nbsp;(første runde bytter bare om på a og b, fordi e &lt; φ(n))</div>

            <div class="calc-h">Trin 5 — private exponent d = e⁻¹ mod φ(n) (udvidet Euklid)</div>
            <div>I Java: <span class="eq">BigInteger.modInverse</span>, som bag kulissen gør præcis dette:
            Euklid køres, mens t holder styr på hvor mange e'er hver rest består af.</div>
            <div class="two">
                <table><tr><th>#</th><th>kvotient</th><th>rest r</th><th>t</th></tr>${inv}</table>
                <div class="eq" style="margin-top:8px">
                    Når resten bliver 1, er t koefficienten foran e:<br>
                    t = ${num(k.inverse.rawT)} → d = t mod φ(n) = <span class="hl">${num(k.d)}</span><br><br>
                    Tjek: (e × d) mod φ(n) = <span class="hl">${(k.e * k.d) % k.phi}</span> ✓
                </div>
            </div>

            <div class="calc-h">Resultat</div>
            <div class="eq">Public key (n, e) = (${num(k.n)}, ${num(k.e)})  ·  Private key (n, d) = (${num(k.n)}, ${num(k.d)})</div>`;
    }

    // Tabel over alle tegn + square-and-multiply for det valgte tegn
    function cipherCalc(rows, exp, mode) {
        const enc = mode === 'encrypt';
        const n = keys.n;
        const head = enc
            ? '<tr><th>#</th><th>Tegn</th><th>m (code point)</th><th>c = m<sup>e</sup> mod n</th></tr>'
            : '<tr><th>#</th><th>c</th><th>m = c<sup>d</sup> mod n</th><th>Tegn</th></tr>';
        const body = rows.map((r, i) => {
            const cls = 'pick' + (i === selected ? ' sel' : '');
            return enc
                ? `<tr class="${cls}" data-i="${i}"><td>${i}</td><td class="c">${showChar(r.ch)}</td><td>${num(r.m)}</td><td>${num(r.c)}</td></tr>`
                : `<tr class="${cls}" data-i="${i}"><td>${i}</td><td>${num(r.c)}</td><td>${num(r.m)}</td><td class="c">${showChar(r.ch)}</td></tr>`;
        }).join('');

        const r = rows[selected];
        const base = enc ? r.m : r.c;
        const sm = modPowSteps(base, exp, n);
        const smRows = sm.rows.map(s =>
            `<tr><td>${num(s.exponent)}</td><td class="c">${s.bit}</td><td>${num(s.base)}</td>
             <td>${s.bit ? `${num(s.before)} × ${num(s.base)} mod n = <b>${num(s.result)}</b>` : `${num(s.result)} (uændret)`}</td></tr>`);

        const sym = enc ? 'e' : 'd';
        const expText = bits(exp) <= 20 ? `${exp} = ${exp.toString(2)}₂` : `${num(exp)} (${bits(exp)} bit)`;
        const intro = enc
            ? `Alice laver hvert tegn om til sit Unicode code point m og krypterer med Bobs public key: c = m<sup>${keys.e}</sup> mod n.`
            : `Bob dekrypterer hvert tal med ${decrypted.wrong ? `en <b style="color:var(--bad)">forkert</b> private key d = ${exp}` : `sin private key d = ${num(exp)}`}: m = c<sup>d</sup> mod n.`;

        return `
            <div>${intro} Klik på en række for at se udregningen (<span class="eq">SimpleRsa.modPow</span>).</div>
            <div class="two">
                <table>${head}${body}</table>
                <div>
                    <div class="calc-h">Square-and-multiply for række ${selected}: ${num(base)}<sup>${sym}</sup> mod n</div>
                    <div style="color:var(--muted);font-size:0.8rem">${sym} = ${expText} — for hver bit: gang result med base hvis bit = 1, kvadrér så base.
                    Én runde pr. bit: ${sm.rows.length} runder.</div>
                    <table><tr><th>${sym} tilbage</th><th>bit</th><th>base</th><th>result</th></tr>${trim(smRows, 4)}</table>
                    <div class="eq">${num(base)}<sup>${sym}</sup> mod n = <span class="hl">${num(sm.result)}</span>
                    ${enc ? '' : ` → '${showChar(toChar(sm.result))}'`}</div>
                </div>
            </div>`;
    }

    function evaCalc() {
        const n = keys.n;
        const samples = [2n, 3n, 5n, 7n, 9n, 11n].map(k => `${num(n)} mod ${k} = ${num(n % k)}`).join('<br>');
        if (cracked.failed) {
            const sqrtDigits = Math.ceil(digits(n) / 2);
            return `
                <div>Eva kender kun den offentlige nøgle (n, e = ${keys.e}) og ciphertexten.
                Hele sikkerheden i RSA hviler på, at det er svært at finde p og q ud fra n.</div>

                <div class="calc-h">Trial division af n (MainRsa.trialDivision)</div>
                <div class="eq">${samples}<br>…<br>n mod ${cracked.last} = ${num(n % cracked.last)}<br>
                → ingen faktor efter ${cracked.tries.toLocaleString('da-DK')} forsøg</div>

                <div class="calc-h">Hvorfor giver hun op?</div>
                <div>Trial division er O(√n). n har ${digits(n)} cifre, så √n har ${sqrtDigits} cifre (≈ 2<sup>1024</sup>).
                Det er præcis samme algoritme, som knækkede de små primtal — tallet er bare for stort.
                Uden p og q kan Eva ikke regne φ(n) og dermed ikke d.</div>`;
        }
        const { p, q, tries, stolen, text } = cracked;
        return `
            <div>Eva kender kun den offentlige nøgle (n = ${n}, e = ${keys.e}) og ciphertexten.
            Hele sikkerheden i RSA hviler på, at det er svært at finde p og q ud fra n.</div>

            <div class="calc-h">Trin 1 — faktorisér n med trial division (MainRsa.trialDivision)</div>
            <div class="eq">Prøv 2, og så kun ulige divisorer 3, 5, 7, … op til √n ≈ ${Math.floor(Math.sqrt(Number(n)))}:<br>${samples}<br>…<br>
            ${n} mod ${p} = <span class="hl">0</span> → p = ${p}, q = ${n} / ${p} = ${q}  (${tries} forsøg)</div>

            <div class="calc-h">Trin 2 — nu kan Eva gøre præcis det samme som Bob (MainRsa.crack)</div>
            <div class="eq">φ(n) = (${p} − 1) × (${q} − 1) = ${stolen.phi}<br>
            d = ${keys.e}⁻¹ mod ${stolen.phi} = <span class="hl">${stolen.d}</span></div>

            <div class="calc-h">Trin 3 — dekryptér</div>
            <div class="eq">m = c<sup>${stolen.d}</sup> mod ${n} for hvert tal → "<span class="hl">${showText(text)}</span>"</div>

            <div class="calc-h">Hvorfor virker det?</div>
            <div>Trial division er O(√n). Her er √n ≈ ${Math.floor(Math.sqrt(Number(n)))}, så det tager et øjeblik.
            Med et 2048-bit n er √n ≈ 2<sup>1024</sup> — umuligt at gennemsøge. Prøv det med <b>store primtal</b>.</div>`;
    }

    // =====================================================================
    // Opstart / reset
    // =====================================================================
    function reset() {
        history.length = 0;
        state = 0; busy = false; keys = null; sent = null; cracked = null; decrypted = null;
        activeTab = 'keys'; selected = 0;

        $('keyGrid').innerHTML = ['p', 'q', 'n', 'φ(n)', 'e', 'd'].map(k =>
            `<div class="k">${k}</div><div class="v">—</div><div></div>`).join('');
        $('bobPair').innerHTML = '<span class="placeholder">Ikke genereret</span>';
        $('aliceKey').innerHTML = '<span class="placeholder">Venter på Bob…</span>';
        $('evaKey').innerHTML = '<span class="placeholder">Intet opsnappet endnu</span>';
        if (!$('message').value) $('message').value = MESSAGE;
        $('msgErr').textContent = '';
        $('aliceCipher').innerHTML = '<span class="placeholder">Ingen ciphertext endnu</span>';
        $('evaCipher').innerHTML = '<span class="placeholder">Intet opsnappet endnu</span>';
        $('evaNoKey').textContent = 'Eva har ikke Bobs private key (d) — kun tal uden mening';
        $('crackOut').style.display = 'none';
        $('bobInbox').innerHTML = '<span class="placeholder">Ingen besked</span>';
        $('bobResult').innerHTML = '<span class="placeholder">—</span>';
        $('bobVerdict').textContent = '';
        $('wrongKey').checked = false;
        $('wrongD').textContent = WRONG_D;
        $('compare').classList.remove('show');
        render();
    }

    $('btnKeys').onclick = onGenerateKeys;
    $('btnShare').onclick = onSharePublicKey;
    $('btnSend').onclick = onSend;
    $('btnDecrypt').onclick = onDecrypt;
    $('btnCrack').onclick = onCrack;
    $('reset').onclick = () => { if (!busy) reset(); };
    $('back').onclick = goBack;
    $('forward').onclick = () => { const action = nextAction(); if (!busy && action) action(); };
    document.querySelectorAll('#modes button').forEach(b => b.onclick = () => {
        if (busy) return;
        mode = b.dataset.mode;
        reset();
    });

    reset();
})();
