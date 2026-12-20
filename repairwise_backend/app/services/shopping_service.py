import httpx
from urllib.parse import quote_plus
from app.config import settings

async def search_parts(query, limit=10):
    fallback = {"query": query, "provider": "google_shopping_link", "results": [],
                "search_url": "https://www.google.com/search?tbm=shop&q=" + quote_plus(query),
                "note": "Live product listings are unavailable. Open the search link for current listings."}
    if not settings.serpapi_api_key:
        return fallback
    try:
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.get("https://serpapi.com/search.json", params={
                "engine": "google_shopping", "q": query,
                "api_key": settings.serpapi_api_key, "num": min(max(limit, 1), 20)})
            response.raise_for_status()
            data = response.json()
        results = [{"title": x.get("title"), "price": x.get("price"),
                    "source": x.get("source"), "link": x.get("link"),
                    "thumbnail": x.get("thumbnail"), "rating": x.get("rating")}
                   for x in data.get("shopping_results", [])[:limit]]
        if not results:
            return fallback
        return {"query": query, "provider": "serpapi_google_shopping", "results": results,
                "search_url": data.get("search_metadata", {}).get("google_shopping_url"), "note": None}
    except (httpx.HTTPError, ValueError, KeyError):
        return fallback
