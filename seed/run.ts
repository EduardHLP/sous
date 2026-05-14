import { config } from 'dotenv';
config({ path: '.env.local' });
config();
import { seedStores } from './stores';
import { seedProducts } from './products';
import { seedRecipes } from './recipes';

async function main() {
  console.log('--- Sous seed ---');
  await seedStores();
  await seedProducts();
  await seedRecipes();
  console.log('Seed complete.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
