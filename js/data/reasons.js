// Définitions, postulats, notions communes et énoncés du Livre I.

export const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV',
  'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII', 'XXIII', 'XXIV', 'XXV', 'XXVI', 'XXVII', 'XXVIII',
  'XXIX', 'XXX', 'XXXI', 'XXXII', 'XXXIII', 'XXXIV', 'XXXV', 'XXXVI', 'XXXVII', 'XXXVIII', 'XXXIX', 'XL',
  'XLI', 'XLII', 'XLIII', 'XLIV', 'XLV', 'XLVI', 'XLVII', 'XLVIII'];

export const DEFINITIONS = {
  D1: 'Le point est ce qui n’a aucune partie.',
  D2: 'La ligne est une longueur sans largeur.',
  D4: 'La ligne droite est celle qui est également placée entre ses points.',
  D8: 'L’angle plan est l’inclinaison mutuelle de deux lignes qui se touchent dans un plan.',
  D10: 'Lorsqu’une droite tombant sur une droite fait les angles de suite égaux entre eux, chacun de ces angles égaux est droit, et la droite élevée est dite perpendiculaire.',
  D15: 'Le cercle est une figure plane comprise par une seule ligne, telle que toutes les droites menées d’un point intérieur jusqu’à elle sont égales entre elles.',
  D16: 'Ce point s’appelle le centre du cercle.',
  D20: 'Le triangle équilatéral est celui qui a ses trois côtés égaux.',
  D22: 'Le carré est la figure quadrilatère qui est équilatérale et rectangle.',
  D23: 'Les parallèles sont des droites qui, étant situées dans un même plan et prolongées à l’infini de part et d’autre, ne se rencontrent ni d’un côté ni de l’autre.',
};

export const POSTULATES = {
  P1: 'Mener une ligne droite d’un point quelconque à un point quelconque.',
  P2: 'Prolonger indéfiniment, selon sa direction, une droite finie.',
  P3: 'D’un point quelconque, et avec un intervalle quelconque, décrire une circonférence de cercle.',
  P4: 'Tous les angles droits sont égaux entre eux.',
  P5: 'Si une droite, tombant sur deux droites, fait les angles intérieurs du même côté plus petits que deux droits, ces deux droites, prolongées à l’infini, se rencontreront du côté où les angles sont plus petits que deux droits.',
};

export const NOTIONS = {
  NC1: 'Les choses égales à une même chose sont égales entre elles.',
  NC2: 'Si à des choses égales on ajoute des choses égales, les touts sont égaux.',
  NC3: 'Si de choses égales on retranche des choses égales, les restes sont égaux.',
  NC4: 'Les choses qui coïncident l’une avec l’autre sont égales entre elles.',
  NC5: 'Le tout est plus grand que la partie.',
  TOUT: 'Le tout est égal à toutes ses parties prises ensemble.',
  DBL: 'Les choses qui sont doubles d’une même chose, ou de choses égales, sont égales entre elles.',
  MOIT: 'Les choses qui sont moitiés d’une même chose, ou de choses égales, sont égales entre elles.',
};

