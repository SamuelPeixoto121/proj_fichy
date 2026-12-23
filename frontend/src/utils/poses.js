// Bonecos dos exercícios, desenhados por conta: cada pose diz onde estão as
// articulações no começo (t = 0) e no fim (t = 1) do movimento.
// Área do desenho: x de 0 a 320, y de -12 a 202. O chão fica em y = 190.

const BRACO = [34, 32];
const PERNA = [44, 44];

const entre = (a, b, t) => a + (b - a) * t;
const ponto = (a, b, t) => [entre(a[0], b[0], t), entre(a[1], b[1], t)];
const mais = ([x, y], dx, dy) => [x + dx, y + dy];
// Ponto a uma distância e ângulo de outro. 0° é para a direita, 90° é para baixo.
const girar = ([x, y], tamanho, graus) => {
  const r = (graus * Math.PI) / 180;
  return [x + tamanho * Math.cos(r), y + tamanho * Math.sin(r)];
};

// Acha o cotovelo (ou joelho) entre dois pontos, sem esticar o membro.
function dobra(a, b, [l1, l2], lado) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const d = Math.min(Math.max(Math.hypot(dx, dy), 1), l1 + l2 - 0.01);
  const base = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const altura = Math.sqrt(Math.max(l1 * l1 - base * base, 0)) * lado;
  const [ux, uy] = [dx / d, dy / d];
  return [a[0] + ux * base - uy * altura, a[1] + uy * base + ux * altura];
}

const braco = (ombro, mao, lado = 1) => [ombro, dobra(ombro, mao, BRACO, lado), mao];
const perna = (quadril, pe, lado = -1) => [quadril, dobra(quadril, pe, PERNA, lado), pe];
const linha = (...pontos) => ({ pontos });
const fio = (...pontos) => ({ pontos, tipo: 'fio' });
const peso = (centro, raio = 15) => ({ centro, raio });
const espelhar = (pontos) => pontos.map(([x, y]) => [320 - x, y]);

// Boneco de lado.
function deLado({ ombro, quadril, bracos, pernas, pe = [15, 2] }) {
  const d = Math.hypot(ombro[0] - quadril[0], ombro[1] - quadril[1]);
  const cabeca = [
    ombro[0] + ((ombro[0] - quadril[0]) / d) * 22,
    ombro[1] + ((ombro[1] - quadril[1]) / d) * 22,
  ];
  return {
    cabeca,
    tronco: [ombro, quadril],
    pernas: pernas.map((p) => [...p, mais(p[2], ...pe)]),
    bracos,
  };
}

// Boneco de frente: desenha o lado direito e espelha.
function deFrente({ y, mao, lado = 1, sentado }) {
  const direito = braco([178, y], mao, lado);
  const p = sentado
    ? [[169, y + 56], [180, y + 62], [180, 184], [188, 187]]
    : [[169, y + 56], [172, y + 100], [174, 184], [184, 187]];
  return {
    cabeca: [160, y - 24],
    tronco: [[160, y + 6], [160, y + 54]],
    ombros: [[142, y], [178, y]],
    pernas: [p, espelhar(p)],
    bracos: [direito, espelhar(direito)],
  };
}

const halterFrente = ([x, y]) => [
  { pontos: [[x - 11, y], [x + 11, y]], tipo: 'halter' },
];
const emPe = { ombro: [142, 42], quadril: [140, 100] };
const pernaEmPe = perna([140, 100], [140, 187.5]);
const deitado = { ombro: [132, 116], quadril: [190, 116], pernas: [perna([190, 116], [234, 184])] };
const banco = [linha([96, 132], [206, 132]), linha([112, 132], [112, 190]), linha([192, 132], [192, 190])];

