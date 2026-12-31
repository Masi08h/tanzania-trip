"""Keeps the research tidy: checks every place, writes the pages people read, and saves it all to GitHub.

  python3 research/save.py log  <who> "What I'm doing now" "The reason"      <who> is a section, or an id in data/team.json
  python3 research/save.py add  <section> <file.json> "What I just finished" "The reason" <who>
                                                   <who> only if it isn't the section's own researcher
  python3 research/save.py show <section>          What's saved so far, and what's left
  python3 research/save.py state <who> <state>     waiting, working, checking, finished or stopped
  python3 research/save.py join <id> <boss> "Job"  Adds someone to the team, under their boss
  python3 research/save.py drop <section> "Name"   Removes a place listed twice under different names
  python3 research/save.py spot <code> <lat,lng>  Turns a Google map code, like R5QW+2F, into an exact position
  python3 research/save.py push                    Sends anything not on GitHub yet

BRIEF.md explains what goes in the file. Everyone can run this at once: it takes turns by itself.
"""
import fcntl
import hashlib
import json
import re
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path
from urllib.parse import quote, unquote, urlparse
from zoneinfo import ZoneInfo

HERE = Path(__file__).resolve().parent
DATA = HERE / 'data'
LOG = DATA / 'activity.jsonl'
TEAM = DATA / 'team.json'
LOCK = Path('/tmp/tanzania-research.lock')
LAST_PUSH = Path('/tmp/tanzania-research.pushed')
ZONE = ZoneInfo('America/Edmonton')
COORDINATOR = 'coordinator'
# Short enough to read at a glance on the live page.
LONGEST = {'what': 80, 'why': 130}
# This folder is public, so nothing in it may be about the people going.
PRIVATE = re.compile(r"\b(our|the) family\b|\bfamily's\b|\bfamily member|\b(one|a) (traveller|person|of us)\b[^.]*\b(sick|gluten|celiac|allerg)", re.I)
ORDER = ['arusha-kilimanjaro', 'northern-parks', 'stone-town', 'zanzibar-beaches', 'dar-coast', 'southern-parks', 'islands-south', 'west-lake-victoria']
STATES = {'waiting': 'Waiting', 'working': '**Working**', 'checking': 'Being checked', 'finished': 'Finished', 'stopped': 'Stopped'}
# How far the gluten evidence goes, best first. None of them is a promise: only the kitchen can give that.
DEGREES = {'reports': 'Good reports', 'menu': 'Gluten-free menu', 'tag': 'Only a mention', 'nothing': 'Nothing found', 'risk': 'Flour risk'}
KINDS = {'food': 'Places to eat', 'todo': 'Things to do'}
ICONS = ['food', 'coffee', 'park', 'boat', 'wildlife', 'balloon', 'shop', 'view', 'info', 'leaf', 'beach', 'walk', 'mountain', 'todo']
PARTS = ['morning', 'afternoon', 'evening']
GLUTEN = {'food': 'Has gluten-free food, kitchen not confirmed', 'unsafe': '**Not safe**', 'none': 'Nothing found'}
# Tanzania, with a little sea around it.
LAT, LNG = (-12.0, -0.8), (29.0, 41.0)
# What an agent decided about a place, and how the log words it.
DECISIONS = {'kept': 'Kept', 'maybe': 'Still checking', 'left': 'Left out'}
# Saving often matters more than a tidy history, but not every few seconds.
PUSH_EVERY = 60


def now():
    return datetime.now(ZONE)


def clock(at):
    return f"{at.strftime('%a')} {at.day} {at.strftime('%b')}, {at.strftime('%I:%M %p').lstrip('0')}"


def load(section):
    return json.loads((DATA / f'{section}.json').read_text())


def store(section, data):
    (DATA / f'{section}.json').write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n')


def team():
    """Everyone but the coordinator: who they answer to and what they do. Section researchers are on it too."""
    return json.loads(TEAM.read_text()) if TEAM.exists() else {}


