# Festkassa – cashier desk for your church festival

Festkassa is a small cash register app that runs in the browser. One computer runs the server. Any tablet, phone or laptop on the same Wi-Fi can be a cash desk. You don't need internet at the festival, and the app has no dependencies or extra packages.

> **Two ways to run it:** on a laptop or Mac at the festival with your own Wi-Fi (this guide), or **on the internet so every device can use mobile data**: see **[DEPLOY.md](DEPLOY.md)**.

## 1. Install & start (5 minutes)

1. Install **Node.js** (version 18 or newer, "LTS") from https://nodejs.org on the computer that will be the server. That can be a laptop, a mini PC or a Raspberry Pi.
2. Unzip this folder.
3. Start it:
   - **Windows:** double-click `start-windows.bat`
   - **macOS:** double-click `start-mac.command` (the first time: right-click → Open)
   - **Linux / Raspberry Pi:** `node server.js`
4. The window shows the addresses, for example:
   ```
   Open on this computer:  http://localhost:8080
   Open on tablets/phones in the same network:  http://192.168.1.20:8080
   ```
   Open that second address on every cash desk device. Tip: "Add to home screen" makes it look like an app.
5. Log in as **Admin** with PIN **1234**, then change the PIN right away (click your name at the top right).

The app comes with typical Austrian festival products: Schnitzelsemmel, Käsekrainer, Krügerl, Spritzer, Kaiserschmarrn, Becherpfand and more. Edit or delete them under **Verwaltung → Produkte**.

## 2. Printers

Under **Verwaltung → Drucker → + Neu**, add each printer. Then use **Testdruck** to check it. The app supports any ESC/POS receipt printer, such as Epson TM-T20/T88, Star, Bixolon, or cheap 58/80 mm Chinese models.

| Connection | Setting | Notes |
|---|---|---|
| **Ethernet (LAN)** | *Netzwerk*, IP address, port 9100 | Give the printer a fixed IP. Hold the feed button while switching it on to print its current IP. |
| **Wi-Fi** | *Netzwerk*, same as LAN | The printer must be on the same Wi-Fi as the server. |
| **USB on Linux / Raspberry Pi** | *USB – Gerätepfad*, e.g. `/dev/usb/lp0` | If you get a permission error: `sudo usermod -aG lp $USER`, then log in again. |
| **USB on Windows** | *USB – Gerätepfad*, e.g. `\\localhost\POS80` | Install the printer driver, share the printer as `POS80` and use that share path. |
| **USB on macOS / Linux with CUPS** | *Systemdrucker roh (CUPS)*, printer name | Run `lpstat -p` to see the printer names. |
| **Any printer on the cash desk device** | *Browser-Druck* | Prints through the tablet's or laptop's normal print dialog. Use this for AirPrint or for a USB printer that's attached to the cash desk laptop instead of the server. |

