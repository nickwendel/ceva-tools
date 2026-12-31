# CEVA tools

Operational tools for CEVA sites, served with GitHub Pages.

| Tool | Path | What it does |
|---|---|---|
| Receiving dock board | [`dock-board/`](dock-board/) | Floor TV display of trailers in the drop and today's appointments, with priority, door, pathway owner and status. Supervisors update it from a phone. |
| Non-conforming inbound (NCI/Grief inbound exceptions) | [`nci-inbound/`](nci-inbound/) | Shared log of error shipments (shortages, overages, damage, missing ASN…) worked by CEVA and NCI/Grief together. Either company raises an issue, posts updates, hands it to the other side and resolves it. Everything is on one working page: counts, the list, the form to raise an issue, and the open issue with its updates and paperwork. |
| Inventory action tracker | [`action-tracker/`](action-tracker/) | The Inventory Action Tracker workbook as a shared page: actions and sub-actions with category, owner, frequency, a priority that is worked out from importance, dates and status, percent complete, plus the update log. Exports to the original Excel workbook layout and imports that workbook back. |
| Inventory differences | [`inventory-differences/`](inventory-differences/) | Pulls the lines with a quantity difference (short and over picks) out of the SAP warehouse task export, keeps them as a running list by bin, product and associate, and tracks status, owner and notes on each one. Exports an action list for the Inventory Action Tracker. |
| Task release times | [`release-times/`](release-times/) | Shows when work is released and when it is confirmed, by functional area, hour of day, weekday and shift, with open work, release to confirm time and pick waves, so staffing can be checked against when the work drops. Fills in from every load of the SAP warehouse task export. |
| Inbound flow | [`inbound-flow/`](inbound-flow/) | Shows every inbound delivery received into the GR-ZONE as a load, from the SAP warehouse task export: the pallets made from it, the putaway order and task of each pallet and how far the putaway is. The receipt is carried into the Putaway audit, and a non-conforming inbound can be raised from a load. |
| Putaway audit | [`putaway-audit/`](putaway-audit/) | Lists every putaway out of the GR-ZONE from the SAP warehouse task export, prints an audit sheet, takes the audit results and tracks the errors by associate. |
| Picking audit | [`picking-audit/`](picking-audit/) | Lists every pick out of a storage bin from the SAP warehouse task export, prints a correct bins form and a variance form, takes the variances and tracks them by associate. |
| Bin to bin move audit | [`move-audit/`](move-audit/) | Lists every move from one bin to another from the SAP warehouse task export, prints an audit sheet, takes the errors found and tracks them by associate. |
| HU consolidation | [`consolidation/`](consolidation/) | Works out from the SAP stock export how to get each SKU onto as few handling units as possible: which partial handling units to merge, a printed move sheet, and tracking of what is done. |
| Inventory view | [`inventory-view/`](inventory-view/) | What is in stock right now, from the SAP storage bin and stock exports: a map of every location, how full each aisle and storage type is, and the opportunities in it (empty space, slow stock, blocked locations, handling units to merge). |
| Cycle count resolution | [`cycle-counts/`](cycle-counts/) | How cycle counts really end, from the SAP physical inventory export: first pass accuracy, recounts and what happened to every variance, by SKU, counter and aisle for any dates. Builds the CEVA workbook to share with the customer. |
| Cycle count requests | [`count-requests/`](count-requests/) | Ask for a cycle count of a product, a storage bin, or both, with a reason, priority and needed by date. Inventory control schedules, the result fills in from the saved cycle counts, and the request is closed with how it was resolved. |
| Location count | [`location-count/`](location-count/) | Counts by location. Lists every location of the SAP storage bin export by aisle, prints count sheets with the locations and nothing else, takes what was found in each one, and shows the issues against the SAP stock export: a quantity that differs, a part that was not found, a part the system does not show there. |
| Wall to wall inventory | [`wall-to-wall/`](wall-to-wall/) | Runs a full physical inventory. Loads its own SAP storage bin and stock snapshots, splits every location into count sheets by aisle, assigns and prints them (the cycle count sheet layout), takes counts and recounts, shows progress in a control center and closes out with the variances and an Excel export. Stands alone: it shares no data with the other tools. |
| Part number lookup | [`parts/`](parts/) | Search or scan any part number (Lenovo, customer, FRU or manufacturer) and see the part behind it: name, revision, state, the other numbers it goes by and where it is used. Paste a list to look up many at once. Fed by the customer part number report, which someone with edit access loads on the page. |
| Pick task labels | [`pick-labels/`](pick-labels/) | Prints a 4 x 6 inch label for each pick task of the day's pulls on the Zebra ZD421: warehouse order and pull as barcodes, warehouse task, handling unit, location, Lenovo part number with barcode, Microsoft part number, description and total units. A pick and audit sheet for each pull prints with them: every pick with barcodes, a box for the actual location, and the handling units and pieces that should be in the location. The Microsoft part number comes from the report saved by Part number lookup. |
| Training documents | [`training-docs/`](training-docs/) | The site's training library: work instructions, procedures and guides by category, uploaded as files (up to 20 MB) or links, with every version kept. Supervisors and admins add and update; everyone at CEVA with a login can open and download. |
| Rewards board | [`rewards/`](rewards/) | Rewards people for taking part, not for productivity numbers: points for 5S, bin checks, the Safety Committee and Employee Engagement meetings, weekend support and the like, with a leaderboard, badges and a TV view for the floor. |
| Overtime tracker | [`overtime/`](overtime/) | Overtime hours per employee per week from the weekly Kronos export, for billing. Every week is kept, a week loaded again replaces itself, and totals show by employer, by employee and by week. Open to the CEVA White Collar group and admins only. |
| Inventory operations dashboard | [`dashboard/`](dashboard/) | One page across inventory operations: stock on hand, cycle count accuracy, pick and putaway accuracy, open inventory differences, HU consolidation, overdue actions and tasks confirmed. It adds up what the other tools hold and links each part to its tool. |
| Data upload | [`data/`](data/) | One place to load the SAP warehouse task export. The file is read once and every tool that uses it (warehouse transactions, inventory differences, putaway audit, picking audit, bin to bin move audit) is updated together. Also takes the SAP stock export for HU consolidation. Shows what each tool holds now. |
| Access and people | [`access/`](access/) | One page to sign in, request access, see what your user group opens in each tool and change your password. Admins approve requests, place people in user groups and set each group's access to each tool here. |
| Warehouse transactions | [`transactions/`](transactions/) | Dashboard of SAP EWM warehouse tasks: completed work by hour, activity, process type and associate, open task aging, and trends over time. A supervisor loads the SAP export and everyone signed in sees it. |

