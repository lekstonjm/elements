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
  INEGA: 'Si à des choses inégales on ajoute des choses égales, les touts sont inégaux, et dans le même sens : le plus grand reste le plus grand.',
  INEGR: 'Si de choses inégales on retranche des choses égales, les restes sont inégaux, et dans le même sens : le plus grand reste le plus grand.',
  PLUS: 'Ce qui est plus grand qu’une chose est plus grand que ce qui lui est égal, et à plus forte raison que ce qui est plus petit qu’elle.',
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

// ----------------------------------------------------------- Livre III --
export const DEFINITIONS3 = {
  IIID1: 'Les cercles égaux sont ceux dont les diamètres sont égaux, ou dont les droites menées des centres sont égales.',
  IIID2: 'Une droite est dite toucher un cercle lorsque, le rencontrant et prolongée, elle ne le coupe pas.',
  IIID11: 'Les segments de cercles semblables sont ceux qui comprennent des angles égaux, ou dans lesquels les angles sont égaux entre eux.',
};

export const PROPS3 = [null,
  'Trouver le centre d’un cercle donné.',
  'Si l’on prend deux points quelconques dans la circonférence d’un cercle, la droite qui joint ces deux points tombera dans l’intérieur du cercle.',
  'Si dans un cercle une droite menée par le centre coupe en deux parties égales une droite non menée par le centre, elle la coupe à angles droits ; et si elle la coupe à angles droits, elle la coupe en deux parties égales.',
  'Si dans un cercle deux droites non menées par le centre se coupent, elles ne se coupent pas mutuellement en deux parties égales.',
  'Si deux cercles se coupent, ils n’ont pas le même centre.',
  'Si deux cercles se touchent intérieurement, ils n’ont pas le même centre.',
  'Si sur le diamètre d’un cercle on prend un point qui ne soit pas le centre, et que de ce point on mène des droites à la circonférence, la plus grande sera celle qui passe par le centre, la plus petite le reste du diamètre ; et des autres, la plus voisine de celle qui passe par le centre est toujours plus grande que la plus éloignée.',
  'Si hors d’un cercle on prend un point, et que de ce point on mène des droites à la circonférence, de celles qui tombent sur la circonférence concave, la plus grande est celle qui passe par le centre ; de celles qui tombent sur la circonférence convexe, la plus petite est celle qui, prolongée, passerait par le centre.',
  'Si dans un cercle on prend un point, et que de ce point on mène à la circonférence plus de deux droites égales, ce point sera le centre du cercle.',
  'Un cercle ne coupe pas un cercle en plus de deux points.',
  'Si deux cercles se touchent intérieurement, la droite qui joint leurs centres, étant prolongée, tombera sur le point de contact.',
  'Si deux cercles se touchent extérieurement, la droite qui joint leurs centres passera par le point de contact.',
  'Un cercle ne touche pas un cercle en plus d’un point, soit intérieurement, soit extérieurement.',
  'Dans un cercle, les droites égales sont également éloignées du centre ; et celles qui sont également éloignées du centre sont égales entre elles.',
  'Dans un cercle, la plus grande droite est le diamètre ; et des autres, la plus voisine du centre est toujours plus grande que la plus éloignée.',
  'La droite menée perpendiculairement au diamètre, par son extrémité, tombe hors du cercle : elle le touche.',
  'D’un point donné, mener une droite qui touche un cercle donné.',
  'Si une droite touche un cercle, la droite menée du centre au point de contact sera perpendiculaire à la tangente.',
  'Si une droite touche un cercle, et que du point de contact on élève une perpendiculaire sur la tangente, le centre du cercle sera dans cette perpendiculaire.',
  'Dans un cercle, l’angle au centre est double de l’angle à la circonférence, lorsque ces angles ont pour base le même arc.',
  'Dans un cercle, les angles qui sont dans le même segment sont égaux entre eux.',
  'Les angles opposés des quadrilatères inscrits dans un cercle sont égaux à deux droits.',
  'Sur la même droite et du même côté, on ne peut construire deux segments de cercles semblables et inégaux.',
  'Les segments de cercles semblables construits sur des droites égales sont égaux entre eux.',
  'Un segment de cercle étant donné, décrire le cercle dont il est le segment.',
  'Dans les cercles égaux, les angles égaux, qu’ils soient au centre ou à la circonférence, s’appuient sur des arcs égaux.',
  'Dans les cercles égaux, les angles qui s’appuient sur des arcs égaux sont égaux entre eux, qu’ils soient au centre ou à la circonférence.',
  'Dans les cercles égaux, les droites égales retranchent des arcs égaux, le plus grand égal au plus grand, le plus petit au plus petit.',
  'Dans les cercles égaux, les arcs égaux sont sous-tendus par des droites égales.',
  'Couper en deux parties égales un arc donné.',
  'Dans un cercle, l’angle dans le demi-cercle est droit ; l’angle dans le plus grand segment est plus petit qu’un droit, et l’angle dans le plus petit segment est plus grand qu’un droit.',
  'Si une droite touche un cercle, et que du point de contact on mène une droite qui coupe le cercle, les angles qu’elle fait avec la tangente sont égaux aux angles dans les segments alternes.',
  'Sur une droite donnée, décrire un segment de cercle qui comprenne un angle égal à un angle rectiligne donné.',
  'D’un cercle donné, retrancher un segment qui comprenne un angle égal à un angle rectiligne donné.',
  'Si dans un cercle deux droites se coupent, le rectangle compris sous les segments de l’une est égal au rectangle compris sous les segments de l’autre.',
  'Si hors d’un cercle on prend un point, et que de ce point on mène deux droites, dont l’une coupe le cercle et l’autre le touche, le rectangle compris sous la sécante entière et sa partie extérieure sera égal au carré de la tangente.',
  'Si hors d’un cercle on prend un point, et que de ce point on mène deux droites, dont l’une coupe le cercle et l’autre le rencontre, et si le rectangle compris sous la sécante entière et sa partie extérieure est égal au carré de la seconde, celle-ci touchera le cercle.',
];