- **Zeichensatz:** keep *CP858* (prints € and umlauts on Epson). If umlauts come out wrong, try CP850 or CP437, or ASCII as a last resort.
- **Each cash desk picks its own printer:** tap the 🖨️ button above the cart on that device. The choice is saved on that device only.
- **Card payments with SumUp Solo:** under *Verwaltung → SumUp*, enter the secret API key (`sup_sk_…`, from the SumUp account under Developers → API keys). The merchant code is detected automatically. To pair a Solo: log out on the Solo → Connections → API → Connect, then enter the code it shows. At the register, *💳 Karte* sends the amount to the Solo. The sale is booked and printed only after SumUp confirms the transaction (status, amount and currency are checked). Declined or cancelled payments leave the order in the register. If SumUp gives no clear answer, the register asks the cashier to check the terminal before trying again. The key stays on the server and is never part of downloaded backups. Reports show cash vs. card. **Voiding a card sale refunds it in full via SumUp.** The sale is only voided once SumUp confirms the refund (SumUp keeps its fee). If SumUp refuses, Festkassa offers to void without a refund, e.g. when the guest got cash back. If SumUp doesn't answer, nothing is voided; the next try first checks with SumUp whether the refund already happened, so a refund is never sent twice. A refunded sale cannot be restored.
- **Berichte → Dashboard:** charts of the event: revenue, sales, items and average receipt; revenue by category, top products, per register/waiter, by time of day and as a cumulative curve. Tap a bar to drill down (category → product, or a register); breadcrumbs lead back. Admins can tick up to 4 events to compare them side by side. Each event gets a fixed color, and products and categories are matched by name. *Tabellen* has the previous tables, PDF and CSV.
- **Print bridges (one per location / Wi-Fi):** when Festkassa runs on the internet, a computer on site (Mac, Windows PC, mini PC or Raspberry Pi) prints for it. Under *Verwaltung → Drucker → Druck-Brücken*, add one bridge per Wi-Fi (e.g. *Schank*, *Küche*), and in each bridge printer's settings choose its bridge.
  - **Install once per computer:** Mac → *Druck-Brücke einrichten.command*, Windows → *2 - Druck-Bruecke einrichten.bat*, mini-PC register → *1 - Einrichten.bat*, Raspberry Pi/Linux → `node deploy/bridge/bridge-setup.js install https://your-address`. The program runs invisibly, starts with the computer and shows up in the list *Computer mit Druck-Brücken-Programm*.
  - **Connect with one click:** on a bridge's card, pick the computer and press **▶ Verbinden**. The card shows live whether it runs (● *läuft auf …*), whether the computer is offline, and printer errors. **⏹ Trennen** stops it; **⇄ Auf anderen Computer** moves it. One computer can run several bridges; a bridge runs on one computer at a time.
  - The previous way still works: `node server.js --bridge <address> <key>` (key under *Manuell mit Schlüssel*). The first bridge (*Standard*) keeps the old key.
