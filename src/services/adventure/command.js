import * as Commands from "@/models/adventure/command";
import * as Errors from "@/core/errors";
import * as Adventure from "@/services/adventure";

const POLL = 15e3;

const RUN = { launch: Adventure.launch, cancel: Adventure.cancel };

const tick = Errors.guard(async (client) => {
  const commands = await Commands.pending();
  for (const { id, kind, target } of commands) {
    await Commands.remove(id);
    await Errors.guard(RUN[kind])(client, target);
  }
});

export const watch = async (client) => {
  await tick(client);
  setTimeout(watch, POLL, client);
};
