// =============================================================
//  Wiwang Law – Google-Brücke (Google Apps Script)
//
//  Legt im Google-Konto der Kanzlei Google Docs an. Die Website
//  (Edge Function "google-docs") schickt Titel und fertigen Text
//  (HTML) hierher, das Skript macht daraus ein Google Doc, legt es
//  in den Ordner "Wiwang Law – Dokumente" (je Akte ein Unterordner),
//  gibt es per Link frei und schickt den Link zurück.
//
//  EINRICHTEN (einmalig, Anleitung siehe README → "Google Docs"):
//    1. script.google.com → Neues Projekt → diesen Code komplett einfügen
//    2. Oben in der Liste die Funktion "einrichten" wählen → Ausführen →
//       Zugriff erlauben → im Protokoll steht das Passwort
//    3. Bereitstellen → Neue Bereitstellung → Web-App
//       (Ausführen als: Ich, Zugriff: Jeder) → URL kopieren
//    4. URL und Passwort in Supabase als Secrets eintragen:
//       GOOGLE_BRUECKE_URL und GOOGLE_BRUECKE_PASSWORT
// =============================================================

// Wer mit dem Link was darf: "bearbeiten", "lesen" oder "privat" (nur das Kanzlei-Konto)
const LINK_RECHT = "bearbeiten";
// Hauptordner in Google Drive (wird automatisch angelegt)
const ORDNER_NAME = "Wiwang Law – Dokumente";

// Einmal von Hand ausführen: erlaubt den Zugriff und erzeugt das Passwort
function einrichten() {
  const props = PropertiesService.getScriptProperties();
  let pw = props.getProperty("PASSWORT");
  if (!pw) {
    pw = Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, "");
    props.setProperty("PASSWORT", pw);
  }
  hauptordner_(); // prüft gleich den Zugriff auf Drive
  // Zugriff auf UrlFetch anstoßen, damit Google alle Rechte auf einmal abfragt
  UrlFetchApp.getRequest("https://www.googleapis.com/drive/v3/about");
  Logger.log("Fertig eingerichtet.");
  Logger.log("GOOGLE_BRUECKE_PASSWORT = " + pw);
}

// Aufruf im Browser: zeigt nur, dass die Brücke läuft
function doGet() {
  return ContentService.createTextOutput("Die Google-Brücke von Wiwang Law läuft.");
}

function doPost(e) {
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const pw = PropertiesService.getScriptProperties().getProperty("PASSWORT");
    if (!pw) return json_({ fehler: "Die Brücke ist noch nicht eingerichtet (Funktion „einrichten“ ausführen)." });
    if (String(d.passwort || "") !== pw) return json_({ fehler: "Falsches Passwort." });
    if (d.test) return json_({ ok: true });

    const titel = String(d.titel || "Dokument").replace(/\s+/g, " ").trim().slice(0, 200) || "Dokument";
    const inhalt = String(d.html || "");
    if (!inhalt.trim()) return json_({ fehler: "Kein Inhalt." });
    const ordner = d.unterordner ? unterordner_(hauptordner_(), String(d.unterordner).slice(0, 100)) : hauptordner_();

    // HTML hochladen und dabei in ein Google Doc umwandeln
    const grenze = "wiwang" + Date.now();
    const meta = { name: titel, mimeType: "application/vnd.google-apps.document", parents: [ordner.getId()] };
    const body = "--" + grenze + "\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n" + JSON.stringify(meta) +
      "\r\n--" + grenze + "\r\nContent-Type: text/html; charset=UTF-8\r\n\r\n" + inhalt + "\r\n--" + grenze + "--";
    const res = UrlFetchApp.fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink", {
      method: "post",
      contentType: "multipart/related; boundary=" + grenze,
      payload: Utilities.newBlob(body).getBytes(),
      headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() },
      muteHttpExceptions: true,
    });
    if (res.getResponseCode() >= 300) return json_({ fehler: "Google Drive: " + res.getContentText().slice(0, 300) });
    const datei = JSON.parse(res.getContentText());

    if (LINK_RECHT !== "privat") {
      DriveApp.getFileById(datei.id).setSharing(DriveApp.Access.ANYONE_WITH_LINK,
        LINK_RECHT === "lesen" ? DriveApp.Permission.VIEW : DriveApp.Permission.EDIT);
    }
    return json_({ ok: true, id: datei.id, url: datei.webViewLink || ("https://docs.google.com/document/d/" + datei.id + "/edit") });
  } catch (err) {
    return json_({ fehler: String(err && err.message || err).slice(0, 300) });
  }
}

function hauptordner_() {
  const it = DriveApp.getFoldersByName(ORDNER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(ORDNER_NAME);
}

function unterordner_(eltern, name) {
  const sauber = name.replace(/[\\/]/g, "-").trim();
  if (!sauber) return eltern;
  const it = eltern.getFoldersByName(sauber);
  return it.hasNext() ? it.next() : eltern.createFolder(sauber);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
