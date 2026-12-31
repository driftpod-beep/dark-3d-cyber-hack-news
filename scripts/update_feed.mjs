import fs from 'node:fs/promises';
import path from 'node:path';

const DATA_PATH = path.resolve('data/incidents.json');

const CISA_KEV_URL = 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json';
const THN_RSS_URL = 'https://feeds.feedburner.com/TheHackersNews';
const BLEEPING_RSS_URL = 'https://www.bleepingcomputer.com/feed/';
const RANSOMWARE_LIVE_URL = 'https://api.ransomware.live/v2/recentvictims';

const COUNTRY_CATALOG = {
  USA: { iso2: 'US', name: 'United States', flag: '🇺🇸', lat: 38.9, lon: -95.0, kw: /\b(u\.s\.|united states|american|cisa|nsa|fbi|texas|california|florida|virginia|illinois|arizona|wyoming|new york|washington)\b/i },
  HKG: { iso2: 'HK', name: 'Hong Kong', flag: '🇭🇰', lat: 22.3, lon: 114.2, kw: /\b(hong kong|hkma|hkcert)\b/i },
  GBR: { iso2: 'GB', name: 'United Kingdom', flag: '🇬🇧', lat: 52.5, lon: -1.5, kw: /\b(u\.k\.|united kingdom|british|britain|london|ncsc|nhs)\b/i },
  DEU: { iso2: 'DE', name: 'Germany', flag: '🇩🇪', lat: 51.2, lon: 10.4, kw: /\b(german|germany|berlin|bsi)\b/i },
  FRA: { iso2: 'FR', name: 'France', flag: '🇫🇷', lat: 46.6, lon: 2.2, kw: /\b(france|french|paris|anssi)\b/i },
  ITA: { iso2: 'IT', name: 'Italy', flag: '🇮🇹', lat: 42.5, lon: 12.5, kw: /\b(italy|italian|milan|rome)\b/i },
  AUT: { iso2: 'AT', name: 'Austria', flag: '🇦🇹', lat: 47.5, lon: 14.5, kw: /\b(austria|austrian|vienna)\b/i },
  CHE: { iso2: 'CH', name: 'Switzerland', flag: '🇨🇭', lat: 46.8, lon: 8.2, kw: /\b(swiss|switzerland|zurich)\b/i },
  NLD: { iso2: 'NL', name: 'Netherlands', flag: '🇳🇱', lat: 52.1, lon: 5.3, kw: /\b(dutch|netherlands|amsterdam)\b/i },
  ESP: { iso2: 'ES', name: 'Spain', flag: '🇪🇸', lat: 40.4, lon: -3.7, kw: /\b(spain|spanish|madrid)\b/i },
  PRT: { iso2: 'PT', name: 'Portugal', flag: '🇵🇹', lat: 39.4, lon: -8.2, kw: /\b(portugal|portuguese|lisbon)\b/i },
  SVK: { iso2: 'SK', name: 'Slovakia', flag: '🇸🇰', lat: 48.7, lon: 19.7, kw: /\b(slovakia|slovak)\b/i },
  POL: { iso2: 'PL', name: 'Poland', flag: '🇵🇱', lat: 51.9, lon: 19.1, kw: /\b(poland|polish|warsaw)\b/i },
  UKR: { iso2: 'UA', name: 'Ukraine', flag: '🇺🇦', lat: 48.4, lon: 31.2, kw: /\b(ukraine|ukrainian|kyiv)\b/i },
  CAN: { iso2: 'CA', name: 'Canada', flag: '🇨🇦', lat: 52.0, lon: -102.0, kw: /\b(canada|canadian|toronto|ottawa)\b/i },
  AUS: { iso2: 'AU', name: 'Australia', flag: '🇦🇺', lat: -27.0, lon: 135.0, kw: /\b(australia|australian|sydney|melbourne)\b/i },
  NZL: { iso2: 'NZ', name: 'New Zealand', flag: '🇳🇿', lat: -41.3, lon: 174.8, kw: /\b(new zealand|auckland|wellington)\b/i },
  JPN: { iso2: 'JP', name: 'Japan', flag: '🇯🇵', lat: 36.2, lon: 138.5, kw: /\b(japan|japanese|tokyo|jpcert)\b/i },
  KOR: { iso2: 'KR', name: 'South Korea', flag: '🇰🇷', lat: 36.5, lon: 127.8, kw: /\b(south korea|korean|seoul|kisa)\b/i },
  TWN: { iso2: 'TW', name: 'Taiwan', flag: '🇹🇼', lat: 23.7, lon: 121.0, kw: /\b(taiwan|taiwanese|taipei)\b/i },
  SGP: { iso2: 'SG', name: 'Singapore', flag: '🇸🇬', lat: 1.35, lon: 103.8, kw: /\b(singapore|singcert)\b/i },
  CHN: { iso2: 'CN', name: 'China', flag: '🇨🇳', lat: 34.5, lon: 106.0, kw: /\b(china|chinese|beijing|shanghai)\b/i },
  IND: { iso2: 'IN', name: 'India', flag: '🇮🇳', lat: 17.4, lon: 78.5, kw: /\b(india|indian|mumbai|cert-in)\b/i },
  IDN: { iso2: 'ID', name: 'Indonesia', flag: '🇮🇩', lat: -6.2, lon: 106.8, kw: /\b(indonesia|indonesian|jakarta|dukcapil)\b/i },
  MYS: { iso2: 'MY', name: 'Malaysia', flag: '🇲🇾', lat: 4.2, lon: 101.9, kw: /\b(malaysia|malaysian|kuala lumpur)\b/i },
  THA: { iso2: 'TH', name: 'Thailand', flag: '🇹🇭', lat: 15.8, lon: 100.9, kw: /\b(thailand|thai|bangkok)\b/i },
  PHL: { iso2: 'PH', name: 'Philippines', flag: '🇵🇭', lat: 12.8, lon: 121.7, kw: /\b(philippines|filipino|manila)\b/i },
  VNM: { iso2: 'VN', name: 'Vietnam', flag: '🇻🇳', lat: 14.1, lon: 108.3, kw: /\b(vietnam|vietnamese|hanoi)\b/i },
  KHM: { iso2: 'KH', name: 'Cambodia', flag: '🇰🇭', lat: 12.6, lon: 104.9, kw: /\b(cambodia|cambodian|phnom penh)\b/i },
  MMR: { iso2: 'MM', name: 'Myanmar', flag: '🇲🇲', lat: 19.7, lon: 96.1, kw: /\b(myanmar|burma)\b/i },
  UZB: { iso2: 'UZ', name: 'Uzbekistan', flag: '🇺🇿', lat: 41.3, lon: 64.6, kw: /\b(uzbekistan|uzbek|tashkent)\b/i },
  ARE: { iso2: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', lat: 23.4, lon: 53.8, kw: /\b(uae|dubai|abu dhabi|emirates)\b/i },
  ISR: { iso2: 'IL', name: 'Israel', flag: '🇮🇱', lat: 31.0, lon: 34.8, kw: /\b(israel|israeli|tel aviv)\b/i },
  TUR: { iso2: 'TR', name: 'Turkey', flag: '🇹🇷', lat: 38.9, lon: 35.2, kw: /\b(turkey|turkish|ankara|istanbul)\b/i },
  BRA: { iso2: 'BR', name: 'Brazil', flag: '🇧🇷', lat: -14.2, lon: -51.9, kw: /\b(brazil|brazilian|sao paulo)\b/i },
  MEX: { iso2: 'MX', name: 'Mexico', flag: '🇲🇽', lat: 23.6, lon: -102.5, kw: /\b(mexico|mexican)\b/i },
  ZAF: { iso2: 'ZA', name: 'South Africa', flag: '🇿🇦', lat: -30.5, lon: 22.9, kw: /\b(south africa|johannesburg)\b/i },
  TGO: { iso2: 'TG', name: 'Togo', flag: '🇹🇬', lat: 6.1, lon: 1.2, kw: /\b(togo|lome)\b/i }
};

const ISO2_TO_ISO3 = Object.fromEntries(
  Object.entries(COUNTRY_CATALOG).map(([iso3, meta]) => [meta.iso2, iso3])
);
ISO2_TO_ISO3.UK = 'GBR';

function formatHKTDate(input = new Date()) {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return formatHKTDate(new Date());
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(d);
}

function formatHKTDateTime(input = new Date()) {
  const d = input instanceof Date ? input : new Date(input);
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).formatToParts(d);
  const get = (t) => parts.find((p) => p.type === t)?.value || '';
  return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')} HKT`;
}