// ------------------------------------------------------------ Livre IV --
export const DEFINITIONS4 = {
  IVD1: 'Une figure rectiligne est dite inscrite dans une figure rectiligne, lorsque chacun des angles de la figure inscrite touche chacun des côtés de celle dans laquelle elle est inscrite.',
  IVD2: 'Une figure est dite circonscrite à une figure, lorsque chacun des côtés de la figure circonscrite touche chacun des angles de celle autour de laquelle elle est circonscrite.',
  IVD3: 'Une figure rectiligne est dite inscrite dans un cercle, lorsque chacun de ses angles touche la circonférence du cercle.',
  IVD4: 'Une figure rectiligne est dite circonscrite à un cercle, lorsque chacun de ses côtés touche la circonférence du cercle.',
  IVD5: 'Un cercle est dit inscrit dans une figure, lorsque la circonférence du cercle touche chacun des côtés de la figure.',
  IVD6: 'Un cercle est dit circonscrit à une figure, lorsque la circonférence du cercle passe par chacun des sommets de la figure.',
  IVD7: 'Une droite est dite adaptée dans un cercle, lorsque ses extrémités sont sur la circonférence du cercle.',
};

export const PROPS4 = [null,
  'Dans un cercle donné, adapter une droite égale à une droite donnée, qui ne soit pas plus grande que le diamètre.',
  'Dans un cercle donné, inscrire un triangle équiangle à un triangle donné.',
  'Autour d’un cercle donné, circonscrire un triangle équiangle à un triangle donné.',
  'Dans un triangle donné, inscrire un cercle.',
  'Autour d’un triangle donné, circonscrire un cercle.',
  'Dans un cercle donné, inscrire un carré.',
  'Autour d’un cercle donné, circonscrire un carré.',
  'Dans un carré donné, inscrire un cercle.',
  'Autour d’un carré donné, circonscrire un cercle.',
  'Construire un triangle isocèle qui ait chacun des angles à la base double de l’angle restant.',
  'Dans un cercle donné, inscrire un pentagone équilatéral et équiangle.',
  'Autour d’un cercle donné, circonscrire un pentagone équilatéral et équiangle.',
  'Dans un pentagone donné, équilatéral et équiangle, inscrire un cercle.',
  'Autour d’un pentagone donné, équilatéral et équiangle, circonscrire un cercle.',
  'Dans un cercle donné, inscrire un hexagone équilatéral et équiangle.',
  'Dans un cercle donné, inscrire un pentédécagone équilatéral et équiangle.',
];