def update_member(who, **changes):
    everyone = team()
    everyone[who] = {**everyone.get(who, {}), **changes}
    TEAM.write_text(json.dumps(everyone, ensure_ascii=False, indent=1) + '\n')


def key(item):
    return re.sub(r'[^a-z0-9]+', ' ', item['name'].lower()).strip()


def site(url):
    return urlparse(url).netloc.lower().removeprefix('www.')


def is_link(value):
    return isinstance(value, str) and re.match(r'https?://[^\s]+\.[^\s]+', value) is not None


def commons_copy(page, width=960):
    """Where Wikimedia Commons keeps a smaller copy of the photo on a File: page."""
    file = unquote(page.split('/wiki/File:')[-1]).replace(' ', '_')
    digest = hashlib.md5(file.encode()).hexdigest()
    return f'https://upload.wikimedia.org/wikipedia/commons/thumb/{digest[0]}/{digest[:2]}/{quote(file)}/{width}px-{quote(file)}'


def photo_problems(photo):
    """The app shows photos by link, so a wrong address or a missing credit would only show up on someone's phone."""
    page, credit = photo.get('page') or '', photo.get('credit') or ''
    found = []
    if not re.match(r'https://commons\.wikimedia\.org/wiki/File:.+\.(jpe?g|png)$', page, re.I):
        found.append('photo.page must be its File: page on commons.wikimedia.org, for a jpg or png')
    elif not page.isascii():
        found.append(f'photo.page needs its accents written the way web addresses write them, like {quote(page, safe=":/()_,.-")}')
    elif unquote(photo.get('link') or '') != unquote(commons_copy(page)):
        found.append(f'photo.link must be {commons_copy(page)}')
    if not re.search(r'\S, (CC BY(-SA)? \d|CC0|Public domain)', credit, re.I) or re.search(r'\b(NC|ND)\b', credit):
        found.append('photo.credit must read "Author, CC BY-SA 4.0, Wikimedia Commons", with a licence that lets us use it')
    if not (photo.get('shows') and len(photo['shows']) <= 90) or not isinstance(photo.get('isPlace'), bool):
        found.append('photo needs "shows" (up to 90 characters) and "isPlace" (true or false)')
    return found


def well_liked(place):
    """A strong score from plenty of people. Sights get a little more room than restaurants, because there is only one of each."""
    rating = place.get('rating') or {}
    score, count = rating.get('score') or 0, rating.get('count') or 0
    if place.get('kind') == 'todo' and score >= 4 and count >= 50:
        return True
    return (score >= 4.2 and count >= 100) or (score >= 4.5 and count >= 30)