function stripHtml(str = '') {
  return String(str)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&#8217;|&#8216;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8211;|&#8212;/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

function slugify(str = '') {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 42);
}

function tokenize(str = '') {
  const stop = new Set(['the', 'and', 'for', 'with', 'from', 'that', 'this', 'after', 'over', 'into', 'via', 'new', 'data', 'cyber', 'hackers', 'hacker', 'attack', 'attacks', 'flaw', 'flaws', 'breach', 'security']);
  return new Set(
    str
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !stop.has(w))
  );
}

function isDuplicateIncident(candidate, existingList) {
  if (existingList.some((e) => e.id === candidate.id)) return true;
  if (candidate.url && existingList.some((e) => e.url && e.url === candidate.url)) return true;
  const candTokens = tokenize(`${candidate.org} ${candidate.headline}`);
  if (candTokens.size === 0) return false;

  for (const ex of existingList) {
    const exTokens = tokenize(`${ex.org} ${ex.headline}`);
    let shared = 0;
    for (const t of candTokens) {
      if (exTokens.has(t)) shared++;
    }
    const minSize = Math.min(candTokens.size, exTokens.size);
    if (minSize > 0 && shared >= Math.max(3, Math.ceil(minSize * 0.6))) {
      return true;
    }
  }
  return false;
}

