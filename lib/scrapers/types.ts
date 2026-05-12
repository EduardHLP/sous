import type { Chain } from '@/lib/db/types';

export interface ScrapedPrice {
  chain: Chain;
  /** Canonical product name from the source page. */
  source_product_name: string;
  /** Optional brand. */
  brand: string | null;
  /** Final price shown on the page (excluding loyalty discounts). */
  price_ron: number;
  /** Pack size string, e.g. "1l", "500g". */
  pack: string;
  /** Direct URL of the product listing or PDP. */
  source_url: string;
  /** ISO timestamp the data was fetched. */
  checked_at: string;
}
