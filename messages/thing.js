export default {
  english: {
    building: {
      title: "⚖️ The Thing gathers",
      description:
        "The stones of the Thing Field are warm with voices. What shall the Clan raise next? Every member has one voice, and the choice with the most voices when the horn sounds is the Clan's. Each work begins once the Clan's stores hold what it needs.",
      line: "**%title** · %votes",
      label: "%title",
      verdict: "The Clan will raise **%choice**.",
      notice: "⚖️ **The Thing gathers**: what shall the Clan raise next? Every voice counts. %link"
    },
    land: {
      title: "⚖️ The Thing chooses the ground",
      description:
        "The Clan will raise **%building**. Where shall it stand? Only the lands that can bear it are offered: free homesteads, or Clan lands with room left. The one chosen will belong to the whole Clan.",
      line: "**%title** (%id · %free/%size pt free) · %votes",
      label: "%title (%id · %free/%size pt free)",
      verdict: "**%building** will stand on **%choice**. Its raising is now awaited.",
      notice: "⚖️ **The Thing chooses the ground**: where shall **%building** stand? %link"
    },
    wall: {
      title: "⚖️ The Thing extends the wall",
      description:
        "The wall will grow by one land. Which one shall it take in? Only the lands touching the walled ground are offered, and they stay free to hold or to build on.",
      line: "**%title** (%id) · %votes",
      label: "%title (%id)",
      verdict: "The wall will take in **%choice**. Its raising is now awaited.",
      notice: "⚖️ **The Thing extends the wall**: which land shall it take in? %link"
    },
    fields: { voices: "Voices", closes: "The horn sounds", verdict: "The Thing has spoken" },
    need: "%title %stock/%quantity",
    total: "%title %quantity",
    placeholder: "Give your voice",
    nothing: "Raise nothing for now",
    rest: "The Clan raises nothing for now: each hand goes to its own hearth. The Thing gathers again at the next evening.",
    voted: "Your voice is heard for **%choice**.",
    closed: "The Thing has already spoken.",
    lost: "Every land offered was taken during the Thing. The Clan will gather again.",
    silent: "No one spoke: the eldest chose."
  },
  french: {
    building: {
      title: "⚖️ Le Thing se réunit",
      description:
        "Les pierres du Thing sont chaudes de voix. Que doit élever le Clan maintenant ? Chaque membre a une voix, et le choix qui en compte le plus quand sonne le cor devient celui du Clan. Chaque ouvrage commence dès que les réserves du Clan contiennent ce qu'il demande.",
      line: "**%title** · %votes",
      label: "%title",
      verdict: "Le Clan élèvera **%choice**.",
      notice: "⚖️ **Le Thing se réunit** : que doit élever le Clan maintenant ? Chaque voix compte. %link"
    },
    land: {
      title: "⚖️ Le Thing choisit la terre",
      description:
        "Le Clan va élever **%building**. Où doit-il se dresser ? Seules les terres qui peuvent le porter sont proposées : foyers libres, ou terres du Clan où il reste de la place. Celle choisie appartiendra au Clan tout entier.",
      line: "**%title** (%id · %free/%size pt libres) · %votes",
      label: "%title (%id · %free/%size pt libres)",
      verdict: "**%building** se dressera sur **%choice**. Son édification est désormais attendue.",
      notice: "⚖️ **Le Thing choisit la terre** : où doit se dresser **%building** ? %link"
    },
    wall: {
      title: "⚖️ Le Thing étend la palissade",
      description:
        "La palissade va s'étendre d'une terre. Laquelle doit-elle enclore ? Seules les terres qui touchent l'enceinte sont proposées, et elles restent libres d'être tenues ou bâties.",
      line: "**%title** (%id) · %votes",
      label: "%title (%id)",
      verdict: "La palissade enclora **%choice**. Son édification est désormais attendue.",
      notice: "⚖️ **Le Thing étend la palissade** : quelle terre doit-elle enclore ? %link"
    },
    fields: { voices: "Voix", closes: "Le cor sonne", verdict: "Le Thing a parlé" },
    need: "%title %stock/%quantity",
    total: "%title %quantity",
    placeholder: "Donner sa voix",
    nothing: "Ne rien élever pour l'instant",
    rest: "Le Clan n'élève rien pour l'instant : chaque main retourne à son foyer. Le Thing se réunira de nouveau au prochain soir.",
    voted: "Ta voix est entendue pour **%choice**.",
    closed: "Le Thing a déjà parlé.",
    lost: "Toutes les terres proposées ont été prises pendant le Thing. Le Clan se réunira de nouveau.",
    silent: "Personne n'a parlé : le plus ancien a choisi."
  }
};
