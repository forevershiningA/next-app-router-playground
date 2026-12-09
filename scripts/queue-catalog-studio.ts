import { getPublishedDesigns } from '../lib/design-publication';
import { getDesignStudioImages } from '../lib/design-studio-images';

const pending = getPublishedDesigns()
  .filter(({ id }) => !getDesignStudioImages(id))
  .map(({ id }) => id);

process.stdout.write(JSON.stringify(pending) + '\n');
