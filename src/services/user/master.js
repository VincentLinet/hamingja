import * as Inventory from "@/models/user/inventory";

const { MASTERS } = process.env;

const masters = MASTERS?.split(",") ?? [];

const QUILL = "Hamingja's Feather Quill";

const promoted = (old, member) => masters.some((id) => !old.roles.cache.has(id) && member.roles.cache.has(id));

export const honour = async (old, member) => {
  if (!promoted(old, member)) return false;
  return Inventory.bestow(member.id, QUILL);
};
