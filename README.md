# Tanzania Trip

Our family's trip planner: a guide that offers ideas for each day, a shared calendar we fill in together by voting, what's on now or next, and a map of where everyone is. Works offline once opened.

## Run it

```sh
npm install
npm run dev     # open the app while you work on it
npm test        # run the tests
npm run build   # make the version that goes online
npm run places  # bring in the newest research
npm run book    # print the guide book again, after changing its words or the research
```

Pushing to `main` puts the new version live at <https://tanzania-trip.pages.dev> in about a minute. Cloudflare Pages does this, and only if the tests pass: its build command is `npm test && npm run build`, and it serves `dist`.

Every other branch gets its own address, such as <https://preview.tanzania-trip.pages.dev> for `preview`. Those show the sample trip, never the family's, so changes can be tried there first.

## Where things are

| Folder | What's in it |
| --- | --- |
| `src/app` | The app frame and the list of pages (`pages.ts`) |
| `src/features` | `home`, `calendar` and `map` are the tabs. `guide` offers ideas for a place and a day, `route` has the places and dates, and `where` asks which place to show. `ideas`, `gluten`, `family` and `people` are the parts they use. The code calls a destination a `Stop`, a place an `Idea` and a line on the calendar a `Slot` |
| `src/components` | Parts shared by the pages, such as the form dialog |
| `src/state` | The trip itself: saving, changing and undoing |
| `src/shared` | Signing in and keeping everyone's phones the same |
| `src/data` | Data types, the sample trip and the photos |
| `src/lib` | Date and itinerary helpers |
| `src/styles` | Shared styles. Start with `tokens.css` |
| `research` | Everything we found out about each place, and where we read it |
| `scripts` | Turns the research into the app's places |
| `book` | The guide book: its words, its pages and the page that downloads it |
| `functions` | Runs on Cloudflare, not on the phone. It finds the picture a restaurant's own website offers |

## Common changes

- **Add a page:** make a folder in `src/features`, then add it to `src/app/pages.ts`. Give it a `tab` name to make it a tab.
- **Add a page's background photo:** follow the note in `src/data/photos.ts`. Stops pick up a photo by name.
- **A place's photo** is a link to Wikimedia Commons in the research. `isPlace` is false for a photo of something similar, and the app then says so. If a photo won't load, the card looks the same as one without a photo.
- **A restaurant's own picture:** open `/picture/<place>` to see what its website offers. If that's a real photo and not a logo, set `websitePicture` in the research. With internet, it then takes over from a photo of something similar. `usePicture.ts` decides which one to show.
- **Add or change a place, or what an area is like:** change it in `research/data`, then run `npm run places`. It makes `src/data/suggestions.json`, so never edit that. `research/BRIEF.md` explains each part.
- **A place got a new name:** put the old one in its `formerly` in the research. Plans saved under the old name then keep their details. A place that leaves the research is no longer suggested, but plans that have it keep its details too.
- **Which places a stop offers:** each place goes with the closest stop on our route, up to 110 km away, and never across the sea (`src/lib/nearby.ts`). The order is in `placesFor` in `src/lib/guide.ts`.
- **What the guide offers:** `src/lib/guide.ts` picks a different place for each open slot, that suits its time. `start` in the research says when something begins, such as 05:00 for the balloons, and is used until someone sets a time. It never puts forward somewhere with a known gluten problem, somewhere closed that month, or a restaurant more than 25 km away, and it leaves lunch open on a day trip. It doesn't affect votes.
- **Put a new place on the map:** the app looks it up once, or people tap its spot on the map. For places we use often, add a position to `src/data/places.ts`.
- **Pins on the map:** `icon` and `at` in the research. `rough` means only the street or area is known, so Directions go by name. Overlapping pins become a number (`src/lib/clusters.ts`). Tapping it goes closer, or opens a list if most of them are on the very same spot.
- **The plain map** (`outlineMap.json` and `towns.json` in `src/data`) comes from Natural Earth's public-domain data, simplified to about 1 km.
- **How a vote is decided** is in `src/lib/slots.ts`, with a test for each rule. A slot's time is voted on only if someone suggests another one. Then its place is, and the leader is settled once everyone has answered, or the day before.
- **Times** are stored as `15:00` and shown with `clock` from `src/lib/dates.ts`, which follows the device's own 12 or 24-hour setting.
- **The calendar page:** `CalendarBar` has the controls, `TimeGrid` shows one, three or seven days, and `TripGrid` the month. `useGridDrag.ts` handles dragging: at once with a mouse, after a short hold with a finger.
- **Adding and changing** both use `PlanCard`, with `Suggestions` for the ideas. `changeEntry` in `src/lib/slots.ts` decides whether a change just happens or goes to a vote. Places without research get `generalIdeas` from `src/data/suggestions.ts`.
- **Where the map opens:** `src/lib/expected.ts` works out where we should be from the calendar and the route, so it needs no signal. Without internet or saved streets, the map steps back to the plain map.
- **How stops and slots move together** when dates change is in `src/lib/moveRoute.ts`.
- **What you can do with one idea** (details, gluten check, suggest it for a day) is in `src/features/ideas/IdeaSheet.tsx`, which any page can open.
- **Gluten checks:** `src/lib/gluten.ts` has the levels. Research can only ever set `food` or `unsafe`. `kitchen` needs someone to ask about the fryer and prep area. Our own check counts first, then the newest research, even for a place saved before that changed.
- **Which place the app shows** is decided in `src/lib/here.ts`. Someone picks it or uses their location, which stays on their phone. During the trip a choice lasts for the day, then the app follows our dates.
- **Who's going:** everyone is, until they say they're not (`src/lib/coming.ts`).
- **Directions** open Google Maps through a plain link (`src/lib/googleMaps.ts`). That's free and needs no key.
- **Change who can see or edit what:** edit the rules in `supabase/schema.sql`, run `npm test`, then run the file in Supabase.

