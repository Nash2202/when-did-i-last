# when-did-i-last
Keeps track of when you last did something, such as worm the dog, change a headlamp bulb etc.

- Tap **Done today** and it's stamped. Did it a while ago? Say roughly when, or pick the date.
- Type into the box to look something up. "wormed" finds "Worm the dog". If it's not there, add it.
- Tap a job to set how often it needs doing, add notes (bulb type, part number), or see every time you've done it.
- No set gap? After three goes it works out how often you normally do it, and says when it's been longer than usual.
- Installs to the home screen and works with no signal.
- Updates itself: it looks for a new version whenever it's opened and switches to it. If you're already in the middle of something, it asks first. The version date is at the bottom of the page.

## Good to know

- **On an iPhone, add it to the Home Screen before you put much in.** The Home Screen app keeps its own list, and Safari can delete a website's saved data if you don't visit for a week.
- Everything is saved on one device. **Copy a backup** gives you plain text to keep in your notes, and **Restore a backup** adds it back.
- It doesn't send reminders. It answers the question when you open it.

## Running it

It's one page of plain HTML, CSS and JavaScript with no build step.

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Run the tests with `npm test`.

To host it on GitHub Pages: **Settings > Pages > Deploy from a branch > main, / (root)**.

## Where things are

| File | What it does |
| --- | --- |
| `index.html` | The whole app. The date sums are in the script marked `logic`, and the suggested jobs are in `IDEAS` |
| `sw.js` | Offline support and updates |
| `test/` | Checks the date sums, name matching and backups |

The Special Gothic fonts are used under the SIL Open Font License (`fonts/OFL.txt`).
