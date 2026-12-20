'use strict';
/* Festkassa – browser client. Vanilla JS, no build step. */

// ------------------------------------------------------------------ i18n
const I18N = {
  de: {
    login: 'Anmelden', who: 'Wer kassiert?', pin: 'PIN eingeben', wrongPin: 'PIN falsch', logout: 'Abmelden',
    pos: 'Kassa', reports: 'Berichte', admin: 'Verwaltung', all: 'Alle', cart: 'Bestellung', clear: 'Leeren',
    emptyCart: 'Produkte antippen, um sie hinzuzufügen.', pay: 'Bezahlen', total: 'Summe', given: 'Gegeben', change: 'Retour',
    missing: 'Fehlt', exact: 'Passend', complete: 'Abschließen & drucken', completeNoPrint: 'Ohne Druck', cancel: 'Abbrechen',
    lastSale: 'Letzter Bon', reprint: 'Nachdruck', voidSale: 'Storno', unvoid: 'Storno aufheben', voided: 'storniert',
    confirmVoid: 'Diesen Verkauf stornieren?', saleDone: 'Verkauf gespeichert', printFailed: 'Druck fehlgeschlagen',
    station: 'Drucker dieser Kassa', stationHint: 'Gilt nur für dieses Gerät. Kategorie-Drucker (z. B. Küche) werden zusätzlich verwendet.',
    useDefault: 'Standard aus Einstellungen', noPrinter: 'Kein Drucker', save: 'Speichern', saved: 'Gespeichert', delete: 'Löschen',
    edit: 'Bearbeiten', add: 'Neu', confirmDelete: 'Wirklich löschen?', name: 'Name', category: 'Kategorie', price: 'Preis',
    active: 'Aktiv', sort: 'Reihenfolge', color: 'Farbe', ticketPrinter: 'Bon-Drucker (Einzelbons)', receiptPrinterOpt: 'Drucker der Kassa',
    products: 'Produkte', categories: 'Kategorien', users: 'Benutzer', printers: 'Drucker', currencies: 'Währungen',
    settings: 'Einstellungen', data: 'Daten', role: 'Rolle', cashier: 'Kassier/in', administrator: 'Admin', newPin: 'PIN (4–8 Ziffern)',
    pinKeep: 'leer lassen = unverändert', type: 'Anschluss', host: 'IP-Adresse', port: 'Port', devPath: 'Gerätepfad', queue: 'Druckername (wie in Windows-Einstellungen bzw. CUPS)',
    width: 'Papierbreite', codepage: 'Zeichensatz', cut: 'Papier abschneiden', drawer: 'Kassenlade öffnen', test: 'Testdruck', testSent: 'Testdruck gesendet',
    tNetwork: 'Netzwerk – LAN / WLAN (ESC/POS, Port 9100)', tDevice: 'USB – Gerätepfad (Linux/Raspberry Pi, Windows-Freigabe)',
    tCups: 'USB/Netz – Systemdrucker roh (Windows, macOS/Linux CUPS)', tBrowser: 'Browser-Druck (jeder installierte Drucker am Kassagerät)', tHandheld: 'Handgerät – eingebauter Drucker (Festkassa-App, z. B. JP-Q2)',
    handheldShort: 'Handgerät (App)', needApp: 'Dieser Drucker funktioniert nur in der Festkassa-App am Handgerät', appPrintFail: 'Gerätedrucker', handheldInfo: 'Druckt auf dem eingebauten Drucker des Handgeräts, auf dem gerade verkauft wird. In der Festkassa-App wird er automatisch als „Drucker dieser Kassa“ verwendet. Ein solcher Drucker reicht für alle Handgeräte.',
    devices: 'Geräte', devTitle: 'Handgeräte mit eingebautem Drucker (Android)', devIntro: 'Kassa-Handgeräte wie der JP-Q2 brauchen die Festkassa-App: Sie druckt Beleg und Einzelbons direkt am Gerät und funktioniert auch auf alten Android-Versionen.', devStep1: 'Am Handgerät diesen QR-Code scannen (oder die Adresse im Browser öffnen) und die App herunterladen.', devStep2: 'Datei antippen → bei „Unbekannte Quellen“ einmalig erlauben → Installieren.', devStep3: 'App öffnen und diese Server-Adresse eingeben:', devStep4: 'Mit PIN anmelden – der eingebaute Drucker wird automatisch verwendet.', devPrinterOk: 'Drucker vom Typ „Handgerät“ ist angelegt', devPrinterMissing: 'Es gibt noch keinen Drucker vom Typ „Handgerät“.', devCreatePrinter: 'Jetzt anlegen', devMatrixHint: 'In der Druck-Matrix bestimmt die Spalte „Drucker dieser Kassa“, was am Handgerät gedruckt wird (z. B. Einzelbons für Speisen und Getränke).', devThisApp: 'Dieses Gerät verwendet die Festkassa-App', devAppVersion: 'App-Version', devPrinterFound: 'Drucker', devTestHere: 'Testdruck auf diesem Gerät', devUpdate: 'Update: neue App herunterladen und installieren. Meldet Android „App nicht installiert“, die alte App vorher deinstallieren und danach die Server-Adresse neu eingeben.', devDownload: 'App herunterladen', fullscreen: 'Vollbild (bleibt auf diesem Gerät eingeschaltet)', appServer: 'Server-Adresse ändern',
    kioskTitle: 'Vollbild-App (Kiosk) am Handgerät', kioskIntro: 'Festkassa lässt sich als App am Startbildschirm installieren. Sie startet dann immer im Vollbild – ohne Adressleiste und ohne Chrome-Menü. Die Festkassa-App öffnet sie automatisch.',
    kioskInstall: 'Als Vollbild-App installieren', kioskRunning: 'Festkassa läuft hier als Vollbild-App.', kioskDone: 'Festkassa wurde als App installiert ✓',
    kioskMenu: 'Zum Installieren in Chrome das Menü ⋮ öffnen → „Zum Startbildschirm hinzufügen“ bzw. „App installieren“.',
    kioskInsecure: 'Installieren geht erst, wenn Chrome dem Zertifikat vertraut (keine Warnung mehr). Am JP-Q2: in der Festkassa-App „Zertifikat installieren“ antippen.',
    kioskStep1: 'Festkassa-App öffnen → „Zertifikat installieren“ (nur bei Android 6, einmalig).', kioskStep2: 'Hier „Als Vollbild-App installieren“ antippen (oder Chrome-Menü → „Zum Startbildschirm hinzufügen“).', kioskStep3: 'Ab jetzt öffnet die Festkassa-App automatisch die Vollbild-App – auch nach dem Einschalten des Geräts.',
    code: 'Code', symbol: 'Symbol', rate: 'Kurs (pro 1 Basiswährung)', decimals: 'Nachkommastellen', base: 'Basis',
    festivalName: 'Name des Festes', receiptHeader: 'Bon-Kopf', receiptFooter: 'Bon-Fußzeile', baseCurrency: 'Basiswährung (Preise)',
    ticketMode: 'Was wird gedruckt?', modeReceipt: 'Ein Kassenbon pro Verkauf', modeTickets: 'Einzelbons (ein Zettel pro Artikel, z. B. für Ausgabe)',
    modeBoth: 'Kassenbon und Einzelbons', defaultPrinter: 'Standard-Kassendrucker', openDrawer: 'Kassenlade bei jedem Verkauf öffnen',
    language: 'Sprache', today: 'Heute', yesterday: 'Gestern', last24: 'Letzte 24 Std.', allTime: 'Gesamt', custom: 'Zeitraum',
    from: 'Von', to: 'Bis', allUsers: 'Alle Kassier/innen', refresh: 'Aktualisieren', exportCsv: 'CSV (Excel)', printReport: 'Auf Bondrucker',
    printPage: 'Seite drucken', revenue: 'Umsatz', salesCount: 'Verkäufe', itemsCount: 'Artikel', voidedCount: 'Storniert',
    avg: 'Ø pro Verkauf', byUser: 'Nach Kassier/in', byCategory: 'Nach Kategorie', byProduct: 'Nach Produkt', byCurrency: 'Nach Währung',
    byHour: 'Nach Stunde', qty: 'Menge', amount: 'Betrag', salesList: 'Einzelne Verkäufe', time: 'Zeit', no: 'Nr.', noData: 'Keine Verkäufe im Zeitraum.',
    backup: 'Sicherung herunterladen', restore: 'Sicherung einspielen', clearSales: 'Alle Verkäufe löschen', clearConfirm: 'Zum Bestätigen LÖSCHEN eingeben. Vorher wird automatisch eine Sicherung angelegt.',
    dataHint: 'Alle Daten liegen im Ordner „data“ neben server.js. Automatische Sicherungen alle 30 Minuten.',
    changePin: 'Meine PIN ändern', oldPin: 'Alte PIN', inactive: 'inaktiv', printerHint: 'Netzwerk- und WLAN-Bondrucker brauchen eine feste IP-Adresse (meist per Selbsttest-Ausdruck ersichtlich). USB-Drucker: am Computer anschließen, auf dem der Server läuft – oder Browser-Druck verwenden.',
    paidIn: 'Bezahlt in', receiptPrinter: 'Drucker', print: 'Drucken', sessionExpired: 'Bitte neu anmelden', restored: 'Sicherung eingespielt – bitte neu anmelden',
    yes: 'Ja', no_: 'Nein', items: 'Artikel', sale: 'Verkauf', actions: '',
    kitchen: 'Küche', ready: 'Fertig ✓', noOrders: 'Keine offenen Bestellungen', showDone: 'Erledigte', hideDone: 'Offene', undoReady: 'Zurückholen',
    soundOn: '🔔 Ton an', soundOff: '🔕 Ton aus', note: 'Notiz für die Küche (optional)', notePh: 'z. B. ohne Zwiebel, Tisch 4',
    kitchenRole: 'Küche (nur Monitor)', onKitchen: 'Auf Küchenmonitor', kdsCats: 'Was zeigt dieser Monitor?', min: 'Min.', open: 'offen',
    offline: 'Verbindung unterbrochen – versuche neu …', fullscreen: 'Vollbild', doneAt: 'fertig',
    guests: 'Gäste', guestOrders: 'Gastbestellungen', waitingPay: 'Warten auf Bezahlung an der Kassa', openUnpaid: 'In der Küche – noch zu kassieren',
    take: 'In Kassa übernehmen', collect: 'Kassieren', reject: 'Ablehnen', confirmReject: 'Diese Gastbestellung ablehnen?', noGuestOrders: 'Keine offenen Gastbestellungen.',
    newGuestOrder: 'Neue Gastbestellung', guestBanner: 'Gastbestellung', tableShort: 'Tisch', unpaidLbl: 'offen', unpaidKpi: 'Noch nicht kassiert',
    readyLbl: 'fertig', preparingLbl: 'in Zubereitung', onGuest: 'Für Gäste bestellbar', guestqr: 'Gäste-QR', guestSection: 'Bestellen per Handy (QR-Code)',
    guestMode: 'Gäste-Bestellung', gmOff: 'Aus (Gäste sehen nur die Speisekarte)', gmCounter: 'Ein – Gäste bezahlen zuerst an der Kassa (mit Code)', gmDirect: 'Ein – Gast bestellt mit Tischnummer, Service-Bon wird gedruckt, Kellner/in liefert und kassiert am Tisch',
    guestServe: 'Übergabe', servePickup: 'Gäste holen an der Ausgabe ab', serveTable: 'Wir bringen es an den Tisch', guestWelcome: 'Begrüßungstext',
    wifiSsid: 'WLAN-Name für Gäste', wifiPassword: 'WLAN-Passwort für Gäste', publicUrl: 'Adresse für QR-Codes (leer = automatisch)',
    qrHint: 'Die Handys der Gäste müssen im selben WLAN sein wie dieser Computer. Darum hat jede Karte zusätzlich einen WLAN-QR-Code – den zuerst scannen.',
    tables: 'Tische', tableplan: 'Tischplan', tpIntro: 'Zeichne hier den Plan deines Festes: Tische mit Nummern, dazu Bereiche wie Bühne, Schank oder Küche. Der Tisch-Monitor zeigt die Bestellungen dann genau dort an.',
    tpAddRect: '▢ Tisch', tpAddRound: '◯ Runder Tisch', tpAddRow: '▦ Reihe', tpAddArea: '▭ Bereich', tpAddLabel: 'T Text', tpNo: 'Tischnummer', tpLabel: 'Beschriftung', tpWidth: 'Breite', tpHeight: 'Höhe', tpShape: 'Form', tpRect: 'eckig', tpRound: 'rund', tpColor: 'Farbe',
    tpDup: '⧉ Duplizieren', tpDel: '🗑 Löschen', tpSave: '💾 Plan speichern', tpReset: 'Änderungen verwerfen', tpSaved: 'Tischplan gespeichert', tpUnsaved: 'Ungespeicherte Änderungen', tpGrid: 'Am Raster ausrichten', tpCanvas: 'Plangröße (Breite × Höhe)',
    tpHint: 'Ziehen = verschieben · Ecke unten rechts = Größe ändern · Pfeiltasten = fein verschieben · Entf = löschen', tpEmpty: 'Noch kein Tischplan – lege Tische an oder erzeuge sie automatisch.', tpAuto: 'Tische 1–{n} automatisch anlegen',
    tpRowCount: 'Anzahl Tische', tpRowStart: 'Erste Nummer', tpRowDir: 'Richtung', tpHoriz: 'nebeneinander →', tpVert: 'untereinander ↓', tpRowCreate: 'Reihe anlegen', tpDupNo: 'Tischnummer doppelt', tpSelectHint: 'Tippe auf ein Element, um es zu bearbeiten.',
    tpNoPlan: 'Noch kein Tischplan angelegt. Ein Admin zeichnet ihn unter Verwaltung → Tischplan.', tpFree: 'frei', tpPrep: 'in Zubereitung', tpReady: 'fertig – bitte bringen', tpNotOnPlan: 'Tische ohne Platz im Plan', tpTable: 'Tisch', tpNoOrders: 'Keine offenen Bestellungen an diesem Tisch.',
    tpOffHint: 'Der Tisch-Monitor zeigt Bestellungen mit Tischservice. Schalte dafür unter Verwaltung → Einstellungen die Gäste-Bestellung auf „direkt (Tischservice)“.', tpLong: 'wartet lange', tpEditPlan: 'Plan bearbeiten', tpDefArea: 'Bereich', tpDefLabel: 'Text', tpWait: 'Min',
    qrLayout: 'Bestellseite für die Gäste', qrKiosk: 'Kiosk – große Bilder (Tablet)', qrPhone: 'Smartphone – kompakte Liste', qrLayoutHint: 'Beide Seiten funktionieren gleich (gleiche Bestellungen, Tischnummer, Status) – nur die Darstellung ist anders.',
    qrUrl: 'Adresse in den QR-Codes', tablesFrom: 'Tisch von', tablesTo: 'bis', generalCard: 'Zusätzlich eine Karte ohne Tischnummer (Speisekarte / Plakat)',
    printCards: 'Karten drucken', scanOrder: 'Scannen & bestellen', step1Wifi: '① WLAN verbinden', step2Order: '② Bestellen', password: 'Passwort',
    guestOffWarn: 'Gäste-Bestellung ist in den Einstellungen ausgeschaltet – Gäste sehen nur die Speisekarte.', openGuestPage: 'Gästeseite öffnen', menuCard: 'Speisekarte',
    timeZone: 'Zeitzone (für Bons & Berichte)', via: 'Wer druckt?',
    access: 'Menü-Rechte', acIntro: 'Lege fest, welche Benutzer welche Menüpunkte sehen. Ohne Anpassung gilt der Standard der Rolle. Der Server prüft die Rechte mit – ein ausgeblendeter Bereich ist also auch über einen Link nicht erreichbar.', acStd: 'Standard', acCustom: 'Angepasst', acReset: 'Standard', acResetTitle: 'Auf den Standard der Rolle zurücksetzen', acAdminAll: 'Admins sehen immer alles', acUser: 'Benutzer', acNone: 'Für deinen Benutzer ist noch kein Menüpunkt freigeschaltet. Bitte eine/n Admin fragen (Verwaltung → Menü-Rechte).', acServiceHint: 'Service zeigt offene Tisch-Bestellungen – sinnvoll, wenn bei der Gäste-Bestellung „Tischservice“ eingestellt ist.', acRoleChange: 'Wenn du die Rolle eines Benutzers änderst, gilt wieder der Standard der neuen Rolle.', acSaved: 'Gespeichert – gilt sofort, auch auf bereits angemeldeten Geräten.',
    netTimeout: 'Der Server antwortet nicht – Internet/WLAN prüfen', netError: 'Keine Verbindung zum Server', jsError: 'Fehler',
    printmatrix: 'Kassen & Druck', pmIntro: 'Hier legst du fest, was bei jeder Bestellung wo gedruckt wird: wohin der Kassenbon für den Gast geht und welche Abholbons es pro Kategorie und Drucker gibt. „Sammelbon je Kategorie“ = ein Bon pro Kategorie mit allen Produkten daraus – der Gast holt damit z. B. Getränke an der Schank und Speisen an der Küche ab. „Einzelbons“ = ein Bon pro Stück. „Bon (gesamt)“ = ein Zettel mit allen Artikeln dieser Kategorien (z. B. als Küchenzettel). Die Standard-Matrix gilt für alle; einzelne Benutzer können eine eigene bekommen.',
    pmStation: 'Drucker der Kassa', pmStationHint: 'der Drucker, den das jeweilige Kassagerät verwendet (🖨️ über der Bestellung)', pmNone: '–', pmReceipt: 'Bon (gesamt)', pmCategory: 'Sammelbon je Kategorie', pmVoucher: 'Einzelbons', pmBoth: 'Bon + Einzelbons',
    pmCustomer: 'Kassenbon für den Gast (alle Artikel mit Preisen, Gegeben/Retour) am Drucker der Kassa', pmAll: 'alle …', pmNoPrinters: 'Lege zuerst unter „Drucker“ mindestens einen Drucker an.',
    stock: 'Lagerstand', stockPh: 'leer = unbegrenzt', unlimited: 'unbegrenzt', soldOut: 'ausverkauft', left: 'noch', lowStockSetting: 'Warnung an den Kassen, wenn Lagerstand unter',
    lowWarn: 'Nur noch', soldOutWarn: 'ist ausverkauft', notEnough: 'Nicht mehr verfügbar', exportJson: 'Export (Sicherung)', exportCsv2: 'Export (Excel/CSV)', importBtn: 'Import',
    importTitle: 'Produkte importieren', importFile: 'Datei (.json aus dem Export oder .csv/Excel)', importMode: 'Wie importieren?',
    modeMerge: 'Zusammenführen – gleiche Namen aktualisieren, neue hinzufügen, nichts löschen', modeReplace: 'Ersetzen – Produkte, die nicht in der Datei sind, werden gelöscht',
    preview: 'Vorschau', doImport: 'Jetzt importieren', impNew: 'neu', impUpd: 'geändert', impSame: 'unverändert', impDel: 'gelöscht', impCats: 'neue Kategorien', impSkip: 'übersprungen',
    imported: 'Import abgeschlossen', csvHint: 'CSV-Spalten: Kategorie; Produkt; Preis; Lagerstand; Aktiv; Reihenfolge – am einfachsten zuerst exportieren, in Excel bearbeiten und wieder importieren.',
    restock: 'Lagerstand ändern', undo: 'Rückgängig', typeAmount: 'Betrag eintippen', exactNoChange: 'Passt genau – kein Retourgeld', swOn: 'ein', swOff: 'aus', guestOrderCol: 'Gäste-Bestellung', guestCats: 'Welche Kategorien können Gäste bestellen?',
    guestCatsHint: 'Ausgeschaltete Kategorien verschwinden sofort von der Gäste-Seite (spätestens nach 30 Sekunden auf bereits offenen Handys). An der Kassa kann weiterhin alles verkauft werden.', notForGuests: 'nicht für Gäste-Bestellung', service: 'Service', waiterRole: 'Service (Kellner/in)', mobileRole: 'Kellner/in mit Handy (mobile Kassa)', mobileShort: 'Handy-Kassa', cartEmpty: 'Noch leer',
    cdTitle: 'Kundenanzeige', cdIntro: 'Ein Bildschirm (z. B. iPad mini) zeigt dem Gast live, was an DIESER Kassa eingegeben wird: Produkte, Summe, beim Bezahlen Gegeben und Retour.', cdOn: 'Kundenanzeige für diese Kassa einschalten', cdCode: 'Code dieser Kassa', cdStep1: 'Am iPad diesen QR-Code scannen oder die Adresse öffnen:', cdStep2: 'Oder dort den Code eingeben.', cdStep3: 'Tipp: In Safari „Teilen → Zum Home-Bildschirm“ und unter Einstellungen → Anzeige → Automatische Sperre „Nie“ wählen.', cdNew: 'Neuen Code erzeugen', cdNewConfirm: 'Neuen Code erzeugen? Bereits verbundene Anzeigen müssen neu gekoppelt werden.', cdLinked: 'Verbundene Anzeigen', cdOffHint: 'Eingeschaltet wird nur diese Kassa – jedes Kassagerät hat seinen eigenen Code.', cartItems: 'Artikel', cartShow: 'Bestellung anzeigen', cartHide: 'Zurück zu den Produkten', svOpen: 'Offen', svReady: 'Fertig zum Liefern', svPrep: 'In Zubereitung',
    svToCollect: 'zu kassieren', svAll: 'Alle', svNone: 'Keine offenen Tisch-Bestellungen.', svNoneHint: 'Neue Bestellungen erscheinen hier automatisch.', svReadyMsg: 'ist fertig – bitte liefern',
    svNewMsg: 'Neue Bestellung', svSlip: 'Bon', svMin: 'Min.', svOffHint: 'Tisch-Bestellung ist aus. Unter Verwaltung → Einstellungen → Gäste-Bestellung „Ein – Gast bestellt mit Tischnummer …“ wählen.',
    guestPrinter: 'Drucker für Gästebestellungen (Service-Bon mit Tisch und Betrag)', guestTables: 'Anzahl Tische (Tischnummer 1 bis …, 0 = keine Prüfung)', samePrinter: 'wie Standard-Kassendrucker',
    svCollected: 'Kassiert', imageLbl: 'Bild (Gäste-Seite)', imgChoose: 'Bild wählen oder Foto machen', imgChange: 'Anderes Bild', imgRemove: 'Bild entfernen',
    imgHint: 'Am besten quadratisch, ca. 512 × 512 px. Wird automatisch verkleinert. Bilder mit durchsichtigem Hintergrund werden ganz gezeigt, Fotos füllen die Kachel. Auch per Drag & Drop.',
    imgFormat: 'Dieses Bildformat kann der Browser nicht lesen – bitte als JPG oder PNG speichern.', imgUploaded: 'Bild übernommen – zum Speichern auf „Speichern“ tippen', iconLbl: 'Symbol für die Gäste-Seite (Emoji)', iconAuto: '(automatisch – leer lassen oder eigenes Emoji eintragen)', events: 'Veranstaltungen', event: 'Veranstaltung', evActive: 'aktiv', evStored: 'gespeichert', evNew: 'Neue Veranstaltung',
    evIntro: 'Jede Veranstaltung hat eigene Produkte, Preise, Lagerstände, Druck-Matrix, Verkäufe und Berichte. Die aktive Veranstaltung verwenden alle Kassen, die Küche und die Gäste-Seite. Benutzer, Drucker und Währungen gelten für alle.',
    evActivate: 'Aktivieren', evReport: 'Bericht', evRename: 'Umbenennen', evSales: 'Verkäufe', evRevenue: 'Umsatz', evPeriod: 'Zeitraum', evProducts: 'Produkte', evNoSales: 'noch keine Verkäufe',
    evName: 'Name der Veranstaltung', evNamePh: 'z. B. Pfarrfest 2027', evCopy: 'Produkte, Kategorien & Druck-Matrix übernehmen von', evCopyNone: '– nichts, leer beginnen –',
    evKeepStock: 'Lagerstände mit übernehmen (sonst leer = unbegrenzt)', evActivateNow: 'Gleich aktivieren (alle Kassen wechseln sofort)', evCreate: 'Anlegen',
    evConfirmActivate: 'Zu „{n}“ wechseln? Alle Kassen, die Küche und die Gäste-Seite arbeiten dann mit dieser Veranstaltung. Die aktuelle bleibt vollständig gespeichert.',
    evConfirmDelete: 'Zum endgültigen Löschen von „{n}“ den Namen genau eintippen. Vorher wird automatisch eine Sicherung angelegt.', evSwitched: 'Veranstaltung gewechselt', evCreated: 'Veranstaltung angelegt',
    evOpenGuests: 'Es gibt noch offene Gastbestellungen – trotzdem wechseln?', evPastHint: 'Gespeicherte Veranstaltung – nur ansehen', evCurrent: 'aktuelle', dragHint: 'Zum Umsortieren am Griff ziehen – die Reihenfolge gilt sofort an allen Kassen.', orderSaved: 'Reihenfolge gespeichert',
    pmFor: 'Gilt für', pmStd: 'Standard', pmStdHint: 'Standard = für alle Benutzer ohne eigene Druck-Matrix.', pmOwnBadge: 'eigene', pmUsesStd: '{n} verwendet die Standard-Matrix.',
    pmMakeOwn: 'Eigene Druck-Matrix für {n} anlegen', pmMakeOwnHint: 'Startet als Kopie der Standard-Matrix. Gilt für alle Verkäufe, die {n} macht – an jedem Gerät.',
    pmDropOwn: 'Eigene Matrix löschen (wieder Standard)', pmEditing: 'Eigene Druck-Matrix von {n}', pmReceiptTo: 'Kassenbon für den Gast (alle Artikel mit Preisen, Gegeben/Retour)',
    pmReceiptNone: 'nicht drucken', pmTitleUser: 'Druck-Matrix: {n}',
    sumup: 'SumUp', payCard: 'Karte', cardTerminal: 'Kartenterminal', cardChoose: 'Terminal wählen', cardWait: 'Bitte Karte am Terminal vorhalten',
    cardWaitSub: 'Betrag wurde an „{n}“ gesendet. Das Fenster schließt sich, sobald SumUp die Zahlung bestätigt.', cardStarting: 'Verbinde mit dem Terminal …',
    cardPaid: 'Karte bezahlt', cardFailed: 'Kartenzahlung nicht erfolgt', cardCancelled: 'Kartenzahlung abgebrochen', cardUncertain: 'Ergebnis unklar',
    cardUncertainHint: 'Bitte am Terminal nachsehen: Zeigt es „Zahlung erfolgreich“, dann „Ist bezahlt“ antippen. Sonst „Nicht bezahlt“ – und erst dann nochmal versuchen.',
    cardRetry: 'Nochmal versuchen', cardToCash: 'Bar bezahlen', cardAbort: 'Zahlung am Terminal abbrechen', cardIsPaid: 'Ist bezahlt', cardNotPaid: 'Nicht bezahlt',
    cardConfirmManual: 'Wirklich als bezahlt buchen? Nur wenn das Terminal „Zahlung erfolgreich“ zeigt.', cardVoidRefund: 'Kartenzahlung stornieren?\n\n{n} werden über SumUp auf die Karte des Gastes zurückerstattet. (Die SumUp-Gebühr wird nicht erstattet.)',
    cardVoidNoRefund: 'Trotzdem stornieren OHNE Rückerstattung über SumUp? (Nur wenn der Gast das Geld anders zurückbekommen hat.)', cardRefunded: 'Auf die Karte erstattet:', refundedTag: 'erstattet', refundSkipped: 'ohne Rückerstattung',
    byMethod: 'Nach Zahlungsart', methodCash: 'Bar', methodCard: 'Karte',
    suTitle: 'SumUp Kartenterminal (Solo)', suIntro: 'Die Kassa schickt den Betrag an ein SumUp Solo; der Gast zahlt dort mit Karte, Handy oder Uhr. Erst wenn SumUp die Zahlung bestätigt, wird der Verkauf gebucht und gedruckt.',
    suKey: 'Geheimer API-Schlüssel', suKeyHint: 'SumUp-Konto → Entwickler → API-Schlüssel („sup_sk_…“). Bleibt nur auf dem Server, wird nie an Kassen geschickt.', suKeySaved: 'gespeichert',
    suMerchant: 'Händler-Code', suMerchantHint: 'wird automatisch erkannt', suSave: 'Speichern', suRemoveKey: 'Schlüssel entfernen', suTest: 'Verbindung testen / Terminals laden',
    suReaders: 'Gekoppelte Terminals', suNoReaders: 'Noch kein Terminal gekoppelt.', suPair: 'Terminal koppeln', suPairCode: 'Kopplungscode', suPairName: 'Name (z. B. Hauptkassa)',
    suPairSteps: 'Am Solo abmelden (Logout) → Verbindungen → API → Verbinden. Der Solo zeigt einen Code mit 8–9 Zeichen – hier eintragen.', suRemove: 'Entkoppeln', suRemoveConfirm: 'Terminal „{n}“ entkoppeln?',
    suOnline: 'online', suOffline: 'offline', suWebhook: 'Zahlungs-Benachrichtigung', suWebhookNone: 'keine (nur Abfrage) – wird beim Speichern über die HTTPS-Adresse gesetzt', suDevice: 'Terminal für dieses Gerät',
    suDeviceHint: 'Jede Kassa merkt sich ihr Terminal. Am Bezahl-Fenster änderbar.', suTestHint: 'Test ohne Gast: 10,00 € = erfolgreich, 11,00 € = abgelehnt (nur mit SumUp-Testkonto / Virtual Solo).',
    dashTab: 'Dashboard', tablesTab: 'Tabellen', dashCompare: 'Vergleichen', dashCompareHint: 'bis zu 4 Veranstaltungen', dashRevenue: 'Umsatz', dashSales: 'Verkäufe', dashItems: 'Artikel',
    dashAvg: 'Ø pro Verkauf', dashByCat: 'Umsatz nach Kategorie', dashTopProd: 'Top-Produkte', dashByUser: 'Umsatz nach Kassa / Kellner', dashCurve: 'Umsatzverlauf (kumuliert, ab dem ersten Verkauf)',
    dashHours: 'Umsatz nach Uhrzeit', dashByDay: 'Umsatz pro Tag', dashAll: 'Dashboard', dashCat: 'Kategorie', dashProd: 'Produkt', dashUser: 'Kassa', dashClickHint: 'Balken antippen für Details',
    dashNoData: 'Noch keine Verkäufe.', dashShowAll: 'alle {n} anzeigen', dashShowLess: 'weniger', dashHoursSince: 'Stunden nach dem ersten Verkauf', dashVs: 'ggü.', dashOnlyActive: 'Für Kassiere: nur eigene Verkäufe der laufenden Veranstaltung.',
    kdTitle: 'Kassen & Druck', kdIntro: 'Eine Kassa ist ein Login (z. B. „Schank“, „Kalte Küche“, „Hauptkassa“) – bzw. ein Kellner mit Handgerät. Hier legst du fest, was jede Kassa verkauft und was sie auf welchem Drucker druckt.',
    kdSellTitle: '1 · Verkauf – welche Kassa verkauft welche Kategorien', kdSellHint: 'Die Kassa zeigt nur die angehakten Kategorien. Hauptkassen: „Alle“.',
    kdPrintTitle: '2 · Druck – was geht von welcher Kassa auf welchen Drucker', kdGroupDesks: 'Kassen', kdGroupWaiters: 'Kellner mit Handgerät', kdGroupOther: 'Weitere',
    kdGuest: 'Gäste-Bestellungen (QR)', kdNew: 'Neue Benutzer (Standard)', kdNewHint: 'gilt für Benutzer, die erst später angelegt werden', kdAll: 'Alle', kdStdPill: 'wie Standard',
    kdReceipt: 'Kassenbon für den Gast', kdReceiptHint: 'alle Artikel mit Preisen, Summe, Gegeben/Retour', kdStation: 'Drucker dieses Geräts', kdStationHint: 'der Drucker, den das verkaufende Gerät verwendet (🖨️ über der Bestellung)',
    kdHandheld: 'Handgerät (eingebauter Drucker)', kdGuestPrinter: 'Gäste-Drucker', kdModeCat: 'Sammelbon', kdModeVoucher: 'Einzelbons', kdModeSlip: 'Bestellzettel', kdModeBoth: 'Zettel + Einzelbons',
    kdModesHint: 'Sammelbon = ein Abholbon pro Kategorie mit allen Produkten daraus · Einzelbons = ein Bon pro Stück · Bestellzettel = ein Zettel mit allen Artikeln (z. B. für die Küche)',
    kdQuick: 'Schnell: alles von {n} auf', kdQuickAs: 'als', kdApply: 'Übernehmen', kdCopyWaiters: 'Diese Einstellung für alle Kellner übernehmen', kdCopyDesks: 'Diese Einstellung für alle Kassen übernehmen',
    kdCopyConfirm: 'Verkauf und Druck von {n} auf {k} übernehmen?', kdCopied: 'Übernommen – noch speichern', kdNothing: 'Diese Kassa druckt nichts.', kdNoCats: 'verkauft keine Kategorie',
    kdOverview: 'Übersicht', kdSells: 'verkauft', kdSellsAll: 'alles', kdNoReceipt: 'kein Kassenbon', kdPrintsFor: 'Pro Bestellung von {n} wird gedruckt', kdUnsaved: 'Nicht gespeicherte Änderungen', kdNotSold: 'wird hier nicht verkauft',
    pmSummary: 'Pro Bestellung wird gedruckt', pmNothing: 'Nichts wird gedruckt.', pmUnsaved: 'Nicht gespeicherte Änderungen', viaDirect: 'Dieser Server direkt (Server steht vor Ort)', viaBridge: 'Druck-Brücke vor Ort (Server im Internet)', bridge: 'Druck-Brücke',
    bridgeHint: 'Läuft Festkassa im Internet, kann der Server die Drucker beim Fest nicht direkt erreichen. Dann druckt ein Computer vor Ort (z. B. der Mac mit „Druck-Brücke“): Er holt die Druckaufträge ab und schickt sie an die Drucker im lokalen Netz bzw. per USB.',
    bridgesTitle: 'Druck-Brücken', bridgeWhich: 'Druck-Brücke (Standort / WLAN)', bridgesMulti: 'Eine Druck-Brücke pro WLAN bzw. Standort: Jede Brücke druckt nur auf die Drucker, die ihr zugeordnet sind. Der Computer mit der Brücke muss im selben Netz wie diese Drucker sein.',
    bridgeAdd: 'Weitere Druck-Brücke anlegen', bridgeAddPh: 'Name, z. B. Schank oder Küche', bridgeRename: 'Umbenennen', bridgeDelete: 'Löschen', bridgeDelConfirm: 'Druck-Brücke „{n}“ löschen? Ihre Drucker werden der Standard-Brücke zugeordnet.',
    bridgePrinters: 'Drucker', bridgeNoPrinters: 'noch keine Drucker zugeordnet', bridgeFrom: 'von',
    bhRun: 'läuft', bhRunOn: 'läuft auf', bhHostOff: 'Computer ist offline', bhNotConn: 'nicht verbunden', bhStarting: 'startet …', bhBadKey: 'Schlüssel ungültig', bhNoServer: 'keine Verbindung zum Server',
    bhConnect: 'Verbinden', bhDisconnect: 'Trennen', bhOn: 'auf', bhMove: 'Auf anderen Computer', bhOffline: 'offline', bhOnline: 'online',
    bhHosts: 'Computer mit Druck-Brücken-Programm', bhNoHosts: 'Noch kein Computer gefunden. Installiere zuerst einmal das Druck-Brücken-Programm auf dem Computer vor Ort (siehe unten) – er erscheint dann hier von selbst.',
    bhForget: 'Entfernen', bhForgetConfirm: 'Computer „{n}“ aus der Liste entfernen? Seine Druck-Brücken stoppen dort.', bhPrinted: 'gedruckt', bhNoBridges: 'keine Druck-Brücke',
    bhInstallT: 'Einmalig auf jedem Computer vor Ort installieren', bhInstall: 'Das Programm läuft unsichtbar im Hintergrund und startet automatisch mit dem Computer. Danach hier nur noch auf „Verbinden“ tippen.',
    bhMac: 'Mac: im Ordner Festkassa-Mac „Druck-Brücke einrichten.command“ doppelklicken (blockiert macOS das: Rechtsklick → Öffnen) und die Server-Adresse mit Enter bestätigen.',
    bhWin: 'Windows-PC: „2 - Druck-Bruecke einrichten.bat“ · Mini-PC-Kasse: „1 - Einrichten.bat“ – doppelklicken und die Server-Adresse mit Enter bestätigen.',
    bhPi: 'Raspberry Pi / Linux (im Festkassa-Ordner): node deploy/bridge/bridge-setup.js install {u}',
    bhManual: 'Manuell mit Schlüssel (Terminal)', bhPickHost: 'Computer',
    bridgeOn: 'verbunden', bridgeOff: 'nicht verbunden', bridgeLast: 'zuletzt gesehen', bridgeKey: 'Brücken-Schlüssel', bridgeAddr: 'Server-Adresse', newKey: 'Neuen Schlüssel erzeugen',
    confirmNewKey: 'Neuen Schlüssel erzeugen? Die laufende Druck-Brücke muss dann mit dem neuen Schlüssel neu gestartet werden.', bridgeCmd: 'Oder im Terminal', waiting: 'wartend', copy: 'Kopieren', copied: 'Kopiert',
    defaultPinWarn: 'Sicherheit: Du verwendest noch die Standard-PIN 1234. Bitte jetzt ändern – vor allem, wenn Festkassa im Internet läuft.', changeNow: 'Jetzt ändern', viaBridgeShort: 'über Brücke',
  },
  en: {
    login: 'Log in', who: 'Who is cashing?', pin: 'Enter PIN', wrongPin: 'Wrong PIN', logout: 'Log out',
    pos: 'Register', reports: 'Reports', admin: 'Admin', all: 'All', cart: 'Order', clear: 'Clear',
    emptyCart: 'Tap products to add them.', pay: 'Pay', total: 'Total', given: 'Given', change: 'Change',
    missing: 'Missing', exact: 'Exact', complete: 'Complete & print', completeNoPrint: 'No print', cancel: 'Cancel',
    lastSale: 'Last sale', reprint: 'Reprint', voidSale: 'Void', unvoid: 'Undo void', voided: 'voided',
    confirmVoid: 'Void this sale?', saleDone: 'Sale saved', printFailed: 'Printing failed',
    station: 'Printer for this register', stationHint: 'Applies to this device only. Category printers (e.g. kitchen) are used in addition.',
    useDefault: 'Default from settings', noPrinter: 'No printer', save: 'Save', saved: 'Saved', delete: 'Delete',
    edit: 'Edit', add: 'New', confirmDelete: 'Really delete?', name: 'Name', category: 'Category', price: 'Price',
    active: 'Active', sort: 'Order', color: 'Colour', ticketPrinter: 'Ticket printer (item vouchers)', receiptPrinterOpt: 'Register printer',
    products: 'Products', categories: 'Categories', users: 'Users', printers: 'Printers', currencies: 'Currencies',
    settings: 'Settings', data: 'Data', role: 'Role', cashier: 'Cashier', administrator: 'Admin', newPin: 'PIN (4–8 digits)',
    pinKeep: 'leave empty = unchanged', type: 'Connection', host: 'IP address', port: 'Port', devPath: 'Device path', queue: 'Printer name (as in Windows settings or CUPS)',
    width: 'Paper width', codepage: 'Code page', cut: 'Cut paper', drawer: 'Open cash drawer', test: 'Test print', testSent: 'Test print sent',
    tNetwork: 'Network – LAN / Wi-Fi (ESC/POS, port 9100)', tDevice: 'USB – device path (Linux/Raspberry Pi, Windows share)',
    tCups: 'USB/Net – raw system printer (Windows, macOS/Linux CUPS)', tBrowser: 'Browser print (any printer installed on the register device)', tHandheld: 'Handheld – built-in printer (Festkassa app, e.g. JP-Q2)',
    handheldShort: 'Handheld (app)', needApp: 'This printer only works in the Festkassa app on the handheld', appPrintFail: 'Device printer', handheldInfo: 'Prints on the built-in printer of the handheld that makes the sale. In the Festkassa app it is used automatically as “printer for this register”. One such printer covers all handhelds.',
    devices: 'Devices', devTitle: 'Handhelds with built-in printer (Android)', devIntro: 'Handheld registers such as the JP-Q2 need the Festkassa app: it prints receipt and vouchers right on the device and also works on old Android versions.', devStep1: 'Scan this QR code on the handheld (or open the address in the browser) and download the app.', devStep2: 'Tap the file → allow “unknown sources” once → Install.', devStep3: 'Open the app and enter this server address:', devStep4: 'Log in with your PIN – the built-in printer is used automatically.', devPrinterOk: 'A printer of type “handheld” exists', devPrinterMissing: 'There is no printer of type “handheld” yet.', devCreatePrinter: 'Create now', devMatrixHint: 'In the print matrix, the column “printer for this register” decides what prints on the handheld (e.g. vouchers for food and drinks).', devThisApp: 'This device uses the Festkassa app', devAppVersion: 'App version', devPrinterFound: 'Printer', devTestHere: 'Test print on this device', devUpdate: 'Update: download and install the new app. If Android says “App not installed”, uninstall the old app first and enter the server address again afterwards.', devDownload: 'Download app', fullscreen: 'Full screen (stays on for this device)', appServer: 'Change server address',
    kioskTitle: 'Full-screen app (kiosk) on handhelds', kioskIntro: 'Festkassa can be installed as an app on the home screen. It then always starts full screen – no address bar and no Chrome menu. The Festkassa app opens it automatically.',
    kioskInstall: 'Install as full-screen app', kioskRunning: 'Festkassa is running here as a full-screen app.', kioskDone: 'Festkassa was installed as an app ✓',
    kioskMenu: 'To install, open the Chrome menu ⋮ → “Add to Home screen” or “Install app”.',
    kioskInsecure: 'Installing only works once Chrome trusts the certificate (no warning). On the JP-Q2: tap “Install certificate” in the Festkassa app.',
    kioskStep1: 'Open the Festkassa app → “Install certificate” (Android 6 only, once).', kioskStep2: 'Tap “Install as full-screen app” here (or Chrome menu → “Add to Home screen”).', kioskStep3: 'From now on the Festkassa app opens the full-screen app automatically – also after switching the device on.',
    code: 'Code', symbol: 'Symbol', rate: 'Rate (per 1 base currency)', decimals: 'Decimals', base: 'Base',
    festivalName: 'Festival name', receiptHeader: 'Receipt header', receiptFooter: 'Receipt footer', baseCurrency: 'Base currency (prices)',
    ticketMode: 'What gets printed?', modeReceipt: 'One receipt per sale', modeTickets: 'Item vouchers (one slip per item, e.g. for food counter)',
    modeBoth: 'Receipt and item vouchers', defaultPrinter: 'Default register printer', openDrawer: 'Open cash drawer on every sale',
    language: 'Language', today: 'Today', yesterday: 'Yesterday', last24: 'Last 24 h', allTime: 'All time', custom: 'Range',
    from: 'From', to: 'To', allUsers: 'All cashiers', refresh: 'Refresh', exportCsv: 'CSV (Excel)', printReport: 'On receipt printer',
    printPage: 'Print page', revenue: 'Revenue', salesCount: 'Sales', itemsCount: 'Items', voidedCount: 'Voided',
    avg: 'Avg. per sale', byUser: 'By cashier', byCategory: 'By category', byProduct: 'By product', byCurrency: 'By currency',
    byHour: 'By hour', qty: 'Qty', amount: 'Amount', salesList: 'Individual sales', time: 'Time', no: 'No.', noData: 'No sales in this period.',
    backup: 'Download backup', restore: 'Restore backup', clearSales: 'Delete all sales', clearConfirm: 'Type DELETE to confirm. A backup is created automatically first.',
    dataHint: 'All data lives in the "data" folder next to server.js. Automatic backups every 30 minutes.',
    changePin: 'Change my PIN', oldPin: 'Old PIN', inactive: 'inactive', printerHint: 'Network and Wi-Fi receipt printers need a fixed IP address (usually shown on the self-test printout). USB printers: plug into the computer running the server – or use browser print.',
    paidIn: 'Paid in', receiptPrinter: 'Printer', print: 'Print', sessionExpired: 'Please log in again', restored: 'Backup restored – please log in again',
    yes: 'Yes', no_: 'No', items: 'items', sale: 'Sale', actions: '',
    kitchen: 'Kitchen', ready: 'Ready ✓', noOrders: 'No open orders', showDone: 'Completed', hideDone: 'Open', undoReady: 'Bring back',
    soundOn: '🔔 Sound on', soundOff: '🔕 Sound off', note: 'Note for the kitchen (optional)', notePh: 'e.g. no onions, table 4',
    kitchenRole: 'Kitchen (monitor only)', onKitchen: 'On kitchen monitor', kdsCats: 'What does this monitor show?', min: 'min', open: 'open',
    offline: 'Connection lost – reconnecting …', fullscreen: 'Full screen', doneAt: 'ready',
    guests: 'Guests', guestOrders: 'Guest orders', waitingPay: 'Waiting for payment at the register', openUnpaid: 'In the kitchen – still to collect',
    take: 'Take to register', collect: 'Collect', reject: 'Decline', confirmReject: 'Decline this guest order?', noGuestOrders: 'No open guest orders.',
    newGuestOrder: 'New guest order', guestBanner: 'Guest order', tableShort: 'Table', unpaidLbl: 'unpaid', unpaidKpi: 'Not yet collected',
    readyLbl: 'ready', preparingLbl: 'in preparation', onGuest: 'Guests can order', guestqr: 'Guest QR', guestSection: 'Ordering by phone (QR code)',
    guestMode: 'Guest ordering', gmOff: 'Off (guests only see the menu)', gmCounter: 'On – guests pay at the register first (with code)', gmDirect: 'On – guest orders with table number, service slip is printed, waiter delivers and collects at the table',
    guestServe: 'Hand-over', servePickup: 'Guests pick up at the counter', serveTable: 'We bring it to the table', guestWelcome: 'Welcome text',
    wifiSsid: 'Guest Wi-Fi name', wifiPassword: 'Guest Wi-Fi password', publicUrl: 'Address for QR codes (empty = automatic)',
    qrHint: 'Guests\' phones must be on the same Wi-Fi as this computer. That is why every card also has a Wi-Fi QR code – scan that first.',
    tables: 'Tables', tableplan: 'Floor plan', tpIntro: 'Draw the plan of your festival here: tables with numbers, plus areas such as stage, bar or kitchen. The table monitor then shows the orders right there.',
    tpAddRect: '▢ Table', tpAddRound: '◯ Round table', tpAddRow: '▦ Row', tpAddArea: '▭ Area', tpAddLabel: 'T Text', tpNo: 'Table number', tpLabel: 'Label', tpWidth: 'Width', tpHeight: 'Height', tpShape: 'Shape', tpRect: 'square', tpRound: 'round', tpColor: 'Colour',
    tpDup: '⧉ Duplicate', tpDel: '🗑 Delete', tpSave: '💾 Save plan', tpReset: 'Discard changes', tpSaved: 'Floor plan saved', tpUnsaved: 'Unsaved changes', tpGrid: 'Snap to grid', tpCanvas: 'Plan size (width × height)',
    tpHint: 'Drag = move · bottom-right corner = resize · arrow keys = nudge · Del = delete', tpEmpty: 'No floor plan yet – add tables or create them automatically.', tpAuto: 'Create tables 1–{n} automatically',
    tpRowCount: 'Number of tables', tpRowStart: 'First number', tpRowDir: 'Direction', tpHoriz: 'side by side →', tpVert: 'one below the other ↓', tpRowCreate: 'Create row', tpDupNo: 'duplicate table number', tpSelectHint: 'Tap an element to edit it.',
    tpNoPlan: 'No floor plan yet. An admin draws it under Admin → Floor plan.', tpFree: 'free', tpPrep: 'being prepared', tpReady: 'ready – please deliver', tpNotOnPlan: 'Tables not on the plan', tpTable: 'Table', tpNoOrders: 'No open orders at this table.',
    tpOffHint: 'The table monitor shows orders with table service. Turn guest ordering to “direct (table service)” under Admin → Settings.', tpLong: 'waiting long', tpEditPlan: 'Edit plan', tpDefArea: 'Area', tpDefLabel: 'Text', tpWait: 'min',
    qrLayout: 'Ordering page for guests', qrKiosk: 'Kiosk – large pictures (tablet)', qrPhone: 'Smartphone – compact list', qrLayoutHint: 'Both pages work the same way (same orders, table number, status) – only the layout differs.',
    qrUrl: 'Address in the QR codes', tablesFrom: 'Tables from', tablesTo: 'to', generalCard: 'Also one card without a table number (menu / poster)',
    printCards: 'Print cards', scanOrder: 'Scan & order', step1Wifi: '① Join Wi-Fi', step2Order: '② Order', password: 'Password',
    guestOffWarn: 'Guest ordering is switched off in the settings – guests only see the menu.', openGuestPage: 'Open guest page', menuCard: 'Menu',
    timeZone: 'Time zone (receipts & reports)', via: 'Who prints?',
    access: 'Menu access', acIntro: 'Choose which users see which menu items. Without changes, the standard of the role applies. The server checks these rights too – a hidden area can’t be reached via a link either.', acStd: 'Standard', acCustom: 'Custom', acReset: 'Standard', acResetTitle: 'Reset to the standard of the role', acAdminAll: 'Admins always see everything', acUser: 'User', acNone: 'No menu item is enabled for your user yet. Please ask an admin (Admin → Menu access).', acServiceHint: 'Service shows open table orders – useful when guest ordering is set to “table service”.', acRoleChange: 'If you change a user’s role, the standard of the new role applies again.', acSaved: 'Saved – applies immediately, also on devices already logged in.',
    netTimeout: 'The server is not responding – check internet/Wi-Fi', netError: 'No connection to the server', jsError: 'Error',
    printmatrix: 'Registers & printing', pmIntro: 'Set what gets printed where for every order: where the customer receipt goes and which pickup vouchers are printed per category and printer. “Voucher per category” = one voucher per category with all its products – guests fetch e.g. drinks at the bar and food at the kitchen with them. “Vouchers” = one voucher per item. “Slip (combined)” = one slip with all items of these categories (e.g. as a kitchen ticket). The standard matrix applies to everyone; individual users can get their own.',
    pmStation: 'Register printer', pmStationHint: 'the printer the selling register device uses (🖨️ above the order)', pmNone: '–', pmReceipt: 'Slip (combined)', pmCategory: 'Voucher per category', pmVoucher: 'Vouchers', pmBoth: 'Slip + vouchers',
    pmCustomer: 'Customer receipt (all items with prices, given/change) at the register printer', pmAll: 'all …', pmNoPrinters: 'First add at least one printer under “Printers”.',
    stock: 'On stock', stockPh: 'empty = unlimited', unlimited: 'unlimited', soldOut: 'sold out', left: 'left', lowStockSetting: 'Warn the registers when stock falls below',
    lowWarn: 'Only', soldOutWarn: 'is sold out', notEnough: 'No more available', exportJson: 'Export (backup)', exportCsv2: 'Export (Excel/CSV)', importBtn: 'Import',
    importTitle: 'Import products', importFile: 'File (.json from the export or .csv/Excel)', importMode: 'How to import?',
    modeMerge: 'Merge – update same names, add new ones, delete nothing', modeReplace: 'Replace – products not in the file are deleted',
    preview: 'Preview', doImport: 'Import now', impNew: 'new', impUpd: 'changed', impSame: 'unchanged', impDel: 'deleted', impCats: 'new categories', impSkip: 'skipped',
    imported: 'Import finished', csvHint: 'CSV columns: Kategorie; Produkt; Preis; Lagerstand; Aktiv; Reihenfolge – easiest: export first, edit in Excel, import again.',
    restock: 'Change stock', undo: 'Undo', typeAmount: 'Type amount', exactNoChange: 'Exact – no change', swOn: 'on', swOff: 'off', guestOrderCol: 'Guest orders', guestCats: 'Which categories can guests order?',
    guestCatsHint: 'Categories switched off disappear from the guest page at once (within 30 seconds on phones that already have it open). The register can still sell everything.', notForGuests: 'not for guest orders', service: 'Service', waiterRole: 'Service (waiter)', mobileRole: 'Waiter with phone (mobile register)', mobileShort: 'Phone register', cartEmpty: 'Empty',
    cdTitle: 'Customer display', cdIntro: 'A screen (e.g. iPad mini) shows the guest live what is entered at THIS register: products, total, and when paying the amount given and change.', cdOn: 'Turn on the customer display for this register', cdCode: 'Code of this register', cdStep1: 'Scan this QR code on the iPad or open the address:', cdStep2: 'Or enter the code there.', cdStep3: 'Tip: in Safari use “Share → Add to Home Screen” and set Settings → Display → Auto-Lock to “Never”.', cdNew: 'New code', cdNewConfirm: 'Create a new code? Displays already paired must be paired again.', cdLinked: 'Connected displays', cdOffHint: 'Only this register is affected – every register device has its own code.', cartItems: 'items', cartShow: 'Show order', cartHide: 'Back to products', svOpen: 'Open', svReady: 'Ready to deliver', svPrep: 'Being prepared',
    svToCollect: 'to collect', svAll: 'All', svNone: 'No open table orders.', svNoneHint: 'New orders appear here automatically.', svReadyMsg: 'is ready – please deliver',
    svNewMsg: 'New order', svSlip: 'Slip', svMin: 'min', svOffHint: 'Table ordering is off. Choose “On – guest orders with table number …” under Admin → Settings → Guest ordering.',
    guestPrinter: 'Printer for guest orders (service slip with table and amount)', guestTables: 'Number of tables (table number 1 to …, 0 = no check)', samePrinter: 'same as default register printer',
    svCollected: 'Collected', imageLbl: 'Picture (guest page)', imgChoose: 'Choose picture or take photo', imgChange: 'Other picture', imgRemove: 'Remove picture',
    imgHint: 'Best square, about 512 × 512 px. Scaled down automatically. Pictures with a transparent background are shown whole, photos fill the tile. Drag & drop works too.',
    imgFormat: 'The browser cannot read this image format – please save it as JPG or PNG.', imgUploaded: 'Picture added – tap “Save” to keep it', iconLbl: 'Symbol for the guest page (emoji)', iconAuto: '(automatic – leave empty or enter your own emoji)', events: 'Events', event: 'Event', evActive: 'active', evStored: 'stored', evNew: 'New event',
    evIntro: 'Each event has its own products, prices, stock, print matrix, sales and reports. The active event is used by all registers, the kitchen and the guest page. Users, printers and currencies are shared.',
    evActivate: 'Activate', evReport: 'Report', evRename: 'Rename', evSales: 'Sales', evRevenue: 'Revenue', evPeriod: 'Period', evProducts: 'Products', evNoSales: 'no sales yet',
    evName: 'Event name', evNamePh: 'e.g. Pfarrfest 2027', evCopy: 'Copy products, categories & print matrix from', evCopyNone: '– nothing, start empty –',
    evKeepStock: 'Also copy stock levels (otherwise empty = unlimited)', evActivateNow: 'Activate right away (all registers switch immediately)', evCreate: 'Create',
    evConfirmActivate: 'Switch to “{n}”? All registers, the kitchen and the guest page will then use this event. The current one stays fully stored.',
    evConfirmDelete: 'To delete “{n}” permanently, type its exact name. A backup is made automatically first.', evSwitched: 'Event switched', evCreated: 'Event created',
    evOpenGuests: 'There are still open guest orders – switch anyway?', evPastHint: 'Stored event – view only', evCurrent: 'current', dragHint: 'Drag the handle to reorder – the order applies to all registers right away.', orderSaved: 'Order saved',
    pmFor: 'Applies to', pmStd: 'Standard', pmStdHint: 'Standard = for all users without their own print matrix.', pmOwnBadge: 'own', pmUsesStd: '{n} uses the standard matrix.',
    pmMakeOwn: 'Create own print matrix for {n}', pmMakeOwnHint: 'Starts as a copy of the standard matrix. Applies to every sale {n} makes – on any device.',
    pmDropOwn: 'Delete own matrix (back to standard)', pmEditing: 'Own print matrix of {n}', pmReceiptTo: 'Customer receipt (all items with prices, given/change)',
    pmReceiptNone: 'do not print', pmTitleUser: 'Print matrix: {n}',
    sumup: 'SumUp', payCard: 'Card', cardTerminal: 'Card terminal', cardChoose: 'Choose terminal', cardWait: 'Please present the card at the terminal',
    cardWaitSub: 'The amount was sent to “{n}”. This window closes as soon as SumUp confirms the payment.', cardStarting: 'Connecting to the terminal …',
    cardPaid: 'Card paid', cardFailed: 'Card payment not completed', cardCancelled: 'Card payment cancelled', cardUncertain: 'Result unclear',
    cardUncertainHint: 'Please check the terminal: if it shows “payment successful”, tap “Is paid”. Otherwise “Not paid” – and only then try again.',
    cardRetry: 'Try again', cardToCash: 'Pay cash', cardAbort: 'Cancel payment on terminal', cardIsPaid: 'Is paid', cardNotPaid: 'Not paid',
    cardConfirmManual: 'Really book as paid? Only if the terminal shows “payment successful”.', cardVoidRefund: 'Void card payment?\n\n{n} will be refunded to the guest’s card via SumUp. (The SumUp fee is not refunded.)',
    cardVoidNoRefund: 'Void anyway WITHOUT a SumUp refund? (Only if the guest got the money back another way.)', cardRefunded: 'Refunded to the card:', refundedTag: 'refunded', refundSkipped: 'no refund',
    byMethod: 'By payment method', methodCash: 'Cash', methodCard: 'Card',
    suTitle: 'SumUp card terminal (Solo)', suIntro: 'The register sends the amount to a SumUp Solo; the guest pays there by card, phone or watch. The sale is booked and printed only once SumUp confirms the payment.',
    suKey: 'Secret API key', suKeyHint: 'SumUp account → Developers → API keys (“sup_sk_…”). Stays on the server only, never sent to registers.', suKeySaved: 'saved',
    suMerchant: 'Merchant code', suMerchantHint: 'detected automatically', suSave: 'Save', suRemoveKey: 'Remove key', suTest: 'Test connection / load terminals',
    suReaders: 'Paired terminals', suNoReaders: 'No terminal paired yet.', suPair: 'Pair terminal', suPairCode: 'Pairing code', suPairName: 'Name (e.g. Main register)',
    suPairSteps: 'Log out on the Solo → Connections → API → Connect. The Solo shows an 8–9 character code – enter it here.', suRemove: 'Unpair', suRemoveConfirm: 'Unpair terminal “{n}”?',
    suOnline: 'online', suOffline: 'offline', suWebhook: 'Payment notification', suWebhookNone: 'none (polling only) – set from the HTTPS address when saving', suDevice: 'Terminal for this device',
    suDeviceHint: 'Each register remembers its terminal. Can be changed in the payment window.', suTestHint: 'Test without a guest: €10.00 = success, €11.00 = declined (SumUp test account / Virtual Solo only).',
    dashTab: 'Dashboard', tablesTab: 'Tables', dashCompare: 'Compare', dashCompareHint: 'up to 4 events', dashRevenue: 'Revenue', dashSales: 'Sales', dashItems: 'Items',
    dashAvg: 'Avg. per sale', dashByCat: 'Revenue by category', dashTopProd: 'Top products', dashByUser: 'Revenue by register / waiter', dashCurve: 'Revenue over time (cumulative, from the first sale)',
    dashHours: 'Revenue by time of day', dashByDay: 'Revenue per day', dashAll: 'Dashboard', dashCat: 'Category', dashProd: 'Product', dashUser: 'Register', dashClickHint: 'Tap a bar for details',
    dashNoData: 'No sales yet.', dashShowAll: 'show all {n}', dashShowLess: 'less', dashHoursSince: 'hours after the first sale', dashVs: 'vs.', dashOnlyActive: 'For cashiers: only own sales of the running event.',
    kdTitle: 'Registers & printing', kdIntro: 'A register is a login (e.g. “Bar”, “Cold kitchen”, “Main register”) – or a waiter with a handheld. Set what each register sells and what it prints on which printer.',
    kdSellTitle: '1 · Selling – which register sells which categories', kdSellHint: 'The register only shows the ticked categories. Main registers: “All”.',
    kdPrintTitle: '2 · Printing – what goes from which register to which printer', kdGroupDesks: 'Registers', kdGroupWaiters: 'Waiters with handheld', kdGroupOther: 'Other',
    kdGuest: 'Guest orders (QR)', kdNew: 'New users (standard)', kdNewHint: 'applies to users created later', kdAll: 'All', kdStdPill: 'as standard',
    kdReceipt: 'Customer receipt', kdReceiptHint: 'all items with prices, total, given/change', kdStation: 'This device’s printer', kdStationHint: 'the printer the selling device uses (🖨️ above the order)',
    kdHandheld: 'Handheld (built-in printer)', kdGuestPrinter: 'Guest-order printer', kdModeCat: 'Category voucher', kdModeVoucher: 'Single vouchers', kdModeSlip: 'Order slip', kdModeBoth: 'Slip + vouchers',
    kdModesHint: 'Category voucher = one pickup voucher per category with all its products · Single vouchers = one per item · Order slip = one slip with all items (e.g. for the kitchen)',
    kdQuick: 'Quick: everything from {n} to', kdQuickAs: 'as', kdApply: 'Apply', kdCopyWaiters: 'Use this setup for all waiters', kdCopyDesks: 'Use this setup for all registers',
    kdCopyConfirm: 'Copy selling and printing of {n} to {k}?', kdCopied: 'Copied – remember to save', kdNothing: 'This register prints nothing.', kdNoCats: 'sells no category',
    kdOverview: 'Overview', kdSells: 'sells', kdSellsAll: 'everything', kdNoReceipt: 'no receipt', kdPrintsFor: 'Printed for each order from {n}', kdUnsaved: 'Unsaved changes', kdNotSold: 'not sold here',
    pmSummary: 'Printed for each order', pmNothing: 'Nothing is printed.', pmUnsaved: 'Unsaved changes', viaDirect: 'This server directly (server is on site)', viaBridge: 'Print bridge on site (server on the internet)', bridge: 'Print bridge',
    bridgeHint: 'When Festkassa runs on the internet, the server cannot reach the printers at the festival. A computer on site (e.g. the Mac running “Druck-Brücke”) then fetches the print jobs and sends them to the printers on the local network or via USB.',
    bridgesTitle: 'Print bridges', bridgeWhich: 'Print bridge (location / Wi-Fi)', bridgesMulti: 'One print bridge per Wi-Fi or location: each bridge only prints to the printers assigned to it. The computer running the bridge must be on the same network as those printers.',
    bridgeAdd: 'Add another print bridge', bridgeAddPh: 'Name, e.g. Bar or Kitchen', bridgeRename: 'Rename', bridgeDelete: 'Delete', bridgeDelConfirm: 'Delete print bridge “{n}”? Its printers are moved to the standard bridge.',
    bridgePrinters: 'Printers', bridgeNoPrinters: 'no printers assigned yet', bridgeFrom: 'from',
    bhRun: 'running', bhRunOn: 'running on', bhHostOff: 'computer is offline', bhNotConn: 'not connected', bhStarting: 'starting …', bhBadKey: 'key invalid', bhNoServer: 'no connection to the server',
    bhConnect: 'Connect', bhDisconnect: 'Disconnect', bhOn: 'on', bhMove: 'Move to another computer', bhOffline: 'offline', bhOnline: 'online',
    bhHosts: 'Computers with the print bridge program', bhNoHosts: 'No computer found yet. First install the print bridge program once on the computer on site (see below) – it then appears here by itself.',
    bhForget: 'Remove', bhForgetConfirm: 'Remove computer “{n}” from the list? Its print bridges stop there.', bhPrinted: 'printed', bhNoBridges: 'no print bridge',
    bhInstallT: 'Install once on every computer on site', bhInstall: 'The program runs invisibly in the background and starts automatically with the computer. After that, just tap “Connect” here.',
    bhMac: 'Mac: in the Festkassa-Mac folder, double-click “Druck-Brücke einrichten.command” (if macOS blocks it: right-click → Open) and confirm the server address with Enter.',
    bhWin: 'Windows PC: “2 - Druck-Bruecke einrichten.bat” · mini-PC register: “1 - Einrichten.bat” – double-click and confirm the server address with Enter.',
    bhPi: 'Raspberry Pi / Linux (in the Festkassa folder): node deploy/bridge/bridge-setup.js install {u}',
    bhManual: 'Manually with a key (terminal)', bhPickHost: 'Computer',
    bridgeOn: 'connected', bridgeOff: 'not connected', bridgeLast: 'last seen', bridgeKey: 'Bridge key', bridgeAddr: 'Server address', newKey: 'Generate new key',
    confirmNewKey: 'Generate a new key? The running print bridge must then be restarted with the new key.', bridgeCmd: 'Or in a terminal', waiting: 'waiting', copy: 'Copy', copied: 'Copied',
    defaultPinWarn: 'Security: you are still using the default PIN 1234. Please change it now – especially if Festkassa runs on the internet.', changeNow: 'Change now', viaBridgeShort: 'via bridge',
  },
};
let LANG = localStorage.getItem('lang') || 'de';
const t = (k) => (I18N[LANG] && I18N[LANG][k]) ?? I18N.de[k] ?? k;

