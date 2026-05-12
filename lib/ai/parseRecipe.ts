import { CLAUDE_MODEL, extractJson, getAnthropic } from './client';
import {
  buildBudgetUserMessage,
  buildRecipeUserMessage,
  BUDGET_SYSTEM_PROMPT,
  RECIPE_SYSTEM_PROMPT,
} from './prompts';
import {
  budgetMealsSchema,
  recipeSchema,
  type BudgetMealsResult,
  type ParsedRecipe,
} from './schemas';

export async function parseRecipeFromText(
  text: string,
  chips?: string[],
): Promise<ParsedRecipe> {
  const client = getAnthropic();
  const response = await client.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 1500,
    system: RECIPE_SYSTEM_PROMPT,
    messages: [
      { role: 'user', content: buildRecipeUserMessage(text, chips) },
    ],
  });

  const first = response.content[0];
  if (!first || first.type !== 'text') {
    throw new Error('Claude did not return text content');
  }
  const json = extractJson(first.text);
  const parsed = JSON.parse(json);
  return recipeSchema.parse(parsed);
}

export async function generateBudgetMeals(
  text: string,
  meta: { budget_ron: number; days: number; servings: number },
): Promise<BudgetMealsResult> {
  const client = getAnthropic();
  const response = await client.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 3500,
    system: BUDGET_SYSTEM_PROMPT,
    messages: [
      { role: 'user', content: buildBudgetUserMessage(text, meta) },
    ],
  });

  const first = response.content[0];
  if (!first || first.type !== 'text') {
    throw new Error('Claude did not return text content');
  }
  const json = extractJson(first.text);
  const parsed = JSON.parse(json);
  return budgetMealsSchema.parse(parsed);
}
