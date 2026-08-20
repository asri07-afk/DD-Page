require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;
const VORSTAND_KEY = process.env.VORSTAND_KEY || 'changeme';
const DATA_DIR = path.join(__dirname, 'data');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---------- Hilfsfunktionen: dateibasierte "Datenbank" ----------
// Jede Ressource lebt in einer eigenen JSON-Datei unter /data.
// Für den Umstieg auf eine echte Datenbank (Postgres, SQLite, etc.)
// müsst ihr nur readData/writeData ersetzen — der Rest bleibt gleich.

function filePath(resource) {
  return path.join(DATA_DIR, `${resource}.json`);
}

function readData(resource) {
  const fp = filePath(resource);
  if (!fs.existsSync(fp)) return [];
  try {
    return JSON.parse(fs.readFileSync(fp, 'utf-8'));
  } catch (e) {
    console.error(`Fehler beim Lesen von ${resource}:`, e);
    return [];
  }
}

function writeData(resource, data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(filePath(resource), JSON.stringify(data, null, 2));
}

const DEFAULT_CHECKLISTE = [
  "Mindestens 7 Gründungsmitglieder finden",
  "Vereinszweck festlegen und Satzung entwerfen (Mindestangaben nach §§57-60 BGB)",
  "Gründungsversammlung einberufen und Protokoll erstellen",
  "Vorstand wählen (mindestens 1 Vorsitzende/r)",
  "Satzung durch die Mitgliederversammlung beschließen lassen",
  "Anmeldung beim Vereinsregister vorbereiten (notarielle Beglaubigung der Anmeldung)",
  "Eintragung ins Vereinsregister abwarten (Zusatz e.V.)",
  "Steuerliche Erfassung beim Finanzamt (Fragebogen zur steuerlichen Erfassung)",
  "Antrag auf Gemeinnützigkeit stellen, falls gewünscht (§52 AO)",
  "Vereinskonto bei einer Bank eröffnen",
  "Haftpflichtversicherung für Verein und Vorstand abschließen",
  "Datenschutzkonzept (DSGVO) für Mitgliederdaten erstellen",
  "Impressum und Kontaktdaten veröffentlichen",
  "Beitragsordnung und Mitgliedsbeiträge festlegen"
].map(text => ({ id: uuidv4(), text, done: false }));

function ensureSeeded() {
  if (!fs.existsSync(filePath('checkliste'))) {
    writeData('checkliste', DEFAULT_CHECKLISTE);
  }
  ['mitglieder', 'finanzen', 'aufgaben', 'social'].forEach(r => {
    if (!fs.existsSync(filePath(r))) writeData(r, []);
  });
}
ensureSeeded();

// ---------- Einfache Passwort-Absicherung ----------
// Das ist bewusst simpel gehalten (ein geteiltes Passwort für den Vorstand).
// Für mehr Sicherheit: HTTPS via Reverse-Proxy (z.B. Caddy/nginx) einsetzen
// und bei Bedarf auf echte Benutzerkonten mit gehashten Passwörtern umstellen.
function requireAuth(req, res, next) {
  const key = req.header('x-vorstand-key');
  if (key !== VORSTAND_KEY) {
    return res.status(401).json({ error: 'Nicht autorisiert' });
  }
  next();
}

app.post('/api/login', (req, res) => {
  const { key } = req.body;
  if (key === VORSTAND_KEY) return res.json({ ok: true });
  res.status(401).json({ ok: false });
});

// ---------- Generische CRUD-Routen für alle Ressourcen ----------
const RESOURCES = ['checkliste', 'mitglieder', 'finanzen', 'aufgaben', 'social'];

RESOURCES.forEach(resource => {
  app.get(`/api/${resource}`, requireAuth, (req, res) => {
    res.json(readData(resource));
  });

  app.post(`/api/${resource}`, requireAuth, (req, res) => {
    const items = readData(resource);
    const newItem = { id: uuidv4(), ...req.body };
    items.push(newItem);
    writeData(resource, items);
    res.status(201).json(newItem);
  });

  app.patch(`/api/${resource}/:id`, requireAuth, (req, res) => {
    const items = readData(resource);
    const idx = items.findIndex(i => i.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Nicht gefunden' });
    items[idx] = { ...items[idx], ...req.body };
    writeData(resource, items);
    res.json(items[idx]);
  });

  app.delete(`/api/${resource}/:id`, requireAuth, (req, res) => {
    let items = readData(resource);
    items = items.filter(i => i.id !== req.params.id);
    writeData(resource, items);
    res.status(204).end();
  });
});

app.listen(PORT, () => {
  console.log(`Ingoma z'iwacu Verwaltung läuft auf http://localhost:${PORT}`);
  if (VORSTAND_KEY === 'changeme') {
    console.warn('WARNUNG: Bitte VORSTAND_KEY in .env setzen, bevor ihr live geht!');
  }
});
