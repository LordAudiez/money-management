# Money management

A one-screen money tracker: salary and additional income at the top, fixed costs as round icons, and what is left at the bottom.

**Live site:** https://lordaudiez.github.io/money-management/

## What it does

- **Add several fixed costs in a row.** "Add and next" keeps the popup open for the next one.
- **Fixed costs come back by themselves.** Turn on "Every month", or give a cost a number of months left. It counts down each month and stops after the final one. Every name stays in the dropdown.
- **Waiting or paid.** Every cost starts each month as Waiting. Tap its status to mark it Paid. "Left for" the month takes off only what is paid; "Left over estimate" shows what remains when everything is paid.
- **Groups.** Drag one icon onto another to make a group, then name it. Drag more icons in, or out again. On a phone, hold an icon first. A group shows the total and the status of everything in it.
- **Dashboard.** Money left after each payment, by month, week or day. Tap a date to see what was used, or add a payment on it.
- **Your own types.** Add new ones in the dropdown, and edit or delete any line in it, for fixed costs, additional income and payments. Each type has a name, an icon (80 to choose from) and a background colour.
- **Private, with no sign-in.** You open your own private link once on each device. Firebase keeps the numbers, and its rules refuse everyone who does not have that link.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole app: layout, month logic, dashboard, icons and the small 3D particles. It loads no 3D library |
| `firebase.js` | Opens the private link and saves to Firestore |
| `firebase-config.js` | Which Firebase project to use. These values are public by design |
| `firestore.rules` | The database rules. Put the hash of your link's code in place of `LINK_HASH` before using them |

There is no build step. Open `index.html` through any web server.

## Use your own Firebase project

1. Create a project at https://console.firebase.google.com and add a web app.
2. Copy its config into `firebase-config.js`.
3. Make a secret code and its hash. Paste this in the browser console on any https page:

   ```js
   const code = crypto.randomUUID().replaceAll('-', '');
   const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code));
   console.log({ code, hash: [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('') });
   ```
4. Create a **Firestore** database and paste in `firestore.rules`, with the hash in place of `LINK_HASH`.
5. Open `https://<your site>/#key=<code>` once on each device. Anyone who has this link can see and change the numbers, so keep it secret and never put it in the repository.

Add `?fps` to the address to see how many frames a second the page gets on your screen.

## Credits

Icons: [Solar Bold Duotone](https://www.figma.com/community/file/1166831539721848736) by 480 Design, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Colours are changed, and the car is drawn to match.
