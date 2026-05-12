import type { Chain } from '@/lib/db/types';

export interface SeedStore {
  chain: Chain;
  name: string;
  address: string;
  lat: number;
  lng: number;
  hours?: string;
}

/**
 * Manual seed of supermarkets in Bucharest. Coordinates are approximate
 * (rounded to 4 decimals, within a few hundred meters) and were sourced
 * from public listings on Google Maps / chain locators. Refresh quarterly.
 *
 * Goal: 10-15 stores per chain, mixed across sectors.
 */
export const SEED_STORES: SeedStore[] = [
  // ===== Lidl =====
  { chain: 'lidl', name: 'Lidl Unirii', address: 'Bd. Unirii 27, Sector 3', lat: 44.4262, lng: 26.1126, hours: '07:00–22:00' },
  { chain: 'lidl', name: 'Lidl Berceni', address: 'Șos. Berceni 104, Sector 4', lat: 44.3960, lng: 26.1199, hours: '07:00–22:00' },
  { chain: 'lidl', name: 'Lidl Militari', address: 'Bd. Iuliu Maniu 224, Sector 6', lat: 44.4366, lng: 26.0212, hours: '07:00–22:00' },
  { chain: 'lidl', name: 'Lidl Pantelimon', address: 'Șos. Pantelimon 290, Sector 2', lat: 44.4471, lng: 26.1620, hours: '07:00–22:00' },
  { chain: 'lidl', name: 'Lidl Drumul Taberei', address: 'Drumul Taberei 122, Sector 6', lat: 44.4194, lng: 26.0440, hours: '07:00–22:00' },
  { chain: 'lidl', name: 'Lidl Aviației', address: 'Bd. Aviatorilor 1, Sector 1', lat: 44.4711, lng: 26.0867, hours: '07:00–22:00' },
  { chain: 'lidl', name: 'Lidl Crângași', address: 'Calea Crângași 80, Sector 6', lat: 44.4549, lng: 26.0517, hours: '07:00–22:00' },
  { chain: 'lidl', name: 'Lidl Titan', address: 'Bd. 1 Decembrie 1918 25, Sector 3', lat: 44.4282, lng: 26.1729, hours: '07:00–22:00' },
  { chain: 'lidl', name: 'Lidl Colentina', address: 'Șos. Colentina 426, Sector 2', lat: 44.4663, lng: 26.1719, hours: '07:00–22:00' },
  { chain: 'lidl', name: 'Lidl Rahova', address: 'Calea Rahovei 313, Sector 5', lat: 44.4111, lng: 26.0670, hours: '07:00–22:00' },
  { chain: 'lidl', name: 'Lidl Ștefan cel Mare', address: 'Șos. Ștefan cel Mare 240, Sector 2', lat: 44.4499, lng: 26.1185, hours: '07:00–22:00' },
  { chain: 'lidl', name: 'Lidl Băneasa', address: 'Șos. București-Ploiești 42D, Sector 1', lat: 44.5060, lng: 26.0830, hours: '07:00–22:00' },

  // ===== Kaufland =====
  { chain: 'kaufland', name: 'Kaufland Barbu Văcărescu', address: 'Str. Barbu Văcărescu 154, Sector 2', lat: 44.4710, lng: 26.1064, hours: '07:00–22:00' },
  { chain: 'kaufland', name: 'Kaufland Vitan', address: 'Calea Vitan 236, Sector 3', lat: 44.4109, lng: 26.1409, hours: '07:00–22:00' },
  { chain: 'kaufland', name: 'Kaufland Crângași', address: 'Calea Crângași 80, Sector 6', lat: 44.4565, lng: 26.0512, hours: '07:00–22:00' },
  { chain: 'kaufland', name: 'Kaufland Berceni', address: 'Șos. Berceni 110, Sector 4', lat: 44.3947, lng: 26.1187, hours: '07:00–22:00' },
  { chain: 'kaufland', name: 'Kaufland Pantelimon', address: 'Bd. Theodor Pallady 51, Sector 3', lat: 44.4252, lng: 26.1782, hours: '07:00–22:00' },
  { chain: 'kaufland', name: 'Kaufland Militari', address: 'Bd. Iuliu Maniu 546, Sector 6', lat: 44.4319, lng: 26.0066, hours: '07:00–22:00' },
  { chain: 'kaufland', name: 'Kaufland Colentina', address: 'Șos. Colentina 1, Sector 2', lat: 44.4506, lng: 26.1369, hours: '07:00–22:00' },
  { chain: 'kaufland', name: 'Kaufland Iancului', address: 'Șos. Iancului 33, Sector 2', lat: 44.4429, lng: 26.1382, hours: '07:00–22:00' },
  { chain: 'kaufland', name: 'Kaufland Drumul Taberei', address: 'Drumul Taberei 92, Sector 6', lat: 44.4202, lng: 26.0461, hours: '07:00–22:00' },
  { chain: 'kaufland', name: 'Kaufland Rahova', address: 'Șos. Alexandriei 152, Sector 5', lat: 44.4067, lng: 26.0625, hours: '07:00–22:00' },
  { chain: 'kaufland', name: 'Kaufland Doamna Ghica', address: 'Str. Doamna Ghica 1, Sector 2', lat: 44.4609, lng: 26.1432, hours: '07:00–22:00' },

  // ===== Carrefour =====
  { chain: 'carrefour', name: 'Carrefour Băneasa', address: 'Șos. București-Ploiești 42D, Sector 1', lat: 44.5089, lng: 26.0823, hours: '08:00–23:00' },
  { chain: 'carrefour', name: 'Carrefour Orhideea', address: 'Splaiul Independenței 210, Sector 6', lat: 44.4361, lng: 26.0613, hours: '08:00–22:00' },
  { chain: 'carrefour', name: 'Carrefour Park Lake', address: 'Bd. Liviu Rebreanu 4, Sector 3', lat: 44.4146, lng: 26.1718, hours: '09:00–22:00' },
  { chain: 'carrefour', name: 'Carrefour AFI Cotroceni', address: 'Bd. Vasile Milea 4, Sector 6', lat: 44.4302, lng: 26.0531, hours: '09:00–22:00' },
  { chain: 'carrefour', name: 'Carrefour Mega Mall', address: 'Bd. Pierre de Coubertin 3-5, Sector 2', lat: 44.4429, lng: 26.1487, hours: '09:00–22:00' },
  { chain: 'carrefour', name: 'Carrefour Vulcan', address: 'Calea Rahovei 266-268, Sector 5', lat: 44.4143, lng: 26.0855, hours: '08:00–22:00' },
  { chain: 'carrefour', name: 'Carrefour Sun Plaza', address: 'Calea Văcărești 391, Sector 4', lat: 44.4017, lng: 26.1238, hours: '09:00–22:00' },
  { chain: 'carrefour', name: 'Carrefour Plaza România', address: 'Bd. Timișoara 26, Sector 6', lat: 44.4317, lng: 26.0379, hours: '09:00–22:00' },
  { chain: 'carrefour', name: 'Carrefour Unirii', address: 'Bd. Unirii 10, Sector 4', lat: 44.4267, lng: 26.1056, hours: '08:00–23:00' },
  { chain: 'carrefour', name: 'Carrefour Colentina', address: 'Șos. Colentina 6, Sector 2', lat: 44.4498, lng: 26.1377, hours: '08:00–22:00' },

  // ===== Mega Image =====
  { chain: 'mega_image', name: 'Mega Image Dorobanți', address: 'Calea Dorobanți 134, Sector 1', lat: 44.4654, lng: 26.0998, hours: '07:00–23:00' },
  { chain: 'mega_image', name: 'Mega Image Romană', address: 'Piața Romană 7, Sector 1', lat: 44.4477, lng: 26.0973, hours: '07:00–23:00' },
  { chain: 'mega_image', name: 'Mega Image Floreasca', address: 'Calea Floreasca 169, Sector 1', lat: 44.4731, lng: 26.1067, hours: '07:00–23:00' },
  { chain: 'mega_image', name: 'Mega Image Aviatorilor', address: 'Bd. Aviatorilor 33, Sector 1', lat: 44.4714, lng: 26.0884, hours: '07:00–23:00' },
  { chain: 'mega_image', name: 'Mega Image Cotroceni', address: 'Bd. Eroilor 1, Sector 6', lat: 44.4347, lng: 26.0631, hours: '07:00–23:00' },
  { chain: 'mega_image', name: 'Mega Image Universitate', address: 'Bd. Regina Elisabeta 7, Sector 3', lat: 44.4356, lng: 26.0997, hours: '07:00–23:00' },
  { chain: 'mega_image', name: 'Mega Image Tineretului', address: 'Bd. Tineretului 8, Sector 4', lat: 44.4127, lng: 26.1117, hours: '07:00–23:00' },
  { chain: 'mega_image', name: 'Mega Image Pipera', address: 'Bd. Pipera 2, Sector 1', lat: 44.4926, lng: 26.1248, hours: '07:00–23:00' },
  { chain: 'mega_image', name: 'Mega Image Băneasa', address: 'Șos. București-Ploiești 19A, Sector 1', lat: 44.4986, lng: 26.0805, hours: '07:00–23:00' },
  { chain: 'mega_image', name: 'Mega Image Titulescu', address: 'Bd. Nicolae Titulescu 145, Sector 1', lat: 44.4543, lng: 26.0773, hours: '07:00–23:00' },
  { chain: 'mega_image', name: 'Mega Image Vatra Luminoasă', address: 'Str. Vatra Luminoasă 80, Sector 2', lat: 44.4399, lng: 26.1349, hours: '07:00–23:00' },
  { chain: 'mega_image', name: 'Mega Image Decebal', address: 'Bd. Decebal 17, Sector 3', lat: 44.4292, lng: 26.1224, hours: '07:00–23:00' },

  // ===== Penny =====
  { chain: 'penny', name: 'Penny Berceni', address: 'Șos. Berceni 39, Sector 4', lat: 44.4015, lng: 26.1224, hours: '07:00–22:00' },
  { chain: 'penny', name: 'Penny Pantelimon', address: 'Șos. Pantelimon 246, Sector 2', lat: 44.4465, lng: 26.1583, hours: '07:00–22:00' },
  { chain: 'penny', name: 'Penny Militari', address: 'Bd. Iuliu Maniu 78, Sector 6', lat: 44.4385, lng: 26.0419, hours: '07:00–22:00' },
  { chain: 'penny', name: 'Penny Rahova', address: 'Calea Rahovei 309, Sector 5', lat: 44.4119, lng: 26.0686, hours: '07:00–22:00' },
  { chain: 'penny', name: 'Penny Crângași', address: 'Calea Giulești 17, Sector 6', lat: 44.4602, lng: 26.0427, hours: '07:00–22:00' },
  { chain: 'penny', name: 'Penny Drumul Taberei', address: 'Drumul Taberei 18, Sector 6', lat: 44.4258, lng: 26.0626, hours: '07:00–22:00' },
  { chain: 'penny', name: 'Penny Colentina', address: 'Șos. Colentina 110, Sector 2', lat: 44.4521, lng: 26.1474, hours: '07:00–22:00' },
  { chain: 'penny', name: 'Penny Titan', address: 'Bd. 1 Decembrie 1918 1B, Sector 3', lat: 44.4279, lng: 26.1681, hours: '07:00–22:00' },
  { chain: 'penny', name: 'Penny Vitan', address: 'Calea Vitan 199, Sector 3', lat: 44.4136, lng: 26.1399, hours: '07:00–22:00' },
  { chain: 'penny', name: 'Penny Giurgiului', address: 'Șos. Giurgiului 119, Sector 4', lat: 44.3849, lng: 26.0894, hours: '07:00–22:00' },

  // ===== Auchan =====
  { chain: 'auchan', name: 'Auchan Titan', address: 'Bd. 1 Decembrie 1918 33A, Sector 3', lat: 44.4287, lng: 26.1741, hours: '08:00–22:00' },
  { chain: 'auchan', name: 'Auchan Militari', address: 'Bd. Iuliu Maniu 546-560, Sector 6', lat: 44.4321, lng: 26.0072, hours: '08:00–22:00' },
  { chain: 'auchan', name: 'Auchan Crângași', address: 'Calea Crângași 87, Sector 6', lat: 44.4571, lng: 26.0506, hours: '08:00–22:00' },
  { chain: 'auchan', name: 'Auchan Berceni', address: 'Șos. Olteniței 202B, Sector 4', lat: 44.3849, lng: 26.1335, hours: '08:00–22:00' },
  { chain: 'auchan', name: 'Auchan Drumul Taberei', address: 'Bd. Timișoara 24, Sector 6', lat: 44.4318, lng: 26.0383, hours: '08:00–22:00' },
  { chain: 'auchan', name: 'Auchan Pallady', address: 'Bd. Theodor Pallady 51, Sector 3', lat: 44.4239, lng: 26.1791, hours: '08:00–22:00' },
  { chain: 'auchan', name: 'Auchan Vitan', address: 'Calea Vitan 55-59, Sector 3', lat: 44.4244, lng: 26.1273, hours: '08:00–22:00' },
  { chain: 'auchan', name: 'Auchan Băneasa', address: 'Șos. București-Ploiești 42D, Sector 1', lat: 44.5077, lng: 26.0817, hours: '08:00–22:00' },
  { chain: 'auchan', name: 'Auchan Bucureștii Noi', address: 'Bd. Bucureștii Noi 67, Sector 1', lat: 44.4844, lng: 26.0581, hours: '08:00–22:00' },
  { chain: 'auchan', name: 'Auchan Brâncoveanu', address: 'Bd. Constantin Brâncoveanu 5, Sector 4', lat: 44.4045, lng: 26.1086, hours: '08:00–22:00' },
];
