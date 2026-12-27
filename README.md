# Money management

A one-screen money tracker: salary and additional income at the top, fixed costs as round icons, and what is left at the bottom.

**Live site:** https://lordaudiez.github.io/money-management/

## What it does

- **Fixed costs come back by themselves.** Turn on "Every month", or give a cost a number of months left. It counts down each month and stops after the final one. Every name stays in the dropdown.
- **Dashboard.** Money left after each payment, by month, week or day. Tap a date to see what was used, or add a payment on it.
- **Names can be changed or deleted**, for fixed costs, additional income and payments.
- **Private.** You sign in with Google. Firebase keeps the numbers, and its rules refuse everyone except the owner.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole app: layout, month logic, dashboard and 3D background |
| `firebase.js` | Google sign-in and saving to Firestore |
| `firebase-config.js` | Which Firebase project to use. These values are public by design |
| `firestore.rules` | The database rules. Put the owner's email in place of `OWNER_EMAIL` before using them |

There is no build step. Open `index.html` through any web server.

## Use your own Firebase project

1. Create a project at https://console.firebase.google.com and add a web app.
2. Copy its config into `firebase-config.js`.
3. Turn on **Authentication > Google**, and add your site's address under **Settings > Authorized domains**.
4. Create a **Firestore** database and paste in `firestore.rules` with your email.
