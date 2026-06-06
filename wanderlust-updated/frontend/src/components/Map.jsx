import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

export default function Map({ coordinates }) {
  const mapContainer = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (!coordinates || coordinates.length !== 2) return;

    if (mapRef.current) {
      mapRef.current.remove();
    }

    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: coordinates,
      zoom: 14,
    });

    new mapboxgl.Marker({ color: "black" })
    .setLngLat(coordinates)
    .addTo(map);

    mapRef.current = map;
  }, [coordinates]);

  return <div ref={mapContainer} style={{ height: "400px", width: "100%" }} />;
}
