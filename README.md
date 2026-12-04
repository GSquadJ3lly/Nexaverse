# Nexaverse
Nexaverse 2.0

## Current release: 0.1.87

[Download NEXAVERSE](https://github.com/NEXARYSE/nexaverse-sony-edition/releases/latest) · [0.1.87 notes](releases/0.1.87/release-notes.md)

The GTA VI entry uses the experimental NEXA GTA hardware runtime. Link your supported local Xbox executable and assets to enable Play. Shader/pipeline preparation has a logo-colored percentage bar; gameplay launches borderless and F3 opens settings. World rendering and performance are still incomplete; this is not a fully playable GTA VI release. Runtime source, portable files and license notices accompany the release.

# NEXAVERSE Sony Edition

Source code for the NEXAVERSE desktop launcher and its community-service worker.

## Included

- Electron main-process, preload, and renderer source
- Launcher game catalogue, trophy mappings, Steam sync, Discord linking, updates, and runtime adapters
- Cloudflare community-service worker source and tests

## Deliberately excluded

This repository does not distribute game files, game images, videos, emulator binaries, firmware, keys, user data, credentials, build outputs, or `node_modules`.

## Development

Use a current Windows installation of Node.js and Electron. Install the project dependencies, then run the launcher through Electron. Release packaging additionally requires the Windows Electron build toolchain and the locally supplied runtime resources referenced by the packaging configuration.

`services.example.json` is the deployment template for Nexaverse Own. Copy it to `services.local.json` and set `communityOrigin` to your own community-service endpoint before using online features.

NEXAVERSE is an independent launcher. Users must provide and link software they are legally entitled to use.

## Nexaverse Own entwickeln

Der eigene Stand kombiniert den öffentlichen Commit `de1ad4524ce3365c876db3c79818a003c381c409` mit den geänderten Launcher-Quelldateien aus dem lokal vorhandenen Paket `0.1.98`. Die GitHub-Tags `v0.1.92`, `v0.1.93`, `v0.1.95`, `v0.1.96` und `v0.1.98` zeigen auf diesen Commit, dessen `package.json` die Version `0.1.92` nennt.

1. `START_DEV.cmd` starten. Beim ersten Start lädt npm die Entwicklungsabhängigkeiten. Die App verwendet in Windows die ID `local.nexaverse.own` und das Profil `%APPDATA%\local.nexaverse.own`.
2. `services.example.json` bei Bedarf als `services.local.json` kopieren. Änderungen greifen nach einem Neustart. Die Datei enthält ausschließlich öffentliche Endpunkte und IDs.
3. Für Discord die Anwendungs-ID der eigenen Anwendung und die eigene Server-ID eintragen. Im Discord-Portal unter OAuth2 den Rückruf `http://127.0.0.1:42681/discord/callback` registrieren und `Public Client` aktivieren. Der Launcher tauscht den Anmeldecode mit PKCE aus. Ein Einladungslink unter `https://discord.gg/` ist optional und dient dem Beitritt zum Server. Der Launcher prüft die Mitgliedschaft im eingetragenen Server.
4. `communityOrigin` und `nba23Origin` nehmen jeweils eine eigene HTTPS-Adresse ohne Pfad an. Der Community-Worker benötigt einen eigenen, leeren R2-Bucket mit der Bindung `BUCKET`. `STEAM_WEB_API_KEY` ist ein optionaler Worker-Secret für Steam-Funktionen. Der NBA23-Worker hat eine separate Konfiguration unter `backend/cloudflare/` und benötigt für das Deployment zusätzlich die im öffentlichen Quellstand fehlenden Module `backend/protocol.cjs` und `backend/session-prototype.cjs`. Für beide Worker sind eigene Bindungen und eine eigene Bereitstellung erforderlich.
5. Unter `links` lassen sich bei Bedarf eigene HTTPS-Links für die vorhandenen Verknüpfungen eintragen. Der Code in `main.cjs` enthält die Liste unterstützter Schlüssel.
6. Updates starten in einer später paketierten Fassung nur bei `enabled: true`, eigener HTTPS-Feed-Adresse und dem Namen des eigenen Windows-Code-Signaturzertifikats (`publisherName`). Das eigene Updateziel muss zu dieser App-ID passende, signierte Windows-Releases und die Update-Metadaten bereitstellen.

Die Vorlage startet mit deaktivierten Online-Diensten. Der Launcher zeigt bis zur Discord-Einrichtung den Anmeldebildschirm. Emulatoren, Spiele, Firmware und Laufzeitdateien aus der installierten App sind nicht Teil dieser Kopie. Hinweise und Lizenzen der im Quellstand enthaltenen Drittkomponenten stehen unter `third_party/`.

Der Remotename für das öffentliche Original lautet `upstream`. Zum Anbinden eines Ziel-Repositorys zuerst dessen vollständigen Namen und die eigenen Schreibrechte prüfen, dann `git remote add origin https://github.com/EIGENER-OWNER/EIGENES-REPO.git` ausführen und die Zieladresse mit `git remote get-url --push origin` kontrollieren.

### Community-Worker bereitstellen

Im Verzeichnis `backend/community-service` die Cloudflare-Konfiguration mit Wrangler bereitstellen. Bei jedem Deployment die öffentlichen Discord-IDs als `DISCORD_CLIENT_ID` und `DISCORD_GUILD_ID` übergeben. `/health` meldet `ready: true`, sobald die Speicherbindung und beide IDs vorhanden sind. Community-Anfragen erfordern ein Discord-Token der eigenen Anwendung und eine aktive Mitgliedschaft im eingetragenen Server.

Der Worker verwendet standardmäßig den R2-Bucket `nexaverse-own-community-data`. Die HTTPS-Adresse des bereitgestellten Workers gehört in `communityOrigin` in `services.local.json`. Nach Änderungen an dieser Datei den Launcher neu starten.

### Windows-Installer und automatische Updates

Unter **Settings → System → Check GitHub for updates** prüft Nexaverse das Repository `GSquadJ3lly/Nexaverse` auf Windows-Installer. Der Entwicklungslauncher und unsignierte Vorabversionen bieten einen Link zu GitHub für den manuellen Download. Signierte Installationen laden passende Updates selbst herunter und installieren sie nach Schließen laufender Spiele und Transfers.

Unter **Actions → Windows installer** erzeugt ein manueller Lauf einen unsignierten Test-Installer als Workflow-Artefakt. Ein Tag wie `v0.1.98-preview.1` veröffentlicht denselben Installer als Vorabversion unter **Releases**, mit deaktivierten Updates. Für einen regulären Release müssen in GitHub die Secrets `WIN_CSC_LINK` und `WIN_CSC_KEY_PASSWORD` für ein vertrauenswürdiges Windows-Code-Signaturzertifikat sowie die Variable `NEXAVERSE_SIGNING_PUBLISHER` mit dem Namen des Unterzeichners eingerichtet sein. `NEXAVERSE_DISCORD_INVITE` kann optional als öffentliche Repository-Variable gesetzt werden.

Ein Versions-Tag wie `v0.1.99` für den passenden Commit auf `main` muss der Version in `package.json` entsprechen. GitHub erstellt dann den signierten Windows-x64-Installer und veröffentlicht ihn zusammen mit `latest.yml` und der Blockmap unter **Releases**. Signierte Installationen prüfen auf spätere Updates über dieses Repository. Die öffentlichen Installer enthalten den Launcher mit seinen Dienstadressen. Spiele, Emulatoren, Musik und lokale Einstellungen sind nicht enthalten.

### Lokales Admin-Panel

Im Entwicklungslauncher erscheint **Settings → Admin panel** für Discord-Mitglieder mit der Rolle **Master Panel Zugriff**. `adminDiscordRoleId` in `services.local.json` enthält die Rollen-ID des eigenen Nexaverse-Servers. Der Launcher prüft die Rolle beim Öffnen, Speichern und Verbindungstest anhand einer aktuellen Discord-Mitgliedschaft. Das Panel speichert Community- und NBA23-Adressen, den Discord-Einladungslink und die Einstellungen für signierte Launcher-Updates. Server- und Anwendungs-ID werden angezeigt. Der Community-Test prüft `/health` über HTTPS. Änderungen gelten nach einem Neustart.
