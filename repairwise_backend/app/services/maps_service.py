import httpx
from urllib.parse import quote_plus
from app.config import settings

async def nearby_repair_shops(latitude, longitude, radius=5000, max_results=10):
    fallback = {"available": False, "shops": [],
                "search_url": "https://www.google.com/maps/search/" + quote_plus("electronics repair shops") + f"/@{latitude},{longitude},14z",
                "message": "Live nearby shop data is unavailable. Open Google Maps for current results."}
    if not settings.google_maps_api_key:
        return fallback
    body = {"includedTypes": ["electronics_repair_shop"],
            "maxResultCount": min(max_results, 20),
            "locationRestriction": {"circle": {"center": {"latitude": latitude, "longitude": longitude},
                                                   "radius": float(min(max(radius, 100), 50000))}}}
    headers = {"Content-Type": "application/json", "X-Goog-Api-Key": settings.google_maps_api_key,
               "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.googleMapsUri,places.nationalPhoneNumber"}
    try:
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.post("https://places.googleapis.com/v1/places:searchNearby", json=body, headers=headers)
            response.raise_for_status()
            data = response.json()
        shops = []
        for p in data.get("places", []):
            loc = p.get("location", {})
            shops.append({"id": p.get("id"), "name": p.get("displayName", {}).get("text"),
                          "address": p.get("formattedAddress"), "latitude": loc.get("latitude"),
                          "longitude": loc.get("longitude"), "rating": p.get("rating"),
                          "phone": p.get("nationalPhoneNumber"), "maps_url": p.get("googleMapsUri")})
        return {"available": True, "shops": shops, "search_url": fallback["search_url"]}
    except (httpx.HTTPError, ValueError, KeyError):
        return fallback
