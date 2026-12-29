/* The pictures of the four workflow files in the Library: a part of each file, large. The same drawings as on the resource
   pages (src/components/resources/FilePicture.astro, src/styles/drawings.css). The words are in data/file-pics.ts. */
import '../../../src/styles/drawings.css';
import type { CSSProperties } from 'react';
import { FILE_PICS } from './data/file-pics';

export function FilePic({ k }: { k: string }) {
  const p = FILE_PICS[k];
  const on = (i: number) => (p.kind !== 'points' && p.kind !== 'bars' && i === p.on ? 'is-on' : undefined);
  return (
    <div className="dw" aria-hidden="true"><div className={`dw__s is-${p.kind}`}>
      {p.kind === 'points' && <><div className="dw__p dw-doc is-back" /><div className="dw__p dw-doc">{p.points.map(([n, t]) => <p key={n}><b dir="ltr">{n}</b><span>{t}</span></p>)}<p><i /><u /></p></div></>}
      {p.kind === 'table' && <div className="dw__p dw-tab" style={{ '--cols': p.cols } as CSSProperties}><p>{p.head.map((x) => <span key={x}>{x}</span>)}</p>{p.rows.map((r, i) => <p key={r[0]} className={on(i)}>{r.map((x) => <span key={x}><bdi>{x}</bdi></span>)}</p>)}<p>{p.head.map((x) => <span key={x}><u /></span>)}</p></div>}
      {p.kind === 'code' && <div className="dw-code" dir="ltr"><p className="dw-code__h">{p.head}</p>{p.rows.map((x, i) => <p key={x} className={`dw__p ${on(i) ?? ''}`}>{x}</p>)}</div>}
      {p.kind === 'bars' && <div className="dw-bars"><p className="dw-bars__h">{p.head}</p>{p.rows.map(([t, n, of], i) => <div key={t}><p><span><bdi>{t}</bdi></span><b dir="ltr">{`${n} / ${of}`}</b></p><div className="dw-bars__t"><i className={i === p.rows.length - 1 ? 'is-on' : undefined} style={{ width: `${((n / of) * 100).toFixed(1)}%` }} /></div></div>)}</div>}
    </div></div>);
}
