# DD-Page

Dieses Repository enthält zwei Hauptbereiche:

1. `page.html` - eine statische Webseite für eine Hochzeitseinladung / Eventseite.
2. `verein-app/` - eine kleine Vereinsverwaltungs-App mit Backend und Frontend.

## Projektstruktur

- `page.html`: Statische HTML-Datei mit Stildefinitionen und Layout für eine Eventseite.
- `qr-code.png`: Ein verknüpftes Bild, möglicherweise für QR-Code-Verwendung.
- `verein-app/`
  - `package.json`: Node.js-Projektdefinition und Startskripte.
  - `server.js`: Express-basiertes Backend mit einfachen JSON-Datei-APIs.
  - `style.css`: CSS-Datei für das Dashboard-Frontend.
  - `public/`
    - `index.html`: Dashboard-Benutzeroberfläche.
    - `app.js`: Frontend-Logik für Login, CRUD und Tab-Navigation.
  - `data/`: JSON-Dateien als lokale Datenbank für Ressourcen wie `checkliste`, `mitglieder`, `finanzen`, `aufgaben`, `social`.
  - `.env.example`: Beispiel für Umgebungsvariablen.

## Verein-App - Schnellstart

1. Öffne ein Terminal im Ordner `verein-app/`.
2. Installiere die Abhängigkeiten:
   ```bash
   npm install
   ```
3. Erstelle eine `.env`-Datei basierend auf `.env.example` und setze ein sicheres Passwort:
   ```bash
   cp .env.example .env
   ```
4. Starte die App:
   ```bash
   npm start
   ```
5. Öffne den Browser unter:
   ```
   http://localhost:3000
   ```

## Hinweise zur Vereins-App

- Das Backend verwendet `express`, `cors`, `dotenv` und `uuid`.
- Authentifizierung erfolgt über den Header `x-vorstand-key`.
- Daten werden in JSON-Dateien unter `verein-app/data/` gespeichert.
- Standard-Ressourcen: `checkliste`, `mitglieder`, `finanzen`, `aufgaben`, `social`.

## Weiteres

- Wenn du die statische Seite `page.html` bearbeiten möchtest, öffne die Datei direkt im Browser.
- Die Vereins-App eignet sich gut als Prototyp für einen einfachen Vereins-Workflow.
- Für echte Nutzung sollten Passwort-Sicherheit, HTTPS und eine richtige Datenbank ergänzt werden.

## Aktueller Status

### Erledigt
- `page.html` ist als statische Event-/Wedding-Seite vorhanden.
- `verein-app/` enthält ein lauffähiges Node.js-Projekt mit `server.js`, `package.json`, `public/index.html` und `public/app.js`.
- Das Backend bietet CRUD-APIs für `checkliste`, `mitglieder`, `finanzen`, `aufgaben` und `social`.
- Daten werden lokal in `verein-app/data/*.json` gespeichert.
- Die App hat ein einfaches Login über `x-vorstand-key` und initialisiert eine Checkliste automatisch.

### Nötig / noch fertig zu machen
- Erstelle in `verein-app/` eine `.env`-Datei aus `.env.example`.
- Setze ein sicheres `VORSTAND_KEY` in `.env`.
- Führe im Ordner `verein-app/` `npm install` und `npm start` aus.
- Teste den Login und alle Dashboard-Funktionen (Checkliste, Mitglieder, Finanzen, Aufgaben, Social).
- Prüfe, ob Dateien unter `verein-app/data/` korrekt gespeichert werden.

### Was danach kommt
1. Sicherheitsverbesserung: HTTPS, besseres Auth-System und keine einfache Schlüsselweitergabe.
2. Persistenz: Auf eine echte Datenbank umsteigen statt JSON-Dateien.
3. UI/UX: Responsives Design, Rollenverwaltung, bessere Fehlermeldungen.
4. Deployment: App auf einem Server oder in der Cloud hosten.

## Was kommt als Nächstes?

1. `README.md` prüfen und das Repository versionieren (z.B. Git-Commit).
2. Für die Vereins-App:
   - `.env` anlegen und ein sicheres `VORSTAND_KEY` setzen.
   - `npm install` ausführen und `npm start` testen.
   - Die Login-Funktion und die JSON-Daten in `data/` ausprobieren.
3. Optional: Benutzerfreundlicheres Login und mehr Rollen einbauen.
4. Optional: Daten in einer richtigen Datenbank speichern, statt JSON-Dateien.
5. Optional: Das Dashboard responsive machen und neue Bereiche wie Termine oder Dokumente ergänzen.
