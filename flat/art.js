// Width and height refer to the Commons reproductions. The cloud study's
// museum frame and colour strip are outside the opening in the mount.
export const prints = [
  ['lake', 'Lake Keitele', 'Akseli Gallen-Kallela', '1905', 748],
  ['portrait', 'Self-Portrait with Black Background', 'Helene Schjerfbeck', '1915', 1231],
  ['angel', 'The Wounded Angel', 'Hugo Simberg', '1903', 767],
  ['autumn', 'Autumn Landscape of Lake Pielisjärvi', 'Eero Järnefelt', '1899', 289],
  ['garden', 'The Garden of Death', 'Hugo Simberg', '1896', 866],
  ['snow', 'Snow-Covered Pine Saplings', 'Pekka Halonen', '1899', 1451],
  ['paris', 'The Luxembourg Gardens, Paris', 'Albert Edelfelt', '1887', 724],
  ['cloud', 'Light behind the Clouds', 'Akseli Gallen-Kallela', '1899', 1022, [0.235, 0.225, 0.534, 0.49]],
  ['apples', 'Green Apples', 'Game study after Helene Schjerfbeck', '', 740],
].map(([id, title, artist, date, h, crop = [0, 0, 1, 1]], i) => ({
  id,
  title,
  artist,
  date,
  crop,
  ratio: (h * crop[3]) / (960 * crop[2]),
  layer: 20 + i,
  src: new URL('./art/' + id + (id === 'apples' ? '.svg' : '.jpg'), import.meta.url).href,
}));
