# Tanzania Trip

Our family's trip planner: the route with ideas to vote on, the plan for each day, and a map of where everyone is. Works offline once opened.

## Run it

```sh
npm install
npm run dev     # open the app while you work on it
npm test        # run the tests
npm run build   # make the version that goes online
```

Pushing to `main` tests the app and publishes it to GitHub Pages. Turn that on once, under Settings > Pages > Source > GitHub Actions.

## Where things are

| Folder | What's in it |
| --- | --- |
| `src/app` | The app frame and the list of pages (`tabs.ts`) |
| `src/features` | One folder per page, plus `ideas` (lists and voting) and `people` (who is voting) |
| `src/components` | Parts shared by the pages, such as the form dialog |
| `src/state` | The trip itself: saving, changing and undoing |
| `src/data` | Data types, the sample trip and the photos |
| `src/lib` | Date and itinerary helpers |
| `src/styles` | Shared styles. Start with `tokens.css` |

## Common changes

- **Add a page:** make a folder in `src/features`, then add it to `src/app/tabs.ts`.
- **Add a photo:** follow the note in `src/data/photos.ts`. Stops pick up a photo by name.
- **Add researched suggestions:** add them to `src/data/suggestions.ts`.
- **Put a new place on the map:** add its position to `src/data/places.ts`.
- **Share the trip between phones:** write another `TripStorage` (`src/state/tripStorage.ts`) that uses a shared database. It will also need a way to receive other people's changes.

## Not done yet

- Changes are saved on one device only, and people pick their own name. Next: sign-in by email code and live sharing.
- A photo for Arusha.