// ------------------------------------------------------------- Livre V --
export const DEFINITIONS5 = {
  VD1: 'Une grandeur est une partie d’une grandeur, la plus petite de la plus grande, quand elle mesure la plus grande.',
  VD2: 'La plus grande est multiple de la plus petite, quand elle est mesurée par la plus petite.',
  VD3: 'Un rapport est une certaine manière d’être de deux grandeurs de même espèce, l’une à l’égard de l’autre, selon la quantité.',
  VD4: 'Des grandeurs sont dites avoir un rapport entre elles, quand chacune, étant multipliée, peut surpasser l’autre.',
  VD5: 'Des grandeurs sont dites être en même rapport, la première à la deuxième et la troisième à la quatrième, quand des équimultiples quelconques de la première et de la troisième, et d’autres équimultiples quelconques de la deuxième et de la quatrième, sont tels que les premiers équimultiples surpassent les seconds, leur sont égaux, ou leur sont inférieurs, ensemble.',
  VD6: 'Les grandeurs qui ont le même rapport sont dites proportionnelles.',
  VD7: 'Quand, des équimultiples, le multiple de la première surpasse le multiple de la deuxième, mais que le multiple de la troisième ne surpasse pas le multiple de la quatrième, la première est dite avoir avec la deuxième un plus grand rapport que la troisième avec la quatrième.',
  VD9: 'Quand trois grandeurs sont proportionnelles, la première est dite avoir avec la troisième une raison doublée de celle qu’elle a avec la deuxième.',
  VD12: 'Raison alterne : prendre l’antécédent à l’antécédent, et le conséquent au conséquent.',
  VD13: 'Raison inverse : prendre le conséquent comme antécédent, et l’antécédent comme conséquent.',
  VD14: 'Composition de raison : prendre l’antécédent avec le conséquent, comme une seule grandeur, au conséquent.',
  VD15: 'Division de raison : prendre l’excès de l’antécédent sur le conséquent, au conséquent.',
  VD16: 'Conversion de raison : prendre l’antécédent à l’excès de l’antécédent sur le conséquent.',
  VD18: 'Proportion troublée : de trois grandeurs et d’autres en même nombre, l’antécédent est au conséquent dans les premières comme l’antécédent au conséquent dans les secondes, et le conséquent à une autre grandeur dans les premières comme une autre grandeur à l’antécédent dans les secondes.',
  VD17: 'Raison d’égalité : de plusieurs grandeurs, et d’autres en même nombre qui, prises deux à deux, sont en même rapport, la première est à la dernière dans les premières comme la première à la dernière dans les secondes.',
};