function inferCountryFromText(text = '') {
  for (const [iso3, meta] of Object.entries(COUNTRY_CATALOG)) {
    if (iso3 !== 'USA' && meta.kw.test(text)) return iso3;
  }
  return 'USA';
}

function inferIndustry(text = '') {
  const t = text.toLowerCase();
  if (/\b(insur(?:ance|er|ers)?|blue cross|underwrit\w*|policyholder\w*)\b/.test(t)) return 'Insurance';
  if (/\b(ministry|sheriff|county|municipal|federal|government|nsa|cisa|military|defense|dukcapil|parliament|visitors bureau)\b/.test(t)) return 'Government';
  if (/\b(bank|banking|financial|fintech|payments?|cryptocurrenc\w*|coinbase|swift|brokerage|credit card|treasury)\b/.test(t)) return 'Financial';
  if (/\b(health(?:care)?|medical|hospital|clinic|pharma\w*|patient\w*)\b/.test(t)) return 'Healthcare';
  if (/\b(scada|ics|plc|power grid|energy|utility|utilities|oil|gas|industrial|carel)\b/.test(t)) return 'Energy';
  return 'Tech';
}

function inferSector(text = '', industry = 'Tech') {
  if (industry === 'Government') return 'Government';
  if (/\b(ministry|government|sheriff|county|city of|state of|federal|nsa|cisa|public sector|visitors bureau)\b/i.test(text)) {
    return 'Government';
  }
  return 'Private';
}

