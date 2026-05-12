import { z } from 'zod';

export const PRODUCT_CATEGORIES = [
  'dairy',
  'meat',
  'fish',
  'produce',
  'bakery',
  'pantry',
  'spices',
  'frozen',
  'beverages',
  'snacks',
  'other',
] as const;

export const ingredientSchema = z.object({
  name: z.string().min(1).max(120),
  quantity: z.number().nonnegative(),
  unit: z.string().min(1).max(20),
  category: z.enum(PRODUCT_CATEGORIES),
  optional: z.boolean().default(false),
});

export const recipeSchema = z.object({
  recipe_name: z.string().min(1).max(200),
  servings: z.number().int().positive().max(50),
  ingredients: z.array(ingredientSchema).min(1).max(40),
  estimated_prep_time_minutes: z.number().int().nonnegative().max(720),
});

export type ParsedRecipe = z.infer<typeof recipeSchema>;
export type ParsedIngredient = z.infer<typeof ingredientSchema>;

export const budgetMealsSchema = z.object({
  budget_ron: z.number().positive(),
  days: z.number().int().positive().max(14),
  servings: z.number().int().positive().max(20),
  recipes: z
    .array(
      recipeSchema.extend({
        recommended_day: z.number().int().min(1).max(14),
        rationale: z.string().max(280),
      }),
    )
    .min(1)
    .max(7),
  unified_shopping_list: z.array(ingredientSchema).min(1).max(80),
});

export type BudgetMealsResult = z.infer<typeof budgetMealsSchema>;

export const recipeRequestSchema = z.object({
  text: z.string().min(2).max(500),
  chips: z.array(z.string().max(40)).max(8).optional(),
});

export const budgetRequestSchema = z.object({
  text: z.string().min(2).max(500),
  budget_ron: z.number().positive().max(10000).optional(),
  days: z.number().int().positive().max(14).optional(),
  servings: z.number().int().positive().max(20).optional(),
});

export const recommendationRequestSchema = z.object({
  ingredients: z.array(ingredientSchema).min(1).max(40),
  origin: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
  alpha: z.number().min(0).max(1).default(0.5),
  radius_km: z.number().min(0.5).max(20).default(5),
});
