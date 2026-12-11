export const error = (text) => console.error(`[ERROR] ${text}`);
export const warning = (text) => console.log(`[WARNING] ${text}`);

export const guard =
  (task) =>
  async (...args) => {
    try {
      return await task(...args);
    } catch (failure) {
      error(failure?.stack ?? failure);
    }
  };

export const command = (file) => warning(`The command ${file} is missing a required "data" or "execute" property.`);