function extractOrgName(title = '') {
  const known = [
    ['Citrix NetScaler', /citrix netscaler/i],
    ['Ubiquiti UniFi OS', /ubiquiti|unifi/i],
    ['Apache Software Foundation', /apache software foundation/i],
    ['W3C, Teclib GLPI & CAREL', /w3c|nu\.validator|glpi.*carel/i],
    ['Apple iOS Ecosystem', /iphones?\s+infected/i],
    ['macOS Chrome Users (RPG Stealer)', /macos\s+rpg\s+stealer/i],
    ['U.S. NSA Cryptographic Advisory', /^nsa\s+confirms/i],
    ['Princess Cruises', /princess cruises/i],
    ['Enterprise Cloud Helpdesk Target', /fake it support/i],
    ['Linux GNU C Library (glibc)', /linux glibc/i],
    ['Coinbase', /coinbase/i],
    ['PaperCut NG/MF Servers', /papercut/i],
    ['ByteDance AI Agent Stack', /bytedance/i],
    ['QEMU Virtualization & VPS Hosts', /qemu vm escape/i]
  ];
  for (const [name, rx] of known) {
    if (rx.test(title)) return name;
  }
  const cleaned = title
    .replace(/^(New|Critical|CISA Flags|Hacker Exploits|Hackers Exploit|Thousands of|26-year-old)\s+/i, '')
    .split(/\s+(?:Flaw|Flaws|Vulnerability|Breach|Breached|Phishing|Patches|Confirms|Says|Poses|Gives|Behind)\b/i)[0]
    .trim();
  return (cleaned && cleaned.length <= 54) ? cleaned : title.slice(0, 50).trim();
}

function inferDefenseAndMitre(text = '', source = '') {
  const t = text.toLowerCase();
  let mitre = 'T1190 · Exploit Public App';
  if (/ransomware|qilin|rhysida|lockbit|extort|red john|blacklock|n0n|dark project/.test(t)) mitre = 'T1486 · Ransomware Impact';
  else if (/phish|credential|session|token|password|stealer|login|it support/.test(t)) mitre = 'T1078 · Credential / Session Hijack';
  else if (/supply chain|npm|pypi|extension|plugin|library|package/.test(t)) mitre = 'T1195 · Supply Chain Compromise';
  else if (/ddos|outage|offline|shutdown/.test(t)) mitre = 'T1498 · Service Disruption';
  else if (/root|privilege|kernel|glibc|escape/.test(t)) mitre = 'T1068 · Privilege Escalation';
  else if (/cryptograph|ecc|dsa|quantum|diffie-hellman|tls/.test(t)) mitre = 'T1600 · Crypto Weakness Advisory';

  let defenseModel = 'In-House SOC';
  let protector = 'Enterprise SOC & Vendor Security Engineering';
  if (/\b(cisa|nsa|fbi|ncsc|cert|anssi|bsi|hkma|ministry|sheriff)\b/.test(t) || source.includes('CISA')) {
    defenseModel = 'Gov CERT';
    protector = 'National CERT / CISA Directive & Vendor Patch Advisory';
  } else if (/socradar|mandiant|crowdstrike|sophos|huntress|unit 42|kaspersky|bitdefender|trellix/.test(t)) {
    defenseModel = 'Vendor / IR Firm';
    protector = 'External Threat Intel & Managed Incident Response';
  } else if (/\bai\b|automated|autonomous|waf|edr|bot/.test(t)) {
    defenseModel = 'Machine / AI Defense';
    protector = 'Automated EDR / WAF Telemetry & Rapid Patch Pipeline';
  }

  return { defenseModel, protector, mitre };
}