export const PROPS5 = [null,
  'Si un nombre quelconque de grandeurs sont équimultiples d’autant d’autres grandeurs, chacune de chacune, autant de fois une grandeur est multiple d’une grandeur, autant de fois toutes le sont de toutes.',
  'Si la première est le même multiple de la deuxième que la troisième l’est de la quatrième, et si la cinquième est le même multiple de la deuxième que la sixième l’est de la quatrième, la première et la cinquième prises ensemble seront le même multiple de la deuxième que la troisième et la sixième prises ensemble le sont de la quatrième.',
  'Si la première est le même multiple de la deuxième que la troisième l’est de la quatrième, et si l’on prend des équimultiples de la première et de la troisième, chacune des grandeurs prises sera le même multiple, l’une de la deuxième, l’autre de la quatrième.',
  'Si la première a avec la deuxième le même rapport que la troisième avec la quatrième, des équimultiples quelconques de la première et de la troisième auront avec des équimultiples quelconques de la deuxième et de la quatrième le même rapport, pris dans le même ordre.',
  'Si une grandeur est le même multiple d’une grandeur qu’une partie retranchée de la première l’est d’une partie retranchée de la seconde, le reste sera le même multiple du reste que le tout l’est du tout.',
  'Si deux grandeurs sont équimultiples de deux grandeurs, et si l’on en retranche des équimultiples de ces mêmes grandeurs, les restes seront ou égaux à ces grandeurs, ou équimultiples de ces grandeurs.',
  'Les grandeurs égales ont le même rapport avec une même grandeur ; et une même grandeur a le même rapport avec des grandeurs égales.',
  'De deux grandeurs inégales, la plus grande a un plus grand rapport avec une même grandeur que la plus petite ; et une même grandeur a un plus grand rapport avec la plus petite qu’avec la plus grande.',
  'Les grandeurs qui ont le même rapport avec une même grandeur sont égales entre elles ; et celles avec lesquelles une même grandeur a le même rapport sont égales entre elles.',
  'De grandeurs qui ont un rapport avec une même grandeur, celle qui a le plus grand rapport est la plus grande ; et celle avec laquelle une même grandeur a le plus grand rapport est la plus petite.',
  'Les rapports qui sont les mêmes qu’un même rapport sont les mêmes entre eux.',
  'Si un nombre quelconque de grandeurs sont proportionnelles, l’un des antécédents est à l’un des conséquents comme tous les antécédents sont à tous les conséquents.',
  'Si la première a avec la deuxième le même rapport que la troisième avec la quatrième, et si la troisième a avec la quatrième un plus grand rapport que la cinquième avec la sixième, la première aura aussi avec la deuxième un plus grand rapport que la cinquième avec la sixième.',
  'Si la première a avec la deuxième le même rapport que la troisième avec la quatrième, et si la première est plus grande que la troisième, la deuxième sera plus grande que la quatrième ; si elle est égale, égale ; si plus petite, plus petite.',
  'Les parties ont entre elles le même rapport que leurs équimultiples, pris dans le même ordre.',
  'Si quatre grandeurs de même espèce sont proportionnelles, elles seront aussi proportionnelles par raison alterne.',
  'Si des grandeurs composées sont proportionnelles, elles seront aussi proportionnelles par division de raison.',
  'Si des grandeurs divisées sont proportionnelles, elles seront aussi proportionnelles par composition de raison.',
  'Si un tout est à un tout comme une partie retranchée est à une partie retranchée, le reste sera au reste comme le tout est au tout.',
  'S’il y a trois grandeurs, et d’autres en même nombre qui, prises deux à deux, sont en même rapport, et si, par raison d’égalité, la première est plus grande que la troisième, la quatrième sera plus grande que la sixième ; si égale, égale ; si plus petite, plus petite.',
  'S’il y a trois grandeurs, et d’autres en même nombre qui, prises deux à deux, sont en même rapport, la proportion étant troublée, et si, par raison d’égalité, la première est plus grande que la troisième, la quatrième sera plus grande que la sixième ; si égale, égale ; si plus petite, plus petite.',
  'S’il y a un nombre quelconque de grandeurs, et d’autres en même nombre qui, prises deux à deux, sont en même rapport, elles seront aussi en même rapport par raison d’égalité.',
  'S’il y a trois grandeurs, et d’autres en même nombre qui, prises deux à deux, sont en même rapport, la proportion étant troublée, elles seront aussi en même rapport par raison d’égalité.',
  'Si la première a avec la deuxième le même rapport que la troisième avec la quatrième, et si la cinquième a avec la deuxième le même rapport que la sixième avec la quatrième, la première et la cinquième prises ensemble auront avec la deuxième le même rapport que la troisième et la sixième prises ensemble avec la quatrième.',
  'Si quatre grandeurs sont proportionnelles, la plus grande et la plus petite prises ensemble sont plus grandes que les deux autres.',
];

