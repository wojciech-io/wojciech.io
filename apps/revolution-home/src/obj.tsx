/* One object of the covers (data/objects.ts), drawn in the page so it follows the theme. */
import './keys.css';
import { useId } from 'react';
import { objectSvg, type ObjName } from './data/objects';

export function Obj({ n, className }: { n: ObjName; className?: string }) {
  const id = 'o' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return <i className={className ? `ob ${className}` : 'ob'} aria-hidden="true" dangerouslySetInnerHTML={{ __html: objectSvg(n, id) }} />;
}
