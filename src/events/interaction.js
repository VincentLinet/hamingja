import { Events } from "discord.js";
import * as Errors from "@/core/errors";
import * as Report from "@/services/report";
import * as Birthday from "@/services/user/birthday";
import * as Leaderboard from "@/services/user/leaderboard";
import * as Census from "@/services/user/census";
import * as Adventure from "@/services/adventure";
import * as Spoils from "@/services/adventure/spoils";
import * as Thing from "@/services/thing";
import * as Stores from "@/services/stores";

const name = Events.InteractionCreate;
const kind = "on";

const available = (interaction) => {
  const command = interaction.isChatInputCommand();
  const autocomplete = interaction.isAutocomplete();
  const user = interaction.isUserContextMenuCommand();
  const message = interaction.isMessageContextMenuCommand();
  return [command, autocomplete, user, message].some(Boolean);
};

const execute = async (interaction) => {
  const { customId: id } = interaction;
  if (interaction.isModalSubmit() && id.startsWith("report")) return Report.submit(interaction);
  if (interaction.isModalSubmit() && id === "birthday") return Birthday.submit(interaction);
  if (interaction.isButton() && id.startsWith("leaderboard:")) return Leaderboard.navigate(interaction);
  if (interaction.isButton() && id.startsWith("classes:")) return Census.browse(interaction);
  if (interaction.isButton() && id.startsWith("adventure:join:")) return Adventure.join(interaction);
  if (interaction.isButton() && id.startsWith("adventure:leave:")) return Adventure.leave(interaction);
  if (interaction.isButton() && id.startsWith("adventure:translate:")) return Adventure.translate(interaction);
  if (interaction.isButton() && id.startsWith("adventure:search:")) return Adventure.search(interaction);
  if (interaction.isButton() && id.startsWith("adventure:wear:")) return Spoils.wear(interaction);
  if (interaction.isButton() && id.startsWith("adventure:wrap:")) return Spoils.wrap(interaction);
  if (interaction.isButton() && id.startsWith("stores:")) return Stores.browse(interaction);
  if (interaction.isStringSelectMenu() && id.startsWith("thing:vote:")) return Thing.vote(interaction);
  if (!available(interaction)) return;

  const { client, commandName: name } = interaction;

  const command = client.commands.get(name);

  if (!command) return Errors.error(`No command matching ${name} was found.`);

  try {
    await command.execute(interaction);
  } catch (error) {
    Errors.error(`Error executing ${name}`);
    Errors.error(error);
  }
};

const event = { name, kind, execute };

export default event;
