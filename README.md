# Money management

A one-screen money tracker: salary and additional income at the top, fixed costs as round icons, and what is left at the bottom.

## What it does

- **Add several fixed costs in a row.** "Add and next" keeps the popup open for the next one.
- **Fixed costs come back by themselves.** Turn on "Every month", or give a cost a number of months left. It counts down each month and stops after the final one. Every name stays in the dropdown.
- **Waiting or paid.** Every cost starts each month as Waiting. Tap its status to mark it Paid. "Left for" the month takes off only what is paid; "Left over estimate" shows what remains when everything is paid.
- **Your own order.** Drag an icon to another place, or onto another icon to switch places. On a phone, hold it first.
- **Groups.** Drag an icon onto another one and wait a moment, and the two become a group with a name. A group shows the total and the status of everything in it.
- **Food is a list.** Every line has a menu, a date and a price. The card shows the total of the month, and each line is on its date in the dashboard. The list starts empty every month.
- **Dashboard.** Money left after each payment, by month, week or day. Tap a date to see what was used, or add a payment on it.
- **Percent.** A donut chart on the dashboard: the income is 100%, every fixed cost is a part of it, and the rest is what is left. Tap a part, or its name, to bring it to the front. Tapping Food shows its menus in order, most used first, by money or by how often.
- **Your own types.** Add new ones in the dropdown, and edit or delete any line in it, for fixed costs, additional income and payments. Each type has a name, an icon (80 to choose from) and a background colour.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole app: layout, month logic, dashboard, icons and the small 3D particles. It loads no 3D library |
| `firebase.js` | Connects the app to Firestore |
| `firebase-config.js` | Which Firebase project to use. These values are public by design |
| `firestore.rules` | The database rules: open for the app's five lists, closed for everything else |

There is no build step. Open `index.html` through any web server.

## Use your own Firebase project

1. Create a project at https://console.firebase.google.com and add a web app.
2. Copy its config into `firebase-config.js`.
3. Create a **Firestore** database and paste in `firestore.rules`.

These rules have no lock: everyone who opens your website can see and change the numbers. Add a sign-in before you keep anything private in it.

Add `?fps` to the address to see how many frames a second the page gets on your screen.

## Credits

Icons: [Solar Bold Duotone](https://www.figma.com/community/file/1166831539721848736) by 480 Design, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Colours are changed, and the car is drawn to match.