// ------------------------------------------------------------------ state
const S = {
  token: localStorage.getItem('token') || '',
  me: null, settings: {}, currencies: [], categories: [], products: [], printers: [], users: [],
  view: 'pos', cats: (() => { try { const v = JSON.parse(localStorage.getItem('posCats')); return Array.isArray(v) ? v : []; } catch (e) { return []; } })(), cart: [], lastSale: null, modal: null, adminTab: 'products',
  login: { users: [], sel: '', pin: '' },
  kds: { sales: [], showDone: false, seen: null, online: true },
  bridge: null,
  guest: { pending: [], unpaid: [] }, guestOrder: null, qr: { urls: [], url: '', from: 1, to: 20, general: true },
  fests: null,
  rep: { eventId: '', range: 'today', from: '', to: '', userId: '', data: null, sales: [] },
  repTab: localStorage.getItem('repTab') || 'dash',
  dash: { events: [], path: [], data: null, key: '', more: {} },
};
const $app = document.getElementById('app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// The Festkassa Android app (handheld with built-in printer) is reachable in two ways:
// - inside the app's own web view: window.FestkassaApp (JS bridge)
// - in Chrome, on devices whose web view is too old: the app's print helper at http://127.0.0.1:41414
let APP = window.FestkassaApp || null;
const HELPER = 'http://127.0.0.1:41414';
let helperQueue = Promise.resolve();
async function sendToHelper(b64) {
  try {
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const tm = ctl ? setTimeout(() => ctl.abort(), 90000) : null;
    const r = await fetch(`${HELPER}/print`, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: b64, signal: ctl ? ctl.signal : undefined });
    if (tm) clearTimeout(tm);
    const j = await r.json();
    if (!j.ok) window.festkassaPrintResult(false, j.error || '?');
  } catch (e) { window.festkassaPrintResult(false, e.message); }
}
async function probePrintHelper() {
  if (APP || !/Android/i.test(navigator.userAgent)) return;
  try {
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const tm = ctl ? setTimeout(() => ctl.abort(), 2500) : null;
    const r = await fetch(`${HELPER}/info`, { signal: ctl ? ctl.signal : undefined, cache: 'no-store' });
    if (tm) clearTimeout(tm);
    const info = await r.json();
    if (!info || !info.ok) return;
    APP = {
      helper: true,
      // one job at a time: the next one is only sent once the printer has taken the previous one
      print: (b64) => { helperQueue = helperQueue.then(() => sendToHelper(b64)); return helperQueue; },
      info: () => JSON.stringify(info),
      setup: () => { fetch(`${HELPER}/setup`, { method: 'POST' }).catch(() => {}); },
    };
    render();
  } catch (e) { /* no helper on this device */ }
}
probePrintHelper();
const handheldPrinter = () => S.printers.find((p) => p.type === 'handheld');
// the printer of this device: chosen per device; in the app the built-in printer is the default
const stationPrinter = () => localStorage.getItem('stationPrinter') || (APP && handheldPrinter() ? handheldPrinter().id : '');