## The guide book

`/guide/` on the site makes a PDF of every researched place, to print or send to people. `npm run book` prints its pages, without the photos, to `public/guide`. The download page adds the photos in the reader's own browser and saves one file. That's because Wikimedia refuses to hand over this many photos to a build, but a browser can load them like any other page.

- **Change its words:** each region has a file in `book/content`, and `card.ts` is the gluten card. Price, hours, score, website and photo come from the research, unless an entry gives its own. Then run `npm run book`, which needs Chrome on your computer, and commit `public/guide` as well.
- **Add a place:** put it in its region's file. `npm run book` stops if the book and the research don't match, and says where. The app's tests don't check this, so the app can change without the book.
- **Change how it looks:** `book/layout` draws the pages, and `book/lib/paginate.ts` decides what fits on each. To see them while you work, run `npm run dev` and open `/book/index.html`.
- **Photos:** `book/download` loads them a few at a time and takes a break when Wikimedia asks for one. Where a photo can't be loaded, the page keeps a small sign.

## What's kept on the phone

The first visit saves the app, photos, fonts, suggestions and a plain map of Tanzania with roads, towns and lakes. Streets are saved as people look at them, for six months. After that, the internet is only needed for new streets, for finding a new idea on the map, and for sharing with the family.

## The shared trip

`supabase/schema.sql` sets up the database and its rules. `.env.production` says which database the site uses. Its key is public by design, and the rules decide who can do what.

- **Add someone:** in Supabase's SQL editor, run `insert into public.members (email) values ('name@example.com');`
- **Without signal:** changes wait on the phone (`src/shared/sync.ts`) and send once it's back online. If two people change the same item, the last change wins.
- **Without a database**, as with `npm run dev`, the app runs on one device only.

## Not done yet

- About two thirds of the places, mostly restaurants, only have a photo of something similar.
- A background photo for Arusha.
- Someone who speaks Swahili should check the gluten card in the guide book.