def problems(place, areas):
    """Everything wrong with a place, in words that say how to fix it."""
    found = []
    text = lambda name, most: isinstance(place.get(name), str) and 0 < len(place[name].strip()) <= most
    if not text('name', 80):
        return ['needs a name of up to 80 characters']
    if place.get('area') not in areas:
        found.append(f"area must be one of: {', '.join(areas)}")
    if place.get('kind') not in KINDS:
        found.append('kind must be "food" or "todo"')
    if place.get('icon') not in ICONS:
        found.append(f"icon must be one of: {', '.join(ICONS)}")
    for name, most, hint in (('what', 170, 'what it is, in your own words'), ('why', 220, 'why it made the list'), ('mayJune', 220, 'what to expect in May and June'), ('price', 90, 'or "Not found"')):
        if not text(name, most):
            found.append(f'{name} is missing or over {most} characters ({hint})')
    at = place.get('at')
    if not (isinstance(at, list) and len(at) == 2 and all(isinstance(n, (int, float)) for n in at) and LAT[0] <= at[0] <= LAT[1] and LNG[0] <= at[1] <= LNG[1]):
        found.append('at must be [latitude, longitude] inside Tanzania')
    if not isinstance(place.get('rough'), bool):
        found.append('rough must be true (only the street or area is known) or false (a source gave the exact spot)')
    if not (isinstance(place.get('sure'), list) and place['sure']):
        found.append('sure must list at least one thing a source confirms')
    if not isinstance(place.get('unsure'), list):
        found.append('unsure must be a list, empty only if nothing is a guess')
    sources = place.get('sources')
    least = 1 if well_liked(place) else 2
    if not (isinstance(sources, list) and len(sources) >= least and all(isinstance(s, dict) and is_link(s.get('url')) and s.get('shows') for s in sources)):
        found.append('sources needs at least two, each with a url and what it "shows". One is enough with a strong rating: see the bar in BRIEF.md')
    elif is_link(place.get('website')) and all(site(s['url']) == site(place['website']) for s in sources):
        found.append("at least one source has to be someone other than the place itself")
    if place.get('kind') == 'food':
        gluten = place.get('gluten') or {}
        if gluten.get('level') not in GLUTEN:
            found.append('gluten.level must be "food", "unsafe" or "none"')
        elif gluten['level'] != 'none' and not (gluten.get('note') and is_link(gluten.get('source'))):
            found.append('gluten needs a note and a source link, unless nothing was found')
        if gluten.get('degree') and gluten['degree'] not in DEGREES:
            found.append(f"gluten.degree must be one of: {', '.join(DEGREES)}")
        elif gluten.get('degree') in ('reports', 'menu', 'risk') and not (gluten.get('note') and is_link(gluten.get('source'))):
            found.append(f"gluten.degree {gluten['degree']} needs a note and a source link")
    if place.get('best') and not (isinstance(place['best'], list) and set(place['best']) <= set(PARTS)):
        found.append(f"best can only hold: {', '.join(PARTS)}")
    if place.get('start') and not re.fullmatch(r'\d\d:\d\d', place['start']):
        found.append('start must look like 06:30')
    if place.get('website') and not is_link(place['website']):
        found.append('website must be a full link')
    if place.get('websitePicture') and not place.get('website'):
        found.append('websitePicture needs a website')
    if place.get('photo'):
        found += photo_problems(place['photo'])
    if PRIVATE.search(json.dumps(place, ensure_ascii=False)):
        found.append('leave out who is travelling: this folder is public')
    for name in ('what', 'why', 'mayJune', 'caution'):
        for quote in re.findall(r'["“]([^"”]+)["”]', place.get(name) or ''):
            if len(quote.split()) > 8:
                found.append(f'{name} quotes too much. Use your own words')
    return found


def merge(old, new):
    """Updates items with the same name, and adds the rest."""
    by_key = {key(item): item for item in old}
    for item in new:
        by_key[key(item)] = {**by_key.get(key(item), {}), **item}
    return list(by_key.values())


def topped_up(old, new):
    """`more` adds to a place's lists instead of replacing them, and `settled` drops doubts that are cleared up."""
    more = new.get('more') or {}
    whole = {**old, **{name: value for name, value in new.items() if name != 'more'}}
    for name in ('sure', 'unsure', 'sources'):
        whole[name] = whole.get(name, []) + [item for item in more.get(name, []) if item not in whole.get(name, [])]
    whole['unsure'] = [item for item in whole['unsure'] if item not in more.get('settled', [])]
    return whole


def link(source):
    when = f", {source['date']}" if source.get('date') else ''
    return f"[{site(source['url'])}]({source['url']}) ({source['shows']}{when})"