// ------------------------------------------------------------------ money
const curBy = (code) => S.currencies.find((c) => c.code === code);
const baseCur = () => curBy(S.settings.baseCurrency) || S.currencies[0] || { code: 'EUR', symbol: '€', rate: 1, decimals: 2 };
const baseDec = () => baseCur().decimals ?? 2;
function money(cents, code) {
  const b = baseCur(); const c = (code && curBy(code)) || b;
  let v = cents / 10 ** baseDec();
  if (c.code !== b.code) v *= c.rate;
  const s = v.toLocaleString(LANG === 'de' ? 'de-AT' : 'en-GB', { minimumFractionDigits: c.decimals ?? 2, maximumFractionDigits: c.decimals ?? 2 });
  return `${c.symbol || c.code} ${s}`;
}
const inCur = (cents, code) => { const c = curBy(code) || baseCur(); return +(cents / 10 ** baseDec() * c.rate).toFixed(c.decimals ?? 2); };
function parseMoney(str) { // "4,50" or "4.50" → number in units
  const s = String(str).trim().replace(/\s/g, '').replace(/[^\d,.\-]/g, '');
  if (!s) return NaN;
  const norm = s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s;
  return Number(norm);
}
const unitsToCents = (u) => Math.round(u * 10 ** baseDec());
const centsToInput = (c) => (c / 10 ** baseDec()).toFixed(baseDec()).replace('.', LANG === 'de' ? ',' : '.');

// ------------------------------------------------------------------ api
async function api(method, url, body) {
  // never wait forever (old devices, flaky mobile data): give up after 25 s with a clear message
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = ctl ? setTimeout(() => ctl.abort(), 25000) : null;
  let r;
  try {
    r = await fetch('/api/' + url, {
      method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + S.token },
      body: body !== undefined ? JSON.stringify(body) : undefined, signal: ctl ? ctl.signal : undefined,
    });
  } catch (e) {
    throw new Error(e && e.name === 'AbortError' ? t('netTimeout') : `${t('netError')} (${e && e.message || e})`);
  } finally { if (timer) clearTimeout(timer); }
  if (r.status === 401 && url !== 'login') { S.me = null; S.token = ''; localStorage.removeItem('token'); toast(t('sessionExpired'), true); showLogin(); throw new Error('401'); }
  const ct = r.headers.get('content-type') || '';
  const data = ct.includes('json') ? await r.json() : await r.blob();
  if (!r.ok) { const err = new Error(data.error || r.statusText); err.data = data; err.status = r.status; throw err; }
  return data;
}
// download a file from the API as it is (no JSON parsing – the backup is JSON but must stay a file)
async function apiDownload(url, filename) {
  const r = await fetch('/api/' + url, { headers: { Authorization: 'Bearer ' + S.token } });
  if (r.status === 401) { S.me = null; S.token = ''; localStorage.removeItem('token'); toast(t('sessionExpired'), true); showLogin(); throw new Error('401'); }
  if (!r.ok) { let m = r.statusText; try { m = (await r.json()).error || m; } catch {} throw new Error(m); }
  const blob = await r.blob();
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
window.festkassaPrintResult = (ok, msg) => { if (!ok) toast(`${t('printFailed')} (${t('appPrintFail')}): ${msg}`, true); };
function toast(msg, err) {
  const d = document.createElement('div'); d.textContent = msg; if (err) d.className = 'err';
  document.getElementById('toast').appendChild(d);
  setTimeout(() => d.remove(), err ? 6000 : 2500);
}
const fail = (e) => { if (e.message !== '401') toast(e.message, true); };

// ------------------------------------------------------------------ printing in the browser
function padLR(l, r, w) {
  l = String(l); r = String(r);
  if (l.length + r.length + 1 > w) {
    const lines = []; let rest = l;
    while (rest.length + r.length + 1 > w) { let c = rest.lastIndexOf(' ', w); if (c <= 0) c = w; lines.push(rest.slice(0, c)); rest = rest.slice(c).trimStart(); }
    return lines.join('\n') + '\n' + rest + ' '.repeat(Math.max(1, w - rest.length - r.length)) + r;
  }
  return l + ' '.repeat(w - l.length - r.length) + r;
}
function docToHtml(doc, width) {
  let out = '';
  for (const op of doc) {
    const st = `text-align:${op.align || 'left'};font-weight:${op.bold ? 700 : 400};${op.big ? 'font-size:2em;' : ''}`;
    if (op.t === 'text') out += `<div style="${st}">${esc(op.s) || '&nbsp;'}</div>`;
    else if (op.t === 'lr') out += `<div style="${st}">${esc(padLR(op.l, op.r, op.big ? Math.floor(width / 2) : width))}</div>`;
    else if (op.t === 'line') out += `<div>${'-'.repeat(width)}</div>`;
    else if (op.t === 'feed') out += '<div>&nbsp;</div>'.repeat(op.n || 1);
  }
  return `<section>${out}</section>`;
}
function browserPrint(docs, width = 48) {
  if (!docs || !docs.length) return;
  const paper = width >= 42 ? 80 : 58, content = paper - 8;
  const fs = (content / (width * 0.6)).toFixed(3);
  const f = document.getElementById('printframe');
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    @page { size: ${paper}mm auto; margin: 0; }
    body { margin: 0; padding: 2mm 4mm; font-family: "Courier New", monospace; font-size: ${fs}mm; line-height: 1.25; color: #000; }
    section { width: ${content}mm; white-space: pre-wrap; page-break-after: always; break-after: page; }
    section:last-child { page-break-after: auto; break-after: auto; }
  </style></head><body>${docs.map((d) => docToHtml(d, width)).join('')}</body></html>`;
  f.srcdoc = html;
  f.onload = () => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { toast(e.message, true); } };
}
// ------------------------------------------------------------------ chart tooltips (data-tip on any element)
let vtip = null;
function showTip(el, x, y) {
  if (!vtip) { vtip = document.createElement('div'); vtip.id = 'vtip'; document.body.appendChild(vtip); }
  vtip.textContent = el.getAttribute('data-tip');
  vtip.style.display = 'block';
  const r = vtip.getBoundingClientRect(), vw = window.innerWidth;
  vtip.style.left = `${Math.max(6, Math.min(vw - r.width - 6, x + 14))}px`;
  vtip.style.top = `${Math.max(6, y - r.height - 12)}px`;
  const svg = el.ownerSVGElement, gx = el.getAttribute('data-gx');
  if (svg) { const g = svg.querySelector('.guide'); if (g) { if (gx) { g.setAttribute('x1', gx); g.setAttribute('x2', gx); g.style.display = ''; } else g.style.display = 'none'; } }
}
function hideTip() { if (vtip) vtip.style.display = 'none'; document.querySelectorAll('svg .guide').forEach((g) => (g.style.display = 'none')); }
document.addEventListener('pointermove', (e) => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) showTip(el, e.clientX, e.clientY); else if (vtip && vtip.style.display === 'block') hideTip(); });
document.addEventListener('pointerdown', (e) => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el && e.pointerType !== 'mouse') showTip(el, e.clientX, e.clientY); });
document.addEventListener('scroll', hideTip, true);
function joinB64(list) {
  if (list.length === 1) return list[0];
  let bin = '';
  for (const b64 of list) bin += atob(b64);
  return btoa(bin);
}
function handlePrint(print) {
  if (!print) return;
  if (print.browserDocs && print.browserDocs.length) browserPrint(print.browserDocs, print.width);
  if (print.deviceData && print.deviceData.length) {
    // all documents of one checkout go to the built-in printer as ONE job, in the order the server built them
    // (receipt first, then vouchers) – separate jobs could overtake each other or get lost
    if (APP) APP.print(joinB64(print.deviceData));
    else toast(t('needApp'), true);
  }
  for (const e of print.errors || []) toast(`${t('printFailed')}: ${e}`, true);
}

// ------------------------------------------------------------------ login
async function showLogin() {
  S.view = 'login';
  try {
    const d = await fetch('/api/login-users').then((r) => r.json());
    S.login.users = d.users; S.settings.festivalName = d.festivalName;
    if (!localStorage.getItem('lang') && d.language) LANG = d.language;
  } catch (e) { toast(e.message, true); }
  S.login.pin = '';
  if (!S.login.users.find((u) => u.id === S.login.sel)) S.login.sel = S.login.users.length === 1 ? S.login.users[0].id : '';
  render();
}
function renderLogin() {
  const L = S.login;
  return `<div class="login"><div class="box">
    <div class="row" style="justify-content:space-between"><h1>${esc(S.settings.festivalName || 'Festkassa')}</h1>${langBtn()}</div>
    <div class="muted">${t('who')}</div>
    <div class="userpick">${L.users.map((u) => `<button data-act="pickUser" data-id="${u.id}" class="${u.id === L.sel ? 'sel' : ''}">${esc(u.name)}</button>`).join('')}</div>
    ${L.sel ? `<div class="muted" style="text-align:center">${t('pin')}</div>
      <div class="pindots">${Array.from({ length: Math.max(4, L.pin.length) }, (_, i) => `<span class="${i < L.pin.length ? 'on' : ''}"></span>`).join('')}</div>
      <div class="pinpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-act="pin" data-k="${n}">${n}</button>`).join('')}
        <button data-act="pin" data-k="C">⌫</button><button data-act="pin" data-k="0">0</button><button class="primary" data-act="pin" data-k="OK">OK</button></div>` : ''}
    ${APP && APP.setup ? `<div style="text-align:center;margin-top:.8em"><button class="small ghost" data-act="appSetup">⚙️ ${t('appServer')}</button></div>` : ''}
  </div></div>`;
}
const langBtn = () => `<button class="small ghost" data-act="lang" title="Language">${LANG === 'de' ? '🇬🇧 EN' : '🇦🇹 DE'}</button>`;
async function doLogin() {
  try {
    const d = await api('POST', 'login', { userId: S.login.sel, pin: S.login.pin });
    S.token = d.token; localStorage.setItem('token', d.token);
    await boot();
  } catch (e) { S.login.pin = ''; render(); toast(/PIN|401|403/i.test(e.message) ? t('wrongPin') : e.message, true); }
}

const roleName = (r) => r === 'admin' ? t('administrator') : r === 'kitchen' ? t('kitchenRole') : r === 'waiter' ? t('waiterRole') : r === 'mobile' ? t('mobileRole') : t('cashier');
// phone layout: small screens (e.g. iPhone SE) and users with the role "waiter with phone"
const isPhone = () => window.innerWidth <= 480 || (S.me && S.me.role === 'mobile');

let resizeT = null;
window.addEventListener('resize', () => { tpScale(); clearTimeout(resizeT); resizeT = setTimeout(() => { if (S.me && !S.modal && !DRAG) render(); }, 200); });

// ------------------------------------------------------------------ customer display (screen facing the guest)
const CD_ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function cdCode() {
  let c = localStorage.getItem('regDisplayCode');
  if (!/^[A-Z0-9]{6}$/.test(c || '')) {
    const r = crypto.getRandomValues(new Uint8Array(6)); c = '';
    for (let i = 0; i < r.length; i++) c += CD_ALPHA[r[i] % CD_ALPHA.length];
    localStorage.setItem('regDisplayCode', c);
  }
  return c;
}
const cdOn = () => localStorage.getItem('regDisplayOn') === '1';
function displayState() {
  const m = S.modal && S.modal.kind === 'pay' ? S.modal : null;
  const base = { lang: LANG, lines: [], count: 0, total: '', given: '', change: '', short: false, table: '' };
  if (!m && S.view !== 'pos') return { ...base, mode: 'idle' };
  let lines = [];
  if (m && m.saleId) { // collecting a guest / table order
    const g = (S.guest.unpaid || []).concat(S.guest.pending || []).find((x) => x.id === m.saleId);
    lines = g && g.items ? g.items.map((i) => ({ name: i.name, qty: i.qty, cents: i.price * i.qty })) : [];
    base.table = m.table || '';
  } else {
    lines = S.cart.map((l) => { const p = prodById(l.productId); return p ? { name: p.name, qty: l.qty, cents: p.price * l.qty } : null; }).filter(Boolean);
    if (S.guestOrder && S.guestOrder.table) base.table = S.guestOrder.table;
  }
  if (!m && !lines.length) {
    const d = S.dispDone;
    return d && Date.now() - d.ts < 4000 ? { ...base, mode: 'done', total: d.total, given: d.given, change: d.change } : { ...base, mode: 'idle' };
  }
  const total = m ? payTotal(m) : cartTotal();
  const st = { ...base, mode: m ? 'pay' : 'cart', lines: lines.map((l) => ({ name: l.name, qty: l.qty, amount: money(l.cents) })),
    count: lines.reduce((a, l) => a + (l.cents >= 0 ? l.qty : 0), 0), total: money(total) };
  if (m) {
    const c = curBy(m.currency) || baseCur(), g = parseMoney(m.given);
    if (Number.isFinite(g)) {
      const givenBase = Math.round(g / c.rate * 10 ** baseDec()), ch = givenBase - total;
      st.given = money(givenBase); st.short = ch < 0; st.change = ch === 0 ? '' : money(Math.abs(ch));
    }
  }
  return st;
}
let cdLast = '', cdTimer = null;
function syncDisplay(force) {
  if (!cdOn() || !S.me) return;
  const st = displayState(), sig = JSON.stringify(st);
  if (sig === cdLast && !force) return;
  cdLast = sig; clearTimeout(cdTimer);
  cdTimer = setTimeout(() => {
    api('PUT', `display/${cdCode()}`, st).then((r) => { if (S.cdLinked !== r.displays) { S.cdLinked = r.displays; if (S.modal && S.modal.kind === 'cdisplay') render(); } }).catch(() => { cdLast = ''; });
  }, 120);
}

// re-send regularly: shows the number of connected displays and restores a display after a server restart
let cdBeat = 0;
setInterval(() => { if (!cdOn() || !S.me) return; cdBeat++; if ((S.modal && S.modal.kind === 'cdisplay') || cdBeat % 10 === 0) syncDisplay(true); }, 3000);

// ------------------------------------------------------------------ full screen (hides Chrome's address bar, e.g. on handhelds)
// Browsers only allow full screen after a tap, so when it is switched on for this device,
// the first tap after loading (or after returning to the page) enters full screen again.
// running as the installed full-screen app ("Zum Startbildschirm hinzufügen") → already full screen, no button needed
const isInstalledApp = () => !!(window.matchMedia && (matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches));
const fsSupported = () => !isInstalledApp() && !!(document.documentElement.requestFullscreen && document.fullscreenEnabled) && ('ontouchstart' in window || /Android/i.test(navigator.userAgent));
const fsWanted = () => localStorage.getItem('fullscreen') === '1';
function enterFs() { if (!document.fullscreenElement && fsSupported()) document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); }
document.addEventListener('pointerup', () => { if (fsWanted() && !document.fullscreenElement) enterFs(); }, true);
document.addEventListener('fullscreenchange', () => { if (S.me) render(); });
// service worker: only needed so Chrome offers to install Festkassa as a full-screen app
let installPrompt = null;
if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('/sw.js').catch(() => {});
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installPrompt = e; if (S.me) render(); });
window.addEventListener('appinstalled', () => { installPrompt = null; toast(t('kioskDone')); if (S.me) render(); });

// ------------------------------------------------------------------ menu access
const VIEW_ORDER = ['pos', 'service', 'tables', 'kitchen', 'reports', 'admin'];
const canView = (v) => !!S.me && (S.me.views || []).includes(v);
const firstView = () => VIEW_ORDER.find(canView) || 'none';

// ------------------------------------------------------------------ boot
async function boot() {
  try {
    const d = await api('GET', 'bootstrap');
    Object.assign(S, { event: d.event, events: d.events, me: d.me, settings: d.settings, currencies: d.currencies, categories: d.categories, products: d.products, printers: d.printers, users: d.users, lastSale: d.lastSale, sumup: d.sumup || { enabled: false, readers: [] } });
    if (!localStorage.getItem('lang') && d.settings.language) LANG = d.settings.language;
    if (!canView(S.view)) S.view = firstView();
    connectLive();
    if (canView('pos') || canView('service') || canView('tables')) loadGuests();
    if (S.view === 'kitchen') await loadKitchen(); else render();
  } catch (e) { if (e.message !== '401') { toast(e.message, true); showLogin(); } }
}

