# AFTERGLOW – iOS-app

Rytmspelet AFTERGLOW paketerat som iPhone-app med Capacitor 9. Allt ligger i appen: three.js, typsnitt och ljud. Inget hämtas från nätet.

## Innehåll

| Mapp/fil | Vad |
| --- | --- |
| `www/` | Spelet (index.html + lib/ + fonts/). Byggs från källfilen `src/game.html` i spelprojektet. |
| `ios/` | Xcode-projektet (Swift Package Manager, ingen CocoaPods). Bara iPhone, bara stående läge, dold statusrad. |
| `capacitor.config.json` | App-ID `se.mpai.afterglow`, namn AFTERGLOW, svart bakgrund, ingen scroll/zoom. |
| `codemagic.yaml` | Bygger med senaste Xcode och Node 24 och laddar upp till TestFlight. |
| `store/` | App-ikon (1024 px), integritetspolicy (privacy.html) och App Store-skärmbilder. |

## Bygga

Codemagic sköter bygget (se kommentarerna överst i `codemagic.yaml`). Lokalt på en Mac:

```
npm ci
npx cap sync ios
npx cap open ios
```

Capacitor 9 kräver Node 24 och Xcode 27 eller senare.

## Uppdatera spelet

Byt ut innehållet i `www/` mot den nya builden, kör `npx cap sync ios` och starta ett nytt bygge. Byggnumret räknas upp automatiskt; ändra `MARKETING_VERSION` i Xcode-projektet när du släpper en ny version (1.0 → 1.1).

## Native-delar

- `AppDelegate.swift` sätter ljudsessionen till `.playback`, så musiken hörs även när tyst-knappen är på.
- `Info.plist`: stående läge, helskärm, dold statusrad, `ITSAppUsesNonExemptEncryption = NO` (ingen exportfråga vid varje bygge), kategori Music Games.
