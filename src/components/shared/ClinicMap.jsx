// A map with the clinic location (react-leaflet + OpenStreetMap).
// If onPick is given, clicking the map moves the point (used on the doctor's clinic page).
import { MapContainer, TileLayer, CircleMarker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const CAIRO = [30.0444, 31.2357]; // the center when there is no location yet

// Listens to clicks on the map
function ClickToPick({ onPick }) {
  useMapEvents({
    click: (event) => onPick(Number(event.latlng.lat.toFixed(6)), Number(event.latlng.lng.toFixed(6))),
  });
  return null;
}

export default function ClinicMap({ latitude, longitude, onPick, height = 240 }) {
  const hasPoint = latitude != null && longitude != null && latitude !== "" && longitude !== "";
  const center = hasPoint ? [Number(latitude), Number(longitude)] : CAIRO;

  return (
    <div className="isolate overflow-hidden rounded-xl border border-slate-200" style={{ height }}>
      <MapContainer center={center} zoom={hasPoint ? 15 : 11} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {hasPoint && (
          <CircleMarker center={center} radius={10} pathOptions={{ color: "#2563eb", fillColor: "#2563eb", fillOpacity: 0.6 }} />
        )}
        {onPick && <ClickToPick onPick={onPick} />}
      </MapContainer>
    </div>
  );
}