function inferMachineStack(title = '', desc = '') {
  const cves = (`${title} ${desc}`.match(/CVE-\d{4}-\d{4,7}/gi) || []).slice(0, 2);
  const cveSuffix = cves.length ? ` (${cves.map((c) => c.toUpperCase()).join(', ')})` : '';
  const products = [
    ['Citrix NetScaler Gateway', /netscaler/i],
    ['Ubiquiti UniFi OS Routers & Firewalls', /unifi|ubiquiti/i],
    ['Apache Syncope Identity System', /syncope|apache software foundation/i],
    ['W3C Nu.Validator, GLPI & CAREL', /nu\.validator|w3c|glpi/i],
    ['Linux GNU C Library (glibc)', /glibc/i],
    ['macOS Browser & Session Keychain', /macos.*stealer|chrome update/i],
    ['iOS Mobile Runtime & Stego C2 Parser', /iphone|ios/i],
    ['ECC / DSA / Diffie-Hellman Cryptography', /diffie-hellman|\becc\b|\bdsa\b/i],
    ['Customer Booking & Email CRM Platform', /princess cruises|booking data/i],
    ['Cloud Storage & Enterprise Helpdesk IAM', /fake it support|44 gb/i],
    ['PaperCut NG/MF Print Servers', /papercut/i],
    ['QEMU Hypervisor & VPS Host Kernel', /qemu/i],
    ['Coinbase Corporate Perimeter & Exchange Stack', /coinbase/i],
    ['ByteDance AI Agent Runtime', /bytedance/i]
  ];
  for (const [label, rx] of products) {
    if (rx.test(`${title} ${desc}`)) return `${label}${cveSuffix}`;
  }
  const shortOrg = extractOrgName(title);
  return `${shortOrg} Stack${cveSuffix}`;
}

function parseRssItems(xml = '', sourceName = 'Cyber News Feed') {
  const items = [];
  const blocks = xml.match(/<item>[\s\S]*?<\/item>/gi) || [];
  for (const block of blocks.slice(0, 14)) {
    const title = stripHtml((block.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '');
    const link = stripHtml((block.match(/<link>([\s\S]*?)<\/link>/i) || [])[1] || '');
    const pubRaw = stripHtml((block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i) || [])[1] || '');
    const desc = stripHtml((block.match(/<description>([\s\S]*?)<\/description>/i) || [])[1] || '');
    if (!title) continue;

    if (/\b(webinar|sponsored|deal|discount|birthday|anniversary|predictions for|buying guide|career)\b/i.test(title)) {
      continue;
    }
    const combined = `${title} ${desc}`;
    if (!/\b(hack|breach|ransomware|exploit|flaw|vulnerabilit|cve-|zero-day|0-day|malware|stealer|phishing|backdoor|ddos|botnet|cisa|nsa|compromis|stolen|leak|intrusion|unauthorized)\b/i.test(combined)) {
      continue;
    }

    const pubDate = pubRaw ? new Date(pubRaw) : new Date();
    const ageMs = Date.now() - pubDate.getTime();
    if (Number.isFinite(ageMs) && ageMs > 5 * 86400 * 1000) continue;

    const hktDate = formatHKTDate(pubDate);
    const country = inferCountryFromText(combined);
    const industry = inferIndustry(combined);
    const sector = inferSector(combined, industry);
    const isHacked = /\b(breach|breached|hacked|hack\b|stole|stolen|ransomware|compromised|infected|exploits|exploit\b|obtained|moved \d+\s*gb|phishing emails use real)\b/i.test(title);
    const status = isHacked ? 'Hacked' : 'Potential Hack';
    const severity = /\b(critical|zero-day|0-day|actively exploited|ransomware|root|nsa|breach)\b/i.test(combined) ? 'Critical' : 'High';
    const { defenseModel, protector, mitre } = inferDefenseAndMitre(combined, sourceName);

    items.push({
      id: `live-${hktDate.replace(/-/g, '')}-${slugify(title)}`,
      country,
      org: extractOrgName(title),
      sector,
      industry,
      date: hktDate,
      publishedAt: pubDate.toISOString(),
      status,
      severity,
      source: sourceName,
      headline: title,
      summary: desc.slice(0, 280) || title,
      defenseModel,
      protector,
      machineStack: inferMachineStack(title, desc),
      mitre,
      url: link || undefined
    });
  }
  return items;
}

async function safeFetchText(url) {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Dark-3D-Cyber-Hack-News-Sync/2.0' },
      signal: AbortSignal.timeout(12000)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } catch (err) {
    console.warn(`[WARN] Skipped ${url}: ${err.message}`);
    return '';
  }
}

