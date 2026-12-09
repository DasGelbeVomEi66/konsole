# Konsole mit Handy-Fernbedienung

**Konsole starten: https://dasgelbevomei66.github.io/konsole/**

Fernbedienung direkt (iPhone, Safari): https://dasgelbevomei66.github.io/konsole/remote.html

Kanal-Menü im Stil einer Wohnzimmer-Konsole, ein Obstschneide-Spiel und eine Handy-Fernbedienung, alles im Browser.

- `index.html` öffnest du am Laptop (Edge oder Chrome).
- `remote.html` öffnet das iPhone über den QR-Code auf der Konsole.

## Auf GitHub Pages stellen

1. Auf github.com ein neues öffentliches Repository anlegen, z. B. `konsole`.
2. „uploading an existing file“ wählen und den gesamten Inhalt dieses Ordners hochladen (Ordner `css`, `js`, `lib` mitnehmen).
3. Settings > Pages > Source: „Deploy from a branch“, Branch `main`, Ordner `/ (root)`, Save.
4. Nach etwa einer Minute läuft die Seite unter `https://DEINNAME.github.io/konsole/`.

## Spielen

1. Seite am Laptop öffnen, auf den Einschaltknopf klicken (mit der Maus, sonst bleibt der Ton stumm).
2. QR-Code mit der iPhone-Kamera scannen, „Bewegung erlauben & verbinden“ tippen, im Dialog „Erlauben“.
3. Handy hochkant halten, Oberseite zum Bildschirm. A wählt aus, B geht zurück, HOME öffnet das HOME-Menü.
4. Driftet der Cursor weg: „Cursor zentrieren“. Läuft er falsch herum: auf dem Handy „Optionen“.

Laptop und Handy brauchen Internet. Die Verbindung wird über den öffentlichen PeerJS-Server vermittelt, danach laufen die Daten direkt zwischen den Geräten.

Tastatur am Laptop: Esc = HOME, Leertaste = A, Rücktaste = B, Pfeile bewegen den Cursor.

## Kart-Kanal (Turbo-Flitzer)

- 1 bis 4 Spieler mit geteiltem Bildschirm, die übrigen Plätze fahren Computerfahrer. Weitere Handys koppeln sich über den QR-Code im Kart-Menü.
- Acht eigene Fahrer mit eigenem Kart: Leo, Rexo, Zora, Kira, Pip, Bruno, Rika und Volt, dazu der eigene Avatar. Drei Klassen (leicht, mittel, schwer).
- Grafik mit HDR-Puffer, Kantenglättung, Bloom, Filmkurve und Tempo-Unschärfe beim Boost. Läuft das Spiel zu langsam, schaltet es die Qualität von selbst eine Stufe herunter.
- Auf jeder Strecke gibt es einen Gleitflug-Abschnitt hinter einer blau-weißen Rampe.
- 6 Strecken mit Höhen, Sprungrampen, Boost-Feldern, Hindernissen und Abgründen: Turbo-Arena, Sonnenhügel, Krabbenstrand, Gletscherpass, Mondburg und die Sternenbahn im Weltall (Regenbogen-Fahrbahn ohne Geländer).
- Turbo-Arena: Stadion mit Tribünen, Dachträgern, Bandenwerbung und Leinwänden, auf denen die Führenden stehen. Nach der Rampe trägt der Gleitschirm das Kart über das Wasserbecken.
- Münzen auf allen Strecken: Jede Münze macht das Kart etwas schneller (höchstens 10). Wer getroffen wird, verliert welche.
- Anzeige: Item oben links, Streckenumriss oben rechts, Münzen und Runde unten links, Platz unten rechts.
- Grasstreifen sind sichtbar und befahrbar (bremsen), mit Boost lassen sich Kurven abkürzen. Wände stehen sichtbar am Rand. Wer abstürzt, wird von der Rettungsdrohne zurückgebracht.
- Im Rennen wechselt das Handy in den Lenkrad-Modus: quer halten, neigen zum Lenken. Tasten: GAS, BREMSE, DRIFT (halten in der Kurve, drei Turbo-Stufen; in der Luft nach einer Rampe = Trick), ITEM.
- Tastatur: Spieler 1 Pfeile, Shift = Drift, Enter = Item. Spieler 2 WASD, F = Drift, E = Item.
- 17 Items: Raketenbooster, Dreifach-Booster, Goldbooster, Ölfleck, Kristall-Attrappe, Prallball, Dreifach-Prallball, Suchdrohne, Dreifach-Drohne, Kometenjäger, Knallkugel, Schutzblase, Schrumpfwelle, Tintenwolke, Goldrausch, Autopilot-Rakete, Gewitterwolke.

