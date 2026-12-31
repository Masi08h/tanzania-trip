import { Icon, type IconName } from '../../src/components/Icon';

/**
 * Where a photo goes. Wikimedia's photos are added when someone downloads the book (see `book/download`), so in the pages
 * themselves there's a pale panel with a sign on it. It stays if a photo can't be loaded.
 */
export const PhotoSpot = ({ link, icon }: { link: string; icon: IconName }) => (
  <div className="photo" data-photo={link}><Icon name={icon} size={28} /></div>
);
