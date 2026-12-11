const RAD = Math.PI / 180;
const J2000 = 946_728e6;
const DAY = 864e5;
const HORIZON = -0.833;

const position = (date) => {
  const d = (date.getTime() - J2000) / DAY;
  const g = (357.529 + 0.98560028 * d) * RAD;
  const q = 280.459 + 0.98564736 * d;
  const longitude = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const tilt = (23.439 - 36e-8 * d) * RAD;
  const ascension = Math.atan2(Math.cos(tilt) * Math.sin(longitude), Math.cos(longitude)) / RAD;
  const declination = Math.asin(Math.sin(tilt) * Math.sin(longitude)) / RAD;
  const sidereal = 280.46061837 + 360.98564736629 * d;
  return { ascension, declination, sidereal };
};

export const elevation = (date, latitude, longitude) => {
  const { ascension, declination, sidereal } = position(date);
  const angle = (sidereal + longitude - ascension) * RAD;
  const [lat, dec] = [latitude * RAD, declination * RAD];
  return Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(angle)) / RAD;
};

export const down = (date, latitude, longitude) => elevation(date, latitude, longitude) < HORIZON;

export const solstice = (year) =>
  Array.from({ length: 120 }, (_, hour) => new Date(Date.UTC(year, 11, 19, hour))).reduce((low, date) =>
    position(date).declination < position(low).declination ? date : low
  );

export const day = (date, timezone) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    date
  );
