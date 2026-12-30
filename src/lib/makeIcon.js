import L from "leaflet";
import { escapeHtml } from "./escapeHtml";

// customMarkerIcon with label support
const STATUS_TEXT = {
  "#22c55e": "operational",
  "#f59e0b": "under repair",
  "#ef4444": "inaccessible",
};

export function makeIcon(color, label = "", showLabel = false) {
  const statusText = STATUS_TEXT[color] || "unknown";
  const safeLabel = escapeHtml(label);
  const html = `
    <div style="position:relative;display:flex;flex-direction:column;align-items:center;" role="img" aria-label="${safeLabel} - ${statusText}">
      <svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36" aria-hidden="true">
        <path d="M14 0C7.373 0 2 5.373 2 12c0 9 12 24 12 24S26 21 26 12C26 5.373 20.627 0 14 0z"
              fill="${color}" stroke="white" stroke-width="1.5"/>
        <circle cx="14" cy="12" r="5" fill="white" opacity=".9"/>
      </svg>
      ${showLabel ? `<div style="margin-top:2px;white-space:nowrap;background:rgba(0,0,0,0.75);color:white;padding:2px 6px;border-radius:4px;font-size:11px;font-weight:600;">${safeLabel}</div>` : ""}
    </div>`;
  return L.divIcon({
    html,
    className: "",
    iconSize: [28, showLabel ? 60 : 36],
    iconAnchor: [14, 36],
    popupAnchor: [0, -38],
  });
}
