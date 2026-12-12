// Nube de caracteres (hero). Portada sin cambios de comportamiento desde la landing original.
// three se fija en 0.128.0 para conservar exactamente el mismo render.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SHAPES, VIEW, sampleShape, viewRotate } from './shapes.js';

export async function mountBitCloud() {
      // Espera la fuente monoespaciada antes de dibujar el atlas (máx. 1.5 s; si no, usa Consolas)
      try {
        await Promise.race([
          document.fonts.load('700 70px "Azeret Mono Variable"'),
          new Promise(resolve => setTimeout(resolve, 1500))
        ]);
      } catch (err) {
        console.warn('No se pudo cargar Azeret Mono, se usa una fuente de respaldo.', err);
      }

      // =====================================================
      // 1. CONFIGURACIÓN
      // =====================================================
      const CONFIG = {
        // Figuras: de vez en cuando parte de la nube dibuja una PC, un servidor, un contenedor o una carpeta
        shapeFirstDelay: 3,        // Segundos antes de la primera figura
        shapeIntervalMin: 5,       // Pausa entre figuras (mín. + rango aleatorio)
        shapeIntervalRange: 3,
        shapeHold: 4.5,            // Segundos que la figura se queda armada
        shapeHoldRequested: 3,     // Tiempo extra cuando la figura se pidió con un clic
        shapeHeight: 6.6,          // Alto de la figura (unidades de escena)
        shapeMaxWidth: 9.5,
        shapeSpacing: 0.3,         // Separación entre caracteres del trazo
        shapeForward: 4.2,         // Qué tan delante del centro de la nube se dibuja
        shapeOffsetX: 1.6,         // Escritorio: corrimiento a la derecha (el borde izquierdo del canvas se desvanece)
        shapeSizeMobile: 0.95,     // Móvil: la figura va centrada detrás del texto
        shapeFitMin: 0.72,         // Móvil: límites del tamaño al ajustar la figura al hueco sobre el texto
        shapeFitMax: 1.15,
        shapeFitGap: 14,           // Móvil: aire (px) entre la figura, el encabezado y el texto
        shapeEase: 1.6,            // Velocidad del ensamble (más alto = más rápido)
        shapeStagger: 0.9,         // Retraso máximo entre caracteres (efecto de "llegar uno por uno")
        shapeStaggerFast: 0.3,     // Lo mismo, cuando la figura se pidió con un clic
        shapeEaseFast: 3.2,        // Ensamble más rápido cuando se pidió con un clic
        shapeStiffness: 0.03,      // Resorte extra mientras forman la figura
        shapeLuma: 0.95,           // Brillo de los caracteres de la figura
        shapeScale: 1.3,           // Tamaño extra de esos caracteres
        shapeDimOthers: 0.62,      // Cuánto se atenúa el resto de la nube para que la figura se lea
        shapeEnergyMax: 0.6,       // No se forma si la nube está muy agitada
        shapeTurn: 0.28,           // Cuánto gira la figura de un lado a otro (radianes) para que se lea en 3D
        shapeTurnSpeed: 0.32,      // Velocidad de ese giro
        shapeDepthShade: 0.35,     // Cuánto se oscurecen las aristas de atrás

        // Entrada: los caracteres nacen como una galaxia en espiral que gira y luego se enrollan en la nube
        introAppear: 0.9,          // Segundos en que la galaxia se enciende, del núcleo hacia afuera
        introHold: 0.7,            // Pausa con la galaxia completa girando
        introStagger: 1.1,         // Retraso entre el núcleo y el borde al recogerse (el núcleo va primero)
        introMerge: 2.3,           // Lo que tarda cada carácter en llegar a la nube
        introRadius: 8.6,          // Radio de la galaxia (unidades de escena)
        introArms: 2,              // Brazos principales
        introWraps: 1.15,          // Vueltas de cada brazo del núcleo al borde
        introArmWidth: 0.6,        // Ancho de los brazos (radianes): brazos gruesos, no hilos
        introBulge: 0.14,          // Fracción de caracteres en el núcleo
        introBulgeRadius: 0.2,     // Radio del núcleo (fracción del radio)
        introDisk: 0.3,            // Fracción en el disco difuso entre brazos (da volumen)
        introCoreGlow: 0.3,        // Brillo extra del núcleo
        introThickness: 0.75,      // Grosor del disco (más grueso al centro)
        introTilt: 0.85,           // Inclinación del disco hacia la cámara (radianes; 0 = de canto)
        introRoll: -0.32,          // Giro del disco en pantalla
        introSpin: 0.75,           // Velocidad de giro (rad/s). Los brazos van detrás del giro, como en una galaxia real
        introSpark: 0.5,           // Brillo extra mientras viajan a la nube

        targetBits: 4200,
        minSpacing: 0.56,
        scaleOuter: 0.30,
        scaleInner: 0.26,

        returnStiffness: 0.024,
        airDamping: 0.9,
        maxSpeed: 0.14,
        maxSpeedFragment: 0.35,

        morphAmp: 0.95,
        morphAmpExcited: 1.4,
        morphSpeed: 0.55,
        lavaBulge: 1.5,

        // Campo de gravedad del cursor: atrae como una lente (compresión suave) y hace orbitar
        gravityRadius: 3.8,       // Alcance del campo alrededor del cursor
        gravityPull: 0.4,         // Cuánto se acercan (0 = nada, 0.4 = hasta 40% más cerca)
        gravitySwirl: 0.55,       // Giro (radianes) hacia la derecha alrededor del cursor
        gravityFollow: 0.18,      // Qué tan rápido sigue el centro del campo al cursor
        separationDist: 0.46,     // Distancia mínima entre caracteres dentro del campo
        separationForce: 0.035,

        // Clic / doble clic
        clickMaxMs: 220,
        doubleClickMs: 280,
        // Impacto: onda que nace fuerte, se frena, se ensancha y deja un rebote detrás
        pulseReach: 7.5,          // Hasta dónde llega el frente de la onda
        pulseDecel: 1.2,          // Qué tan rápido se frena el frente
        pulseFade: 1.3,           // Qué tan rápido se apaga la energía
        pulseWidth: 0.55,         // Grosor inicial del frente (se ensancha con el tiempo)
        pulsePush: 0.05,          // Fuerza del empuje
        pulseRebound: 0.45,       // Tirón de regreso detrás del frente (como agua)
        pulseLife: 5.5,

        // Selección (doble clic)
        selectRadius: 2.0,
        selectSettleSeconds: 0.8,
        selectGap: 1.4,
        selectGapForce: 0.03,
        maxSelections: 3,

        // Arrancar (mantener)
        grabRadiusStart: 1.3,
        grabRadiusGrow: 1.4,
        holdFullSeconds: 2.2,
        holdPull: 4.0,
        tearTension: 3.4,
        maxFragmentBits: 380,
        maxFragments: 4,

        // Fragmentos: después de arrancarse orbitan la forma hasta fundirse de nuevo
        fragmentLifeMin: 18,
        fragmentLifeRange: 10,

        // Órbitas alrededor de la forma. Son elipses relativas a la cámara: el lado ancho (profundidad)
        // pasa por DELANTE de la cámara (se desenfoca) y por DETRÁS de la nube (se ve lejano y tenue).
        // Siempre avanzan a la derecha cuando pasan por delante.
        orbitBands: 4,            // Corrientes de caracteres satélite
        orbitersPerBand: 55,
        orbitArc: 2.4,            // Largo de cada corriente (radianes de la elipse que ocupa)
        orbitWidthMin: 8.0,       // Semieje horizontal (ancho en pantalla)
        orbitWidthRange: 2.5,
        orbitDepthMin: 13.0,      // Semieje en profundidad: define qué tan cerca pasa del lente
        orbitDepthRange: 3.0,
        orbitTiltMax: 0.45,       // Inclinación del plano (radianes) para que no todas vayan a la misma altura
        orbitSpeedMin: 0.11,      // Velocidad angular (rad/s): una vuelta ~ 35-55 s
        orbitSpeedRange: 0.07,
        orbitScatter: 0.9,        // Dispersión de cada satélite alrededor de su corriente

        // Fragmentos arrancados: solo algunos hacen la órbita amplia que cruza frente al lente.
        // El resto rodea la nube por los lados, por arriba o por abajo, sin acercarse a la cámara.
        fragmentCameraPassChance: 0.25,
        fragmentCameraPassCooldown: 20,   // Segundos mínimos entre fragmentos que cruzan frente al lente
        fragmentSideDepthMin: 6,          // Profundidad de las órbitas laterales (no llegan a desenfocarse)
        fragmentSideDepthRange: 4,
        fragmentSideTiltMax: 1.2,         // Pueden ir muy inclinadas: pasan por encima o por debajo

        // Desenfoque por cercanía (profundidad de campo)
        blurStart: 7.5,       // A esta distancia de la cámara empieza a desenfocar
        blurFull: 2.8,        // Aquí el desenfoque es máximo
        blurMaxBias: 5.0,     // Nivel de mipmap (intensidad del desenfoque)

        // Mezcla de caracteres (suma 1): proporción de cada familia en la nube
        glyphMix: { binary: 0.4, digits: 0.15, letters: 0.3, symbols: 0.15 },

        // Paleta: gris oscuro en reposo, lava casi blanca, interacción blanco puro
        baseLumaOuter: 0.34,
        baseLumaInner: 0.28,
        lavaLuma: 0.84,       // Casi blanco, pero no blanco
        hoverLuma: 1.0,       // Blanco puro bajo el cursor

        // Iluminación de profundidad (lo lejano solo se oscurece un poco)
        depthNear: 10,
        depthRange: 16,
        depthDarkening: 0.3,

        energyDecay: 0.32,
        pickRadiusPx: 20,

        // Cambio aleatorio 0 <-> 1 (volteo suave, como una tarjeta que gira)
        flipIntervalMin: 2.5,     // Segundos entre cambios de un mismo bit
        flipIntervalRange: 9,
        flipDuration: 0.42,       // Duración del giro (de un carácter de ritmo normal)
        // Temperamentos: cada carácter nace con un ritmo propio. Los rápidos además giran más rápido.
        flipTemperaments: [
          { share: 0.55, rateMin: 0.35, rateMax: 0.8 },   // Tranquilos: cambian poco
          { share: 0.33, rateMin: 0.9,  rateMax: 1.6 },   // Normales
          { share: 0.12, rateMin: 4.0,  rateMax: 9.0 }    // Inquietos: parpadean sin parar
        ],
        flipLavaBoost: 2.0,       // Dentro de la lava cambian más seguido
        flipEnergyBoost: 1.5      // Con la nube agitada cambian más seguido
      };

      // Cámara a distancia fija (sin zoom)
      const CAMERA_PRESETS = {
        isometric: new THREE.Vector3(11.5, 8.2, 12.8),
        frontal:   new THREE.Vector3(0, 0.4, 19.0),
        core:      new THREE.Vector3(0.01, 18.9, 1.5),
        vertex:    new THREE.Vector3(-13.8, -5.2, 11.2)
      };
      const ORIGIN = new THREE.Vector3();
      const smoothstep = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

      // =====================================================
      // 2. ESCENA
      // =====================================================
      const container = document.getElementById('canvas-container');
      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.1, 120);
      // Responsive: en pantallas verticales abre el FOV para que la nube quepa a lo ancho
      const BASE_FOV = 42, MAX_FOV = 78;
      function fitCameraFov() {
        const a = camera.aspect;
        const fov = a >= 1 ? BASE_FOV
          : Math.min(MAX_FOV, 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(BASE_FOV / 2)) / a) * 180 / Math.PI);
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      fitCameraFov();
      camera.position.copy(CAMERA_PRESETS.isometric);

      const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x06060a, 1);
      container.appendChild(renderer.domElement);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.rotateSpeed = 0.72;
      controls.enablePan = false;
      controls.enableZoom = false;   // Ya no se puede acercar ni alejar

      // =====================================================
      // 3. CARACTERES: ATLAS DE GLIFOS (números, letras y símbolos)
      // =====================================================
      // Cada carácter vive en una celda de 128 px alineada a potencia de 2:
      // así los mipmaps (que usamos para el desenfoque) no mezclan celdas vecinas.
      const GLYPH_SETS = {
        binary:  '01',
        digits:  '23456789',
        letters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        symbols: '#$%&*+-=/\\<>?!@{}[]();:~^|'
      };
      const GLYPHS = Object.values(GLYPH_SETS).join('');   // 62 caracteres
      const ATLAS_GRID = 8;                                   // 8 x 8 = 64 celdas
      const CELL_PX = 128;
      const GLYPH_FILL = 0.55;                                // Margen para el desenfoque
      const GLYPH_UNITS = 0.72 / GLYPH_FILL;                  // Tamaño del quad en unidades del mundo
      const GLYPH_ONE = GLYPHS.indexOf('1');

      // Tabla de probabilidades: qué tan seguido aparece cada familia de caracteres
      const GLYPH_POOL = (() => {
        const pool = [];
        Object.entries(GLYPH_SETS).forEach(([family, chars]) => {
          const weight = CONFIG.glyphMix[family] / chars.length;
          for (const ch of chars) pool.push({ index: GLYPHS.indexOf(ch), weight, family });
        });
        return pool;
      })();
      const GLYPH_FAMILY = GLYPH_POOL.reduce((acc, g) => { acc[g.index] = g.family; return acc; }, {});

      function randomGlyph(exclude = -1) {
        for (let attempt = 0; attempt < 4; attempt++) {
          let r = Math.random();
          for (const g of GLYPH_POOL) {
            r -= g.weight;
            if (r <= 0) { if (g.index !== exclude) return g.index; break; }
          }
        }
        return (exclude + 1) % GLYPHS.length;
      }

      function createGlyphAtlas() {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = ATLAS_GRID * CELL_PX;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `700 ${Math.round(CELL_PX * GLYPH_FILL)}px "Azeret Mono Variable", "Azeret Mono", "Consolas", monospace`;
        [...GLYPHS].forEach((ch, i) => {
          const col = i % ATLAS_GRID, row = Math.floor(i / ATLAS_GRID);
          ctx.fillText(ch, col * CELL_PX + CELL_PX / 2, row * CELL_PX + CELL_PX / 2 + CELL_PX * 0.03);
        });
        const tex = new THREE.CanvasTexture(canvas);
        tex.generateMipmaps = true;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        return tex;
      }

      const BIT_VERTEX = `
        attribute float aLuma;
        attribute float aBlur;
        attribute float aGlyph;
        uniform float grid;
        varying vec2 vUv;
        varying vec2 vLocal;
        varying float vLuma;
        varying float vBlur;
        void main() {
          float col = mod(aGlyph, grid);
          float row = floor(aGlyph / grid);
          // La textura se sube volteada en Y: la fila 0 del canvas queda arriba
          vUv = vec2((col + uv.x) / grid, 1.0 - (row + 1.0 - uv.y) / grid);
          vLocal = uv;
          vLuma = aLuma;
          vBlur = aBlur;
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        }`;

      const BIT_FRAGMENT = `
        uniform sampler2D map;
        uniform float maxBias;
        varying vec2 vUv;
        varying vec2 vLocal;
        varying float vLuma;
        varying float vBlur;
        void main() {
          float a = texture2D(map, vUv, vBlur * maxBias).a;
          // Ventana suave en el borde del quad: evita fantasmas de la celda vecina al desenfocar
          vec2 edge = smoothstep(0.0, 0.12, vLocal) * smoothstep(0.0, 0.12, 1.0 - vLocal);
          a *= edge.x * edge.y;
          a *= 1.0 / (1.0 + vBlur * 1.8);   // Al desenfocar, la luz se reparte y baja la opacidad
          if (a < 0.015) discard;
          gl_FragColor = vec4(vec3(vLuma), a);
        }`;

      function createGlyphMesh(count) {
        const geo = new THREE.PlaneGeometry(GLYPH_UNITS, GLYPH_UNITS);
        const attrs = {};
        ['aLuma', 'aBlur', 'aGlyph'].forEach(name => {
          const attr = new THREE.InstancedBufferAttribute(new Float32Array(count), 1);
          attr.setUsage(THREE.DynamicDrawUsage);
          geo.setAttribute(name, attr);
          attrs[name] = attr;
        });

        const mat = new THREE.ShaderMaterial({
          uniforms: {
            map: { value: createGlyphAtlas() },
            maxBias: { value: CONFIG.blurMaxBias },
            grid: { value: ATLAS_GRID }
          },
          vertexShader: BIT_VERTEX,
          fragmentShader: BIT_FRAGMENT,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide
        });
        const mesh = new THREE.InstancedMesh(geo, mat, count);
        mesh.frustumCulled = false;
        mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        mesh.userData.attrs = attrs;
        return mesh;
      }

      // =====================================================
      // 4. NUBE CON ESPACIADO MÍNIMO
      // =====================================================
      function gaussianRand() {
        return ((Math.random() + Math.random() + Math.random() + Math.random()) - 2.0) * 0.85;
      }

      function generateCloudPositions(count, minDist) {
        const lobes = [
          { c: [0.0, 0.2, 0.0],   s: [6.8, 4.4, 5.8], w: 0.42 },
          { c: [-3.4, 1.1, 1.5],  s: [4.5, 3.2, 4.0], w: 0.20 },
          { c: [3.6, -0.7, -1.2], s: [4.8, 3.4, 4.2], w: 0.20 },
          { c: [0.8, 2.2, -2.6],  s: [4.0, 2.8, 3.6], w: 0.10 },
          { c: [-1.5, -1.9, 2.4], s: [3.8, 2.6, 3.4], w: 0.08 }
        ];
        const grid = new Map();
        const minDistSq = minDist * minDist;
        const cell = (v) => Math.floor(v / minDist);
        const positions = [];

        function isFarEnough(p) {
          const cx = cell(p.x), cy = cell(p.y), cz = cell(p.z);
          for (let dx = -1; dx <= 1; dx++)
            for (let dy = -1; dy <= 1; dy++)
              for (let dz = -1; dz <= 1; dz++) {
                const bucket = grid.get(`${cx + dx},${cy + dy},${cz + dz}`);
                if (bucket && bucket.some(q => q.distanceToSquared(p) < minDistSq)) return false;
              }
          return true;
        }

        for (let attempt = 0; attempt < count * 14 && positions.length < count; attempt++) {
          const r = Math.random();
          let acc = 0, lobe = lobes[0];
          for (const l of lobes) { acc += l.w; if (r <= acc) { lobe = l; break; } }
          let gx = gaussianRand(), gy = gaussianRand(), gz = gaussianRand();
          const mag = Math.hypot(gx, gy, gz);
          if (mag > 1.85) { const k = 1.85 / mag; gx *= k; gy *= k; gz *= k; }
          const p = new THREE.Vector3(
            lobe.c[0] + gx * lobe.s[0] + Math.sin(gy * 2.7 + attempt * 0.01) * 0.65,
            lobe.c[1] + gy * lobe.s[1] + Math.cos(gx * 2.3 - gz * 1.9) * 0.55,
            lobe.c[2] + gz * lobe.s[2] + Math.sin(gx * 2.1 + gy * 2.4) * 0.65
          );
          if (!isFarEnough(p)) continue;
          positions.push(p);
          const key = `${cell(p.x)},${cell(p.y)},${cell(p.z)}`;
          if (!grid.has(key)) grid.set(key, []);
          grid.get(key).push(p);
        }
        return positions;
      }

      const CLOUD_POSITIONS = generateCloudPositions(CONFIG.targetBits, CONFIG.minSpacing);
      const TOTAL = CLOUD_POSITIONS.length;

      // =====================================================
      // 5. INSTANCIAS Y ESTADO DE CADA BIT
      // =====================================================
      const cloudGroup = new THREE.Group();
      scene.add(cloudGroup);
      const glyphMesh = createGlyphMesh(TOTAL);
      const glyphAttrs = glyphMesh.userData.attrs;
      cloudGroup.add(glyphMesh);

      // Ritmo propio de cada carácter (ver CONFIG.flipTemperaments)
      function pickTemperament() {
        let r = Math.random();
        let tier = CONFIG.flipTemperaments[CONFIG.flipTemperaments.length - 1];
        for (const t of CONFIG.flipTemperaments) { if ((r -= t.share) <= 0) { tier = t; break; } }
        const flipRate = tier.rateMin + Math.random() * (tier.rateMax - tier.rateMin);
        return {
          flipRate,
          // Los inquietos giran más rápido (mínimo 0.12 s); los tranquilos un poco más lento
          flipDur: Math.max(0.12, Math.min(0.6, CONFIG.flipDuration / Math.sqrt(flipRate))),
          nextFlip: Math.random() * (CONFIG.flipIntervalMin + CONFIG.flipIntervalRange) / flipRate
        };
      }

      const bits = [];
      let activeCount = 0;   // Cuántos caracteres son "1" ahora mismo
      for (let i = 0; i < TOTAL; i++) {
        const glyph = randomGlyph();
        if (glyph === GLYPH_ONE) activeCount++;
        const isOuter = Math.random() > 0.42;
        bits.push({
          index: i,
          glyph,
          isOuter,
          homePos: CLOUD_POSITIONS[i].clone(),
          currentPos: CLOUD_POSITIONS[i].clone(),
          velocity: new THREE.Vector3(),
          driftPhase: Math.random() * Math.PI * 2,
          driftFreq: 0.3 + Math.random() * 0.4,
          driftAmp: 0.08 + Math.random() * 0.14,
          scale: isOuter ? CONFIG.scaleOuter : CONFIG.scaleInner,
          glow: 0,
          lavaGlow: 0,
          blur: 0,
          lastFlipTime: -10,
          flipStart: -1,
          flipSwapped: false,
          ...pickTemperament(),
          fragment: null,
          fragOffset: new THREE.Vector3(),
          selection: null,
          anchorWorld: new THREE.Vector3(),
          settleT: 0,
          grabDist: Infinity,
          shapeSlot: null,
          shapeW: 0,
          sx: 0, sy: 0, camDist: 0, onScreen: false
        });
      }

      const lavaBlobs = [
        { speedY: 0.21, speedXZ: 0.17, phase: 0.0, radius: 3.6, ampY: 4.2, ampXZ: 3.6 },
        { speedY: 0.16, speedXZ: 0.22, phase: 1.8, radius: 3.2, ampY: 3.8, ampXZ: 4.2 },
        { speedY: 0.25, speedXZ: 0.14, phase: 3.5, radius: 3.0, ampY: 4.5, ampXZ: 3.4 },
        { speedY: 0.14, speedXZ: 0.19, phase: 5.1, radius: 3.8, ampY: 3.6, ampXZ: 4.6 }
      ];
      const lavaPositions = lavaBlobs.map(() => new THREE.Vector3());

      // =====================================================
      // 6. ESTADO GLOBAL DE LA NUBE
      // =====================================================
      const clock = new THREE.Clock();
      const mood = { energy: 0, morphTime: 0, lavaTime: 0, spin: 0.05 };
      const addEnergy = (amount) => { mood.energy = Math.min(1.5, mood.energy + amount); };

      const waves = [];
      const fragments = [];
      const selections = [];
      let grab = null;
      let lastEvent = { text: '', until: 0 };

      function flashState(text, seconds = 1.4) {
        lastEvent = { text, until: clock.getElapsedTime() + seconds };
      }

      function triggerPulse(originLocal, strength, flipBits, dir = null) {
        waves.push({
          origin: originLocal.clone(),
          dir: dir ? dir.clone().normalize() : null,
          startTime: clock.getElapsedTime(),
          // Las ráfagas (con dirección) viajan lejos y se frenan menos que un impacto local
          decel: dir ? 0.45 : CONFIG.pulseDecel,
          fade: dir ? 0.45 : CONFIG.pulseFade,
          reach: dir ? 16 : CONFIG.pulseReach * (0.8 + strength * 0.4),
          strength,
          flipBits
        });
      }

      // Vectores de cámara reutilizables
      const camForward = new THREE.Vector3();
      const camRight = new THREE.Vector3();
      const camUp = new THREE.Vector3();
      function updateCameraBasis() {
        camera.getWorldDirection(camForward);
        camRight.crossVectors(camForward, camera.up).normalize();
        camUp.crossVectors(camRight, camForward).normalize();
      }

      // =====================================================
      // 7. ANILLOS INDICADORES
      // =====================================================
      const ringGeo = new THREE.RingGeometry(0.975, 1.0, 96);
      function createRing() {
        const mat = new THREE.MeshBasicMaterial({
          color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, depthTest: false, side: THREE.DoubleSide
        });
        const ring = new THREE.Mesh(ringGeo, mat);
        ring.renderOrder = 10;
        scene.add(ring);
        return ring;
      }
      function disposeRing(ring) {
        scene.remove(ring);
        ring.material.dispose();
      }
      const grabRing = createRing();
      const grabRingInner = createRing();
      // En la landing no se muestra el círculo de "mantener"
      grabRing.visible = false;
      grabRingInner.visible = false;

      // =====================================================
      // 8. SELECCIÓN (DOBLE CLIC): la zona se queda quieta en el espacio
      // =====================================================
      const tmpA = new THREE.Vector3();
      const tmpB = new THREE.Vector3();

      function createSelection(seedBit, now) {
        const center = seedBit.currentPos.clone().applyMatrix4(cloudGroup.matrixWorld);
        const radiusSq = CONFIG.selectRadius * CONFIG.selectRadius;
        const members = [];
        for (const bit of bits) {
          if (bit.fragment || bit.selection) continue;
          tmpA.copy(bit.currentPos).applyMatrix4(cloudGroup.matrixWorld);
          if (tmpA.distanceToSquared(center) <= radiusSq) members.push(bit);
        }
        if (members.length === 0) return;

        const selection = { center, members, birth: now, releasing: false, releaseTime: 0, ring: createRing() };
        for (const bit of members) {
          tmpA.copy(bit.currentPos).applyMatrix4(cloudGroup.matrixWorld);
          bit.anchorWorld.copy(tmpA).sub(center).multiplyScalar(0.93).add(center);
          bit.selection = selection;
          bit.settleT = 0;
        }
        selections.push(selection);
        addEnergy(0.15);
        flashState(`Seleccionados ${members.length}`, 1.6);

        const live = selections.filter(s => !s.releasing);
        if (live.length > CONFIG.maxSelections) releaseSelection(live[0], now);
      }

      function releaseSelection(selection, now) {
        if (selection.releasing) return;
        selection.releasing = true;
        selection.releaseTime = now;
        for (const bit of selection.members) bit.selection = null;
        flashState('Selección liberada', 1.2);
      }

      function releaseAllSelections() {
        const now = clock.getElapsedTime();
        selections.forEach(s => releaseSelection(s, now));
      }

      function updateSelections(now) {
        for (let s = selections.length - 1; s >= 0; s--) {
          const sel = selections[s];
          const grow = smoothstep((now - sel.birth) / 0.5);
          const fade = sel.releasing ? 1 - smoothstep((now - sel.releaseTime) / 0.7) : 1;
          sel.gapStrength = smoothstep((now - sel.birth) / 1.5) * fade;
          sel.ring.material.opacity = (0.16 + 0.08 * Math.sin(now * 2.4 + s)) * grow * fade;
          sel.ring.position.copy(sel.center);
          sel.ring.quaternion.copy(camera.quaternion);
          sel.ring.scale.setScalar(CONFIG.selectRadius * (0.9 + 0.1 * grow));
          if (sel.releasing && fade <= 0) {
            disposeRing(sel.ring);
            selections.splice(s, 1);
          }
        }
      }

      // =====================================================
      // 9. ARRANCAR (MANTENER) Y FRAGMENTOS
      // =====================================================
      const grabPlane = new THREE.Plane();
      const raycaster = new THREE.Raycaster();

      function startGrab(seedBit, now) {
        const seedLocal = seedBit.currentPos.clone();
        const seedWorld = seedLocal.clone().applyMatrix4(cloudGroup.matrixWorld);
        grabPlane.setFromNormalAndCoplanarPoint(camForward, seedWorld);

        const camLocal = cloudGroup.worldToLocal(camera.position.clone());
        const towardCam = camLocal.sub(seedLocal).normalize();
        const radial = seedLocal.lengthSq() > 0.01 ? seedLocal.clone().normalize() : towardCam.clone();
        // Al estirar se acerca un poco a la cámara para que se vea, pero al soltarse sale hacia afuera de la nube
        const outward = radial.clone().multiplyScalar(0.55).add(towardCam.multiplyScalar(0.45)).normalize();

        const reach = CONFIG.grabRadiusStart + CONFIG.grabRadiusGrow;
        const candidates = [];
        for (const bit of bits) {
          if (bit.fragment || bit.selection || bit.orbit) continue;   // Solo se arranca del cuerpo de la nube
          const d = bit.currentPos.distanceTo(seedLocal);
          if (d < reach * 1.5) { bit.grabDist = d; candidates.push(bit); }
        }

        grab = {
          seedLocal, outward, radial, candidates, startTime: now,
          cursorLocal: seedLocal.clone(),
          prevCursorLocal: seedLocal.clone(),
          pull: new THREE.Vector3(),
          radius: CONFIG.grabRadiusStart,
          tension: 0,
          torn: false
        };
        container.classList.add('grabbing');
      }

      function grabWeight(bit) {
        if (!grab || bit.grabDist === Infinity) return 0;
        const R = grab.radius;
        return 1 - smoothstep((bit.grabDist - 0.5 * R) / (0.95 * R));
      }

      function endGrab() {
        if (!grab) return;
        for (const bit of grab.candidates) bit.grabDist = Infinity;
        grab = null;
        container.classList.remove('grabbing');
      }

      function updateGrab(now) {
        if (!grab || grab.torn) return;
        const holdT = now - grab.startTime;
        const holdEase = smoothstep(holdT / CONFIG.holdFullSeconds);

        raycaster.setFromCamera(pointerNdc, camera);
        if (raycaster.ray.intersectPlane(grabPlane, tmpA)) {
          grab.prevCursorLocal.copy(grab.cursorLocal);
          grab.cursorLocal.copy(cloudGroup.worldToLocal(tmpA));
        }
        grab.pull.subVectors(grab.cursorLocal, grab.seedLocal).addScaledVector(grab.outward, holdEase * CONFIG.holdPull);
        grab.radius = CONFIG.grabRadiusStart + CONFIG.grabRadiusGrow * holdEase;
        grab.tension = grab.pull.length() / CONFIG.tearTension;
        addEnergy(0.004);

        if (grab.tension >= 1 && holdT > 0.35) tearFragment(now);
      }

      function tearFragment(now) {
        const center = grab.seedLocal.clone().add(grab.pull);
        const members = grab.candidates
          .filter(b => grabWeight(b) > 0.5 && !b.fragment && !b.selection)
          .sort((a, b) => a.grabDist - b.grabDist)
          .slice(0, CONFIG.maxFragmentBits);
        if (members.length < 6) return;

        const cursorVel = tmpB.subVectors(grab.cursorLocal, grab.prevCursorLocal);
        const fragment = {
          center,
          velocity: grab.radial.clone().multiplyScalar(0.06).addScaledVector(cursorVel, 0.5),
          anchor: grab.seedLocal.clone().multiplyScalar(0.55),
          birth: now,
          life: CONFIG.fragmentLifeMin + Math.random() * CONFIG.fragmentLifeRange,
          spin: 0,
          spinSpeed: (Math.random() - 0.5) * 0.6,
          phase: Math.random() * Math.PI * 2,
          merging: false,
          orbit: null,          // Se asigna en el primer cuadro, a partir de su posición actual
          members
        };
        for (const bit of members) {
          bit.fragment = fragment;
          bit.fragOffset.subVectors(bit.currentPos, center).multiplyScalar(0.78);
          bit.glow = 1;
          bit.velocity.addScaledVector(fragment.velocity, 1.2);
        }
        fragments.push(fragment);

        triggerPulse(grab.seedLocal, 0.9, false);
        addEnergy(0.6);
        flashState('¡Desgarro!', 1.6);
        grab.torn = true;

        const live = fragments.filter(f => !f.merging);
        if (live.length > CONFIG.maxFragments) live[0].merging = true;
      }

      function dissolveFragment(fragment) {
        for (const bit of fragment.members) {
          bit.fragment = null;
          bit.glow = 1;
        }
        triggerPulse(fragment.center, 0.5, false);
        addEnergy(0.25);
        flashState('Fusión', 1.4);
        fragments.splice(fragments.indexOf(fragment), 1);
      }

      // =====================================================
      // ÓRBITAS ALREDEDOR DE LA FORMA
      // Elipse relativa a la cámara: eje ancho = profundidad (pasa delante del lente y detrás de
      // la nube), eje corto = horizontal en pantalla. Con el ángulo creciendo, el tramo frontal
      // avanza hacia la derecha y el trasero regresa por la izquierda.
      // =====================================================
      const orbitTilted = new THREE.Vector3();

      function createOrbit(seedAngle = Math.random() * Math.PI * 2) {
        return {
          angle: seedAngle,
          width: CONFIG.orbitWidthMin + Math.random() * CONFIG.orbitWidthRange,
          depth: CONFIG.orbitDepthMin + Math.random() * CONFIG.orbitDepthRange,
          tilt: (Math.random() - 0.5) * 2 * CONFIG.orbitTiltMax,
          height: (Math.random() - 0.5) * 3.0,
          speed: CONFIG.orbitSpeedMin + Math.random() * CONFIG.orbitSpeedRange
        };
      }

      // Punto de la órbita en coordenadas de MUNDO (angle extra permite repartir satélites)
      function orbitPointWorld(orbit, angleOffset, out) {
        const a = orbit.angle + angleOffset;
        // "Hacia la cámara" inclinado: mezcla profundidad con algo de altura
        orbitTilted.copy(camForward).negate().multiplyScalar(Math.cos(orbit.tilt)).addScaledVector(camUp, Math.sin(orbit.tilt));
        return out.copy(controls.target)
          .addScaledVector(camRight, -Math.cos(a) * orbit.width)
          .addScaledVector(orbitTilted, Math.sin(a) * orbit.depth)
          .addScaledVector(camUp, orbit.height);
      }

      // Ángulo de la órbita más cercano a una posición de mundo (para que un fragmento entre suave)
      // Órbita de un fragmento: casi siempre lateral; de vez en cuando, una pasada frente al lente
      let lastFragmentCameraPass = -Infinity;
      function createFragmentOrbit(now) {
        const orbit = createOrbit();
        const canPass = now - lastFragmentCameraPass > CONFIG.fragmentCameraPassCooldown;
        if (canPass && Math.random() < CONFIG.fragmentCameraPassChance) {
          lastFragmentCameraPass = now;
          orbit.passesCamera = true;
          return orbit;
        }
        // Lateral: el tramo frontal se queda más lejos que el inicio del desenfoque
        const camDistance = camera.position.distanceTo(controls.target);
        const maxDepth = Math.max(4, camDistance - CONFIG.blurStart - 2.5);
        orbit.depth = Math.min(maxDepth, CONFIG.fragmentSideDepthMin + Math.random() * CONFIG.fragmentSideDepthRange);
        orbit.width = CONFIG.orbitWidthMin + Math.random() * (CONFIG.orbitWidthRange + 1.5);
        orbit.tilt = (Math.random() - 0.5) * 2 * CONFIG.fragmentSideTiltMax;
        orbit.height = (Math.random() - 0.5) * 5.0;
        orbit.passesCamera = false;
        return orbit;
      }

      function angleFromWorld(orbit, p) {
        tmpB.subVectors(p, controls.target);
        const x = -tmpB.dot(camRight) / orbit.width;
        const z = -tmpB.dot(camForward) / orbit.depth;
        return Math.atan2(z, x);
      }

      // Corrientes de satélites: caracteres del borde exterior que viajan en arcos
      const orbitBands = Array.from({ length: CONFIG.orbitBands }, (_, b) =>
        createOrbit((b / CONFIG.orbitBands) * Math.PI * 2 + Math.random() * 0.6)
      );
      (function assignOrbiters() {
        const outer = bits
          .map(bit => ({ bit, r: bit.homePos.length() }))
          .sort((a, b) => b.r - a.r)
          .slice(0, CONFIG.orbitBands * CONFIG.orbitersPerBand * 2);
        // Toma uno de cada dos de los más exteriores para que la nube no pierda su borde
        const chosen = outer.filter((_, i) => i % 2 === 0).map(o => o.bit);
        chosen.forEach((bit, i) => {
          const band = orbitBands[i % CONFIG.orbitBands];
          bit.orbit = {
            band,
            offset: (Math.random() - 0.5) * CONFIG.orbitArc,           // Posición dentro de la corriente
            scatter: new THREE.Vector3(
              (Math.random() - 0.5) * CONFIG.orbitScatter * 2,
              (Math.random() - 0.5) * CONFIG.orbitScatter * 1.4,
              (Math.random() - 0.5) * CONFIG.orbitScatter * 2
            ),
            wobble: Math.random() * Math.PI * 2
          };
        });
      })();

      function updateOrbits(delta) {
        const pace = 1 + Math.min(1, mood.energy) * 0.6;
        for (const band of orbitBands) band.angle += band.speed * pace * delta;
      }

      // Objetivo de un satélite, en coordenadas locales de la nube
      function orbiterTarget(bit, t) {
        const o = bit.orbit;
        orbitPointWorld(o.band, o.offset, target);
        target.add(o.scatter);
        target.y += Math.sin(t * 0.7 + o.wobble) * 0.25;
        target.applyMatrix4(invGroupMatrix);
      }

      function updateFragments(now, delta) {
        for (let f = fragments.length - 1; f >= 0; f--) {
          const frag = fragments[f];
          if (now - frag.birth > frag.life) frag.merging = true;

          if (frag.merging) {
            tmpA.subVectors(frag.anchor, frag.center);
            const d = tmpA.length();
            frag.velocity.addScaledVector(tmpA.normalize(), 0.0035);
            if (d < 1.6) { dissolveFragment(frag); continue; }
            frag.velocity.multiplyScalar(0.975);
          } else {
            if (!frag.orbit) {
              // Entra a la órbita desde donde se arrancó, sin saltos
              frag.orbit = createFragmentOrbit(now);
              tmpA.copy(frag.center).applyMatrix4(cloudGroup.matrixWorld);
              frag.orbit.angle = angleFromWorld(frag.orbit, tmpA);
              frag.orbit.speed *= 1.25;
            }
            frag.orbit.angle += frag.orbit.speed * delta * (1 + Math.min(1, mood.energy) * 0.6);
            orbitPointWorld(frag.orbit, 0, tmpA).applyMatrix4(invGroupMatrix);
            // Persecución amortiguada del punto de la órbita (se integra suave a la trayectoria)
            const ramp = smoothstep((now - frag.birth) / 2.5);
            tmpB.subVectors(tmpA, frag.center).multiplyScalar(0.03 + 0.05 * ramp);
            frag.velocity.lerp(tmpB, 0.12);
          }
          frag.center.add(frag.velocity);
          frag.spin += frag.spinSpeed * delta;
        }
      }

      // =====================================================
      // 10. HUD Y CÁMARA
      // =====================================================
      const hud = {
        active: document.getElementById('hud-active-bits'),
        state: document.getElementById('hud-state'),
        fragments: document.getElementById('hud-fragments'),
        selected: document.getElementById('hud-selected'),
        energy: document.getElementById('hud-energy'),
        tensionWrap: document.getElementById('tension-hud'),
        tensionFill: document.getElementById('tension-fill'),
        tensionLabel: document.getElementById('tension-label'),
        mergeBtn: document.getElementById('btn-merge-all'),
        clearSelBtn: document.getElementById('btn-clear-selection')
      };
      document.getElementById('hud-total-bits').textContent = String(TOTAL);
      document.getElementById('hud-desc-count').textContent = TOTAL.toLocaleString('es');

      let isTransitioningCamera = false;
      const targetCamPos = CAMERA_PRESETS.isometric.clone();

      function setActiveViewButton(key) {
        document.querySelectorAll('.cam-btn[data-view]').forEach(btn => btn.classList.toggle('active', btn.dataset.view === key));
      }
      document.querySelectorAll('.cam-btn[data-view]').forEach(btn => {
        btn.addEventListener('click', () => {
          targetCamPos.copy(CAMERA_PRESETS[btn.dataset.view]);
          isTransitioningCamera = true;
          setActiveViewButton(btn.dataset.view);
        });
      });
      function switchToFreeCamera() {
        isTransitioningCamera = false;
        setActiveViewButton(null);
      }

      document.getElementById('btn-wind-gust').addEventListener('click', () => {
        const a = Math.random() * Math.PI * 2;
        triggerPulse(
          new THREE.Vector3(Math.cos(a) * -7, (Math.random() - 0.5) * 3, Math.sin(a) * -7),
          0.9, false, new THREE.Vector3(Math.cos(a), 0.25, Math.sin(a))
        );
        addEnergy(0.45);
        flashState('Ráfaga');
      });
      document.getElementById('btn-pulse-wave').addEventListener('click', () => {
        triggerPulse(ORIGIN, 1.2, true);
        addEnergy(0.5);
        flashState('Pulso 0/1');
      });
      hud.mergeBtn.addEventListener('click', () => fragments.forEach(f => { f.merging = true; }));
      hud.clearSelBtn.addEventListener('click', releaseAllSelections);
      window.addEventListener('keydown', (e) => { if (e.key === 'Escape') releaseAllSelections(); });

      // =====================================================
      // 11. PUNTERO: CLIC = PULSO · DOBLE CLIC = SELECCIONAR · MANTENER = ARRANCAR
      // =====================================================
      const pointerNdc = new THREE.Vector2(-99, -99);
      const pointerPx = { x: -9999, y: -9999 };
      let pointerActive = false;
      let press = null;
      let pendingClick = null;
      let hoveredBit = null;

      const interactionSphere = new THREE.Sphere(new THREE.Vector3(), 7.5);
      const cursorLocal = new THREE.Vector3();
      const prevCursorLocal = new THREE.Vector3();
      const cursorWindVel = new THREE.Vector3();
      let hasCursorTarget = false;

      function updatePointer(e) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerPx.x = e.clientX - rect.left;
        pointerPx.y = e.clientY - rect.top;
        pointerNdc.set((pointerPx.x / rect.width) * 2 - 1, -(pointerPx.y / rect.height) * 2 + 1);
        pointerActive = true;
      }

      function pickBitUnderPointer() {
        const maxPx = CONFIG.pickRadiusPx;
        let best = null, bestScore = Infinity;
        for (const bit of bits) {
          if (!bit.onScreen || bit.blur > 0.4) continue;   // Los bits desenfocados no se pueden tomar
          const dx = bit.sx - pointerPx.x, dy = bit.sy - pointerPx.y;
          if (Math.abs(dx) > maxPx || Math.abs(dy) > maxPx) continue;
          const dPx = Math.hypot(dx, dy);
          if (dPx > maxPx) continue;
          const score = dPx + bit.camDist * 1.5;
          if (score < bestScore) { bestScore = score; best = bit; }
        }
        return best;
      }

      container.addEventListener('pointerdown', (e) => {
        updatePointer(e);
        const bit = pickBitUnderPointer();
        press = { x: e.clientX, y: e.clientY, time: performance.now(), bit, dragged: false };
        // Con el dedo no se gira la cámara: ese gesto es para desplazar la página
        if (e.pointerType === 'touch') controls.enabled = false;
        if (bit && !intro.active) {
          controls.enabled = false;
          if (!bit.fragment && !bit.selection && !bit.orbit) startGrab(bit, clock.getElapsedTime());
        }
      }, { capture: true });

      container.addEventListener('pointermove', (e) => {
        updatePointer(e);
        if (press && !press.bit && e.pointerType !== 'touch' && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 6) {
          press.dragged = true;
          switchToFreeCamera();
        }
      });

      // Mantener y luego mover el dedo sí arrastra el carácter en vez de la página
      container.addEventListener('touchmove', (e) => {
        if (grab && press && performance.now() - press.time > CONFIG.clickMaxMs && e.cancelable) e.preventDefault();
      }, { passive: false });

      function firePulse(click) {
        if (!click.origin) return;
        triggerPulse(click.origin, click.bit ? 1.0 : 0.7, true);
        addEnergy(click.bit ? 0.35 : 0.25);
        flashState('Pulso');
      }

      function handleDoubleClick(bit) {
        const now = clock.getElapsedTime();
        if (!bit) return;
        if (bit.selection) releaseSelection(bit.selection, now);
        else if (!bit.fragment) createSelection(bit, now);
      }

      function handleClick(p, e) {
        const nowMs = performance.now();
        if (pendingClick && nowMs - pendingClick.time < CONFIG.doubleClickMs &&
            Math.hypot(e.clientX - pendingClick.x, e.clientY - pendingClick.y) < 16) {
          clearTimeout(pendingClick.timer);
          const bit = p.bit || pendingClick.bit;
          pendingClick = null;
          handleDoubleClick(bit);
          return;
        }
        // Espera un instante para distinguir clic de doble clic
        const click = {
          time: nowMs, x: e.clientX, y: e.clientY, bit: p.bit,
          origin: p.bit ? p.bit.currentPos.clone() : (hasCursorTarget ? cursorLocal.clone() : null)
        };
        click.timer = setTimeout(() => { pendingClick = null; firePulse(click); }, CONFIG.doubleClickMs);
        pendingClick = click;
      }

      function finishPress(e) {
        if (!press) return;
        const p = press;
        press = null;
        controls.enabled = true;

        const heldMs = performance.now() - p.time;
        const moved = Math.hypot(e.clientX - p.x, e.clientY - p.y);
        const isClick = e.type !== 'pointercancel' && heldMs < CONFIG.clickMaxMs && moved < 8 && !p.dragged;
        const torn = grab && grab.torn;

        if (grab && !torn && !isClick) {
          addEnergy(0.2 + grab.tension * 0.3);
          flashState('Rebote', 1.0);
        }
        endGrab();
        if (torn) return;

        if (isClick) handleClick(p, e);
        else if (p.bit && p.bit.fragment && heldMs > 350) {
          p.bit.fragment.merging = true;
          flashState('Regresando…');
        }
      }
      container.addEventListener('pointerup', finishPress);
      container.addEventListener('pointercancel', finishPress);
      container.addEventListener('pointerleave', () => {
        if (press) return;
        pointerActive = false;
        hasCursorTarget = false;
        hoveredBit = null;
        container.classList.remove('over-bit');
      });

      function updateCursorWind() {
        if (!pointerActive || grab) {
          hasCursorTarget = false;
          cursorWindVel.multiplyScalar(0.85);
          return;
        }
        raycaster.setFromCamera(pointerNdc, camera);
        if (!raycaster.ray.intersectSphere(interactionSphere, tmpA)) {
          hasCursorTarget = false;
          cursorWindVel.multiplyScalar(0.85);
          return;
        }
        cursorLocal.copy(cloudGroup.worldToLocal(tmpA));
        if (!hasCursorTarget) {
          prevCursorLocal.copy(cursorLocal);
          cursorWindVel.set(0, 0, 0);
        } else {
          cursorWindVel.multiplyScalar(0.7).addScaledVector(tmpB.subVectors(cursorLocal, prevCursorLocal), 0.3);
          prevCursorLocal.copy(cursorLocal);
        }
        hasCursorTarget = !(press && press.dragged);
        addEnergy(Math.min(0.01, cursorWindVel.length() * 0.02));
      }

      // =====================================================
      // 12. OBJETIVOS DE MOVIMIENTO
      // =====================================================
      const target = new THREE.Vector3();
      const anchorLocal = new THREE.Vector3();
      const invGroupMatrix = new THREE.Matrix4();
      const invGroupQuat = new THREE.Quaternion();

      function cloudTarget(bit, t, morphAmp, breath) {
        const h = bit.homePos;
        const m = mood.morphTime;
        target.set(
          h.x * breath + morphAmp * (Math.sin(h.y * 0.33 + m * 0.62) + 0.5 * Math.sin(h.z * 0.71 - m * 0.94)),
          h.y * breath + morphAmp * (Math.sin(h.z * 0.29 + m * 0.54) + 0.5 * Math.sin(h.x * 0.63 + m * 1.06)),
          h.z * breath + morphAmp * (Math.sin(h.x * 0.31 - m * 0.7) + 0.5 * Math.sin(h.y * 0.67 + m * 0.82))
        );
        const tD = t * bit.driftFreq + bit.driftPhase;
        target.x += Math.sin(tD) * bit.driftAmp;
        target.y += Math.cos(tD * 0.85) * bit.driftAmp;
        target.z += Math.sin(tD * 0.72 + 1.4) * bit.driftAmp;

        let lava = 0;
        for (let b = 0; b < lavaBlobs.length; b++) {
          tmpA.subVectors(h, lavaPositions[b]);
          const dSq = tmpA.lengthSq();
          const rSq = lavaBlobs[b].radius * lavaBlobs[b].radius;
          if (dSq >= rSq) continue;
          const f = 1 - dSq / rSq;
          const falloff = f * f;
          lava += falloff;
          target.addScaledVector(tmpA, (falloff * CONFIG.lavaBulge) / (Math.sqrt(dSq) || 1));
        }
        return Math.min(1, lava * 0.8);
      }

      function fragmentTarget(bit, t) {
        const frag = bit.fragment;
        const o = bit.fragOffset;
        const c = Math.cos(frag.spin), s = Math.sin(frag.spin);
        const wobble = 1 + 0.08 * Math.sin(t * 1.3 + frag.phase + o.y * 1.5);
        target.set(
          frag.center.x + (o.x * c - o.z * s) * wobble,
          frag.center.y + o.y * wobble + Math.sin(t * 0.9 + o.x * 1.2) * 0.12,
          frag.center.z + (o.x * s + o.z * c) * wobble
        );
      }

      function applySelectedMotion(bit, delta) {
        bit.settleT = Math.min(1, bit.settleT + delta / CONFIG.selectSettleSeconds);
        const ease = smoothstep(bit.settleT);
        anchorLocal.copy(bit.anchorWorld).applyMatrix4(invGroupMatrix);
        bit.velocity.multiplyScalar(0.8 - 0.3 * ease);
        bit.currentPos.add(bit.velocity);
        bit.currentPos.lerp(anchorLocal, 0.04 + 0.2 * ease);
      }

      // =====================================================
      // 13. FUERZAS
      // =====================================================
      const tempPush = new THREE.Vector3();
      const tempSwirl = new THREE.Vector3();

      // ---------- Gravedad del cursor ----------
      // En vez de empujar con fuerzas (que amontonan), deforma el OBJETIVO de cada carácter como una
      // lente: lo acerca al cursor en proporción y lo hace orbitar a la derecha. Como todos se
      // comprimen proporcionalmente, conservan su orden y separación relativa.
      const gravity = { level: 0, center: new THREE.Vector3(), axisLocal: new THREE.Vector3(0, 0, 1) };

      function updateGravity() {
        const active = hasCursorTarget ? 1 : 0;
        gravity.level += (active - gravity.level) * (active ? 0.08 : 0.04);   // Entra suave, sale más suave
        if (hasCursorTarget) {
          if (gravity.level < 0.05) gravity.center.copy(cursorLocal);
          else gravity.center.lerp(cursorLocal, CONFIG.gravityFollow);
        }
        // Eje de órbita = hacia la cámara, en coordenadas locales de la nube
        gravity.axisLocal.copy(camForward).negate().applyQuaternion(invGroupQuat);
      }

      function applyGravityLens() {
        if (gravity.level < 0.01) return 0;
        tempPush.subVectors(target, gravity.center);
        const d = tempPush.length();
        if (d >= CONFIG.gravityRadius) return 0;
        const n = 1 - d / CONFIG.gravityRadius;
        const influence = n * n * (3 - 2 * n) * gravity.level;
        // Ángulo negativo alrededor del eje hacia la cámara = giro horario (hacia la derecha arriba)
        tempPush.applyAxisAngle(gravity.axisLocal, -CONFIG.gravitySwirl * influence);
        tempPush.multiplyScalar(1 - CONFIG.gravityPull * influence);
        target.copy(gravity.center).add(tempPush);
        // Bajo el cursor el carácter se vuelve blanco aunque el mouse esté quieto
        return Math.min(1, influence * 1.6);
      }

      // Separación local dentro del campo: garantiza que nunca se encimen
      const separationGrid = new Map();
      const separationList = [];
      const cellKey = (cx, cy, cz) => ((cx + 512) * 1024 + (cy + 512)) * 1024 + (cz + 512);

      function applySeparation() {
        if (gravity.level < 0.02) return;
        const cell = CONFIG.separationDist;
        const reach = CONFIG.gravityRadius + 0.6;
        separationGrid.clear();
        separationList.length = 0;
        for (const bit of bits) {
          if (bit.fragment || bit.selection) continue;
          if (bit.currentPos.distanceToSquared(gravity.center) > reach * reach) continue;
          const key = cellKey(Math.floor(bit.currentPos.x / cell), Math.floor(bit.currentPos.y / cell), Math.floor(bit.currentPos.z / cell));
          let bucket = separationGrid.get(key);
          if (!bucket) { bucket = []; separationGrid.set(key, bucket); }
          bucket.push(bit);
          separationList.push(bit);
        }
        const minSq = cell * cell;
        for (const bit of separationList) {
          const p = bit.currentPos;
          const cx = Math.floor(p.x / cell), cy = Math.floor(p.y / cell), cz = Math.floor(p.z / cell);
          for (let dx = -1; dx <= 1; dx++)
            for (let dy = -1; dy <= 1; dy++)
              for (let dz = -1; dz <= 1; dz++) {
                const bucket = separationGrid.get(cellKey(cx + dx, cy + dy, cz + dz));
                if (!bucket) continue;
                for (const other of bucket) {
                  if (other === bit) continue;
                  tempSwirl.subVectors(p, other.currentPos);
                  const dSq = tempSwirl.lengthSq();
                  if (dSq >= minSq || dSq < 1e-6) continue;
                  const dist = Math.sqrt(dSq);
                  bit.velocity.addScaledVector(tempSwirl, ((cell - dist) / cell) * CONFIG.separationForce / dist);
                }
              }
        }
      }

      // La nube se aparta de las zonas seleccionadas para que se lean separadas
      function applySelectionGap(bit, worldPos) {
        for (const sel of selections) {
          if (!sel.gapStrength) continue;
          tempPush.subVectors(worldPos, sel.center);
          const d = tempPush.length();
          const R = CONFIG.selectRadius + CONFIG.selectGap;
          if (d >= R || d < 0.0001) continue;
          const k = 1 - d / R;
          tempPush.multiplyScalar(1 / d).applyQuaternion(invGroupQuat);
          bit.velocity.addScaledVector(tempPush, k * k * CONFIG.selectGapForce * sel.gapStrength);
        }
      }

      // ---------- Impacto ----------
      // Como una piedra en un líquido: el frente nace rápido y se frena, se ensancha, pierde energía
      // y deja detrás un pequeño tirón de regreso (rebote). Nada de bandas rígidas.
      function applyWaves(bit, t) {
        let peak = 0;
        for (const wave of waves) {
          const age = t - wave.startTime;
          const radius = wave.reach * (1 - Math.exp(-age * wave.decel));
          const sigma = CONFIG.pulseWidth + age * 0.6;
          const amp = wave.strength * Math.exp(-age * wave.fade);
          const dOrigin = bit.currentPos.distanceTo(wave.origin);
          const diff = dOrigin - radius;
          if (Math.abs(diff) > sigma * 4.5) continue;

          const front = Math.exp(-(diff * diff) / (2 * sigma * sigma));
          const behind = diff + sigma * 1.8;
          const rebound = Math.exp(-(behind * behind) / (2 * sigma * sigma));
          const profile = front - CONFIG.pulseRebound * rebound;
          const falloff = 1 / (1 + dOrigin * 0.22);
          peak = Math.max(peak, front * Math.min(1, amp * 1.3));

          if (!bit.selection) {
            tempPush.subVectors(bit.currentPos, wave.origin);
            if (tempPush.lengthSq() > 0.0001) tempPush.normalize(); else tempPush.set(0, 1, 0);
            if (wave.dir) tempPush.lerp(wave.dir, 0.5).normalize();
            bit.velocity.addScaledVector(tempPush, profile * amp * falloff * CONFIG.pulsePush);
          }
          if (wave.flipBits && Math.abs(diff) < 0.35 && amp > 0.25 && (t - bit.lastFlipTime) > 0.8) startFlip(bit, t);
        }
        return peak;
      }

      // =====================================================
      // 14. ESCRITURA DE INSTANCIAS
      // =====================================================
      const dummy = new THREE.Object3D();
      const hiddenMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
      const frontQuat = new THREE.Quaternion();

      // =====================================================
      // VOLTEO 0 <-> 1: el dígito se encoge de lado, cambia y vuelve a abrirse
      // =====================================================
      function startFlip(bit, t) {
        if (bit.flipStart >= 0) return;
        bit.flipStart = t;
        bit.flipSwapped = false;
        bit.lastFlipTime = t;
      }

      // Devuelve el ancho relativo (1 = normal, 0 = de canto) y gestiona el ciclo aleatorio
      function updateFlip(bit, t) {
        if (bit.flipStart < 0) {
          if (t < bit.nextFlip || bit.selection) return 1;
          startFlip(bit, t);
        }
        const p = (t - bit.flipStart) / bit.flipDur;
        if (p >= 0.5 && !bit.flipSwapped) {
          bit.flipSwapped = true;
          if (bit.glyph === GLYPH_ONE) activeCount--;
          bit.glyph = randomGlyph(bit.glyph);
          if (bit.glyph === GLYPH_ONE) activeCount++;
        }
        if (p >= 1) {
          bit.flipStart = -1;
          const rate = 1 + bit.lavaGlow * CONFIG.flipLavaBoost + Math.min(1, mood.energy) * CONFIG.flipEnergyBoost;
          bit.nextFlip = t + (CONFIG.flipIntervalMin + Math.random() * CONFIG.flipIntervalRange) / (rate * bit.flipRate);
          return 1;
        }
        // Curva suave: cos(p*PI) va de 1 a -1; su valor absoluto da cierre y apertura
        return Math.max(0.04, Math.abs(Math.cos(p * Math.PI)));
      }

      function writeInstance(bit, i, scaleBoost, luma, flipWidth) {
        dummy.position.copy(bit.currentPos);
        dummy.quaternion.copy(frontQuat);
        const s = bit.scale * scaleBoost;
        dummy.scale.set(s * flipWidth, s, s);
        dummy.updateMatrix();
        glyphMesh.setMatrixAt(i, dummy.matrix);
        glyphAttrs.aLuma.array[i] = luma;
        glyphAttrs.aBlur.array[i] = bit.blur;
        glyphAttrs.aGlyph.array[i] = bit.glyph;
      }

      function flagInstanceUpdates() {
        glyphMesh.instanceMatrix.needsUpdate = true;
        glyphAttrs.aLuma.needsUpdate = true;
        glyphAttrs.aBlur.needsUpdate = true;
        glyphAttrs.aGlyph.needsUpdate = true;
      }

      // =====================================================
      // 15. BUCLE PRINCIPAL
      // =====================================================
      const worldBitPos = new THREE.Vector3();
      const projected = new THREE.Vector3();
      let frameCounter = 0;

      function updateMood(delta, t) {
        mood.energy *= Math.exp(-delta * CONFIG.energyDecay);
        const e = mood.energy;
        mood.morphTime += delta * CONFIG.morphSpeed * (1 + e * 1.6);
        mood.lavaTime += delta * (1 + e * 0.9);
        mood.spin += ((0.05 + e * 0.12) - mood.spin) * 0.03;

        for (let b = 0; b < lavaBlobs.length; b++) {
          const blob = lavaBlobs[b];
          const ty = mood.lavaTime * blob.speedY + blob.phase;
          const txz = mood.lavaTime * blob.speedXZ + blob.phase * 1.4;
          lavaPositions[b].set(
            Math.sin(txz) * blob.ampXZ + Math.cos(txz * 0.6) * 1.1,
            Math.sin(ty) * blob.ampY,
            Math.cos(txz * 0.85) * blob.ampXZ
          );
        }
        for (let w = waves.length - 1; w >= 0; w--) {
          if (t - waves[w].startTime > CONFIG.pulseLife) waves.splice(w, 1);
        }
      }

      function updateGrabVisuals(t) {
        const visible = grab && !grab.torn;
        const tension = visible ? Math.min(1, grab.tension) : 0;
        if (visible) {
          tmpA.copy(grab.seedLocal).add(grab.pull).applyMatrix4(cloudGroup.matrixWorld);
          const shake = tension > 0.75 ? Math.sin(t * 40) * 0.04 * tension : 0;
          grabRing.position.copy(tmpA);
          grabRing.scale.setScalar(grab.radius * (1.05 + shake));
          grabRingInner.position.copy(tmpA);
          grabRingInner.scale.setScalar(grab.radius * (1 - tension * 0.6));
        }
        grabRing.material.opacity += ((visible ? 0.12 + tension * 0.25 : 0) - grabRing.material.opacity) * 0.2;
        grabRingInner.material.opacity += ((visible ? tension * 0.35 : 0) - grabRingInner.material.opacity) * 0.2;
        grabRing.quaternion.copy(camera.quaternion);
        grabRingInner.quaternion.copy(camera.quaternion);

        hud.tensionWrap.style.opacity = visible && tension > 0.05 ? '1' : '0';
        hud.tensionFill.style.width = `${Math.round(tension * 100)}%`;
        hud.tensionLabel.textContent = tension > 0.8 ? 'A punto de romperse' : 'Tensión';
      }

      function updateHud(t) {
        hud.active.textContent = String(activeCount).padStart(4, '0');
        hud.fragments.textContent = String(fragments.length);
        const liveSelections = selections.filter(s => !s.releasing);
        hud.selected.textContent = String(liveSelections.reduce((n, s) => n + s.members.length, 0));
        hud.mergeBtn.disabled = fragments.length === 0;
        hud.clearSelBtn.disabled = liveSelections.length === 0;
        hud.energy.style.width = `${Math.round(Math.min(1, mood.energy / 1.2) * 100)}%`;

        let state;
        if (grab && !grab.torn) state = `Estirando ${Math.round(Math.min(1, grab.tension) * 100)}%`;
        else if (t < lastEvent.until) state = lastEvent.text;
        else if (mood.energy > 0.8) state = 'Agitada';
        else if (fragments.length > 0) state = 'Fragmentos a la deriva';
        else if (liveSelections.length > 0) state = 'Zona seleccionada';
        else if (mood.energy > 0.3) state = 'Ondulando';
        else state = 'Calma';
        hud.state.textContent = state;
      }

      // =====================================================
      // 12b. FIGURAS (PC, servidor, contenedor, carpeta)
      // =====================================================
      // Las figuras se dibujan en el plano de la cámara, un poco delante del centro: siempre se leen
      // derechas aunque la nube siga girando. Cada carácter llega con resorte (nada se teletransporta).
      // La página se entera de qué figura está armada con el evento 'bitcloud:shape' y puede pedir una
      // figura con 'bitcloud:request' (por ejemplo, al dar clic en un botón del menú).
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const shapeNames = new Set(SHAPES.map(sh => sh.name));
      const formation = {
        phase: 'idle',               // idle | forming | releasing
        start: 0,
        nextAt: CONFIG.shapeFirstDelay,
        level: 0,                    // 0..1, suavizado: atenúa el resto de la nube
        order: SHAPES.map((_, i) => i).sort(() => Math.random() - 0.5),
        turn: 0,
        shape: null,                 // nombre de la figura actual
        fast: false,                 // armada rápida (pedida con un clic)
        request: null,               // figura pedida por la página
        members: [],
        leaving: []                  // caracteres de una figura anterior que se sueltan al cambiar de figura
      };
      // ---- Entrada en galaxia ----
      // Mientras dura, la física de cada carácter se pausa y su posición se interpola de la galaxia a la nube.
      // Las figuras y los clics sobre caracteres esperan a que termine para no chocar con ella.
      const intro = {
        active: !reduceMotion,
        end: CONFIG.introAppear + CONFIG.introHold + CONFIG.introStagger + CONFIG.introMerge,
        axisA: new THREE.Vector3(), axisB: new THREE.Vector3(), axisN: new THREE.Vector3(),
        basisReady: false,
        params: null
      };
      if (intro.active) {
        const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
        const u0 = 0.08;
        // Espiral logarítmica: el ángulo baja con el radio, así los brazos quedan detrás del giro (positivo)
        const twist = (CONFIG.introWraps * Math.PI * 2) / Math.log(1 / u0);
        const armAngle = (u, arm) => arm - twist * Math.log(Math.max(u, u0) / u0);
        intro.params = bits.map((bit) => {
          const roll = Math.random();
          let u, angle, glow = 0;
          if (roll < CONFIG.introBulge) {
            // Núcleo: esfera brillante y densa
            u = Math.abs(gauss()) * CONFIG.introBulgeRadius;
            angle = Math.random() * Math.PI * 2;
            glow = 1 - u / CONFIG.introBulgeRadius * 0.6;
          } else if (roll < CONFIG.introBulge + CONFIG.introDisk) {
            // Disco difuso: más denso hacia adentro, rellena el espacio entre brazos
            u = 0.12 + 0.88 * (1 - Math.pow(Math.random(), 0.6));
            angle = Math.random() * Math.PI * 2;
          } else {
            // Brazos anchos: la dispersión crece hacia afuera, como en la foto
            const arm = (bit.index % CONFIG.introArms) * (Math.PI * 2 / CONFIG.introArms);
            u = 0.1 + 0.9 * Math.pow(Math.random(), 0.9);
            angle = armAngle(u, arm) + gauss() * CONFIG.introArmWidth * (0.45 + 0.75 * u);
            u *= 1 + gauss() * 0.08;
          }
          // Grosor: abultado al centro, delgado al borde
          const h = gauss() * CONFIG.introThickness * (0.25 + 1.1 * Math.exp(-u * 3.2));
          return {
            r: u * CONFIG.introRadius,
            u,
            angle,
            h,
            glow: glow * CONFIG.introCoreGlow,
            sweep: 0, prevRel: 0, started: false,
            appearAt: Math.min(1, u) * CONFIG.introAppear * 0.75 + Math.random() * 0.25,
            mergeAt: CONFIG.introAppear + CONFIG.introHold + Math.min(1, u) * CONFIG.introStagger + Math.random() * 0.18
          };
        });
        formation.nextAt = intro.end + CONFIG.shapeFirstDelay;
      }
      const galaxyPos = new THREE.Vector3();
      const tmpRoll = new THREE.Quaternion();

      /** Plano del disco: inclinado hacia la cámara y un poco girado en pantalla (se calcula una vez). */
      function buildGalaxyBasis() {
        intro.axisA.copy(camRight);
        intro.axisB.copy(camForward).multiplyScalar(Math.cos(CONFIG.introTilt)).addScaledVector(camUp, Math.sin(CONFIG.introTilt)).normalize();
        intro.axisN.crossVectors(intro.axisA, intro.axisB).normalize();
        tmpRoll.setFromAxisAngle(camForward, CONFIG.introRoll);
        intro.axisA.applyQuaternion(tmpRoll);
        intro.axisB.applyQuaternion(tmpRoll);
        intro.axisN.applyQuaternion(tmpRoll);
        intro.basisReady = true;
      }

      const cloudWorld = new THREE.Vector3();
      const wrapPi = (x) => x - Math.PI * 2 * Math.round(x / (Math.PI * 2));

      /**
       * Posición del carácter durante la entrada (espacio local de la nube).
       * k = 0: en la galaxia. k = 1: en su lugar de la nube (cloudLocal).
       * El paso de una a otra va en coordenadas de la galaxia (radio, ángulo, altura) y el ángulo
       * solo avanza en el sentido del giro: la galaxia se esponja girando, no explota.
       */
      function introLocal(p, t, k, cloudLocal) {
        let theta = p.angle + t * CONFIG.introSpin;
        let r = p.r, h = p.h;
        if (k > 0) {
          cloudWorld.copy(cloudLocal).applyMatrix4(cloudGroup.matrixWorld);
          const a = cloudWorld.dot(intro.axisA), b = cloudWorld.dot(intro.axisB);
          const rel = Math.atan2(b, a) - theta;
          if (!p.started) {
            // Ángulo que falta, siempre hacia adelante (0 a una vuelta) para que llegue girando
            p.sweep = ((rel % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
            p.prevRel = rel;
            p.started = true;
          } else {
            p.sweep += wrapPi(rel - p.prevRel);   // sigue al objetivo sin saltos
            p.prevRel = rel;
          }
          theta += p.sweep * k;
          r += (Math.hypot(a, b) - r) * k;
          h += (cloudWorld.dot(intro.axisN) - h) * k;
        }
        galaxyPos.set(0, 0, 0)
          .addScaledVector(intro.axisA, r * Math.cos(theta))
          .addScaledVector(intro.axisB, r * Math.sin(theta))
          .addScaledVector(intro.axisN, h);
        return galaxyPos.applyMatrix4(invGroupMatrix);
      }

      const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

      const shapeCenter = new THREE.Vector3();
      const shapePoint = new THREE.Vector3();
      const shapeRel = new THREE.Vector3();

      // Móvil y tablet: la figura se centra en el hueco entre el encabezado y el texto, y toma el tamaño que cabe ahí.
      // Se mide en vivo porque el texto cambia de alto con cada mensaje.
      const narrow = window.matchMedia('(max-width: 1023px)');
      const headerEl = document.querySelector('.site-header');
      const copyEl = document.querySelector('.hero .copy');
      const fit = { oy: 0, scale: 1, goalOy: 0, goalScale: 1, halfHeight: 0 };

      function measureFit() {
        fit.goalOy = 0;
        fit.goalScale = 1;
        if (!narrow.matches || !copyEl || !fit.halfHeight) return;
        const box = container.getBoundingClientRect();
        const top = (headerEl ? headerEl.offsetHeight : 0) + CONFIG.shapeFitGap;
        const bottom = copyEl.getBoundingClientRect().top - box.top - CONFIG.shapeFitGap;
        if (bottom <= top) return;
        const distance = camera.position.distanceTo(controls.target) - CONFIG.shapeForward;
        const unitsPerPx = 2 * distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / box.height;
        fit.goalOy = (box.height / 2 - (top + bottom) / 2) * unitsPerPx;
        fit.goalScale = THREE.MathUtils.clamp((bottom - top) * unitsPerPx / (2 * fit.halfHeight), CONFIG.shapeFitMin, CONFIG.shapeFitMax);
      }

      function updateFit(delta) {
        if (formation.phase === 'idle') return;
        if (frameCounter % 6 === 0) measureFit();
        const k = 1 - Math.exp(-delta * 5);
        fit.oy += (fit.goalOy - fit.oy) * k;
        fit.scale += (fit.goalScale - fit.scale) * k;
      }

      const emitShape = (shape, active) =>
        window.dispatchEvent(new CustomEvent('bitcloud:shape', { detail: { shape, active } }));
      window.addEventListener('bitcloud:request', (e) => {
        const name = e.detail && e.detail.shape;
        if (shapeNames.has(name)) formation.request = name;
      });
      if (!reduceMotion) document.documentElement.dataset.shapes = 'on';

      function formationBlocked() {
        return reduceMotion || intro.active || document.hidden || !!grab || press ||
          selections.some(s => !s.releasing) || mood.energy > CONFIG.shapeEnergyMax;
      }

      function startFormation(t, name = null) {
        const shape = name ? SHAPES.find(sh => sh.name === name) : SHAPES[formation.order[formation.turn % formation.order.length]];
        if (!name) formation.turn++;
        const view = shape.view ?? VIEW;
        // Escritorio: la nube vive a la derecha del texto. Móvil: va detrás, arriba del texto (figura centrada).
        const wide = window.matchMedia('(min-width: 1024px)').matches;
        const size = wide ? 1 : CONFIG.shapeSizeMobile;
        const ox = wide ? CONFIG.shapeOffsetX : 0;
        const points = sampleShape(shape, {
          spacing: CONFIG.shapeSpacing, height: CONFIG.shapeHeight * size, maxWidth: CONFIG.shapeMaxWidth * size
        });

        // Candidatos: caracteres libres, con su posición proyectada en el plano de la figura
        shapeCenter.copy(camForward).multiplyScalar(-CONFIG.shapeForward)
          .addScaledVector(camRight, ox).addScaledVector(camUp, fit.oy);
        const pool = [];
        for (const bit of bits) {
          if (bit.fragment || bit.orbit || bit.selection || bit.shapeSlot) continue;
          shapeRel.copy(bit.currentPos).applyMatrix4(cloudGroup.matrixWorld).sub(shapeCenter);
          pool.push({ bit, u: shapeRel.dot(camRight), v: shapeRel.dot(camUp), d: -shapeRel.dot(camForward), used: false });
        }

        // Proyección con la vista de la figura: sirve para elegir el carácter más cercano y para sombrear por profundidad
        let zMin = Infinity, zMax = -Infinity;
        const projected = points.map((p) => {
          const [px, py, pz] = viewRotate(p.x, p.y, p.z, view.yaw, view.pitch);
          zMin = Math.min(zMin, pz); zMax = Math.max(zMax, pz);
          return { ...p, px, py, pz };
        });
        fit.halfHeight = projected.reduce((m, p) => Math.max(m, Math.abs(p.py)), 0);
        const zSpan = Math.max(zMax - zMin, 1e-3);
        const shuffled = projected
          .map((p) => ({ ...p, shade: 1 - CONFIG.shapeDepthShade * (1 - (p.pz - zMin) / zSpan) }))
          .sort(() => Math.random() - 0.5);
        const stagger = name ? CONFIG.shapeStaggerFast : CONFIG.shapeStagger;

        // A cada punto, el carácter libre más cercano (penaliza los que están detrás para no cruzar la nube)
        formation.members = [];
        for (const p of shuffled) {
          let best = null, bestCost = Infinity;
          for (const c of pool) {
            if (c.used) continue;
            const behind = c.d < 0 ? c.d * c.d * 0.25 : 0;
            const cost = (c.u - p.px) ** 2 + (c.v - p.py) ** 2 + behind;
            if (cost < bestCost) { bestCost = cost; best = c; }
          }
          if (!best) break;
          best.used = true;
          best.bit.shapeSlot = { x: p.x, y: p.y, z: p.z, shade: p.shade, view, ox, delay: Math.random() * stagger };
          formation.members.push(best.bit);
        }
        formation.shape = shape.name;
        formation.fast = !!name;
        formation.phase = 'forming';
        formation.start = t;
        emitShape(shape.name, true);
      }

      function releaseFormation(t) {
        if (formation.phase !== 'forming') return;
        formation.phase = 'releasing';
        formation.start = t;
        emitShape(formation.shape, false);
      }

      /** Atiende una figura pedida por la página: suelta la actual de inmediato y arma la nueva. */
      function serveRequest(t) {
        const name = formation.request;
        formation.request = null;
        if (reduceMotion) return;
        if (formation.phase === 'forming' && formation.shape === name) {
          formation.start = t;   // ya está armada: solo reinicia su tiempo en pantalla
          emitShape(name, true);
          return;
        }
        if (formation.phase === 'forming') emitShape(formation.shape, false);
        formation.leaving.push(...formation.members);
        formation.members = [];
        startFormation(t, name);
      }

      function updateFormation(t, delta) {
        updateFit(delta);
        const k = 1 - Math.exp(-delta * CONFIG.shapeEase);
        const kForm = formation.fast ? 1 - Math.exp(-delta * CONFIG.shapeEaseFast) : k;
        if (formation.request && !intro.active) serveRequest(t);   // lo pedido durante la entrada espera a que termine

        if (formation.phase === 'idle') {
          if (t >= formation.nextAt) {
            if (formationBlocked()) formation.nextAt = t + 2;   // Reintenta en un momento
            else startFormation(t);
          }
        } else if (formation.phase === 'forming') {
          const age = t - formation.start;
          const hold = CONFIG.shapeHold + (formation.fast ? CONFIG.shapeHoldRequested : 0);
          if (formationBlocked() || age > hold + CONFIG.shapeStagger + 2.2) releaseFormation(t);
          for (const bit of formation.members) {
            const goal = age >= bit.shapeSlot.delay ? 1 : 0;
            bit.shapeW += (goal - bit.shapeW) * kForm;
          }
        }
        if (formation.phase === 'releasing') {
          const age = t - formation.start;
          let alive = false;
          for (const bit of formation.members) {
            if (age >= bit.shapeSlot.delay * 0.5) bit.shapeW += (0 - bit.shapeW) * k;
            if (bit.shapeW > 0.01) alive = true;
          }
          if (!alive) {
            for (const bit of formation.members) { bit.shapeW = 0; bit.shapeSlot = null; }
            formation.members = [];
            formation.phase = 'idle';
            formation.nextAt = t + CONFIG.shapeIntervalMin + Math.random() * CONFIG.shapeIntervalRange;
          }
        }

        // Caracteres de la figura anterior (cambio por clic): vuelven a la nube
        if (formation.leaving.length) {
          formation.leaving = formation.leaving.filter((bit) => {
            bit.shapeW += (0 - bit.shapeW) * k;
            if (bit.shapeW > 0.01) return true;
            bit.shapeW = 0;
            bit.shapeSlot = null;
            return false;
          });
        }

        const levelGoal = formation.phase === 'forming' ? 1 : 0;
        formation.level += (levelGoal - formation.level) * k;
      }

      // Solo en desarrollo: permite revisar el estado de las figuras desde la consola
      if (import.meta.env && import.meta.env.DEV) window.__bitcloud = { formation, CONFIG, mood, get grab() { return grab; }, get press() { return press; } };

      /** Punto de la figura para este carácter, en coordenadas locales de la nube (escribe en shapePoint). */
      function shapeTarget(bit, t) {
        const slot = bit.shapeSlot;
        // Gira la figura despacio de un lado a otro para que se note el volumen
        const yaw = slot.view.yaw + CONFIG.shapeTurn * Math.sin(t * CONFIG.shapeTurnSpeed);
        const [u, v, depth] = viewRotate(slot.x, slot.y, slot.z, yaw, slot.view.pitch);
        shapePoint.copy(camForward).multiplyScalar(-(CONFIG.shapeForward + depth * fit.scale))
          .addScaledVector(camRight, u * fit.scale + slot.ox)
          .addScaledVector(camUp, v * fit.scale + fit.oy + Math.sin(t * 0.8 + slot.x * 0.3) * 0.05)
          .applyMatrix4(invGroupMatrix);
        return shapePoint;
      }

      // El bucle se detiene cuando el hero sale de pantalla o la pestaña se oculta (ahorra CPU y batería)
      let heroVisible = true;
      let running = false;
      const shouldRun = () => heroVisible && !document.hidden;
      function resume() {
        if (running || !shouldRun()) return;
        running = true;
        clock.getDelta();   // descarta el tiempo en pausa para que nada dé un salto
        requestAnimationFrame(animate);
      }
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
          heroVisible = entry.isIntersecting;
          resume();
        }).observe(container);
      }
      document.addEventListener('visibilitychange', resume);

      function animate() {
        if (!shouldRun()) { running = false; return; }
        requestAnimationFrame(animate);
        const delta = Math.min(clock.getDelta(), 0.05);
        const t = clock.getElapsedTime();

        updateMood(delta, t);

        if (isTransitioningCamera) {
          camera.position.lerp(targetCamPos, 0.06);
          controls.target.lerp(ORIGIN, 0.08);
          if (camera.position.distanceTo(targetCamPos) < 0.04) isTransitioningCamera = false;
        }
        controls.update();
        camera.updateMatrixWorld();
        updateCameraBasis();

        // Giro SIEMPRE hacia la derecha en pantalla: se rota alrededor del "arriba" de la cámara,
        // así la cara visible avanza a la derecha desde cualquier perspectiva u órbita.
        cloudGroup.rotateOnWorldAxis(camUp, delta * mood.spin);
        cloudGroup.updateMatrixWorld();
        invGroupMatrix.copy(cloudGroup.matrixWorld).invert();
        invGroupQuat.copy(cloudGroup.quaternion).invert();
        frontQuat.multiplyQuaternions(invGroupQuat, camera.quaternion);

        updateCursorWind();
        updateGravity();
        applySeparation();
        updateGrab(t);
        updateOrbits(delta);
        updateFragments(t, delta);
        updateSelections(t);
        updateGrabVisuals(t);
        updateFormation(t, delta);
        if (intro.active) {
          if (!intro.basisReady) buildGalaxyBasis();
          if (t >= intro.end + 0.2) {
            intro.active = false;
            window.dispatchEvent(new CustomEvent('bitcloud:intro', { detail: { done: true } }));
          }
        }

        const e = mood.energy;
        const morphAmp = CONFIG.morphAmp + CONFIG.morphAmpExcited * Math.min(1, e);
        const breath = 1 + 0.05 * Math.sin(t * 0.45) + 0.04 * Math.min(1, e) * Math.sin(t * 1.7);
        const viewW = renderer.domElement.clientWidth;
        const viewH = renderer.domElement.clientHeight;
        const grabActive = grab && !grab.torn;
        const jitterAmp = grabActive && grab.tension > 0.7 ? (grab.tension - 0.7) * 0.25 : 0;
        const blurSpan = CONFIG.blurStart - CONFIG.blurFull;

        for (let i = 0; i < TOTAL; i++) {
          const bit = bits[i];
          worldBitPos.copy(bit.currentPos).applyMatrix4(cloudGroup.matrixWorld);
          let lava = 0, weight = 0, windExposure = 0;
          // Entrada: 0 = en la galaxia, 1 = en la nube; appear enciende cada carácter
          const ip = intro.active ? intro.params[i] : null;
          const introW = ip ? THREE.MathUtils.clamp((t - ip.mergeAt) / CONFIG.introMerge, 0, 1) : 1;
          const appear = ip ? smoothstep((t - ip.appearAt) / 0.45) : 1;

          if (ip && introW < 1) {
            lava = cloudTarget(bit, t, CONFIG.morphAmp, 1);
            const k = easeInOutCubic(introW);
            bit.currentPos.copy(introLocal(ip, t, k, target));
            bit.velocity.set(0, 0, 0);
            lava *= k;
            worldBitPos.copy(bit.currentPos).applyMatrix4(cloudGroup.matrixWorld);
          } else if (bit.selection) {
            applySelectedMotion(bit, delta);
          } else {
            let stiffness = CONFIG.returnStiffness;
            if (bit.fragment) {
              fragmentTarget(bit, t);
              stiffness = 0.05;
              lava = 0.7;
            } else if (bit.orbit) {
              // Satélite: viaja por su corriente alrededor de la forma
              orbiterTarget(bit, t);
              stiffness = 0.06;
              lava = 0.35;
              windExposure = applyGravityLens();
            } else {
              lava = cloudTarget(bit, t, morphAmp, breath);
              if (bit.shapeW > 0.001) {
                target.lerp(shapeTarget(bit, t), bit.shapeW);
                stiffness += CONFIG.shapeStiffness * bit.shapeW;
                lava *= 1 - bit.shapeW;
              }
              windExposure = applyGravityLens();
              if (grabActive) {
                weight = grabWeight(bit);
                if (weight > 0) {
                  target.addScaledVector(grab.pull, weight);
                  if (jitterAmp) target.addScalar((Math.random() - 0.5) * jitterAmp * weight);
                  stiffness += weight * 0.06;
                }
              }
            }
            bit.velocity.addScaledVector(tempPush.subVectors(target, bit.currentPos), stiffness);
            if (!bit.fragment) applySelectionGap(bit, worldBitPos);
          }
          const waveGlow = applyWaves(bit, t);

          if (!bit.selection && !(ip && introW < 1)) {
            const maxSpeed = bit.fragment ? CONFIG.maxSpeedFragment : CONFIG.maxSpeed;
            const speed = bit.velocity.length();
            if (speed > maxSpeed) bit.velocity.multiplyScalar(maxSpeed / speed);
            bit.velocity.multiplyScalar(CONFIG.airDamping);
            bit.currentPos.add(bit.velocity);
            worldBitPos.copy(bit.currentPos).applyMatrix4(cloudGroup.matrixWorld);
          }

          // Profundidad: lo lejano solo se atenúa un poco (antes quedaba muy oscuro)
          const camDist = worldBitPos.distanceTo(camera.position);
          const depthRatio = THREE.MathUtils.clamp((camDist - CONFIG.depthNear) / CONFIG.depthRange, 0, 1);
          const depthShade = 1.0 - depthRatio * CONFIG.depthDarkening;

          // Desenfoque por cercanía al lente
          const targetBlur = smoothstep((CONFIG.blurStart - camDist) / blurSpan);
          bit.blur += (targetBlur - bit.blur) * 0.25;

          const selectedEase = bit.selection ? smoothstep(bit.settleT) : 0;
          // Dos capas de luz: lava (casi blanca) e interacción (blanco puro)
          bit.lavaGlow += (Math.min(1, lava * 1.4) - bit.lavaGlow) * 0.06;
          const targetGlow = Math.min(1, windExposure + waveGlow + weight + selectedEase + (bit === hoveredBit ? 1 : 0));
          bit.glow += (targetGlow - bit.glow) * (targetGlow > bit.glow ? 0.3 : 0.08);   // Enciende rápido, apaga suave

          const base = bit.isOuter ? CONFIG.baseLumaOuter : CONFIG.baseLumaInner;
          // Los 0/1 un poco más claros que letras y símbolos: el código binario sigue siendo protagonista
          const familyLift = GLYPH_FAMILY[bit.glyph] === 'binary' ? 0.05 : GLYPH_FAMILY[bit.glyph] === 'symbols' ? -0.03 : 0;
          const baseLuma = (base + familyLift) * depthShade;
          let luma = THREE.MathUtils.lerp(baseLuma, CONFIG.lavaLuma * (1 - depthRatio * 0.15), smoothstep(bit.lavaGlow));
          if (formation.level > 0.001) luma *= 1 - CONFIG.shapeDimOthers * formation.level * (1 - bit.shapeW);
          if (bit.shapeW > 0.001) luma = THREE.MathUtils.lerp(luma, CONFIG.shapeLuma * bit.shapeSlot.shade * (1 - depthRatio * 0.1), smoothstep(bit.shapeW));
          luma = THREE.MathUtils.lerp(luma, CONFIG.hoverLuma, bit.glow);
          if (bit.selection) luma *= 0.94 + 0.06 * Math.sin(t * 3 + bit.index);

          const scaleBoost = (1 + weight * 0.15 + (bit.fragment ? 0.08 : 0) + selectedEase * 0.14) * (1 + bit.blur * 0.9)
            * (1 + (CONFIG.shapeScale - 1) * smoothstep(bit.shapeW));
          const flipWidth = updateFlip(bit, t);
          // Un destello leve mientras gira, sin llegar al blanco de interacción
          if (flipWidth < 1) luma = Math.max(luma, THREE.MathUtils.lerp(luma, CONFIG.lavaLuma, 1 - flipWidth));
          if (ip) {
            // Destello mientras viaja: deja una estela clara del brazo a la nube
            const spark = Math.sin(Math.PI * introW) * CONFIG.introSpark;
            const coreGlow = ip.glow * (1 - introW);
            luma = THREE.MathUtils.lerp(luma, CONFIG.lavaLuma, Math.min(1, spark + coreGlow)) * appear;
            writeInstance(bit, i, scaleBoost * (0.35 + 0.65 * appear), luma, flipWidth);
          } else {
            writeInstance(bit, i, scaleBoost, luma, flipWidth);
          }

          projected.copy(worldBitPos).project(camera);
          bit.onScreen = projected.z < 1 && Math.abs(projected.x) <= 1.05 && Math.abs(projected.y) <= 1.05;
          bit.sx = (projected.x * 0.5 + 0.5) * viewW;
          bit.sy = (-projected.y * 0.5 + 0.5) * viewH;
          bit.camDist = camDist;
        }
        flagInstanceUpdates();

        if (!press && pointerActive) {
          hoveredBit = pickBitUnderPointer();
          container.classList.toggle('over-bit', !!hoveredBit);
        }
        if (frameCounter % 6 === 0) updateHud(t);
        frameCounter++;

        renderer.render(scene, camera);
      }

      window.addEventListener('resize', () => {
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        fitCameraFov();
        renderer.setSize(w, h);
      });

      resume();
}
