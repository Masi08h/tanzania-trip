// @vitest-environment node
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { beforeAll, beforeEach, expect, test } from 'vitest';
import { emptyTrip, hasSample } from '../src/data/sampleTrip';
import type { Stop } from '../src/data/types';

const ANA = '00000000-0000-0000-0000-00000000000a';
const BEN = '00000000-0000-0000-0000-00000000000b';
const read = (file: string) => readFileSync(new URL(file, import.meta.url), 'utf8');
let db: PGlite;

/** Runs as a signed-in person, the way Supabase does. */
async function as<T>(id: string, email: string, sql: string, params: unknown[] = []) {
  return db.transaction(async (tx) => {
    await tx.query(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub: id, email })]);
    await tx.exec('set local role authenticated');
    return (await tx.query<T>(sql, params)).rows;
  });
}
const ana = <T>(sql: string, params?: unknown[]) => as<T>(ANA, 'Ana@example.com', sql, params);
const ben = <T>(sql: string, params?: unknown[]) => as<T>(BEN, 'ben@example.com', sql, params);
const stranger = <T>(sql: string, params?: unknown[]) => as<T>(BEN, 'stranger@example.com', sql, params);
const add = 'insert into public.items (collection, id, data) values ($1, $2, $3)';
const share = (id: string, expiresAt: number) => ['shares', id, { id, lat: 0, lng: 0, live: true, updatedAt: 0, expiresAt }];

beforeAll(async () => {
  db = new PGlite();
  // Stand-ins for what Supabase provides.
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth; grant usage on schema auth to authenticated;
    create function auth.jwt() returns jsonb language sql stable as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
    create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt() ->> 'sub')::uuid $$;
    create publication supabase_realtime;
  `);
  await db.exec(read('./schema.sql'));
  await db.exec(read('./schema.sql')); // safe to run twice
  await db.exec(`insert into public.members values ('ana@example.com'), ('ben@example.com')`);
}, 60_000);
beforeEach(async () => void (await db.exec('delete from public.items')));

test('family can read and change the trip, strangers see nothing', async () => {
  await ana(add, ['ideas', 'i1', { id: 'i1', name: 'Market' }]);
  await ben(`update public.items set data = '{"id":"i1","name":"Night market"}' where id = 'i1'`);
  expect(await ana('select data from public.items')).toEqual([{ data: { id: 'i1', name: 'Night market' } }]);
  expect(await stranger('select * from public.items')).toEqual([]);
  await expect(stranger(add, ['ideas', 'i2', { id: 'i2' }])).rejects.toThrow(/row-level security/);
});

test("nobody can vote as someone else, or remove someone's vote", async () => {
  await ana(add, ['votes', `i1:${ANA}`, { id: `i1:${ANA}`, ideaId: 'i1', personId: ANA }]);
  await expect(ben(add, ['votes', `i2:${ANA}`, { id: `i2:${ANA}`, ideaId: 'i2', personId: ANA }])).rejects.toThrow(/row-level security/);
  await expect(ben(add, ['votes', 'i1:extra', { id: 'i1:extra', ideaId: 'i1', personId: BEN }])).rejects.toThrow(/row-level security/);
  await ben('delete from public.items');
  expect(await ben('select id from public.items')).toHaveLength(1);
});

test('only the person who skipped something can see that', async () => {
  await ana(add, ['skips', `i1:${ANA}`, { id: `i1:${ANA}`, ideaId: 'i1', personId: ANA }]);
  expect(await ana('select id from public.items')).toHaveLength(1);
  expect(await ben('select id from public.items')).toEqual([]);
  await expect(ben(add, ['skips', `i2:${ANA}`, { id: `i2:${ANA}`, ideaId: 'i2', personId: ANA }])).rejects.toThrow(/row-level security/);
});

test("nobody can pick a time or finish a vote for someone else", async () => {
  for (const list of ['timeVotes', 'ballots']) {
    const item = (person: string) => ({ id: `d1:${person}`, slotId: 'd1', personId: person, at: 1 });
    await ana(add, [list, `d1:${ANA}`, item(ANA)]);
    await expect(ben(add, [list, `d2:${ANA}`, { ...item(ANA), id: `d2:${ANA}`, slotId: 'd2' }])).rejects.toThrow(/row-level security/);
  }
});

test('meals and plans from before the calendar become settled slots', async () => {
  await db.exec('alter table public.items drop constraint items_collection_check');
  await db.exec(`insert into public.items (collection, id, data) values
    ('meals', 'm1', '{"id":"m1","date":"2027-06-04","slot":"dinner","title":"Lukmaan","ideaId":"i1","chosenBy":"a"}'),
    ('dayPlans', 'd1', '{"id":"d1","date":"2027-06-04","time":"16:30","title":"Dhow sail"}')`);
  await db.exec(read('./schema.sql'));
  expect((await ana<{ data: object }>('select data from public.items order by id')).map((row) => row.data)).toEqual([
    { id: 'd1', date: '2027-06-04', time: '16:30', kind: 'activity', title: 'Dhow sail', choice: { ideaId: '' } },
    { id: 'm1', date: '2027-06-04', time: '19:00', kind: 'dinner', title: 'Lukmaan', choice: { ideaId: 'i1' } },
  ]);
  // The originals are kept, out of the app's reach.
  expect((await db.query('select id from public.items_before_calendar order by id')).rows).toEqual([{ id: 'd1' }, { id: 'm1' }]);
  await expect(ana('select * from public.items_before_calendar')).rejects.toThrow(/permission denied/);
});

test('every list in the app is allowed in the database', async () => {
  const mine = { ideaId: 'i1', slotId: 'i1', personId: ANA, expiresAt: 0 };
  for (const list of Object.keys(emptyTrip)) {
    const id = ['votes', 'skips', 'timeVotes', 'ballots'].includes(list) ? `i1:${ANA}` : ANA;
    await ana(add, [list, id, { ...mine, id }]);
  }
});

test('locations belong to their owner and disappear when they run out', async () => {
  await ana(add, share(ANA, Date.now() + 60_000));
  expect(await ben('select id from public.items')).toHaveLength(1);
  await expect(ben(add, share('someone', Date.now()))).rejects.toThrow(/row-level security/);
  await ana(`update public.items set data = jsonb_set(data, '{expiresAt}', '1')`);
  expect(await ben('select id from public.items')).toEqual([]);
  expect(await ana('select id from public.items')).toHaveLength(1);
});

test('the family list is private, and only people on it get a code', async () => {
  await expect(ana('select * from public.members')).rejects.toThrow(/permission denied/);
  const hook = async (email: string) => (await db.query<{ r: object }>('select public.only_members_sign_up($1) r', [{ user: { email } }])).rows[0].r;
  expect(await hook('BEN@example.com')).toEqual({});
  expect(await hook('stranger@example.com')).toHaveProperty('error');
});

test('the example route matches the sample in the app', async () => {
  await db.exec(read('./exampleRoute.sql'));
  const stops = (await ana<{ data: Stop }>('select data from public.items order by id')).map((row) => row.data);
  expect(hasSample({ ...emptyTrip, stops })).toBe(true);
});
