import slugs from '../data/treatmentSlugs.json';
import { pathForLang } from './languages';

export function treatmentPath(lang, id) {
  if (!Object.prototype.hasOwnProperty.call(slugs, id)) throw new Error('Unknown procedure');
  return pathForLang(lang) + 'treatments/' + slugs[id] + '/';
}
