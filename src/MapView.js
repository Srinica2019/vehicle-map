import React, { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const vehicleIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/685/685655.png",
  iconSize: [40, 40],
});

const MapView = () => {
  const [route, setRoute] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [path, setPath] = useState([]);

  useEffect(() => {
    fetch("/dummy-route.json")
      .then((res) => res.json())
      .then((data) => setRoute(data));
  }, []);

  useEffect(() => {
    if (isPlaying && route.length > 0) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => {
          const next = prev + 1;
          if (next < route.length) {
            setPath((p) => [...p, [route[next].latitude, route[next].longitude]]);
            return next;
          } else {
            clearInterval(interval);
            setIsPlaying(false);
            return prev;
          }
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isPlaying, route]);

  const start = route[0];
  const current = route[currentIndex];

  return (
    <div style={{ height: "100vh" }}>
      {route.length > 0 && (
        <MapContainer center={[start.latitude, start.longitude]} zoom={16} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="© OpenStreetMap contributors"
          />
          {current && (
            <Marker position={[current.latitude, current.longitude]} icon={vehicleIcon}>
              <Popup>
                <b>Current Position</b><br />
                Lat: {current.latitude.toFixed(6)}<br />
                Lng: {current.longitude.toFixed(6)}<br />
                Time: {new Date(current.timestamp).toLocaleTimeString()}
              </Popup>
            </Marker>
          )}
          <Polyline positions={path} color="blue" />
        </MapContainer>
      )}

      <div style={{ position: "absolute", bottom: 20, left: "50%", transform: "translateX(-50%)" }}>
        <button onClick={() => setIsPlaying(!isPlaying)}>
          {isPlaying ? "Pause" : "Play"}
        </button>
        <span style={{ marginLeft: 20 }}>
          {current ? `${current.latitude.toFixed(5)}, ${current.longitude.toFixed(5)}` : ""}
        </span>
      </div>
    </div>
  );
};

export default MapView;