// ------------------------------------------------------------ Livre VI --
export const DEFINITIONS6 = {
  VID1: 'Les figures rectilignes semblables sont celles qui ont les angles égaux chacun à chacun, et les côtés autour des angles égaux proportionnels.',
  VID2: 'Deux figures sont réciproques lorsque, dans chacune, se trouvent un antécédent et un conséquent de raison.',
  VID3: 'Une droite est coupée en extrême et moyenne raison, quand la droite entière est au plus grand segment comme le plus grand segment est au plus petit.',
  VID4: 'La hauteur d’une figure est la perpendiculaire menée du sommet sur la base.',
  VID5: 'Une raison est dite composée de raisons, quand les grandeurs de ces raisons, multipliées entre elles, font une raison : le rapport de K à M est composé de ceux de K à L et de L à M.',
};

export const PROPS6 = [null,
  'Les triangles et les parallélogrammes qui ont la même hauteur sont entre eux comme leurs bases.',
  'Si l’on mène une droite parallèle à l’un des côtés d’un triangle, elle coupe proportionnellement les deux autres côtés ; et si deux côtés d’un triangle sont coupés proportionnellement, la droite qui joint les points de section est parallèle au côté restant.',
  'Si l’angle d’un triangle est partagé en deux parties égales par une droite qui coupe la base, les segments de la base ont la même raison que les côtés restants ; et réciproquement.',
  'Dans les triangles équiangles, les côtés autour des angles égaux sont proportionnels, et les côtés homologues sont opposés aux angles égaux.',
  'Si deux triangles ont leurs côtés proportionnels, ils sont équiangles, et les angles opposés aux côtés homologues sont égaux.',
  'Si deux triangles ont un angle égal à un angle, et les côtés autour de ces angles proportionnels, ils sont équiangles, et les angles opposés aux côtés homologues sont égaux.',
  'Si deux triangles ont un angle égal à un angle, les côtés autour d’autres angles proportionnels, et chacun des angles restants à la fois plus petit, ou à la fois non plus petit, qu’un droit, ils sont équiangles.',
  'Si, dans un triangle rectangle, on mène une perpendiculaire de l’angle droit sur la base, les triangles adjacents à la perpendiculaire sont semblables au triangle entier et semblables entre eux.',
  'D’une droite donnée, retrancher une partie demandée.',
  'Couper une droite donnée, non coupée, semblablement à une droite donnée coupée.',
  'Deux droites étant données, en trouver une troisième proportionnelle.',
  'Trois droites étant données, en trouver une quatrième proportionnelle.',
  'Deux droites étant données, en trouver une moyenne proportionnelle.',
  'Dans les parallélogrammes égaux et équiangles, les côtés autour des angles égaux sont réciproquement proportionnels ; et les parallélogrammes équiangles dont les côtés autour des angles égaux sont réciproquement proportionnels sont égaux.',
  'Dans les triangles égaux qui ont un angle égal à un angle, les côtés autour des angles égaux sont réciproquement proportionnels ; et réciproquement, ces triangles sont égaux.',
  'Si quatre droites sont proportionnelles, le rectangle des extrêmes est égal au rectangle des moyennes ; et si le rectangle des extrêmes est égal au rectangle des moyennes, les quatre droites sont proportionnelles.',
  'Si trois droites sont proportionnelles, le rectangle des extrêmes est égal au carré de la moyenne ; et réciproquement.',
  'Sur une droite donnée, décrire une figure rectiligne semblable, et semblablement placée, à une figure rectiligne donnée.',
  'Les triangles semblables sont entre eux en raison doublée de leurs côtés homologues.',
  'Les polygones semblables se partagent en triangles semblables, égaux en nombre et homologues aux touts ; et ils sont entre eux en raison doublée de leurs côtés homologues.',
  'Les figures rectilignes semblables à une même figure rectiligne sont semblables entre elles.',
  'Si quatre droites sont proportionnelles, les figures rectilignes semblables et semblablement décrites sur ces droites sont proportionnelles ; et réciproquement.',
  'Les parallélogrammes équiangles ont entre eux une raison composée des raisons de leurs côtés.',
  'Dans tout parallélogramme, les parallélogrammes placés autour de la diagonale sont semblables au parallélogramme entier et semblables entre eux.',
  'Construire une figure rectiligne semblable à une figure donnée, et égale à une autre figure donnée.',
  'Si d’un parallélogramme on retranche un parallélogramme semblable et semblablement placé, ayant un angle commun avec lui, il est placé autour de la même diagonale que le parallélogramme entier.',
  'De tous les parallélogrammes appliqués à une même droite et défaillants de parallélogrammes semblables à celui qui est décrit sur sa moitié, le plus grand est celui qui est appliqué sur la moitié.',
  'À une droite donnée, appliquer un parallélogramme égal à une figure rectiligne donnée, et défaillant d’un parallélogramme semblable à un parallélogramme donné.',
  'À une droite donnée, appliquer un parallélogramme égal à une figure rectiligne donnée, et excédant d’un parallélogramme semblable à un parallélogramme donné.',
  'Couper une droite finie donnée en extrême et moyenne raison.',
  'Dans les triangles rectangles, la figure décrite sur le côté opposé à l’angle droit est égale aux figures semblables, et semblablement décrites, sur les côtés qui comprennent l’angle droit.',
  'Si deux triangles, qui ont deux côtés proportionnels à deux côtés, sont joints par un angle de manière que leurs côtés homologues soient parallèles, les côtés restants sont en ligne droite.',
  'Dans les cercles égaux, les angles, au centre comme à la circonférence, sont entre eux comme les arcs qui les sous-tendent.',
];