const POSES = {
  'Supino reto': (t) => {
    const mao = ponto([142, 94], [134, 51], t);
    return { ...deLado({ ...deitado, bracos: [braco(deitado.ombro, mao, 1)] }), aparelho: banco, pesos: [peso(mao, 17)] };
  },
  'Supino inclinado': (t) => {
    const quadril = [188, 134];
    const ombro = girar(quadril, 58, 220);
    const mao = ponto([162, 78], [150, 32], t);
    return {
      ...deLado({ ombro, quadril, pernas: [perna(quadril, [234, 184])], bracos: [braco(ombro, mao, 1)] }),
      aparelho: [linha([110, 88], [178, 146], [212, 150]), linha([150, 124], [150, 190]), linha([204, 150], [204, 190])],
      pesos: [peso(mao, 17)],
    };
  },
  Crucifixo: (t) => {
    const mao = girar([176, 118], 60, entre(-12, -84, t));
    const direito = braco([176, 118], mao, 1);
    return {
      cabeca: [160, 116],
      ombros: [[144, 122], [176, 122]],
      pernas: [],
      bracos: [direito, espelhar(direito)],
      aparelho: [linha([128, 140], [192, 140]), linha([160, 140], [160, 190]), linha([136, 190], [184, 190])],
      halteres: [mao, espelhar([mao])[0]].map((m) => halterFrente(m)[0]),
    };
  },
  'Flexão de braço': (t) => {
    const ombro = ponto([116, 122], [105, 166], t);
    const pe = [250, 180];
    const quadril = ponto(ombro, pe, 58 / 146);
    return deLado({ ombro, quadril, pernas: [perna(quadril, pe)], bracos: [braco(ombro, [112, 187], -1)], pe: [3, 9] });
  },
  'Puxada na frente': (t) => {
    const mao = ponto([212, 36], [208, 84], t);
    return {
      ...deFrente({ y: 92, mao, lado: 1, sentado: true }),
      aparelho: [linha([128, 158], [192, 158]), linha([160, 158], [160, 190]), fio([160, -12], [160, mao[1]])],
      barras: [[[88, mao[1]], [232, mao[1]]]],
    };
  },
  'Remada baixa': (t) => {
    const quadril = [112, 138];
    const ombro = ponto([116, 80], [108, 80], t);
    const mao = ponto([178, 100], [140, 112], t);
    return {
      ...deLado({ ombro, quadril, pernas: [perna(quadril, [196, 146])], bracos: [braco(ombro, mao, 1)], pe: [3, -15] }),
      aparelho: [linha([84, 154], [150, 154]), linha([116, 154], [116, 190]), linha([206, 118], [206, 160]), linha([270, 60], [270, 190]), fio(mao, [270, 112])],
      pegas: [peso(mao, 10)],
    };
  },
  'Remada com halter': (t) => {
    const quadril = [198, 98];
    const ombro = [141, 106];
    const mao = ponto([141, 170], [170, 118], t);
    return {
      ...deLado({ ombro, quadril, pernas: [perna(quadril, [216, 184])], bracos: [braco(ombro, mao, -1)] }),
      fundo: [[ombro, [122, 128], [112, 146]], [quadril, [192, 142], [234, 142]]],
      aparelho: [linha([92, 154], [246, 154]), linha([106, 154], [106, 190]), linha([238, 154], [238, 190])],
      halteres: halterFrente(mao),
    };
  },
  'Pulldown com braços retos': (t) => {
    const quadril = [132, 101];
    const ombro = [146, 45];
    const mao = girar(ombro, 65, entre(-18, 80, t));
    return {
      ...deLado({ ombro, quadril, pernas: [perna(quadril, [135, 188])], bracos: [braco(ombro, mao, 1)] }),
      aparelho: [linha([274, -6], [274, 190]), linha([250, -6], [274, -6]), fio(mao, [250, -4])],
      pegas: [peso(mao, 10)],
    };
  },
  Agachamento: (t) => {
    const quadril = ponto([148, 100], [118, 148], t);
    const ombro = girar(quadril, 58, entre(-88, -56, t));
    return {
      ...deLado({ ombro, quadril, pernas: [perna(quadril, [148, 184])], bracos: [braco(ombro, mais(ombro, 2, 6), 1)] }),
      pesos: [peso(mais(ombro, -9, 0), 17)],
    };
  },
  'Leg press': (t) => {
    const quadril = [116, 152];
    const ombro = [70, 116];
    const pe = ponto([150, 114], [176, 92], t);
    return {
      ...deLado({ ombro, quadril, pernas: [perna(quadril, pe)], bracos: [braco(ombro, [112, 164], 1)], pe: [-9, -11] }),
      aparelho: [linha([50, 116], [108, 168], [140, 168]), linha([90, 152], [90, 190]), linha([136, 178], [262, 52])],
      barras: [[mais(pe, 32, 24), mais(pe, -16, -30)]],
    };
  },
  'Cadeira extensora': (t) => {
    const quadril = [130, 112];
    const ombro = [122, 55];
    const joelho = [174, 112];
    const pe = girar(joelho, 44, entre(95, 8, t));
    const ponta = girar(pe, 15, entre(5, -75, t));
    return {
      cabeca: [119, 33],
      tronco: [ombro, quadril],
      pernas: [[quadril, joelho, pe, ponta]],
      bracos: [braco(ombro, [140, 114], 1)],
      aparelho: [linha([100, 44], [110, 128], [172, 128]), linha([140, 128], [140, 190]), linha([110, 190], [172, 190])],
      pesos: [peso(girar(pe, 13, entre(5, -82, t)), 8)],
    };
  },
  'Mesa flexora': (t) => {
    const quadril = [150, 114];
    const ombro = [92, 114];
    const joelho = [194, 114];
    const graus = entre(4, -105, t);
    const pe = girar(joelho, 44, graus);
    return {
      cabeca: [70, 112],
      tronco: [ombro, quadril],
      pernas: [[quadril, joelho, pe, girar(pe, 13, graus + 70)]],
      bracos: [braco(ombro, [80, 154], 1)],
      aparelho: [linha([84, 130], [196, 130]), linha([104, 130], [104, 190]), linha([184, 130], [184, 190])],
      pesos: [peso(girar(pe, 14, graus - 100), 8)],
    };
  },
  'Panturrilha em pé': (t) => {
    const sobe = entre(0, 12, t);
    const ponta = [160, 178];
    const pe = [144, 179 - sobe];
    const quadril = [144, 93 - sobe];
    const ombro = [146, 35 - sobe];
    return {
      cabeca: [147, 13 - sobe],
      tronco: [ombro, quadril],
      pernas: [[quadril, [145, 136 - sobe], pe, ponta]],
      bracos: [braco(ombro, [196, 72], 1)],
      aparelho: [linha([200, 66], [200, 190]), { caixa: [146, 184, 40, 8] }],
    };
  },
  'Desenvolvimento com halteres': (t) => {
    const mao = ponto([214, 68], [184, 28], t);
    return {
      ...deFrente({ y: 90, mao, lado: 1, sentado: true }),
      aparelho: [linha([128, 158], [192, 158]), linha([160, 158], [160, 190])],
      halteres: [mao, espelhar([mao])[0]].map((m) => halterFrente(m)[0]),
    };
  },
  'Elevação lateral': (t) => {
    const mao = girar([178, 46], 63, entre(78, 2, t));
    return {
      ...deFrente({ y: 46, mao, lado: -1 }),
      halteres: [mao, espelhar([mao])[0]].map((m) => halterFrente(m)[0]),
    };
  },
  'Elevação frontal': (t) => {
    const mao = girar(emPe.ombro, 65.5, entre(80, 0, t));
    return {
      ...deLado({ ...emPe, pernas: [pernaEmPe], bracos: [braco(emPe.ombro, mao, 1)] }),
      pegas: [peso(mao, 10)],
    };
  },
  'Rosca direta': (t) => {
    const cotovelo = mais(emPe.ombro, 0, 34);
    const mao = girar(cotovelo, 32, entre(70, -55, t));
    return {
      ...deLado({ ...emPe, pernas: [pernaEmPe], bracos: [[emPe.ombro, cotovelo, mao]] }),
      pesos: [peso(mao, 14)],
    };
  },
  'Rosca alternada': (t, fase) => {
    const cotovelo = mais(emPe.ombro, 0, 34);
    const sobe = Math.sin(fase * 2 * Math.PI) ** 2;
    const [perto, longe] = fase < 0.5 ? [sobe, 0] : [0, sobe];
    const mao = girar(cotovelo, 32, entre(80, -55, perto));
    const outra = girar(cotovelo, 32, entre(60, -55, longe));
    return {
      ...deLado({ ...emPe, pernas: [pernaEmPe], bracos: [[emPe.ombro, cotovelo, mao]] }),
      fundo: [[emPe.ombro, cotovelo, outra]],
      pesos: [peso(outra, 10)],
      pegas: [peso(mao, 10)],
    };
  },
  'Tríceps na polia': (t) => {
    const cotovelo = mais(emPe.ombro, 2, 34);
    const mao = girar(cotovelo, 32, entre(-40, 75, t));
    return {
      ...deLado({ ...emPe, pernas: [pernaEmPe], bracos: [[emPe.ombro, cotovelo, mao]] }),
      aparelho: [linha([240, -6], [240, 190]), linha([176, -6], [240, -6]), fio(mao, [176, -4])],
      pegas: [peso(mao, 10)],
    };
  },
  'Tríceps testa': (t) => {
    const cotovelo = [134, 82];
    const mao = girar(cotovelo, 32, entre(-200, -90, t));
    return { ...deLado({ ...deitado, bracos: [[deitado.ombro, cotovelo, mao]] }), aparelho: banco, pesos: [peso(mao, 12)] };
  },
  'Abdominal reto': (t) => {
    const quadril = [166, 176];
    const ombro = girar(quadril, 58, entre(180, 212, t));
    const cabeca = girar(ombro, 22, entre(180, 222, t));
    return {
      cabeca,
      tronco: [ombro, quadril],
      pernas: [[...perna(quadril, [220, 184]), [235, 186]]],
      bracos: [braco(ombro, cabeca, 1)],
    };
  },
  Prancha: () => {
    const ombro = [108, 138];
    const pe = [248, 180];
    const quadril = ponto(ombro, pe, 58 / 146);
    return deLado({ ombro, quadril, pernas: [perna(quadril, pe)], bracos: [[ombro, [108, 174], [78, 184]]], pe: [3, 9] });
  },
  'Elevação de pernas': (t) => {
    const quadril = [150, 178];
    const ombro = [92, 178];
    const graus = entre(-6, -82, t);
    const pe = girar(quadril, 87, graus);
    return {
      cabeca: [70, 176],
      tronco: [ombro, quadril],
      pernas: [[quadril, girar(quadril, 44, graus), pe, girar(pe, 14, graus - 80)]],
      bracos: [[ombro, [122, 184], [154, 185]]],
    };
  },
};

const QUADROS = 24;

// Devolve os quadros do movimento (vai e volta), ou null se não houver desenho.
export function quadrosDo(nome) {
  const pose = POSES[nome];
  if (!pose) return null;

  return Array.from({ length: QUADROS + 1 }, (_, i) => {
    const fase = i / QUADROS;
    return pose((1 - Math.cos(fase * 2 * Math.PI)) / 2, fase);
  });
}