## Insel-Party

- Zwei Spielbretter: das Kaufhaus Kunterbunt (drei Etagen um einen Brunnen, Rolltreppen, Glasaufzug, Brücke über den Brunnen, Glasaufzug vom Erdgeschoss direkt in die 3. Etage, Regenbogen-Glaskuppel) und die Vulkaninsel.
- Gespielt wird mit den acht Fahrern aus dem Kart-Kanal.
- Rolltreppen mit laufenden Stufen, zwei fahren hoch, zwei runter. Im Kaufhaus gibt es Lichtstrahlen durch die Kuppel, Glitzerstaub, Hängelampen, Wasserspiele, Passanten, eine Anzeigetafel und eine Lichtsäule über dem Stern.
- Jede 5. Runde ein Ereignis: Rabattaktion (Laden zum halben Preis), Sternstunde (Stern für 10 Münzen), Roccos gute Laune, Glücksstunde (Plusfelder doppelt) oder Münzregen.
- Roccos Fundgrube: Wer am Laden des Waschbären vorbeikommt, kann ihn für 5 Münzen einem Mitspieler Münzen klauen lassen oder für 30 Münzen einen Stern.
- Vulkaninsel: rund 270 Felder auf mehreren Ebenen (Vulkanspirale, Baumwipfelpfad, Rutsche, Holzstege) für 1 bis 4 Spieler, fehlende Plätze übernehmen Computer. Jedes Handy wird über den QR-Code gekoppelt (Spieler 1 bis 4).
- 10, 15 oder 20 Runden. Würfeln durch Schütteln des Handys (oder Taste). Münzen sammeln, Sterne für 20 Münzen kaufen.
- Felder: Plus, Minus, Ereignis, Glück, Pech, Laden, Duell. Gegenstände: Doppelwürfel, Dreifachwürfel, Klauhand, Kompassmuschel, Tauschmuschel, Fallennetz.
- Nach jeder Runde ein Minispiel (jeder gegen jeden, 2 gegen 2 oder 1 gegen 3, je nach Feldfarben). 18 Minispiele, davon 3 mit Wissen oder Rechnen. Neu: Einkaufswagen-Schubsen, Kassen-Blitz, Kisten-Stapler und Ballon-Pumpe.
- Vor dem Minispiel fährt die Kamera weit heraus, ein Roulette wählt das Spiel, eine Kreisblende führt hinein.
- Die letzten 5 Runden sind der Endspurt, am Ende gibt es 3 Bonus-Sterne.

## Casino-Kanal

- Sonnen-Slots: Spielautomat mit 3 Walzen und 5 Gewinnlinien. Einsatz am Handy mit + und −, drehen durch Schütteln oder Tippen.
- Blackjack für 1 bis 4 Spieler gegen die Bank: Karte, Halten, Verdoppeln, Teilen. Blackjack zahlt 3 zu 2, die Bank steht ab 17.
- Gespielt wird nur mit Spielchips ohne echten Wert. Jedes Handy hat ein eigenes Chip-Konto, das im Browser gespeichert wird.

## Horror-Kanal (St. Aurel)