export const PROPS = [null,
  'Sur une droite donnée et finie, construire un triangle équilatéral.',
  'À un point donné, placer une droite égale à une droite donnée.',
  'Deux droites inégales étant données, retrancher de la plus grande une droite égale à la plus petite.',
  'Si deux triangles ont deux côtés égaux à deux côtés, chacun à chacun, et l’angle compris entre ces côtés égal, ils auront la base égale à la base, le triangle égal au triangle, et les angles restants égaux aux angles restants.',
  'Dans les triangles isocèles, les angles à la base sont égaux entre eux ; et, les côtés égaux étant prolongés, les angles sous la base sont aussi égaux.',
  'Si deux angles d’un triangle sont égaux, les côtés opposés à ces angles sont aussi égaux.',
  'Sur une même droite, on ne peut construire, d’un même côté, deux triangles dont les côtés aboutissant aux mêmes extrémités soient égaux chacun à chacun.',
  'Si deux triangles ont les trois côtés égaux chacun à chacun, les angles compris entre les côtés égaux sont aussi égaux.',
  'Partager en deux parties égales un angle rectiligne donné.',
  'Partager en deux parties égales une droite finie donnée.',
  'D’un point donné sur une droite donnée, élever une perpendiculaire à cette droite.',
  'D’un point donné hors d’une droite indéfinie, abaisser une perpendiculaire sur cette droite.',
  'Une droite élevée sur une droite fait avec elle ou deux angles droits, ou deux angles égaux à deux droits.',
  'Si, à un point d’une droite, deux droites non placées du même côté font avec elle les angles de suite égaux à deux droits, ces deux droites sont en ligne droite.',
  'Si deux droites se coupent, elles font les angles opposés au sommet égaux entre eux.',
  'Un côté d’un triangle étant prolongé, l’angle extérieur est plus grand que chacun des angles intérieurs opposés.',
  'Deux angles d’un triangle, de quelque manière qu’on les prenne, sont plus petits que deux droits.',
  'Dans tout triangle, le plus grand côté est opposé au plus grand angle.',
  'Dans tout triangle, le plus grand angle est opposé au plus grand côté.',
  'Dans tout triangle, deux côtés, de quelque manière qu’on les prenne, sont plus grands que le troisième.',
  'Si des extrémités d’un côté d’un triangle on mène deux droites qui se rencontrent à l’intérieur, elles sont plus petites que les deux autres côtés, mais comprennent un plus grand angle.',
  'Avec trois droites égales à trois droites données, construire un triangle ; il faut que deux de ces droites, prises ensemble, soient plus grandes que la troisième.',
  'Sur une droite donnée, et à un point donné de cette droite, construire un angle égal à un angle rectiligne donné.',
  'Si deux triangles ont deux côtés égaux chacun à chacun, mais l’angle compris plus grand, ils auront aussi la base plus grande.',
  'Si deux triangles ont deux côtés égaux chacun à chacun, mais la base plus grande, ils auront aussi l’angle compris plus grand.',
  'Si deux triangles ont deux angles égaux à deux angles, chacun à chacun, et un côté égal à un côté, ils auront les autres côtés et l’angle restant égaux.',
  'Si une droite tombant sur deux droites fait les angles alternes égaux, ces deux droites sont parallèles.',
  'Si une droite tombant sur deux droites fait l’angle extérieur égal à l’intérieur opposé du même côté, ou les intérieurs du même côté égaux à deux droits, ces droites sont parallèles.',
  'Une droite tombant sur deux parallèles fait les angles alternes égaux, l’angle extérieur égal à l’intérieur opposé, et les angles intérieurs du même côté égaux à deux droits.',
  'Les droites parallèles à une même droite sont parallèles entre elles.',
  'Par un point donné, mener une droite parallèle à une droite donnée.',
  'Dans tout triangle, un côté étant prolongé, l’angle extérieur est égal aux deux angles intérieurs opposés, et les trois angles intérieurs sont égaux à deux droits.',
  'Les droites qui joignent, du même côté, les extrémités de droites égales et parallèles sont elles-mêmes égales et parallèles.',
  'Dans les parallélogrammes, les côtés et les angles opposés sont égaux entre eux, et la diagonale les partage en deux parties égales.',
  'Les parallélogrammes construits sur la même base et entre les mêmes parallèles sont égaux entre eux.',
  'Les parallélogrammes construits sur des bases égales et entre les mêmes parallèles sont égaux entre eux.',
  'Les triangles construits sur la même base et entre les mêmes parallèles sont égaux entre eux.',
  'Les triangles construits sur des bases égales et entre les mêmes parallèles sont égaux entre eux.',
  'Les triangles égaux construits sur la même base et du même côté sont entre les mêmes parallèles.',
  'Les triangles égaux construits sur des bases égales et du même côté sont entre les mêmes parallèles.',
  'Si un parallélogramme et un triangle ont la même base et sont entre les mêmes parallèles, le parallélogramme est double du triangle.',
  'Construire, dans un angle rectiligne donné, un parallélogramme égal à un triangle donné.',
  'Dans tout parallélogramme, les compléments des parallélogrammes placés autour de la diagonale sont égaux entre eux.',
  'Sur une droite donnée, et dans un angle donné, appliquer un parallélogramme égal à un triangle donné.',
  'Construire, dans un angle donné, un parallélogramme égal à une figure rectiligne donnée.',
  'Sur une droite donnée, décrire un carré.',
  'Dans les triangles rectangles, le carré du côté opposé à l’angle droit est égal aux carrés des côtés qui comprennent l’angle droit.',
  'Si le carré d’un des côtés d’un triangle est égal aux carrés des deux autres côtés, l’angle compris par ces deux côtés est droit.',
];

// ------------------------------------------------------------ Livre II --
export const DEFINITIONS2 = {
  IID1: 'Tout parallélogramme rectangle est dit compris sous les deux droites qui comprennent l’angle droit.',
  IID2: 'Dans tout parallélogramme, l’un quelconque des parallélogrammes placés autour de la diagonale, avec les deux compléments, est appelé gnomon.',
};

