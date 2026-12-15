export default {
  language: { label: "Français", emoji: "🇫🇷" },
  join: "Rejoindre la compagnie",
  summoned: "Le cor résonne sur Eldvangr. Une nouvelle saga commence.",
  missing:
    "Aucune saga n'attend d'être contée. Chaque événement est déjà en cours, ou aucun n'est gravé dans les runes.",
  closed: "La compagnie est déjà partie. Cette saga continue sans toi.",
  already: "Tu fais déjà partie de la compagnie.",
  leave: "Quitter la compagnie",
  left: "Tu quittes la compagnie. Les heures que tu as données comptent toujours.",
  away: "Tu ne fais pas partie de cette compagnie.",
  pulled: "Tu quittes **%saga** pour répondre à cet appel. Les heures que tu y as données comptent toujours.",
  bonus: "Ta classe est favorisée ici : ta force compte double.",
  fields: {
    level: "Difficulté",
    departure: "Départ",
    end: "Fin",
    progress: "Avancement",
    classes: "Classes",
    company: "Compagnie",
    strength: "Force",
    loot: "Pour le Clan",
    adventure: "Aventure"
  },
  levels: { 6: "Héroïque", 7: "Légendaire" },
  required: "requise",
  favoured: "favorisée",
  count: "%count compagnons",
  strength: "%total / %required",
  adventure: "+%amount d'aventure pour chaque compagnon",
  share: "Jusqu'à +%amount d'aventure, selon le temps donné par chaque compagnon",
  endless: "Quand il sera debout",
  nobody: "Personne n'a répondu.",
  item: "%item ×%quantity",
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
    slots: {
      twohand: "Deux mains",
      mainhand: "Main principale",
      offhand: "Main secondaire",
      head: "Tête",
      shoulders: "Épaules",
      chest: "Torse",
      hands: "Mains",
      legs: "Jambes",
      accessory: "Accessoires"
    }
  },
  stock: {
    title: "Les réserves d'Eldvangr",
    empty: "Les réserves d'Eldvangr sont vides. À vous de les remplir.",
    line: "**%item** · %quantity"
  }
};
