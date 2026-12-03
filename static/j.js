// Tarjeta navideña: árbol con luces y estrella en la portada,
// casita de galleta con nieve en el interior.
(() => {
    const W = 360, H = 480;     // tamaño lógico de la portada
    const WI = 360, HI = 340;   // tamaño lógico del interior (casita)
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

    /* ---------- utilidades ---------- */

    // Generador con semilla: el árbol se ve igual en cada carga
    function rng(seed) {
        let s = seed;
        return () => (s = (s * 16807) % 2147483647) / 2147483647;
    }

    // Rebote al caer (easing)
    function easeOutBounce(x) {
        const n1 = 7.5625, d1 = 2.75;
        if (x < 1 / d1) return n1 * x * x;
        if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
        if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
        return n1 * (x -= 2.625 / d1) * x + 0.984375;
    }

    /* ---------- geometría del árbol ---------- */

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

    // Cables y luces de la guirnalda (una por piso)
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

    /* ---------- dibujo estático del árbol (se hace una sola vez) ---------- */

    const VERDES = ['#0a4d1c', '#0f6b28', '#178a35', '#23a046', '#0b5a22', '#2fb355'];
    const BOLAS = {
        rojo:  ['#ffb3b3', '#e0242b', '#6b0010'],
        plata: ['#ffffff', '#c3ccd6', '#5e6873'],
        oro:   ['#fff4b8', '#f5c542', '#8a6010'],
        rosa:  ['#ffe0ee', '#ff77a9', '#b0306f'],
    };

    // Hoja con forma de gota
    function hoja(g, L, A) {
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(L / 2, -A, L, 0);
        g.quadraticCurveTo(L / 2, A, 0, 0);
        g.closePath();
    }

    // Esfera con brillo y tapita dorada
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

        // Cielo nocturno
        const cielo = g.createLinearGradient(0, 0, 0, H);
        cielo.addColorStop(0, '#071a2e');
        cielo.addColorStop(1, '#0f3b2b');
        g.fillStyle = cielo;
        g.fillRect(0, 0, W, H);

        for (let i = 0; i < 40; i++) {
            g.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.5})`;
            g.fillRect(rnd() * W, rnd() * 300, 1.4, 1.4);
        }

        // Suelo nevado
        g.fillStyle = '#f4f8ff';
        g.beginPath();
        g.ellipse(CX, 440, 240, 62, 0, 0, Math.PI * 2);
        g.fill();

        // Tronco
        const tronco = g.createLinearGradient(TRONCO.x, 0, TRONCO.x + TRONCO.w, 0);
        tronco.addColorStop(0, '#5a3418');
        tronco.addColorStop(1, '#8b5a2b');
        g.fillStyle = tronco;
        g.fillRect(TRONCO.x, TRONCO.y, TRONCO.w, TRONCO.h);

        // Pisos del árbol con textura de hojas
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
            // sombra en la base de cada piso
            g.fillStyle = 'rgba(0,25,10,.35)';
            g.fillRect(CX - p.hw - 2, p.b - 5, p.hw * 2 + 4, 6);
            g.restore();
        });

        // Cables de la guirnalda
        g.strokeStyle = 'rgba(20,20,20,.55)';
        g.lineWidth = 1;
        guirnaldas.forEach((cable) => {
            g.beginPath();
            cable.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)));
            g.stroke();
        });

        // Esferas: rojas, plateadas, doradas y rosas (sin encimarse)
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

    /* ---------- partes animadas de la portada ---------- */

    // Luces que parpadean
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

    // Estrella dorada que pulsa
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

    /* ---------- nieve ---------- */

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

    /* ---------- casita de galleta (interior) ---------- */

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

    // Casita: se dibuja en (0,0) y luego se mueve con translate
    function casa(g, t) {
        // cuerpo
        const cuerpo = g.createLinearGradient(110, 0, 250, 0);
        cuerpo.addColorStop(0, '#d89248');
        cuerpo.addColorStop(1, '#a8612a');
        g.fillStyle = cuerpo;
        g.fillRect(110, 210, 140, 120);

        // chimenea con nieve arriba
        g.fillStyle = '#9a5424';
        g.fillRect(202, 130, 20, 52);
        g.fillStyle = '#fff';
        g.fillRect(199, 126, 26, 8);

        // humito que sube de la chimenea
        for (let k = 0; k < 3; k++) {
            const p = (t * 0.35 + k / 3) % 1;
            g.globalAlpha = (1 - p) * 0.45;
            g.fillStyle = '#fff';
            g.beginPath();
            g.arc(213 + Math.sin(p * 6 + k) * 5, 122 - p * 50, 3 + p * 7, 0, Math.PI * 2);
            g.fill();
        }
        g.globalAlpha = 1;

        // techo
        g.beginPath();
        g.moveTo(180, 110);
        g.lineTo(90, 218);
        g.lineTo(270, 218);
        g.closePath();
        g.fillStyle = '#b8642a';
        g.fill();

        // nieve sobre el techo
        g.beginPath();
        g.moveTo(180, 110);
        g.lineTo(147, 150);
        g.quadraticCurveTo(163, 140, 180, 156);
        g.quadraticCurveTo(197, 140, 213, 150);
        g.closePath();
        g.fillStyle = '#fff';
        g.fill();

        // glaseado que escurre por el alero
        g.fillStyle = '#fff';
        g.beginPath();
        for (let x = 90; x <= 270; x += 12) {
            g.moveTo(x + 6, 218);
            g.arc(x, 218, 6, 0, Math.PI);
        }
        g.fill();

        // dulces de colores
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

        // ventanas con luz cálida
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

        // puerta en arco: se abre hacia la izquierda en cada vuelta de Santa
        const ab = apertura(tiempoSanta(t));
        const w = 28 * (1 - 0.72 * ab);
        // interior iluminado (se ve cuando la puerta está abierta)
        const luz = g.createLinearGradient(0, 290, 0, 330);
        luz.addColorStop(0, '#ffe08a');
        luz.addColorStop(1, '#c2651a');
        g.beginPath();
        g.moveTo(166, 330);
        g.lineTo(166, 290);
        g.arc(180, 290, 14, Math.PI, 0);
        g.lineTo(194, 330);
        g.closePath();
        g.fillStyle = luz;
        g.fill();
        // hoja de la puerta
        g.beginPath();
        g.moveTo(166, 330);
        g.lineTo(166, 290);
        g.arc(166 + w / 2, 290, w / 2, Math.PI, 0);
        g.lineTo(166 + w, 330);
        g.closePath();
        g.fillStyle = '#5a2d0c';
        g.fill();
        g.strokeStyle = '#fff';
        g.lineWidth = 3;
        g.stroke();
        g.beginPath();
        g.arc(166 + w - 5, 312, 2, 0, Math.PI * 2);
        g.fillStyle = '#f5c542';
        g.fill();

        // gomitas al pie de la casa
        [[84, 332, '#ff4d6d'], [280, 334, '#ffd166'], [70, 342, '#06d6a0'], [292, 344, '#9d4edd']].forEach(([x, y, c]) => {
            g.beginPath();
            g.ellipse(x, y, 5, 3.5, 0, 0, Math.PI * 2);
            g.fillStyle = c;
            g.fill();
        });
    }

    /* ---------- Santa, renos y regalo ---------- */

    const CICLO = 16;                 // segundos por vuelta de Santa
    const INICIO_SANTA = 7;           // empieza después de que cae la casita
    const VEL_TRINEO = 55;            // px por segundo
    const TRINEO_X0 = -130;           // entra por la izquierda
    const CHIMENEA_X = 212;
    const Y_TRINEO = 62;
    const T_LANZA = (CHIMENEA_X - TRINEO_X0) / VEL_TRINEO;  // cuando el trineo está sobre la chimenea

    // Tiempo dentro del ciclo de Santa (null si todavía no empieza)
    const tiempoSanta = (t) => (t < INICIO_SANTA ? null : (t - INICIO_SANTA) % CICLO);

    // Un reno de perfil mirando a la derecha; paso = fase de las patas
    function dibujaReno(g, x, y, paso, conNariz) {
        // patas (galopan)
        g.strokeStyle = '#8b5a2b';
        g.lineWidth = 1.6;
        [-7, -2, 4, 9].forEach((dx, i) => {
            const a = Math.sin(paso + i * 1.6) * 0.6;
            g.beginPath();
            g.moveTo(x + dx, y + 3);
            g.lineTo(x + dx + Math.sin(a) * 6, y + 3 + Math.cos(a) * 6);
            g.stroke();
        });
        // cuerpo y cuello
        g.fillStyle = '#8b5a2b';
        g.beginPath();
        g.ellipse(x, y, 11, 5.5, 0, 0, Math.PI * 2);
        g.fill();
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(x + 7, y - 2);
        g.lineTo(x + 12, y - 9);
        g.stroke();
        // cabeza
        g.beginPath();
        g.ellipse(x + 14, y - 10, 4.5, 3.5, 0, 0, Math.PI * 2);
        g.fill();
        // cornamenta
        g.strokeStyle = '#5a3418';
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(x + 13, y - 13); g.lineTo(x + 9, y - 20);
        g.moveTo(x + 11, y - 17); g.lineTo(x + 7, y - 18);
        g.moveTo(x + 14, y - 13); g.lineTo(x + 18, y - 19);
        g.moveTo(x + 16, y - 16); g.lineTo(x + 20, y - 17);
        g.stroke();
        // cola
        g.fillStyle = '#fff';
        g.beginPath();
        g.arc(x - 11, y - 2, 2, 0, Math.PI * 2);
        g.fill();
        // nariz roja (Rudolph)
        if (conNariz) {
            g.save();
            g.shadowColor = '#ff2d2d';
            g.shadowBlur = 10;
            g.fillStyle = '#ff2d2d';
            g.beginPath();
            g.arc(x + 18.5, y - 10, 2.2, 0, Math.PI * 2);
            g.fill();
            g.restore();
        }
    }

    // Trineo con Santa y tres renos volando hacia la derecha
    function dibujaTrineo(g, sx, sy, tp) {
        const y = sy + Math.sin(tp * 6) * 1.5;   // pequeño rebote al volar

        // renos delante del trineo; el de la derecha lleva la nariz roja
        const renos = [0, 1, 2].map((i) => ({
            x: sx + 44 + i * 24,
            y: y - 6 + Math.sin(tp * 6 + i) * 2,
        }));

        // riendas
        g.strokeStyle = '#7a4a1e';
        g.lineWidth = 0.8;
        g.beginPath();
        g.moveTo(sx + 18, y - 14);
        renos.forEach((r) => g.lineTo(r.x - 11, r.y));
        g.stroke();

        renos.forEach((r, i) => dibujaReno(g, r.x, r.y, tp * 10 + i, i === 2));

        // trineo
        g.fillStyle = '#c1121f';
        g.beginPath();
        g.moveTo(sx - 20, y - 12);
        g.lineTo(sx + 20, y - 12);
        g.quadraticCurveTo(sx + 26, y - 4, sx + 18, y + 2);
        g.lineTo(sx - 18, y + 2);
        g.quadraticCurveTo(sx - 22, y - 4, sx - 20, y - 12);
        g.fill();
        g.strokeStyle = '#f5c542';
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(sx - 20, y - 12);
        g.lineTo(sx + 20, y - 12);
        g.stroke();
        // patín
        g.beginPath();
        g.moveTo(sx - 24, y + 7);
        g.quadraticCurveTo(sx, y + 9, sx + 24, y + 4);
        g.lineWidth = 2;
        g.stroke();

        // Santa
        g.fillStyle = '#c1121f';                 // cuerpo
        g.beginPath();
        g.ellipse(sx - 2, y - 20, 8, 9, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#fff';                    // cinturón
        g.fillRect(sx - 9, y - 16, 15, 2.5);
        g.fillStyle = '#f5cba7';                 // cara
        g.beginPath();
        g.arc(sx + 1, y - 31, 5.5, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#fff';                    // barba
        g.beginPath();
        g.ellipse(sx + 1, y - 27, 5.5, 4, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#c1121f';                 // gorro
        g.beginPath();
        g.moveTo(sx - 5, y - 34);
        g.lineTo(sx + 7, y - 34);
        g.lineTo(sx + 11, y - 45);
        g.closePath();
        g.fill();
        g.fillStyle = '#fff';
        g.beginPath();
        g.arc(sx + 11, y - 45, 2.5, 0, Math.PI * 2);
        g.fill();
        g.fillRect(sx - 6.5, y - 36, 14, 3);     // ribete del gorro
        g.strokeStyle = '#c1121f';               // brazo sosteniendo las riendas
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(sx + 4, y - 22);
        g.lineTo(sx + 18, y - 14);
        g.stroke();
    }

    // Regalo que cae por la chimenea (se dibuja antes de la casa, así se esconde dentro)
    function dibujaRegalo(g, tp) {
        const rel = tp - T_LANZA;
        if (rel < 0 || rel > 0.5) return;
        const y = Y_TRINEO + 4 + 0.5 * 600 * rel * rel;   // caída con gravedad
        const x = CHIMENEA_X;
        g.fillStyle = '#e63946';
        g.fillRect(x - 6, y - 6, 12, 12);
        g.fillStyle = '#f5c542';
        g.fillRect(x - 1, y - 6, 2, 12);
        g.fillRect(x - 6, y - 1, 12, 2);
    }

    /* ---------- puerta, galletita y luna ---------- */

    const clamp01 = (v) => Math.max(0, Math.min(1, v));

    // Qué tanto está abierta la puerta (0 = cerrada, 1 = abierta) en cada vuelta de Santa
    function apertura(tp) {
        if (tp === null) return 0;
        return clamp01((tp - 7.4) / 0.5) - clamp01((tp - 11.0) / 0.5);
    }

    // Silueta de la galletita: piernas y brazos gruesos con puntas redondeadas,
    // torso y cabeza. Con holgura > 0 la silueta sale más grande (para el borde).
    function trazaGalletita(g, brazo, holgura) {
        g.lineWidth = 6 + holgura * 2;
        g.lineCap = 'round';
        g.beginPath();
        // piernas (los pies quedan sobre (0,0))
        g.moveTo(-4.5, -12); g.lineTo(-5.5, -3);
        g.moveTo(4.5, -12); g.lineTo(5.5, -3);
        // brazos (el derecho puede saludar)
        g.moveTo(-5, -20); g.lineTo(-11, -14);
        g.moveTo(5, -20); g.lineTo(5 + Math.cos(brazo) * 10, -20 + Math.sin(brazo) * 10);
        g.stroke();
        // torso
        g.beginPath();
        g.ellipse(0, -17, 7.5 + holgura, 8.5 + holgura, 0, 0, Math.PI * 2);
        g.fill();
        // cabeza
        g.beginPath();
        g.arc(0, -31, 6.5 + holgura, 0, Math.PI * 2);
        g.fill();
    }

    // Galletita de jengibre con los pies en (0,0)
    function dibujaGalletitaLocal(g, t, saluda) {
        const brazo = saluda ? -1.2 + Math.sin(t * 9) * 0.5 : 0.5;

        // borde tostado oscuro: la misma silueta, un poco más grande, va detrás
        g.fillStyle = g.strokeStyle = '#7d4520';
        trazaGalletita(g, brazo, 1.2);

        // relleno dorado
        g.fillStyle = g.strokeStyle = '#d08a45';
        trazaGalletita(g, brazo, 0);

        // brillo suave para que parezca horneada y no plana
        g.globalAlpha = 0.3;
        g.fillStyle = '#f5d7a6';
        g.beginPath();
        g.ellipse(-2.6, -35, 2.2, 1.2, -0.5, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 1;

        // glaseado blanco: botones, sonrisa y ojos
        g.fillStyle = '#fff';
        [-21, -16, -11.5].forEach((yy) => {
            g.beginPath();
            g.arc(0, yy, 1.1, 0, Math.PI * 2);
            g.fill();
        });
        g.strokeStyle = '#fff';
        g.lineWidth = 1.2;
        g.lineCap = 'round';
        g.beginPath();
        g.arc(0, -29, 3, Math.PI * 0.15, Math.PI * 0.85);
        g.stroke();
        g.fillStyle = '#3b1f0a';
        [-2.4, 2.4].forEach((ex) => {
            g.beginPath();
            g.arc(ex, -32, 1, 0, Math.PI * 2);
            g.fill();
        });
    }

    // Galletita: aparece en la puerta, salta afuera, saluda y vuelve a entrar
    function dibujaGalletita(g, tp, t) {
        if (tp === null || tp < 7.9 || tp > 11.0) return;
        let x = 180, y = 332, s = 0.8, saluda = false;
        if (tp < 8.0) {                          // aparece en la puerta
            s = 0.8 * (tp - 7.9) / 0.1;
        } else if (tp < 8.8) {                   // salta hacia afuera
            const q = (tp - 8.0) / 0.8;
            x = 180 + 52 * q;
            y = 332 - Math.sin(q * Math.PI) * 18;
        } else if (tp < 10.4) {                  // se queda saludando
            x = 232;
            saluda = true;
        } else {                                 // regresa a la casa
            const q = (tp - 10.4) / 0.6;
            x = 232 - 52 * q;
            y = 332 - Math.sin(q * Math.PI) * 10;
            s = 0.8 * (1 - q);
        }
        if (s < 0.02) return;
        g.save();
        g.translate(x, y);
        g.scale(s, s);
        dibujaGalletitaLocal(g, t, saluda);
        g.restore();
    }

    // Luna: media luna con cráteres, se dibuja una sola vez
    function creaLuna() {
        const c = document.createElement('canvas');
        c.width = 80 * DPR;
        c.height = 80 * DPR;
        const m = c.getContext('2d');
        m.setTransform(DPR, 0, 0, DPR, 0, 0);
        // disco
        const disco = m.createRadialGradient(34, 34, 2, 40, 40, 18);
        disco.addColorStop(0, '#fffdf2');
        disco.addColorStop(1, '#eed98a');
        m.fillStyle = disco;
        m.beginPath();
        m.arc(40, 40, 18, 0, Math.PI * 2);
        m.fill();
        // cráteres
        [[29, 42, 2.6], [33, 49, 2.2], [27, 35, 1.6], [37, 52, 1.5]].forEach(([x, y, r]) => {
            m.fillStyle = 'rgba(160,125,50,.28)';
            m.beginPath();
            m.arc(x, y, r, 0, Math.PI * 2);
            m.fill();
        });
        // media luna: se recorta un disco desplazado
        m.globalCompositeOperation = 'destination-out';
        m.beginPath();
        m.arc(44, 36, 16, 0, Math.PI * 2);
        m.fill();
        return c;
    }
    const SPRITE_LUNA = creaLuna();

    /* ---------- escena del interior ---------- */

    // Escena del interior: nieve que se acumula, luego cae la casita
    function dibujaCasita(g, t) {
        g.clearRect(0, 0, WI, HI);

        const cielo = g.createLinearGradient(0, 0, 0, HI);
        cielo.addColorStop(0, '#0b1f3f');
        cielo.addColorStop(1, '#2d5a8f');
        g.fillStyle = cielo;
        g.fillRect(0, 0, WI, HI);

        // luna con halo (tocarla pausa la música)
        const pulso = musicaActiva ? 0.8 + 0.2 * Math.sin(t * 2) : 0.35;
        const halo = g.createRadialGradient(312, 52, 14, 312, 52, 46);
        halo.addColorStop(0, `rgba(255,240,180,${0.5 * pulso})`);
        halo.addColorStop(1, 'rgba(255,240,180,0)');
        g.fillStyle = halo;
        g.beginPath();
        g.arc(312, 52, 46, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = musicaActiva ? 1 : 0.8;
        g.drawImage(SPRITE_LUNA, 312 - 40, 52 - 40, 80, 80);
        g.globalAlpha = 1;

        ESTRELLAS_CASITA.forEach((e) => {
            g.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(t * 1.3 + e.ph));
            g.fillStyle = '#fff';
            g.fillRect(e.x, e.y, 1.5, 1.5);
        });
        g.globalAlpha = 1;

        // suelo nevado
        g.fillStyle = '#f4f8ff';
        g.beginPath();
        g.ellipse(180, 340, 262, 42, 0, 0, Math.PI * 2);
        g.fill();

        // montoncito de nieve donde irá la casa (crece en 2.5 s)
        const k = Math.min(1, t / 2.5);
        const e = k * k * (3 - 2 * k);
        g.beginPath();
        g.ellipse(180, 332, 124 * e + 0.01, 16 * e + 0.01, 0, 0, Math.PI * 2);
        g.fill();

        const tp = tiempoSanta(t);

        // regalo: va detrás de la casa para que "entre" por la chimenea
        if (tp !== null) dibujaRegalo(g, tp);

        // la casita cae desde arriba y rebota en su lugar
        if (t > 2.5) {
            const p = Math.min(1, (t - 2.5) / 1.4);
            const dy = -230 * (1 - easeOutBounce(p));
            g.save();
            g.translate(0, dy);
            casa(g, t);
            g.restore();
        }

        // galletita saliendo por la puerta
        dibujaGalletita(g, tp, t);

        // Santa con sus renos cruzando el cielo
        if (tp !== null) dibujaTrineo(g, TRINEO_X0 + tp * VEL_TRINEO, Y_TRINEO, tp);
    }

    /* ---------- música (Jingle Bells, dominio público) ---------- */

    const BPM = 130, PULSO = 60 / BPM;
    const MELODIA = [
        [329.63, 1], [329.63, 1], [329.63, 2],
        [329.63, 1], [329.63, 1], [329.63, 2],
        [329.63, 1], [392.00, 1], [261.63, 1], [293.66, 1], [329.63, 4],
        [349.23, 1], [349.23, 1], [349.23, 1], [349.23, 1],
        [349.23, 1], [329.63, 1], [329.63, 1], [329.63, 1],
        [329.63, 1], [293.66, 1], [293.66, 1], [329.63, 1],
        [293.66, 2], [392.00, 2],
    ];
    const BAJO = [65.41, 65.41, 65.41, 65.41, 87.31, 87.31, 98.0, 98.0];   // una nota por compás

    const EVENTOS = [];
    let acum = 0;
    MELODIA.forEach(([f, b]) => {
        EVENTOS.push({ t: acum * PULSO, f, d: b * PULSO, voz: 0 });
        acum += b;
    });
    BAJO.forEach((f, i) => EVENTOS.push({ t: i * 4 * PULSO, f, d: 4 * PULSO, voz: 1 }));
    EVENTOS.sort((a, b) => a.t - b.t);
    const DUR_LOOP = acum * PULSO;

    let musicaActiva = true;   // lo que eligió la persona con la luna
    let ctxAudio = null, salida = null, timerMusica = null, inicioLoop = 0, iEv = 0;

    // Se crea al abrir la tarjeta (los navegadores piden un clic antes de sonar)
    function iniciaAudio() {
        if (ctxAudio) {
            if (ctxAudio.state === 'suspended') ctxAudio.resume();
            return;
        }
        try {
            ctxAudio = new (window.AudioContext || window.webkitAudioContext)();
            salida = ctxAudio.createGain();
            salida.gain.value = 0;
            salida.connect(ctxAudio.destination);
        } catch (err) {
            ctxAudio = null;   // sin audio: la tarjeta se ve igual
        }
    }

    function tono(tipo, freq, cuando, dur, vol) {
        const o = ctxAudio.createOscillator();
        const g = ctxAudio.createGain();
        o.type = tipo;
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, cuando);
        g.gain.exponentialRampToValueAtTime(vol, cuando + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, cuando + dur);
        o.connect(g);
        g.connect(salida);
        o.start(cuando);
        o.stop(cuando + dur + 0.05);
    }

    function suena(ev, cuando) {
        if (ev.voz === 0) {
            tono('triangle', ev.f, cuando, ev.d * 0.95, 0.25);
            tono('sine', ev.f * 2, cuando, 0.3, 0.05);   // brillito tipo campanita
        } else {
            tono('sine', ev.f, cuando, ev.d * 0.9, 0.18);
        }
    }

    // Programa las notas que caen en los próximos 0.3 s
    function programaNotas() {
        if (!ctxAudio || ctxAudio.state !== 'running') return;
        const ahora = ctxAudio.currentTime;
        const limite = ahora + 0.3;
        while (true) {
            if (iEv >= EVENTOS.length) {
                inicioLoop += DUR_LOOP;
                iEv = 0;
            }
            const ev = EVENTOS[iEv];
            const cuando = inicioLoop + ev.t;
            if (cuando > limite) break;
            if (cuando >= ahora) suena(ev, cuando);
            iEv++;
        }
    }

    function ponSintetizada(encender) {
        if (!ctxAudio) return;
        const ahora = ctxAudio.currentTime;
        salida.gain.cancelScheduledValues(ahora);
        if (encender) {
            salida.gain.setTargetAtTime(0.5, ahora, 0.05);
            if (!timerMusica) {
                inicioLoop = ahora + 0.1;
                iEv = 0;
                timerMusica = setInterval(programaNotas, 100);
            }
        } else {
            salida.gain.setTargetAtTime(0, ahora, 0.05);
            clearInterval(timerMusica);
            timerMusica = null;
        }
    }

    /* ---------- mp3 (static/) con respaldo de la melodía generada ---------- */

    const musicaEl = document.getElementById('musica');
    musicaEl.volume = 0.6;
    let mp3Listo = true;
    musicaEl.addEventListener('error', () => { mp3Listo = false; });   // sin archivo: suena la melodía generada

    // Enciende o pausa la música: el mp3 si está disponible, si no la melodía generada
    function ponMusica(encender) {
        if (mp3Listo && !musicaEl.error) {
            if (encender) {
                const p = musicaEl.play();
                if (p && p.catch) p.catch(() => { mp3Listo = false; ponSintetizada(true); });
            } else {
                musicaEl.pause();
            }
            ponSintetizada(false);
        } else {
            ponSintetizada(encender);
        }
    }

    /* ---------- bucle principal ---------- */

    const zonaPortada = { x0: 0, x1: W, h: H, suelo: H - 4 };
    const zonaCasita = { x0: 0, x1: WI, h: HI, suelo: HI - 4 };
    const zonaCasa = { x0: 96, x1: 264, h: HI, suelo: 330 };  // nieve que cae donde está la casa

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

        // Portada
        gTarjeta.clearRect(0, 0, W, H);
        gTarjeta.drawImage(arbolBase, 0, 0, W, H);
        dibujaLuces(gTarjeta, t);
        dibujaEstrella(gTarjeta, t);
        mueveNieve(nieveP, dt, zonaPortada, t);
        dibujaNieve(gTarjeta, nieveP);

        // Interior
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

    /* ---------- abrir / cerrar ---------- */

    function alterna() {
        card.classList.toggle('abierta');
        const abierta = card.classList.contains('abierta');
        card.setAttribute('aria-expanded', abierta);
        if (abierta) {
            iniciaAudio();
            if (musicaActiva) ponMusica(true);
        } else {
            ponMusica(false);
        }
    }

    // La luna pausa y reanuda la música sin cerrar la tarjeta
    const luna = document.getElementById('luna');
    luna.addEventListener('click', (e) => {
        e.stopPropagation();
        musicaActiva = !musicaActiva;
        ponMusica(musicaActiva);
        const etiqueta = musicaActiva ? 'Pausar música' : 'Reproducir música';
        luna.setAttribute('aria-pressed', musicaActiva);
        luna.setAttribute('aria-label', etiqueta);
        luna.title = etiqueta;
    });
    luna.addEventListener('keydown', (e) => e.stopPropagation());

    card.addEventListener('click', alterna);
    card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            alterna();
        }
    });

    requestAnimationFrame(frame);
})();