/** Les livres : énoncés et définitions propres. */
export const BOOKS = {
  1: { props: PROPS, defs: DEFINITIONS, title: 'Les triangles, les parallèles et les parallélogrammes' },
  2: { props: PROPS2, defs: DEFINITIONS2, title: 'Les rectangles et les carrés : l’algèbre des figures' },
  3: { props: PROPS3, defs: DEFINITIONS3, title: 'Le cercle : cordes, tangentes et angles inscrits' },
  4: { props: PROPS4, defs: DEFINITIONS4, title: 'Les polygones inscrits et circonscrits' },
  5: { props: PROPS5, defs: DEFINITIONS5, title: 'Les rapports et les proportions des grandeurs' },
  6: { props: PROPS6, defs: DEFINITIONS6, title: 'Les figures semblables' },
};

/** Énoncé d'une proposition. */
export const propText = (book, n) => BOOKS[book].props[n];

/** Rang d'une proposition dans l'ordre du livre (I.1 < I.48 < II.1…). */
export const ordOf = (book, n) => book * 100 + n;

/** Toutes les raisons citables : id → { label, text, family, ord }. */
export const REASONS = {};
for (const [k, t] of Object.entries(DEFINITIONS)) REASONS[k] = { label: 'Déf. ' + k.slice(1), text: t, family: 'def', book: 1, ord: 100 };
for (const [b, B] of Object.entries(BOOKS)) {
  if (b === '1') continue;
  const R = ROMAN[b];
  for (const [k, t] of Object.entries(B.defs)) REASONS[k] = { label: 'Déf. ' + R + '.' + k.slice(R.length + 1), text: t, family: 'def', book: +b, ord: +b * 100 };
}
for (const [k, t] of Object.entries(POSTULATES)) REASONS[k] = { label: 'Post. ' + k.slice(1), text: t, family: 'post' };
for (const [k, t] of Object.entries(NOTIONS)) {
  const label = { TOUT: 'N.C. (le tout)', DBL: 'N.C. (doubles)', MOIT: 'N.C. (moitiés)', INEGA: 'N.C. (inégaux +)', INEGR: 'N.C. (inégaux −)', PLUS: 'N.C. (à plus forte raison)' }[k] || 'N.C. ' + k.slice(2);
  REASONS[k] = { label, text: t, family: 'nc' };
}
// Au-delà d'Euclide : citée seulement dans les prolongements.
REASONS.REC = { label: 'Récurrence', text: 'Si une propriété est vraie pour un, et que, vraie pour un nombre, elle l’est pour le suivant, elle est vraie pour tout nombre. (Ce principe n’est pas dans Euclide : on l’énonce au XVIIᵉ siècle.)', family: 'ext', ord: 1e9 };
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
