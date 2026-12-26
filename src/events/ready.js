import { Events } from "discord.js";
import * as Invites from "@/services/invites";
import * as Birthday from "@/services/user/birthday";
import * as Census from "@/services/user/census";
import * as Adventure from "@/services/adventure";
import * as Major from "@/services/adventure/major";
import * as Command from "@/services/adventure/command";
import * as Thing from "@/services/thing";
import * as Work from "@/services/work";
import * as Time from "@/libs/time";

const name = Events.ClientReady;
const kind = "once";
const execute = async (client) => {
  console.log(`${Time.stamp()} Ready! Logged in as ${client.user.tag}`);

  Invites.collect(client);
  Birthday.schedule(client);
  Census.gather(client);
  Adventure.resume(client);
  Thing.resume(client);
  Major.watch(client);
  Command.watch(client);
  Work.resume(client);
  Work.watch(client);
};

const event = { name, kind, execute };

export default event;
