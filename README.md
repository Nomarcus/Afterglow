# AFTERGLOW för iPhone och iPad

Ett rytmspel för iOS 16 och senare. Spelet körs lokalt i Capacitor 9 med Three.js, egna ljud och medföljande typsnitt. iPhone körs i stående läge. iPad körs i alla lägen och fönsterstorlekar.

[Support](store/support.md) · [Privacy policy](store/privacy.md) · [Butikstexter](store/listing.json) · [Skärmbilder](store/screenshots)

## Bygg och testa

Använd Node 24 och Xcode 27 eller senare på en Mac. Spelets leveransversion finns i `www/`. Kör följande från projektets rot.

```sh
npm ci
npm run sync
npm test
npx cap open ios
```

Testerna läser de synkade filerna i iOS-projektet. Kör synkningen igen när spelet har ändrats. Behåll licenserna i `www/NOTICES.txt` och integritetsinformationen i menyn när en ny spelversion läggs in.

GitHub Actions kan bygga Release för simulatorn via **iPhone simulator check**. Kontrollera startbilden i artefakten `iphone-launch`. Simulatorbygget saknar distributionssignering och skickas inte till Apple.

## TestFlight

Använd samma explicita ID `se.mpai.afterglow` i Apple Developer, App Store Connect, Xcode, Capacitor och Codemagic. Koppla distributionscertifikatet och en giltig App Store-profil för just det ID:t till Codemagic. Integrationen behöver heta `Codemagic`.

Kör arbetsflödet `ios-testflight` manuellt på den kontrollerade versionen av `main`. Det använder Codemagics projektnummer som byggnummer. Om projektet flyttas eller byggen redan har laddats upp från en annan källa behöver nästa nummer vara högre än tidigare uppladdningar för samma version.

Arbetsflödet laddar upp ett vanligt App Store-paket för intern testning utan automatisk beta- eller App Store-granskning. Kontrollera bearbetningen i TestFlight och prova på en fysisk iPhone innan appen skickas för granskning.

## Kontroller inför släpp

- Kontrollera start, menyer, styrning, båda tummarna och ljud på en fysisk iPhone. Prova även avbrott, återupptagning och sparade framsteg.
- Kontrollera att skärmbilder, butikstexter och den engelska integritetspolicyn motsvarar versionen som testats.
- Versionsnummer anges med `MARKETING_VERSION` i Xcode. Kontrollera deklarationerna för integritet, innehåll och kryptering inför varje släpp.