The home page ([`index.html`](index.html), live at `https://nickwendel.github.io/ceva-tools/`) is the launcher: a card for every web tool, download cards for the templates in [`templates/`](templates/) (8D report in Word and Excel, action plan in Word, weekly staff meeting 4 Block deck in PowerPoint; the blank Inventory Action Tracker workbook there is what the action tracker's Excel export is built from), and a list of the site workbooks that are not published here because they hold site data. A search box filters the cards. To add a tool, copy a card in `index.html` and give it `data-tags` words for the search. Only blank templates belong in `templates/`; this repository is public.

Shared files live in [`assets/`](assets/): `sap-export.js` is the one loader for the SAP warehouse task export (see [Data upload](#data-upload)); `ceva-logo-whitered.png` is the white-and-red logo used on the dark headers and sign-in cards; `ceva-logo.svg` (navy and red) is only the browser-tab icon. Every page shares one look, matched to the Whitsett KPI dashboard: dark navy, card panels, CEVA red accent.

## Firebase (shared by all tools)

All tools use one Firebase project, **`ceva-tools`** (console: [console.firebase.google.com/project/ceva-tools](https://console.firebase.google.com/project/ceva-tools)). It holds Email/Password sign-in, one Firestore database and one people list, so a person added once can use every tool their role allows. GitHub Pages only serves the files; the pages talk to Firebase directly.

| File | What it is |
|---|---|
| [`firestore.rules`](firestore.rules) | Security rules for every tool. Deploy with `firebase deploy --only firestore:rules` or paste into **Firestore Database → Rules → Publish**. |
| [`firebase.json`](firebase.json), [`.firebaserc`](.firebaserc) | Firebase CLI config pointing at the `ceva-tools` project. |
| `*/firebase-config.js` | The web app config each tool loads. Same values in every tool; they identify the project and are not secrets. |

**People and roles** live in the Firestore collection `roles`, one document per login (document ID = the person's User UID from **Authentication → Users**):

| Field | Values |
|---|---|
| `role` | `viewer` (see only), `supervisor` (dock board updates + inbound issues + load transaction exports), `user` (inbound issues only), `admin` (everything, settings, people) |
| `company` | `ceva` or `partner` (NCI/Grief). Used by the inbound tool. |
| `name` | Shown on boards and in update threads |

**Passwords.** The sign-in screen has **Forgot password?**, which emails a reset link, and signed-in people can change their password under **Settings → Account**. For the reset link to open the tool's own "set new password" screen (instead of Firebase's generic page, which some mail clients break), set the email action URL once in the console: **Authentication → Templates → Password reset → pencil icon → Customize action URL** → `https://nickwendel.github.io/ceva-tools/nci-inbound/` → **Save**.

**User groups.** Access to each tool is set by user group. Every account is placed in one group on the access page, and each group has a level for each tool: **No access**, **View**, **Edit** (change things) or **Full** (also delete and change the tool's settings). The starting groups are **Lenovo**, **CEVA White Collar** and **CEVA Blue Collar**; admins change their levels, rename them and add more under **User groups** on the access page. The built-in **Admin** group has full access to everything and is the only group that can change people and groups. Loading a SAP export fills several tools at once, so it follows the **Data upload** row. Groups are stored in the Firestore collection `groups` and a person's group in the `group` field of their `roles` document. The tool list and levels live in `assets/access.js`, and `firestore.rules` enforces the same levels. Accounts that are not in a group yet keep the access of their old `role` until an admin places them in a group. Where the sections below mention viewers, supervisors and admins, read View, Edit and Full.

**Access page.** `https://nickwendel.github.io/ceva-tools/access/` is the one link to send to new people. They request access there (or on any tool's sign-in screen), and once approved it lists what their role can do in each tool. Admins get the **Access requests** list and the full **People** list on the same page, and can change a person's role or company, remove them, or add a TV login by User UID. It uses the existing `roles` and `requests` rules, so no rules change is needed.

**Getting access.** New people tap **New here? Request access** on the access page or any tool's sign-in screen, enter their name, work email, a password and (on the inbound tool) which company they work for. That creates their login and files a request. Admins see a count on the **Settings** tab and an **Access requests** list at the top of Settings → People, pick a role and tap **Approve**; the requester is let in automatically, even if they left the page open. **Decline** removes the request. Someone who already has a login but no role sees the same request form after signing in.

Admins can still add people by hand from **Settings → People**: Firebase console → **Authentication → Users → Add user**, copy the User UID, then paste it in with a name, company and role. That is the way to set up TV screens, which don't request access themselves.

**Network:** screens and phones need to reach `gstatic.com`, `googleapis.com` and `firebaseapp.com`. The transactions dashboard, the inventory differences tool and the part number lookup also need `cdnjs.cloudflare.com`.

---

## Receiving dock board

**Live page:** `https://nickwendel.github.io/ceva-tools/dock-board/`

- **TV:** open the page, sign in once with the TV's account, tap **Full screen**. It stays signed in, keeps the screen awake where the browser allows, and pages through long lists every 12 seconds.
- **Supervisors:** open the same page on a phone. It opens on the update screen: add trucks, move them along (Arrived → At door → Unloading → Received), set priority and pathway owner, post a notice.
- **No connection:** the TV keeps showing the last saved board and marks itself Offline. Supervisor changes save on the phone and sync when the network is back.

Data lives in a Firebase project (Firestore + Authentication). The page only talks to Firebase; GitHub just serves the files.

### Setup

Done once for the shared `ceva-tools` project (see **Firebase** above). Supervisors use **Request access** on the sign-in screen and an admin approves them. TVs are added by hand: create the TV's login in **Authentication → Users**, then add its UID under **Settings → People** as Viewer.

### Changing the logo

Replace [`assets/ceva-logo-whitered.png`](assets/ceva-logo-whitered.png) with the same file name. It sits directly on the dark header, so use a transparent PNG with white lettering, about 240 pixels tall.

### Limits

Firebase's free Spark plan allows 50,000 reads and 20,000 writes per day. A board with a few screens and a few hundred truck updates a day uses a small fraction of that. Clear received trucks weekly from **Settings → Received trucks**.


---

## NCI/Grief inbound exceptions

**Live page:** `https://nickwendel.github.io/ceva-tools/nci-inbound/`

One page for both companies. Each login belongs to a company (CEVA or NCI/Grief), and every issue is always *waiting on* exactly one of them.

- **Raise an issue:** tap **Raise issue**, enter the shipment (ASN, PO, BOL or trailer), the issue type, quantities and what happened, then pick who needs to act first. The other company is notified.
- **Work it:** the **Needs us** tab lists everything waiting on your company. Open an issue to read the full update thread, then **Post update**, **Hand to &lt;other company&gt;** (with a note saying what you need) or **Resolve** (with the disposition). Resolved issues can be reopened; reopening hands the issue back to the other company.
- **One working page:** the page opens on the working page, not a display. The counts along the top (needs us, waiting on them, all open, overdue, P1, resolved today) are buttons that list those issues. On a wide screen the form to raise an issue stays open beside the list, and opening an issue shows its details, updates, hand over, resolve and paperwork in the same place; on a phone these open over the list. Each line in the list also has its own **OS&D sheet** and **Hold label** buttons.
- **Wall display:** the old two column TV board is still there for a big screen, under **Settings → Wall display** (or `#board` at the end of the address). It no longer opens by itself.
- **Notifications:** two kinds.
  - **Browser alerts** (per device): turn on with the bell button. The device shows a notification when an issue lands on your company or the other company posts an update, and the tab title shows how many items need your company.
  - **Email** (optional, both companies): admins enter notification addresses per company under **Settings → Companies and emails**. Emails are sent through the Firebase *Trigger Email* extension (setup below). Without the extension, email settings are ignored and browser alerts still work.
- **History and export:** every update is kept with who posted it, which company and when. **Settings → Export** downloads all issues as CSV.
- **No connection:** the page shows the last saved list, and changes made offline sync when the network is back.
- **Hold and paperwork:** each issue is a non-conforming inbound with its own number (`NCI-YYMMDD-xxxx`). The form has a **Hold and paperwork** part: inbound delivery, hold location, decision, packaging condition, supplier, seal, door, driver, photos taken and whether it was noted on the delivery receipt. From an open issue, save the **over, short and damage sheet and hold notice** (letter size PDF) and the **hold label** (4 x 6 PDF for the Zebra ZD421, black on white). The drawing code is shared in [`assets/inbound-docs.js`](assets/inbound-docs.js). These details are kept in one field (`nci`) on the issue, so the rules did not change. An open issue that names an inbound delivery shows that load as on hold in the Inbound flow tool, and **Raise a non-conforming inbound** on a load there opens this form filled in.

### Setup

Done once for the shared `ceva-tools` project (see **Firebase** above). Sign in, open **Work items → Settings** and set the company names, overdue hours and notification emails.

### Adding people from both companies

Send people the link to the tool. They tap **New here? Request access**, pick their company (CEVA or NCI/Grief) and create a password. You approve them from **Settings → Access requests** with a role; they're in immediately. The company decides which items show under **Needs us**, which alerts they get, and which side their updates are posted as.

| Role | Can do |
|---|---|
| Viewer | See the board and read issues |
| User | Also raise issues, post updates, hand off, resolve and reopen |
| Admin | Also change settings, manage people and delete issues |

### Email notifications (optional)

Emails are queued in a Firestore collection called `mail`, which the Firebase **Trigger Email from Firestore** extension turns into real emails. The extension needs the project on the Blaze (pay as you go) plan; at a few hundred emails a month the cost is a few cents.

1. Firebase console → **Build → Extensions → Explore** → **Trigger Email from Firestore** → **Install**.
2. Set **Email documents collection** to `mail`, and fill in the SMTP connection URI and default FROM address for the mailbox that should send (your IT team can give you SMTP details for a shared mailbox, or use a service such as SendGrid).
3. Leave the other options at their defaults and finish the install.
4. On the tool, **Settings → Companies and emails** → enter the addresses for each company → **Save settings**.

Each email names the shipment, issue type, who posted and what they wrote, with a link straight to the issue.

### Limits

Firebase's free Spark plan allows 50,000 reads and 20,000 writes a day across both tools, far more than a few people working exceptions will use. Admins can delete resolved issues older than 30 days from **Settings**.


---

## Warehouse transactions

**Live page:** `https://nickwendel.github.io/ceva-tools/transactions/`

Warehouse task activity from SAP EWM, by day and over time. Sign in with the same account as the other tools.

The page has three sections:

- **Completed:** confirmed task lines, units, associates and peak hour; a chart of confirmations by hour; breakdowns by activity and warehouse process type; a sortable associate table (select a row to filter the page to that person); and exceptions, or quantity differences when the export has no exception codes.
- **Open tasks:** every task line with a blank or `B` status in the most recent export, oldest first with its age since creation, counted in five age bands and broken down by activity and by who created it. Age runs to the latest activity time in that file. Amber from 4 hours, red from 8 hours.
- **Pulls by associate** (in Completed): every pull (Pull header ID) each associate picked on, with the time of their first and last pick on it, the time between them, picks and units. Order it by associate or by pull, and select an associate in the table above it to see only theirs. A pick is a confirmed stock removal out of a storage bin. Days loaded before this list was added show their pulls once their export is loaded again.
- **Trends:** lines, units, lines per associate hour and exceptions, **By day** for the selected range or **By month** for every day that has been loaded, plus a day by day or month over month table. Each chart has a dashed average line and a solid red straight-line trend (it needs at least 3 days or months), with the average and the rate of change written underneath. In By month the current month is drawn lighter and left out of the average and trend because it is not finished. With the Pick activity selected, By day also draws a dotted line at the expected picking capacity of 300 pick lines a day (`PICK_CAP` in `transactions/index.html`), and Completed shows pick lines as a percentage of that capacity. **Export to PowerPoint** saves a deck of the charts as shown: a title slide, then one slide per chart with the chart as a picture and the average, trend, highest and latest figures. The deck is built in the browser, so nothing is uploaded.

**Date range:** Today, Week (last 7 days), Month (last 30 days), All, or pick one day. The range applies to Completed and Trends. With a single day selected, Trends shows the 14 days up to it. The tabs under the tiles limit the page to one activity (pick, putaway, internal move, posting change, goods issue, goods receipt).

### Loading exports

A supervisor or admin selects **Load export** (or drops the file on the page) and picks the SAP warehouse task export (`.xlsx`). The page reads the file in the browser and saves a summary of each day to Firebase, and every signed-in screen updates on its own.

- **History builds up.** Each load adds the days in the file to what is already saved. A file can hold one day or many, so a historical export loads the same way as today's.
- **Loading a day again replaces it.** Every day that appears in a file is replaced by that file's lines for that day, so load whole days. Reloading today's export through the day is fine.
- **Duplicates are removed.** A line that appears more than once in the file, identical in every column, is kept once. When SAP lists one task as two lines, one with only the source bin or handling unit and one with only the destination bin or handling unit, and everything else the same, they are joined into one line. The message after a load says how many lines were removed.
- **Open tasks follow the newest file.** The open task list is replaced only when the file is at least as recent as the one it came from, so loading old history doesn't wipe today's open tasks.
- **Very large files:** the file is read in the browser, so a file with hundreds of thousands of lines can be slow or run out of memory. Load history a month or a quarter at a time.

### The export

Run the warehouse task list in SAP EWM, include open and confirmed tasks, and export to Excel. Columns are matched by name, so their order doesn't matter. Two layouts are accepted:

| Needed | Column names |
|---|---|
| Always | `Warehouse Task`, `Warehouse Task Status`, `Confirmed By`, `Confirmation Date`, `Confirmation Time`, `Created On`, `Created At`, `Whse Process Type` |
| Activity | `Whse Process Category Desc.` (preferred) or `Activity` |
| Quantity | `Act Dest Qty Alt UoM` or `Act. Qty Dest. BUoM` |
| Optional | `Src Trgt Qty AUoM` / `Src Trgt Qty BUoM`, `Diff. Qty in Alt.Un`, `Exception Code`, `Created By`, `Product`, `Product Short Description`, `Source Storage Bin`, `Destination Bin`, `Warehouse Order`, `Wave`, `Pull header ID`, `Queue` |

### Who can do what

| Role | Can do |
|---|---|
| Viewer, User | See the dashboard |
| Supervisor, Admin | Also load exports for everyone |

### Data and limits

No task data is stored in this repository. In Firestore:

| Where | What |
|---|---|
| `wtdays/{YYYY-MM-DD}` | One document per confirmation date: line and unit counts per associate, activity, process type and hour, each associate's first and last confirmation, and up to 300 exception lines. The confirmed task lines themselves are not kept. |
| `wt/open`, `wt/open/chunks` | The open task lines from the most recent export. |

To remove a day that was loaded by mistake, an admin deletes its document under `wtdays` in the Firebase console.

Loading a file is one write per day in it. A screen reads one document per day in the range it shows (Today reads one, All reads every day), which stays far inside the free Spark plan for a handful of screens. The page loads the SheetJS spreadsheet reader from `cdnjs.cloudflare.com`, so screens need to reach that host as well as the Firebase ones.

---

## Task release times

**Live page:** `https://nickwendel.github.io/ceva-tools/release-times/`

`release-times/` shows when warehouse tasks are released (created in SAP) and when they are confirmed, so staffing can be lined up with when the work drops. It has six views: an overview with the main findings worked out from the data, the average day hour by hour for any functional area, weekday by hour heat maps (released, confirmed, open work, associates), work by shift and weekday, the time from release to confirm by release hour, and the pick waves.

It keeps no file of its own. Every load of the SAP warehouse task export (on Data upload or inside any tool) also saves `reldays/{date}`, one small document per confirmation date holding counts only: no task lines and no names. The page reads the chosen number of weeks (4, 8, 13, 26 or all) ending on the newest loaded day, and reads again by itself when a new load lands. Load the year's export once to build the history. Cycle counts come from the count lines the cycle count resolution tool already keeps.

Functional areas come from the warehouse process type and the side of the task the line holds (`relArea` in `assets/sap-export.js`): receiving 3040 in the GR zone, putaway 1010 (rack side), wave picking 2105, order picking 2101, PS/PN picking 2201 (source bin side), manual stock removal 2010, internal moves 3030, quality moves 3035, adjustments 9999 and similar. Type 1012 and the GI zone side of a pick are left out because they would count the same work twice.

Averages are per day worked (a date with at least 50 task events). Shifts are grouped as 6:00 to 14:59, 15:00 to 23:59 and overnight. Associates are the people who confirmed a task in the hour, counted without names; it is not the roster. A day far above an area's normal day (ten times the median and at least 500 tasks) is left out of that area's averages and named in the note at the foot of the page.

Access follows the `release` level of the person's user group; view is enough to see everything. Loading follows the Data upload level.

## System check

**Live page:** `https://nickwendel.github.io/ceva-tools/system-check/`

For admins. One page that tests the things that are not visible from the repository, and lists what to do next in order. It only reads.

- **Security rules:** `firestore.rules` lets an account read `rulesver/{id}` for one id only, and `RULES_VERSION` in [`assets/access.js`](assets/access.js) holds the same id. If the read is refused, the rules published in Firebase are older than the site. **Change both values together in every pull request that changes the rules.** It also tries one read per tool and names any that the database refuses.
- **People and user groups:** accounts with no group, accounts in a deleted group, access requests waiting, tools no group can open, and the level of every group on every tool.
- **Data loaded:** when each source file was last loaded, and the newest day each tool fed by the task export holds.
- **Size and database load:** how full each single-document data set is, and how many records the pages that read a whole collection bring in on every open.
- **Pull requests and outside libraries:** open pull requests in both repositories (read from GitHub), and whether this network reaches the libraries the pages load.
- **Copy the results** puts the whole result on the clipboard as text.

## Keeping database reads low

The Firebase project is on the free plan (50,000 document reads a day), so a page should not read a whole collection when it opens.

- **Putaway audit and Picking audit** open on the latest 31 days that have data, and read the audit results from the oldest of those days on (each result carries the day of its line in `dt`). **All**, or a day older than what is loaded, brings in everything.
- **Inventory differences** opens on the latest 45 days that have a difference, which covers the 7 and 30 day views. **All** brings in everything.
- **Inventory dashboard** reads audit results for the chosen range only.
- **Bin to bin move audit, Empty bin check, Inbound flow, Overtime tracker and Task release times** were built this way from the start (one document per date, or one read per visit).
- A new page should follow the same pattern: a date range or a newest-N query, and one document per date for results people enter.

## Data upload

**Live page:** `https://nickwendel.github.io/ceva-tools/data/`

Every SAP pull is the same warehouse task export, so it is loaded once for all tools.

- **Load:** a supervisor or admin selects **Load SAP export** on the Data upload page (or drags the file onto it). The page lists what each tool received from that file, and a table shows what each tool holds now, who loaded it and when.
- **Same result from inside a tool:** the load buttons in Warehouse transactions and Inventory differences run the same loader, so a file loaded anywhere updates every tool.
- **What is saved:** warehouse transactions gets one summary per confirmation date and the open task list; inventory differences gets the lines with a quantity difference, added to its running list. Loading the same days again refreshes them and does not double anything.
- **How it is built:** [`assets/sap-export.js`](assets/sap-export.js) reads the workbook once and holds each tool's parse and save step. `SapExport.loadAll(...)` runs them all and reports per tool. To feed another tool from the export, add its step there and to `loadAll`; no page needs its own upload code. It writes the same Firestore documents as before, so no rules change is needed.
- An older export layout without a difference quantity column still loads into warehouse transactions; the page says inventory differences was not updated.
- **Handling units:** when the export has the **Source Handling Unit** column (and **Dest. Handling Unit**, if SAP lists it), the handling unit is saved on every difference, putaway, pick, open task and quantity difference. Each tool shows it as an **HU** column in its lists, on its printed sheets and in its Excel export, and the search finds it. An inventory difference and a pick show the handling unit the stock came off; a putaway shows the one that was put away. An export without the column still loads, shows a blank HU, and never clears a handling unit that is already saved.

---

## Inventory cost

Unit cost and value (quantity times unit cost) in every inventory tool, from one cost file.

- **The file.** The customer's ABC classification report: one line per material, plant and storage location, with `Material Number` and `Unit Cost`. Load it on the Data upload page, or drop it on any tool that loads SAP exports; the loader tells it apart by its columns. One cost is kept per part number in `cost/current`. Where a part has more than one cost in the file the highest is kept, and a cost of zero is not a cost. A load adds to what is saved: a part the file names gets the file's cost, a part it does not name keeps the cost it had.
- **Matching.** Part numbers are matched without dashes, spaces or leading zeros, because the cost file writes `SM17C31-585` where SAP EWM writes `SM17C31585`.
- **Where it shows.** Inventory view (stock value, value per location, in the location window, the opportunity lists and the export), Inventory differences (value of each short and over pick, by bin, product, associate and day), Cycle count resolution (value of the difference by SKU and by variance), Cycle count requests (value of the difference on a request), Wall to wall (value of each variance, A2 value), HU consolidation (unit cost and the value sitting in partial handling units), the Inventory operations dashboard (stock value, value by stock type, the products holding the most value, cycle count and difference value) and Part number lookup (unit cost). Printed sheets for the floor carry no cost. The customer workbook from Cycle count resolution carries no cost.
- **Who sees it.** The "Inventory cost" line on the Access page: view shows cost, edit also loads the cost file. A group without it cannot read `cost/current`, and its pages look as they did before. Existing groups start at no access until an admin sets it; Admin always has it. Accounts with no group see cost only with the old supervisor or admin role.
- **Code.** `assets/cost.js` (`window.CevaCost`) reads the costs for a page; `parseCost` and `saveCost` in `assets/sap-export.js` load the file. The dashboard's stock value needs a stock export loaded after this change, because the loader now also keeps the quantity of every product.

## Inventory action tracker

**Live page:** `https://nickwendel.github.io/ceva-tools/action-tracker/`

The Inventory Action Tracker workbook as a shared page, so everyone works from one list instead of passing a file around. The Excel workbook is kept: the page exports to it and imports from it.

- **Actions:** number, category, action item, details, owner, frequency, priority, start and due date, status, percent complete, days left and notes, the same columns as the workbook's Action Tracker sheet. Search, filter by status, category and owner, and sort by any heading. Overdue dates are red.
- **Priority:** worked out by the page, so it moves on its own as dates pass and actions are updated. It starts from the importance set on the action (High 4, Medium 3, Low 2; none set counts as Medium, and a sub-action with none uses its main action's), then adds 2 when overdue, 1 when due within 7 days, 1 when blocked and 1 when behind schedule (the share of the start to due window that has passed is more than 25 points ahead of the percent complete), and takes off 1 when on hold or due more than 30 days out. 6 or more is Critical, 4 or 5 High, 3 Medium, 2 or less Low. A main action is never below its most urgent open sub-action, and closed actions have none. Pointing at a priority shows the reason.
- **Order to complete:** separate from the priority. The Order column is the order the open actions should be done in, set by hand: **Rank** adds an action to the end, the arrows move it earlier or later, and typing a position in the action moves it there and shifts the rest. Sorting by Order lists them in that order. When an action is completed or cancelled the ones after it move up. The Excel export has it as an Order column after Notes, and import reads that column back.
- **Sub-actions:** an action can sit under a main action and is numbered from it (2.1, 2.2). Open an action and choose **Sub-action of**, or use **Add sub-action** on a main action. **Group similar** looks for open main actions in the same category or with the same words in the action item and details, and offers them as groups; nothing changes until the ones to group are ticked and confirmed. Update log lines follow an action when its number changes. One level only, and a main action with sub-actions cannot be deleted until they are moved or deleted.
- **Totals:** total actions, not started, in progress, complete, on hold or blocked, overdue and overall percent complete, counted the same way as the workbook's summary row.
- **Updating:** a supervisor or admin selects an action to change it, or **New action** to add one. A line can be added to the update log while saving.
- **Update log:** date, action number, update and who made it, the workbook's Update Log sheet. **Add update** adds a line; select a line to correct it.
- **Export Excel:** downloads the tracker in the original workbook layout: logo, summary row with its formulas, colour rules, dropdowns, frozen panes and print setup, with the Action Tracker and Update Log sheets filled in. The export is built in the browser from the blank copy in [`templates/CEVA_Inventory_Action_Tracker.xlsx`](templates/CEVA_Inventory_Action_Tracker.xlsx), so to change the workbook's look, change that file. The sheets grow when there are more than 22 actions or 50 log lines. Sub-actions are written under their main action as 2.1 with an arrow before the name, and the Priority column holds the priority the page worked out.
- **Import Excel:** reads the workbook (or an export) back in. Actions are matched on their number: a number already in the tracker is overwritten with the workbook's row, new numbers are added, and nothing is removed. Log lines already present are skipped. A number like 2.1 is read as a sub-action of action 2. The importance set on an action is kept unless the Priority cell was changed in Excel. The page shows what it found before anything is saved.

**Roles.** Viewers see everything and can export. Supervisors and admins add and update actions and log lines and import. Admins delete and set the site name.

**Data.** `atrk/{id}` holds one action, `atrklog/{id}` one log line, `atrkcfg/settings` the site name. Publish [`firestore.rules`](firestore.rules) after merging, or saving and importing will be refused.

---

## Training documents

**Live page:** `https://nickwendel.github.io/ceva-tools/training-docs/`

The site's training library: work instructions, procedures, guides and other training material in one place, with every version kept.

- **Finding a document:** search by title, number, category or owner, or pick a category. The list shows the current version, when it was updated and by whom, and the review date. Sort by any heading.
- **Opening:** select a document to see its details and version history. PDFs and images open in a browser tab with **View**; every file can be saved with **Download**. A document can also be a link (for large files and video kept in SharePoint, OneDrive or Teams), which opens in a new tab.
- **Adding:** a supervisor or admin selects **Add document**, fills in the title, optional document number, category, owner, review date and description, and uploads a file or pastes a link. **Add several** takes many files at once: each becomes its own document, with the title, document number and category read from the file name (for example `WI LNV NC-0003 PUTAWAY.docx`) and shown for checking before anything is saved. A file whose number or title is already in the library is left unticked.
- **Updating:** open the document and select **Upload new version**. The new file or link becomes the current version with the next version number, and a note on what changed is required. Older versions stay in the history and can still be downloaded. **Edit details** changes the title, category and the other details without making a new version.
- **Review dates:** a document with a review date turns amber in its last 30 days and red once overdue, and both are counted at the top of the page.
- **Archive and delete (admins):** **Archive** takes a document out of the list and puts it under the **Archived** filter, where it can be restored. **Delete** removes the document and every version. An admin can also **Remove** an old version to free space.
- **Categories (admins):** the **Categories** button edits the list. It starts as Safety, Onboarding, Inbound and receiving, Putaway, Picking, Outbound and shipping, Inventory control, Quality, Equipment (PIT), SAP EWM and Other.

**Roles.** Viewers and users open and download. Supervisors and admins add documents, edit details and upload new versions. Admins archive, restore, delete and set the categories. Partner (NCI/Grief) accounts cannot see the library, in the page or in the rules.

**Files and limits.** Files are stored in the same Firestore database as the other tools, in pieces, so a file can be up to 20 MB. Larger files go in as a link. Program and web page files (`.exe`, `.js`, `.html` and similar) are refused. The free Firebase plan holds 1 GiB in total and allows 20,000 writes and 50,000 reads a day; a 10 MB file is 15 writes to upload and 15 reads to open (a 20 MB file, 30), so the library has room for a few hundred typical documents before old versions need removing. The files sit behind the sign-in; nothing uploaded is in this public repository.

**Data.** `tdocs/{id}` holds one document and a copy of its current version's details, `tdocs/{id}/vers/{verId}` one version (written once, never edited), `tdocs/{id}/vers/{verId}/chunks/{i}` the file in pieces, and `tdoccfg/settings` the category list. Publish [`firestore.rules`](firestore.rules) after merging, or the page will say the documents can't be read.

---

## Inventory differences

**Live page:** `https://nickwendel.github.io/ceva-tools/inventory-differences/`

Pulls the differences out of the SAP warehouse task export (the same layout used for every SAP pull, and the same file the transactions dashboard loads) and keeps them as a running list to work.

- **What a difference is:** a task line whose `Diff. Qty in Alt.Un` is not zero. Positive is a **short pick** (less confirmed than the task asked for), negative an **over pick** (more confirmed than asked).
- **Load:** a supervisor or admin selects **Load SAP export** (or drags the file onto the page). The page reads the tab with the task lines and adds its differences to the list. Nothing already on the list is removed, and loading the same days again does not double up: a difference is kept once, by warehouse task, product and bin, on its confirmation date.
- **Action list:** date, product, bin, asked and confirmed quantity, difference, associate, document and priority. Search, filter by priority, short or over and status, sort by any heading, and switch between the last 7 days, 30 days and everything.
- **Working a difference:** select a row to set its status (New, Recount, Researching, Ready to post, Closed), an owner and notes.
- **By bin, By product, By associate, By day:** counts and units short and over. Bins and products with three or more differences are marked **Repeat**; those are the likeliest to need a count.
- **Export action list:** downloads the filtered list as Excel. Columns A to I follow the Inventory Action Tracker (category, action item, details, owner, priority, status, notes).

**Columns used:** `Warehouse Task`, `Product`, `Source Storage Bin`, `Confirmation Date`, `Confirmation Time`, `Confirmed By`, `Diff. Qty in Alt.Un` (or `Diff. Qty in BUoM`), `Src Trgt Qty AUoM`, `Act Dest Qty Alt UoM`, plus `Warehouse Order`, `Document`, `Wave`, `Pull header ID`, `Whse Process Type`, `Whse Process Category Desc.` and `Activity Area` for the detail view. Columns are found by name, so their order does not matter.

**Priority.** P1 from 500 units, P2 from 50 units, otherwise P3. Admins change these under **Thresholds**.

**Roles.** Viewers see everything. Supervisors and admins load exports and work differences. Admins set thresholds.

**Data.** `invdays/{YYYY-MM-DD}` holds the differences confirmed on each date, `invact/{task|product|bin}` the action on each one, `invcfg/settings` the thresholds. Publish [`firestore.rules`](firestore.rules) after merging, or loading and saving will be refused.

---

## Inbound flow

**Live page:** `https://nickwendel.github.io/ceva-tools/inbound-flow/`

Follows a receipt from the dock to the bin, from the same SAP warehouse task export the other tools use. Load the export here, on the Data upload page or inside any tool that takes it. The Pallet and box labels tool is separate: it reads its own copy of the file in the browser and nothing here changes it.

- **Loads:** each goods receipt posting into the GR-ZONE is a load, named by its inbound delivery, with the part number, quantity, receiver and time, and a bar showing how many of its pallets are put away, on the way, at IQC01 or still waiting. Tiles show loads, pallets, pallets put away, the typical dock to stock time and loads on hold.
- **Pallets and putaway tasks:** every pallet (handling unit) with its putaway order and task, status, bin, who put it away and when, grouped by inbound delivery.
- **How a pallet is tied to its receipt:** seconds after the receipt the receiver splits it into pallets, and each pallet gets a putaway task (process type 1010 for the drop, 1012 for the pick-up out of the zone, joined on the handling unit; a sample pallet goes to IQC01 first). A pallet belongs to the latest receipt of the same part number posted before the pallet's task was created. Load the export again later and open tasks become confirmed ones.
- **Putaway audit:** each putaway saved for the Putaway audit carries the inbound delivery its pallet was received on (when the receipt is in the same file), so the audit list, sheet, search and Excel export show it and can be sorted by it. **Open in the putaway audit** on a load opens that tool on the delivery, and **Save this load's audit sheet** makes a one load sheet as a PDF.
- **Truck details:** the export has no carrier, trailer, door or purchase order, so they are typed on the load (Edit on the tool).
- **Problem inbound:** **Raise a non-conforming inbound** on a load opens the Non-conforming inbound tool with the delivery, part number and quantity filled in. While that issue is open the load shows as on hold.

**Roles.** View sees everything. Edit enters truck details. Loading an export follows the Data upload level.

**Data.** `inbdays/{YYYY-MM-DD}` holds the receipt, putaway and move lines created on each date, cut down to the columns used; `inbmeta/{YYYY-MM-DD}` holds the truck details typed that day. The page reads the days shown once per visit and does not listen to them, to keep database reads low. Publish [`firestore.rules`](firestore.rules) after merging, and give each user group a level for the tool on the Access page.

---

## Putaway audit

**Live page:** `https://nickwendel.github.io/ceva-tools/putaway-audit/`

Lists the putaways from the SAP warehouse task export so they can be audited on the floor, and tracks the errors found by associate. It is fed by the same load as the other tools: load the export on the Data upload page or inside any tool and this list updates.

- **What a putaway is:** confirmed stock that left the goods receipt zone (a source bin ending in `GR-ZONE`, such as `9010-GR-ZONE`) for another bin. SAP often lists the pick-up from the zone and the drop into the bin as two tasks in one warehouse order; they are joined on warehouse order, product and quantity into one line with the final bin. The associate is the person who confirmed the drop. Moves that stay inside the GR-ZONE, posting changes and open tasks are left out.
- **Putaway list:** date and time, associate, product, quantity, bin, warehouse order and task. Show the latest day, one chosen day, 7 days, 30 days or everything; search; filter by associate and audit result; sort by any heading.
- **Print audit sheet:** prints the list as filtered and sorted (landscape, CEVA document style) with an Error box and room to write what was found. A line with nothing marked counts as correct.
- **Entering results:** every putaway counts as Correct unless an error is entered against it, so only the errors need entering. Select a line, choose the error type (wrong bin, wrong quantity, wrong product, not found in bin, label or handling unit, damaged, other) and add notes. **Save and next** moves down the list. An error can be set back to Correct.
- **Close out:** once the errors from the audit sheets are entered, the Close out tab shows the errors entered for the chosen dates and how many putaways are not closed out yet. **Close out** records that the audit for those dates is finished and saves the lines with no error as Correct. A dialog first asks to confirm that every error has been entered, and the button stays off until the box is ticked.
- **Errors by associate:** putaways, correct, errors and error rate (errors out of all putaways shown) for each associate, plus errors by type. Select an associate to see their lines.
- **Export to Excel:** the filtered list with audit results, and a By associate tab.

**Columns used:** `Warehouse Task`, `Warehouse Order`, `Product`, `Source Storage Bin`, `Destination Bin`, `Confirmation Date`, `Confirmation Time`, `Confirmed By`, `Warehouse Task Status`, the quantity column, `Whse Process Type` and `Whse Process Category Desc.` or `Activity`.

**Roles.** Viewers see everything. Groups with Edit on the tool enter audit results and close out an audit; loading an export follows the Data upload level.

**Data.** `putdays/{YYYY-MM-DD}` holds the putaways confirmed on each date, `putaud/{task|product}` the audit result on each one. Loading adds to the list and never removes a line. Publish [`firestore.rules`](firestore.rules) after merging, or loading and saving will be refused.

---

## Picking audit

**Live page:** `https://nickwendel.github.io/ceva-tools/picking-audit/`

Lists the picks from the SAP warehouse task export so the pick locations can be audited on the floor, and tracks the errors found by associate. It works the same way as the Putaway audit and is fed by the same load: load the export on the Data upload page or inside any tool and this list updates.

- **What a pick is:** a confirmed stock removal task out of a storage bin, with the bin it was picked from and the associate who confirmed it. The drop into the goods issue zone (a second task with no source bin), the goods issue posting and open tasks are left out. When the quantity confirmed differs from the quantity asked, the quantity asked is shown beside it.
- **Two lists, two forms:** **Variances** lists the short picks and over picks (the quantity confirmed is not the quantity the task asked for) with the quantity asked, picked and the difference, plus any pick a variance was entered against by hand. **Correct bins** lists every other pick. Show the latest day, one chosen day, 7 days, 30 days or everything; search; filter by associate; sort by any heading (bin order by default, to walk the bins).
- **Printed forms:** on Correct bins, **Print correct bins form** prints the walk list with one Checked box per line and nothing to write. On Variances, **Print variance form** prints the short and over picks with room to write the quantity found in the bin and what was found, followed by a few blank lines for any other bin that does not match (landscape, CEVA document style).
- **Entering what was found:** select a line under Variances and enter the quantity found in the bin and notes. To record a variance on a pick that SAP shows as matching, select it under Correct bins (or **Enter a variance** on the Variances tab) and choose what was wrong (wrong bin, wrong quantity, wrong product, bin count off, label or handling unit, damaged, other). That line moves to Variances. **Save and next** moves down the list.
- **Close out:** once the variances from the forms are entered, the Close out tab shows the variances entered for the chosen dates and how many picks are not closed out yet. **Close out** records that the audit for those dates is finished and saves the lines with no variance as Correct. A dialog first asks to confirm that every variance has been entered, and the button stays off until the box is ticked.
- **Variances by associate:** picks, correct, variances and variance rate (variances out of all picks shown) for each associate, plus variances by kind (short pick, over pick, and the kinds entered by hand). Select an associate to see their lines.
- **Export to Excel:** every line with its audit result, quantity found and notes, and a By associate tab.

**Columns used:** `Warehouse Task`, `Warehouse Order`, `Product`, `Source Storage Bin`, `Destination Bin`, `Confirmation Date`, `Confirmation Time`, `Confirmed By`, `Warehouse Task Status`, the quantity columns, `Whse Process Type`, `Wave` and `Whse Process Category Desc.` or `Activity`.

**Roles.** Viewers see everything. Groups with Edit on the tool enter audit results and close out an audit; loading an export follows the Data upload level.

**Data.** `pickdays/{YYYY-MM-DD}` holds the picks confirmed on each date, `pickaud/{task|bin}` the audit result on each one. Loading adds to the list and never removes a line. Publish [`firestore.rules`](firestore.rules) after merging, or loading and saving will be refused.

## Bin to bin move audit

**Live page:** `https://nickwendel.github.io/ceva-tools/move-audit/`

Lists the moves from one bin to another from the SAP warehouse task export so the destination bins can be audited on the floor, and tracks the errors found by associate. It is fed by the same load as the Putaway audit and the Picking audit: load the export on the Data upload page or inside any tool and this list updates.

- **What a bin to bin move is:** a confirmed internal warehouse movement that took stock out of one bin and put it into a different one, with both bins, the handling unit and the associate who confirmed it into the destination bin. SAP can list a move as two lines with the same task number (one with the source bin, one with the destination bin); they are joined. Moves out of the goods receipt zone are putaways and stay in the Putaway audit. Moves that stay in one bin, lines with only one bin and open tasks are left out. SAP often names no product on a move of a whole handling unit, so those lines show the handling unit only.
- **Moves:** show the latest day, one chosen day, 7 days, 30 days or everything; search; filter by associate or by result; sort by any heading (destination bin order by default, to walk the bins).
- **Print audit sheet:** prints the list as shown (landscape, CEVA document style) with a Correct box per line and room to write the quantity found and what was found.
- **Entering what was found:** every move counts as correct unless an error is entered. Select a line and choose what was wrong (not in the destination bin, still in the source bin, wrong quantity, wrong product, label or handling unit, damaged, other), with the quantity found and notes. **Save and next** moves down the list.
- **Close out:** once the errors from the sheets are entered, the Close out tab shows the errors entered for the chosen dates and which dates are not closed out yet. **Close out** records that the audit for those dates is finished, after a dialog asks to confirm that every error has been entered.
- **Errors by associate:** moves, correct, errors and error rate (errors out of all moves shown) for each associate, plus errors by type. Select an associate to see their lines.
- **Export to Excel:** every line with its audit result, quantity found and notes, and a By associate tab.

**Roles.** Groups with View on the tool see everything. Groups with Edit enter audit results and close out an audit; loading an export follows the Data upload level. Existing groups start with no access to a new tool, so an admin sets the level on the Access page.

**Data.** `movedays/{YYYY-MM-DD}` holds the moves confirmed on each date. `moveaud/{YYYY-MM-DD}` holds the audit of that date in one document (the errors entered and who closed it out), so a close out is one save per date and the page reads one document per date. The page follows the latest 31 dates and brings in the rest only when asked. Publish [`firestore.rules`](firestore.rules) after merging, or loading and saving will be refused.

## Rewards board

**Live page:** `https://nickwendel.github.io/ceva-tools/rewards/`

A board that rewards people for taking part in the things that make the site better. It is not driven by productivity numbers: nothing is read from SAP or from the audit tools. Points come only from activities a supervisor logs.

- **Activities:** the starting list is 5S an area (10 points), Bin check (5), Safety Committee meeting (15), Employee Engagement meeting (10), Weekend support volunteering (25), Safety observation or near miss reported (10), Improvement idea submitted (10) and Trained or helped a teammate (10). Admins add, rename, re-point or retire activities on the Settings tab.
- **Log an activity:** choose the activity and the date, tick everyone who took part (a whole meeting can be logged at once) and add a note if wanted. A name that is not on the list can be typed in. Someone already logged for that activity on that date is skipped, so nobody is counted twice.
- **Leaderboard:** the top three on a podium, then everyone ranked with points, number of activities, what they took part in and badges. Show a week (Sunday to Saturday), a month, a year or everything; the date box picks which one. Select a row to see that person's entries.
- **Badges:** Regular (5 or more activities in the period), All-rounder (3 or more different kinds), Go-to person (the same activity 3 or more times) and Every week (at least one activity in each of the last 4 weeks).
- **Activity log:** every entry for the period, filtered by activity, with who logged it.
- **TV view:** only the podium and the top places, in large type, for a floor display. Esc or **Exit TV view** leaves it.
- **Export to Excel:** the standings and the activity log for the period showing.

**Roles.** View sees the board. Edit logs activities and can remove an entry they logged themselves. Full also removes any entry and changes the settings.

**Data.** `rewlog/{id}` holds one entry per person, activity and date, with the points it was worth when logged, so changing an activity's points later does not change the past. `rewcfg/settings` holds the activities and the list of names. Names are kept in Firestore, not in this repository. Publish [`firestore.rules`](firestore.rules) after merging and set each user group's level for **Rewards board** on the Access page; existing groups start at No access.

## Wall to wall inventory

**Live page:** `https://nickwendel.github.io/ceva-tools/wall-to-wall/`

Runs a full physical inventory of the building. The tool stands alone on purpose: it has its own file load (it does not use the Data upload page or `assets/sap-export.js`) and its own data, and it reads nothing from the other tools. It only shares the sign-in and the user groups.

**Set up (full access).** Load two SAP snapshots taken at the freeze: the **storage bin export** (one line per location, so empty locations are checked too) and the **stock export** (either layout: with the handling unit column, or one line per part number in a location). The handling unit list is recognised and not needed. The page shows the zones (one per aisle; locations outside an aisle are grouped by storage type), which can be ticked off, and how many count sheets there will be. Starting the count freezes the system quantities.

**Count lines and sheets.** A count line is one part number in one location, with every stock type and handling unit added together. A location SAP shows as empty is one line with no part number. A count sheet is a run of bays in one aisle, about 25, 40, 60 or 100 lines.

- **Control center:** locations counted, sheets complete, sheets out for counting, recounts needed, confirmed variance lines and net variance units; a board with one square per sheet coloured by status; progress by zone and by counter.
- **Count sheets:** filter by zone, status or name, tick sheets, assign them to a counter or team, and print count sheets or recount sheets. Printing marks a sheet as out for counting. With full access, **Remove from the count** takes the ticked or listed sheets out of a running count (for locations that are not physical); their counts are deleted and the totals are worked out again. At set up, locations outside the aisles and aisles 50 and up start unticked. The printed sheet is the cycle count sheet layout and is blind: location and part number, never the system quantity.
- **Entering counts:** open a sheet and type the count for each line. A count that matches is done. A count that differs needs a recount, and the recount is the final quantity. Stock found in an empty location is typed against that location; anything else found is added as its own line. Nothing is saved until **Save counts**, and a save that changes nothing writes nothing.
- **Variances:** every line needing a recount and every variance confirmed by a recount, largest first.
- **Non location counts (full access to move):** sheets for locations that are not physical (zones outside the aisles, and aisles 50 and up) can be moved out of a running count in one step. They are kept with everything entered on them, are left out of the control center, count sheets, variances, close out and Excel export, and can be moved back.
- **A2 stock:** load the current SAP stock export (it needs the Stock Type column) and every A2 (blocked) line, one part number in one location, is checked against the count. *Release in place*: the final count is at least what SAP shows there. *Found elsewhere*: the location was counted without it, or is not in the count, and a recount confirmed more of the same part number than SAP shows in another location; each over count is shared out once. Also: count differs, not found, waiting on the count, not in the count. Only final counts are used. Edit access loads the file; the A2 lines are saved for everyone and replaced on the next load. Export to Excel. Nothing is posted to SAP.
- **Close out (full access):** what is still open, first count accuracy, accuracy after recounts, net and absolute variance units by zone. Closing locks the counts; closing with open items needs a reason. A closed count can be reopened or deleted. One count is open at a time.
- **Export to Excel:** summary, by zone, count sheets, variances and every line.

**Access.** Tool key `w2w`. View sees everything. Edit assigns, prints and enters counts. Full also sets up a count, closes, reopens and deletes it.

**Data.** `w2w/{count}` holds the count and a short summary of every sheet; the control center is drawn from that one document. `w2w/{count}/sheets/{sheet}` holds a sheet's frozen SAP lines and the counts entered. Reads and saves are kept low: opening the page reads the count document; a sheet is read when it is opened, printed or listed in the variances, and again only after someone saved it; saving a sheet is two writes. `w2w/{count}/a2/current` holds the A2 lines of the latest stock export loaded on the A2 stock view; it is read once when that view opens. Stock and counts are kept in Firestore only, never in this repository.

## Pallet and box labels

`labels/` makes two labels for stock coming out of receiving, sized for the 4 inch wide Zebra ZD421: a 4 x 6 inch (or smaller 4 x 2 inch) label for each box and a small 4 x 2 (or 4 x 3) inch handling unit label to staple to the bottom right front corner of the pallet. It stands alone: it has its own file load, does not use the shared Data upload, and saves nothing in the database. The only thing it reads there is the saved part number report.

**Receipts.** Load the SAP warehouse task export that has the **Source Handling Unit** column. Every handling unit received into **9010-GR-ZONE** becomes one pallet, with its quantity and date. The receipt line itself carries no handling unit in the export, so the handling unit is taken from the putaway pick-up out of 9010-GR-ZONE (or from a move that ends there), one pallet per handling unit. Handling units that go through **IQC01** are included as well: a move that ends in IQC01, or a putaway out of IQC01. The list opens on the latest day in the file, and only that day is ticked automatically. Load the SAP stock export (one line per handling unit) as well and it fills in what the task export leaves out, by handling unit: the part number where the task line has none, the description, the unit and the goods receipt date. A part number that is still missing can be typed in.

**Entire warehouse.** Load the stock export and choose **Entire warehouse**: every handling unit on hand is one pallet, in bin order, with a filter by aisle or zone so the labels can be printed and walked one aisle at a time. **Stock now in 9010-GR-ZONE** lists only what sits in that bin in the stock export, which is the stock received and not yet put away.

**Least input.** Load the task export and the stock export together in one go. New receipts that have a part number are ticked already, the label sizes and the units per box typed for a part number are remembered in the browser, and pallets already printed are left out the next time (Show: Not printed yet; **Clear the printed list** starts over). Then press **Print**. With both labels on the same 4 x 2 stock, **Print all labels** sends each pallet label followed by its box labels in one job.

**Part number.** Both labels carry the part number. A pallet with no part number in the exports cannot be ticked or printed until the stock export fills it in or it is typed in the row.

- **Box label, 4 x 6:** CEVA logo, box number of the total, part number with barcode, description, quantity in the box, received date, inbound delivery when known, and the pallet handling unit with barcode.
- **Box label, 4 x 2 (alternate):** pick it under Box label size. CEVA logo, box number of the total, part number with a short barcode, quantity in the box, the pallet handling unit with the larger barcode, received date and description.
- **Pallet HU label, 4 x 2 or 4 x 3:** CEVA logo, handling unit with barcode, part number in large type beside it, part description, received date, quantity and box count.
- **Microsoft part number:** on every label when the part number has one. It comes from the customer part number report saved by the Part number lookup tool, the same report the Pick task labels use. A CUSTOMER_PN_REPORT file loaded with the exports is used for that visit instead and is not saved. Reading the saved report needs the published security rules (view on `labels` may read `partsmeta` and `partsdata`).
- **Part description:** on every label. It is read from the task export when that has a description column (any heading with "Description" other than the process category), and from the stock export otherwise.
- **Kitting station and color:** at the bottom of every label when the part number has one, as a band that reads KITTING STATION 2 GREEN. It is black with white words for the Zebra; tick **Station band in color** to fill it with the station's color for a color printer. On the 4 x 2 labels the handling unit barcode is a little shorter to make room. See [Kitting station color codes](#kitting-station-color-codes).

- **Printing:** **Print** opens the browser's print window with one page per label at the label's real size. Pick the ZD421, the matching paper size, margins none and scale 100. **Save a PDF instead** gives the same labels as a PDF to print at actual size. Barcodes are Code 128, with bars sized in whole printer dots at 203 dpi.

**Access.** Tool key `labels`. Any level (view, edit or full) opens the tool. The exports are read in the browser and nothing from them is saved. Edit or full also saves a kitting parts list loaded here.

**Source.** The page is built from the template kept with the test version (`build.js hosted`), so the test page and this one stay the same.

## Kitting station color codes

The kitting area has five CEVA delivery stations and each has one color, the same for Compute, Storage and Utility:

| Station | Color | Material delivered there |
|---|---|---|
| 1 | Blue | Heatsinks, motherboards, memory, processors, LGA carriers and clips, DC-SCM |
| 2 | Green | Cables |
| 3 | Yellow | Latches, card pop, ECAT |
| 4 | Red | Mechanical assemblies, brackets, covers and dummies |
| 5 | Orange | Power supplies, power boards, riser cards, chassis and fans |

Which station a part number goes to comes from the kitting parts list: a workbook with one line per stock line, a `Product` column and an `Assigned Color` column whose cells are filled with the station's color. Load it with **Load SAP exports** in Pallet and box labels or **Load files** in Pick task labels. The fill color is read by its hue (blue, green, yellow, red, orange); a color name or station number typed in the cell also counts. A part number with no fill has no station and its labels print as before.

An account with edit on either label tool saves the list for everyone in one document, `kitzones/current`, which each label page reads once per visit. Other accounts can still load the list and use it until the page is closed. Loading a newer list replaces the saved one. The code is in `assets/kit-zones.js`. Publish `firestore.rules` after merging so the saved list can be read.

## Pick task labels

**Live page:** `https://nickwendel.github.io/ceva-tools/pick-labels/`

`pick-labels/` prints one 4 x 6 inch label for each pick task of the day's pulls, sized for the 4 inch wide Zebra ZD421, in the same look as the pallet and box labels. There is no separate handling unit label.

**What to load.** Use **Load files** and pick the files together or one at a time:

- **Pulls export** (one line per pull: `Pull ID`, `Document`, `Document Type Description`, `Created On`). It says which pulls are the day's work. It has no part numbers, locations or quantities, so it cannot make a label on its own.
- **SAP warehouse task export** (the same file the other tools use). It has the pick lines: `Warehouse Order`, `Warehouse Task`, `Product`, `Source Storage Bin`, `Source Handling Unit`, `Src Trgt Qty AUoM`, `Document`, `Pull header ID` and the product description. A pick line is a stock removal task (process category 2) out of a storage bin; a task the export lists twice is kept once. Lines are matched to the pulls by `Document`.
- **SAP stock export** (`Storage Bin`, `Handling Unit`, `Product`, `Quantity`), for the pick and audit sheet. It says which handling units and how many pieces are in each pick location. Pull it just before the pick, because the pieces are only as current as the file. Without it the sheet still prints, with that column empty.
- **Customer part number report** (`CUSTOMER_PN_REPORT`), only when there is a newer one. See below.

With both files loaded the list shows the pick lines of the pulls in the Pulls export, and names the pulls that have no pick lines in the task export yet. With only the task export loaded, every pick in it is listed, opening on the latest day.

**Microsoft part number.** It is not in the SAP exports. The page reads it from the customer part number report that [Part number lookup](#part-number-lookup) keeps in the database (`partsmeta/current` and `partsdata`), by Lenovo part number, so it is there every day without loading anything. A newer report can be loaded here or in Part number lookup; either way it replaces the saved one for both tools (saving needs Edit on `parts`). If the account cannot save it, the report is still used on that computer until the page is closed. Filler values in the report (`NA`, `MSF-XXXXXX`) are not printed; the label shows a dash.

**The label.** What the picker needs first is biggest and on top: the Lenovo part number with a full width barcode and the description in bold 13 point type (made smaller only when it would not fit the width), then the handling unit with its barcode, then the location with the total units beside it. The page number (PAGE 3 OF 26) runs through the whole pull in location order. Under those: Microsoft part number, warehouse order and pull ID with small barcodes (the document number when a line has no pull ID) and the warehouse task. At the bottom are two boxes to write in, **CEVA QC initials** and **Lenovo QC initials**, for sign off. The header has the CEVA logo, the created date and time and page n of N for the warehouse order. Barcodes are Code 128, with bars sized in whole printer dots at 203 dpi.

**Printing.** Every line not printed yet is ticked. **Print** opens the browser's print window with one page per label at real size: pick the ZD421, paper size 4 x 6 in, margins none, scale 100. **Save a PDF instead** gives the same labels as a PDF. Printed pick tasks are remembered in the browser and left out next time (Show: Not printed yet; **Clear the printed list** starts over). Filters: pull, created date, open or confirmed tasks, and a search.

**Pick and audit sheet.** With **Pick sheet with the labels** ticked (it is by default), a pick and audit sheet comes out with the labels: Letter paper, landscape, black and white, one set of pages for each pull with a ticked label. It lists every pick of the pull in location order, including lines that are unticked or already printed, and its line number is the page number on that pick's label. Each line has the location with a box to write the location the material was actually taken from, the Lenovo part number and the handling unit to pick as barcodes, the description, Microsoft part number, kitting station, warehouse task and order, the units to pick with a box for the units picked, and every handling unit the stock export shows in that location with its pieces and a box for the count, so the picker audits the location while picking. The handling unit to pick is in bold, and another part number in the same location is named beside its handling unit. The header has the pull ID as a barcode and the foot has picked by, date, start and finish time and the CEVA QC and Lenovo QC initials. When printing, the labels go first and the sheet follows as a second print window once the first has closed: pick the office printer, Letter, landscape, margins none, scale 100. With **Save a PDF instead** the sheet is a second PDF. **Print the pick sheet only** gives the sheet without the labels. The sheet of the chosen line's pull shows above the list.

**Kitting station and color.** When the part number has a kitting station, a band across the bottom reads KITTING STATION 1 BLUE, so the delivery goes to the right station. It is black with white words for the Zebra; tick **Station band in color** to fill it with the station's color for a color printer. The two QC initials boxes are shorter on those labels to make room. See [Kitting station color codes](#kitting-station-color-codes).

**Access.** Tool key `picklabels`. Any level (view, edit or full) opens the tool. The pull, task and stock files are read in the browser and nothing from them is saved. The rules let view on `picklabels` read `partsmeta` and `partsdata`; publish `firestore.rules` after merging.

## Overtime tracker

**Live page:** `https://nickwendel.github.io/ceva-tools/overtime/`

Tracks overtime hours for each employee, week by week, for billing. It is fed by the Kronos **Overtime** export (CSV): a few header lines with the time period and the site, then one line per employee with the employee ID, the name and the overtime hours. An empty hours cell means no overtime.

- **Load Kronos export:** choose the file for one week. The page reads the week from the Time Period line, shows the week, the head count and the total hours, and saves after you confirm. The export must cover exactly 7 days.
- **No duplicates:** a week is stored once, under its start date. Loading the same week again replaces it and shows the change in hours first. An export that overlaps a different week already loaded is refused.
- **Week:** total hours, people with overtime, the average, the highest, the change from the week before, then totals by employer and the list of employees. Select a name to see all their weeks.
- **All weeks:** a bar for each week split by employer, and the list of weeks with who loaded each one.
- **By employee:** one line per employee ID with a column for each of the last 4, 8, 13 or 26 weeks, or every week loaded.
- **Employers and billing rates:** the export has no employer column, so people are grouped by the start of the employee ID. All digits is a CEVA employee; an ID that starts with letters is an agency badge, grouped by those letters. Someone with full access names each group and can set a rate per overtime hour, which adds amounts to every tab. Rates apply to every week, including the past.
- **Same name, two IDs:** the same name can appear under two employee IDs. The lines are never added together; each is marked so you can decide.
- **Export to Excel:** the week showing, the by employee list and the list of weeks.

**Access.** This tool holds pay data, so it is open to the **CEVA White Collar** group and admins only. The security rules check the group as well as the level, so another group cannot be given access from the Access page. View sees it, Edit also loads exports, Full also removes weeks and sets the rates.

**Data.** `otweeks/{week start}` holds one document per week with every line of the export. `otcfg/settings` holds the employer names and rates. The page reads the weeks once when it opens and keeps no listener open. Names and hours are kept in Firestore only, never in this repository. Publish [`firestore.rules`](firestore.rules) after merging and set the CEVA White Collar level for **Overtime tracker** on the Access page; it starts at No access.

## HU consolidation

**Live page:** `https://nickwendel.github.io/ceva-tools/consolidation/`

Shows, SKU by SKU, how to get the stock onto as few handling units (HUs) as possible. It is fed by the SAP stock export (stock by storage bin and handling unit), which is a different file from the warehouse task export. Load it with **Load stock export** on the page, or on the Data upload page; the shared loader tells the two files apart by their columns.

- **What a SKU is here:** a product in one stock type, so unrestricted, quality and blocked stock are never merged together. Stock with no handling unit, and HUs that hold more than one product or stock type, are left out.
- **Full HU quantity:** the export does not say how much a full HU holds, so it is worked out from the stock: the quantity most of the SKU's units sit at. HUs below it are partial. Select a SKU to set the full quantity by hand when the worked-out one is wrong; the plan is redone with it.
- **The plan:** largest first, each partial HU is merged into the first kept partial it still fits in without going over the full quantity. An HU is never split. The HUs merged away are the HUs freed.
- **List:** SKU, stock type, HUs now, full HU quantity, partial HUs, quantity in partials, HUs after and HUs freed, biggest opportunity first. Search; filter by status; sort by any heading. Choosing a storage type plans only the HUs in that storage type.
- **Status:** select a SKU to see every partial HU with its location and what to do with it, and mark the SKU Open, Consolidated or Leave as is, with notes. **Save and next** moves down the list. Consolidated holds only while the SKU keeps the same partial HUs: on the next load it drops off once they are gone, and opens again if they changed.
- **Print move sheet:** one line per HU to move (landscape, CEVA document style): the HU and its location, the HU and location it goes into, the quantity after, a Done box and room for notes.
- **Export to Excel:** a SKUs tab, a Moves tab and a Handling units tab.

**Columns used:** `Storage Bin`, `Handling Unit`, `Product`, `Quantity`, `Product Short Description`, `Stock Type`, `Storage Type` and `Goods Receipt Date`.

**Data.** `hucons/current` holds the SKUs on two or more HUs from the newest stock export (each load replaces it), `huconsst/{product|stock type}` the status of each SKU and any full quantity set by hand. The rules for both did not change when the tool moved from locations to SKUs.

## Inventory view

**Live page:** `https://nickwendel.github.io/ceva-tools/inventory-view/`

Shows what is in stock right now and where the opportunities are. It is a view of stock on hand only; it does not use transactions.

It is fed by three SAP exports (the third, the warehouse task export, is only needed for the pick heat map and for velocity), all read by the shared loader (use **Load export** on the page, or the Data upload page):

- **SAP storage bin export** (needed): one line per storage bin, with or without stock. Columns used: `Storage Bin`, `Storage Type`, `No. of HUs`, `Empty Storage Bin`, `Putaway Block`, `Stock Removal Block`, `Date of Last Movement`, `Date of First Putaway` and `Weight Used`.
- **SAP stock export** (optional, the file HU consolidation uses): adds the products, handling units and quantities in each location, and the search by product.

The eight views:

- **Overview:** how full each storage type, rack level and aisle is, and how long stock has been sitting (days since the last movement, and since the first putaway).
- **Empty bin check:** every location SAP shows as empty, in walk order (aisle, bay, level), to be checked on the floor each day. **Print check sheet** gives a tick box per location, grouped by aisle, and a table for the locations where stock was found; it follows the filters, so one aisle can be printed for one person. Back at the screen, **Stock found** records what was in a location and **Mark the shown as empty** confirms the rest in one go. Tiles and a bar per aisle show how far the check is. One check is kept per date, and Export to Excel includes it. Recording needs edit on Inventory view; view can read and print.
- **Warehouse map:** one block per aisle with a square per location, bays left to right and levels bottom to top. Colour by what is in it (one handling unit, two or more, stock with no handling unit, empty, blocked) or by days since the last movement. Find a product, handling unit or location and the rest of the map dims. Select a square for the detail. Floor, staging and work locations are listed under the map.
- **Opportunities:** each with a count, why it matters and the list behind it: empty locations ready to use, aisles less than half full, rack locations with more than one handling unit (links to HU consolidation), handling units outside the racks, stock not moved in more than 30, 60, 90 or 180 days, blocked locations, locations with stock but no handling unit, rack locations holding more than one product (needs the stock export) and rack locations never used.
- **Pick heat map** (needs the warehouse task export): picks per location over the last 30, 90 or 120 days on a map of the aisles, picks by rack level and aisle, the fast locations that sit above easy reach with the nearest quiet easy reach location, and easy reach stock with no picks. A location is fast when it is in the busiest fifth of the picked rack locations; the easy reach levels are chosen on the page.
- **Commodity and velocity** (needs the stock export, better with the task export): every part number in stock is given a commodity, and each commodity is ranked by picks and by the room it takes (class A is the first 80% of picks, B the next 15%, C the rest), with where it sits and a suggestion. The commodity is the Basic Name in the part number report loaded in Part number lookup; without it, the word the SAP description starts with.
- **SKU consolidation** (needs the stock export): every SKU sitting in more than one location and the moves that would put it into the fewest, on a map of the aisles (moves out, receives, stays), with a product search, a move map and the SKU list. It is worked out again with every stock export loaded and also shows as a line under Opportunities. SAP holds no capacity for a location, so the largest quantity of the SKU found in one location is taken as the amount known to fit: a move that fits ends at or below it, a move to check ends within the allowance chosen on the page (25% unless changed). Only rack locations holding one SKU and not blocked take part, stock stays in its storage area (storage types 1040 and 2010 count as one), stock types are not mixed and a location moves whole.
- **Clear an aisle:** pick an aisle and every location with stock in it is given an empty, unblocked rack location of the same storage type, on the same level when one exists, in the nearest aisle.
- **Locations:** every location, with search, filters and sorting.

**Export to Excel** gives storage types, aisles, one tab per opportunity, every location, the SKU consolidation moves and the SKUs in several locations.

**How it reads the file.** A location has stock when SAP does not mark it empty. A rack location is one named aisle-bay-level and position (`06-08-E1`, `HVP1-02-A2`); everything else is a floor, staging or work location. Days are counted to the day the storage bin export was loaded. The storage bin export carries no capacity (maximum weight, volume and handling units are blank in SAP), so the view shows whether a location is used, not how full it is.

**Data.** `invview/bins` holds the storage bins and `invview/stock` the stock lines; each load replaces the one before. `invview/picks` holds picks per location and per product for each of the last 120 days; every warehouse task export loaded adds to it, and a day loaded twice is not counted twice. The yearly task export is too large to read in a browser, so load it a month or two at a time. `emptychk/{date}` holds the Empty bin check of one date in a single document (an entry per location checked), and the page listens to the chosen date only. Access follows the `invview` level in a user group; loading follows Data upload.

## Cycle count requests

**Live page:** `https://nickwendel.github.io/ceva-tools/count-requests/`

A shared queue of requests for cycle counts. Anyone whose user group has access asks for a count; inventory control works the queue.

**Asking.** **New request** takes a reason, a priority (Standard, High, Urgent), an optional needed by date, a note, and up to 60 lines to count. A line is a part number, a storage bin, or both; a part number with no bin means every bin it is in. A Teams message or email can be pasted in whole: **Pull out the part numbers** turns the part numbers (and any storage bins) in it into lines, keeps the message as the note, and sets Urgent when it says ASAP or urgent. Rows copied from Excel can be pasted into the lines. The form warns when a part number or bin is already on an open request. Someone with edit access can enter a request for someone else and name who asked. Each request gets a number: `CR-1001`, `CR-1002`, and so on.

**Statuses.** Requested → Scheduled → Counted → Closed, or Cancelled. Setting a planned count date or the person it is assigned to makes a request Scheduled. It becomes Counted when every line has a result. Closing needs how it was resolved (no difference, recounted with no difference, stock found or moved, adjusted in SAP, could not count, other), and a reply can be left for the requester. The list shows how long each open request has been open.

**Locations and counts.** Every line of a request carries its locations. The tool reads the newest SAP stock export (the Inventory view's copy): a part number line gets a row for every bin holding that part number, a bin line a row for every part number in that bin, each with its system quantity. Someone with edit access opens the request, types the count for each location and saves; the difference shows as it is typed. Another bin (or part number) found during the count can be added on the line. A request is Counted when every location has a count.

**Locations only.** In **New request**, the kind of count can be set to **Locations only**. The request then lists storage bins and nothing else (typed, pasted from Excel, or every location between two bins of the storage bin export), up to 60 on a request. Its count sheet prints only the locations, each with blank lines and an Empty box: the counter goes to the location and writes down every part number in it and its quantity. Someone with edit access then opens the request and types in what was written, per location, or ticks "Nothing in the location". On Save the tool compares it with the system quantities of that bin and shows the issues: a quantity that differs, a system part that was not found, and a part found that the system does not show there (with the bins the system does have it in). The system side is not shown until the location is entered. Once entered, a location keeps the comparison made at that moment; a newer stock export does not change it. Recounts and the complete ticks work as on any request, and the Excel export has a "Kind of count" and an "Issue" column. Nothing in `firestore.rules` changed for this.

**Recounts.** A location whose count does not match the system quantity is marked "Recount needed". **Recount sheet** on the request (or **Recount sheets** for every open request on screen) prints only those locations. The recount is typed in beside the first count and becomes the physical quantity; a difference that is still there after the recount stands as the result.

**Saved counts.** Counts saved by the [Cycle count resolution](#cycle-count-resolution) tool for the same bin and part number, made after the request was sent, also fill a location (the newest count wins), unless that location was typed by hand. Counter names are never copied onto a request. The SAP count document number is not asked for or shown; it is left for a later SAP integration.

**Warehouse locations.** The tool also reads the SAP storage bin export (the Inventory view's copy). The new request form says when a bin is not a warehouse location, when the stock export does not show the part number in that bin, or when the part number is not in stock at all, and sheets carry each bin's storage type and whether it is blocked.

**Count sheets.** **Count sheet** on a request (or **Count sheets** for every open request on screen) makes one sheet per request with a table for each line listing its locations, plus a row for anything else found. It is a blind count, so system quantities are not printed. Needs edit access.

**Complete ticks.** Every line has two tick boxes, CEVA complete and Lenovo complete, saved with who ticked and when. Only the CEVA user groups (CEVA White Collar, CEVA Blue Collar) and the admins tick the CEVA box, and only the Lenovo user group ticks the Lenovo box; the page and the rules both check the group. A box can be ticked only once every location on its line has a count. The list shows how many lines each side has ticked.

**Save.** Nothing in a request's window is kept until Save is selected: counts, recounts, ticks, status, plan and reply all go in together. Closing the window with changes that are not saved asks once before discarding them. A request can be marked Counted or Closed only once every count is entered, and cancelling one needs a reason, which is kept on the request. The page still fills in saved counts from the Cycle count resolution tool on its own.

**Copy results** on a request copies the result as plain text, system against physical for each part number and location, for an email or a message.

**Who sees what.** Follows the `countreq` level in a user group. **View**: ask for counts, see the requests from your own user group, cancel your own request while it is still Requested. **Edit**: see and work every request. **Full**: also delete requests and set the list of reasons. So the customer's group gets view, and sees its own requests and their results but not CEVA's internal ones.

**Export Excel** downloads the requests on screen, one row per location, with the count, the recount and the difference.

**Data.** `ccreq/{id}` is one request, `ccreqcfg/counter` the last number given out and `ccreqcfg/settings` the reasons.

## Location count

**Live page:** `https://nickwendel.github.io/ceva-tools/location-count/`

A count that starts from the location, not from the part number. The counter is given locations and nothing else, writes down what is physically there, and the tool finds the issues.

- **Every location.** The list comes from the newest SAP storage bin export (the Inventory view's copy, loaded on Data upload), grouped by aisle: a rack location is aisle, bay, level and position, such as `06-12-C2`. Docks, staging, system locations and aisles 50 and up are listed last as "Other areas"; they can be printed and entered but are not in the totals at the top.
- **Count sheets.** Tick aisles on the Aisles view and select **Count sheets**, or print one aisle from the Locations view. A page holds two columns of locations, read down the left column and then the right: each location has an Empty box, a part number box and a quantity box. With one line per location (the default) a page holds 56 locations on the first page of an aisle and 62 on the others, so every location in the building is about 125 pages. "Lines per location" (1 to 4) gives each location more write-on lines and fewer locations per page. No part numbers and no system quantities are printed. "Leave out locations already entered" prints only what is still to count. Rows have a fixed height, so the page breaks are known: `sheetPages` in the page works out the rows per page for US Letter portrait.
- **Entering.** Open a location, type each part number found and its quantity, or tick "Nothing in the location". **Save and next location** moves to the next location in the aisle that is still to count; Enter does the same. Typing a whole storage bin in the search box and pressing Enter opens it from any aisle. The system side is not shown until the location is saved.
- **Issues.** On Save the location is compared with the SAP stock export loaded at that moment (stock types and handling units added together) and that system side is kept with the entry, so a later stock export does not change a result. Each difference is an issue: **Quantity differs**, **Not found in the location** (the system has it, the counter did not write it), **Not in the system here** (written down, but the system does not show it in that location; the bins where the system does have it are named). The Issues view lists them all. Load a fresh stock export before entering.
- **Excel export:** Issues, Locations (every location with its status) and Found (every part number written down).
- **Access** (the "Location count" line on the Access page): view sees everything; edit prints sheets, enters and clears a location, exports; full can also **Start over**, which removes every entry.
- **Storage.** `loccount/{aisle}`: one document per aisle holding a map of storage bin to what was found. The page listens to that collection (one read per aisle that has entries) and to `invview/bins` and `invview/stock`. `firestore.rules` gained the `loccount` block and lets groups with view on this tool read those two exports.

## Cycle count resolution

**Live page:** `https://nickwendel.github.io/ceva-tools/cycle-counts/`

Follows every cycle count from its first count to its end, so the accuracy and resolution figures are worked out from the counts themselves.

It is fed by the **SAP physical inventory export** with every status in it (counted, sent for recount, open and deleted documents), read by the shared loader (use **Load count export** on the page, or the Data upload page). The same load also updates the cycle counts on the Inventory operations dashboard. Columns used: `Physical Inventory Document`, `Storage Bin`, `Product`, `Product Short Description`, `Stock Type`, `Counter`, `Count Date`, `Count Time`, `Book Quantity`, `Counted Quantity`, `Difference Quantity` and `Physical Inventory Status`.

**Dates.** Every view and both exports follow the dates chosen at the top: the whole file, the last 7, 30 or 90 days in the file, a month, or any from and to dates. A count cycle belongs to the day of its first count.

The five views:

- **Summary:** first pass accuracy, how the first pass variances ended, the picture by month and the count lines in the file.
- **By SKU:** per product, the count cycles, first pass accuracy, variances, how many were cleared, and the book, counted, net and absolute quantities with a quantity accuracy.
- **First pass variances:** every cycle whose first count differed from book, with its recounts and outcome. Select a line for its history.
- **By counter** and **By aisle:** the same measures per counter, aisle and rack level.

**Export to Excel** gives the working file with every view. **Lenovo workbook** builds the CEVA branded file for the customer for the chosen dates: Summary, By SKU, By Aisle, Variances, All Counts and Definitions. It leaves out the counter names. Both need edit access on the tool.

**How it reads the file.** A count is a line with a counter and a count date; lines of one document for the same location, product and stock type are added up. A count cycle is a first count and the recounts that follow it: the chain carries on while SAP marks the count before as sent to recount (`RECO`). First pass accuracy is the cycles whose first count equals the book quantity. A cycle ends as matches book, variance stands (counted, difference not zero), recount not done, or deleted with variance (the document was deleted in SAP after a count that differed).

**Data.** The counts from every load are kept, so the history builds up over the year. `cchist/current` says what is saved and `cchist/{gen-i}` hold the lines, gzipped. A load reads what is saved and adds the file to it. A count is known by its document, location, product and stock type: one that is already saved is not added again, one whose status changed in SAP (open to counted, counted to recount or deleted) is brought up to date, and an older export loaded after a newer one does not undo it. A line repeated in every column inside one file is kept once. The Summary lists every load with how many lines were new. A year is about 26,000 lines and fills a third of one piece; there is room for eight pieces. The page shows counter names, so give a customer group the workbook, not access to the tool. Access follows the `cyclecount` level in a user group; loading follows Data upload.

## Part number lookup

**Live page:** `https://nickwendel.github.io/ceva-tools/parts/`

A searchable cross reference of part numbers, fed by the customer part number report exported from Lenovo's parts system (one line per Lenovo part number). It answers "what is this number?" from whichever number is on the label or the paperwork.

- **Search:** type or scan a Lenovo part number, a customer part number, a FRU or a manufacturer part number, or words from the part name. Numbers match with or without the dashes. An exact number comes first, then numbers that start with it. Enter (what a scanner sends) opens the part when one number matches and selects the box for the next scan.
- **Filters:** state (Released, In work or changing, Obsolete), kind of part, and only parts that have a customer part number.
- **One part:** select a row for the full details: every number it goes by, revision, state, kind, the other Lenovo part numbers under the same customer part number, where it is used, and the parts in the report that go into it. Numbers that are in the report are links.
- **Look up a list:** paste many numbers at once; each is matched exactly and the ones that are not in the report are flagged.
- **Export to Excel:** the list as filtered, or the result of a list lookup.
- **Link to a search:** the address keeps the search (`parts/#q=...`), so a link can be sent to someone.

**Loading the report.** Someone whose user group has Edit on this tool uses **Load part number report** or drags the Excel file onto the page. Each load replaces the one before. The file is not the SAP export, so it is not loaded on the Data upload page.

**Columns used:** `Lpart Number`, `Customer PN` and `Part Name` (needed), plus `FRU Part`, `MPart Number`, `Basic Name`, `Revision`, `State`, `Part Soft Type`, `Where Used` and `Last Modified On`. The other columns, including people's names and email addresses, are not saved. Customer part numbers that are fillers in the report (`NA`, `MSF-XXXXXX`, a spreadsheet formula) are shown in grey and are not searchable as customer part numbers.

**Data.** This repository is public, so the report is never committed. `partsmeta/current` says what is loaded (file, when, who, how many parts) and `partsdata/{gen-i}` holds the parts as gzipped JSON cut into pieces of up to 720 KB (about 23,000 parts fit in two pieces). A load writes new pieces, points `partsmeta/current` at them and then removes the old ones.

## Inventory operations dashboard

**Live page:** `https://nickwendel.github.io/ceva-tools/dashboard/`

One page that shows where inventory operations stand. It keeps almost nothing of its own: it reads what the other tools already hold and adds it up with the same rules each tool uses, so a number here matches the tool it links to.

- **Headline tiles:** stock on hand, cycle count accuracy, pick accuracy, putaway accuracy, open differences, HUs that can be freed, overdue actions, open warehouse tasks and tasks confirmed. Each tile links to its tool.
- **Date range:** 7, 30 or 90 days, counted back from today. It applies to the numbers kept by day (differences, audits, transactions). Stock on hand, cycle counts, HU consolidation and the action tracker show where things stand now.
- **Stock on hand:** from the SAP stock export, the same file HU consolidation uses, so one load fills both. Units, products, bins, handling units, lines with no HU, stock by stock type, by storage type and by age since goods receipt, shelf life, and the products on the most stock lines. The loader saves this summary as `snap` on `hucons/current`.
- **Cycle counts:** from the SAP physical inventory export, loaded on the Data upload page (the loader tells it apart by its columns). An item is a storage bin, product and stock type, and its result is its latest count, so a recount replaces the count before it. Open documents (status ACTI) are counted as open, not as counted. Location accuracy is items with no variance out of items counted; unit accuracy is 1 minus the absolute variance over the book quantity. Saved as `ccount/current`; each load replaces the one before.
- **Pick accuracy:** picks with no short or over pick and no audit variance, out of all picks from storage bins. **Putaway accuracy:** putaways with no audit error, out of all putaways from the GR-ZONE; a putaway nobody has audited counts as correct, so read it next to "Not closed out yet".
- **Access:** the `dashboard` level in a user group opens the page and the cycle counts. Every other part follows the group's level on the tool behind it (stock on hand follows HU consolidation), and says so when the group cannot see it.