- **Kassen & Druck (who sells and prints what):** under *Verwaltung → Kassen & Druck*. A cashier desk is a login, e.g. *Hauptkassa*, *Schank* or *Kalte Küche*. Waiters with a handheld are listed separately.
  1. **Verkauf:** tick the categories each desk sells. The register then shows only those, and other categories are refused. Main desks: *Alle*.
  2. **Druck:** pick a desk. Tick where the **Kassenbon für den Gast** prints (one or more printers, or none). For each category it sells, choose per printer:
     - **Sammelbon:** one pickup voucher per category with all its items, e.g. drinks at the bar, food at the kitchen.
     - **Einzelbons:** one voucher per item.
     - **Bestellzettel:** one slip with all items, e.g. for the kitchen.
     - **Zettel + Einzelbons:** both.

     The column *Drucker dieses Geräts* means the printer of the selling device (for waiters: the handheld's built-in printer). *Schnell: alles auf …* sends everything of a desk to one printer in one step, e.g. *Schank → Schank*. One waiter's setup can be copied to all waiters.
  3. **Gäste-Bestellungen (QR)** and **Neue Benutzer (Standard)** (users created later) are set up the same way. The **Übersicht** at the bottom lists every desk in plain words.
- **Cash drawer:** tick *Kassenlade öffnen* on the printer and in the settings (the drawer must be plugged into the printer).

## 3. Selling

Tap products to add them to the cart, then tap **Bezahlen**. Enter the amount given, or use the quick buttons. The change is shown in large type. Then tap **Abschließen & drucken** (or press Enter).

- **Pfand-Rückgabe** has a negative price, so returned cups are subtracted.
- **Other currencies:** if more than one currency is active, choose it at the top of the payment window. Change is always calculated in the base currency.
- **Storno (void):** cashiers can void their own sales for 15 minutes. Admins can void any sale from *Berichte*. Voided sales stay visible but are not counted.

## 4. Kitchen monitors (iPads)

Every order shows up on the kitchen iPads straight away, with the order number, items, waiting time and the cashier's note. When the food has been handed out, tap **Fertig ✓**.

1. Under **Verwaltung → Benutzer**, add a user with the role **Küche (nur Monitor)**, for example "Küche" with its own PIN. That user only sees the monitor.
2. On the iPad, open the register address (see section 1), log in as that user, and add it to the Home screen.
3. Tap the categories this iPad should show. For example, iPad 1 gets *Essen* and iPad 2 gets *Getränke* and *Bier & Wein*. The choice is saved on that iPad.
4. Tap **🔔 Ton** for a sound on new orders, and **⛶ Vollbild** for full screen.

- **Fertig ✓ only counts for this monitor's categories.** If an order has food and drinks, the drinks stay open at the bar until the bar taps Fertig too.
- **Colour of the bar:** green means new, orange means waiting 5 minutes or more, red means 10 minutes or more.
- **Mistakes:** if Fertig was tapped by accident, open **Erledigte** and tap **Zurückholen**. Voided orders disappear from the monitor automatically.
- **Order notes:** the cashier can type a note in the payment window (for example "ohne Zwiebel, Tisch 4"). It shows on the monitor and on the receipt.
- **Order number:** the receipt now prints the order number in large type, so customers can be called by number.
- **Which categories appear:** under *Kategorien*, untick **Auf Küchenmonitor** for categories that never need preparing, like Pfand.
- **Screen staying on:** the monitor tries to keep the screen on. To be safe, set **Einstellungen → Anzeige & Helligkeit → Automatische Sperre → Nie** on the iPad, and keep it plugged in.
- Admins and cashiers can also open the monitor through the **Küche** tab.

## 5. Guests order with their phones (QR codes)

Guests scan a QR code on the table or on a menu card or poster, choose from the menu on their phone, and send the order. Their phone then shows a live status: waiting for payment → being prepared → ready.

**Important:** the guests' phones must be on the **same Wi-Fi** as the computer running Festkassa. That's why every printed card has a second QR code that connects the phone to the festival Wi-Fi.

**Setup** (*Verwaltung → Einstellungen → Bestellen per Handy*):
- **Gäste-Bestellung**, choose one:
  - *Ein – Gäste bezahlen zuerst an der Kassa:* the guest gets a 4-digit code. At the register, tap **📱 Gäste** and then **In Kassa übernehmen**, take the money as usual (you can still add a cup deposit), and only then does the order go to the kitchen. This is the safest option.
  - *Ein – direkt in die Küche:* the order goes to the kitchen straight away and is paid in cash on hand-over. It shows as **offen** (unpaid) on the kitchen monitor and in **📱 Gäste** at the register. Tap **Kassieren** when the money is taken. Unpaid orders don't count as revenue until they're collected.
  - *Aus:* the QR codes still work, but only show the menu.
- **Übergabe:** guests pick up at the counter, or you bring it to the table. This only changes the text guests see when the order is ready.
- **WLAN-Name / -Passwort:** used for the Wi-Fi QR code on the cards.
- **Which categories guests can order:** use the switch in the **📱 Gäste-Bestellung** column under *Verwaltung → Kategorien*, or under *Einstellungen → Bestellen per Handy*, which lists all categories. Categories you switch off disappear from guest phones within 30 seconds, and items already in a guest's cart are removed with a note. The cash desk can still sell everything. Pfand is off by default. The **Küche** switch next to it decides whether a category shows on the kitchen monitor.

**What guests see:** a start screen with the festival name and table number, then a menu in self-order-kiosk style with large tiles, a category bar and a floating cart button. Before ordering, a "Passt gut dazu" row suggests items from other categories. After sending, a status screen with large progress steps (pay → preparing → ready) appears. On tablets the categories sit on the left. Every product and category gets an emoji, which is picked automatically from the name. To choose a different one, enter it under *Produkte / Kategorien → Symbol*.

**Own pictures:** under *Produkte* (or *Kategorien*) → **Bearbeiten → Bild wählen oder Foto machen**, choose an image or take a photo straight away on the iPhone or iPad. On a computer you can also drag an image onto the field. Images are automatically scaled down to 512 px, so even large phone photos load quickly. Photos fill the whole tile, and images with a transparent background (cut-out food or icons) are shown whole. Best is a square image, about 512 × 512 px, as PNG with a transparent background or a JPG photo. Products without an image keep their emoji. Images are included in the backup (*Daten → Sicherung herunterladen*) and in the product export (*Export (Sicherung)*).

**Printing the cards:** under *Verwaltung → Gäste-QR*, choose the table numbers and click **Karten drucken**. That gives six cards per A4 page, plus one optional card without a table number for menus and posters.

⚠️ **Give the Festkassa computer a fixed IP address in your router before printing the cards.** The QR codes contain that address, and if it changes later, the printed cards stop working. In your router this is usually called something like "DHCP reservation" or "always assign the same IP address".

Guests can withdraw their order as long as it hasn't been paid. The register can **Ablehnen** (decline) guest orders, for example joke orders. Each phone can send at most 8 orders in 10 minutes.

### Table service: order at the table, waiter delivers and collects

Under *Einstellungen → Gäste-Bestellung*, choose **"Ein – Gast bestellt mit Tischnummer …"**. Then it works like this:

1. **The guest orders on the phone.** The table number is required. With a table QR code (*Gäste-QR*, cards per table) it's filled in automatically, otherwise the guest types it in on the start screen. With **Anzahl Tische** (e.g. 30), only numbers from 1 to 30 are accepted.
2. **The order is sent** and goes straight to the kitchen. A **service slip** with a large table number, the items and **"ZU KASSIEREN € …"** is printed at the **Drucker für Gästebestellungen**. Kitchen and bar slips come from *Kassen & Druck → Gäste-Bestellungen (QR)*. This printer must be a network, USB or bridge printer, not browser print.
3. **Waiters** log in with the role **"Service (Kellner/in)"** and see the **Service** screen. It lists all open table orders, and a notification with a sound appears as soon as the kitchen marks an order ready (*"Tisch 12 ist fertig – bitte liefern"*).
4. **At the table**, the waiter taps **Kassieren**, types in the amount received and sees the change. The order disappears from the list, and the guest's phone shows *"Bezahlt – Guten Appetit!"*.

In the reports, the revenue counts for the waiter who collected it. Orders not yet collected appear separately as *"Noch nicht kassiert"*. Cashiers and admins also see the **Service** tab at the register.

## 6. Reports

**Berichte** shows revenue, number of sales, and totals by cashier, category, product, payment currency and hour. You can choose *Heute*, *Gestern*, *Letzte 24 Std.*, *Gesamt* or a custom date range, and filter by cashier.

- **📄 PDF:** a printable report with key figures, all breakdowns and the list of individual sales (times in the time zone from *Einstellungen*, default Europe/Vienna). On iPhone/iPad it opens in the share sheet, so you can save it to Files or send it by mail.
- **CSV (Excel):** every item sold, ready for Excel (semicolon-separated, German number format).
- **Auf Bondrucker:** prints a short daily summary (Z-report) on a receipt printer.
- **Seite drucken:** prints the full report on a normal printer or saves it as a PDF.
- Cashiers only see their own sales. Admins see everyone's.

## 7. Events (Veranstaltungen)

Under *Verwaltung → Veranstaltungen* you manage separate events, such as *Pfarrfest 2026*, *Pfarrfest 2027* or *Adventmarkt*. Each event keeps its own products, prices, stock, register and print setup, sales, receipt numbers and reports. Users, printers and currencies are shared.

- **Neue Veranstaltung:** give it a name and choose whether to copy the products, categories and register/print setup from an earlier event. Stock levels are copied only if you tick the box. Receipt numbers start again at 1.
- **Aktivieren:** all cash desks, the kitchen monitors and the guest page switch over at once, and open carts are emptied. The previous event stays stored completely, and you can switch back to it any time.
- **Bericht:** opens the reports of any event, including PDF, CSV and the receipt-printer summary. Stored events are view only. Admins choose the event at the top of *Berichte*. Cashiers see only their own sales of the running event.
- **Löschen** works only for events that aren't active, and only after typing the exact name. A backup is made automatically first.

Your data from before this update becomes the first event automatically.

## 8. Users, products, currencies

- **Benutzer:** add cashiers with a 4–8-digit PIN. Admins can manage everything. Kitchen users only see the kitchen monitor. Deleting a user keeps their past sales in the reports.
- **Menü-Rechte (menu access):** under *Verwaltung → Menü-Rechte* a matrix lists every user against the menu items **Kassa, Service, Küche, Berichte**. Switch items on or off per user, e.g. give a kitchen user *Berichte* too, or let a cashier see only *Kassa*. Changes apply at once, even on devices that are already logged in. The server enforces the same rights, so a hidden area can't be opened via a link either. Users you haven't changed follow the standard of their role (marked *Standard*), and *↺ Standard* resets a user. Changing a user's role also resets them to the standard of the new role. *Verwaltung* itself stays reserved for admins, who always see everything.
- **Lagerstand (stock):** under *Produkte*, type the number on stock straight into the list (leave it empty for unlimited). Every sale counts down, and a voided sale gives the items back. When the stock falls below 5, all cash desks get a warning such as "Nur noch 4 × Bratwurst". You can change the limit under *Einstellungen*. At 0 the product is greyed out at every cash desk and on the guests' phones, and it can't be sold anymore.
- **Import / Export:** *Produkte → Export (Sicherung)* saves all products with prices, stock and categories as a file. *Export (Excel/CSV)* gives you a list you can edit in Excel. Load either file again with *Import*. Choose **Zusammenführen** to update and add products, or **Ersetzen** to remove everything that isn't in the file. A preview shows what will change before anything is saved.
- **Produkte / Kategorien:** set the name, price and colour. To change the order, drag a row by its handle ⠿ to the new position, with the mouse or a finger. The new order shows at all cash desks straight away. Products are sorted within their category, and the order of the categories decides the order of the tabs at the cash desk. *Aktiv* hides a product without deleting it.
- **Währungen:** the base currency is the one prices are entered in (EUR). For extra currencies, enter the rate as "1 EUR = x".

## 9. Data & backups

Everything is stored in `data/db.json` next to `server.js`. A backup is written to `data/backup-YYYY-MM-DD.json` every 30 minutes. Under *Verwaltung → Daten* you can download or restore a backup, and delete all sales after the festival. The app makes a backup automatically before deleting.

Different port: `PORT=9000 node server.js` (on Windows: `set PORT=9000` first).

## Guest ordering: smartphone version (`/m`)

Besides the kiosk page (`/order`, with large pictures, good for tablets), there's a version made for phones at **`/m`**.
- It has a compact product list: picture, name, price and **+ / −** in each row, with sticky category chips.
- There's no start screen, and the welcome text sits in the header.
- Ordering, table number, status and notifications work exactly as on the kiosk page.

Under *Verwaltung → Gäste-QR → Bestellseite für die Gäste*, choose which page the QR codes open. **Smartphone** is the default. QR codes you've already printed for `/order` keep working.

## Floor plan and table monitor (Tischplan / Tische)

**Drawing the plan** (*Verwaltung → Tischplan*):
- Add **tables** (square or round, each with a number), whole **rows** of tables, **areas** (stage, bar, kitchen, entrance … in colour) and **text**.
- **Drag** to move, use the **corner** to resize, and nudge with the arrow keys. *Am Raster ausrichten* keeps everything tidy.
- If table service has a number of tables set, *Tische 1–n automatisch anlegen* creates them in one go.
- **Plan speichern** saves the plan. Every event (Veranstaltung) has its own plan.

**Table monitor** (menu item **🗺️ Tische**, for waiters, cashiers with table service and admins):
- The plan shows live, colour-coded:
  - **Green, pulsing:** ready – please deliver
  - **Amber:** being prepared
  - **White:** free
- A badge shows the number of open orders, plus the amount and the waiting time in minutes. A **red halo** appears after 20 minutes.
- **Tap a table** to see its orders, with **Kassieren** and reprint, exactly as in *Service*.
- Orders for tables that aren't on the plan are listed below it.
- On phones, swipe sideways across the plan.

## Customer display (e.g. iPad mini at the main register)

A second screen facing the guest shows live what is entered at a register: the products, the total, and when paying the amount given and the change. After the payment it says *Vielen Dank!*, and after 4 seconds it shows the welcome screen again.

1. At the register, tap **🖥️** (above the order) and tick **Kundenanzeige für diese Kassa einschalten**. Every register device has its own 6-character code.
2. On the iPad: scan the QR code, or open `https://<your server>/display` and enter the code. No login is needed. The display remembers the code.
3. Tips: add it to the home screen (Safari → Share → *Zum Home-Bildschirm*) so it opens full-screen, and set *Settings → Display & Brightness → Auto-Lock → Never*.

## Waiters with phones (e.g. iPhone SE)

Create users with the role **Kellner/in mit Handy (mobile Kassa)**. They see **Kassa** and **Berichte** (only their own sales), plus **Service** when table service is on. You can change this under *Menü-Rechte*.

On phones (screens up to 480 px wide, and always for this role), the register uses a compact layout:
- **3 product columns:** an iPhone SE shows about 18 products at once.
- **The order is a bar at the bottom** with the item count, total and **Bezahlen**. Tap the bar to open the order list, change quantities, reprint or void.
- **The payment window fits the screen:** *Abschließen & drucken* is always visible, and the kitchen note opens with a tap.

Receipts and vouchers print on the device's **printer for this register** (🖨️ in the order list). Set it to a network or bridge printer at the counter.

## 10. Handhelds with a built-in printer (Android, e.g. JP-Q2)

Waiters can walk around with handheld registers, take the order, collect the money and hand out the **receipt and vouchers** printed right on the device. The guest collects the food with the vouchers.

1. **Verwaltung → Geräte → Jetzt anlegen** creates a printer of type *Handgerät*. One is enough for all devices.
2. **Kassen & Druck:** choose the waiter under *Kellner mit Handgerät*. In the column *Handgerät (eingebauter Drucker)*, tick *Kassenbon* and choose *Sammelbon* or *Einzelbons* for the categories. *Diese Einstellung für alle Kellner übernehmen* copies it to the other waiters.
3. On each handheld: scan the QR code under *Verwaltung → Geräte*, download the **Festkassa app** and install it. Android asks once to allow installing from this source.
4. Open the app and enter the server address. Log in with your PIN. The built-in printer is used automatically, and the user's name is printed on the receipt.

The app also works on old Android versions such as Android 6. It checks your server's Let's Encrypt certificate itself, so there's no security warning. The app is built by GitHub (`android/`, workflow *Android app*) and published as a release, and the server passes it on under `/app/festkassa.apk`.

**Old devices (e.g. JP-Q2 with Android 6):** their built-in web engine (WebView 52) is too old for Festkassa. The app detects this and **opens Festkassa in Chrome** instead, which has a newer engine. The app itself keeps running in the background as a **print helper**. You can recognise it by the notification "Festkassa Druck bereit". It only accepts print jobs from your Festkassa server. To change the server address or make a test print, tap that notification.

Optional: so that updates install over the old app, store a signing key as GitHub secrets `ANDROID_KEYSTORE_B64` and `ANDROID_KEYSTORE_PASS`. Without them, each build gets a new key, and you need to uninstall the old app before installing an update.

## Tips for the festival day

- Use a small Wi-Fi router just for the cash desks and printers, so the festival Wi-Fi doesn't get in the way.
- Keep the server computer plugged in and turn off sleep mode.
- Do a test sale and a test print on every device before the doors open, then delete the test sales under *Daten*. Alternatively, void them.
