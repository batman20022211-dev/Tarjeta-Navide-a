(() => {
    const W = 360, H = 480;  
    const WI = 360, HI = 340;   
    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    const card = document.getElementById('card');
    const msg = document.getElementById('mensaje');
    function preparaCanvas(id, w, h) {
        const cv = document.getElementById(id);
        cv.width = w * DPR;
        cv.height = h * DPR;
        const g = cv.getContext('2d');
        g.setTransform(DPR, 0, 0, DPR, 0, 0);
        return g;
    }
    const gTarjeta = preparaCanvas('tarjeta', W, H);
    const gCasita = preparaCanvas('casita', WI, HI);
    function rng(seed) {
        let s = seed;
        return () => (s = (s * 16807) % 2147483647) / 2147483647;
    }
    function easeOutBounce(x) {
        const n1 = 7.5625, d1 = 2.75;
        if (x < 1 / d1) return n1 * x * x;
        if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
        if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
        return n1 * (x -= 2.625 / d1) * x + 0.984375;
    }
    const CX = 180;
    const ESTRELLA = { x: CX, y: 80, r: 24 };
    const TRONCO = { x: CX - 13, y: 376, w: 26, h: 40 };
    const PISOS = [
        { a: 100, b: 232, hw: 64 },
        { a: 162, b: 300, hw: 82 },
        { a: 232, b: 352, hw: 100 },
        { a: 290, b: 384, hw: 118 },
    ];
    const anchoEn = (p, y) => p.hw * (y - p.a) / (p.b - p.a);
    function triangulo(g, p) {
        g.beginPath();
        g.moveTo(CX, p.a);
        g.lineTo(CX + p.hw, p.b);
        g.lineTo(CX - p.hw, p.b);
        g.closePath();
    }
    const COLORES_LUZ = ['#ffd54a', '#ff4d4d', '#4fc3f7', '#7CFC00', '#ff8fb1', '#ffffff'];
    const guirnaldas = [];
    const luces = [];
    PISOS.forEach((p, i) => {
        const y0 = p.a + (p.b - p.a) * 0.4;
        const w = anchoEn(p, y0) - 6;
        const cable = [];
        for (let s = 0; s <= 1.0001; s += 0.02) {
            cable.push({ x: CX + (s * 2 - 1) * w, y: y0 + Math.sin(s * Math.PI) * 16 });
        }
        guirnaldas.push(cable);
        for (let j = 0; j <= 6; j++) {
            const s = j / 6;
            luces.push({
                x: CX + (s * 2 - 1) * w,
                y: y0 + Math.sin(s * Math.PI) * 16 + 1,
                c: (i * 7 + j) % COLORES_LUZ.length,
            });
        }
    });
    const VERDES = ['#0a4d1c', '#0f6b28', '#178a35', '#23a046', '#0b5a22', '#2fb355'];
    const BOLAS = {
        rojo:  ['#ffb3b3', '#e0242b', '#6b0010'],
        plata: ['#ffffff', '#c3ccd6', '#5e6873'],
        oro:   ['#fff4b8', '#f5c542', '#8a6010'],
        rosa:  ['#ffe0ee', '#ff77a9', '#b0306f'],
    };
    function hoja(g, L, A) {
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(L / 2, -A, L, 0);
        g.quadraticCurveTo(L / 2, A, 0, 0);
        g.closePath();
    }
    function bola(g, x, y, r, c) {
        const grad = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
        grad.addColorStop(0, c[0]);
        grad.addColorStop(0.55, c[1]);
        grad.addColorStop(1, c[2]);
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fillStyle = grad;
        g.fill();
        g.fillStyle = '#c9a227';
        g.fillRect(x - r * 0.4, y - r - 2.2, r * 0.8, 2.6);
        g.beginPath();
        g.arc(x - r * 0.4, y - r * 0.4, r * 0.2, 0, Math.PI * 2);
        g.fillStyle = 'rgba(255,255,255,.85)';
        g.fill();
    }
    function construyeArbol() {
        const c = document.createElement('canvas');
        c.width = W * DPR;
        c.height = H * DPR;
        const g = c.getContext('2d');
        g.setTransform(DPR, 0, 0, DPR, 0, 0);
        const rnd = rng(2026);
        const cielo = g.createLinearGradient(0, 0, 0, H);
        cielo.addColorStop(0, '#071a2e');
        cielo.addColorStop(1, '#0f3b2b');
        g.fillStyle = cielo;
        g.fillRect(0, 0, W, H);
        for (let i = 0; i < 40; i++) {
            g.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.5})`;
            g.fillRect(rnd() * W, rnd() * 300, 1.4, 1.4);
        }
        g.fillStyle = '#f4f8ff';
        g.beginPath();
        g.ellipse(CX, 440, 240, 62, 0, 0, Math.PI * 2);
        g.fill();
        const tronco = g.createLinearGradient(TRONCO.x, 0, TRONCO.x + TRONCO.w, 0);
        tronco.addColorStop(0, '#5a3418');
        tronco.addColorStop(1, '#8b5a2b');
        g.fillStyle = tronco;
        g.fillRect(TRONCO.x, TRONCO.y, TRONCO.w, TRONCO.h);
        PISOS.forEach((p) => {
            triangulo(g, p);
            const grad = g.createLinearGradient(0, p.a, 0, p.b);
            grad.addColorStop(0, '#0f6b28');
            grad.addColorStop(1, '#063d16');
            g.fillStyle = grad;
            g.fill();
            g.save();
            triangulo(g, p);
            g.clip();
            for (let k = 0; k < 320; k++) {
                const y = p.a + rnd() * (p.b - p.a);
                const x = CX + (rnd() * 2 - 1) * anchoEn(p, y);
                const ang = (x < CX ? Math.PI - 0.6 : 0.6) + (rnd() - 0.5) * 0.8;
                g.save();
                g.translate(x, y);
                g.rotate(ang);
                hoja(g, 6 + rnd() * 5, 2 + rnd() * 1.6);
                g.fillStyle = VERDES[Math.floor(rnd() * VERDES.length)];
                g.fill();
                g.strokeStyle = 'rgba(0,20,8,.35)';
                g.lineWidth = 0.5;
                g.stroke();
                g.restore();
            }
            g.fillStyle = 'rgba(0,25,10,.35)';
            g.fillRect(CX - p.hw - 2, p.b - 5, p.hw * 2 + 4, 6);
            g.restore();
        });
        g.strokeStyle = 'rgba(20,20,20,.55)';
        g.lineWidth = 1;
        guirnaldas.forEach((cable) => {
            g.beginPath();
            cable.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)));
            g.stroke();
        });
        const tipos = Object.keys(BOLAS);
        const puestas = [];
        let n = 0, intentos = 0;
        while (n < 30 && intentos < 500) {
            intentos++;
            const p = PISOS[Math.floor(rnd() * PISOS.length)];
            const y = p.a + 18 + rnd() * (p.b - p.a - 30);
            const w = anchoEn(p, y) - 10;
            if (w <= 0) continue;
            const x = CX + (rnd() * 2 - 1) * w;
            const r = 5 + rnd() * 2.5;
            if (puestas.some((q) => Math.hypot(q.x - x, q.y - y) < q.r + r + 3)) continue;
            puestas.push({ x, y, r });
            bola(g, x, y, r, BOLAS[tipos[n % tipos.length]]);
            n++;
        }
        return c;
    }
    const arbolBase = construyeArbol();
    function dibujaLuces(g, t) {
        luces.forEach((l, i) => {
            const brillo = 0.55 + 0.45 * Math.max(0, Math.sin(t * 2.5 + i * 0.9));
            const col = COLORES_LUZ[l.c];
            g.save();
            g.globalAlpha = brillo;
            g.shadowColor = col;
            g.shadowBlur = 10;
            g.fillStyle = col;
            g.beginPath();
            g.arc(l.x, l.y, 3.2, 0, Math.PI * 2);
            g.fill();
            g.restore();
        });
    }
    function dibujaEstrella(g, t) {
        const r = ESTRELLA.r * (1 + Math.sin(t * 2) * 0.04);
        g.save();
        g.translate(ESTRELLA.x, ESTRELLA.y);
        g.shadowColor = '#ffe066';
        g.shadowBlur = 18 + Math.sin(t * 2) * 6;
        g.beginPath();
        for (let k = 0; k < 10; k++) {
            const rad = k % 2 === 0 ? r : r * 0.45;
            const ang = -Math.PI / 2 + k * Math.PI / 5;
            g.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }
        g.closePath();
        const grad = g.createLinearGradient(0, -r, 0, r);
        grad.addColorStop(0, '#fff6b0');
        grad.addColorStop(0.5, '#ffd23f');
        grad.addColorStop(1, '#e09a00');
        g.fillStyle = grad;
        g.fill();
        g.restore();
    }
    function nuevoCopo(z, enAlgunLugar) {
        return {
            x: z.x0 + Math.random() * (z.x1 - z.x0),
            y: enAlgunLugar ? Math.random() * z.h : -10,
            r: 0.8 + Math.random() * 2.2,
            v: 18 + Math.random() * 26,
            ph: Math.random() * Math.PI * 2,
        };
    }
    function creaNieve(n, z) {
        const copos = [];
        for (let i = 0; i < n; i++) copos.push(nuevoCopo(z, true));
        return copos;
    }
    function mueveNieve(copos, dt, z, t) {
        copos.forEach((c) => {
            c.y += c.v * dt;
            c.x += Math.sin(t * 0.8 + c.ph) * 12 * dt;
            if (c.y > z.suelo) Object.assign(c, nuevoCopo(z, false));
        });
    }
    function dibujaNieve(g, copos) {
        g.fillStyle = 'rgba(255,255,255,.9)';
        g.beginPath();
        copos.forEach((c) => {
            g.moveTo(c.x + c.r, c.y);
            g.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        });
        g.fill();
    }
    const ESTRELLAS_CASITA = (() => {
        const r = rng(99);
        const a = [];
        for (let i = 0; i < 26; i++) a.push({ x: r() * WI, y: r() * 170, ph: r() * 6 });
        return a;
    })();
    const DULCES = [
        { x: 138, y: 252, c: '#e63946' }, { x: 170, y: 246, c: '#2a9d8f' },
        { x: 224, y: 262, c: '#f1faee' }, { x: 150, y: 176, c: '#e63946' },
        { x: 118, y: 180, c: '#2a9d8f' }, { x: 176, y: 190, c: '#ffd166' },
        { x: 236, y: 186, c: '#e63946' }, { x: 192, y: 150, c: '#ffd166' },
    ];
    function casa(g, t) {
        const cuerpo = g.createLinearGradient(110, 0, 250, 0);
        cuerpo.addColorStop(0, '#d89248');
        cuerpo.addColorStop(1, '#a8612a');
        g.fillStyle = cuerpo;
        g.fillRect(110, 210, 140, 120);
        g.fillStyle = '#9a5424';
        g.fillRect(202, 130, 20, 52);
        g.fillStyle = '#fff';
        g.fillRect(199, 126, 26, 8);
        for (let k = 0; k < 3; k++) {
            const p = (t * 0.35 + k / 3) % 1;
            g.globalAlpha = (1 - p) * 0.45;
            g.fillStyle = '#fff';
            g.beginPath();
            g.arc(213 + Math.sin(p * 6 + k) * 5, 122 - p * 50, 3 + p * 7, 0, Math.PI * 2);
            g.fill();
        }
        g.globalAlpha = 1;
        g.beginPath();
        g.moveTo(180, 110);
        g.lineTo(90, 218);
        g.lineTo(270, 218);
        g.closePath();
        g.fillStyle = '#b8642a';
        g.fill();
        g.beginPath();
        g.moveTo(180, 110);
        g.lineTo(147, 150);
        g.quadraticCurveTo(163, 140, 180, 156);
        g.quadraticCurveTo(197, 140, 213, 150);
        g.closePath();
        g.fillStyle = '#fff';
        g.fill();
        g.fillStyle = '#fff';
        g.beginPath();
        for (let x = 90; x <= 270; x += 12) {
            g.moveTo(x + 6, 218);
            g.arc(x, 218, 6, 0, Math.PI);
        }
        g.fill();
        DULCES.forEach((d) => {
            g.beginPath();
            g.arc(d.x, d.y, 4, 0, Math.PI * 2);
            g.fillStyle = d.c;
            g.fill();
            g.beginPath();
            g.arc(d.x - 1.2, d.y - 1.2, 1.2, 0, Math.PI * 2);
            g.fillStyle = 'rgba(255,255,255,.8)';
            g.fill();
        });
        [[124, 236], [208, 236]].forEach(([x, y]) => {
            const brillo = 0.82 + 0.18 * Math.sin(t * 3 + x);
            const v = g.createLinearGradient(0, y, 0, y + 30);
            v.addColorStop(0, '#fff3a0');
            v.addColorStop(1, '#ffb84d');
            g.globalAlpha = brillo;
            g.fillStyle = v;
            g.fillRect(x, y, 28, 30);
            g.globalAlpha = 1;
            g.fillStyle = '#fff';
            g.fillRect(x - 3, y - 3, 34, 4);
            g.fillRect(x - 3, y + 30, 34, 4);
            g.fillRect(x - 3, y, 4, 30);
            g.fillRect(x + 27, y, 4, 30);
            g.fillRect(x + 12, y, 4, 30);
            g.fillRect(x, y + 12, 28, 4);
        });
        g.beginPath();
        g.moveTo(166, 330);
        g.lineTo(166, 290);
        g.arc(180, 290, 14, Math.PI, 0);
        g.lineTo(194, 330);
        g.closePath();
        g.fillStyle = '#5a2d0c';
        g.fill();
        g.strokeStyle = '#fff';
        g.lineWidth = 3;
        g.stroke();
        g.beginPath();
        g.arc(188, 312, 2, 0, Math.PI * 2);
        g.fillStyle = '#f5c542';
        g.fill();
        [[84, 332, '#ff4d6d'], [280, 334, '#ffd166'], [70, 342, '#06d6a0'], [292, 344, '#9d4edd']].forEach(([x, y, c]) => {
            g.beginPath();
            g.ellipse(x, y, 5, 3.5, 0, 0, Math.PI * 2);
            g.fillStyle = c;
            g.fill();
        });
    }
    function dibujaCasita(g, t) {
        g.clearRect(0, 0, WI, HI);

        const cielo = g.createLinearGradient(0, 0, 0, HI);
        cielo.addColorStop(0, '#0b1f3f');
        cielo.addColorStop(1, '#2d5a8f');
        g.fillStyle = cielo;
        g.fillRect(0, 0, WI, HI);

        g.beginPath();
        g.arc(312, 52, 17, 0, Math.PI * 2);
        g.fillStyle = '#fff7d6';
        g.fill();

        ESTRELLAS_CASITA.forEach((e) => {
            g.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(t * 1.3 + e.ph));
            g.fillStyle = '#fff';
            g.fillRect(e.x, e.y, 1.5, 1.5);
        });
        g.globalAlpha = 1;
        g.fillStyle = '#f4f8ff';
        g.beginPath();
        g.ellipse(180, 340, 262, 42, 0, 0, Math.PI * 2);
        g.fill();
        const k = Math.min(1, t / 2.5);
        const e = k * k * (3 - 2 * k);
        g.beginPath();
        g.ellipse(180, 332, 124 * e + 0.01, 16 * e + 0.01, 0, 0, Math.PI * 2);
        g.fill();
        if (t > 2.5) {
            const p = Math.min(1, (t - 2.5) / 1.4);
            const dy = -230 * (1 - easeOutBounce(p));
            g.save();
            g.translate(0, dy);
            casa(g, t);
            g.restore();
        }
    }
    const zonaPortada = { x0: 0, x1: W, h: H, suelo: H - 4 };
    const zonaCasita = { x0: 0, x1: WI, h: HI, suelo: HI - 4 };
    const zonaCasa = { x0: 96, x1: 264, h: HI, suelo: 330 };
    const nieveP = creaNieve(55, zonaPortada);
    const nieveC = creaNieve(60, zonaCasita);
    const nieveZ = creaNieve(45, zonaCasa);
    const T0 = performance.now();
    let ultimo = T0;
    let mostrado = false;
    function frame(now) {
        const t = (now - T0) / 1000;
        const dt = Math.min(0.05, (now - ultimo) / 1000);
        ultimo = now;
        gTarjeta.clearRect(0, 0, W, H);
        gTarjeta.drawImage(arbolBase, 0, 0, W, H);
        dibujaLuces(gTarjeta, t);
        dibujaEstrella(gTarjeta, t);
        mueveNieve(nieveP, dt, zonaPortada, t);
        dibujaNieve(gTarjeta, nieveP);
        dibujaCasita(gCasita, t);
        mueveNieve(nieveC, dt, zonaCasita, t);
        dibujaNieve(gCasita, nieveC);
        mueveNieve(nieveZ, dt, zonaCasa, t);
        dibujaNieve(gCasita, nieveZ);
        if (!mostrado && t > 5) {
            msg.classList.add('mostrar');
            mostrado = true;
        }
        requestAnimationFrame(frame);
    }
    function alterna() {
        card.classList.toggle('abierta');
        card.setAttribute('aria-expanded', card.classList.contains('abierta'));
    }
    card.addEventListener('click', alterna);
    card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            alterna();
        }
    });
    requestAnimationFrame(frame);
})();