// ------------------------------------------------------------------ shell
// Update the page in place: only elements whose HTML changed are touched. Much faster on
// slow devices than replacing everything, and keeps scroll positions and focus.
const TPL = document.createElement('template');
function morph(parent, html) {
  TPL.innerHTML = html;
  patchChildren(parent, TPL.content);
}
function patchChildren(oldP, newP) {
  const oldK = oldP.childNodes, newK = Array.prototype.slice.call(newP.childNodes);
  for (let i = 0; i < newK.length; i++) {
    const n = newK[i], o = oldK[i];
    if (!o) { oldP.appendChild(n); continue; }
    patchNode(o, n);
  }
  while (oldP.childNodes.length > newK.length) oldP.removeChild(oldP.lastChild);
}
function patchNode(o, n) {
  if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName || (o.nodeType === 1 && (o.getAttribute('type') !== n.getAttribute('type')))) { o.parentNode.replaceChild(n, o); return; }
  if (o.nodeType !== 1) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; return; }
  if (o.outerHTML === n.outerHTML) return; // unchanged – also keeps what the user is typing
  const tag = o.nodeName;
  // form fields: take over the new value only if the HTML's value changed (otherwise keep what was typed)
  if (tag === 'INPUT') {
    const before = o.getAttribute('value'), after = n.getAttribute('value'), wasChecked = o.hasAttribute('checked');
    syncAttrs(o, n);
    if (o.type === 'checkbox' || o.type === 'radio') { if (wasChecked !== n.hasAttribute('checked')) o.checked = n.hasAttribute('checked'); }
    else if (o.type !== 'file' && before !== after) o.value = after || '';
    return;
  }
  if (tag === 'TEXTAREA') { const before = o.textContent; syncAttrs(o, n); if (before !== n.textContent) { o.textContent = n.textContent; o.value = n.textContent; } return; }
  if (tag === 'SELECT') {
    const selOf = (el) => { const x = el.querySelector('option[selected]'); return x ? x.value : null; };
    const before = selOf(o), after = selOf(n);
    syncAttrs(o, n);
    if (o.innerHTML !== n.innerHTML) { const live = o.value; o.innerHTML = n.innerHTML; if (before === after && Array.prototype.some.call(o.options, (x) => x.value === live)) o.value = live; }
    else if (before !== after) o.value = after === null ? (o.options[0] ? o.options[0].value : '') : after;
    return;
  }
  syncAttrs(o, n);
  patchChildren(o, n);
}
function syncAttrs(o, n) {
  for (let i = o.attributes.length - 1; i >= 0; i--) { const a = o.attributes[i].name; if (!n.hasAttribute(a)) o.removeAttribute(a); }
  for (let i = 0; i < n.attributes.length; i++) { const a = n.attributes[i]; if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value); }
}
// ------------------------------------------------------------------ line icons (top bar)
const ICONS = {
  pos: '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><rect x="8" y="5.5" width="8" height="4" rx="1"/><path d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01"/>',
  service: '<path d="M4 17h16M5.5 17a6.5 6.5 0 0 1 13 0M12 7.5V6M10.5 6h3M3 20h18"/>',
  tables: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><circle cx="17.5" cy="6.5" r="3.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  kitchen: '<path d="M7 21h10M8 17h8v4H8zM8 17c-3 0-5-2.2-5-4.8C3 9.6 5 8 7.2 8.2 7.8 5.8 9.7 4 12 4s4.2 1.8 4.8 4.2C19 8 21 9.6 21 12.2 21 14.8 19 17 16 17"/>',
  reports: '<path d="M4 20h16M7 16V11M12 16V6M17 16v-3"/>',
  admin: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  logo: '<path d="M4 4h16v16l-2.7-1.6L14.7 20 12 18.4 9.3 20l-2.6-1.6L4 20z"/><path d="M8 9h8M8 13h5"/>',
  fsOn: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  fsOff: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  logout: '<path d="M12 3v9M6.3 6.3a8 8 0 1 0 11.4 0"/>',
};
const ico = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>`;
let lastAutofocus = null;
function render() {
  if (DRAG) { DRAG.pendingRender = true; return; } // finish the drag first
  if (S.view === 'login' || !S.me) { morph($app, renderLogin()); return; }
  const label = { tables: t('tables'), pos: t('pos'), service: t('service'), kitchen: t('kitchen'), reports: t('reports'), admin: t('admin') };
  const navBadge = { service: S.guest.unpaid.length && S.me.role !== 'waiter' ? S.guest.unpaid.length : 0 };
  const nav = VIEW_ORDER.filter(canView).map((v) => [v, label[v]]);
  let body = `<div class="page"><div class="card hint">🔒 ${t('acNone')}</div></div>`;
  if (S.view === 'pos') body = renderPos();
  else if (S.view === 'reports') body = repTabs() + (S.repTab === 'dash' ? renderDash() : renderReports());
  else if (S.view === 'admin') body = renderAdmin();
  else if (S.view === 'kitchen') body = renderKitchen();
  else if (S.view === 'service') body = renderService();
  else if (S.view === 'tables') body = renderTables();
  morph($app, `<div class="app">
    <div class="topbar noprint"><span class="title"><span class="logo">${ico('logo')}</span><span class="tt">${esc(S.settings.festivalName || 'Festkassa')}</span></span>
      <nav>${nav.map(([k, l]) => `<button data-act="nav" data-v="${k}" class="${S.view === k ? 'active' : ''}" title="${esc(l)}" aria-label="${esc(l)}">${ico(k)}<span class="nl">${esc(l)}</span>${navBadge[k] ? `<span class="nb">${navBadge[k]}</span>` : ''}</button>`).join('')}</nav>
      <div class="who">${fsSupported() ? `<button class="small ic" data-act="fullscreen" title="${t('fullscreen')}" aria-label="${t('fullscreen')}">${ico(document.fullscreenElement ? 'fsOff' : 'fsOn')}</button>` : ''}${isPhone() ? '' : langBtn()}<button class="small me ${isPhone() ? 'ic' : ''}" data-act="myPin" title="${esc(S.me.name)} – ${t('changePin')}">${ico('user')}${isPhone() ? '' : esc(S.me.name)}</button><button class="small ic" data-act="logout" title="${t('logout')}" aria-label="${t('logout')}">${ico('logout')}</button></div>
    </div>
    ${S.me.defaultPin ? `<div class="pinwarn noprint">⚠️ ${t('defaultPinWarn')} <button class="small primary" data-act="myPin">${t('changeNow')}</button></div>` : ''}
    <div class="main">${body}</div></div>${S.modal ? renderModal() : ''}`);
  const f = document.querySelector('[autofocus]');
  if (f && f !== lastAutofocus) { f.focus(); if (f.select) f.select(); } // only when it newly appears
  lastAutofocus = f;
  syncDisplay();
  tpScale();
}

// ------------------------------------------------------------------ POS
const cats = () => [...S.categories].sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name));
const catById = (id) => S.categories.find((c) => c.id === id);
const prodById = (id) => S.products.find((p) => p.id === id);
const cartTotal = () => S.cart.reduce((a, l) => a + (prodById(l.productId)?.price || 0) * l.qty, 0);

// categories this register (logged-in user) sells – set by the admin under "Kassen & Druck"
function myDesk() { const ds = S.settings.desks || {}; return ds[S.me?.id] || ds['*'] || { cats: null }; }
const deskCats = () => { const d = myDesk(); return Array.isArray(d.cats) ? d.cats : null; };
function renderPos() {
  const dc = deskCats();
  const active = S.products.filter((p) => p.active && (!dc || dc.includes(p.categoryId)));
  const usedCats = cats().filter((c) => active.some((p) => p.categoryId === c.id));
  // several categories can be picked at once (kept per device); none picked = all
  const picked = S.cats.filter((id) => usedCats.some((c) => c.id === id));
  const shown = active.filter((p) => !picked.length || picked.includes(p.categoryId))
    .sort((a, b) => (cats().indexOf(catById(a.categoryId)) - cats().indexOf(catById(b.categoryId))) || a.sort - b.sort || a.name.localeCompare(b.name));
  const qtyOf = (id) => S.cart.find((l) => l.productId === id)?.qty || 0;
  const total = cartTotal();
  const ls = S.lastSale;
  const otherCur = S.currencies.filter((c) => c.active && c.code !== baseCur().code);
  const phone = isPhone();
  const count = S.cart.reduce((a, l) => a + l.qty, 0);
  if (!S.cart.length && !ls) S.cartOpen = false;
  return `<div class="pos ${phone ? 'phone' : ''} ${phone && S.cartOpen ? 'cartopen' : ''}">
    <div class="left">
      <div class="cats">
        <button data-act="cat" data-id="" class="${!picked.length ? 'active' : ''}">${t('all')}</button>
        ${usedCats.map((c) => `<button data-act="cat" data-id="${c.id}" style="--c:${esc(c.color)}" class="${picked.includes(c.id) ? 'active' : ''}" aria-pressed="${picked.includes(c.id)}"><span class="dot"></span>${esc(c.name)}</button>`).join('')}
      </div>
      <div class="grid">${shown.map((p) => {
        const q = qtyOf(p.id);
        const st = stockOf(p), out = st !== null && st <= 0, low = st !== null && !out && st < lowLimit();
        const cat = catById(p.categoryId);
        return `<button class="prod ${p.price < 0 ? 'neg' : ''} ${out ? 'soldout' : ''} ${low ? 'low' : ''} ${q ? 'incart' : ''}" style="--c:${esc(cat?.color || '#475569')}" ${out ? 'disabled aria-disabled="true"' : `data-act="addProd" data-id="${p.id}"`}>
          <span class="pic">${esc(window.festIcon ? window.festIcon.product(p, cat) : '🍽️')}</span><span class="pn">${esc(p.name)}</span><span class="price">${money(p.price)}</span>${q ? `<span class="badge">${q}</span>` : ''}
          ${out ? `<span class="stocktag out">${t('soldOut')}</span>` : st !== null ? `<span class="stocktag ${low ? 'low' : ''}">${t('left')} ${st}</span>` : ''}</button>`;
      }).join('')}</div>
    </div>
    ${phone ? `<div class="phonebar">
      <button class="cartsum" data-act="cartToggle" ${S.cart.length || ls ? '' : 'disabled'} aria-label="${S.cartOpen ? t('cartHide') : t('cartShow')}">
        <span class="cnt">${count}</span><span class="grow">${count ? `${count} ${t('cartItems')}` : t('cartEmpty')}</span><b class="num">${money(total)}</b><span class="chev">${S.cartOpen ? '▼' : '▲'}</span></button>
      <button class="primary paybtn" data-act="openPay" ${S.cart.length ? '' : 'disabled'}>${t('pay')}</button></div>` : ''}
    <div class="cart">
      <div class="head"><b>${t('cart')}</b><span class="row">
        ${S.settings.guestMode && S.settings.guestMode !== 'off' ? `<button class="small ${guestCount() ? 'primary' : ''}" data-act="guestInbox">📱 ${t('guests')}${guestCount() ? ` (${guestCount()})` : ''}</button>` : ''}
        <button class="small ghost ${cdOn() ? 'cdon' : ''}" data-act="custDisplay" title="${t('cdTitle')}">🖥️</button>
        <button class="small ghost" data-act="station" title="${t('station')}">🖨️ ${esc(printerName(stationPrinter() || S.settings.defaultPrinterId))}</button>
        <button class="small" data-act="clearCart" ${S.cart.length ? '' : 'disabled'}>${t('clear')}</button></span></div>
      ${S.guestOrder ? `<div class="gbanner">📱 ${t('guestBanner')} <b>${esc(S.guestOrder.code)}</b>${S.guestOrder.table ? ` · ${t('tableShort')} ${esc(S.guestOrder.table)}` : ''}${S.guestOrder.name ? ` · ${esc(S.guestOrder.name)}` : ''}<button class="small ghost" data-act="dropGuest">✕</button></div>` : ''}
      <div class="lines">${S.cart.length ? S.cart.map((l) => {
        const p = prodById(l.productId); if (!p) return '';
        return `<div class="cline"><div><div class="n">${esc(p.name)}</div><div class="muted">${money(p.price)}</div></div>
          <div class="qty"><button data-act="qty" data-id="${p.id}" data-d="-1">−</button><b>${l.qty}</b><button data-act="qty" data-id="${p.id}" data-d="1">+</button>
          <span class="num" style="min-width:5.5em">${money(p.price * l.qty)}</span></div></div>`;
      }).join('') : `<div class="empty">${t('emptyCart')}</div>`}</div>
      <div class="foot">
        <div class="total"><span>${t('total')}</span><span class="num">${money(total)}</span></div>
        ${otherCur.length && S.cart.length ? `<div class="muted num">${otherCur.map((c) => money(total, c.code)).join(' · ')}</div>` : ''}
        <button class="primary paybtn" data-act="openPay" ${S.cart.length ? '' : 'disabled'}>${t('pay')}</button>
        ${ls ? `<div class="lastsale ${ls.voided ? 'void' : ''}"><span class="grow">${t('lastSale')} #${ls.no} · <b>${money(ls.total)}</b>${ls.change > 0 ? ` · ${t('change')} ${money(ls.change)}` : ''}</span>
          <button class="small" data-act="reprint" data-id="${ls.id}">${t('reprint')}</button>
          ${ls.voided && ls.card && ls.card.refund && ls.card.refund.status === 'done' ? `<span class="muted small">↩ ${t('refundedTag')}</span>` : `<button class="small danger" data-act="void" data-id="${ls.id}">${ls.voided ? t('unvoid') : t('voidSale')}</button>`}</div>` : ''}
      </div>
    </div></div>`;
}
function printerName(id) {
  if (!id) return t('noPrinter');
  return S.printers.find((p) => p.id === id)?.name || t('noPrinter');
}
const stockOf = (p) => (p && p.stock !== null && p.stock !== undefined ? p.stock : null);
const lowLimit = () => S.settings.lowStock ?? 5;
function addToCart(id, d = 1) {
  const l = S.cart.find((x) => x.productId === id);
  const st = stockOf(prodById(id));
  if (d > 0 && st !== null && (l ? l.qty : 0) + d > st) { toast(st <= 0 ? `${prodById(id).name} ${t('soldOutWarn')}` : `${t('lowWarn')} ${st} × ${prodById(id).name}`, true); return; }
  if (l) { l.qty += d; if (l.qty <= 0) S.cart = S.cart.filter((x) => x !== l); }
  else if (d > 0) S.cart.push({ productId: id, qty: d });
  render();
}

// pay modal
function openPay() {
  S.modal = { kind: 'pay', currency: baseCur().code, given: '', note: S.guestOrder?.note || '' };
  render();
}
const payTotal = (m) => (m && m.saleId ? m.fixedTotal : cartTotal());
function renderPay(m) {
  const total = payTotal(m);
  const c = curBy(m.currency) || baseCur();
  const totalC = inCur(total, c.code);
  const given = parseMoney(m.given);
  const change = Number.isFinite(given) ? Math.round(given / c.rate * 10 ** baseDec()) - total : null;
  const active = S.currencies.filter((x) => x.active);
  return `<div class="modal">
    ${active.length > 1 ? `<div class="curpick">${active.map((x) => `<button class="small ${x.code === c.code ? 'sel' : ''}" data-act="payCur" data-code="${esc(x.code)}">${esc(x.code)}</button>`).join('')}</div>` : ''}
    <div class="pay-total">${money(total, c.code)}</div>
    <label>${t('given')} (${esc(c.symbol || c.code)})</label>
    <div class="bigin givenbox ${m.given ? '' : 'ph'}">${esc(m.given || totalC.toFixed(c.decimals ?? 2).replace('.', decSep()))}</div>
    <div class="tally">${m.cashMode && m.hist?.length ? m.hist.map((v) => cashLabel(v, c)).join(' + ') : '&nbsp;'}</div>
    <div class="cashtray">
      <div class="coins">${COINS.map((v) => cashBtn(v, c, m, 'coin')).join('')}</div>
      <div class="notes">${NOTES.map((v) => cashBtn(v, c, m, 'note')).join('')}</div>
    </div>
    <div class="payrow">
      <button data-act="given" data-v="${totalC}">✓ ${t('exact')}</button>
      <button data-act="cashUndo" ${m.cashMode && m.hist?.length ? '' : 'disabled'}>↶ ${t('undo')}</button>
      <button data-act="cashClear" ${m.given ? '' : 'disabled'}>C</button>
      <button data-act="padToggle" class="${padOpen() ? 'on' : ''}" title="${t('typeAmount')}">⌨ 123</button>
    </div>
    ${padOpen() ? `<div class="keypad">${['7', '8', '9', 'del', '4', '5', '6', 'C', '1', '2', '3', 'sep', '0', '00'].map((k) =>
      `<button data-act="padKey" data-k="${k}" class="${k === '0' || k === '00' ? 'wide' : ''} ${k === 'del' || k === 'C' ? 'fn' : ''}">${k === 'del' ? '⌫' : k === 'sep' ? decSep() : k}</button>`).join('')}</div>` : ''}
    <div id="changeBox">${changeHtml(change)}</div>
    ${m.saleId ? `<div class="muted" style="text-align:center;margin-top:.5em">#${m.no}${m.table ? ` · ${t('tableShort')} ${esc(m.table)}` : ''}</div>` : ''}
    ${!m.saleId && S.categories.some((x) => x.kitchen !== false) ? (isPhone() && !m.noteOpen && !m.note
      ? `<button class="linkbtn" data-act="noteOpen">✎ ${t('note')}</button>`
      : `<label style="margin-top:.7em">${t('note')}</label><input data-bind="note" maxlength="200" value="${esc(m.note)}" placeholder="${t('notePh')}" ${m.noteOpen ? 'autofocus' : ''}>`) : ''}
    ${cardOn() ? `<div class="cardpay"><button class="cardbtn" data-act="payCard">💳 ${t('payCard')} · ${money(total)}</button>
      ${S.sumup.readers.length > 1 ? `<select data-bind="cardReader" title="${t('cardChoose')}">${S.sumup.readers.map((r) => `<option value="${esc(r.id)}" ${myReader() === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select>` : `<span class="muted small">${esc(S.sumup.readers[0].name)}</span>`}</div>` : ''}
    <div class="actions ${isPhone() ? 'stick' : ''}">
      <button data-act="closeModal">${t('cancel')}</button>
      <button data-act="completeSale" data-print="0">${t('completeNoPrint')}</button>
      <button class="ok" data-act="completeSale" data-print="1">${t('complete')}</button>
    </div></div>`;
}
// ------------------------------------------------------------------ card payment on a SumUp Solo
const cardOn = () => !!(S.sumup && S.sumup.enabled && S.sumup.readers.length);
function myReader() {
  const saved = localStorage.getItem('sumupReader');
  const rs = (S.sumup && S.sumup.readers) || [];
  return rs.some((r) => r.id === saved) ? saved : rs[0] ? rs[0].id : '';
}
let cardTimer = null;
async function payCard() {
  const m = S.modal; if (!m || m.kind !== 'pay' || m.busy) return;
  m.busy = true;
  const back = { ...m, busy: false };
  S.modal = { kind: 'card', status: 'starting', total: payTotal(m), back, readerName: (S.sumup.readers.find((r) => r.id === myReader()) || {}).name || '' };
  render();
  try {
    const body = { readerId: myReader(), printerId: stationPrinter() || undefined, print: true };
    const d = await api('POST', 'sumup/pay', m.saleId ? { ...body, saleId: m.saleId } : { ...body, items: S.cart, note: m.note || '', guestOrderId: S.guestOrder?.id });
    cardUpdate(d.attempt);
  } catch (e) { S.modal = { kind: 'card', status: 'failed', error: e.message, total: payTotal(m), back }; render(); }
}
function cardUpdate(a) {
  const m = S.modal; if (!m || m.kind !== 'card') return;
  Object.assign(m, { id: a.id, status: a.status, error: a.error, readerName: a.readerName || m.readerName, cancelRequested: a.cancelRequested });
  clearTimeout(cardTimer);
  if (a.status === 'paid') return cardDone(a);
  if (a.status === 'pending' || a.status === 'starting') cardTimer = setTimeout(cardPoll, 1500);
  render();
}
async function cardPoll() {
  const m = S.modal; if (!m || m.kind !== 'card' || !m.id) return;
  try { const d = await api('GET', `sumup/pay/${m.id}`); cardUpdate(d.attempt); }
  catch (e) { cardTimer = setTimeout(cardPoll, 3000); }
}
function cardDone(a) {
  const m = S.modal, back = m.back || {};
  S.dispDone = { ts: Date.now(), total: money(a.total), given: '', change: '' }; setTimeout(() => syncDisplay(), 4500);
  S.lastSale = a.sale || S.lastSale;
  if (!back.saleId) { S.cart = []; S.guestOrder = null; S.cartOpen = false; }
  S.modal = null; render(); loadGuests();
  toast(`💳 ${t('cardPaid')}${a.sale ? ` #${a.sale.no}` : ''} · ${money(a.total)}`);
  if (a.print) handlePrint(a.print);
}
function renderCard(m) {
  const busy = m.status === 'starting' || m.status === 'pending';
  const title = m.status === 'starting' ? t('cardStarting') : m.status === 'pending' ? t('cardWait') : m.status === 'uncertain' ? t('cardUncertain') : m.status === 'cancelled' ? t('cardCancelled') : t('cardFailed');
  const icon = busy ? '<div class="cardspin"></div>' : m.status === 'uncertain' ? '<div class="cardicon warn">?</div>' : '<div class="cardicon bad">✕</div>';
  return `<div class="modal cardmodal">
    <div class="pay-total">${money(m.total)}</div>
    ${icon}
    <h2>${title}</h2>
    ${m.status === 'pending' ? `<p class="muted">${t('cardWaitSub').replace('{n}', esc(m.readerName || ''))}</p>` : ''}
    ${m.error && !busy ? `<div class="hint ${m.status === 'uncertain' ? '' : 'warn'}">${esc(m.error)}</div>` : ''}
    ${m.status === 'uncertain' ? `<p>${t('cardUncertainHint')}</p>` : ''}
    <div class="actions">
      ${busy ? `<button data-act="cardCancel" ${m.status === 'starting' || m.cancelRequested ? 'disabled' : ''}>${m.cancelRequested ? '…' : t('cardAbort')}</button>`
        : m.status === 'uncertain' ? `<button data-act="cardNotPaid">${t('cardNotPaid')}</button><button class="ok" data-act="cardIsPaid">${t('cardIsPaid')}</button>`
        : `<button data-act="cardBack">${t('cardToCash')}</button><button class="ok" data-act="cardRetry">${t('cardRetry')}</button>`}
    </div></div>`;
}

// cash counter: coins and notes add up to the amount given; change is broken down into notes and coins
const COINS = [50, 100, 200];                  // in cents: 50 c, 1, 2
const NOTES = [500, 1000, 2000, 5000, 10000];  // 5, 10, 20, 50, 100
const CHANGE_UNITS = [10000, 5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1];
const padOpen = () => localStorage.getItem('payPad') === '1';
function cashLabel(cents, c) {
  const sym = (c && c.symbol) || '€';
  if (cents >= 100) return `${cents / 100} ${sym}`;
  return sym === '€' ? `${cents} c` : `0${decSep()}${String(cents).padStart(2, '0')} ${sym}`;
}
function cashBtn(v, c, m, kind) {
  const n = (m.cashMode && m.counts && m.counts[v]) || 0;
  return `<button class="${kind} d${v}" data-act="cash" data-v="${v}" aria-label="${cashLabel(v, c)}"><span>${cashLabel(v, c)}</span>${n ? `<b class="cnt">${n}</b>` : ''}</button>`;
}
const givenCents = (m) => { const g = parseMoney(m.given); return Number.isFinite(g) ? Math.round(g * 100) : 0; };
const centsStr = (cents, c) => (cents / 100).toFixed((c && c.decimals) ?? 2).replace('.', decSep());
function addCash(v) {
  const m = S.modal; if (!m || m.kind !== 'pay') return;
  const c = curBy(m.currency) || baseCur();
  if (!m.cashMode) { m.counts = {}; m.hist = []; m.given = ''; } // start counting from zero after typing / "Passend"
  m.cashMode = true; m.fresh = false;
  m.counts[v] = (m.counts[v] || 0) + 1; m.hist.push(v);
  m.given = centsStr(givenCents(m) + v, c);
  try { navigator.vibrate && navigator.vibrate(8); } catch {}
  render();
}
function undoCash() {
  const m = S.modal; if (!m || !m.cashMode || !m.hist?.length) return;
  const c = curBy(m.currency) || baseCur();
  const v = m.hist.pop(); m.counts[v]--;
  m.given = m.hist.length ? centsStr(givenCents(m) - v, c) : '';
  render();
}
function changeBreakdown(cents) { // greedy split into the usual notes and coins
  const out = [];
  for (const u of CHANGE_UNITS) { const n = Math.floor(cents / u); if (n) { out.push([u, n]); cents -= n * u; } }
  return out;
}

// on-screen keypad for the amount given: avoids the iPhone keyboard and its toolbar
const decSep = () => (LANG === 'de' ? ',' : '.');
function padKey(k) {
  const m = S.modal; if (!m || m.kind !== 'pay') return;
  const c = curBy(m.currency) || baseCur(); const dec = c.decimals ?? 2;
  // after a quick-amount button, typing a digit starts a new amount; ⌫ edits the shown one
  let g = (m.fresh || m.cashMode) && k !== 'del' ? '' : String(m.given || '').replace(/[.,]/, decSep());
  m.fresh = false; m.cashMode = false; m.hist = []; m.counts = {};
  if (k === 'del') g = g.slice(0, -1);
  else if (k === 'C') g = '';
  else if (k === 'sep') { if (dec > 0 && !g.includes(decSep())) g = (g || '0') + decSep(); }
  else if (/^\d+$/.test(k)) {
    for (const d of k) {
      const i = g.indexOf(decSep());
      if (i >= 0 && g.length - i - 1 >= dec) break; // max. decimals reached
      if (g.replace(decSep(), '').length >= 7) break;
      g = g === '0' ? d : g + d;
    }
  }
  m.given = g; render();
}
function changeHtml(change) {
  if (change === null) return `<div class="change">${t('change')}: –</div>`;
  if (change < 0) return `<div class="change short">${t('missing')}: ${money(-change)}</div>`;
  if (change === 0) return `<div class="change">${t('exactNoChange')}</div>`;
  const parts = baseDec() === 2 ? changeBreakdown(change) : [];
  return `<div class="change">${t('change')}: ${money(change)}
    ${parts.length ? `<div class="breakdown">${parts.map(([u, n]) => `<span class="${u >= 500 ? 'bn' : 'bc'} d${u}">${n > 1 ? `${n} × ` : ''}${cashLabel(u, baseCur())}</span>`).join('')}</div>` : ''}</div>`;
}
async function completeSale(doPrint) {
  const m = S.modal; if (!m || m.busy) return;
  const g = parseMoney(m.given);
  const c = curBy(m.currency) || baseCur();
  if (Number.isFinite(g) && Math.round(g / c.rate * 10 ** baseDec()) < payTotal(m)) { toast(t('missing'), true); return; }
  m.busy = true;
  try {
    const body = { currency: m.currency, paid: Number.isFinite(g) ? g : null, printerId: stationPrinter() || undefined, print: doPrint };
    const d = m.saleId ? await api('POST', `sales/${m.saleId}/pay`, body)
      : await api('POST', 'sales', { ...body, items: S.cart, note: m.note || '', guestOrderId: S.guestOrder?.id });
    { const c = curBy(m.currency) || baseCur(), tot = payTotal(m), gb = Number.isFinite(g) ? Math.round(g / c.rate * 10 ** baseDec()) : null;
      S.dispDone = { ts: Date.now(), total: money(tot), given: gb !== null ? money(gb) : '', change: gb !== null && gb > tot ? money(gb - tot) : '' };
      setTimeout(() => syncDisplay(), 4500); }
    S.lastSale = d.sale; if (!m.saleId) { S.cart = []; S.guestOrder = null; S.cartOpen = false; } S.modal = null; render(); loadGuests();
    if (m.saleId) toast(`💶 ${t('svCollected')}: ${t('tableShort')} ${m.table || '?'} · ${money(d.sale.total)}${d.sale.change > 0 ? ` – ${t('change')} ${money(d.sale.change)}` : ''}`);
    if (!m.saleId) toast(`${t('saleDone')} #${d.sale.no}${d.sale.change > 0 ? ` – ${t('change')} ${money(d.sale.change)}` : ''}`);
    handlePrint(d.print);
  } catch (e) { m.busy = false; fail(e); }
}

// ------------------------------------------------------------------ reports
function rangeTimes() {
  const r = S.rep; const now = new Date();
  const sod = new Date(now); sod.setHours(0, 0, 0, 0);
  if (r.range === 'today') return { from: sod.getTime(), to: Date.now() };
  if (r.range === 'yesterday') return { from: sod.getTime() - 864e5, to: sod.getTime() - 1 };
  if (r.range === 'last24') return { from: Date.now() - 864e5, to: Date.now() };
  if (r.range === 'custom') return { from: r.from ? new Date(r.from).getTime() : 0, to: r.to ? new Date(r.to).getTime() : Date.now() };
  return { from: 0, to: Date.now() };
}
const pastEvent = () => !!S.rep.eventId && S.rep.eventId !== S.event?.id;
const evQ = () => (pastEvent() ? `&event=${S.rep.eventId}` : '');
async function loadReport() {
  const { from, to } = rangeTimes();
  const qs = `from=${from}&to=${to}${S.rep.userId ? `&userId=${S.rep.userId}` : ''}${evQ()}`;
  try {
    const [rep, sales] = await Promise.all([api('GET', 'report?' + qs), api('GET', 'sales?' + qs)]);
    S.rep.data = rep; S.rep.sales = sales.sales; render();
  } catch (e) { fail(e); }
}
// ------------------------------------------------------------------ admin: SumUp
async function suLoad(withReaders) {
  try {
    const cfg = await api('GET', 'sumup/config');
    S.su = { ...(S.su || {}), cfg };
    if (withReaders && cfg.configured && cfg.merchantCode) { S.su.loading = true; render(); const r = await api('POST', 'sumup/readers/sync'); S.su.readers = r.readers; S.su.err = ''; await boot(); }
  } catch (e) { S.su = { ...(S.su || {}), err: e.message }; }
  if (S.su) S.su.loading = false;
  render();
}
function renderSumup() {
  if (!S.su) { S.su = {}; setTimeout(() => suLoad(true)); return `<div class="card muted">…</div>`; }
  const c = S.su.cfg || {}, rs = S.su.readers || (c.readers || []);
  return `<div class="card"><h2>💳 ${t('suTitle')}</h2><p class="muted">${t('suIntro')}</p>
    <div class="grid2">
      <div><label>${t('suKey')}</label><input id="suKey" type="password" autocomplete="off" placeholder="${c.configured ? `${t('suKeySaved')} ${esc(c.keyHint)}` : 'sup_sk_…'}"><div class="muted small">${t('suKeyHint')}</div></div>
      <div><label>${t('suMerchant')}</label><input id="suMc" value="${esc(c.merchantCode || '')}" placeholder="${t('suMerchantHint')}">${c.merchantName ? `<div class="muted small">${esc(c.merchantName)}</div>` : ''}</div>
    </div>
    <p class="row"><button class="primary" data-act="suSave">${t('suSave')}</button>${c.configured ? `<button data-act="suTest" ${S.su.loading ? 'disabled' : ''}>↻ ${t('suTest')}</button><button class="danger" data-act="suRemoveKey">${t('suRemoveKey')}</button>` : ''}</p>
    ${S.su.err ? `<div class="hint warn">${esc(S.su.err)}</div>` : ''}
    <p class="muted small">${t('suWebhook')}: ${c.webhook ? `<code>${esc(c.webhook)}</code>` : t('suWebhookNone')}</p>
  </div>
  ${c.configured ? `<div class="card"><h2>${t('suReaders')}</h2>
    ${rs.length ? `<table><tr><th>${t('name')}</th><th>Status</th><th></th></tr>${rs.map((r) => `<tr><td><b>${esc(r.name)}</b><div class="muted small">${esc(r.model || '')} ${esc(r.serial || '')}</div></td>
      <td>${r.status !== 'paired' ? esc(r.status || '') : r.online === null || r.online === undefined ? '–' : r.online ? `🟢 ${t('suOnline')}${r.battery != null ? ` · 🔋 ${Math.round(r.battery)} %` : ''}${r.connection ? ` · ${esc(r.connection)}` : ''}` : `⚪ ${t('suOffline')}`}</td>
      <td class="num"><button class="small danger" data-act="suRemove" data-id="${esc(r.id)}" data-name="${esc(r.name)}">${t('suRemove')}</button></td></tr>`).join('')}</table>` : `<p class="muted">${t('suNoReaders')}</p>`}
    <h3>${t('suPair')}</h3><p class="muted small">${t('suPairSteps')}</p>
    <div class="row"><input id="suCode" placeholder="${t('suPairCode')}" maxlength="9" style="width:12em;text-transform:uppercase"><input id="suName" placeholder="${t('suPairName')}" maxlength="60" style="width:16em"><button class="primary" data-act="suPair">${t('suPair')}</button></div>
    ${S.sumup.readers.length ? `<h3>${t('suDevice')}</h3><select data-bind="suDevice" style="width:auto">${S.sumup.readers.map((r) => `<option value="${esc(r.id)}" ${myReader() === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select><div class="muted small">${t('suDeviceHint')}</div>` : ''}
    <p class="muted small">🧪 ${t('suTestHint')}</p>
  </div>` : ''}`;
}

// ------------------------------------------------------------------ dashboard (Berichte → Dashboard)
// Validated categorical order (blue, orange, aqua, yellow): one fixed color per compared event.
const DASH_COLORS = ['#257de0', '#f47230', '#00b894', '#f2a600'];
function repTabs() {
  return `<div class="reptabs noprint"><button class="${S.repTab === 'dash' ? 'active' : ''}" data-act="repTab" data-v="dash">📊 ${t('dashTab')}</button><button class="${S.repTab !== 'dash' ? 'active' : ''}" data-act="repTab" data-v="table">📋 ${t('tablesTab')}</button></div>`;
}
const dashFilter = () => { const f = {}; for (const p of S.dash.path) f[p.kind] = p.key; return f; };
async function loadDash() {
  const d = S.dash;
  if (!d.events.length) d.events = [S.event?.id].filter(Boolean);
  const f = dashFilter();
  const qs = new URLSearchParams({ events: d.events.join(',') });
  for (const [k, v] of Object.entries(f)) qs.set(k, v);
  const key = qs.toString();
  d.key = key; d.loading = true;
  try { const r = await api('GET', `report/dash?${qs}`); if (d.key === key) { d.data = r; d.loading = false; render(); } }
  catch (e) { d.loading = false; fail(e); }
}
const dashShort = (cents) => { // compact money for axes: € 1.200
  const v = cents / Math.pow(10, baseCur().decimals ?? 2);
  return `${baseCur().symbol} ${Math.round(v).toLocaleString(LANG === 'de' ? 'de-AT' : 'en-GB')}`;
};
function niceMax(v) { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p; return 10 * p; }
// horizontal bars, one bar per compared event in each row; rows are clickable for the drill-down
function dashBars(rows, series, kind, opts = {}) {
  const max = Math.max(1, ...rows.flatMap((r) => r.vals.map((v) => Math.abs(v || 0))));
  const lim = opts.limit || 0, open = S.dash.more[kind];
  const shown = lim && !open ? rows.slice(0, lim) : rows;
  if (!rows.length) return `<div class="muted">${t('dashNoData')}</div>`;
  return `<div class="dbars ${series.length > 1 ? 'multi' : ''}">${shown.map((r) => {
    const tip = `${r.label}${r.sub ? ` · ${r.sub}` : ''}\n${series.map((s, i) => `${series.length > 1 ? `${s.name}: ` : ''}${money(r.vals[i] || 0)}${r.qty && r.qty[i] != null ? ` · ${r.qty[i]}×` : ''}`).join('\n')}`;
    return `<button class="drow" ${kind ? `data-act="dashDrill" data-kind="${kind}" data-key="${esc(r.key)}" data-label="${esc(r.label)}"` : ''} data-tip="${esc(tip)}">
      <span class="dl">${r.swatch ? `<span class="swatch" style="background:${esc(r.swatch)}"></span>` : ''}<span class="dlt"><span class="dln">${esc(r.label)}</span>${r.sub ? `<span class="muted dsub">${esc(r.sub)}</span>` : ''}</span></span>
      <span class="dtr">${series.map((s, i) => `<span class="dbar"><span class="dfill" style="width:${Math.max(0, (r.vals[i] || 0)) / max * 100}%;background:${s.color}"></span><span class="dv num">${r.vals[i] ? money(r.vals[i]) : '–'}</span></span>`).join('')}</span>
    </button>`;
  }).join('')}${lim && rows.length > lim ? `<button class="small ghost dmore" data-act="dashMore" data-kind="${kind}">${open ? t('dashShowLess') : t('dashShowAll').replace('{n}', rows.length)}</button>` : ''}</div>`;
}
// merge per-event lists by name (events have their own copies of products/categories)
function dashRows(evs, pick, keyOf, labelOf, extra) {
  const m = new Map();
  evs.forEach((e, i) => { for (const it of pick(e)) { const k = keyOf(it); if (!m.has(k)) m.set(k, { key: k, label: labelOf(it), vals: evs.map(() => 0), qty: evs.map(() => null), ...(extra ? extra(it) : {}) }); const r = m.get(k); r.vals[i] += it.total; r.qty[i] = (r.qty[i] || 0) + (it.qty ?? it.count ?? 0); } });
  return [...m.values()].sort((a, b) => b.vals[0] - a.vals[0] || b.vals.reduce((x, y) => x + y, 0) - a.vals.reduce((x, y) => x + y, 0));
}
// charts are drawn at the real width of their card, so text stays 11 px at every screen size
function dashW() {
  const el = document.querySelector('.dash .dwide .dcard') || document.querySelector('.dash .dgrid');
  if (!el) return Math.max(300, Math.min(1400, window.innerWidth - 90));
  const cs = getComputedStyle(el);
  return Math.max(260, Math.round(el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)));
}
let dashLastW = 0;
window.addEventListener('resize', () => { if (S.view === 'reports' && S.repTab === 'dash' && Math.abs(dashW() - dashLastW) > 30) render(); });
function dashAxisY(max, h, padL, w) {
  return [0, 0.5, 1].map((f) => { const y = h - f * h; return `<line x1="${padL}" x2="${w}" y1="${y}" y2="${y}" class="grid"/><text x="${padL - 6}" y="${y + 4}" text-anchor="end" class="tick">${dashShort(max * f)}</text>`; }).join('');
}
// time of day: grouped columns per hour (only the hours with sales)
function dashHours(evs, series) {
  const used = [...Array(24).keys()].filter((h) => evs.some((e) => e.byHourOfDay[h].total));
  if (!used.length) return `<div class="muted">${t('dashNoData')}</div>`;
  const lo = Math.min(...used), hi = Math.max(...used), hours = [...Array(hi - lo + 1).keys()].map((i) => lo + i);
  const H = 180, padL = 58, padB = 22, w = dashW(), plotW = w - padL, slot = plotW / hours.length;
  const max = niceMax(Math.max(...hours.flatMap((h) => evs.map((e) => e.byHourOfDay[h].total))));
  const gap = 2, bw = Math.max(3, Math.min(26, (slot - 6) / series.length - gap));
  const bars = hours.map((h, j) => {
    const x0 = padL + j * slot + (slot - (bw + gap) * series.length + gap) / 2;
    const cols = evs.map((e, i) => { const v = e.byHourOfDay[h].total, bh = v / max * H; return v ? `<path d="${colPath(x0 + i * (bw + gap), H - bh, bw, bh)}" fill="${series[i].color}"/>` : ''; }).join('');
    const tip = `${String(h).padStart(2, '0')}:00–${String((h + 1) % 24).padStart(2, '0')}:00\n${evs.map((e, i) => `${series.length > 1 ? `${series[i].name}: ` : ''}${money(e.byHourOfDay[h].total)} · ${e.byHourOfDay[h].count} ${t('dashSales')}`).join('\n')}`;
    return `${cols}<rect class="hit" x="${padL + j * slot}" y="0" width="${slot}" height="${H}" data-tip="${esc(tip)}"/>${slot >= 22 || h % 2 === 0 ? `<text x="${padL + j * slot + slot / 2}" y="${H + 16}" text-anchor="middle" class="tick">${h}</text>` : ''}`;
  }).join('');
  return `<svg class="dchart" viewBox="0 0 ${w} ${H + padB}" role="img" aria-label="${t('dashHours')}">${dashAxisY(max, H, padL, w)}${bars}<line x1="${padL}" x2="${w}" y1="${H}" y2="${H}" class="base"/></svg>`;
}
function colPath(x, y, w, h) { // column with 4px rounded top, square at the baseline
  const r = Math.min(4, w / 2, h);
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}
// cumulative revenue from the first sale: one line per event (aligned at "hours after opening")
function dashCurve(evs, series) {
  const maxM = Math.max(...evs.map((e) => (e.curve.length ? e.curve[e.curve.length - 1].m : 0)));
  if (!maxM) return `<div class="muted">${t('dashNoData')}</div>`;
  const H = 220, padL = 58, padB = 24, w = dashW(), plotW = w - padL - 8;
  const max = niceMax(Math.max(...evs.map((e) => e.curve.length ? e.curve[e.curve.length - 1].total : 0)));
  const X = (m) => padL + m / maxM * plotW, Y = (v) => H - v / max * H;
  const lines = evs.map((e, i) => e.curve.length ? `<polyline fill="none" stroke="${series[i].color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="${X(0)},${Y(0)} ${e.curve.map((p) => `${X(p.m).toFixed(1)},${Y(p.total).toFixed(1)}`).join(' ')}"/>` : '').join('');
  const hoursN = Math.ceil(maxM / 60), every = hoursN > 24 ? 6 : hoursN > 12 ? 2 : 1;
  const ticks = [...Array(hoursN + 1).keys()].filter((h) => h % every === 0 && h * 60 <= maxM).map((h) => `<text x="${X(h * 60)}" y="${H + 16}" text-anchor="middle" class="tick">${h}h</text>`).join('');
  const steps = Math.min(96, Math.ceil(maxM / 15)), sw = plotW / steps;
  const at = (e, m) => { let v = 0; for (const p of e.curve) { if (p.m <= m) v = p.total; else break; } return v; };
  const hits = [...Array(steps).keys()].map((k) => { const m = Math.round((k + 1) * maxM / steps); const tip = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')} h\n${evs.map((e, i) => `${series.length > 1 ? `${series[i].name}: ` : ''}${money(at(e, m))}`).join('\n')}`; return `<rect class="hit" x="${padL + k * sw}" y="0" width="${sw}" height="${H}" data-tip="${esc(tip)}" data-gx="${X(m).toFixed(1)}"/>`; }).join('');
  const ends = series.length <= 4 ? evs.map((e, i) => e.curve.length ? `<circle cx="${X(e.curve[e.curve.length - 1].m)}" cy="${Y(e.curve[e.curve.length - 1].total)}" r="4" fill="${series[i].color}" stroke="#fff" stroke-width="2"/>` : '').join('') : '';
  return `<svg class="dchart" viewBox="0 0 ${w} ${H + padB}" role="img" aria-label="${t('dashCurve')}">${dashAxisY(max, H, padL, w)}<line x1="${padL}" x2="${w}" y1="${H}" y2="${H}" class="base"/>${lines}${ends}<line class="guide" x1="0" x2="0" y1="0" y2="${H}" style="display:none"/>${hits}${ticks}</svg>
    <div class="muted small" style="text-align:right">${t('dashHoursSince')}</div>`;
}
function renderDash() {
  const d = S.dash, isAdmin = S.me.role === 'admin';
  if (!d.events.length && S.event) d.events = [S.event.id];
  const f = dashFilter();
  const want = new URLSearchParams({ events: d.events.join(','), ...f }).toString();
  if (d.key !== want && !d.loading) setTimeout(loadDash);
  const evs = d.data && d.key === want ? d.data.events : null;
  const evList = S.events || [];
  const picker = isAdmin && evList.length > 1 ? `<div class="dpick"><span class="muted">${t('dashCompare')} <span class="small">(${t('dashCompareHint')})</span>:</span>${evList.map((e) => {
    const i = d.events.indexOf(e.id), on = i >= 0;
    return `<button class="${on ? 'on' : ''}" data-act="dashEv" data-id="${e.id}" aria-pressed="${on}">${on ? `<span class="ddot" style="background:${DASH_COLORS[i]}"></span>` : ''}${esc(e.name)}${e.active ? ' ●' : ''}</button>`;
  }).join('')}</div>` : (!isAdmin ? `<p class="muted small">${t('dashOnlyActive')}</p>` : '');
  const crumbs = `<div class="dcrumbs"><button class="${d.path.length ? '' : 'cur'}" data-act="dashUp" data-n="0">📊 ${t('dashAll')}</button>${d.path.map((p, i) => `<span>›</span><button class="${i === d.path.length - 1 ? 'cur' : ''}" data-act="dashUp" data-n="${i + 1}">${esc(p.title)}</button>`).join('')}</div>`;
  if (!evs) return `<div class="page dash">${`<div class="card noprint">${picker}${crumbs}</div>`}<div class="muted" style="padding:2em">…</div></div>`;
  const series = evs.map((e, i) => ({ name: e.name, color: DASH_COLORS[i] }));
  const multi = evs.length > 1;
  const legend = multi ? `<div class="dlegend">${series.map((s) => `<span><span class="ddot" style="background:${s.color}"></span>${esc(s.name)}</span>`).join('')}</div>` : '';
  const kpi = (label, get, fmt) => {
    const v0 = get(evs[0]);
    return `<div class="kpi dkpi"><div class="l">${label}</div><div class="v">${fmt(v0)}</div>${multi ? evs.slice(1).map((e, i) => {
      const v = get(e), pct = v0 ? Math.round((v - v0) / Math.abs(v0) * 100) : null;
      return `<div class="dkrow"><span class="ddot" style="background:${series[i + 1].color}"></span><span class="num">${fmt(v)}</span>${pct !== null ? `<span class="dpct ${pct >= 0 ? 'up' : 'down'}">${pct >= 0 ? '▲' : '▼'} ${Math.abs(pct)} %</span>` : ''}</div>`;
    }).join('') + `<div class="muted small dvs">${t('dashVs')} ${esc(evs[0].name)}</div>` : ''}</div>`;
  };
  const card = (title, body, hint) => `<div class="card dcard"><div class="dhead"><h3>${title}</h3>${hint ? `<span class="muted small">${hint}</span>` : ''}</div>${body}</div>`;
  const catRows = dashRows(evs, (e) => e.byCategory, (c) => c.name, (c) => c.name, (c) => (multi ? {} : { swatch: c.color }));
  const prodRows = dashRows(evs, (e) => e.byProduct, (p) => p.name, (p) => p.name, (p) => ({ sub: p.category }));
  const userRows = dashRows(evs, (e) => e.byUser, (u) => u.id, (u) => u.name);
  const multiDay = evs.some((e) => e.byDay.length > 1);
  const dayRows = multiDay ? evs.flatMap((e, i) => e.byDay.map((x) => ({ key: '', label: new Date(x.day + 'T12:00').toLocaleDateString(LANG === 'de' ? 'de-AT' : 'en-GB', { weekday: 'short', day: '2-digit', month: '2-digit', year: '2-digit' }), sub: multi ? e.name : '', vals: evs.map((_, j) => (j === i ? x.total : 0)) }))) : [];
  const empty = evs.every((e) => !e.count);
  dashLastW = dashW();
  setTimeout(() => { if (S.view === 'reports' && S.repTab === 'dash' && Math.abs(dashW() - dashLastW) > 30) render(); }, 0);
  return `<div class="page dash">
    <div class="card noprint">${picker}${crumbs}${legend}</div>
    ${empty ? `<div class="card muted">${t('dashNoData')}</div>` : `
    <div class="kpis dkpis">
      ${kpi(t('dashRevenue'), (e) => e.total, (v) => money(v))}
      ${kpi(t('dashSales'), (e) => e.count, (v) => String(v))}
      ${kpi(t('dashItems'), (e) => e.items, (v) => String(v))}
      ${kpi(t('dashAvg'), (e) => e.avg, (v) => money(v))}
    </div>
    <div class="dgrid">
      ${!f.category && !f.product ? card(t('dashByCat'), dashBars(catRows, series, 'category'), t('dashClickHint')) : ''}
      ${!f.product ? card(t('dashTopProd'), dashBars(prodRows, series, 'product', { limit: 10 }), t('dashClickHint')) : ''}
      ${!f.userId ? card(t('dashByUser'), dashBars(userRows, series, 'userId', { limit: 10 }), t('dashClickHint')) : ''}
      <div class="dwide">${card(t('dashHours'), dashHours(evs, series))}</div>
      <div class="dwide">${card(t('dashCurve'), dashCurve(evs, series))}</div>
      ${multiDay ? card(t('dashByDay'), dashBars(dayRows, series, '')) : ''}
    </div>`}
  </div>`;
}

function renderReports() {
  const r = S.rep, d = r.data;
  if (!d) { setTimeout(loadReport); return `<div class="page muted">…</div>`; }
  const isAdmin = S.me.role === 'admin';
  const maxP = Math.max(1, ...d.byProduct.map((p) => Math.abs(p.total)));
  const maxH = Math.max(1, ...d.byHour.map((h) => h.total));
  const tbl = (head, rows) => `<table><tr>${head.map((h, i) => `<th class="${i ? 'num' : ''}">${h}</th>`).join('')}</tr>${rows.join('') || `<tr><td colspan="${head.length}" class="muted">${t('noData')}</td></tr>`}</table>`;
  return `<div class="page">
    <div class="card noprint"><div class="row">
      ${S.me.role === 'admin' && (S.events || []).length > 1 ? `<select data-bind="repEvent" style="width:auto;font-weight:700">${S.events.map((e) => `<option value="${e.id}" ${(S.rep.eventId || S.event?.id) === e.id ? 'selected' : ''}>${esc(e.name)}${e.active ? ` (${t('evActive')})` : ''}</option>`).join('')}</select>` : ''}
      <select data-bind="repRange" style="width:auto">${['today', 'yesterday', 'last24', 'allTime', 'custom'].map((k) => `<option value="${k}" ${r.range === k ? 'selected' : ''}>${t(k)}</option>`).join('')}</select>
      ${r.range === 'custom' ? `<input type="datetime-local" style="width:auto" data-bind="repFrom" value="${esc(r.from)}" title="${t('from')}"><input type="datetime-local" style="width:auto" data-bind="repTo" value="${esc(r.to)}" title="${t('to')}">` : ''}
      ${isAdmin ? `<select data-bind="repUser" style="width:auto"><option value="">${t('allUsers')}</option>${S.users.map((u) => `<option value="${u.id}" ${r.userId === u.id ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}</select>` : ''}
      <button data-act="loadReport">↻ ${t('refresh')}</button>
      <span style="flex:1"></span>
      <button data-act="pdf">📄 PDF</button>
      <button data-act="csv">⬇ ${t('exportCsv')}</button>
      <button data-act="printReport">🖨️ ${t('printReport')}</button>
      <button data-act="printPage">${t('printPage')}</button>
    </div></div>
    <h2 class="only-print">${esc(S.settings.festivalName)} – ${t('reports')} · ${new Date(d.from).toLocaleString()} – ${new Date(d.to).toLocaleString()}</h2>
    <div class="kpis">
      <div class="kpi"><div class="v">${money(d.total)}</div><div class="l">${t('revenue')}</div></div>
      <div class="kpi"><div class="v">${d.count}</div><div class="l">${t('salesCount')}</div></div>
      <div class="kpi"><div class="v">${d.items}</div><div class="l">${t('itemsCount')}</div></div>
      <div class="kpi"><div class="v">${d.count ? money(Math.round(d.total / d.count)) : '–'}</div><div class="l">${t('avg')}</div></div>
      <div class="kpi"><div class="v">${d.voidCount}</div><div class="l">${t('voidedCount')} (${money(d.voidTotal)})</div></div>
      ${d.unpaidCount ? `<div class="kpi"><div class="v">${money(d.unpaidTotal)}</div><div class="l">${t('unpaidKpi')} (${d.unpaidCount})</div></div>` : ''}
    </div>
    <div class="cols">
      <div class="card"><h3>${t('byUser')}</h3>${tbl([t('name'), t('salesCount'), t('amount')], d.byUser.map((u) => `<tr><td>${esc(u.name)}</td><td class="num">${u.count}</td><td class="num"><b>${money(u.total)}</b></td></tr>`))}</div>
      <div class="card"><h3>${t('byCategory')}</h3>${tbl([t('category'), t('qty'), t('amount')], d.byCategory.map((c) => `<tr><td>${esc(c.name)}</td><td class="num">${c.qty}</td><td class="num">${money(c.total)}</td></tr>`))}
        ${(d.byMethod || []).some((x) => x.method === 'card') ? `<h3>${t('byMethod')}</h3>${tbl([t('byMethod'), t('salesCount'), t('amount')], d.byMethod.map((x) => `<tr><td>${x.method === 'card' ? `💳 ${t('methodCard')}` : `💶 ${t('methodCash')}`}</td><td class="num">${x.count}</td><td class="num">${money(x.total)}</td></tr>`))}` : ''}
        <h3>${t('byCurrency')}</h3>${tbl([t('paidIn'), t('salesCount'), t('amount')], d.byCurrency.map((c) => `<tr><td>${esc(c.code)}</td><td class="num">${c.count}</td><td class="num">${money(c.total, c.code)}${c.code !== baseCur().code ? `<div class="muted">${money(c.total)}</div>` : ''}</td></tr>`))}</div>
    </div>
    <div class="card"><h3>${t('byProduct')}</h3>${tbl([t('products'), t('qty'), t('amount'), ''], d.byProduct.map((p) => `<tr><td>${esc(p.name)} <span class="muted">· ${esc(p.category)}</span></td><td class="num"><b>${p.qty}</b></td><td class="num">${money(p.total)}</td><td style="width:25%"><div class="bar" style="width:${Math.abs(p.total) / maxP * 100}%"></div></td></tr>`))}</div>
    ${d.byHour.length ? `<div class="card"><h3>${t('byHour')}</h3>${tbl([t('time'), t('salesCount'), t('amount'), ''], d.byHour.map((h) => `<tr><td>${new Date(h.hour).toLocaleString(LANG === 'de' ? 'de-AT' : 'en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</td><td class="num">${h.count}</td><td class="num">${money(h.total)}</td><td style="width:35%"><div class="bar" style="width:${h.total / maxH * 100}%"></div></td></tr>`))}</div>` : ''}
    <div class="card"><h3>${t('salesList')}</h3>${tbl([t('no'), t('time'), t('cashier'), t('items'), t('amount'), ''], r.sales.slice(0, 300).map((s) => `<tr class="${s.voided ? 'void' : ''}">
      <td>#${s.no}</td><td class="num">${new Date(s.ts).toLocaleString(LANG === 'de' ? 'de-AT' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' })}</td><td class="num">${esc(s.userName)}</td>
      <td class="num muted" style="white-space:normal;text-align:left">${s.items.map((i) => `${i.qty}× ${esc(i.name)}`).join(', ')}</td>
      <td class="num"><b>${money(s.total)}</b>${s.unpaid ? ` <span class="pill" style="color:#b91c1c">${t('unpaidLbl')}</span>` : ''}${s.table ? `<div class="muted">${t('tableShort')} ${esc(s.table)}</div>` : ''}${s.currency !== baseCur().code ? `<div class="muted">${esc(s.currency)}</div>` : ''}${s.method === 'card' ? `<div class="muted">💳 ${t('methodCard')}${s.card && s.card.refund && s.card.refund.status === 'done' ? ` · ↩ ${t('refundedTag')}` : s.card && s.card.refund && s.card.refund.status === 'skipped' && s.voided ? ` · ${t('refundSkipped')}` : ''}</div>` : ''}</td>
      <td class="num noprint">${pastEvent() ? '' : `<button class="small" data-act="reprint" data-id="${s.id}">${t('reprint')}</button> ${s.voided && s.card && s.card.refund && s.card.refund.status === 'done' ? '' : `<button class="small danger" data-act="void" data-id="${s.id}">${s.voided ? t('unvoid') : t('voidSale')}</button>`}`}</td></tr>`))}</div>
  </div>`;
}
async function downloadPdf() {
  const { from, to } = rangeTimes();
  try {
    toast('📄 …');
    const blob = await api('GET', `report/pdf?from=${from}&to=${to}&lang=${LANG}${S.rep.userId ? `&userId=${S.rep.userId}` : ''}${evQ()}`);
    const file = `bericht-${new Date().toISOString().slice(0, 10)}.pdf`;
    const url = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
    const a = document.createElement('a'); a.href = url; a.download = file; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (e) { fail(e); }
}
async function downloadCsv() {
  const { from, to } = rangeTimes();
  try {
    const blob = await api('GET', `report/csv?from=${from}&to=${to}${S.rep.userId ? `&userId=${S.rep.userId}` : ''}${evQ()}`);
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `verkaeufe-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  } catch (e) { fail(e); }
}

// ------------------------------------------------------------------ admin (generic CRUD)
const SCHEMAS = {
  products: {
    key: 'id',
    fields: (it) => [
      { k: 'name', l: t('name'), type: 'text', full: true },
      { k: 'categoryId', l: t('category'), type: 'select', opts: cats().map((c) => [c.id, c.name]) },
      { k: 'price', l: `${t('price')} (${baseCur().symbol})`, type: 'money' },
      { k: 'stock', l: t('stock'), type: 'stock', ph: t('stockPh') },
      { k: 'image', l: t('imageLbl'), type: 'image', full: true, fallback: window.festIcon ? window.festIcon.product(it, catById(it.categoryId)) : '🍽️' },
      { k: 'icon', l: t('iconLbl'), type: 'text', ph: `${window.festIcon ? window.festIcon.guessProduct(it.name) || window.festIcon.category(catById(it.categoryId)) : ''} ${t('iconAuto')}` },
      { k: 'active', l: t('active'), type: 'check' },
    ],
    cols: [[t('name'), (p) => `<span class="pico">${p.image ? `<img class="pthumb" src="/img/${encodeURIComponent(p.image)}" alt="" loading="lazy">` : window.festIcon ? window.festIcon.product(p, catById(p.categoryId)) : ''}</span>${esc(p.name)}`], [t('category'), (p) => { const c = catById(p.categoryId); return c ? `<span class="swatch" style="background:${esc(c.color)}"></span>${esc(c.name)}` : '–'; }],
      [t('price'), (p) => `<span class="num">${money(p.price)}</span>${S.settings.guestMode !== 'off' && catById(p.categoryId)?.guest === false ? ` <span class="pill off" title="${t('notForGuests')}">📱✕</span>` : ''}`],
      [t('stock'), (p) => { const st = stockOf(p); return `<input class="stockin ${st === 0 ? 'out' : st !== null && st < lowLimit() ? 'low' : ''}" inputmode="numeric" data-bind="stockInline" data-id="${p.id}" value="${st === null ? '' : st}" placeholder="∞" title="${t('restock')} (${t('stockPh')})">`; }],
      [t('active'), (p) => (p.active ? '✓' : `<span class="pill off">${t('inactive')}</span>`)]],
    sort: (a, b) => cats().indexOf(catById(a.categoryId)) - cats().indexOf(catById(b.categoryId)) || a.sort - b.sort || a.name.localeCompare(b.name),
    drag: (p) => p.categoryId,
    groupHead: (p) => { const c = catById(p.categoryId); return c ? `<span class="swatch" style="background:${esc(c.color)}"></span>${esc(c.name)}` : '–'; },
    blank: () => ({ name: '', categoryId: S.cats[0] || cats()[0]?.id || '', price: 0, stock: null, sort: (Math.max(0, ...S.products.map((p) => p.sort)) + 1), active: true }),
  },
  categories: {
    key: 'id',
    fields: (it) => [
      { k: 'name', l: t('name'), type: 'text' }, { k: 'color', l: t('color'), type: 'color' },
      { k: 'image', l: t('imageLbl'), type: 'image', full: true, fallback: window.festIcon ? window.festIcon.category(it) : '🍽️' },
      { k: 'icon', l: t('iconLbl'), type: 'text', ph: `${window.festIcon ? window.festIcon.guessCategory(it.name) : ''} ${t('iconAuto')}` },
      { k: 'kitchen', l: t('onKitchen'), type: 'check' },
      { k: 'guest', l: t('onGuest'), type: 'check' },
    ],
    cols: [[t('name'), (c) => `<span class="swatch" style="background:${esc(c.color)}"></span>${esc(c.name)}`], [t('products'), (c) => S.products.filter((p) => p.categoryId === c.id).length],
      [t('kitchen'), (c) => catSwitch(c, 'kitchen')], [`📱 ${t('guestOrderCol')}`, (c) => catSwitch(c, 'guest')]],
    sort: (a, b) => a.sort - b.sort || a.name.localeCompare(b.name),
    drag: () => 'all',
    blank: () => ({ name: '', color: '#2563eb', sort: S.categories.length + 1, printerId: '', kitchen: true, guest: true }),
  },
  users: {
    key: 'id',
    fields: (it, isNew) => [
      { k: 'name', l: t('name'), type: 'text' },
      { k: 'role', l: t('role'), type: 'select', opts: [['cashier', t('cashier')], ['mobile', t('mobileRole')], ['waiter', t('waiterRole')], ['kitchen', t('kitchenRole')], ['admin', t('administrator')]] },
      { k: 'pin', l: t('newPin'), type: 'pin', ph: isNew ? '' : t('pinKeep') },
      { k: 'active', l: t('active'), type: 'check' },
    ],
    cols: [[t('name'), (u) => esc(u.name)], [t('role'), (u) => `<span class="pill ${u.role === 'admin' ? 'admin' : ''}">${roleName(u.role)}</span>`],
      [t('active'), (u) => (u.active ? '✓' : `<span class="pill off">${t('inactive')}</span>`)]],
    sort: (a, b) => a.name.localeCompare(b.name),
    blank: () => ({ name: '', role: 'cashier', pin: '', active: true }),
  },
  printers: {
    key: 'id',
    fields: (it) => {
      const f = [{ k: 'name', l: t('name'), type: 'text' },
        { k: 'type', l: t('type'), type: 'select', rerender: true, full: true, opts: [['network', t('tNetwork')], ['device', t('tDevice')], ['cups', t('tCups')], ['browser', t('tBrowser')], ['handheld', t('tHandheld')]] }];
      if (it.type === 'handheld') f.push({ k: '_info', l: '', type: 'info', full: true, text: t('handheldInfo') });
      if (it.type === 'network') f.push({ k: 'host', l: t('host'), type: 'text', ph: '192.168.1.87' }, { k: 'port', l: t('port'), type: 'number' });
      if (it.type === 'device') f.push({ k: 'path', l: t('devPath'), type: 'text', full: true, ph: '/dev/usb/lp0   ·   \\\\localhost\\POS80' });
      if (it.type === 'cups') f.push({ k: 'queue', l: t('queue'), type: 'text', ph: 'EPSON_TM_T20' });
      if (it.type !== 'browser' && it.type !== 'handheld') f.push({ k: 'via', l: t('via'), type: 'select', full: true, rerender: true, opts: [['direct', t('viaDirect')], ['bridge', t('viaBridge')]] });
      if (it.via === 'bridge' && it.type !== 'browser' && it.type !== 'handheld' && S.bridge && S.bridge.bridges && S.bridge.bridges.length > 1)
        f.push({ k: 'bridgeId', l: t('bridgeWhich'), type: 'select', full: true, opts: S.bridge.bridges.map((b) => [b.id, b.name]) });
      f.push({ k: 'width', l: t('width'), type: 'select', opts: [['48', '80 mm (48)'], ['42', '80 mm (42)'], ['32', '58 mm (32)']] });
      if (it.type !== 'browser') f.push({ k: 'codepage', l: t('codepage'), type: 'select', opts: [['cp858', 'A · CP858 (€, Umlaute) – Epson'], ['cp1252', 'B · Windows-1252 (€, Umlaute) – viele Handgeräte/China-Drucker'], ['cp850', 'C · CP850 (Umlaute, € als EUR)'], ['cp437', 'D · CP437 (Umlaute, € als EUR)'], ['ascii', 'ASCII (ae, oe, ue, EUR)']] });
      if (it.type !== 'browser' && it.type !== 'handheld') f.push({ k: 'cut', l: t('cut'), type: 'check' }, { k: 'drawer', l: t('drawer'), type: 'check' });
      return f;
    },
    cols: [[t('name'), (p) => esc(p.name)], [t('type'), (p) => esc({ network: `LAN/WLAN ${p.host}:${p.port}`, device: `USB ${p.path}`, cups: `CUPS ${p.queue}`, browser: 'Browser', handheld: t('handheldShort') }[p.type]) + (p.via === 'bridge' ? ` <span class="pill admin">🌉 ${esc(S.bridge && S.bridge.bridges && S.bridge.bridges.length > 1 ? (S.bridge.bridges.find((b) => b.id === p.bridgeId) || S.bridge.bridges[0]).name : t('viaBridgeShort'))}</span>` : '')],
      [t('width'), (p) => (p.width >= 42 ? '80 mm' : '58 mm')]],
    extraActions: (p) => `<button class="small" data-act="testPrinter" data-id="${p.id}">${t('test')}</button>`,
    sort: (a, b) => a.name.localeCompare(b.name),
    blank: () => ({ name: '', type: 'network', via: S.printers.some((p) => p.via === 'bridge') ? 'bridge' : 'direct', bridgeId: 'default', host: '', port: 9100, path: '', queue: '', width: 48, codepage: 'cp858', cut: true, drawer: false }),
    hint: () => t('printerHint'),
  },
  currencies: {
    key: 'code',
    fields: (it, isNew) => [
      { k: 'code', l: t('code'), type: 'text', ro: !isNew, ph: 'CHF' }, { k: 'symbol', l: t('symbol'), type: 'text' },
      { k: 'rate', l: `${t('rate')} ${baseCur().code}`, type: 'decimal', ro: it.code === S.settings.baseCurrency }, { k: 'decimals', l: t('decimals'), type: 'number' },
      { k: 'active', l: t('active'), type: 'check' },
    ],
    cols: [[t('code'), (c) => `${esc(c.code)} ${c.code === S.settings.baseCurrency ? `<span class="pill admin">${t('base')}</span>` : ''}`], [t('symbol'), (c) => esc(c.symbol)],
      [t('rate'), (c) => `1 ${esc(baseCur().code)} = ${c.rate} ${esc(c.code)}`], [t('active'), (c) => (c.active ? '✓' : `<span class="pill off">${t('inactive')}</span>`)]],
    sort: () => 0,
    blank: () => ({ code: '', symbol: '', rate: 1, decimals: 2, active: true }),
  },
};

function renderAdmin() {
  const tabs = ['events', 'products', 'categories', 'users', 'access', 'printers', 'printmatrix', 'devices', 'sumup', 'currencies', 'settings', 'guestqr', 'tableplan', 'data'];
  const tab = S.adminTab;
  let body;
  if (tab === 'settings') body = renderSettings();
  else if (tab === 'data') body = renderData();
  else if (tab === 'guestqr') body = renderGuestQr();
  else if (tab === 'printmatrix') body = renderDesks();
  else if (tab === 'access') body = renderAccess();
  else if (tab === 'devices') body = renderDevices();
  else if (tab === 'tableplan') body = renderTablePlan();
  else if (tab === 'events') body = renderEvents();
  else if (tab === 'sumup') body = renderSumup();
  else {
    const sc = SCHEMAS[tab];
    const list = [...S[tab]].sort(sc.sort);
    body = `<div class="card"><div class="row" style="justify-content:space-between"><h2>${t(tab)}</h2><span class="row">
      ${tab === 'products' ? `<button class="small" data-act="prodExport" data-f="json">⬇ ${t('exportJson')}</button><button class="small" data-act="prodExport" data-f="csv">⬇ ${t('exportCsv2')}</button><button class="small" data-act="prodImport">⬆ ${t('importBtn')}</button>` : ''}
      <button class="primary" data-act="editNew">+ ${t('add')}</button></span></div>
      ${sc.hint ? `<div class="hint">${esc(sc.hint())}</div>` : ''}${tab === 'printers' ? renderBridgePanel() : ''}
      ${sc.drag ? `<div class="muted draghint">⠿ ${t('dragHint')}</div>` : ''}
      <table class="${sc.drag ? 'sortable' : ''}"><tr>${sc.drag ? '<th></th>' : ''}${sc.cols.map((c) => `<th>${c[0]}</th>`).join('')}<th></th></tr>
      ${list.map((it, i) => {
        const g = sc.drag ? sc.drag(it) : '';
        const head = sc.groupHead && (i === 0 || sc.drag(list[i - 1]) !== g) ? `<tr class="grouphead"><td colspan="${sc.cols.length + 2}">${sc.groupHead(it)}</td></tr>` : '';
        return `${head}<tr ${sc.drag ? `data-row="${esc(it[sc.key])}" data-group="${esc(g)}"` : ''}>${sc.drag ? `<td class="draghandle" data-drag title="${t('dragHint')}">⠿</td>` : ''}${sc.cols.map((c) => `<td>${c[1](it)}</td>`).join('')}<td class="num">${sc.extraActions ? sc.extraActions(it) : ''}
        <button class="small" data-act="edit" data-id="${esc(it[sc.key])}">${t('edit')}</button>
        <button class="small danger" data-act="del" data-id="${esc(it[sc.key])}">${t('delete')}</button></td></tr>`;
      }).join('')}</table></div>`;
  }
  return `<div class="page"><div class="tabs">${tabs.map((k) => `<button data-act="adminTab" data-v="${k}" class="${tab === k ? 'active' : ''}">${t(k)}</button>`).join('')}</div>${body}</div>`;
}
function renderSettings() {
  const s = S.settings;
  const popts = [['', t('noPrinter')], ...S.printers.map((p) => [p.id, p.name])];
  const sel = (k, opts) => `<select id="set_${k}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(s[k]) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  return `<div class="card"><h2>${t('settings')}</h2><div class="form">
    <div><label>${t('festivalName')}</label><input id="set_festivalName" value="${esc(s.festivalName)}"></div>
    <div><label>${t('language')}</label>${sel('language', [['de', 'Deutsch'], ['en', 'English']])}</div>
    <div><label>${t('baseCurrency')}</label>${sel('baseCurrency', S.currencies.map((c) => [c.code, c.code]))}</div>
    <div><label>${t('defaultPrinter')}</label>${sel('defaultPrinterId', popts)}</div>
    <div><label>${t('lowStockSetting')}</label><input id="set_lowStock" inputmode="numeric" value="${esc(s.lowStock ?? 5)}"></div>
    <div><label>${t('timeZone')}</label><input id="set_timeZone" value="${esc(s.timeZone || 'Europe/Vienna')}" placeholder="Europe/Vienna"></div>
    <div class="full muted">🖨️ ${t('ticketMode')} → <a href="#" data-act="adminTab" data-v="printmatrix">${t('printmatrix')}</a></div>
    <div><label>${t('receiptHeader')}</label><textarea id="set_receiptHeader" rows="3">${esc(s.receiptHeader)}</textarea></div>
    <div><label>${t('receiptFooter')}</label><textarea id="set_receiptFooter" rows="3">${esc(s.receiptFooter)}</textarea></div>
    <div class="full"><h3>📱 ${t('guestSection')}</h3></div>
    <div class="full"><label>${t('guestMode')}</label>${sel('guestMode', [['off', t('gmOff')], ['counter', t('gmCounter')], ['direct', t('gmDirect')]])}</div>
    <div class="full"><label>${t('guestCats')}</label><div class="catswitches">${cats().map((c) => `<div class="catsw"><span><span class="swatch" style="background:${esc(c.color)}"></span>${esc(c.name)}</span>${catSwitch(c, 'guest')}</div>`).join('')}</div>
      <small class="muted">${t('guestCatsHint')}</small></div>
    <div><label>${t('guestServe')}</label>${sel('guestServe', [['pickup', t('servePickup')], ['table', t('serveTable')]])}</div>
    <div><label>${t('guestPrinter')}</label>${sel('guestPrinterId', [['', `${t('samePrinter')} (${printerName(s.defaultPrinterId)})`], ...S.printers.filter((p) => p.type !== 'browser').map((p) => [p.id, p.name])])}</div>
    <div><label>${t('guestTables')}</label><input id="set_guestTables" inputmode="numeric" value="${esc(s.guestTables || 0)}"></div>
    <div><label>${t('guestWelcome')}</label><input id="set_guestWelcome" value="${esc(s.guestWelcome)}"></div>
    <div><label>${t('wifiSsid')}</label><input id="set_wifiSsid" value="${esc(s.wifiSsid)}" autocomplete="off"></div>
    <div><label>${t('wifiPassword')}</label><input id="set_wifiPassword" value="${esc(s.wifiPassword)}" autocomplete="off"></div>
    <div class="full"><label>${t('publicUrl')}</label><input id="set_publicUrl" value="${esc(s.publicUrl)}" placeholder="http://192.168.1.20:8080"></div>
  </div><div class="row end" style="margin-top:1em"><button class="primary" data-act="saveSettings">${t('save')}</button></div></div>`;
}
function renderData() {
  return `<div class="card"><h2>${t('data')}</h2><p class="muted">${t('dataHint')}</p>
    <div class="row"><button data-act="backup">⬇ ${t('backup')}</button>
    <label class="row" style="margin:0"><span class="pill" style="padding:.6em 1em;cursor:pointer">⬆ ${t('restore')}</span><input type="file" accept=".json" id="restoreFile" style="display:none"></label>
    <span style="flex:1"></span><button class="danger" data-act="clearSales">${t('clearSales')}</button></div></div>`;
}

// edit modal
function openEdit(id) {
  const coll = S.adminTab, sc = SCHEMAS[coll];
  const isNew = id === undefined;
  const src = isNew ? sc.blank() : S[coll].find((x) => String(x[sc.key]) === String(id));
  S.modal = { kind: 'edit', coll, isNew, id, item: { ...src, pin: '' } };
  render();
}
function renderEdit(m) {
  const sc = SCHEMAS[m.coll], it = m.item;
  const fields = sc.fields(it, m.isNew);
  const input = (f) => {
    const v = it[f.k];
    const common = `data-field="${f.k}" ${f.ro ? 'disabled' : ''} placeholder="${esc(f.ph || '')}"`;
    if (f.type === 'info') return `<div class="hint" style="margin:0">${esc(f.text)}</div>`;
    if (f.type === 'select') return `<select ${common} ${f.rerender ? 'data-rerender="1"' : ''}>${f.opts.map(([ov, ol]) => `<option value="${esc(ov)}" ${String(v) === String(ov) ? 'selected' : ''}>${esc(ol)}</option>`).join('')}</select>`;
    if (f.type === 'check') return `<label style="margin-top:.5em"><input type="checkbox" ${common} ${v ? 'checked' : ''}>${f.l}</label>`;
    if (f.type === 'money') return `<input ${common} inputmode="decimal" value="${esc(centsToInput(v || 0))}">`;
    if (f.type === 'color') return `<input type="color" ${common} value="${esc(v)}">`;
    if (f.type === 'pin') return `<input type="password" inputmode="numeric" autocomplete="new-password" ${common} value="">`;
    if (f.type === 'image') {
      const url = v ? `/img/${encodeURIComponent(v)}` : '';
      return `<div class="imgfield" data-imgdrop>
        <div class="imgprev ${url ? (it.imageFit === 'contain' ? 'contain' : 'cover') : 'empty'}">${url ? `<img src="${url}" alt="">` : `<span>${esc(f.fallback || '🍽️')}</span>`}${m.uploading ? '<div class="imgbusy">…</div>' : ''}</div>
        <div class="imgside">
          <label class="imgbtn">📷 ${url ? t('imgChange') : t('imgChoose')}<input type="file" accept="image/*" data-imgpick hidden></label>
          ${url ? `<button class="small danger" data-act="imgRemove">${t('imgRemove')}</button>` : ''}
          <small class="muted">${t('imgHint')}</small>
        </div></div>`;
    }
    if (f.type === 'stock') return `<input inputmode="numeric" ${common} value="${v === null || v === undefined ? '' : esc(v)}">`;
    if (f.type === 'number' || f.type === 'decimal') return `<input inputmode="decimal" ${common} value="${esc(v)}">`;
    return `<input ${common} value="${esc(v)}">`;
  };
  return `<div class="modal wide"><h2>${m.isNew ? t('add') : t('edit')} – ${t(m.coll)}</h2><div class="form">
    ${fields.map((f) => `<div class="${f.full ? 'full' : ''}">${f.type === 'check' ? '' : `<label>${f.l}</label>`}${input(f)}</div>`).join('')}
    </div><div class="actions"><button data-act="closeModal">${t('cancel')}</button><button class="primary" data-act="saveEdit">${t('save')}</button></div></div>`;
}
function readEditForm() {
  const m = S.modal; const sc = SCHEMAS[m.coll];
  for (const f of sc.fields(m.item, m.isNew)) {
    const el = document.querySelector(`[data-field="${f.k}"]`); if (!el) continue;
    if (f.type === 'check') m.item[f.k] = el.checked;
    else if (f.type === 'money') { const n = parseMoney(el.value); m.item[f.k] = Number.isFinite(n) ? unitsToCents(n) : NaN; }
    else if (f.type === 'image') continue; // set by the upload
    else if (f.type === 'stock') m.item[f.k] = el.value.trim() === '' ? null : Math.max(0, Math.round(Number(el.value.replace(',', '.'))) || 0);
    else if (f.type === 'number') m.item[f.k] = el.value === '' ? 0 : Number(el.value);
    else if (f.type === 'decimal') m.item[f.k] = parseMoney(el.value);
    else m.item[f.k] = el.value;
  }
}
async function saveEdit() {
  readEditForm();
  const m = S.modal; const sc = SCHEMAS[m.coll];
  if (Number.isNaN(m.item.price)) return toast(t('price') + '?', true);
  try {
    const body = { ...m.item }; if (!body.pin) delete body.pin;
    if (m.isNew) await api('POST', m.coll, body);
    else await api('PUT', `${m.coll}/${encodeURIComponent(m.id)}`, body);
    S.modal = null; toast(t('saved')); await boot();
  } catch (e) { fail(e); }
}

// generic small modals
function renderModal() {
  const m = S.modal;
  let inner = '';
  if (m.kind === 'pay') inner = renderPay(m);
  else if (m.kind === 'card') inner = renderCard(m);
  else if (m.kind === 'guests') inner = renderGuestInbox();
  else if (m.kind === 'evNew') inner = renderEvNew(m);
  else if (m.kind === 'edit') inner = renderEdit(m);
  else if (m.kind === 'tableOrders') {
    const l = tableGroups().get(tpNorm(m.no)) || [];
    inner = `<div class="modal wide tpwide"><h2>🗺️ ${t('tpTable')} ${esc(m.no)}</h2>
      ${l.length ? `<div class="svgrid">${l.sort((a, b) => (b.ready - a.ready) || a.ts - b.ts).map(svCard).join('')}</div>` : `<p class="muted">${t('tpNoOrders')}</p>`}
      <div class="actions"><button class="primary" data-act="closeModal">OK</button></div></div>`;
  } else if (m.kind === 'tpRow') {
    inner = `<div class="modal"><h2>▦ ${t('tpAddRow')}</h2><div class="form">
      <div><label>${t('tpRowCount')}</label><input id="tpRowN" inputmode="numeric" value="6"></div>
      <div><label>${t('tpRowStart')}</label><input id="tpRowS" inputmode="numeric" value="${tpNextNo(tpState().lay)}"></div>
      <div><label>${t('tpRowDir')}</label><select id="tpRowD"><option value="h">${t('tpHoriz')}</option><option value="v">${t('tpVert')}</option></select></div>
      <div><label>${t('tpShape')}</label><select id="tpRowF"><option value="rect">${t('tpRect')}</option><option value="round">${t('tpRound')}</option></select></div></div>
      <div class="actions"><button data-act="closeModal">${t('cancel')}</button><button class="primary" data-act="tpRowCreate">${t('tpRowCreate')}</button></div></div>`;
  } else if (m.kind === 'cdisplay') {
    const code = cdCode(), url = `${(S.settings.publicUrl || location.origin).replace(/\/+$/, '')}/display?c=${code}`;
    inner = `<div class="modal"><h2>🖥️ ${t('cdTitle')}</h2><p class="muted">${t('cdIntro')}</p>
      <label class="check"><input type="checkbox" id="cdOnBox" data-act="cdToggle" ${cdOn() ? 'checked' : ''}> <b>${t('cdOn')}</b></label>
      <div class="cdgrid"><div class="cdqr">${qrSvg(url)}</div><div>
        <div class="muted small">${t('cdCode')}</div><div class="cdcode">${code}</div>
        <p class="small">${t('cdStep1')}<br><code>${esc(url)}</code><br>${t('cdStep2')}</p>
        ${cdOn() ? `<p class="small">${t('cdLinked')}: <b>${S.cdLinked ?? '…'}</b></p>` : ''}</div></div>
      <p class="muted small">💡 ${t('cdStep3')} ${t('cdOffHint')}</p>
      <div class="actions"><button class="small" data-act="cdNew">${t('cdNew')}</button><span style="flex:1"></span><button class="primary" data-act="closeModal">OK</button></div></div>`;
  } else if (m.kind === 'station') {
    inner = `<div class="modal"><h2>${t('station')}</h2><p class="muted">${t('stationHint')}</p>
      <select id="stationSel"><option value="">${t('useDefault')} (${esc(printerName(S.settings.defaultPrinterId))})</option>${S.printers.map((p) => `<option value="${p.id}" ${stationPrinter() === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>
      <div class="actions"><button data-act="closeModal">${t('cancel')}</button><button class="primary" data-act="saveStation">${t('save')}</button></div></div>`;
  } else if (m.kind === 'pickPrinter') {
    inner = `<div class="modal"><h2>${t('printReport')}</h2>
      <select id="pickPrinterSel">${S.printers.map((p) => `<option value="${p.id}" ${(stationPrinter() || S.settings.defaultPrinterId) === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>
      <div class="actions"><button data-act="closeModal">${t('cancel')}</button><button class="primary" data-act="doPrintReport">${t('print')}</button></div></div>`;
  } else if (m.kind === 'import') {
    const pv = m.preview;
    const list = (arr, max = 12) => arr.length ? `<span class="muted"> – ${arr.slice(0, max).map(esc).join(', ')}${arr.length > max ? ' …' : ''}</span>` : '';
    inner = `<div class="modal wide"><h2>⬆ ${t('importTitle')}</h2>
      <label>${t('importFile')}</label><input type="file" id="importFile" accept=".json,.csv,.txt,text/csv,application/json">
      ${m.filename ? `<div class="muted" style="margin-top:.3em">📄 ${esc(m.filename)}</div>` : ''}
      <p class="muted" style="font-size:.88em">${t('csvHint')}</p>
      <label>${t('importMode')}</label>
      <label class="row" style="flex-wrap:nowrap;align-items:flex-start;color:var(--ink);font-size:1em"><input type="radio" name="impMode" value="merge" data-bind="impMode" ${m.mode === 'merge' ? 'checked' : ''}>${t('modeMerge')}</label>
      <label class="row" style="flex-wrap:nowrap;align-items:flex-start;color:var(--ink);font-size:1em"><input type="radio" name="impMode" value="replace" data-bind="impMode" ${m.mode === 'replace' ? 'checked' : ''}>${t('modeReplace')}</label>
      ${pv ? `<div class="pmsum" style="margin-top:.8em"><b>${t('preview')}</b>
        <div>➕ ${pv.counts.new} ${t('impNew')}${list(pv.newProducts)}</div>
        <div>✏️ ${pv.counts.updated} ${t('impUpd')}${list(pv.updated)}</div>
        <div>＝ ${pv.counts.unchanged} ${t('impSame')}</div>
        ${pv.counts.removed ? `<div style="color:var(--bad)">🗑 ${pv.counts.removed} ${t('impDel')}${list(pv.removed)}</div>` : ''}
        ${pv.counts.newCategories ? `<div>🏷 ${pv.counts.newCategories} ${t('impCats')}${list(pv.newCategories)}</div>` : ''}
        ${pv.counts.skipped ? `<div>⚠️ ${pv.counts.skipped} ${t('impSkip')}${list(pv.skipped)}</div>` : ''}</div>` : ''}
      <div class="actions"><button data-act="closeModal">${t('cancel')}</button><button class="primary" data-act="importRun" ${pv ? '' : 'disabled'}>${t('doImport')}</button></div></div>`;
  } else if (m.kind === 'myPin') {
    inner = `<div class="modal"><h2>${t('changePin')}</h2><div class="form">
      <div><label>${t('oldPin')}</label><input type="password" inputmode="numeric" id="oldPin" autofocus></div>
      <div><label>${t('newPin')}</label><input type="password" inputmode="numeric" id="newPin"></div></div>
      <div class="actions"><button data-act="closeModal">${t('cancel')}</button><button class="primary" data-act="saveMyPin">${t('save')}</button></div></div>`;
  }
  return `<div class="modal-bg" data-act="bgClose">${inner}</div>`;
}

// ------------------------------------------------------------------ guest orders at the register
const guestCount = () => S.guest.pending.length + S.guest.unpaid.length;
async function loadGuests(notify) {
  if (!S.me || !(canView('pos') || canView('service') || canView('tables')) || !S.settings.guestMode || S.settings.guestMode === 'off') { S.guest = { pending: [], unpaid: [] }; return; }
  try {
    const before = new Set([...S.guest.pending.map((g) => g.id), ...S.guest.unpaid.map((g) => g.id)]);
    const wasReady = new Set(S.guest.unpaid.filter((g) => g.ready).map((g) => g.id));
    const first = !S.guest.loaded;
    const d = await api('GET', 'guest-orders');
    S.guest = { ...d, loaded: true };
    const fresh = [...d.pending, ...d.unpaid].filter((g) => !before.has(g.id));
    const nowReady = d.unpaid.filter((g) => g.ready && !wasReady.has(g.id) && before.has(g.id));
    if (notify && !first && S.view === 'pos' && fresh.length) { toast(`📱 ${t('newGuestOrder')}`); beep(); }
    if (notify && !first && (S.view === 'service' || S.view === 'tables')) {
      for (const g of fresh) toast(`🆕 ${t('svNewMsg')}: ${t('tableShort')} ${g.table || '?'}`);
      for (const g of nowReady) toast(`🍽️ ${t('tableShort')} ${g.table || '?'} ${t('svReadyMsg')}`);
      if (fresh.length || nowReady.length) { beep(); try { navigator.vibrate && navigator.vibrate([150, 80, 150]); } catch {} }
    }
    if ((S.view === 'pos' || S.view === 'service' || S.view === 'tables') && (!S.modal || S.modal.kind === 'guests' || S.modal.kind === 'tableOrders')) render();
  } catch (e) { if (e.message !== '401') console.warn(e); }
}
function renderGuestInbox() {
  const locale = LANG === 'de' ? 'de-AT' : 'en-GB';
  const tm = (ts) => new Date(ts).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  const who = (g) => [g.table && `${t('tableShort')} ${esc(g.table)}`, (g.name || g.guestName) && esc(g.name || g.guestName)].filter(Boolean).join(' · ');
  const items = (list) => list.map((i) => `${i.qty}× ${esc(i.name)}`).join(', ');
  const p = S.guest.pending, u = S.guest.unpaid;
  return `<div class="modal wide"><div class="row" style="justify-content:space-between"><h2>📱 ${t('guestOrders')}</h2><button class="small" data-act="closeModal">✕</button></div>
    ${!p.length && !u.length ? `<p class="muted">${t('noGuestOrders')}</p>` : ''}
    ${p.length ? `<h3>${t('waitingPay')}</h3>${p.map((g) => `<div class="gorder"><div class="gcode">${esc(g.code)}</div>
      <div class="grow"><b>${who(g) || '–'}</b> <span class="muted">${tm(g.ts)}</span><div>${items(g.items)}</div>${g.note ? `<div class="muted">✎ ${esc(g.note)}</div>` : ''}</div>
      <div class="gact"><b class="num">${money(g.total)}</b><button class="primary small" data-act="takeGuest" data-id="${g.id}">${t('take')}</button><button class="danger small" data-act="rejectGuest" data-id="${g.id}">${t('reject')}</button></div></div>`).join('')}` : ''}
    ${u.length ? `<h3>${t('openUnpaid')}</h3>${u.map((g) => `<div class="gorder"><div class="gcode">#${g.no}</div>
      <div class="grow"><b>${who(g) || '–'}</b> <span class="muted">${tm(g.ts)}</span> <span class="pill">${g.ready ? t('readyLbl') : t('preparingLbl')}</span><div>${items(g.items)}</div></div>
      <div class="gact"><b class="num">${money(g.total)}</b><button class="ok small" data-act="collectGuest" data-id="${g.id}">${t('collect')}</button><button class="danger small" data-act="void" data-id="${g.id}">${t('voidSale')}</button></div></div>`).join('')}` : ''}
  </div>`;
}

// ------------------------------------------------------------------ drag & drop reordering (admin lists)
let DRAG = null;
document.addEventListener('pointerdown', (e) => {
  const h = e.target.closest('[data-drag]');
  if (!h || e.button > 0) return;
  const row = h.closest('tr[data-row]'); if (!row) return;
  e.preventDefault();
  const rows = [...row.parentNode.querySelectorAll(`tr[data-group="${CSS.escape(row.dataset.group)}"]`)];
  DRAG = { row, rows, startY: e.clientY, lastY: e.clientY, target: rows.indexOf(row), from: rows.indexOf(row), coll: S.adminTab, scroller: document.querySelector('.main') };
  row.classList.add('dragging');
  rows.forEach((r) => r !== row && r.classList.add('shifting'));
  document.body.classList.add('is-dragging');
  try { h.setPointerCapture(e.pointerId); } catch {}
});
function dragMove(y) {
  const d = DRAG; if (!d) return;
  d.lastY = y;
  d.row.style.transform = `translateY(${y - d.startY + (d.scrolled || 0)}px)`;
  // new position = number of other rows whose middle is above the pointer
  const others = d.rows.filter((r) => r !== d.row);
  let idx = 0;
  for (const r of others) { const b = r.getBoundingClientRect(); if (y > b.top + b.height / 2) idx++; }
  d.target = idx;
  // the other rows slide aside to make room where the row will land
  const order = [...others]; order.splice(idx, 0, d.row);
  const h = d.row.getBoundingClientRect().height;
  for (const r of others) r.style.transform = `translateY(${(order.indexOf(r) - d.rows.indexOf(r)) * h}px)`;
}
document.addEventListener('pointermove', (e) => { if (DRAG) { e.preventDefault(); dragMove(e.clientY); } }, { passive: false });
// scroll the list when dragging near the top or bottom edge
setInterval(() => {
  const d = DRAG; if (!d || !d.scroller) return;
  const b = d.scroller.getBoundingClientRect(), edge = 60;
  const dy = d.lastY < b.top + edge ? -12 : d.lastY > b.bottom - edge ? 12 : 0;
  if (!dy) return;
  const before = d.scroller.scrollTop; d.scroller.scrollTop += dy;
  d.scrolled = (d.scrolled || 0) + (d.scroller.scrollTop - before); dragMove(d.lastY);
}, 30);
async function dragEnd(cancel) {
  const d = DRAG; if (!d) return;
  DRAG = null;
  document.body.classList.remove('is-dragging');
  d.row.classList.remove('dragging'); d.row.style.transform = '';
  d.rows.forEach((r) => { r.style.transform = ''; r.classList.remove('shifting'); });
  const ids = d.rows.map((r) => r.dataset.row);
  const moved = ids.splice(d.from, 1)[0];
  ids.splice(d.target, 0, moved);
  const changed = !cancel && d.target !== d.from;
  if (changed) { // show the new order right away, then save
    const list = S[d.coll];
    const slots = ids.map((id) => list.find((x) => x.id === id)?.sort ?? 0).sort((a, b) => a - b);
    const distinct = new Set(slots).size === slots.length;
    ids.forEach((id, i) => { const it = list.find((x) => x.id === id); if (it) it.sort = distinct ? slots[i] : (slots[0] || 0) + i; });
  }
  render();
  if (changed) {
    try { await api('POST', 'reorder', { collection: d.coll, ids }); toast(`✓ ${t('orderSaved')}`); } catch (e) { fail(e); await boot(); }
  }
}
document.addEventListener('pointerup', () => dragEnd(false));
document.addEventListener('pointercancel', () => dragEnd(true));
document.addEventListener('keydown', (e) => { if (DRAG && e.key === 'Escape') dragEnd(true); });

// ------------------------------------------------------------------ events (Veranstaltungen)
async function loadFests() { try { S.fests = (await api('GET', 'fests')).events; render(); } catch (e) { fail(e); } }
function renderEvents() {
  if (!S.fests) { setTimeout(loadFests); return `<div class="card muted">…</div>`; }
  const locale = LANG === 'de' ? 'de-AT' : 'en-GB';
  const day = (ts) => new Date(ts).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' });
  return `<div class="card"><div class="row" style="justify-content:space-between"><h2>🎪 ${t('events')}</h2><button class="primary" data-act="evNew">+ ${t('evNew')}</button></div>
    <p class="muted">${t('evIntro')}</p>
    <div class="evlist">${S.fests.map((e) => `<div class="evcard ${e.active ? 'active' : ''}">
      <div class="evhead"><b class="evname">${esc(e.name)}</b><span class="pill ${e.active ? 'ok' : ''}">${e.active ? '● ' + t('evActive') : t('evStored')}</span></div>
      <div class="evstats">
        <div><span class="muted">${t('evPeriod')}</span><b>${e.first ? (day(e.first) === day(e.last) ? day(e.first) : `${day(e.first)} – ${day(e.last)}`) : t('evNoSales')}</b></div>
        <div><span class="muted">${t('evSales')}</span><b>${e.sales}</b></div>
        <div><span class="muted">${t('evRevenue')}</span><b>${money(e.total)}</b></div>
        <div><span class="muted">${t('evProducts')}</span><b>${e.products}</b></div>
      </div>
      <div class="row">
        ${e.active ? '' : `<button class="small primary" data-act="evActivate" data-id="${e.id}">▶ ${t('evActivate')}</button>`}
        <button class="small" data-act="evReport" data-id="${e.id}">📊 ${t('evReport')}</button>
        <button class="small" data-act="evRename" data-id="${e.id}">✏️ ${t('evRename')}</button>
        ${e.active ? '' : `<button class="small danger" data-act="evDelete" data-id="${e.id}">${t('delete')}</button>`}
      </div></div>`).join('')}</div></div>`;
}
function renderEvNew(m) {
  return `<div class="modal"><h2>🎪 ${t('evNew')}</h2><div class="form">
    <div class="full"><label>${t('evName')}</label><input id="evName" value="${esc(m.name)}" placeholder="${t('evNamePh')}" autofocus></div>
    <div class="full"><label>${t('evCopy')}</label><select id="evCopy"><option value="">${t('evCopyNone')}</option>${(S.fests || []).map((e) => `<option value="${e.id}" ${e.active ? 'selected' : ''}>${esc(e.name)}${e.active ? ` (${t('evCurrent')})` : ''}</option>`).join('')}</select></div>
    <div class="full"><label class="row" style="flex-wrap:nowrap;align-items:flex-start;color:var(--ink);font-size:1em"><input type="checkbox" id="evKeepStock">${t('evKeepStock')}</label></div>
    <div class="full"><label class="row" style="flex-wrap:nowrap;align-items:flex-start;color:var(--ink);font-size:1em"><input type="checkbox" id="evActivateNow" checked>${t('evActivateNow')}</label></div>
  </div><div class="actions"><button data-act="closeModal">${t('cancel')}</button><button class="primary" data-act="evCreate">${t('evCreate')}</button></div></div>`;
}

// ------------------------------------------------------------------ picture upload (admin forms)
async function shrinkImage(file) { // → { data: dataURL (max 512 px), alpha: has transparency }
  const src = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error(t('imgFormat'))); i.src = src; });
    const max = 512, sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * sc)), h = Math.max(1, Math.round(img.naturalHeight * sc));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d'); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, 0, 0, w, h);
    let alpha = false;
    try { const px = ctx.getImageData(0, 0, w, h).data; for (let i = 3; i < px.length; i += 16) if (px[i] < 245) { alpha = true; break; } } catch {}
    let data = c.toDataURL('image/webp', 0.85);
    if (!data.startsWith('data:image/webp')) data = alpha ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.85); // Safari cannot write WebP
    return { data, alpha };
  } finally { URL.revokeObjectURL(src); }
}
async function uploadPicture(file) {
  const m = S.modal; if (!m || m.kind !== 'edit' || !file) return;
  if (!/^image\//.test(file.type) && !/\.(jpe?g|png|webp|gif|heic)$/i.test(file.name)) return toast(t('imgFormat'), true);
  readEditForm(); m.uploading = true; render();
  try {
    const { data, alpha } = await shrinkImage(file);
    const r = await api('POST', 'images', { data });
    m.item.image = r.image; m.item.imageFit = alpha ? 'contain' : 'cover';
    toast(t('imgUploaded'));
  } catch (e) { fail(e); }
  m.uploading = false; render();
}
document.addEventListener('dragover', (e) => { if (e.target.closest?.('[data-imgdrop]')) { e.preventDefault(); e.target.closest('[data-imgdrop]').classList.add('drag'); } });
document.addEventListener('dragleave', (e) => { e.target.closest?.('[data-imgdrop]')?.classList.remove('drag'); });
document.addEventListener('drop', (e) => { const z = e.target.closest?.('[data-imgdrop]'); if (!z) return; e.preventDefault(); z.classList.remove('drag'); uploadPicture(e.dataTransfer.files[0]); });

// ------------------------------------------------------------------ product import preview
async function importPreview() {
  const m = S.modal; if (!m || m.kind !== 'import' || !m.content) { render(); return; }
  try { m.preview = await api('POST', 'products-import', { content: m.content, filename: m.filename, mode: m.mode, dryRun: true }); }
  catch (e) { m.preview = null; fail(e); }
  render();
}

// ------------------------------------------------------------------ print matrix (admin)
function renderAccess() {
  const cols = ['pos', 'service', 'tables', 'kitchen', 'reports'];
  const head = { pos: `🛒 ${t('pos')}`, service: `🍽️ ${t('service')}`, tables: `🗺️ ${t('tables')}`, kitchen: `👩‍🍳 ${t('kitchen')}`, reports: `📊 ${t('reports')}` };
  const order = { admin: 0, cashier: 1, mobile: 2, waiter: 3, kitchen: 4 };
  const users = [...S.users].sort((a, b) => (order[a.role] ?? 9) - (order[b.role] ?? 9) || a.name.localeCompare(b.name));
  const sw = (u, v) => {
    const on = u.views.includes(v), lock = u.role === 'admin';
    return `<button class="switch ${on ? 'on' : ''}" role="switch" aria-checked="${on}" ${lock ? 'disabled' : `data-act="viewToggle" data-id="${u.id}" data-v="${v}"`}><i></i><span>${on ? t('swOn') : t('swOff')}</span></button>`;
  };
  return `<div class="card"><h2>🔐 ${t('access')}</h2>
    <p class="muted">${t('acIntro')}</p>
    <div class="pmwrap"><table class="pm access"><tr><th>${t('acUser')}</th>${cols.map((c) => `<th>${head[c]}</th>`).join('')}<th>⚙️ ${t('admin')}</th><th></th></tr>
      ${users.map((u) => `<tr class="${u.active ? '' : 'inactive'}"><td><b>${esc(u.name)}</b><div class="muted small">${roleName(u.role)}</div></td>
        ${cols.map((c) => `<td>${sw(u, c)}</td>`).join('')}
        <td>${u.role === 'admin' ? '✅' : '<span class="muted">—</span>'}</td>
        <td class="num">${u.role === 'admin' ? `<span class="muted small">${t('acAdminAll')}</span>`
          : u.customViews ? `<span class="pill" style="background:#fff3c4">${t('acCustom')}</span> <button class="small" data-act="viewReset" data-id="${u.id}" title="${t('acResetTitle')}">↺ ${t('acReset')}</button>`
          : `<span class="pill">${t('acStd')}</span>`}</td></tr>`).join('')}
    </table></div>
    <p class="muted small">ℹ️ ${t('acServiceHint')} ${t('acRoleChange')}</p>
  </div>`;
}
async function saveViews(id, views) {
  try {
    const r = await api('PUT', `users/${id}/views`, { views });
    const i = S.users.findIndex((u) => u.id === id); if (i >= 0) S.users[i] = r.item;
    render(); toast(t('acSaved'));
  } catch (e) { fail(e); }
}

function renderDevices() {
  const s = S.settings, base = (s.publicUrl || location.origin).replace(/\/+$/, '');
  const apk = `${base}/app/festkassa.apk`, hp = handheldPrinter();
  let info = null; try { info = APP && APP.info ? JSON.parse(APP.info()) : null; } catch (e) {}
  return `<div class="card"><h2>📱 ${t('devTitle')}</h2>
    <p class="muted">${t('devIntro')}</p>
    ${APP ? `<div class="hint" style="background:#dcfce7">✅ ${t('devThisApp')}${info ? ` · ${t('devAppVersion')} ${esc(info.version)} · ${t('devPrinterFound')}: ${esc(info.printer || '—')}` : ''}
      ${hp ? ` <button class="small primary" data-act="testPrinter" data-id="${hp.id}">🖨️ ${t('devTestHere')}</button>` : ''}
      ${APP.setup ? ` <button class="small" data-act="appSetup">⚙️ ${t('appServer')}</button>` : ''}</div>` : ''}
    <div class="devgrid"><div class="devqr">${qrSvg(apk)}<a class="small" href="${esc(apk)}">⬇ ${t('devDownload')}</a></div>
      <ol class="devsteps"><li>${t('devStep1')}<br><code>${esc(apk)}</code></li><li>${t('devStep2')}</li>
        <li>${t('devStep3')}<br><code>${esc(base)}</code></li><li>${t('devStep4')}</li></ol></div>
    <p>${hp ? `✅ ${t('devPrinterOk')}: <b>${esc(hp.name)}</b>` : `⚠️ ${t('devPrinterMissing')} <button class="small primary" data-act="devCreatePrinter">${t('devCreatePrinter')}</button>`}</p>
    <p class="muted">🖨️ ${t('devMatrixHint')} <a href="#" data-act="adminTab" data-v="printmatrix">${t('printmatrix')}</a></p>
    <p class="muted small">🔄 ${t('devUpdate')}</p>
  </div>
  <div class="card"><h2>⛶ ${t('kioskTitle')}</h2>
    <p class="muted">${t('kioskIntro')}</p>
    ${isInstalledApp() ? `<div class="hint" style="background:#dcfce7">✅ ${t('kioskRunning')}</div>`
      : installPrompt ? `<p><button class="primary" data-act="installApp">⬇ ${t('kioskInstall')}</button></p>`
      : `<p class="muted">${window.isSecureContext ? t('kioskMenu') : t('kioskInsecure')}</p>`}
    <ol class="devsteps"><li>${t('kioskStep1')}</li><li>${t('kioskStep2')}</li><li>${t('kioskStep3')}</li></ol>
  </div>`;
}
// ------------------------------------------------------------------ registers & printing (admin)
// settings.desks[userId | '*' | 'guest'] = { cats: null | [catId], receipt: [target], matrix: { catId: { target: mode } } }
// target = printer id | 'station' (the printer of the selling device)
const clone = (x) => JSON.parse(JSON.stringify(x === undefined ? null : x));
function kdDraft() {
  if (!S.pm) S.pm = { desks: clone(S.settings.desks || {}) || {}, sel: S.pmSel || '', drawer: !!S.settings.openDrawer, dirty: false };
  if (!S.pm.desks['*']) S.pm.desks['*'] = { cats: null, receipt: ['station'], matrix: {} };
  if (!S.pm.desks.guest) S.pm.desks.guest = { cats: null, receipt: [], matrix: {} };
  return S.pm;
}
const isWaiter = (u) => u.role === 'mobile' || u.role === 'waiter';
function kdUsers() {
  const sells = (u) => u.active !== false && u.role !== 'kitchen' && (u.role === 'admin' || (u.views || []).includes('pos') || isWaiter(u));
  const list = S.users.filter(sells).sort((a, b) => a.name.localeCompare(b.name));
  return { desks: list.filter((u) => !isWaiter(u)), waiters: list.filter(isWaiter) };
}
const kdName = (key) => key === '*' ? t('kdNew') : key === 'guest' ? t('kdGuest') : (S.users.find((u) => u.id === key)?.name || '?');
// the entry that applies to a key (users without their own entry use the standard '*')
const kdGet = (d, key) => d.desks[key] || d.desks['*'];
function kdOwn(d, key) { // make sure the key has its own entry before editing it
  if (!d.desks[key]) d.desks[key] = clone(d.desks['*']);
  d.dirty = true;
  return d.desks[key];
}
const kdSellsCat = (desk, cid) => !Array.isArray(desk.cats) || desk.cats.includes(cid);
function kdStationLabel(key) {
  if (key === 'guest') return `${t('kdGuestPrinter')}${S.settings.guestPrinterId ? ` (${printerName(S.settings.guestPrinterId)})` : ''}`;
  const u = S.users.find((x) => x.id === key);
  return u && isWaiter(u) ? `📱 ${t('kdHandheld')}` : `🖥️ ${t('kdStation')}`;
}
const KD_MODES = () => [['', '–'], ['category', t('kdModeCat')], ['voucher', t('kdModeVoucher')], ['receipt', t('kdModeSlip')], ['both', t('kdModeBoth')]];
function kdSummary(key, desk) {
  const tname = (tg) => (tg === 'station' ? kdStationLabel(key) : printerName(tg));
  const lines = [];
  if (key !== 'guest') lines.push((desk.receipt || []).length ? `🧾 ${t('kdReceipt')} → ${desk.receipt.map((x) => esc(tname(x))).join(', ')}` : `🧾 <span class="muted">${t('kdNoReceipt')}</span>`);
  const by = new Map(); // "target|mode" → category names
  for (const c of cats()) {
    if (!kdSellsCat(desk, c.id)) continue;
    for (const [tg, m] of Object.entries((desk.matrix || {})[c.id] || {})) { const k = `${tg}|${m}`; if (!by.has(k)) by.set(k, []); by.get(k).push(c.name); }
  }
  const ml = Object.fromEntries(KD_MODES());
  for (const [k, names] of by) { const [tg, m] = k.split('|'); lines.push(`${m === 'category' ? '🎫' : m === 'voucher' ? '🎟️' : '📄'} ${ml[m]}: ${esc(names.join(', '))} → <b>${esc(tname(tg))}</b>`); }
  return lines;
}
function renderDesks() {
  const d = kdDraft();
  const { desks, waiters } = kdUsers();
  const keys = [...desks.map((u) => u.id), ...waiters.map((u) => u.id), 'guest', '*'];
  if (!keys.includes(d.sel)) d.sel = keys[0] || '*';
  const allCats = cats();
  const fill = (k, n) => t(k).replace(/\{n\}/g, esc(n));
  const pill = (key) => (key !== '*' && key !== 'guest' && !d.desks[key] ? ` <span class="pill">${t('kdStdPill')}</span>` : '');

  // ---- 1: selling matrix
  const sellRow = (key) => {
    const desk = kdGet(d, key), all = !Array.isArray(desk.cats);
    return `<tr><td><b>${esc(kdName(key))}</b>${pill(key)}${key === '*' ? `<div class="muted small">${t('kdNewHint')}</div>` : ''}</td>
      <td><button class="kdtick all ${all ? 'on' : ''}" data-act="kdSellAll" data-k="${key}">${all ? '✓ ' : ''}${t('kdAll')}</button></td>
      ${allCats.map((c) => { const on = kdSellsCat(desk, c.id); return `<td><button class="kdtick ${on ? 'on' : ''}" style="--c:${esc(c.color)}" data-act="kdSell" data-k="${key}" data-c="${c.id}" aria-pressed="${on}">${on ? '✓' : ''}</button></td>`; }).join('')}</tr>`;
  };
  const grp = (title, list) => (list.length ? `<tr class="kdgrp"><td colspan="${allCats.length + 2}">${title}</td></tr>${list.join('')}` : '');
  const sellCard = `<div class="card"><h2>🛒 ${t('kdSellTitle')}</h2><p class="muted">${t('kdSellHint')}</p>
    <div class="pmwrap"><table class="pm kdsell"><tr><th></th><th></th>${allCats.map((c) => `<th><span class="swatch" style="background:${esc(c.color)}"></span>${esc(c.name)}</th>`).join('')}</tr>
      ${grp(`🖥️ ${t('kdGroupDesks')}`, desks.map((u) => sellRow(u.id)))}
      ${grp(`📱 ${t('kdGroupWaiters')}`, waiters.map((u) => sellRow(u.id)))}
      ${grp(`➕ ${t('kdGroupOther')}`, [sellRow('*')])}
    </table></div></div>`;

  // ---- 2: print routing for the selected register
  const key = d.sel, desk = kdGet(d, key);
  const chip = (k) => `<button class="${d.sel === k ? 'active' : ''}" data-act="kdSel" data-k="${k}">${esc(kdName(k))}${pill(k)}</button>`;
  const cols = [{ id: 'station', name: kdStationLabel(key), hint: t('kdStationHint') }, ...S.printers.map((p) => ({ id: p.id, name: p.name, hint: '' }))];
  const rowCats = allCats.filter((c) => (key === 'guest' ? c.guest !== false : kdSellsCat(desk, c.id)));
  const cell = (cid, col) => {
    const v = ((desk.matrix || {})[cid] || {})[col] || '';
    return `<select class="pmsel ${v ? 'on m-' + v : ''}" data-bind="kdCell" data-c="${cid}" data-col="${col}">${KD_MODES().map(([k, l]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  };
  const rcell = (col) => { const on = (desk.receipt || []).includes(col); return `<button class="kdtick ${on ? 'on' : ''}" data-act="kdReceipt" data-col="${col}" aria-pressed="${on}">${on ? '✓' : ''}</button>`; };
  const u = S.users.find((x) => x.id === key);
  const lines = kdSummary(key, desk);
  const printCard = `<div class="card"><h2>🖨️ ${t('kdPrintTitle')}</h2>
    <div class="pmwho"><span class="muted">🖥️ ${t('kdGroupDesks')}:</span>${desks.map((x) => chip(x.id)).join('')}</div>
    ${waiters.length ? `<div class="pmwho"><span class="muted">📱 ${t('kdGroupWaiters')}:</span>${waiters.map((x) => chip(x.id)).join('')}</div>` : ''}
    <div class="pmwho"><span class="muted">➕ ${t('kdGroupOther')}:</span>${chip('guest')}${chip('*')}</div>
    ${!S.printers.length ? `<div class="hint">${t('pmNoPrinters')}</div>` : ''}
    <h3>${esc(kdName(key))}</h3>
    <div class="kdquick">${fill('kdQuick', kdName(key))}
      <select id="kdQP">${cols.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select> ${t('kdQuickAs')}
      <select id="kdQM">${KD_MODES().slice(1).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select>
      <button class="small primary" data-act="kdQuick">${t('kdApply')}</button></div>
    <div class="pmwrap"><table class="pm"><tr><th></th>${cols.map((c) => `<th title="${esc(c.hint)}">${esc(c.name)}</th>`).join('')}</tr>
      ${key !== 'guest' ? `<tr class="kdrrow"><td><b>🧾 ${t('kdReceipt')}</b><div class="muted small">${t('kdReceiptHint')}</div></td>${cols.map((c) => `<td>${rcell(c.id)}</td>`).join('')}</tr>` : ''}
      ${rowCats.length ? rowCats.map((c) => `<tr><td><span class="swatch" style="background:${esc(c.color)}"></span>${esc(c.name)}</td>${cols.map((col) => `<td>${cell(c.id, col.id)}</td>`).join('')}</tr>`).join('')
        : `<tr><td colspan="${cols.length + 1}" class="muted">${t('kdNoCats')}</td></tr>`}
    </table></div>
    <p class="muted small">ℹ️ ${t('kdModesHint')}</p>
    ${u && isWaiter(u) && waiters.length > 1 ? `<p><button class="small" data-act="kdCopy" data-to="waiters">📋 ${t('kdCopyWaiters')}</button></p>` : ''}
    ${u && !isWaiter(u) && desks.length > 1 ? `<p><button class="small" data-act="kdCopy" data-to="desks">📋 ${t('kdCopyDesks')}</button></p>` : ''}
    <h3>${fill('kdPrintsFor', kdName(key))}</h3>
    <div class="pmsum">${lines.map((l) => `<div>${l}</div>`).join('')}</div>
    <label class="row" style="flex-wrap:nowrap;align-items:flex-start;margin:1em 0 0;color:var(--ink);font-size:1em"><input type="checkbox" data-bind="pmDrawer" ${d.drawer ? 'checked' : ''}>${t('openDrawer')}</label>
  </div>`;

  // ---- overview of all registers
  const ov = [...desks.map((x) => x.id), ...waiters.map((x) => x.id), 'guest'].map((k) => {
    const dk = kdGet(d, k);
    const sells = k === 'guest' ? '' : !Array.isArray(dk.cats) ? t('kdSellsAll') : dk.cats.map((c) => catById(c)?.name).filter(Boolean).join(', ') || '–';
    return `<tr><td><a href="#" data-act="kdSel" data-k="${k}"><b>${esc(kdName(k))}</b></a></td><td>${esc(sells)}</td><td>${kdSummary(k, dk).join('<br>') || '<span class="muted">–</span>'}</td></tr>`;
  }).join('');
  const ovCard = `<div class="card"><h2>📋 ${t('kdOverview')}</h2><div class="pmwrap"><table class="pm kdov"><tr><th></th><th>${t('kdSells')}</th><th>🖨️</th></tr>${ov}</table></div></div>`;

  return `<div class="card kdhead"><div class="row" style="justify-content:space-between"><h2>🧾 ${t('kdTitle')}</h2>
      <span class="row">${d.dirty ? `<span class="pill" style="background:#fff3c4">${t('kdUnsaved')}</span>` : ''}<button class="primary" data-act="pmSave" ${d.dirty ? '' : 'disabled'}>${t('save')}</button></span></div>
    <p class="muted">${t('kdIntro')}</p></div>
    ${sellCard}${printCard}${ovCard}`;
}

// ------------------------------------------------------------------ print bridge panel (admin → printers)
async function loadBridge() { try { S.bridge = await api('GET', 'bridge-info'); if (S.view === 'admin' && S.adminTab === 'printers' && !S.modal) render(); } catch (e) { fail(e); } }
let bridgeTimer = null;
function bridgeStatus(b) { // what the card shows: [css class, text]
  if (b.hostId && !b.hostOnline) return ['bad', `${t('bhHostOff')} (${b.hostName})`];
  if (b.run && b.run.state === 'badkey') return ['bad', t('bhBadKey')];
  if (b.connected) return ['ok', b.hostId ? `${t('bhRunOn')} ${b.hostName}` : t('bhRun')];
  if (b.hostId) return ['warn', b.run && b.run.state === 'offline' ? t('bhNoServer') : t('bhStarting')];
  return ['off', t('bhNotConn')];
}
function renderBridgePanel() {
  const info = S.bridge;
  if (!info) { setTimeout(loadBridge); return ''; }
  if (!bridgeTimer) bridgeTimer = setTimeout(() => { // live status while this page is open
    bridgeTimer = null;
    if (S.view === 'admin' && S.adminTab === 'printers' && !document.hidden && !S.modal) loadBridge();
  }, 4000);
  const base = (S.settings.publicUrl || location.origin).replace(/\/+$/, '');
  const list = info.bridges || [{ id: 'default', name: 'Standard', key: info.key, connected: info.connected, lastSeen: info.lastSeen, pending: info.pending, host: info.host, printers: [] }];
  const hosts = (info.hosts || []).slice().sort((x, y) => (y.online - x.online) || x.name.localeCompare(y.name));
  const anyOn = list.some((b) => b.connected);
  const hostPick = (b) => {
    const opts = hosts.filter((h) => h.id !== b.hostId);
    if (!opts.length) return '';
    return `<select id="bhost-${b.id}" aria-label="${t('bhPickHost')}">${opts.map((h) => `<option value="${h.id}">💻 ${esc(h.name)}${h.online ? '' : ` (${t('bhOffline')})`}</option>`).join('')}</select>
      <button class="small ${b.hostId ? '' : 'primary'}" data-act="bridgeConnect" data-id="${b.id}">${b.hostId ? `⇄ ${t('bhMove')}` : `▶ ${t('bhConnect')}`}</button>`;
  };
  const card = (b) => {
    const ago = b.lastSeen ? Math.round((info.now - b.lastSeen) / 1000) : null;
    const [cls, txt] = bridgeStatus(b);
    return `<div class="bridgecard">
      <div class="row" style="justify-content:space-between"><b>🌉 ${esc(b.name)}</b>
        <span class="row"><span class="bhstat ${cls}"><i></i>${esc(txt)}</span>
        ${b.pending ? `<span class="pill">${b.pending} ${t('waiting')}</span>` : ''}</span></div>
      <div class="muted small">${t('bridgePrinters')}: ${b.printers && b.printers.length ? esc(b.printers.join(', ')) : t('bridgeNoPrinters')}${b.run && b.run.printed ? ` · ${b.run.printed} ${t('bhPrinted')}` : ''}</div>
      ${b.run && b.run.error ? `<div class="small" style="color:var(--danger,#c0392b)">⚠️ ${esc(b.run.error)}</div>` : ''}
      ${hosts.length ? '' : `<div class="muted small" style="margin-top:.3em">ℹ️ ${t('bhNoHosts')}</div>`}
      <div class="row" style="margin-top:.5em">
        ${b.hostId ? `<button class="small" data-act="bridgeDisconnect" data-id="${b.id}">⏹ ${t('bhDisconnect')}</button>` : ''}
        ${hostPick(b)}
        <button class="small" data-act="renameBridge" data-id="${b.id}" data-name="${esc(b.name)}">✏️ ${t('bridgeRename')}</button>
        ${b.id !== 'default' ? `<button class="small danger" data-act="deleteBridge" data-id="${b.id}" data-name="${esc(b.name)}">${t('bridgeDelete')}</button>` : ''}</div>
      <details class="bhmanual"><summary class="muted small">${t('bhManual')}</summary>
        ${ago !== null ? `<div class="muted small">${t('bridgeLast')}: ${ago < 120 ? `${ago} s` : new Date(b.lastSeen).toLocaleString()}${b.host ? ` · ${t('bridgeFrom')} ${esc(b.host)}` : ''}</div>` : ''}
        <div class="form">
          <div><label>${t('bridgeKey')}</label><div class="row" style="flex-wrap:nowrap"><input readonly value="${esc(b.key)}" onclick="this.select()"><button class="small" data-act="copyText" data-v="${esc(b.key)}">${t('copy')}</button></div></div>
          <div><label>${t('bridgeCmd')}</label><input readonly value="${esc(`node server.js --bridge ${base} ${b.key}`)}" onclick="this.select()"></div>
        </div>
        <button class="small danger" data-act="newBridgeKey" data-id="${b.id}" style="margin-top:.4em">${t('newKey')}</button>
      </details>
    </div>`;
  };
  const hostRow = (h) => {
    const names = h.bridgeIds.map((id) => (list.find((b) => b.id === id) || {}).name).filter(Boolean);
    return `<div class="bhhost"><span class="bhstat ${h.online ? 'ok' : 'bad'}"><i></i>💻 ${esc(h.name)}</span>
      <span class="muted small">${h.online ? t('bhOnline') : t('bhOffline')}${h.ip ? ` · ${esc(h.ip)}` : ''} · 🌉 ${names.length ? esc(names.join(', ')) : t('bhNoBridges')}</span>
      <button class="small" data-act="bridgeForgetHost" data-id="${h.id}" data-name="${esc(h.name)}">${t('bhForget')}</button></div>`;
  };
  return `<details class="bridge" ${S.printers.some((p) => p.via === 'bridge') ? 'open' : ''}><summary><b>🌉 ${list.length > 1 ? t('bridgesTitle') : t('bridge')}</b>
      <span class="pill ${anyOn ? 'ok' : 'off'}">${list.length > 1 ? `${list.filter((b) => b.connected).length}/${list.length} ` : ''}${anyOn ? t('bridgeOn') : t('bridgeOff')}</span></summary>
    <p class="muted">${t('bridgeHint')}</p>
    <p class="muted">ℹ️ ${t('bridgesMulti')}</p>
    ${list.map(card).join('')}
    <div class="row" style="margin-top:.8em"><input id="newBridgeName" placeholder="${t('bridgeAddPh')}" maxlength="40" style="width:16em"><button class="small primary" data-act="addBridge">＋ ${t('bridgeAdd')}</button>
      <button class="small" data-act="loadBridge">↻ ${t('refresh')}</button></div>
    <h3 style="margin:1.2em 0 .4em">💻 ${t('bhHosts')}</h3>
    ${hosts.length ? hosts.map(hostRow).join('') : `<p class="muted small">${t('bhNoHosts')}</p>`}
    <div class="bridgecard bhinstall"><b>⬇️ ${t('bhInstallT')}</b>
      <p class="muted small">${t('bhInstall')}</p>
      <ul class="small"><li>${esc(t('bhMac'))}</li><li>${esc(t('bhWin'))}</li><li><code>${esc(t('bhPi').replace('{u}', base))}</code></li></ul>
      <div><label>${t('bridgeAddr')}</label><div class="row" style="flex-wrap:nowrap;max-width:32em"><input readonly value="${esc(base)}" onclick="this.select()"><button class="small" data-act="copyText" data-v="${esc(base)}">${t('copy')}</button></div></div>
    </div>
  </details>`;
}

// ------------------------------------------------------------------ on/off switches for categories (guest orders, kitchen monitor)
const catSwitch = (c, f) => { const on = c[f] !== false; return `<button class="switch ${on ? 'on' : ''}" role="switch" aria-checked="${on}" data-act="catToggle" data-id="${c.id}" data-f="${f}" title="${f === 'guest' ? t('onGuest') : t('onKitchen')}"><i></i><span>${on ? t('swOn') : t('swOff')}</span></button>`; };
async function toggleCategory(id, f) {
  const c = S.categories.find((x) => x.id === id); if (!c) return;
  const next = { ...c, [f]: c[f] === false };
  // update only the switches on screen, so unsaved input elsewhere (e.g. in the settings form) stays
  const paint = () => document.querySelectorAll(`[data-act="catToggle"][data-id="${CSS.escape(id)}"][data-f="${f}"]`).forEach((b) => { b.outerHTML = catSwitch(c, f); });
  c[f] = next[f]; paint();
  try {
    await api('PUT', `categories/${encodeURIComponent(id)}`, next);
    toast(`${c.name}: ${f === 'guest' ? t('onGuest') : t('onKitchen')} – ${next[f] ? t('swOn') : t('swOff')}`);
  } catch (e) { c[f] = !next[f]; paint(); fail(e); }
}

// ------------------------------------------------------------------ service view (waiters deliver table orders and collect the money)
function svCard(g) {
  const now = Date.now(), locale = LANG === 'de' ? 'de-AT' : 'en-GB';
  const mins = Math.floor((now - g.ts) / 60000);
  return `<div class="svcard ${g.ready ? 'ready' : ''}">
    <div class="svtop"><div class="svtable"><small>${t('tableShort')}</small>${esc(g.table || '?')}</div>
      <div class="svmeta"><b>#${g.no}</b><br>${new Date(g.ts).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })} · ${mins} ${t('svMin')}</div></div>
    <div class="svstate">${g.ready ? `✅ ${t('svReady')}` : `👨‍🍳 ${t('svPrep')}`}</div>
    ${g.guestName ? `<div class="svname">👤 ${esc(g.guestName)}</div>` : ''}
    <div class="svitems">${g.items.map((i) => `<div><b>${i.qty}×</b> ${esc(i.name)}</div>`).join('')}</div>
    ${g.note ? `<div class="knote" style="margin:0">✎ ${esc(g.note)}</div>` : ''}
    <div class="svfoot"><div class="svamount">${money(g.total)}<small>${t('svToCollect')}</small></div>
      <button class="ok svpay" data-act="collectGuest" data-id="${g.id}">💶 ${t('collect')}</button></div>
    <div class="row" style="justify-content:flex-end"><button class="small" data-act="svReprint" data-id="${g.id}">🖨️ ${t('svSlip')}</button>
      ${S.me.role !== 'waiter' ? `<button class="small danger" data-act="void" data-id="${g.id}">${t('voidSale')}</button>` : ''}</div>
  </div>`;
}

function renderService() {
  if (S.settings.guestMode !== 'direct' && !S.guest.unpaid.length) return `<div class="page"><div class="card"><h2>🍽️ ${t('service')}</h2><p class="muted">${t('svOffHint')}</p></div></div>`;
  if (!S.guest.loaded) { setTimeout(() => loadGuests()); }
  const now = Date.now(), locale = LANG === 'de' ? 'de-AT' : 'en-GB';
  const f = S.svFilter || 'all';
  const all = [...S.guest.unpaid].sort((a, b) => (b.ready - a.ready) || a.ts - b.ts);
  const list = all.filter((g) => f === 'all' || (f === 'ready' ? g.ready : !g.ready));
  const sum = all.reduce((a, g) => a + g.total, 0);
  const chip = (k, l, n) => `<button class="${f === k ? 'active' : ''}" data-act="svFilter" data-v="${k}">${l} <b>${n}</b></button>`;
  return `<div class="page">
    <div class="svhead"><h2>🍽️ ${t('service')}</h2><div class="svsum">${t('svOpen')}: <b>${all.length}</b> · ${t('svToCollect')}: <b>${money(sum)}</b></div></div>
    <div class="tabs">${chip('all', t('svAll'), all.length)}${chip('ready', t('svReady'), all.filter((g) => g.ready).length)}${chip('prep', t('svPrep'), all.filter((g) => !g.ready).length)}</div>
    ${list.length ? `<div class="svgrid">${list.map(svCard).join('')}</div>` : `<div class="card" style="text-align:center"><div style="font-size:2.4em">🍽️</div><b>${t('svNone')}</b><p class="muted">${t('svNoneHint')}</p></div>`}
  </div>`;
}

// ------------------------------------------------------------------ guest QR cards (admin)
function qrSvg(text) {
  if (!window.qrcode) return '';
  const q = window.qrcode(0, 'M');
  q.addData(unescape(encodeURIComponent(text))); // UTF-8 bytes
  q.make();
  return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
}
const wifiEsc = (v) => String(v).replace(/([\\;,:"])/g, '\\$1');
async function loadServerInfo() {
  try { const d = await api('GET', 'server-info'); S.qr.urls = d.urls; if (!S.qr.url) S.qr.url = S.settings.publicUrl || d.urls[0] || location.origin; render(); } catch (e) { fail(e); }
}
function renderGuestQr() {
  const q = S.qr, s = S.settings;
  if (!q.urls.length && !q.loading) { q.loading = true; setTimeout(loadServerInfo); }
  const opts = [...new Set([s.publicUrl, ...q.urls, location.origin].filter(Boolean))];
  const base = (q.url || opts[0] || location.origin).replace(/\/+$/, '');
  const wifi = s.wifiSsid ? `WIFI:T:${s.wifiPassword ? 'WPA' : 'nopass'};S:${wifiEsc(s.wifiSsid)};${s.wifiPassword ? `P:${wifiEsc(s.wifiPassword)};` : ''};` : '';
  const wifiSvg = wifi ? qrSvg(wifi) : '';
  const tables = [];
  for (let i = Math.max(1, +q.from || 1); i <= Math.min(500, +q.to || 0); i++) tables.push(String(i));
  const cards = [...(q.general ? [''] : []), ...tables];
  const page = localStorage.getItem('qrLayout') === 'kiosk' ? '/order' : '/m';
  const card = (tbl) => {
    const url = `${base}${page}${tbl ? `?t=${encodeURIComponent(tbl)}` : ''}`;
    return `<div class="qrcard"><div class="qfest">${esc(s.festivalName)}</div>
      <div class="qtable">${tbl ? `${t('tableShort')} ${esc(tbl)}` : t('menuCard')}</div>
      <div class="qrow">${wifiSvg ? `<div class="qbox small"><div class="qstep">${t('step1Wifi')}</div>${wifiSvg}<div class="qsmall">${esc(s.wifiSsid)}${s.wifiPassword ? `<br>${t('password')}: ${esc(s.wifiPassword)}` : ''}</div></div>` : ''}
      <div class="qbox"><div class="qstep">${wifiSvg ? t('step2Order') : t('scanOrder')}</div>${qrSvg(url)}<div class="qsmall">${esc(url)}</div></div></div></div>`;
  };
  return `<div class="card noprint"><h2>${t('guestqr')}</h2>
    ${s.guestMode === 'off' ? `<div class="hint">${t('guestOffWarn')}</div>` : ''}
    <div class="hint">${t('qrHint')}</div>
    <div class="form">
      <div class="full"><label>${t('qrLayout')}</label><select data-bind="qrLayout"><option value="phone" ${page === '/m' ? 'selected' : ''}>📱 ${t('qrPhone')} (${esc(base)}/m)</option><option value="kiosk" ${page === '/order' ? 'selected' : ''}>🖥️ ${t('qrKiosk')} (${esc(base)}/order)</option></select><div class="muted small" style="margin-top:.3em">${t('qrLayoutHint')}</div></div>
      <div class="full"><label>${t('qrUrl')}</label><select data-bind="qrUrl">${opts.map((u) => `<option ${u === base ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select></div>
      <div><label>${t('tablesFrom')}</label><input data-bind="qrFrom" inputmode="numeric" value="${esc(q.from)}"></div>
      <div><label>${t('tablesTo')}</label><input data-bind="qrTo" inputmode="numeric" value="${esc(q.to)}"></div>
      <div class="full"><label><input type="checkbox" data-bind="qrGeneral" ${q.general ? 'checked' : ''}>${t('generalCard')}</label></div>
    </div>
    <div class="row end" style="margin-top:1em"><a href="${esc(base)}${page}" target="_blank"><button>${t('openGuestPage')} ↗</button></a><button class="primary" data-act="printPage">🖨️ ${t('printCards')} (${cards.length})</button></div></div>
    <div class="qrsheet">${cards.map(card).join('')}</div>`;
}

// ------------------------------------------------------------------ floor plan (editor in Verwaltung) + table monitor
const TP_COLORS = ['#fde68a', '#bfdbfe', '#bbf7d0', '#fecaca', '#e9d5ff', '#e7e5e4'];
const tpLayout = () => { const l = S.settings.tableLayout; return l && Array.isArray(l.items) ? l : { w: 1200, h: 800, items: [] }; };
const tpNorm = (v) => String(v ?? '').trim().toLowerCase().replace(/^0+(?=\d)/, '');
function tpState() {
  if (!S.tp || (!S.tp.dirty && S.tp.src !== S.settings.tableLayout)) S.tp = { lay: JSON.parse(JSON.stringify(tpLayout())), src: S.settings.tableLayout, sel: null, dirty: false, grid: S.tp ? S.tp.grid : true };
  return S.tp;
}
function tpNextNo(L) { let m = 0; for (const i of L.items) if (i.kind === 'table') { const n = parseInt(i.no, 10); if (n > m) m = n; } return String(m + 1); }
const tpId = () => Math.random().toString(36).slice(2, 10);
const tpPct = (L, it) => `left:${it.x / L.w * 100}%;top:${it.y / L.h * 100}%;width:${it.w / L.w * 100}%;height:${it.h / L.h * 100}%;--iw:${it.w};--ih:${it.h};`;
function tpItemHtml(L, it, extra = {}) {
  const cls = `tpitem k-${it.kind} ${it.kind === 'table' ? `shape-${it.shape}` : ''} ${extra.cls || ''}`;
  const bg = it.kind === 'area' ? `background:${it.color || TP_COLORS[0]};` : '';
  const inner = it.kind === 'table' ? `<span class="tno">${esc(it.no)}</span>${extra.inner || ''}` : `<span class="tlabel">${esc(it.label)}</span>`;
  return `<div class="${cls}" data-id="${it.id}" ${extra.attrs || ''} style="${tpPct(L, it)}${bg}">${inner}${extra.edit ? '<i class="tprs" aria-hidden="true"></i>' : ''}</div>`;
}
// keep text inside tables proportional: 1 plan unit = --u pixels
function tpScale() { for (const st of document.querySelectorAll('.tpstage')) { const w = Number(st.dataset.w) || 1200; st.style.setProperty('--u', st.clientWidth / w); } }

function renderTablePlan() {
  const tp = tpState(), L = tp.lay, sel = L.items.find((i) => i.id === tp.sel);
  const nos = L.items.filter((i) => i.kind === 'table').map((i) => tpNorm(i.no));
  const dup = new Set(nos.filter((n, i) => n && nos.indexOf(n) !== i));
  const n = Number(S.settings.guestTables) || 0;
  let panel = `<p class="muted small">${t('tpSelectHint')}</p>`;
  if (sel) {
    panel = `<div class="tpprops">
      ${sel.kind === 'table' ? `<label>${t('tpNo')}<input data-bind="tpProp" data-k="no" value="${esc(sel.no)}" maxlength="8" autofocus></label>
        <label>${t('tpShape')}<select data-bind="tpProp" data-k="shape"><option value="rect" ${sel.shape !== 'round' ? 'selected' : ''}>${t('tpRect')}</option><option value="round" ${sel.shape === 'round' ? 'selected' : ''}>${t('tpRound')}</option></select></label>`
      : `<label>${t('tpLabel')}<input data-bind="tpProp" data-k="label" value="${esc(sel.label)}" maxlength="40" autofocus></label>`}
      ${sel.kind === 'area' ? `<label>${t('tpColor')}<span class="tpcolors">${TP_COLORS.map((c) => `<button class="${(sel.color || TP_COLORS[0]) === c ? 'on' : ''}" data-act="tpColor" data-v="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}</span></label>` : ''}
      <label>${t('tpWidth')}<input data-bind="tpProp" data-k="w" inputmode="numeric" value="${sel.w}"></label>
      <label>${t('tpHeight')}<input data-bind="tpProp" data-k="h" inputmode="numeric" value="${sel.h}"></label>
      <div class="row"><button class="small" data-act="tpDup">${t('tpDup')}</button><button class="small danger" data-act="tpDel">${t('tpDel')}</button></div></div>`;
  }
  return `<div class="card"><h2>🗺️ ${t('tableplan')}</h2><p class="muted">${t('tpIntro')}</p>
    <div class="tptools">
      <button data-act="tpAdd" data-k="rect">${t('tpAddRect')}</button><button data-act="tpAdd" data-k="round">${t('tpAddRound')}</button>
      <button data-act="tpRowOpen">${t('tpAddRow')}</button><button data-act="tpAdd" data-k="area">${t('tpAddArea')}</button><button data-act="tpAdd" data-k="label">${t('tpAddLabel')}</button>
      <span class="grow"></span>
      <label class="check small"><input type="checkbox" data-bind="tpGrid" ${tp.grid ? 'checked' : ''}> ${t('tpGrid')}</label>
      ${tp.dirty ? `<span class="pill" style="background:#fff3c4">${t('tpUnsaved')}</span><button class="small" data-act="tpReset">${t('tpReset')}</button>` : ''}
      <button class="primary" data-act="tpSave" ${tp.dirty ? '' : 'disabled'}>${t('tpSave')}</button>
    </div>
    ${dup.size ? `<div class="hint" style="background:#fee2e2">⚠️ ${t('tpDupNo')}: ${[...dup].map(esc).join(', ')}</div>` : ''}
    <div class="tpedit">
      <div class="tpwrap">${L.items.length ? '' : `<div class="tpempty"><p>${t('tpEmpty')}</p>${n ? `<button class="primary" data-act="tpAuto">${t('tpAuto').replace('{n}', n)}</button>` : ''}</div>`}
        <div class="tpstage edit" id="tpStage" data-w="${L.w}" style="aspect-ratio:${L.w} / ${L.h}">
          ${L.items.map((it) => tpItemHtml(L, it, { edit: true, cls: `${it.id === tp.sel ? 'sel' : ''} ${it.kind === 'table' && dup.has(tpNorm(it.no)) ? 'dup' : ''}` })).join('')}
        </div></div>
      <div class="tpside">${panel}
        <hr><label class="small">${t('tpCanvas')}<span class="row"><input data-bind="tpCanvas" data-k="w" inputmode="numeric" value="${L.w}" style="width:6em"> × <input data-bind="tpCanvas" data-k="h" inputmode="numeric" value="${L.h}" style="width:6em"></span></label>
        <p class="muted small">💡 ${t('tpHint')}</p></div>
    </div></div>`;
}
function tpAddItem(kind, over = {}) {
  const tp = tpState(), L = tp.lay, k = L.items.length % 8;
  const base = kind === 'area' ? { kind: 'area', w: 300, h: 160, label: t('tpDefArea'), color: TP_COLORS[0] }
    : kind === 'label' ? { kind: 'label', w: 180, h: 50, label: t('tpDefLabel') }
    : { kind: 'table', shape: kind === 'round' ? 'round' : 'rect', w: 90, h: 90, no: tpNextNo(L) };
  const it = { id: tpId(), shape: 'rect', no: '', label: '', color: '', ...base, ...over };
  if (it.x === undefined) { it.x = Math.round((L.w - it.w) / 2 / 10) * 10 + k * 20; it.y = Math.round((L.h - it.h) / 2 / 10) * 10 + k * 20; }
  it.x = Math.max(0, Math.min(L.w - it.w, it.x)); it.y = Math.max(0, Math.min(L.h - it.h, it.y));
  L.items.push(it); tp.sel = it.id; tp.dirty = true;
  return it;
}
function tpCreateRow(count, start, dir, shape) {
  const tp = tpState(), L = tp.lay, size = 90, gap = 30;
  const bottom = L.items.reduce((m, i) => Math.max(m, i.y + i.h), 0);
  let x = 40, y = bottom ? bottom + 40 : 40;
  if (dir === 'v') { x = L.items.reduce((m, i) => Math.max(m, i.x + i.w), 0) + 40; y = 40; if (x + size > L.w) x = 40; }
  if (y + size > L.h) y = 40;
  let no = parseInt(start, 10); if (!Number.isFinite(no)) no = parseInt(tpNextNo(L), 10);
  for (let i = 0; i < count; i++) {
    const it = tpAddItem(shape, { x: dir === 'v' ? x : x + i * (size + gap), y: dir === 'v' ? y + i * (size + gap) : y, w: size, h: size, no: String(no + i) });
    if (it.x + it.w > L.w || it.y + it.h > L.h) { it.x = Math.min(it.x, L.w - it.w); it.y = Math.min(it.y, L.h - it.h); }
  }
  tp.sel = null;
}
function tpAuto(n) {
  const tp = tpState(), L = tp.lay, size = 90, gap = 40;
  const cols = Math.max(1, Math.floor((L.w - 80 + gap) / (size + gap)));
  for (let i = 0; i < n; i++) tpAddItem('rect', { x: 40 + (i % cols) * (size + gap), y: 40 + Math.floor(i / cols) * (size + gap), w: size, h: size, no: String(i + 1) });
  const rows = Math.ceil(n / cols), need = 80 + rows * (size + gap);
  if (need > L.h) L.h = Math.min(3000, need);
  tp.sel = null;
}
// dragging / resizing in the editor (pointer events: mouse, finger, pencil)
let TPD = null;
document.addEventListener('pointerdown', (e) => {
  const stage = e.target.closest && e.target.closest('#tpStage');
  if (!stage || S.view !== 'admin') return;
  const tp = tpState(), el = e.target.closest('.tpitem');
  if (!el) { if (tp.sel) { tp.sel = null; render(); } return; }
  const it = tp.lay.items.find((i) => i.id === el.dataset.id); if (!it) return;
  e.preventDefault();
  if (tp.sel !== it.id) { tp.sel = it.id; render(); }
  TPD = { it, resize: !!e.target.closest('.tprs'), sx: e.clientX, sy: e.clientY, ox: it.x, oy: it.y, ow: it.w, oh: it.h, u: tp.lay.w / stage.clientWidth, moved: false };
  try { stage.setPointerCapture(e.pointerId); } catch (x) {}
});
document.addEventListener('pointermove', (e) => {
  if (!TPD) return;
  const L = S.tp.lay, it = TPD.it, g = S.tp.grid ? 10 : 1;
  const dx = (e.clientX - TPD.sx) * TPD.u, dy = (e.clientY - TPD.sy) * TPD.u;
  if (!TPD.moved && Math.abs(dx) + Math.abs(dy) < 3) return;
  TPD.moved = true;
  const snap = (v) => Math.round(v / g) * g;
  if (TPD.resize) {
    it.w = Math.max(20, Math.min(L.w - it.x, snap(TPD.ow + dx)));
    it.h = Math.max(20, Math.min(L.h - it.y, snap(TPD.oh + dy)));
  } else {
    it.x = Math.max(0, Math.min(L.w - it.w, snap(TPD.ox + dx)));
    it.y = Math.max(0, Math.min(L.h - it.h, snap(TPD.oy + dy)));
  }
  const el = document.querySelector(`.tpitem[data-id="${it.id}"]`);
  if (el) el.style.cssText = tpPct(L, it) + (it.kind === 'area' ? `background:${it.color || TP_COLORS[0]};` : '');
});
document.addEventListener('pointerup', () => { if (!TPD) return; const moved = TPD.moved; TPD = null; if (moved) { S.tp.dirty = true; render(); } });
document.addEventListener('keydown', (e) => {
  if (S.view !== 'admin' || S.adminTab !== 'tableplan' || !S.tp || !S.tp.sel || S.modal) return;
  if (e.target.matches && e.target.matches('input, select, textarea')) return;
  const L = S.tp.lay, it = L.items.find((i) => i.id === S.tp.sel); if (!it) return;
  const step = e.shiftKey ? 50 : 10, mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
  if (mv) { e.preventDefault(); it.x = Math.max(0, Math.min(L.w - it.w, it.x + mv[0])); it.y = Math.max(0, Math.min(L.h - it.h, it.y + mv[1])); S.tp.dirty = true; render(); }
  else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); L.items = L.items.filter((i) => i !== it); S.tp.sel = null; S.tp.dirty = true; render(); }
});

// table monitor: the plan with the open table orders
function tableGroups() {
  const by = new Map();
  for (const g of S.guest.unpaid) { const k = tpNorm(g.table); if (!by.has(k)) by.set(k, []); by.get(k).push(g); }
  return by;
}
function renderTables() {
  if (S.settings.guestMode !== 'direct' && !S.guest.unpaid.length) return `<div class="page"><div class="card"><h2>🗺️ ${t('tables')}</h2><p class="muted">${t('tpOffHint')}</p></div></div>`;
  if (!S.guest.loaded) setTimeout(() => loadGuests());
  const L0 = tpLayout(), by = tableGroups(), now = Date.now();
  // zoom to the part of the plan that is used (empty space around it would only make the tables smaller)
  let L = L0;
  if (L0.items.length) {
    const pad = 30, x0 = Math.max(0, Math.min(...L0.items.map((i) => i.x)) - pad), y0 = Math.max(0, Math.min(...L0.items.map((i) => i.y)) - pad);
    const x1 = Math.min(L0.w, Math.max(...L0.items.map((i) => i.x + i.w)) + pad), y1 = Math.min(L0.h, Math.max(...L0.items.map((i) => i.y + i.h)) + pad);
    L = { w: Math.max(200, x1 - x0), h: Math.max(150, y1 - y0), items: L0.items.map((i) => ({ ...i, x: i.x - x0, y: i.y - y0 })) };
  }
  const onPlan = new Set(L.items.filter((i) => i.kind === 'table').map((i) => tpNorm(i.no)));
  const all = S.guest.unpaid, nReady = new Set(all.filter((g) => g.ready).map((g) => tpNorm(g.table))).size;
  const nPrep = [...by.entries()].filter(([, l]) => !l.some((g) => g.ready)).length;
  const tableInfo = (k) => {
    const l = by.get(k) || [];
    if (!l.length) return { cls: 'st-free', inner: '' };
    const ready = l.some((g) => g.ready), sum = l.reduce((a, g) => a + g.total, 0);
    const mins = Math.floor((now - Math.min(...l.map((g) => g.ts))) / 60000);
    return { cls: `${ready ? 'st-ready' : 'st-prep'} ${mins >= 20 ? 'st-long' : ''}`,
      inner: `<span class="tcnt">${l.length}</span><span class="tinfo">${money(sum)}</span><span class="twait">${mins} ${t('tpWait')}</span>` };
  };
  const ratio = L.w / L.h;
  const missing = [...by.keys()].filter((k) => !onPlan.has(k));
  return `<div class="page tpmonpage">
    <div class="svhead"><h2>🗺️ ${t('tables')}</h2>
      <div class="tplegend"><span class="lg st-ready">${t('tpReady')} <b>${nReady}</b></span><span class="lg st-prep">${t('tpPrep')} <b>${nPrep}</b></span><span class="lg st-free">${t('tpFree')}</span>
        <span class="svsum">${t('svToCollect')}: <b>${money(all.reduce((a, g) => a + g.total, 0))}</b></span>
        ${S.me.role === 'admin' ? `<button class="small" data-act="tpGoEdit">✏️ ${t('tpEditPlan')}</button>` : ''}</div></div>
    ${L.items.length ? `<div class="tpscroll"><div class="tpmon" style="width:min(100%, calc((100vh - 150px) * ${ratio.toFixed(4)})); width:min(100%, calc((100dvh - 150px) * ${ratio.toFixed(4)}))">
      <div class="tpstage" data-w="${L.w}" style="aspect-ratio:${L.w} / ${L.h}">
        ${L.items.map((it) => { if (it.kind !== 'table') return tpItemHtml(L, it); const i = tableInfo(tpNorm(it.no)); return tpItemHtml(L, it, { cls: i.cls, inner: i.inner, attrs: `data-act="tpOpen" data-no="${esc(it.no)}" role="button"` }); }).join('')}
      </div></div></div>` : `<div class="card"><p class="muted">${t('tpNoPlan')}</p></div>`}
    ${missing.length ? `<div class="card"><b>${t('tpNotOnPlan')}:</b> ${missing.map((k) => { const l = by.get(k); return `<button class="small ${l.some((g) => g.ready) ? 'ok' : ''}" data-act="tpOpen" data-no="${esc(l[0].table || '')}">${t('tpTable')} ${esc(l[0].table || '?')} (${l.length})</button>`; }).join(' ')}</div>` : ''}
  </div>`;
}

// ------------------------------------------------------------------ kitchen monitor
const kitchenCats = () => cats().filter((c) => c.kitchen !== false);
function kdsCats() { // categories selected on this device (default: all kitchen categories)
  let sel = null; try { sel = JSON.parse(localStorage.getItem('kdsCats')); } catch {}
  const valid = kitchenCats().map((c) => c.id);
  sel = Array.isArray(sel) ? sel.filter((id) => valid.includes(id)) : valid;
  return sel.length ? sel : valid;
}
async function loadKitchen() {
  try {
    const d = await api('GET', 'kitchen');
    const sel = kdsCats();
    const isOpen = (s) => s.items.some((i) => sel.includes(i.categoryId) && !s.done[i.categoryId]);
    const openIds = d.sales.filter(isOpen).map((s) => s.id);
    if (S.kds.seen && openIds.some((id) => !S.kds.seen.has(id)) && localStorage.getItem('kdsSound') === '1') beep();
    S.kds.seen = new Set([...(S.kds.seen || []), ...d.sales.map((s) => s.id)]);
    S.kds.sales = d.sales; S.kds.skew = d.now - Date.now();
    if (S.view === 'kitchen' && !S.modal) render();
  } catch (e) { fail(e); }
}
function renderKitchen() {
  const sel = kdsCats();
  const mine = (s) => s.items.filter((i) => sel.includes(i.categoryId));
  const list = S.kds.sales.filter((s) => mine(s).length);
  const isOpen = (s) => mine(s).some((i) => !s.done[i.categoryId]);
  const open = list.filter(isOpen).sort((a, b) => a.ts - b.ts);
  const done = list.filter((s) => !isOpen(s)).sort((a, b) => Math.max(...Object.values(b.done)) - Math.max(...Object.values(a.done))).slice(0, 30);
  const now = Date.now() + (S.kds.skew || 0);
  const locale = LANG === 'de' ? 'de-AT' : 'en-GB';
  const card = (s, isDone) => {
    const mins = Math.floor((now - s.ts) / 60000);
    const age = isDone ? 'done' : mins >= 10 ? 'late' : mins >= 5 ? 'warn' : '';
    const items = mine(s);
    const cmap = new Map(); // merge same product within the order
    for (const i of items) { const k = i.name; cmap.set(k, { ...i, qty: (cmap.get(k)?.qty || 0) + i.qty }); }
    return `<div class="kcard ${age}">
      <div class="khead"><span class="kno">#${s.no}</span><span class="ktime">${new Date(s.ts).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}<br><b>${mins} ${t('min')}</b></span></div>
      <div class="kitems">${[...cmap.values()].map((i) => `<div class="kitem"><span class="kq">${i.qty}×</span><span>${esc(i.name)}</span></div>`).join('')}</div>
      ${s.note ? `<div class="knote">✎ ${esc(s.note)}</div>` : ''}
      ${s.table || s.guestName ? `<div class="ktable">${s.table ? `${t('tableShort')} ${esc(s.table)}` : ''}${s.table && s.guestName ? ' · ' : ''}${esc(s.guestName || '')}</div>` : ''}
      <div class="kfoot muted">${s.unpaid ? `📱 ${t('guests')} · <b style="color:#b91c1c">${t('unpaidLbl')}</b>` : esc(s.userName)}</div>
      ${isDone ? `<button class="small" data-act="kdsUndo" data-id="${s.id}">↩ ${t('undoReady')}</button>` : `<button class="ok kready" data-act="kdsReady" data-id="${s.id}">${t('ready')}</button>`}
    </div>`;
  };
  const soundOn = localStorage.getItem('kdsSound') === '1';
  return `<div class="kds">
    <div class="kbar">
      <span class="muted">${t('kdsCats')}</span>
      ${kitchenCats().map((c) => `<button class="small kchip ${sel.includes(c.id) ? 'on' : ''}" style="--c:${esc(c.color)}" data-act="kdsCat" data-id="${c.id}">${esc(c.name)}</button>`).join('')}
      <span style="flex:1"></span>
      ${S.kds.online ? '' : `<span class="pill" style="background:#fde2e2;color:#b91c1c">${t('offline')}</span>`}
      <button class="small" data-act="kdsSound">${soundOn ? t('soundOn') : t('soundOff')}</button>
      <button class="small" data-act="kdsFull">⛶ ${t('fullscreen')}</button>
      <button class="small ${S.kds.showDone ? 'primary' : ''}" data-act="kdsToggleDone">${S.kds.showDone ? `${t('hideDone')} (${open.length})` : `${t('showDone')}`}</button>
    </div>
    ${S.kds.showDone
      ? `<div class="kgrid">${done.map((s) => card(s, true)).join('') || `<div class="kempty">–</div>`}</div>`
      : `<div class="kgrid">${open.map((s) => card(s, false)).join('') || `<div class="kempty">✓ ${t('noOrders')}</div>`}</div>`}
  </div>`;
}
async function markReady(id, undo) {
  const s = S.kds.sales.find((x) => x.id === id); if (!s) return;
  const cids = [...new Set(s.items.map((i) => i.categoryId).filter((c) => kdsCats().includes(c)))];
  for (const c of cids) { if (undo) delete s.done[c]; else s.done[c] = Date.now(); } // optimistic
  render();
  try { await api('POST', `sales/${id}/ready`, { categoryIds: cids, undo }); } catch (e) { fail(e); loadKitchen(); }
}
// live updates from the server
function connectLive() {
  if (S.es || !window.EventSource) return;
  const es = new EventSource('/api/events?token=' + encodeURIComponent(S.token));
  S.es = es;
  es.addEventListener('open', () => { if (!S.kds.online) { S.kds.online = true; if (S.view === 'kitchen') loadKitchen(); } });
  es.addEventListener('error', () => {
    if (S.kds.online) { S.kds.online = false; if (S.view === 'kitchen' && !S.modal) render(); }
    if (es.readyState === 2) { S.es = null; setTimeout(() => S.token && connectLive(), 3000); }
  });
  const onOrders = () => { if (S.view === 'kitchen') loadKitchen(); else if (S.view === 'service' || S.view === 'pos' || S.view === 'tables') loadGuests(true); };
  es.addEventListener('order', onOrders);
  es.addEventListener('change', onOrders);
  es.addEventListener('guest', () => loadGuests(true));
  es.addEventListener('card', (ev) => { let d = {}; try { d = JSON.parse(ev.data); } catch {} if (S.modal?.kind === 'card' && S.modal.id === d.id) { clearTimeout(cardTimer); cardPoll(); } });
  es.addEventListener('bridges', () => { if (S.view === 'admin' && S.adminTab === 'printers' && S.bridge) loadBridge(); });
  es.addEventListener('settings', async () => { try { const d = await api('GET', 'bootstrap'); S.sumup = d.sumup || S.sumup; if (S.modal?.kind === 'pay' || S.view === 'pos') render(); } catch (e) {} });
  es.addEventListener('stock', (ev) => {
    let d; try { d = JSON.parse(ev.data); } catch { return; }
    for (const c of d.changes) {
      const p = prodById(c.id); if (p) p.stock = c.stock;
      if (d.silent || !canView('pos') || c.stock === null) continue;
      if (c.stock <= 0) toast(`⛔ ${c.name} ${t('soldOutWarn')}`, true);
      else if (c.stock < (d.low ?? lowLimit())) toast(`⚠️ ${t('lowWarn')} ${c.stock} × ${c.name}`, true);
    }
    if (!S.modal && (S.view === 'pos' || (S.view === 'admin' && S.adminTab === 'products' && !document.activeElement?.dataset?.bind))) render();
  });
  es.addEventListener('printerror', (ev) => { if (canView('pos') || canView('service') || canView('tables')) { try { toast(`${t('printFailed')}: ${JSON.parse(ev.data).message}`, true); } catch {} } });
  es.addEventListener('config', async (ev) => {
    let info = {}; try { info = JSON.parse(ev.data || '{}'); } catch {}
    if (info.eventChanged) { // another event was activated: start fresh everywhere
      S.cart = []; S.guestOrder = null; S.modal = null; S.rep.eventId = ''; S.rep.data = null; S.fests = null; S.pm = null;
      await boot(); toast(`🎪 ${t('evSwitched')}: ${S.settings.festivalName}`);
      if (S.view === 'kitchen') loadKitchen();
      return;
    }
    const before = (S.me?.views || []).join();
    let fresh = null; try { fresh = await api('GET', 'bootstrap'); } catch {}
    if (fresh && fresh.me && fresh.me.views.join() !== before) { // an admin changed my menu items
      Object.assign(S, { me: fresh.me, settings: fresh.settings, users: fresh.users, events: fresh.events });
      if (!canView(S.view)) { S.modal = null; S.view = firstView(); if (S.view === 'kitchen') { loadKitchen(); return; } }
      if (canView('pos') || canView('service') || canView('tables')) loadGuests();
      if (!S.modal) render();
      return;
    }
    if (S.view === 'admin' && S.adminTab === 'access' && fresh) { S.users = fresh.users; if (!S.modal) render(); }
    if (S.view === 'kitchen' || S.view === 'pos') {
      const d = fresh; if (d) Object.assign(S, { settings: d.settings, currencies: d.currencies, categories: d.categories, products: d.products, printers: d.printers, users: d.users });
      if (S.view === 'kitchen') loadKitchen(); else { loadGuests(); if (!S.modal) render(); }
    }
  });
}
// refresh the "minutes waiting" display and poll as a safety net
setInterval(() => { if (S.view === 'kitchen' && S.me) loadKitchen(); else if ((S.view === 'pos' || S.view === 'service' || S.view === 'tables') && S.me) loadGuests(true); }, 20000);
// sound (iPad needs one tap before audio may play)
let audioCtx = null;
function unlockAudio() { try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.state === 'suspended') audioCtx.resume(); } catch {} }
function beep() {
  if (!audioCtx) return;
  const t0 = audioCtx.currentTime;
  [0, 0.18].forEach((dt, i) => {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.frequency.value = i ? 1175 : 880; o.connect(g); g.connect(audioCtx.destination);
    g.gain.setValueAtTime(0.0001, t0 + dt); g.gain.exponentialRampToValueAtTime(0.4, t0 + dt + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.16);
    o.start(t0 + dt); o.stop(t0 + dt + 0.17);
  });
}
// keep the iPad screen on while the monitor is open
let wakeLock = null;
async function keepAwake() { try { if ('wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); } } catch {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.view === 'kitchen') { keepAwake(); loadKitchen(); } });
document.addEventListener('pointerdown', () => { if (S.me) unlockAudio(); if (S.view === 'kitchen' || S.view === 'service' || S.view === 'tables') keepAwake(); }, { passive: true });

// ------------------------------------------------------------------ events
const ACT = {
  lang: () => { LANG = LANG === 'de' ? 'en' : 'de'; localStorage.setItem('lang', LANG); render(); },
  pickUser: (d) => { S.login.sel = d.id; S.login.pin = ''; render(); },
  pin: (d) => {
    const L = S.login;
    if (d.k === 'C') L.pin = L.pin.slice(0, -1);
    else if (d.k === 'OK') return doLogin();
    else if (L.pin.length < 8) L.pin += d.k;
    render();
  },
  nav: (d) => { S.view = d.v; if (d.v === 'reports') S.rep.data = null; if (d.v === 'kitchen') { keepAwake(); loadKitchen(); } else render(); },
  logout: async () => { try { await api('POST', 'logout'); } catch {} if (S.es) { S.es.close(); S.es = null; } S.token = ''; S.me = null; S.cart = []; localStorage.removeItem('token'); showLogin(); },
  cat: (d) => { // tap = add/remove a category, "Alle" = show everything
    if (!d.id) S.cats = [];
    else S.cats = S.cats.includes(d.id) ? S.cats.filter((x) => x !== d.id) : [...S.cats, d.id];
    if (S.cats.length && S.cats.length >= cats().filter((c) => S.products.some((p) => p.active && p.categoryId === c.id)).length) S.cats = []; // all picked = Alle
    localStorage.setItem('posCats', JSON.stringify(S.cats)); render();
  },
  addProd: (d) => addToCart(d.id, 1),
  qty: (d) => addToCart(d.id, Number(d.d)),
  clearCart: () => { S.cart = []; S.guestOrder = null; S.cartOpen = false; render(); },
  openPay,
  payCur: (d) => { Object.assign(S.modal, { currency: d.code, given: '', hist: [], counts: {}, cashMode: false }); render(); },
  given: (d) => { const c = curBy(S.modal.currency) || baseCur(); S.modal.given = Number(d.v).toFixed(c.decimals ?? 2).replace('.', decSep()); S.modal.fresh = true; S.modal.cashMode = false; render(); },
  cash: (d) => addCash(Number(d.v)),
  cashUndo: () => undoCash(),
  cashClear: () => { const m = S.modal; m.given = ''; m.hist = []; m.counts = {}; m.cashMode = false; render(); },
  padToggle: () => { localStorage.setItem('payPad', padOpen() ? '0' : '1'); render(); },
  padKey: (d) => padKey(d.k),
  completeSale: (d) => completeSale(d.print === '1'),
  closeModal: () => { S.modal = null; render(); },
  bgClose: (d, el, e) => { if (e.target === el && S.modal?.kind !== 'pay') { S.modal = null; render(); } },
  station: () => { S.modal = { kind: 'station' }; render(); },
  saveStation: () => { localStorage.setItem('stationPrinter', document.getElementById('stationSel').value); S.modal = null; render(); },
  reprint: async (d) => {
    try { const r = await api('POST', `sales/${d.id}/reprint`, { printerId: stationPrinter() || undefined, what: 'auto' }); handlePrint(r.print); if (!r.print.errors.length) toast(t('reprint') + ' ✓'); } catch (e) { fail(e); }
  },
  void: async (d) => {
    const s = S.lastSale?.id === d.id ? S.lastSale : S.rep.sales.find((x) => x.id === d.id);
    const isCard = s && s.method === 'card';
    if (s && !s.voided && !confirm(isCard ? t('cardVoidRefund').replace('{n}', money(s.total)) : t('confirmVoid'))) return;
    try {
      let r;
      try { r = await api('POST', `sales/${d.id}/void`); }
      catch (e) { // refund refused: offer to void without refund (e.g. guest got cash back)
        if (!(e.data && e.data.refund && e.data.canSkipRefund) || !confirm(`${e.message}\n\n${t('cardVoidNoRefund')}`)) throw e;
        r = await api('POST', `sales/${d.id}/void`, { noRefund: true });
      }
      if (isCard && r.sale.voided && r.sale.card && r.sale.card.refund && r.sale.card.refund.status === 'done') toast(`↩ ${t('cardRefunded')} ${money(r.sale.total)}`);
      if (S.lastSale?.id === d.id) S.lastSale = r.sale;
      if (S.view === 'reports') await loadReport(); else { await loadGuests(); if (S.modal?.kind !== 'guests') render(); }
    } catch (e) { fail(e); }
  },
  loadReport,
  csv: downloadCsv,
  pdf: downloadPdf,
  printPage: () => window.print(),
  printReport: () => { if (!S.printers.length) return toast(t('noPrinter'), true); S.modal = { kind: 'pickPrinter' }; render(); },
  doPrintReport: async () => {
    const { from, to } = rangeTimes();
    try { const r = await api('POST', 'report/print', { from, to, userId: S.rep.userId, event: S.rep.eventId || undefined, printerId: document.getElementById('pickPrinterSel').value }); S.modal = null; render(); handlePrint(r.print); } catch (e) { fail(e); }
  },
  adminTab: (d, el, e) => { if (e) e.preventDefault(); if (S.pm?.dirty && S.adminTab === 'printmatrix' && d.v !== 'printmatrix' && !confirm(t('pmUnsaved') + ' – OK?')) return; S.adminTab = d.v; S.pm = null; if (d.v === 'printers') S.bridge = null; if (d.v === 'events') S.fests = null; render(); },
  prodExport: async (d) => {
    try {
      const blob = await api('GET', `products-export?format=${d.f}`);
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob instanceof Blob ? blob : new Blob([JSON.stringify(blob, null, 2)], { type: 'application/json' }));
      a.download = `produkte-${new Date().toISOString().slice(0, 10)}.${d.f}`; document.body.appendChild(a); a.click(); a.remove();
    } catch (e) { fail(e); }
  },
  evNew: () => { const y = new Date().getFullYear(); const base = (S.settings.festivalName || 'Fest').replace(/\s*\d{4}\s*$/, ''); S.modal = { kind: 'evNew', name: `${base} ${S.fests?.some((e) => e.name.includes(String(y))) ? y + 1 : y}` }; render(); },
  evCreate: async () => {
    const v = (id) => document.getElementById(id);
    try {
      await api('POST', 'fests', { name: v('evName').value, copyFrom: v('evCopy').value, keepStock: v('evKeepStock').checked, activate: v('evActivateNow').checked });
      S.modal = null; S.fests = null; toast(`🎪 ${t('evCreated')}`); await boot();
    } catch (e) { fail(e); }
  },
  evActivate: async (d) => {
    const e = S.fests.find((x) => x.id === d.id);
    if (!confirm(t('evConfirmActivate').replace('{n}', e.name))) return;
    try { await api('POST', `fests/${d.id}/activate`); }
    catch (err) {
      if (/Gastbestellungen|guest orders/.test(err.message) && confirm(t('evOpenGuests'))) { try { await api('POST', `fests/${d.id}/activate`, { force: true }); } catch (e2) { return fail(e2); } }
      else return fail(err);
    }
    S.fests = null; S.cart = []; S.guestOrder = null; S.rep.eventId = ''; await boot();
  },
  evReport: (d) => { S.rep.eventId = d.id === S.event?.id ? '' : d.id; S.rep.range = pastEvent() ? 'allTime' : 'today'; S.rep.data = null; S.view = 'reports'; render(); },
  evRename: async (d) => {
    const e = S.fests.find((x) => x.id === d.id);
    const name = prompt(t('evName'), e.name); if (!name || name.trim() === e.name) return;
    try { await api('PUT', `fests/${d.id}`, { name: name.trim() }); S.fests = null; await boot(); } catch (err) { fail(err); }
  },
  evDelete: async (d) => {
    const e = S.fests.find((x) => x.id === d.id);
    const c = prompt(t('evConfirmDelete').replace('{n}', e.name)); if (!c) return;
    try { await api('DELETE', `fests/${d.id}`, { confirm: c }); S.fests = null; toast(t('saved')); await boot(); } catch (err) { fail(err); }
  },
  imgRemove: () => { readEditForm(); S.modal.item.image = ''; render(); },
  prodImport: () => { S.modal = { kind: 'import', mode: 'merge' }; render(); },
  importRun: async () => {
    const m = S.modal; if (!m?.content) return;
    if (m.mode === 'replace' && m.preview?.counts.removed && !confirm(`${m.preview.counts.removed} ${t('impDel')}?`)) return;
    try {
      const r = await api('POST', 'products-import', { content: m.content, filename: m.filename, mode: m.mode });
      S.modal = null; toast(`${t('imported')}: ${r.counts.new} ${t('impNew')}, ${r.counts.updated} ${t('impUpd')}${r.counts.removed ? `, ${r.counts.removed} ${t('impDel')}` : ''}`); await boot();
    } catch (e) { fail(e); }
  },
  payCard,
  cardCancel: async () => { const m = S.modal; if (!m || !m.id) return; m.cancelRequested = true; render(); try { const d = await api('POST', `sumup/pay/${m.id}/cancel`); cardUpdate(d.attempt); } catch (e) { fail(e); } },
  cardBack: () => { const m = S.modal; clearTimeout(cardTimer); S.modal = m && m.back ? m.back : null; render(); },
  cardRetry: () => { const m = S.modal; clearTimeout(cardTimer); S.modal = m && m.back ? m.back : null; render(); payCard(); },
  cardNotPaid: async () => { const m = S.modal; if (!m) return; try { if (m.id) await api('POST', `sumup/pay/${m.id}/cancel`); } catch (e) {} clearTimeout(cardTimer); S.modal = m.back || null; render(); },
  cardIsPaid: async () => { const m = S.modal; if (!m || !m.id || !confirm(t('cardConfirmManual'))) return; try { const d = await api('POST', `sumup/pay/${m.id}/confirm`); cardUpdate(d.attempt); } catch (e) { fail(e); } },
  suSave: async () => {
    const key = document.getElementById('suKey')?.value.trim(), mc = document.getElementById('suMc')?.value.trim();
    try { await api('PUT', 'sumup/config', { ...(key ? { apiKey: key } : {}), merchantCode: mc ?? undefined }); S.su = null; toast(t('saved')); await boot(); suLoad(true); } catch (e) { fail(e); }
  },
  suRemoveKey: async () => { if (!confirm(t('suRemoveKey') + '?')) return; try { await api('PUT', 'sumup/config', { apiKey: '' }); S.su = null; await boot(); } catch (e) { fail(e); } },
  suTest: () => suLoad(true),
  suPair: async () => {
    const code = document.getElementById('suCode')?.value.trim(), name = document.getElementById('suName')?.value.trim();
    try { await api('POST', 'sumup/readers', { pairingCode: code, name }); toast('✓'); await boot(); suLoad(true); } catch (e) { fail(e); }
  },
  suRemove: async (x) => { if (!confirm(t('suRemoveConfirm').replace('{n}', x.name || ''))) return; try { await api('DELETE', `sumup/readers/${x.id}`); await boot(); suLoad(true); } catch (e) { fail(e); } },
  repTab: (x) => { S.repTab = x.v; try { localStorage.setItem('repTab', x.v); } catch (e) {} render(); },
  dashEv: (x) => {
    const d = S.dash; const i = d.events.indexOf(x.id);
    if (i >= 0) { if (d.events.length > 1) d.events.splice(i, 1); } else if (d.events.length < 4) d.events.push(x.id); else { toast(t('dashCompareHint')); return; }
    render();
  },
  dashDrill: (x) => {
    const d = S.dash; if (!x.kind) return;
    const title = `${x.kind === 'category' ? t('dashCat') : x.kind === 'product' ? t('dashProd') : t('dashUser')}: ${x.label}`;
    d.path = d.path.filter((p) => p.kind !== x.kind).concat([{ kind: x.kind, key: x.key, title }]);
    d.more = {}; hideTip(); render(); document.querySelector('.main')?.scrollTo({ top: 0, behavior: 'smooth' });
  },
  dashUp: (x) => { S.dash.path = S.dash.path.slice(0, Number(x.n) || 0); S.dash.more = {}; render(); },
  dashMore: (x) => { S.dash.more[x.kind] = !S.dash.more[x.kind]; render(); },
  pmSave: async () => {
    const d = kdDraft();
    try { await api('PUT', 'settings', { desks: d.desks, openDrawer: d.drawer }); S.pmSel = d.sel; S.pm = null; toast(t('saved')); await boot(); } catch (e) { fail(e); }
  },
  kdSel: (x, el, e) => { if (e) e.preventDefault(); const d = kdDraft(); d.sel = x.k; S.pmSel = x.k; render(); },
  kdSellAll: (x) => { const d = kdDraft(); const dk = kdOwn(d, x.k); dk.cats = Array.isArray(dk.cats) ? null : []; render(); },
  kdSell: (x) => {
    const d = kdDraft(); const dk = kdOwn(d, x.k);
    const all = cats().map((c) => c.id);
    let list = Array.isArray(dk.cats) ? [...dk.cats] : [...all];
    list = list.includes(x.c) ? list.filter((c) => c !== x.c) : [...list, x.c];
    dk.cats = all.every((c) => list.includes(c)) ? null : list;
    render();
  },
  kdReceipt: (x) => { const d = kdDraft(); const dk = kdOwn(d, d.sel); const r = new Set(dk.receipt || []); r.has(x.col) ? r.delete(x.col) : r.add(x.col); dk.receipt = [...r]; render(); },
  kdQuick: () => {
    const d = kdDraft(); const dk = kdOwn(d, d.sel);
    const pid = document.getElementById('kdQP').value, mode = document.getElementById('kdQM').value;
    if (d.sel !== 'guest') dk.receipt = [pid];
    dk.matrix = {};
    for (const c of cats()) if (d.sel === 'guest' ? c.guest !== false : kdSellsCat(dk, c.id)) dk.matrix[c.id] = { [pid]: mode };
    render();
  },
  kdCopy: (x) => {
    const d = kdDraft(); const { desks, waiters } = kdUsers();
    const targets = (x.to === 'waiters' ? waiters : desks).filter((u) => u.id !== d.sel);
    if (!targets.length || !confirm(t('kdCopyConfirm').replace('{n}', kdName(d.sel)).replace('{k}', targets.map((u) => u.name).join(', ')))) return;
    const src = kdGet(d, d.sel);
    for (const u of targets) d.desks[u.id] = clone(src);
    d.dirty = true; toast(t('kdCopied')); render();
  },
  kdsCat: (d) => { const sel = new Set(kdsCats()); sel.has(d.id) ? sel.delete(d.id) : sel.add(d.id); localStorage.setItem('kdsCats', JSON.stringify([...sel])); unlockAudio(); render(); },
  kdsReady: (d) => markReady(d.id, false),
  svFilter: (d) => { S.svFilter = d.v; render(); },
  catToggle: (d) => toggleCategory(d.id, d.f),
  viewToggle: (d) => { const u = S.users.find((x) => x.id === d.id); if (!u) return; saveViews(u.id, u.views.includes(d.v) ? u.views.filter((v) => v !== d.v) : [...u.views, d.v]); },
  viewReset: (d) => saveViews(d.id, null),
  cartToggle: () => { S.cartOpen = !S.cartOpen; render(); },
  appSetup: () => { if (APP && APP.setup) APP.setup(); },
  installApp: async () => { if (!installPrompt) return; const p = installPrompt; installPrompt = null; try { await p.prompt(); await p.userChoice; } catch (e) {} render(); },
  fullscreen: () => {
    if (document.fullscreenElement) { localStorage.setItem('fullscreen', '0'); document.exitFullscreen().catch(() => {}); }
    else { localStorage.setItem('fullscreen', '1'); enterFs(); }
  },
  tpAdd: (d) => { tpAddItem(d.k); render(); },
  tpRowOpen: () => { S.modal = { kind: 'tpRow' }; render(); },
  tpRowCreate: () => {
    const n = Math.max(1, Math.min(60, parseInt(document.getElementById('tpRowN').value, 10) || 1));
    tpCreateRow(n, document.getElementById('tpRowS').value, document.getElementById('tpRowD').value, document.getElementById('tpRowF').value);
    S.modal = null; render();
  },
  tpAuto: () => { tpAuto(Number(S.settings.guestTables) || 0); render(); },
  tpDup: () => { const tp = tpState(), it = tp.lay.items.find((i) => i.id === tp.sel); if (!it) return; tpAddItem(it.kind === 'table' ? it.shape : it.kind, { ...it, id: undefined, x: it.x + 20, y: it.y + 20, no: it.kind === 'table' ? tpNextNo(tp.lay) : '' }); render(); },
  tpDel: () => { const tp = tpState(); tp.lay.items = tp.lay.items.filter((i) => i.id !== tp.sel); tp.sel = null; tp.dirty = true; render(); },
  tpColor: (d) => { const tp = tpState(), it = tp.lay.items.find((i) => i.id === tp.sel); if (it) { it.color = d.v; tp.dirty = true; render(); } },
  tpReset: () => { S.tp = null; tpState(); render(); },
  tpSave: async () => {
    try { const r = await api('PUT', 'table-layout', S.tp.lay); S.settings.tableLayout = r.tableLayout; S.tp = null; tpState(); toast(t('tpSaved')); render(); } catch (e) { fail(e); }
  },
  tpOpen: (d) => { S.modal = { kind: 'tableOrders', no: d.no }; render(); },
  tpGoEdit: () => { S.view = 'admin'; S.adminTab = 'tableplan'; render(); },
  custDisplay: () => { S.modal = { kind: 'cdisplay' }; render(); if (cdOn()) syncDisplay(true); },
  cdToggle: () => {
    const on = !cdOn(); localStorage.setItem('regDisplayOn', on ? '1' : '0');
    if (!on) { api('PUT', `display/${cdCode()}`, { mode: 'idle', lang: LANG }).catch(() => {}); cdLast = ''; } else syncDisplay(true);
    render();
  },
  cdNew: () => {
    if (!confirm(t('cdNewConfirm'))) return;
    if (cdOn()) api('PUT', `display/${cdCode()}`, { mode: 'idle', lang: LANG }).catch(() => {});
    localStorage.removeItem('regDisplayCode'); cdLast = ''; S.cdLinked = 0; cdCode(); syncDisplay(true); render();
  },
  noteOpen: () => { if (S.modal) { S.modal.noteOpen = true; render(); } },
  devCreatePrinter: async () => {
    try { await api('POST', 'printers', { name: 'Handgerät', type: 'handheld', width: 32, codepage: 'cp858', cut: false }); await boot(); toast('✓'); } catch (e) { fail(e); }
  },
  svReprint: async (d) => { try { const r = await api('POST', `sales/${d.id}/reprint`, { what: 'service' }); if (!r.print.errors.length) toast(`🖨️ ${t('reprint')} ✓`); } catch (e) { fail(e); } },
  loadBridge,
  bridgeConnect: async (x) => {
    const hostId = document.getElementById(`bhost-${x.id}`)?.value; if (!hostId) return;
    try { await api('POST', `bridges/${x.id}/connect`, { hostId }); await loadBridge(); toast('✓'); } catch (e) { fail(e); }
  },
  bridgeDisconnect: async (x) => { try { await api('POST', `bridges/${x.id}/disconnect`); await loadBridge(); } catch (e) { fail(e); } },
  bridgeForgetHost: async (x) => { if (!confirm(t('bhForgetConfirm').replace('{n}', x.name || ''))) return; try { await api('DELETE', `bridge-hosts/${x.id}`); await loadBridge(); } catch (e) { fail(e); } },
  newBridgeKey: async (x) => { if (!confirm(t('confirmNewKey'))) return; try { await api('POST', 'bridge-key', { id: x.id || 'default' }); await loadBridge(); } catch (e) { fail(e); } },
  addBridge: async () => { const name = document.getElementById('newBridgeName')?.value.trim(); if (!name) return; try { await api('POST', 'bridges', { name }); await loadBridge(); toast('✓'); } catch (e) { fail(e); } },
  renameBridge: async (x) => { const name = prompt(t('bridgeRename'), x.name || ''); if (!name || name === x.name) return; try { await api('PUT', `bridges/${x.id}`, { name }); await loadBridge(); } catch (e) { fail(e); } },
  deleteBridge: async (x) => { if (!confirm(t('bridgeDelConfirm').replace('{n}', x.name || ''))) return; try { const r = await api('DELETE', `bridges/${x.id}`); await boot(); await loadBridge(); if (r.moved && r.moved.length) toast(`→ Standard: ${r.moved.join(', ')}`); } catch (e) { fail(e); } },
  copyText: async (d) => { try { await navigator.clipboard.writeText(d.v); toast(t('copied')); } catch { prompt('', d.v); } },
  guestInbox: () => { S.modal = { kind: 'guests' }; render(); loadGuests(); },
  takeGuest: (d) => {
    const g = S.guest.pending.find((x) => x.id === d.id); if (!g) return;
    S.cart = g.lines.filter((l) => prodById(l.productId)).map((l) => ({ ...l }));
    S.guestOrder = { id: g.id, code: g.code, table: g.table, name: g.name, note: g.note };
    S.modal = null; S.view = 'pos'; render();
  },
  dropGuest: () => { S.guestOrder = null; S.cart = []; render(); },
  rejectGuest: async (d) => { if (!confirm(t('confirmReject'))) return; try { await api('POST', `guest-orders/${d.id}/reject`); if (S.guestOrder?.id === d.id) { S.guestOrder = null; S.cart = []; } await loadGuests(); } catch (e) { fail(e); } },
  collectGuest: (d) => {
    const g = S.guest.unpaid.find((x) => x.id === d.id); if (!g) return;
    S.modal = { kind: 'pay', currency: baseCur().code, given: '', saleId: g.id, fixedTotal: g.total, no: g.no, table: g.table }; render();
  },
  kdsUndo: (d) => markReady(d.id, true),
  kdsToggleDone: () => { S.kds.showDone = !S.kds.showDone; render(); },
  kdsSound: () => { const on = localStorage.getItem('kdsSound') !== '1'; localStorage.setItem('kdsSound', on ? '1' : '0'); if (on) { unlockAudio(); beep(); } render(); },
  kdsFull: () => { const el = document.documentElement; (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el); keepAwake(); },
  editNew: () => openEdit(),
  edit: (d) => openEdit(d.id),
  saveEdit,
  del: async (d) => {
    if (!confirm(t('confirmDelete'))) return;
    try { await api('DELETE', `${S.adminTab}/${encodeURIComponent(d.id)}`); await boot(); } catch (e) { fail(e); }
  },
  testPrinter: async (d) => { try { const r = await api('POST', `printers/${d.id}/test`); handlePrint(r.print); if (!r.print.errors.length) toast(t('testSent')); } catch (e) { fail(e); } },
  saveSettings: async () => {
    const v = (k) => document.getElementById('set_' + k);
    const body = { festivalName: v('festivalName').value, language: v('language').value, baseCurrency: v('baseCurrency').value, defaultPrinterId: v('defaultPrinterId').value,
      timeZone: v('timeZone').value.trim() || 'Europe/Vienna', lowStock: Number(v('lowStock').value) || 0,
      guestMode: v('guestMode').value, guestServe: v('guestServe').value, guestPrinterId: v('guestPrinterId').value, guestTables: Number(v('guestTables').value) || 0, guestWelcome: v('guestWelcome').value, wifiSsid: v('wifiSsid').value, wifiPassword: v('wifiPassword').value, publicUrl: v('publicUrl').value.trim(), receiptHeader: v('receiptHeader').value, receiptFooter: v('receiptFooter').value };
    try { await api('PUT', 'settings', body); LANG = body.language; localStorage.setItem('lang', LANG); toast(t('saved')); await boot(); } catch (e) { fail(e); }
  },
  backup: async () => {
    try { await apiDownload('backup', `festkassa-backup-${new Date().toISOString().slice(0, 10)}.json`); } catch (e) { fail(e); }
  },
  clearSales: async () => {
    const c = prompt(t('clearConfirm')); if (!c) return;
    try { await api('POST', 'clear-sales', { confirm: c.trim().toUpperCase() === 'LÖSCHEN' ? 'DELETE' : c.trim().toUpperCase() }); S.lastSale = null; toast(t('saved')); await boot(); } catch (e) { fail(e); }
  },
  myPin: () => { S.modal = { kind: 'myPin' }; render(); },
  saveMyPin: async () => {
    try { await api('POST', 'me/pin', { oldPin: document.getElementById('oldPin').value, newPin: document.getElementById('newPin').value }); S.modal = null; S.me.defaultPin = false; toast(t('saved')); render(); } catch (e) { fail(e); }
  },
};
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = ACT[el.dataset.act]; if (fn) fn(el.dataset, el, e);
});
document.addEventListener('input', (e) => {
  if (e.target.dataset && e.target.dataset.bind === 'tpProp' && (e.target.dataset.k === 'no' || e.target.dataset.k === 'label')) {
    const tp = tpState(), it = tp.lay.items.find((i) => i.id === tp.sel);
    if (it) { it[e.target.dataset.k] = e.target.value; tp.dirty = true; const n = document.querySelector(`.tpitem[data-id="${it.id}"] .tno, .tpitem[data-id="${it.id}"] .tlabel`); if (n) n.textContent = e.target.value; }
    return;
  }
  const b = e.target.dataset.bind;
  if (b === 'note' && S.modal) { S.modal.note = e.target.value; return; }
  if (b === 'given' && S.modal) {
    S.modal.given = e.target.value;
    const c = curBy(S.modal.currency) || baseCur(); const g = parseMoney(e.target.value);
    setTimeout(syncDisplay, 0);
    document.getElementById('changeBox').innerHTML = changeHtml(Number.isFinite(g) ? Math.round(g / c.rate * 10 ** baseDec()) - payTotal(S.modal) : null);
  }
});
document.addEventListener('change', async (e) => {
  const el = e.target; const b = el.dataset.bind;
  if (b === 'repEvent') { S.rep.eventId = el.value === S.event?.id ? '' : el.value; S.rep.range = pastEvent() ? 'allTime' : 'today'; S.rep.data = null; render(); }
  else if (b === 'repRange') { S.rep.range = el.value; S.rep.data = null; render(); }
  else if (b === 'repFrom') { S.rep.from = el.value; loadReport(); }
  else if (b === 'repTo') { S.rep.to = el.value; loadReport(); }
  else if (b === 'repUser') { S.rep.userId = el.value; loadReport(); }
  else if (b === 'qrUrl') { S.qr.url = el.value; render(); }
  else if (b === 'qrLayout') { localStorage.setItem('qrLayout', el.value); render(); }
  else if (b === 'tpProp') {
    const tp = tpState(), it = tp.lay.items.find((i) => i.id === tp.sel); if (!it) return;
    const k = el.dataset.k;
    if (k === 'w' || k === 'h') { const v = Math.max(20, Math.round(Number(el.value) || 0)); it[k] = Math.min(v, k === 'w' ? tp.lay.w - it.x : tp.lay.h - it.y); }
    else it[k] = el.value.trim();
    tp.dirty = true; render();
  }
  else if (b === 'tpGrid') { tpState().grid = el.checked; render(); }
  else if (b === 'tpCanvas') {
    const tp = tpState(), k = el.dataset.k;
    tp.lay[k] = Math.max(k === 'w' ? 400 : 300, Math.min(k === 'w' ? 4000 : 3000, Math.round(Number(el.value) || 0)));
    for (const it of tp.lay.items) { it.w = Math.min(it.w, tp.lay.w); it.h = Math.min(it.h, tp.lay.h); it.x = Math.max(0, Math.min(it.x, tp.lay.w - it.w)); it.y = Math.max(0, Math.min(it.y, tp.lay.h - it.h)); }
    tp.dirty = true; render();
  }
  else if (b === 'stockInline') {
    const v = el.value.trim();
    try { const r = await api('POST', `products/${el.dataset.id}/stock`, { stock: v === '' ? null : Math.max(0, Math.round(Number(v.replace(',', '.'))) || 0) }); const p = prodById(el.dataset.id); if (p) p.stock = r.product.stock; toast(t('saved')); render(); } catch (e) { fail(e); }
  }
  else if (b === 'impMode') { S.modal.mode = el.value; importPreview(); }
  else if (el.matches('[data-imgpick]') && el.files[0]) { uploadPicture(el.files[0]); }
  else if (el.id === 'importFile' && el.files[0]) {
    const f = el.files[0];
    S.modal.filename = f.name;
    const buf = await f.arrayBuffer();
    let text = new TextDecoder('utf-8').decode(buf);
    if (text.includes('\ufffd')) text = new TextDecoder('windows-1252').decode(buf); // Excel on Windows saves CSV as ANSI
    S.modal.content = text; importPreview();
  }
  else if (b === 'cardReader' || b === 'suDevice') { try { localStorage.setItem('sumupReader', el.value); } catch (e) {} render(); }
  else if (b === 'kdCell') { const d = kdDraft(); const dk = kdOwn(d, d.sel); dk.matrix = dk.matrix || {}; const row = (dk.matrix[el.dataset.c] = dk.matrix[el.dataset.c] || {}); if (el.value) row[el.dataset.col] = el.value; else delete row[el.dataset.col]; render(); }
  else if (b === 'pmDrawer') { const d = kdDraft(); d.drawer = el.checked; d.dirty = true; render(); }
  else if (b === 'qrFrom') { S.qr.from = el.value; render(); }
  else if (b === 'qrTo') { S.qr.to = el.value; render(); }
  else if (b === 'qrGeneral') { S.qr.general = el.checked; render(); }
  else if (el.dataset.rerender && S.modal?.kind === 'edit') { const before = S.modal.item.type; readEditForm(); const it = S.modal.item; if (S.modal.coll === 'printers' && it.type === 'handheld' && before !== 'handheld') { it.width = 32; it.cut = false; it.drawer = false; if (!it.name) it.name = 'Handgerät'; } render(); }
  else if (el.id === 'restoreFile' && el.files[0]) {
    try { const data = JSON.parse(await el.files[0].text()); await api('POST', 'restore', data); toast(t('restored')); S.token = ''; localStorage.removeItem('token'); showLogin(); } catch (err) { fail(err); }
  }
});
document.addEventListener('keydown', (e) => {
  if (S.view === 'login' && S.login.sel && !S.modal) {
    if (/^\d$/.test(e.key)) ACT.pin({ k: e.key }); else if (e.key === 'Backspace') ACT.pin({ k: 'C' }); else if (e.key === 'Enter') ACT.pin({ k: 'OK' });
    return;
  }
  if (S.modal?.kind === 'pay' && e.target.dataset?.bind !== 'note' && !e.metaKey && !e.ctrlKey) {
    const k = /^\d$/.test(e.key) ? e.key : e.key === ',' || e.key === '.' ? 'sep' : e.key === 'Backspace' ? 'del' : e.key === 'Delete' ? 'C' : null;
    if (k) { e.preventDefault(); padKey(k); return; }
  }
  if (S.modal?.kind === 'pay' && e.key === 'Enter') { e.preventDefault(); completeSale(true); }
  else if (S.modal && e.key === 'Escape') { S.modal = null; render(); }
  else if (S.modal?.kind === 'edit' && e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') { e.preventDefault(); saveEdit(); }
});

// start
if (S.token) boot(); else showLogin();

// ------------------------------------------------------------------ show unexpected errors (helps on old devices)
(function () {
  let last = 0;
  const report = (msg, where) => {
    const now = Date.now(); if (now - last < 3000) return; last = now;
    try { toast(`⚠️ ${t('jsError')}: ${msg}${where ? ` (${where})` : ''}`, true); } catch (e) { alert(msg); }
    try { fetch('/api/client-error', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ msg: String(msg).slice(0, 300), where: String(where || '').slice(0, 120), ua: navigator.userAgent, view: S.view }) }); } catch (e) {}
  };
  window.addEventListener('error', (e) => report(e.message, e.filename ? `${String(e.filename).split('/').pop()}:${e.lineno}` : ''));
  window.addEventListener('unhandledrejection', (e) => { const r = e.reason; if (r && r.message === '401') return; report(r && r.message ? r.message : String(r)); });
})();
