import { Card } from '../../components/Card';
import { FormDialog } from '../../components/FormDialog';
import { Icon } from '../../components/Icon';
import { Screen } from '../../components/Screen';
import { photos } from '../../data/photos';
import type { PackingItem } from '../../data/types';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useEditor } from '../../state/useEditor';

export function PackingPage() {
  const { packing } = useTrip();
  const store = useTripStore();
  const toast = useToast();
  const editor = useEditor('packing', 'Item');
  const packed = packing.filter((item) => item.packed).length;

  function toggle(item: PackingItem) {
    toast(`${item.name} ${item.packed ? 'unpacked' : 'packed'}`, store.put('packing', { ...item, packed: !item.packed }));
  }

  return (
    <>
      <Screen title="Packing" photo={photos.nungwi} action={{ label: 'Add an item', onClick: () => editor.add() }}>
        <Card title={packing.length ? `${packed} of ${packing.length} packed` : 'Packing list'}>
          {packing.length ? (
            <div className="bar"><div style={{ transform: `scaleX(${packed / packing.length})` }} /></div>
          ) : (
            <p className="sub">Nothing to pack yet. Add the first item.</p>
          )}
          <div className="check-list">
            {packing.map((item) => (
              <div key={item.id} className="check-row">
                <button className="btn check" role="checkbox" aria-checked={item.packed} onClick={() => toggle(item)}>
                  <span className="tick"><Icon name="check" /></span>{item.name}
                </button>
                <button className="btn icon quiet" aria-label={`Edit ${item.name}`} onClick={() => editor.edit(item)}><Icon name="edit" /></button>
              </div>
            ))}
          </div>
        </Card>
      </Screen>
      {editor.isOpen && (
        <FormDialog
          title={editor.current ? 'Edit item' : 'Add an item'}
          fields={[{ name: 'name', label: 'Item to pack', required: 'Type an item first.' }]}
          initial={{ name: editor.current?.name ?? '' }}
          saveLabel={editor.current ? 'Save item' : 'Add item'}
          check={({ name }) =>
            packing.some((item) => item.id !== editor.current?.id && item.name.toLowerCase() === name.toLowerCase())
              ? 'That is already on the list.'
              : undefined
          }
          onSave={({ name }) => editor.save({ name, packed: editor.current?.packed ?? false })}
          onDelete={editor.remove}
          onClose={editor.close}
        />
      )}
    </>
  );
}
