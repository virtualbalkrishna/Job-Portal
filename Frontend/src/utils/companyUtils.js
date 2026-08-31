/* ============================================================
   companyUtils.js
   ============================================================
   Purpose:
     Utility functions for generating Google Maps URLs
     from company data, used by CompanyDetailModal, Description,
     SavedJobs, and admin components.
   
   Functions:
     getCompanyMapUrl(company)    - Returns a clickable map link
     getCompanyEmbedMapUrl(company) - Returns an embeddable iframe URL
   
   Both handle various input formats:
     - Direct mapUrl field on the company object
     - Full Google Maps URLs (place, coordinates, query)
     - Iframe strings with src extraction
     - Plain text address/name fallback
     - Company name + location as last resort
   ============================================================ */

/**
 * getCompanyMapUrl: returns a clickable Google Maps link.
 * Priority order:
 *   1. company.mapUrl if already set
 *   2. Hardcoded fallback for "Rato Bangala School"
 *   3. null (no map available)
 *
 * @param {Object} company - Company object with { mapUrl?, name? }
 * @returns {string|null}
 */
export const getCompanyMapUrl = (company) => {
  if (company?.mapUrl) return company.mapUrl;

  const name = company?.name?.toLowerCase() || "";
  if (name.includes("rato bangala") || name.includes("ratobangla")) {
    return "https://maps.app.goo.gl/KsXZpBrNpom2S4AA9";
  }

  return null;
};

/**
 * getCompanyEmbedMapUrl: returns an embeddable iframe src for Google Maps.
 *
 * Input format detection (in order):
 *   1. Already an embed URL (/maps/embed or pb=)
 *   2. Iframe HTML string (extracts src attribute)
 *   3. Place URL (/maps/place/...)
 *   4. URL with coordinates (@lat,lng)
 *   5. General maps URL with q= query param
 *   6. Plain text (treated as a search query)
 *   7. Fallback: query built from company name + location
 *
 * @param {Object} company - Company object
 * @returns {string|null} - URL suitable for <iframe src="...">
 */
export const getCompanyEmbedMapUrl = (company) => {
  if (!company) return null;

  const mapUrl = company.mapUrl?.trim();

  if (mapUrl) {
    /* Case 1: Already an embed URL */
    if (mapUrl.includes("/maps/embed") || mapUrl.includes("embed") || mapUrl.includes("pb=")) {
      /* If they pasted a full iframe HTML string, extract the src */
      const iframeSrcRegex = /src=["'](https:\/\/www\.google\.com\/maps\/embed[^"']+)["']/;
      const match = mapUrl.match(iframeSrcRegex);
      if (match && match[1]) {
        return match[1];
      }
      return mapUrl;
    }

    /* Case 2: Place URL like /maps/place/CompanyName/@... */
    if (mapUrl.includes("/maps/place/")) {
      const placeMatch = mapUrl.match(/\/maps\/place\/([^/]+)/);
      if (placeMatch && placeMatch[1]) {
        return `https://maps.google.com/maps?q=${placeMatch[1]}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
      }
    }

    /* Case 3: URL contains coordinates (@lat,lng) */
    const coordMatch = mapUrl.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (coordMatch && coordMatch[1] && coordMatch[2]) {
      const lat = coordMatch[1];
      const lng = coordMatch[2];
      return `https://maps.google.com/maps?q=${lat},${lng}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
    }

    /* Case 4: General maps URL with q= parameter */
    if (mapUrl.includes("google.com/maps") && mapUrl.includes("q=")) {
      const queryMatch = mapUrl.match(/[?&]q=([^&]+)/);
      if (queryMatch && queryMatch[1]) {
        return `https://maps.google.com/maps?q=${queryMatch[1]}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
      }
    }

    /* Case 5: Plain text (non-URL) — treat as address/place name */
    if (!mapUrl.startsWith("http://") && !mapUrl.startsWith("https://")) {
      return `https://maps.google.com/maps?q=${encodeURIComponent(mapUrl)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
    }
  }

  /* Fallback: build query from company name + location */
  const name = company.name || "";
  const location = company.location || "";

  if (name || location) {
    const queryParts = [];
    if (name) queryParts.push(name);
    if (location) queryParts.push(location);
    const query = queryParts.join(", ");
    return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  }

  return null;
};
