import { PRESETS } from '../data/presets';
import { ACCENT_THEMES } from '../data/themes';

export const STORAGE_KEY = 'local_service_demo_config_v1';

export function getInitialState() {
  let base = { ...PRESETS.usRoofing };
  let isClientLink = false;

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.businessName && Array.isArray(parsed.services)) {
        base = parsed;
      }
    }
  } catch {
    // Ignore localStorage access errors
  }

  let showPreviewBanner = false;

  try {
    const params = new URLSearchParams(window.location.search);
    const presetParam = params.get('preset');
    if (presetParam && PRESETS[presetParam]) {
      base = { ...PRESETS[presetParam] };
    }

    const nameParam = params.get('name');
    const cityParam = params.get('city');
    const phoneParam = params.get('phone');
    const ratingParam = params.get('rating');
    const reviewsParam = params.get('reviews');
    const currencyParam = params.get('currency');
    const accentParam = params.get('accent');
    const clientParam = params.get('client');
    const editParam = params.get('edit');
    const previewParam = params.get('preview');

    const hasProspectOverrides = Boolean(nameParam || cityParam || phoneParam || presetParam);
    if ((clientParam === '1' || hasProspectOverrides) && editParam !== '1') {
      isClientLink = true;
    }

    if (previewParam === '1') {
      showPreviewBanner = true;
    }

    if (nameParam || cityParam || phoneParam || ratingParam || reviewsParam || currencyParam || accentParam) {
      const nextCity = cityParam || base.city;
      const cityShort = nextCity.split(',')[0].trim();
      base = {
        ...base,
        businessName: nameParam || base.businessName,
        city: nextCity,
        tagline: `Top-Rated ${base.niche} in ${nextCity}`,
        subheadline: base.subheadline.replace(PRESETS[base.id]?.city?.split(',')[0] || '', cityShort),
        phone: phoneParam || base.phone,
        rating: ratingParam || base.rating,
        reviewCount: reviewsParam || base.reviewCount,
        currency: currencyParam === '£' || currencyParam === '$' ? currencyParam : base.currency,
        accent: accentParam && ACCENT_THEMES[accentParam] ? accentParam : base.accent,
      };
    }
  } catch {
    // Ignore URL parsing errors
  }

  return {
    config: base,
    isClientLink,
    showPreviewBanner,
  };
}

export function buildClientShareUrl(config) {
  const url = new URL(window.location.origin + window.location.pathname);
  url.searchParams.set('preset', config.id);
  url.searchParams.set('name', config.businessName);
  url.searchParams.set('city', config.city);
  url.searchParams.set('phone', config.phone);
  url.searchParams.set('rating', config.rating);
  url.searchParams.set('reviews', config.reviewCount);
  url.searchParams.set('currency', config.currency);
  url.searchParams.set('accent', config.accent);
  url.searchParams.set('client', '1');
  url.searchParams.set('preview', '1');
  return url.toString();
}
