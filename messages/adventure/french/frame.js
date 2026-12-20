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
      accessory: "Accessoires"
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
