# Tanzania Trip

Our family's trip planner: a map of places to vote on and where everyone is, and the plan for each day. Works offline once opened.

## Run it

```sh
npm install
npm run dev     # open the app while you work on it
npm test        # run the tests
npm run build   # make the version that goes online
```

Pushing to `main` puts the new version live at <https://tanzania-trip.pages.dev> in about a minute. Cloudflare Pages does this, and only if the tests pass: its build command is `npm test && npm run build`, and it serves `dist`.

## Where things are

| Folder | What's in it |
| --- | --- |
| `src/app` | The app frame and the list of pages (`tabs.ts`) |
| `src/features` | `places`, `plan`, `family` and `now` are the pages. `ideas`, `gluten`, `map` and `people` are the parts they use. The code calls a destination a `Stop` and a place an `Idea` |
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
- **Put a new place on the map:** the app looks it up once, or people tap its spot on the map. For places we use often, add a position to `src/data/places.ts`.
- **The plain map** (`outlineMap.json` and `towns.json` in `src/data`) comes from Natural Earth's public-domain data, simplified to about 1 km.
- **How stops, plans and meals move together** when dates change is in `src/lib/moveRoute.ts`.
- **What you can do with one idea** (details, add it to a day, mark it as visited) is in `src/features/ideas/IdeaSheet.tsx`, which any page can open.
- **How "Plan our days" decides** is in `src/lib/planDays.ts`, with a test for each rule.
- **Gluten checks:** `src/lib/gluten.ts` has the levels. Research can only ever set `food` or `unsafe`. `kitchen` needs someone to ask about the fryer and prep area.
- **Now** only shows from the day before the trip until it ends (`isShown` in `src/app/tabs.ts`).
- **Change who can see or edit what:** edit the rules in `supabase/schema.sql`, run `npm test`, then run the file in Supabase.

## What's kept on the phone

The first visit saves the app, photos, fonts, suggestions and a plain map of Tanzania with roads, towns and lakes. Streets are saved as people look at them, for six months. After that, the internet is only needed for new streets, for finding a new idea on the map, and for sharing with the family.

## The shared trip

`supabase/schema.sql` sets up the database and its rules. `.env.production` says which database the site uses. Its key is public by design, and the rules decide who can do what.

- **Add someone:** in Supabase's SQL editor, run `insert into public.members (email) values ('name@example.com');`
- **Without signal:** changes wait on the phone (`src/shared/sync.ts`) and send once it's back online. If two people change the same item, the last change wins.
- **Without a database**, as with `npm run dev`, the app runs on one device only.

## Not done yet

- A photo for Arusha.
