import type { SupabaseClient } from '@supabase/supabase-js';
import type { Collection, ItemOf } from '../data/types';
import type { Change } from '../state/tripStore';
import type { Remote } from './sync';

interface Row {
  collection: Collection;
  id: string;
  data: ItemOf<Collection>;
}
const PAGE = 1000;
/** Worth trying again: no connection, sign-in being renewed, too many at once, or a server fault. */
const isTemporary = (status: number) => status === 0 || status === 401 || status === 408 || status === 429 || status >= 500;

/** Reads and writes the `items` table in supabase/schema.sql. */
export function createSupabaseRemote(client: SupabaseClient): Remote {
  return {
    async fetchAll() {
      const { data } = await client.auth.getSession();
      if (!data.session) throw new Error('Not signed in yet');
      const rows: Row[] = [];
      for (let from = 0; rows.length === from; from += PAGE) {
        const page = await client.from('items').select('collection, id, data').order('created_at').order('id').range(from, from + PAGE - 1);
        if (page.error) throw page.error;
        rows.push(...(page.data as Row[]));
        if (page.data.length < PAGE) break;
      }
      return rows.map(({ collection, id, data: item }) => ({ collection, id, item }));
    },

    async send({ collection, id, item }) {
      const { data } = await client.auth.getSession();
      if (!data.session) return 'retry';
      const { error, status } = item
        ? await client.from('items').upsert({ collection, id, data: item })
        : await client.from('items').delete().match({ collection, id });
      if (!error) return 'sent';
      return isTemporary(status) ? 'retry' : 'refused';
    },

    listen({ onChange, onConnect }) {
      const channel = client
        .channel(`trip-${crypto.randomUUID()}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'items' }, (event) => {
          const { collection, id, data } = (event.eventType === 'DELETE' ? event.old : event.new) as Row;
          onChange({ collection, id, item: event.eventType === 'DELETE' ? null : data } satisfies Change);
        })
        .subscribe((status) => { if (status === 'SUBSCRIBED') onConnect(); });
      return () => void client.removeChannel(channel);
    },
  };
}