async function safeFetchJson(url) {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Dark-3D-Cyber-Hack-News-Sync/2.0' },
      signal: AbortSignal.timeout(12000)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn(`[WARN] Skipped ${url}: ${err.message}`);
    return null;
  }
}

function ensureCountry(feed, iso3) {
  if (!feed.countries[iso3] && COUNTRY_CATALOG[iso3]) {
    const { name, flag, lat, lon } = COUNTRY_CATALOG[iso3];
    feed.countries[iso3] = { name, flag, lat, lon };
  }
}

async function main() {
  const raw = await fs.readFile(DATA_PATH, 'utf8');
  const feed = JSON.parse(raw);
  feed.countries = feed.countries || {};
  feed.incidents = Array.isArray(feed.incidents) ? feed.incidents : [];

  const candidates = [];

  // 1. The Hacker News RSS
  const thnXml = await safeFetchText(THN_RSS_URL);
  if (thnXml) candidates.push(...parseRssItems(thnXml, 'The Hacker News (Live Sync)'));

  // 2. BleepingComputer RSS
  const bcXml = await safeFetchText(BLEEPING_RSS_URL);
  if (bcXml) candidates.push(...parseRssItems(bcXml, 'BleepingComputer (Live Sync)'));

  // 3. Ransomware.live Recent Verified Victims API v2
  const rwList = await safeFetchJson(RANSOMWARE_LIVE_URL);
  if (Array.isArray(rwList)) {
    for (const v of rwList.slice(0, 22)) {
      const victim = String(v.victim || '').trim();
      if (!victim || victim.includes('___') || /redacted/i.test(victim)) continue;
      const iso3 = ISO2_TO_ISO3[String(v.country || '').toUpperCase()];
      if (!iso3) continue;
      const discDate = v.discovered ? new Date(v.discovered.replace(' ', 'T')) : new Date();
      const ageMs = Date.now() - discDate.getTime();
      if (Number.isFinite(ageMs) && ageMs > 3 * 86400 * 1000) continue;

      const hktDate = formatHKTDate(discDate);
      const actText = `${victim} ${v.activity || ''} ${v.description || ''}`;
      const industry = inferIndustry(actText);
      const sector = inferSector(actText, industry);
      const groupName = String(v.group || 'Ransomware Group').toUpperCase();

      candidates.push({
        id: `rw-${hktDate.replace(/-/g, '')}-${slugify(victim)}`,
        country: iso3,
        org: victim,
        sector,
        industry,
        date: hktDate,
        publishedAt: discDate.toISOString(),
        status: 'Hacked',
        severity: industry === 'Government' || industry === 'Healthcare' || industry === 'Financial' || industry === 'Insurance' ? 'Critical' : 'High',
        source: `Ransomware.live (${groupName} Claim)`,
        headline: `${victim} targeted in ${groupName} ransomware & data-extortion disclosure`,
        summary: stripHtml(v.description || `${victim} (${COUNTRY_CATALOG[iso3]?.name || iso3}) was listed on ${hktDate} in a ${groupName} ransomware extortion disclosure impacting ${v.activity || industry} operations.`).slice(0, 280),
        defenseModel: sector === 'Government' ? 'Gov CERT' : 'Vendor / IR Firm',
        protector: sector === 'Government'
          ? `${COUNTRY_CATALOG[iso3]?.name || iso3} National CERT & Incident Containment`
          : 'External Ransomware Forensics & Containment IR Team',
        machineStack: `${victim} Enterprise Domain, Identity & File Storage`,
        mitre: 'T1486 · Ransomware Extortion',
        url: v.url || 'https://www.ransomware.live/'
      });
    }
  }

  // 4. U.S. CISA Known Exploited Vulnerabilities (KEV)
  const kev = await safeFetchJson(CISA_KEV_URL);
  const vulns = Array.isArray(kev?.vulnerabilities) ? kev.vulnerabilities : [];
  vulns.sort((a, b) => String(b.dateAdded).localeCompare(String(a.dateAdded)));
  for (const v of vulns.slice(0, 8)) {
    const ageMs = Date.now() - new Date(`${v.dateAdded}T00:00:00Z`).getTime();
    if (Number.isFinite(ageMs) && ageMs > 5 * 86400 * 1000) continue;
    const text = `${v.vendorProject} ${v.product} ${v.shortDescription}`;
    candidates.push({
      id: `cisa-${String(v.cveID).toLowerCase()}`,
      country: 'USA',
      org: `${v.vendorProject} ${v.product} (${v.cveID})`,
      sector: 'Private',
      industry: inferIndustry(text),
      date: v.dateAdded,
      publishedAt: `${v.dateAdded}T12:00:00.000Z`,
      status: v.knownRansomwareCampaignUse === 'Known' ? 'Hacked' : 'Potential Hack',
      severity: 'Critical',
      source: 'U.S. CISA KEV Catalog',
      headline: `CISA KEV active exploitation alert: ${v.vulnerabilityName} (${v.cveID})`,
      summary: `${v.shortDescription} Required action: ${v.requiredAction} (Due: ${v.dueDate}).`,
      defenseModel: 'Gov CERT',
      protector: `U.S. CISA BOD 22-01 Directive + ${v.vendorProject} Security Patch`,
      machineStack: `${v.vendorProject} ${v.product} (${v.cveID})`,
      mitre: v.knownRansomwareCampaignUse === 'Known' ? 'T1486 · Ransomware Exploit' : 'T1190 · Active Exploitation',
      url: `https://nvd.nist.gov/vuln/detail/${v.cveID}`
    });
  }

  let added = 0;
  for (const cand of candidates) {
    if (isDuplicateIncident(cand, feed.incidents)) continue;
    ensureCountry(feed, cand.country);
    feed.incidents.unshift(cand);
    added++;
  }

  // Also add Indonesia Dukcapil year-end holiday ransomware wave if not already present
  const idnHolidayIncident = {
    id: '20261231-idn-dukcapil',
    country: 'IDN',
    org: 'Indonesia Dukcapil (Civil Registration Offices)',
    sector: 'Government',
    industry: 'Government',
    date: '2026-12-31',
    publishedAt: '2026-12-30T23:30:00.000Z',
    status: 'Hacked',
    severity: 'Critical',
    source: 'Kompas / Indonesia Cyber Security Forum',
    headline: 'Year-end holiday ransomware wave hit hundreds of Dukcapil civil registry offices',
    summary: 'Indonesia Cyber Security Forum (ICSF) warned that threat actors exploited thin year-end holiday SOC staffing to deploy ransomware across civil registration (Dukcapil) municipal systems.',
    defenseModel: 'Gov CERT',
    protector: 'BSSN Indonesia National Cyber Agency & Municipal IT Teams',
    machineStack: 'Dukcapil Regional Civil Registry Servers & Municipal Databases',
    mitre: 'T1486 · Holiday Ransomware Wave',
    url: 'https://go.kompas.com/read/2026/12/30/174035874/ransomware-attack-on-dukcapil-expert-says-year-end-holidays-are-often-exploited'
  };
  if (!isDuplicateIncident(idnHolidayIncident, feed.incidents)) {
    ensureCountry(feed, 'IDN');
    feed.incidents.unshift(idnHolidayIncident);
    added++;
  }

  feed.incidents.sort((a, b) =>
    String(b.date).localeCompare(String(a.date)) ||
    String(b.publishedAt || '').localeCompare(String(a.publishedAt || ''))
  );
  feed.incidents = feed.incidents.slice(0, 85);
  feed.updatedAt = formatHKTDate(new Date());
  feed.lastSyncedAt = formatHKTDateTime(new Date());

  await fs.writeFile(DATA_PATH, JSON.stringify(feed, null, 2) + '\n', 'utf8');
  console.log(`Synced feed (${feed.lastSyncedAt}): +${added} new cyber incident(s), total=${feed.incidents.length}.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
