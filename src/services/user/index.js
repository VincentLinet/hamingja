import * as Models from "@/models/user";
import * as Inventory from "@/models/user/inventory";

const KIT = ["Flax Shirt", "Flax Trousers"];

export const create = async (id) => {
  const created = await Models.create(id);
  if (created) await Inventory.outfit(id, KIT);
  return created;
};

export const list = async () => {
  return Models.list();
};

export const one = async (id) => {
  return Models.one(id);
};

export const rank = async (id) => {
  return Models.rank(id);
};

export const bulk = async (users) => {
  return Models.bulk(users);
};
