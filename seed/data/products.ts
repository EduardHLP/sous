import type {
  Chain,
  ProductCategory,
  ProductTier,
} from '@/lib/db/types';

export interface SeedProduct {
  name: string;
  brand: string | null;
  category: ProductCategory;
  tier: ProductTier;
  unit: string;
  unit_size: number;
  attributes?: { bio?: boolean; local?: boolean; organic?: boolean };
  search_terms?: string[];
  /** Base price in RON, used as anchor for chain-specific multipliers. */
  base_price_ron: number;
}

/**
 * Per-chain price modifier (rough public-perception ranking — Penny/Lidl
 * cheapest, Carrefour/Auchan mid, Mega Image priciest). Applied on top of
 * each product's base price.
 */
export const CHAIN_PRICE_MULTIPLIER: Record<Chain, number> = {
  lidl: 0.94,
  kaufland: 0.97,
  penny: 0.96,
  carrefour: 1.05,
  auchan: 1.02,
  mega_image: 1.12,
};

// Helper to keep the seed file readable.
function P(
  name: string,
  brand: string | null,
  category: ProductCategory,
  tier: ProductTier,
  unit: string,
  unit_size: number,
  base_price_ron: number,
  extra: Partial<SeedProduct> = {},
): SeedProduct {
  return {
    name,
    brand,
    category,
    tier,
    unit,
    unit_size,
    base_price_ron,
    attributes: extra.attributes ?? {},
    search_terms: extra.search_terms ?? [],
  };
}

