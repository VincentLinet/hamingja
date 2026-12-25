export default {
  language: { label: "Français", emoji: "🇫🇷" },
  join: "Rejoindre la compagnie",
  summoned: "Le cor résonne sur Eldvangr. Une nouvelle saga commence.",
  reposted: "Les sagas en cours sont contées à nouveau au bas du salon des sagas.",
  notice: {
    minor: "⚔️ **%title** : une nouvelle quête appelle le Clan. %link",
    major: "📜 **%title** : une grande saga commence, et tout le Clan est appelé. %link"
  },
  unposted: "Aucune saga majeure n'est en cours.",
  site: "%building de %member",
  missing:
    "Aucune saga n'attend d'être contée. Chaque événement est déjà en cours, ou aucun n'est gravé dans les runes.",
  closed: "La compagnie est déjà partie. Cette saga continue sans toi.",
  already: "Tu fais déjà partie de la compagnie.",
  leave: "Quitter la compagnie",
  left: "Tu quittes la compagnie. Les heures que tu as données comptent toujours.",
  away: "Tu ne fais pas partie de cette compagnie.",
  pulled: "Tu quittes **%saga** pour répondre à cet appel. Les heures que tu y as données comptent toujours.",
  bonus: "Ta classe est favorisée ici : ta force compte double.",
  buffed: "Une bénédiction est sur toi : ta force augmente de %power %.",
  dimmed:
    "Le Feu de joie brûle à %fire %, et ta propre force brûle avec lui. Seul ton équipement garde tout son poids.",
  fed: "Ce que tu as mangé et bu (%items) donne sa force à cette quête. Ce sera consommé quand tu la quitteras.",
  search: "Fouiller le butin",
  spoils: {
    found: "Tu fouilles le butin et trouves **%item**. C'est dans ton sac.",
    nothing: [
      "Tu retournes chaque peau et chaque lance brisée, et ne trouves rien qui vaille d'être gardé.",
      "Des cendres, de la boue et une lanière déchirée. Ce qui valait la peine, quelqu'un l'a pris avant toi.",
      "Tu fouilles jusqu'à ne plus sentir tes doigts. Rien. Hamingja ébouriffe ses plumes, par compassion.",
      "Hamingja imite ta fouille dans le butin de guerre, puis pépie joyeusement avant de s'envoler."
    ],
    searched: [
      "Tu as déjà fouillé ce butin. Hamingja se tient sur le tas et ne te laissera pas creuser deux fois.",
      "Encore toi ? Hamingja claque du bec : une fouille chacun, c'est la coutume.",
      "Tu as déjà pris ta part de celui-ci. Laisses-en pour les autres.",
      "Hamingja penche la tête vers toi. Iel s'en souvient : tu as déjà fouillé ici.",
      "Le tas n'a plus rien pour toi. Tu as eu ton tour."
    ],
    outsider: "Tu ne faisais pas partie de cette compagnie : ce butin n'est pas à toi de fouiller.",
    unsettled: "Il n'y a rien à fouiller ici.",
    equip: "S'équiper",
    lost: "Cette pièce n'est plus dans ton sac."
  },
  gift: {
    closed: "Les présents ne s'emballent que du festin jusqu'au 31 décembre à 20 h.",
    early: "Pas encore ! Les présents s'ouvrent à partir du Jour de Yule. Hamingja couve le tien, au cas où.",
    unknown: "Il n'y a pas de tel présent dans ton sac.",
    someone: "quelqu'un",
    choice: "🎁 Un présent de %giver",
    packed: [
      "%giver glisse un paquet sous l'arbre pour %receiver. Ce qu'il y a dedans ? Hamingja le sait, et ne dira rien.",
      "Un présent pour %receiver, emballé par %giver et noué de laine rouge. Il attend sous l'arbre jusqu'au Jour de Yule.",
      "%giver cache quelque chose dans le sac de %receiver, emballé dans de l'écorce de bouleau. Hamingja fait un clin d'œil à tout le monde.",
      "Sous l'arbre, un nouveau paquet au nom de %receiver. %giver sifflote d'un air innocent."
    ],
    self: "Hamingja te regarde longuement. Un présent, ça s'offre à quelqu'un d'autre.",
    nobody: "Seul un membre du Clan peut recevoir un présent.",
    missing: "Cette pièce n'est pas dans ton sac, ou tu la portes.",
    given: [
      "%giver tend un présent à %receiver. L'emballage tombe : **%item** ! Hamingja en chante une petite chanson.",
      "%giver pose un paquet entre les mains de %receiver. Dedans, **%item**. Tout le feu applaudit.",
      "Un présent de %giver pour %receiver, déchiré aussitôt : **%item**. Hamingja hoche la tête, aux anges.",
      "%receiver déballe le présent de %giver près du Feu de joie et brandit **%item** pour que tous le voient."
    ]
  },
  drop: {
    choice: "%item ×%quantity",
    missing: "Cette pièce n'est pas dans ton sac, ou tu la portes, ou elle est emballée en présent.",
    kept: "**%item** est trop rare pour dormir dans les réserves : tu la gardes.",
    dropped: "Tu déposes **%item** ×%quantity dans les réserves du Clan. Tout le Clan peut s'en servir désormais."
  },
  fields: {
    level: "Difficulté",
    departure: "Départ",
    end: "Fin",
    progress: "Avancement",
    fire: "Le Brasier",
    classes: "Classes",
    company: "Compagnie",
    strength: "Force",
    loot: "Pour le Clan",
    found: "Trouvé",
    broken: "Équipement perdu",
    buff: "Bénédiction",
    adventure: "Aventure"
  },
  levels: { 6: "Héroïque", 7: "Légendaire" },
  required: "requise",
  favoured: "favorisée",
  count: "%count compagnons",
  strength: "%total / %required",
  adventure: "+%amount d'aventure pour chaque compagnon",
  share: "Jusqu'à +%amount d'aventure, selon le temps donné par chaque compagnon",
  stayed: "+%amount d'aventure pour chaque compagnon encore là à la fin",
  buff: "+%power % de force pour chaque compagnon, pendant %hours h",
  endless: "Quand il sera debout",
  nobody: "Personne n'a répondu.",
  item: "%item ×%quantity",
  found: "%member a trouvé **%item**",
  broken: {
    battle: {
      weapon: "%member perd **%item** contre un bouclier ennemi, et rien n'en reste.",
      shield: "%member perd **%item** sous un coup de hache.",
      head: "%member perd **%item** sous un coup qui sonne comme une cloche.",
      body: "%member perd **%item** sous les lames ennemies.",
      hands: "%member perd **%item** dans la presse du mur de boucliers.",
      legs: "%member perd **%item** sous un coup de lance.",
      feet: "%member perd **%item** dans la boue et le sang du champ de bataille.",
      accessory: "%member perd **%item** dans la mêlée."
    },
    hunt: {
      weapon: "%member perd **%item** dans la charge de la bête.",
      shield: "%member perd **%item** sous les défenses d'un sanglier.",
      head: "%member perd **%item** contre une branche basse, en pleine poursuite.",
      body: "%member perd **%item** sous les griffes de la proie.",
      hands: "%member perd **%item** dans les ronces et les bois du cerf.",
      legs: "%member perd **%item** dans les ronces de la traque.",
      feet: "%member perd **%item** dans une tourbière, en pleine traque.",
      accessory: "%member perd **%item** quelque part dans les fourrés."
    },
    voyage: {
      weapon: "%member perd **%item** par-dessus bord, dans une forte houle.",
      shield: "%member perd **%item** : une vague l'arrache du plat-bord.",
      head: "%member perd **%item** : une rafale l'emporte dans les vagues.",
      body: "%member perd **%item** au sel et à la pluie.",
      hands: "%member perd **%item** à force de ramer.",
      legs: "%member perd **%item** sur les rudes bancs de nage.",
      feet: "%member perd **%item** en pataugeant jusqu'au rivage.",
      accessory: "%member perd **%item** au fond de l'eau."
    }
  },
  flames: [
    { level: 0, line: "Le feu s'est éteint. La longue nuit l'a emporté." },
    { level: 0.001, line: "Seules des braises rougeoient. Nourrissez le feu !" },
    { level: 20, line: "Le feu faiblit. Il lui faut du Bois." },
    { level: 50, line: "Le feu brûle bien. Continuez de le nourrir." },
    { level: 80, line: "Le Brasier rugit contre les ténèbres." }
  ],
  gauge: [
    { ratio: 0, line: "Seule une poignée de mains pour la tâche." },
    { ratio: 0.25, line: "La compagnie grandit, mais la tâche est plus grande encore." },
    { ratio: 0.6, line: "Beaucoup de mains se sont rassemblées. Presque assez." },
    { ratio: 1, line: "La compagnie se sent prête." }
  ],
  inventory: {
    title: "L'équipement de %member",
    worn: "Porté",
    pack: "Sac",
    empty: "Ton sac est vide. Les aventures le rempliront.",
    bare: "rien",
    piece: "%item (+%power)",
    line: "**%item** ×%quantity · %power de puissance",
    footer: "Ton équipement porté ajoute %power de puissance",
    equipped: "Tu t'équipes de **%item** (%slot).",
    removed: "Tu mets de côté : %items.",
    unequipped: "Tu retires **%item** et le ranges dans ton sac.",
    already: "Tu portes déjà **%item**.",
    unwearable: "**%item** ne peut pas être porté.",
    missing: "Cet objet n'est pas dans ton sac.",
    borrowed: "Tu prends **%item** dans les réserves du Clan et t'en équipes (%slot).",
    returned: "Rendu aux réserves du Clan : %items.",
    restored: "Tu retires **%item** et le rends aux réserves du Clan.",
    gone: "Les réserves du Clan n'ont plus cette pièce.",
    stores: "Réserves du Clan",
    present: "🎁 Un présent de %giver, à ouvrir avec /open à partir du Jour de Yule",
    eaten: "Tu manges **%item** : +%power de puissance à la prochaine quête que tu rejoins.",
    drunk: "Tu bois **%item** : +%power de puissance à la prochaine quête que tu rejoins.",
    full: {
      meal: "Tu as déjà mangé **%item**. Il compte à la prochaine quête que tu rejoins.",
      drink: "Tu as déjà **%item** en main. Il compte à la prochaine quête que tu rejoins."
    },
    course: "**%item** se mange ou se boit, il ne se porte pas : utilise /eat ou /drink.",
    unserved: "Ce n'est pas sur la table.",
    wrapped: "**%item** est encore emballé : ouvre-le avec /open à partir du Jour de Yule.",
    slots: {
      twohand: "Deux mains",
      mainhand: "Main principale",
      offhand: "Main secondaire",
      head: "Tête",
      shoulders: "Épaules",
      chest: "Torse",
      hands: "Mains",
      legs: "Jambes",
      feet: "Pieds",
      accessory: "Accessoires",
      meal: "Repas",
      drink: "Boisson"
    }
  },
  stock: {
    title: "Les réserves d'Eldvangr",
    empty: "Les réserves d'Eldvangr sont vides. À vous de les remplir.",
    line: "**%item** · %quantity",
    none: "Rien de tel dans les réserves.",
    sections: { all: "Tout", gear: "Équipement", resources: "Ressources" }
  }
};