- Ego-Perspektive, keine Waffen. Oktober 1987: Der Reporter Paul Brandt schleicht sich in die Heilanstalt St. Aurel, weil ihm eine Pflegerin von verschwundenen Patienten geschrieben hat. Dann sind die Patienten frei.
- Neun Ebenen: Verwaltung mit Holzvertäfelung und Glasbüros, Station B mit Krankenzimmern und Schlafsaal, Dachboden und Archiv, die alten Kanäle unter dem Haus, der Zellentrakt von Haus C, Heizungskeller mit Krematorium, Bäder und Krankenstation, Wendts Labor in Haus D mit Tanks, zuletzt Kapelle, Innenhof im Regen und das Tor.
- Vier Gegnerarten: Insassen im Kittel, Blinde in den Kanälen, die nur hören, Wärter mit eigener Taschenlampe und Anton Keil, über zwei Meter groß. Im Zellentrakt schlafen weitere Insassen auf den Pritschen und wachen bei Lärm auf.
- Verstecken in Schränken, Spinden, unter Betten und unter Kirchenbänken. Steht jemand davor, Benutzen gedrückt halten und die Luft anhalten. Rennen, Wasser, Gittertüren und Türen machen Lärm.
- Die Taschenlampe braucht Batterien. 38 Akten erzählen die Geschichte von Dr. Wendt, seinem Stille-Protokoll und der Pflegerin Ilse Marten. Schlüssel, Sicherungen, Ventile, Hebel und ein Zahlenschloss öffnen den Weg.
- Gespeichert wird bei jedem Fund und bei jeder neuen Ebene. Nach dem Tod geht es dort weiter.
- Handy quer halten wie einen Controller: linker Stick laufen (ganz vorn rennen), rechter Stick umsehen, dazwischen Benutzen, Lampe, Ducken. Laptop: W A S D, Maus, E Benutzen (halten im Versteck), F Lampe, Umschalt Rennen, C Ducken, Q Versteck verlassen.
- Räume, Möbel, Texturen, Figuren und Klänge entstehen beim Laden aus den Rasterkarten in `js/horror/asylum-maps.js`. Neonröhren flackern oder sind kaputt, der Strom fällt immer wieder kurz aus, die Taschenlampe wirft einen sichtbaren Kegel in den Staub. Blutspuren, Schleifspuren und Leichen liegen in jeder Ebene, in der Kapelle fällt Mondlicht durch die Fenster.
- `check.html` prüft, ob ein Browser WebRTC und WebGL 2 kann.

## Härtetest

- Ein rotes Quadrat muss durch zehn Level voller blauer Punkte ins grüne Ziel. Vorher alle gelben Münzen einsammeln. Grüne Streifen in der Mitte sind Kontrollpunkte.
- Todeszähler, Fortschritt und bestes Ergebnis werden gespeichert. Erreichte Level lassen sich direkt wählen.
- Handy: Kreis zum Steuern (leicht gedrückt = langsamer). Laptop: Pfeiltasten oder W A S D, B zurück ins Menü.

## Mehrere Spieler

- Jedes verbundene Handy hat in den Menüs seinen eigenen Zeiger in der Spielerfarbe (blau, rot, grün, gelb) mit Nummer.
- Insel-Party und Kart-Kanal: Jeder Spieler zeigt mit seinem Zeiger auf eine Figur und drückt A, mit B nimmt er die Wahl zurück.
- Kart-Kanal: bis zu vier Spieler, bei drei oder vier Spielern ist das Bild in Viertel geteilt.

## Verbindungsprobleme (zum Beispiel Android)

- Handy und Laptop müssen im selben WLAN sein, kein Gäste-WLAN, am Handy mobile Daten und VPN aus.
- Manche Netze und Geräte blockieren die direkte WebRTC-Verbindung trotzdem. Dann braucht es einen TURN-Server: kostenloses Konto bei metered.ca, die Adresse der TURN-Zugangsdaten in `js/net.js` bei `turnUrl` eintragen.
- Die Fernbedienung zeigt jetzt an, woran es hängt: Code falsch, Vermittlungsdienst nicht erreichbar oder Netzwerk blockiert.
