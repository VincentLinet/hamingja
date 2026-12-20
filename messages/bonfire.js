export default {
  english: {
    title: "The Bonfire",
    states: [
      { level: 0, line: "Out" },
      { level: 0.001, line: "Embers" },
      { level: 20, line: "Low" },
      { level: 50, line: "Burning" },
      { level: 80, line: "Roaring" }
    ],
    stores: "Wood in the stores: %wood",
    fed: "%member feeds the Bonfire with %wood Wood. The fire is at **%level %**.",
    full: "The fire already roars at its height: it needs no Wood.",
    empty: "The stores hold no Wood to feed the fire.",
    taken: "Someone took the Wood from the stores meanwhile: try again."
  },
  french: {
    title: "Le Brasier",
    states: [
      { level: 0, line: "Éteint" },
      { level: 0.001, line: "Braises" },
      { level: 20, line: "Faible" },
      { level: 50, line: "Vif" },
      { level: 80, line: "Rugissant" }
    ],
    stores: "Bois dans les réserves : %wood",
    fed: "%member nourrit le Brasier de %wood Bois. Le feu est à **%level %**.",
    full: "Le feu rugit déjà au plus haut : il n'a pas besoin de Bois.",
    empty: "Les réserves n'ont plus de Bois pour nourrir le feu.",
    taken: "Quelqu'un a pris le Bois des réserves entre-temps : réessaie."
  }
};