export const SEED_PRODUCTS: SeedProduct[] = [
  // ===== DAIRY =====
  P('Lapte de consum 1.5%', 'Zuzu', 'dairy', 'mainstream', 'l', 1, 7.5, { search_terms: ['lapte', 'lapte semi-degresat'] }),
  P('Lapte de consum 3.5%', 'Pilos', 'dairy', 'private_label', 'l', 1, 6.9, { search_terms: ['lapte', 'lapte integral'] }),
  P('Lapte BIO 3.5%', 'Olympus', 'dairy', 'premium', 'l', 1, 12.5, { attributes: { bio: true, organic: true }, search_terms: ['lapte', 'lapte bio'] }),
  P('Lapte de capră', 'Lăptăria cu caimac', 'dairy', 'premium', 'l', 0.5, 14.9, { attributes: { local: true }, search_terms: ['lapte capră'] }),
  P('Iaurt natural 3.5%', 'Zuzu', 'dairy', 'mainstream', 'g', 400, 6.9, { search_terms: ['iaurt'] }),
  P('Iaurt grecesc 10%', 'Olympus', 'dairy', 'premium', 'g', 400, 12.9, { search_terms: ['iaurt', 'iaurt grecesc'] }),
  P('Iaurt de băut', 'Napolact', 'dairy', 'mainstream', 'ml', 320, 4.5, { search_terms: ['iaurt'] }),
  P('Smântână 20%', 'Albalact', 'dairy', 'mainstream', 'g', 400, 8.5, { search_terms: ['smântână', 'smantana'] }),
  P('Smântână 12%', 'Pilos', 'dairy', 'private_label', 'g', 400, 7.2, { search_terms: ['smântână', 'smantana'] }),
  P('Smântână pentru gătit 32%', 'President', 'dairy', 'premium', 'ml', 200, 10.9, { search_terms: ['smântână', 'smântână frișcă'] }),
  P('Unt 82%', 'Pilos', 'dairy', 'private_label', 'g', 200, 11.9, { search_terms: ['unt'] }),
  P('Unt 82% Covalact', 'Covalact de Țară', 'dairy', 'premium', 'g', 200, 16.5, { attributes: { local: true }, search_terms: ['unt'] }),
  P('Brânză telemea de vacă', 'Hochland', 'dairy', 'mainstream', 'g', 400, 18.9, { search_terms: ['brânză', 'telemea', 'branza'] }),
  P('Brânză telemea de oaie', 'Delaco', 'dairy', 'premium', 'g', 300, 22.5, { attributes: { local: true }, search_terms: ['brânză', 'telemea oaie', 'feta'] }),
  P('Brânză feta grecească', 'Olympus', 'dairy', 'premium', 'g', 200, 14.9, { search_terms: ['feta', 'brânză feta'] }),
  P('Cașcaval Dalia', 'Hochland', 'dairy', 'mainstream', 'g', 400, 24.9, { search_terms: ['cașcaval', 'cascaval'] }),
  P('Cașcaval afumat', 'Delaco', 'dairy', 'premium', 'g', 300, 22, { search_terms: ['cașcaval', 'cașcaval afumat'] }),
  P('Mozzarella', 'Galbani', 'dairy', 'premium', 'g', 125, 8.9, { search_terms: ['mozzarella', 'mozzarela'] }),
  P('Parmezan ras', 'Grana Padano', 'dairy', 'premium', 'g', 60, 13.9, { search_terms: ['parmezan'] }),
  P('Brânză de vaci', 'Albalact', 'dairy', 'mainstream', 'g', 400, 11.5, { search_terms: ['brânză de vaci', 'urda'] }),
  P('Urdă proaspătă', 'Covalact de Țară', 'dairy', 'premium', 'g', 300, 14.5, { attributes: { local: true }, search_terms: ['urdă', 'urda'] }),
  P('Frișcă lichidă 32%', 'Hulalá', 'dairy', 'mainstream', 'ml', 200, 9.5, { search_terms: ['frișcă', 'frisca'] }),
  P('Ouă mărimea M (10 buc)', 'Avi-Top', 'dairy', 'mainstream', 'buc', 10, 16.9, { search_terms: ['ouă', 'oua'] }),
  P('Ouă bio (6 buc)', 'Ouă de țară', 'dairy', 'premium', 'buc', 6, 18.5, { attributes: { bio: true, local: true }, search_terms: ['ouă', 'oua bio'] }),

  // ===== MEAT =====
  P('Piept de pui', 'Fragedo', 'meat', 'mainstream', 'kg', 1, 35.9, { search_terms: ['pui', 'piept de pui'] }),
  P('Pulpe de pui superioare', 'Cocoșul Auriu', 'meat', 'mainstream', 'kg', 1, 19.9, { search_terms: ['pui', 'pulpe pui'] }),
  P('Pui întreg', 'Fragedo', 'meat', 'mainstream', 'kg', 1.4, 18.9, { search_terms: ['pui', 'pui întreg'] }),
  P('Carne tocată mixtă vită+porc', 'Caroli', 'meat', 'mainstream', 'g', 500, 24.9, { search_terms: ['carne tocată', 'carne tocata', 'amestec'] }),
  P('Carne tocată de vită', 'Cris-Tim', 'meat', 'premium', 'g', 500, 32.5, { search_terms: ['carne tocată', 'tocata vita'] }),
  P('Pulpă de porc fără os', 'Aldis', 'meat', 'mainstream', 'kg', 1, 28.9, { search_terms: ['porc', 'pulpă porc'] }),
  P('Antricot de porc', 'Caroli', 'meat', 'mainstream', 'kg', 1, 32, { search_terms: ['porc', 'antricot'] }),
  P('Mușchi file porc', 'Cris-Tim', 'meat', 'premium', 'kg', 1, 42, { search_terms: ['porc', 'mușchi file'] }),
  P('Vrăbioară de vită', 'Carrefour Selection', 'meat', 'premium', 'kg', 1, 99, { search_terms: ['vită', 'vrăbioară'] }),
  P('Cârnați de Pleșcoi', 'Scandia', 'meat', 'premium', 'g', 350, 28.9, { attributes: { local: true }, search_terms: ['cârnați', 'pleșcoi'] }),
  P('Cârnați Oltenia', 'Caroli', 'meat', 'mainstream', 'g', 500, 18.9, { search_terms: ['cârnați', 'oltenia'] }),
  P('Mici tradiționali', 'Cris-Tim', 'meat', 'mainstream', 'g', 500, 24.9, { search_terms: ['mici', 'mititei'] }),
  P('Slănină afumată', 'Aldis', 'meat', 'mainstream', 'g', 300, 14.9, { search_terms: ['slănină'] }),
  P('Kaizer afumat feliat', 'Caroli', 'meat', 'mainstream', 'g', 100, 6.5, { search_terms: ['kaizer', 'bacon'] }),
  P('Șuncă presată', 'Cris-Tim', 'meat', 'mainstream', 'g', 150, 9.5, { search_terms: ['șuncă', 'sunca'] }),
  P('Salam de Sibiu', 'Salonta', 'meat', 'premium', 'g', 200, 24.9, { attributes: { local: true }, search_terms: ['salam', 'sibiu'] }),
  P('Parizer cu pui', 'Aldis', 'meat', 'mainstream', 'g', 300, 7.9, { search_terms: ['parizer'] }),

  // ===== FISH =====
  P('Somon proaspăt fileu', null, 'fish', 'premium', 'kg', 1, 85, { search_terms: ['somon', 'pește somon'] }),
  P('Macrou afumat', 'Negro 2000', 'fish', 'mainstream', 'g', 300, 18.9, { search_terms: ['macrou'] }),
  P('File hering în ulei', 'Bunătăți de la Bunica', 'fish', 'mainstream', 'g', 200, 9.5, { search_terms: ['hering'] }),
  P('Ton în suc propriu', 'Calvo', 'fish', 'mainstream', 'g', 160, 8.9, { search_terms: ['ton', 'conservă ton'] }),
  P('Sardine în ulei', 'Connétable', 'fish', 'premium', 'g', 115, 11, { search_terms: ['sardine'] }),
  P('Creveți congelați', 'Frosta', 'fish', 'mainstream', 'g', 250, 28.9, { search_terms: ['creveți', 'crevete'] }),

  // ===== PRODUCE =====
  P('Cartofi albi', null, 'produce', 'mainstream', 'kg', 1, 3.5, { search_terms: ['cartofi'] }),
  P('Cartofi roșii', null, 'produce', 'mainstream', 'kg', 1, 4.2, { search_terms: ['cartofi'] }),
  P('Cartofi noi', null, 'produce', 'premium', 'kg', 1, 6.9, { attributes: { local: true }, search_terms: ['cartofi noi'] }),
  P('Ceapă galbenă', null, 'produce', 'mainstream', 'kg', 1, 3.9, { search_terms: ['ceapă', 'ceapa'] }),
  P('Ceapă roșie', null, 'produce', 'mainstream', 'kg', 1, 5.5, { search_terms: ['ceapă roșie'] }),
  P('Usturoi românesc', null, 'produce', 'premium', 'kg', 1, 24.9, { attributes: { local: true }, search_terms: ['usturoi'] }),
  P('Usturoi chinezesc', null, 'produce', 'mainstream', 'kg', 1, 14.9, { search_terms: ['usturoi'] }),
  P('Morcovi', null, 'produce', 'mainstream', 'kg', 1, 4.5, { search_terms: ['morcovi', 'morcov'] }),
  P('Țelină rădăcină', null, 'produce', 'mainstream', 'kg', 1, 6.9, { search_terms: ['țelină', 'telina'] }),
  P('Păstârnac', null, 'produce', 'mainstream', 'kg', 1, 7.9, { search_terms: ['păstârnac'] }),
  P('Pătrunjel rădăcină', null, 'produce', 'mainstream', 'kg', 1, 9.9, { search_terms: ['pătrunjel rădăcină'] }),
  P('Pătrunjel verde legătură', null, 'produce', 'mainstream', 'buc', 1, 2.5, { search_terms: ['pătrunjel verde', 'pătrunjel'] }),
  P('Mărar legătură', null, 'produce', 'mainstream', 'buc', 1, 2.5, { search_terms: ['mărar', 'marar'] }),
  P('Roșii cherry', null, 'produce', 'mainstream', 'g', 500, 9.9, { search_terms: ['roșii', 'cherry'] }),
  P('Roșii rotunde', null, 'produce', 'mainstream', 'kg', 1, 8.9, { search_terms: ['roșii', 'rosii'] }),
  P('Roșii Inimă de Bou', null, 'produce', 'premium', 'kg', 1, 14.9, { attributes: { local: true }, search_terms: ['roșii', 'inimă de bou'] }),
  P('Castraveți', null, 'produce', 'mainstream', 'kg', 1, 7.9, { search_terms: ['castraveți', 'castraveti'] }),
  P('Ardei kapia', null, 'produce', 'mainstream', 'kg', 1, 9.9, { search_terms: ['ardei', 'kapia'] }),
  P('Ardei gras', null, 'produce', 'mainstream', 'kg', 1, 8.5, { search_terms: ['ardei gras'] }),
  P('Vinete', null, 'produce', 'mainstream', 'kg', 1, 7.5, { search_terms: ['vinete'] }),
  P('Dovlecel', null, 'produce', 'mainstream', 'kg', 1, 6.9, { search_terms: ['dovlecel'] }),
  P('Varză albă', null, 'produce', 'mainstream', 'kg', 1, 3.5, { search_terms: ['varză', 'varza'] }),
  P('Varză murată', null, 'produce', 'mainstream', 'kg', 1, 6.5, { search_terms: ['varză murată', 'varza acra'] }),
  P('Foi de viță murate', 'Mandy', 'produce', 'mainstream', 'g', 350, 9.9, { search_terms: ['foi viță', 'frunze viță'] }),
  P('Spanac', null, 'produce', 'mainstream', 'g', 500, 11.9, { search_terms: ['spanac'] }),
  P('Salată verde', null, 'produce', 'mainstream', 'buc', 1, 4.5, { search_terms: ['salată verde'] }),
  P('Ciuperci champignon', null, 'produce', 'mainstream', 'g', 500, 8.9, { search_terms: ['ciuperci', 'champignon'] }),
  P('Lămâi', null, 'produce', 'mainstream', 'kg', 1, 9.9, { search_terms: ['lămâi', 'lamai'] }),
  P('Banane', null, 'produce', 'mainstream', 'kg', 1, 7.9, { search_terms: ['banane'] }),
  P('Mere ionatan', null, 'produce', 'mainstream', 'kg', 1, 5.5, { attributes: { local: true }, search_terms: ['mere'] }),
  P('Mere golden', null, 'produce', 'mainstream', 'kg', 1, 6.5, { search_terms: ['mere'] }),
  P('Portocale', null, 'produce', 'mainstream', 'kg', 1, 7.9, { search_terms: ['portocale'] }),
  P('Căpșuni', null, 'produce', 'premium', 'g', 500, 14.9, { search_terms: ['căpșuni'] }),
  P('Avocado', null, 'produce', 'premium', 'buc', 1, 5.5, { search_terms: ['avocado'] }),

  // ===== BAKERY =====
  P('Pâine albă feliată', 'Vel Pitar', 'bakery', 'mainstream', 'g', 500, 5.5, { search_terms: ['pâine', 'paine'] }),
  P('Pâine integrală', 'Boromir', 'bakery', 'mainstream', 'g', 500, 6.9, { search_terms: ['pâine integrală'] }),
  P('Baghetă', null, 'bakery', 'mainstream', 'buc', 1, 4.5, { search_terms: ['baghetă'] }),
  P('Cornuri cu unt (4 buc)', null, 'bakery', 'mainstream', 'buc', 4, 7.9, { search_terms: ['cornuri'] }),
  P('Lipie pita', 'Vel Pitar', 'bakery', 'mainstream', 'buc', 4, 5.9, { search_terms: ['pita', 'lipie'] }),
  P('Făină albă 000', 'Băneasa', 'bakery', 'mainstream', 'kg', 1, 4.5, { search_terms: ['făină', 'faina'] }),
  P('Făină integrală', 'Băneasa', 'bakery', 'mainstream', 'kg', 1, 6.9, { search_terms: ['făină integrală'] }),
  P('Mălai extra', 'Băneasa', 'bakery', 'mainstream', 'kg', 1, 5.9, { search_terms: ['mălai', 'malai'] }),
  P('Drojdie uscată', 'Dr. Oetker', 'bakery', 'mainstream', 'g', 21, 3.5, { search_terms: ['drojdie'] }),
  P('Drojdie proaspătă', 'Pakmaya', 'bakery', 'mainstream', 'g', 42, 1.9, { search_terms: ['drojdie'] }),

  // ===== PANTRY =====
  P('Ulei de floarea-soarelui', 'Untdelemn de la Bunica', 'pantry', 'mainstream', 'l', 1, 8.9, { search_terms: ['ulei', 'floarea soarelui'] }),
  P('Ulei de măsline extra virgin', 'Borges', 'pantry', 'premium', 'ml', 500, 27.9, { search_terms: ['ulei măsline', 'olive oil'] }),
  P('Oțet alb', 'Schwartau', 'pantry', 'mainstream', 'ml', 500, 4.5, { search_terms: ['oțet', 'otet'] }),
  P('Oțet balsamic', 'Monini', 'pantry', 'premium', 'ml', 250, 12.9, { search_terms: ['oțet balsamic'] }),
  P('Orez bob lung', 'Riso Scotti', 'pantry', 'mainstream', 'kg', 1, 11.9, { search_terms: ['orez'] }),
  P('Orez arborio risotto', 'Riso Scotti', 'pantry', 'premium', 'g', 500, 9.9, { search_terms: ['orez', 'risotto'] }),
  P('Paste spaghete', 'Barilla', 'pantry', 'mainstream', 'g', 500, 7.5, { search_terms: ['paste', 'spaghete'] }),
  P('Paste penne', 'Barilla', 'pantry', 'mainstream', 'g', 500, 7.5, { search_terms: ['paste', 'penne'] }),
  P('Fasole boabe', null, 'pantry', 'mainstream', 'g', 500, 7.9, { search_terms: ['fasole'] }),
  P('Linte roșie', null, 'pantry', 'mainstream', 'g', 500, 9.9, { search_terms: ['linte'] }),
  P('Năut conserva', 'Bonduelle', 'pantry', 'mainstream', 'g', 400, 7.5, { search_terms: ['năut'] }),
  P('Pastă de tomate', 'Sun Food', 'pantry', 'mainstream', 'g', 400, 6.9, { search_terms: ['pastă tomate', 'bulion'] }),
  P('Bulion', 'Olympia', 'pantry', 'mainstream', 'g', 350, 6.5, { search_terms: ['bulion', 'pastă roșii'] }),
  P('Roșii cuburi în suc', 'Mutti', 'pantry', 'premium', 'g', 400, 6.9, { search_terms: ['roșii cuburi', 'tomate cuburi'] }),
  P('Măsline negre', 'Olympia', 'pantry', 'mainstream', 'g', 350, 9.9, { search_terms: ['măsline'] }),
  P('Zahăr alb', 'Mărgăritar', 'pantry', 'mainstream', 'kg', 1, 5.5, { search_terms: ['zahăr', 'zahar'] }),
  P('Zahăr brun', 'Diamant', 'pantry', 'premium', 'g', 500, 7.5, { search_terms: ['zahăr brun'] }),
  P('Miere de albine polifloră', null, 'pantry', 'premium', 'g', 400, 22.9, { attributes: { local: true }, search_terms: ['miere'] }),
  P('Sare grunjoasă', null, 'pantry', 'mainstream', 'kg', 1, 2.5, { search_terms: ['sare'] }),
  P('Sare fină', null, 'pantry', 'mainstream', 'g', 500, 2.2, { search_terms: ['sare'] }),
  P('Borș de putină', 'Borșec', 'pantry', 'mainstream', 'l', 1, 5.9, { attributes: { local: true }, search_terms: ['borș', 'bors'] }),
  P('Iaurt natural pentru gătit', 'Napolact', 'dairy', 'mainstream', 'g', 800, 11.9, { search_terms: ['iaurt'] }),

  // ===== SPICES =====
  P('Piper negru măcinat', 'Kotanyi', 'spices', 'mainstream', 'g', 50, 4.5, { search_terms: ['piper'] }),
  P('Boia dulce', 'Cosmin', 'spices', 'mainstream', 'g', 100, 5.5, { search_terms: ['boia'] }),
  P('Boia iute', 'Cosmin', 'spices', 'mainstream', 'g', 100, 5.9, { search_terms: ['boia iute'] }),
  P('Foi de dafin', 'Kotanyi', 'spices', 'mainstream', 'g', 15, 4.5, { search_terms: ['dafin'] }),
  P('Cimbru uscat', 'Kotanyi', 'spices', 'mainstream', 'g', 15, 4.5, { search_terms: ['cimbru'] }),
  P('Chimen măcinat', 'Kotanyi', 'spices', 'mainstream', 'g', 20, 4.9, { search_terms: ['chimen'] }),
  P('Scorțișoară măcinată', 'Kotanyi', 'spices', 'mainstream', 'g', 25, 5.9, { search_terms: ['scorțișoară'] }),
  P('Vanilie zahar', 'Dr. Oetker', 'spices', 'mainstream', 'g', 8, 1.5, { search_terms: ['vanilie'] }),
  P('Praf de copt', 'Dr. Oetker', 'spices', 'mainstream', 'g', 16, 1.9, { search_terms: ['praf copt'] }),

  // ===== FROZEN =====
  P('Mazăre congelată', 'Bonduelle', 'frozen', 'mainstream', 'g', 400, 7.9, { search_terms: ['mazăre'] }),
  P('Amestec mexican congelat', 'Bonduelle', 'frozen', 'mainstream', 'g', 400, 8.9, { search_terms: ['mexican mix'] }),
  P('Pizza Margherita', 'Dr. Oetker', 'frozen', 'mainstream', 'g', 350, 14.9, { search_terms: ['pizza'] }),
  P('Cartofi prăjiți congelați', 'McCain', 'frozen', 'mainstream', 'g', 750, 12.9, { search_terms: ['cartofi prăjiți'] }),
  P('Spanac congelat', 'Bonduelle', 'frozen', 'mainstream', 'g', 450, 6.9, { search_terms: ['spanac'] }),

  // ===== BEVERAGES =====
  P('Apă plată', 'Borsec', 'beverages', 'mainstream', 'l', 2, 4.9, { attributes: { local: true }, search_terms: ['apă'] }),
  P('Apă minerală', 'Dorna', 'beverages', 'mainstream', 'l', 1.5, 4.5, { attributes: { local: true }, search_terms: ['apă minerală'] }),
  P('Suc portocale 100%', 'Cappy', 'beverages', 'mainstream', 'l', 1, 11.9, { search_terms: ['suc portocale'] }),
  P('Cafea boabe', 'Lavazza Crema e Gusto', 'beverages', 'premium', 'g', 250, 24.9, { search_terms: ['cafea'] }),
  P('Cafea măcinată', 'Jacobs Krönung', 'beverages', 'mainstream', 'g', 250, 18.9, { search_terms: ['cafea'] }),
  P('Ceai negru englezesc', 'Lipton Yellow', 'beverages', 'mainstream', 'buc', 25, 9.9, { search_terms: ['ceai'] }),
  P('Vin alb sec', 'Cramele Recaș Sauvignon Blanc', 'beverages', 'premium', 'ml', 750, 24.9, { attributes: { local: true }, search_terms: ['vin'] }),
  P('Bere blondă', 'Ursus', 'beverages', 'mainstream', 'ml', 500, 4.5, { attributes: { local: true }, search_terms: ['bere'] }),

  // ===== SNACKS =====
  P('Ciocolată cu lapte', 'Milka', 'snacks', 'mainstream', 'g', 100, 5.9, { search_terms: ['ciocolată'] }),
  P('Ciocolată amăruie 70%', 'Heidi', 'snacks', 'premium', 'g', 100, 8.9, { search_terms: ['ciocolată', 'amăruie'] }),
  P('Biscuiți Petit Beurre', 'RoStar', 'snacks', 'mainstream', 'g', 200, 4.5, { attributes: { local: true }, search_terms: ['biscuiți'] }),
  P('Chipsuri sare', 'Lay\'s', 'snacks', 'mainstream', 'g', 140, 7.9, { search_terms: ['chipsuri'] }),
  P('Floricele microunde', 'Star Foods', 'snacks', 'mainstream', 'g', 100, 4.9, { search_terms: ['popcorn', 'floricele'] }),
  P('Alune crude', null, 'snacks', 'mainstream', 'g', 250, 14.9, { search_terms: ['alune'] }),
  P('Nuci miez', null, 'snacks', 'premium', 'g', 200, 19.9, { attributes: { local: true }, search_terms: ['nuci'] }),
];
