/**
 * VTEX API response types for auchan.ro.
 * Only the fields we actually consume are typed. The full response is large.
 */

export interface VtexCommercialOffer {
  Price: number;
  ListPrice: number;
  PriceWithoutDiscount: number;
  IsAvailable: boolean;
  AvailableQuantity: number;
}

export interface VtexSeller {
  sellerId: string;
  sellerName: string;
  commertialOffer: VtexCommercialOffer;
}

export interface VtexItem {
  itemId: string;
  name: string;
  ean?: string;
  measurementUnit: string;
  unitMultiplier: number;
  sellers: VtexSeller[];
}

export interface VtexProduct {
  productId: string;
  productName: string;
  brand: string | null;
  brandId: number | null;
  linkText: string;
  productReference: string;
  categoryId: string;
  items: VtexItem[];
}

/** Normalized shape we work with in the matcher/runner. */
export interface AuchanProduct {
  productId: string;
  name: string;
  brand: string | null;
  ean: string;
  url: string;
  /** Current selling price (with discounts applied). */
  price_ron: number;
  /** Price before discount, if different. */
  list_price_ron: number;
  available: boolean;
}

export function vtexToAuchanProduct(p: VtexProduct): AuchanProduct | null {
  const item = p.items?.[0];
  if (!item) return null;
  const offer = item.sellers?.[0]?.commertialOffer;
  if (!offer) return null;
  return {
    productId: p.productId,
    name: p.productName,
    brand: p.brand,
    ean: p.productReference ?? item.ean ?? '',
    url: `https://www.auchan.ro/${p.linkText}/p`,
    price_ron: offer.Price,
    list_price_ron: offer.ListPrice,
    available: offer.IsAvailable && offer.AvailableQuantity > 0,
  };
}
