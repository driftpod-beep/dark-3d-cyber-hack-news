import fs from 'node:fs/promises';
import path from 'node:path';

const DATA_PATH = path.resolve('data/incidents.json');
const CISA_KEV_URL = 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json';

function inferIndustry(vendor = '', product = '', notes = '') {
  const text = `${vendor} ${product} ${notes}`.toLowerCase();
  if (/bank|finan|pay|swift|treasury|ledger/.test(text)) return 'Financial';
  if (/insur|claim|underwrit/.test(text)) return 'Insurance';
  if (/health|medic|hospital|clinic/.test(text)) return 'Healthcare';
  if (/scada|ics|plc|grid|energy|power|industrial/.test(text)) return 'Energy';
  return 'Tech';
}

async function main() {
  const raw = await fs.readFile(DATA_PATH, 'utf8');
  const feed = JSON.parse(raw);
  const existingIds = new Set(feed.incidents.map((i) => i.id));

  const res = await fetch(CISA_KEV_URL, {
    headers: { 'User-Agent': 'Dark-3D-Cyber-Hack-News-Daily-Sync/1.0' }
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch CISA KEV catalog: HTTP ${res.status}`);
  }

  const kev = await res.json();
  const vulns = Array.isArray(kev.vulnerabilities) ? kev.vulnerabilities : [];

  vulns.sort((a, b) => String(b.dateAdded).localeCompare(String(a.dateAdded)));
  const recent = vulns.slice(0, 8);

  let added = 0;
  for (const v of recent) {
    const id = `cisa-${v.cveID.toLowerCase()}`;
    if (existingIds.has(id)) continue;
    const ageMs = Date.now() - new Date(`${v.dateAdded}T00:00:00Z`).getTime();
    if (Number.isFinite(ageMs) && ageMs > 7 * 86400 * 1000) continue;

    feed.incidents.unshift({
      id,
      country: 'USA',
      org: `${v.vendorProject} ${v.product} (${v.cveID})`,
      sector: 'Private',
      industry: inferIndustry(v.vendorProject, v.product, v.shortDescription),
      date: v.dateAdded,
      status: v.knownRansomwareCampaignUse === 'Known' ? 'Hacked' : 'Potential Hack',
      severity: v.knownRansomwareCampaignUse === 'Known' ? 'Critical' : 'High',
      source: 'CISA KEV Daily Auto-Sync',
      headline: `Active exploitation flagged: ${v.vulnerabilityName}`,
      summary: `${v.shortDescription} Required action: ${v.requiredAction} (Due: ${v.dueDate}).`,
      defenseModel: 'Gov CERT',
      protector: `U.S. CISA KEV Directive + ${v.vendorProject} Vendor Patch Advisory`,
      machineStack: `${v.vendorProject} ${v.product} (${v.cveID})`,
      mitre: v.knownRansomwareCampaignUse === 'Known' ? 'T1486 · Ransomware Exploit' : 'T1190 · Active Exploitation'
    });
    existingIds.add(id);
    added++;
  }

  feed.incidents.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  feed.incidents = feed.incidents.slice(0, 50);
  feed.updatedAt = new Date().toISOString().slice(0, 10);

  await fs.writeFile(DATA_PATH, JSON.stringify(feed, null, 2) + '\n', 'utf8');
  console.log(`Synced feed (${feed.updatedAt}): +${added} new CISA KEV alert(s).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