export const PROPS2 = [null,
  'Si l’on a deux droites, et que l’une d’elles soit coupée en tant de parties qu’on voudra, le rectangle compris sous ces deux droites est égal aux rectangles compris sous la droite non coupée et sous chacune des parties de l’autre.',
  'Si une droite est coupée comme on voudra, les rectangles compris sous la droite entière et sous chacune de ses parties sont égaux au carré de la droite entière.',
  'Si une droite est coupée comme on voudra, le rectangle compris sous la droite entière et l’une de ses parties est égal au rectangle compris sous les deux parties, avec le carré de la partie déjà nommée.',
  'Si une droite est coupée comme on voudra, le carré de la droite entière est égal aux carrés des parties, avec deux fois le rectangle compris sous les parties.',
  'Si une droite est coupée en parties égales et en parties inégales, le rectangle compris sous les parties inégales, avec le carré de la droite placée entre les sections, est égal au carré de la moitié.',
  'Si une droite est coupée en deux parties égales, et qu’on lui ajoute en ligne droite une autre droite, le rectangle compris sous la droite entière avec l’ajoutée et sous l’ajoutée, avec le carré de la moitié, est égal au carré de la droite composée de la moitié et de l’ajoutée.',
  'Si une droite est coupée comme on voudra, le carré de la droite entière et celui de l’une des parties, pris ensemble, sont égaux à deux fois le rectangle compris sous la droite entière et cette partie, avec le carré de l’autre partie.',
  'Si une droite est coupée comme on voudra, quatre fois le rectangle compris sous la droite entière et l’une des parties, avec le carré de l’autre partie, est égal au carré de la droite composée de la droite entière et de la partie déjà nommée.',
  'Si une droite est coupée en parties égales et en parties inégales, les carrés des parties inégales sont doubles du carré de la moitié et du carré de la droite placée entre les sections.',
  'Si une droite est coupée en deux parties égales, et qu’on lui ajoute en ligne droite une autre droite, le carré de la droite entière avec l’ajoutée et le carré de l’ajoutée sont doubles du carré de la moitié et du carré de la droite composée de la moitié et de l’ajoutée.',
  'Couper une droite donnée de manière que le rectangle compris sous la droite entière et l’un de ses segments soit égal au carré de l’autre segment.',
  'Dans les triangles obtusangles, le carré du côté opposé à l’angle obtus surpasse les carrés des côtés qui comprennent l’angle obtus, de deux fois le rectangle compris sous l’un de ces côtés, sur le prolongement duquel tombe la perpendiculaire, et sous la droite prise au dehors entre la perpendiculaire et l’angle obtus.',
  'Dans les triangles acutangles, le carré du côté opposé à un angle aigu est plus petit que les carrés des côtés qui comprennent cet angle, de deux fois le rectangle compris sous l’un de ces côtés, sur lequel tombe la perpendiculaire, et sous la droite prise au dedans entre la perpendiculaire et l’angle aigu.',
  'Construire un carré égal à une figure rectiligne donnée.',
];

/** Les livres : énoncés et définitions propres. */
export const BOOKS = {
  1: { props: PROPS, defs: DEFINITIONS, title: 'Les triangles, les parallèles et les parallélogrammes' },
  2: { props: PROPS2, defs: DEFINITIONS2, title: 'Les rectangles et les carrés : l’algèbre des figures' },
};

/** Énoncé d'une proposition. */
export const propText = (book, n) => BOOKS[book].props[n];

/** Rang d'une proposition dans l'ordre du livre (I.1 < I.48 < II.1…). */
export const ordOf = (book, n) => book * 100 + n;

/** Toutes les raisons citables : id → { label, text, family, ord }. */
export const REASONS = {};
for (const [k, t] of Object.entries(DEFINITIONS)) REASONS[k] = { label: 'Déf. ' + k.slice(1), text: t, family: 'def', book: 1, ord: 100 };
for (const [k, t] of Object.entries(DEFINITIONS2)) REASONS[k] = { label: 'Déf. II.' + k.slice(3), text: t, family: 'def', book: 2, ord: 200 };
for (const [k, t] of Object.entries(POSTULATES)) REASONS[k] = { label: 'Post. ' + k.slice(1), text: t, family: 'post' };
for (const [k, t] of Object.entries(NOTIONS)) {
  const label = { TOUT: 'N.C. (le tout)', DBL: 'N.C. (doubles)', MOIT: 'N.C. (moitiés)' }[k] || 'N.C. ' + k.slice(2);
  REASONS[k] = { label, text: t, family: 'nc' };
}
REASONS.HYP = { label: 'Hyp.', text: 'Hypothèse : c’est ce qui est donné, ou ce que l’on suppose.', family: 'hyp' };
for (const [b, B] of Object.entries(BOOKS)) {
  for (let n = 1; n < B.props.length; n++) {
    const id = ROMAN[b] + '.' + n;
    REASONS[id] = { label: id, text: B.props[n], family: 'prop', book: +b, n, ord: ordOf(+b, n) };
  }
}

/** Raisons dont on dispose en démontrant la proposition de rang ord. */
export function reasonPool(ord) {
  return Object.keys(REASONS).filter((k) => (REASONS[k].ord || 0) < ord);
}
