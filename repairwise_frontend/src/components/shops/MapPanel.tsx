import { useEffect, useRef } from "react";
import L from "leaflet";
import type { GeoPoint, RepairShop } from "../../types/api";

interface MapPanelProps {
  center: GeoPoint;
  radiusMeters: number;
  shops: RepairShop[];
}

function buildPopup(shop: RepairShop): HTMLElement {
  const wrapper = document.createElement("div");
  wrapper.style.minWidth = "180px";

  const name = document.createElement("strong");
  name.textContent = shop.name;
  name.style.display = "block";
  name.style.fontSize = "13px";
  name.style.color = "#17211C";
  wrapper.appendChild(name);

  if (shop.address) {
    const address = document.createElement("span");
    address.textContent = shop.address;
    address.style.display = "block";
    address.style.marginTop = "4px";
    address.style.fontSize = "12px";
    address.style.lineHeight = "1.45";
    address.style.color = "#66736C";
    wrapper.appendChild(address);
  }

  if (shop.rating !== null) {
    const rating = document.createElement("span");
    rating.textContent = `Rated ${shop.rating.toFixed(1)}${shop.reviewCount !== null ? ` (${shop.reviewCount})` : ""}`;
    rating.style.display = "block";
    rating.style.marginTop = "6px";
    rating.style.fontSize = "12px";
    rating.style.fontWeight = "600";
    rating.style.color = "#23503A";
    wrapper.appendChild(rating);
  }

  return wrapper;
}

/**
 * Keyless OpenStreetMap view using Leaflet. It only renders after the backend
 * has returned shop results, so it never implies that a provider is configured
 * when it is not.
 */
export function MapPanel({ center, radiusMeters, shops }: MapPanelProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    }).addTo(map);

    mapRef.current = map;
    layerRef.current = L.layerGroup().addTo(map);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => {
        map.invalidateSize();
      });
      observer.observe(container);
    }
    const resizeTimer = window.setTimeout(() => map.invalidateSize(), 100);

    return () => {
      window.clearTimeout(resizeTimer);
      observer?.disconnect();
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerRef.current;
    if (!map || !group) return;

    group.clearLayers();

    const centerLatLng = L.latLng(center.latitude, center.longitude);
    const bounds = L.latLngBounds([centerLatLng, centerLatLng]);

    const radiusCircle = L.circle(centerLatLng, {
      radius: radiusMeters,
      color: "#2E9B6B",
      weight: 1.5,
      fillColor: "#2E9B6B",
      fillOpacity: 0.06,
      interactive: false,
    });
    group.addLayer(radiusCircle);

    L.marker(centerLatLng, {
      icon: L.divIcon({
        className: "",
        html: '<div class="rw-map-origin"></div>',
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      }),
      interactive: false,
      keyboard: false,
    }).addTo(group);

    const mappedShops = shops.filter(
      (shop): shop is RepairShop & { latitude: number; longitude: number } =>
        shop.latitude !== null && shop.longitude !== null,
    );

    for (const shop of mappedShops) {
      const position = L.latLng(shop.latitude, shop.longitude);
      bounds.extend(position);

      const marker = L.marker(position, {
        icon: L.divIcon({
          className: "",
          html: '<div class="rw-map-pin"><span></span></div>',
          iconSize: [34, 34],
          iconAnchor: [17, 32],
          popupAnchor: [0, -30],
        }),
        title: shop.name,
        alt: shop.name,
      });
      marker.bindPopup(buildPopup(shop));
      marker.addTo(group);
    }

    if (mappedShops.length > 0) {
      map.fitBounds(bounds, { padding: [44, 44], maxZoom: 15 });
    } else {
      map.fitBounds(radiusCircle.getBounds(), { padding: [18, 18], maxZoom: 14 });
    }
  }, [center, radiusMeters, shops]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      role="application"
      aria-label={`Map showing repair shops within ${Math.round(radiusMeters / 1000)} km of ${center.label}`}
    />
  );
}
