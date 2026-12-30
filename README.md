# AEGIS // 3D Global AIA Cyber Command

Interactive 3D Earth cybersecurity monitor tracking **AI-Assisted (AIA)** cyberattacks, sector data breaches, and active exploitation advisories across **Financial, Tech, Insurance, Government, Healthcare, and Energy** industries worldwide.

## Features
- **Interactive 3D Orbital Earth**: Drag 360°, scroll/button zoom, region quick-jumps, theater full-width mode, pulsing 3D country beacons, and great-circle cyber threat arcs.
- **Country Threat Dossiers**: Hover any beacon for a quick HUD readout or click to lock the camera onto a country and inspect all verified incidents (`Government` vs. `Private`, `Hacked` vs. `Potential Hack`, date, and source).
- **Tactical Game HUD**: Dynamic `DEFCON` level, XP scoring, and SOC rank progression as you deploy AI shields and triage breaches.
- **Automated Daily Threat Updates**:
  - `.github/workflows/daily-feed.yml` runs `scripts/update_feed.mjs` daily to ingest newly exploited vulnerabilities from the official CISA Known Exploited Vulnerabilities (KEV) JSON catalog into `data/incidents.json`.
  - Connected reference archive in Google Sheets (`AEGIS Global AIA Cyber Threat Log`).
