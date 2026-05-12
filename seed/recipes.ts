import 'dotenv/config';
import { createServiceRoleClient } from '../lib/db/client';
import { SEED_RECIPES } from './data/recipes';

export async function seedRecipes() {
  const supabase = createServiceRoleClient();
  console.log(`> Seeding ${SEED_RECIPES.length} recipes ...`);

  await supabase.from('recipes').delete().neq('id', '00000000-0000-0000-0000-000000000000');

  const rows = SEED_RECIPES.map((r) => ({
    slug: r.slug,
    name: r.name,
    servings: r.servings,
    estimated_prep_time_minutes: r.estimated_prep_time_minutes,
    ingredients: r.ingredients,
    steps: r.steps ?? null,
    tags: r.tags,
  }));

  for (let i = 0; i < rows.length; i += 50) {
    const batch = rows.slice(i, i + 50);
    const { error } = await supabase.from('recipes').insert(batch);
    if (error) throw error;
  }
  console.log(`✓ Inserted ${rows.length} recipes.`);
}

if (require.main === module) {
  seedRecipes().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