def spot(code, near):
    """Reads a Google map code (a Plus Code). A short one needs a rough "lat,lng" within about 50 km."""
    digits = '23456789CFGHJMPQRVWX'
    code = code.upper().split()[0]
    head, tail = code.split('+')
    lat, lng = map(float, near.split(','))
    sizes = [20, 1, 0.05, 0.0025, 0.000125]
    missing = (8 - len(head)) // 2
    # The missing first digits come from the rough position.
    south, west = lat + 90, lng + 180
    values = [(south // size % 20, west // size % 20) for size in sizes[:missing]]
    pairs = (head + tail)[:10 - missing * 2]
    values += [(digits.index(pairs[i]), digits.index(pairs[i + 1])) for i in range(0, len(pairs), 2)]
    found = [sum(value[axis] * size for value, size in zip(values, sizes)) + sizes[-1] / 2 for axis in (0, 1)]
    if missing:
        step = sizes[missing - 1]
        for axis, rough in enumerate((south, west)):
            if found[axis] - rough > step / 2:
                found[axis] -= step
            elif rough - found[axis] > step / 2:
                found[axis] += step
    return [round(found[0] - 90, 6), round(found[1] - 180, 6)]


def place_lines(place):
    title = place['name'] + (' · splurge' if place.get('splurge') else '')
    lines = [f'#### {title}', '', place['what'], '']
    photo = place.get('photo')
    if photo:
        label = '' if photo.get('isPlace') else ' (a stand-in, not this place)'
        lines += [f'![{photo["shows"]}]({photo["link"]})', '', f'<sub>{photo["shows"]}{label}. [{photo["credit"]}]({photo["page"]})</sub>', '']
    rating = place.get('rating')
    details = [
        ('Why it made the list', place['why']),
        ('May and June', place['mayJune']),
        ('Careful', place.get('caution')),
        ('Hours', place.get('hours')),
        ('Price', place['price']),
        ('Reviews', rating and f"{rating['score']} from {rating['count']} on {rating['where']}"),
        ('Gluten evidence', DEGREES.get((place.get('gluten') or {}).get('degree'))),
        ('Gluten', place.get('gluten') and GLUTEN[place['gluten']['level']] + (f". {place['gluten']['note']} [Source]({place['gluten']['source']})" if place['gluten'].get('note') and place['gluten'].get('source') else '')),
        ('Sure of', '; '.join(place['sure'])),
        ('Not sure of', '; '.join(place['unsure'])),
        ('Website', place.get('website')),
        ('Sources', ', '.join(map(link, place['sources']))),
        ('Checked', place.get('checked')),
    ]
    return lines + [f'- **{name}:** {value}' for name, value in details if value] + ['']


def section_page(data):
    lines = [f"# {data['title']}", '', f"{data['covers']}. Back to [all sections and live progress](README.md).", '']
    for area in data['areas']:
        places = [place for place in data['places'] if place['area'] == area['name']]
        lines += [f"## {area['name']}", '']
        if area.get('about'):
            lines += [area['about'], '']
        lines += [f'- {tip}' for tip in area.get('tips', [])] + ([''] if area.get('tips') else [])
        if area.get('sources'):
            lines += ['Sources: ' + ', '.join(map(link, area['sources'])), '']
        lines += [f"*{ {'todo': 'Not started yet', 'working': 'Still going', 'done': 'Done'}[area.get('state', 'todo')] }{'. ' + area['note'] if area.get('note') else ''}*", '']
        for kind, heading in KINDS.items():
            some = [place for place in places if place['kind'] == kind]
            if some:
                lines += [f'### {heading}', '']
                for place in some:
                    lines += place_lines(place)
    if data['leftOut']:
        lines += ['## Left out', '', '| Place | Area | Why |', '|---|---|---|']
        lines += [f"| {item['name']} | {item.get('area', '')} | {item['why']} |" for item in data['leftOut']] + ['']
    if data.get('maybe'):
        lines += ['## Still checking', '', '| Place | Area | What is missing |', '|---|---|---|']
        lines += [f"| {item['name']} | {item.get('area', '')} | {item['why']} |" for item in data['maybe']] + ['']
    if data['next']:
        lines += ['## Still to do', ''] + [f'- {item}' for item in data['next']] + ['']
    return '\n'.join(lines)


def activity():
    if not LOG.exists():
        return []
    return [json.loads(line) for line in LOG.read_text().splitlines() if line.strip()]


def steps(entries):
    return [item for item in entries if 'kind' not in item]


def words(item):
    decided = f"{DECISIONS[item['kind']]}: " if 'kind' in item else ''
    return f"{decided}{item['text']}" + (f". {item['why']}" if item.get('why') else '')


def activity_lines(entries, titles):
    return [f"- {clock(datetime.fromisoformat(item['at']))} · **{titles.get(item['who'], 'Coordinator')}** · {words(item)}" for item in reversed(entries)]


def team_lines(boss=COORDINATOR, depth=0):
    """The team as a nested list: who does what, under whom."""
    lines = []
    for who, member in team().items():
        if member['boss'] == boss:
            state = load(who)['state'] if who in ORDER else member.get('state', 'waiting')
            lines += [f"{'  ' * depth}- **{member['title']}** ({STATES[state].strip('*').lower()})", *team_lines(who, depth + 1)]
    return lines


def write_pages():
    sections = [load(name) for name in ORDER]
    titles = {**{who: member['title'] for who, member in team().items()}, **{data['id']: data['title'] for data in sections}}
    entries = activity()
    for data in sections:
        (HERE / f"{data['id']}.md").write_text(section_page(data))
    rows, totals = [], [0, 0, 0, 0]
    for data in sections:
        counts = [sum(place['kind'] == kind for place in data['places']) for kind in KINDS] + [len(data.get('maybe', [])), len(data['leftOut'])]
        totals = [a + b for a, b in zip(totals, counts)]
        done = sum(area.get('state') == 'done' for area in data['areas'])
        rows.append(f"| [{data['title']}]({data['id']}.md) | {STATES[data['state']]} | {data.get('now') or ''} | {counts[0]} | {counts[1]} | {counts[2]} | {counts[3]} | {done} of {len(data['areas'])} |")
    coordinator = next((words(item) for item in reversed(entries) if item['who'] == COORDINATOR), '')
    (HERE / 'README.md').write_text('\n'.join([
        '# Tanzania research', '',
        'Places to eat and things to do all over Tanzania in May and June, for the trip planner.', '',
        f'**Last saved:** {clock(now())} (Mountain time). Refresh this page to see what has changed.', '',
        '## Who does what', '', '- **Claude** (in charge)', *team_lines(depth=1), '',
        '## What is happening now', '',
        '| Section | Status | Doing now | Places to eat | Things to do | Still checking | Left out | Areas done |',
        '|---|---|---|---|---|---|---|---|', *rows,
        f'| **All of Tanzania** | | | **{totals[0]}** | **{totals[1]}** | **{totals[2]}** | **{totals[3]}** | |', '',
        f'**Coordinator:** {coordinator}', '',
        '## Latest activity', '',
        *activity_lines(steps(entries)[-40:], titles), '',
        'Everything since the start is in the [full activity log](activity.md).', '',
        '## How a place makes the list', '',
        '- Nothing suggests it has closed.',
        '- Visitors like it: a strong score from plenty of people, or recent praise in two sources.',
        '- Visitors could realistically go there in May or June.', '',
        'An agent moves on once five places in a row in one area miss that bar. Those are listed under "Left out". Promising places with one fact missing are under "Still checking".', '',
        '## What the labels mean', '',
        '- **Sure of** has a source behind it. **Not sure of** is a guess, or only one weak source.',
        '- **Gluten** only says what a source reported. No kitchen here counts as safe until someone asks it.',
        '- Opening times for 2027 are not known yet, so check again before going.', '',
        '## Carrying on after a stop', '',
        'Everything found so far is saved here. Each section page ends with what is still to do, and [BRIEF.md](BRIEF.md) has the rules the agents follow.', '',
    ]))
    (HERE / 'activity.md').write_text('\n'.join(['# Everything the agents did', '', 'Newest first, in Mountain time. Back to [live progress](README.md).', '', *activity_lines(entries, titles), '']))


def git(*args):
    return subprocess.run(['git', *args], cwd=HERE.parent, capture_output=True, text=True)


def push(force=False):
    if not force and LAST_PUSH.exists() and time.time() - LAST_PUSH.stat().st_mtime < PUSH_EVERY:
        return 'Saved here. It goes to GitHub with the next save, within a minute or so.'
    git('add', 'research')
    if git('diff', '--cached', '--quiet').returncode == 0 and not git('log', '--oneline', 'origin/main..HEAD').stdout:
        return 'Nothing new to send.'
    recent = [item for item in steps(activity()) if not LAST_PUSH.exists() or datetime.fromisoformat(item['at']).timestamp() > LAST_PUSH.stat().st_mtime]
    # The first words keep Cloudflare from rebuilding the app for notes.
    git('commit', '-q', '-m', '[skip ci] Research: ' + (recent[-1]['text'][:60] if recent else 'save'), '-m', '\n'.join(f"{item['who']}: {item['text']}" for item in recent[-12:]), '-m', 'Co-Authored-By: Claude <noreply@anthropic.com>')
    for _ in range(3):
        sent = git('push', '-q', 'origin', 'HEAD:main')
        if sent.returncode == 0:
            LAST_PUSH.touch()
            return 'Saved to GitHub.'
        git('pull', '-q', '--rebase', 'origin', 'main')
    return f'Saved here, but GitHub said no: {sent.stderr.strip()[-200:]}'


def note(who, text, why='', kind=''):
    entry = {'at': now().isoformat(timespec='seconds'), 'who': who, 'text': text, 'why': why, 'kind': kind}
    entry = {name: ' '.join(value.split())[:300] for name, value in entry.items() if value}
    with LOG.open('a') as log:
        log.write(json.dumps(entry, ensure_ascii=False) + '\n')


def undecided(items, *settled):
    """Drops anything that has since been settled another way."""
    gone = {key(item) for group in settled for item in group}
    return [item for item in items if key(item) not in gone]


def owner(section, new):
    """The other section a file seems to be meant for, if any. Agents share /tmp, so files can get mixed up."""
    own = {area['name'] for area in load(section)['areas']}
    named = {area['name'] for area in new.get('areas', [])} | {item.get('area') for part in ('places', 'maybe', 'leftOut') for item in new.get(part, [])}
    for other in ORDER:
        if other != section and (named - own) & {area['name'] for area in load(other)['areas']}:
            return other


def add(section, path, text, why='', by=''):
    data = load(section)
    new = json.loads(Path(path).read_text())
    if other := owner(section, new):
        return print(f'NOT saved: this file is about {other}. Name your files /tmp/{section}-1.json, -2 and so on, so nobody else writes over them.')
    areas = merge(data['areas'], new.get('areas', []))
    names = [area['name'] for area in areas]
    bad = {}
    good = []
    known = {key(place): place for place in data['places']}
    for place in new.get('places', []):
        whole = topped_up(known.get(key(place), {}), place) if place.get('name') else place
        wrong = problems(whole, names)
        if wrong:
            bad[place.get('name', '(no name)')] = wrong
        else:
            good.append({**whole, 'checked': now().date().isoformat()})
    data['areas'] = areas
    data['places'] = merge(data['places'], good)
    reasoned = lambda name: [item for item in new.get(name, []) if item.get('name') and item.get('why')]
    before = {name: {key(item) for item in data.get(name, [])} for name in ('leftOut', 'maybe')}
    data['leftOut'] = undecided(merge(undecided(data['leftOut'], reasoned('maybe')), reasoned('leftOut')), data['places'])
    data['maybe'] = undecided(merge(data.get('maybe', []), reasoned('maybe')), data['places'], data['leftOut'])
    done = {key(item) for item in data['places'] + data['leftOut']}
    data['recheck'] = [name for name in data.get('recheck', []) if key({'name': name}) not in done]
    if 'next' in new:
        data['next'] = new['next']
    if not by:
        data['now'] = text
    store(section, data)
    for kind, items in (('left', [item for item in data['leftOut'] if key(item) not in before['leftOut']]),
                        ('maybe', [item for item in data['maybe'] if key(item) not in before['maybe']]),
                        ('kept', [place for place in good if key(place) not in known])):
        for item in items:
            note(by or section, item['name'], item['why'], kind)
    # The same change made to several sections is one step.
    last = next((item for item in reversed(activity()) if 'kind' not in item), {})
    if (last.get('who'), last.get('text')) != (by, text):
        note(by or section, text, why)
    print(f"Saved {len(good)} places. {section} now has {len(data['places'])}, with {len(data['maybe'])} still being checked and {len(data['leftOut'])} left out.")
    for name, wrong in bad.items():
        print(f'NOT saved: {name}')
        for item in wrong:
            print(f'  - {item}')


def drop(section, name):
    data = load(section)
    lists = ('places', 'maybe', 'leftOut')
    before = sum(len(data.get(part, [])) for part in lists)
    for part in lists:
        data[part] = undecided(data.get(part, []), [{'name': name}])
    store(section, data)
    print('Removed.' if sum(len(data[part]) for part in lists) < before else f'Nothing here is called "{name}".')


def show(section):
    data = load(section)
    print(f"{data['title']}: {STATES[data['state']]}. {data['covers']}")
    for area in data['areas']:
        print(f"\n[{area.get('state', 'todo')}] {area['name']} {area.get('note', '')}")
        for place in data['places']:
            if place['area'] == area['name']:
                print(f"  {place['kind']}: {place['name']}")
    print('\nLeft out:', ', '.join(item['name'] for item in data['leftOut']) or 'nothing yet')
    for item in data.get('maybe', []):
        print(f"Still checking: {item['name']} ({item['why']})")
    print('To recheck:', ', '.join(data.get('recheck', [])) or 'nothing')
    print('Still to do:', '; '.join(data['next']) or 'nothing noted')


def main():
    command, *args = sys.argv[1:] or ['help']
    if command == 'show':
        return show(args[0])
    if command in ('log', 'add') and PRIVATE.search(' '.join(args)):
        sys.exit('NOT saved: leave out who is travelling. This folder is public.')
    if command == 'spot':
        return print(spot(*args), 'Use this as "at", with "rough": false.')
    with LOCK.open('w') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        if command == 'log':
            who, text, *why = args
            for name, words in zip(LONGEST, args[1:]):
                if len(words) > LONGEST[name]:
                    sys.exit(f'NOT logged: {name} is {len(words)} characters. Keep it under {LONGEST[name]}, so it can be read at a glance.')
            if who in ORDER:
                data = load(who)
                data['now'] = text
                store(who, data)
            elif who != COORDINATOR and who not in team():
                sys.exit(f"{who} isn't on the team. Use one of: {', '.join([COORDINATOR, *team()])}")
            note(who, text, *why[:1])
        elif command == 'add':
            if len(args) > 4 and args[4] not in [COORDINATOR, *team()]:
                sys.exit(f"{args[4]} isn't on the team. Use one of: {', '.join(team())}")
            add(*args)
        elif command == 'drop':
            drop(*args)
        elif command == 'join':
            who, boss, title = args
            update_member(who, title=title, boss=boss, state='working')
        elif command == 'state':
            who, state = args[:2]
            if state not in STATES:
                sys.exit(f"state must be one of: {', '.join(STATES)}")
            if who in ORDER:
                store(who, {**load(who), 'state': state})
            else:
                update_member(who, state=state)
        elif command != 'push':
            return print(__doc__)
        write_pages()
        print(push(force=command == 'push'))


main()
