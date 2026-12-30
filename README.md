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
| `src/shared` | Signing in and keeping everyone's phones the same |
| `src/data` | Data types, the sample trip and the photos |
| `src/lib` | Date and itinerary helpers |
| `src/styles` | Shared styles. Start with `tokens.css` |

## Common changes

- **Add a page:** make a folder in `src/features`, then add it to `src/app/tabs.ts`.
- **Add a photo:** follow the note in `src/data/photos.ts`. Stops pick up a photo by name.
- **Add researched suggestions:** add them to `src/data/suggestions.ts`.
- **Put a new place on the map:** add its position to `src/data/places.ts`.
- **Change who can see or edit what:** edit the rules in `supabase/schema.sql`, run `npm test`, then run the file in Supabase.

## The shared trip

`supabase/schema.sql` sets up the database and its rules. `.env.production` says which database the site uses. Its key is public by design, and the rules decide who can do what.

- **Add someone:** in Supabase's SQL editor, run `insert into public.members (email) values ('name@example.com');`
- **Without signal:** changes wait on the phone (`src/shared/sync.ts`) and send once it's back online. If two people change the same item, the last change wins.
- **Without a database**, as with `npm run dev`, the app runs on one device only.

## Not done yet

- A photo for Arusha.
