/* The three reasons on "Leads go cold", drawn: a shared inbox with no owner, a CRM record beside a paper note, a calendar with no
   date. The lime field is the empty one. HTML and SVG, so the words follow the language of the page (solutions.css, .s-w). */
import type { ReactNode } from 'react';

const Inbox = () => (
  <>
    <div className="s-w__object s-w__inbox">
    <div className="s-w__tray s-w__graphite"></div>
    <div className="s-w__slips s-w__sheet"></div>
    <div className="s-w__entry s-w__sheet">
    <div className="s-w__label">
    <svg viewBox="0 0 24 24">
    <rect x="3" y="2" width="18" height="20" rx="3"/>
    <path d="M7 7h10M7 12h10M7 17h5"/>
    </svg>
    <span>Form</span>
    </div>
    <div className="s-w__owner"><span>Owner</span><span className="s-w__blank"></span></div>
    </div>
    <div className="s-w__lip">
    <svg viewBox="0 0 264 52">
    <defs>
    <linearGradient id="s-w-tray" x2=".95" y2=".5">
    <stop stopColor="#404040"/>
    <stop offset=".54" stopColor="#1b1b1b"/>
    <stop offset="1" stopColor="#101010"/>
    </linearGradient>
    </defs>
    <path fill="url(#s-w-tray)" d="M0 0H43Q49 0 52 5L54 8Q57 13 63 13H201Q207 13 210 8L212 5Q215 0 221 0H264V44Q264 52 256 52H8Q0 52 0 44Z"/>
    <path stroke="#fff" strokeOpacity=".4" fill="none" d="M1 1H43Q49 1 52 6L54 9Q57 14 63 14H201Q207 14 210 9L212 6Q215 1 221 1H263"/>
    </svg>
    <span>Shared inbox</span>
    </div>
    </div>
  </>
);
const Notes = () => (
  <>
    <div className="s-w__object s-w__folder">
    <div className="s-w__folder-back s-w__graphite"></div>
    <div className="s-w__tab"><span>CRM</span></div>
    <div className="s-w__record s-w__sheet">
    <div className="s-w__label">
    <svg viewBox="0 0 24 24">
    <path d="M2 5v6h6M2.2 11a10 10 0 1 1 2.2 7.3M12 6v6l4 2"/>
    </svg>
    <span>Next step</span>
    </div>
    <div className="s-w__blank"></div>
    </div>
    </div>
    <div className="s-w__object s-w__sheet s-w__note">
    <svg viewBox="0 0 136 100">
    <g strokeWidth="2.1">
    <path d="M26 14C31 1 15 11 12 23C9 36 20 33 26 26M36 21C30 16 24 30 28 31Q31 32 36 21Q32 37 40 28M40 28C54 6 46 2 43 15S35 39 48 26C62 4 52 2 50 16S43 37 57 27"/>
    <path d="M64 21L61 31C68 19 74 16 71 25Q67 37 78 26M84 21C78 18 73 32 80 31C86 31 88 20 84 21Q86 25 93 21M98 11Q87 39 101 28M89 19L103 18M101 27C113 24 108 16 103 22C97 30 104 36 115 26M124 20C120 17 111 22 117 25S122 33 113 31"/>
    </g>
    <g strokeWidth="1.8" opacity=".8">
    <path d="M12 53q12-14 8-5t8-2q-4 12 7 3t-1 6q14-7 19-5m6 3q8-11 5-2t10-2q-6 10 11 1t1 5q16-10 18-3t17-2"/>
    <path d="M13 78q14-18 7-6t10-1q-2 12 10 1t1 6q14-8 19-4m6 3q10-12 6-2t9-1q-1 9 15 0"/>
    </g>
    </svg>
    </div>
  </>
);
const Calendar = () => (
  <>
    <div className="s-w__object s-w__calendar">
    <div className="s-w__binding s-w__graphite"></div>
    <div className="s-w__pages s-w__sheet">
    <div className="s-w__label">
    <svg viewBox="0 0 24 24">
    <path d="M5 10a7 7 0 1 1 14 0c0 5 2 5 2 7H3c0-2 2-2 2-7ZM12 1v2m-2 17a2.3 2.3 0 0 0 4 0"/>
    </svg>
    <span>Reply by</span>
    </div>
    <div className="s-w__date s-w__blank">
    <svg viewBox="0 0 120 24">
    <path d="M1 17h9m3 0h9m14 0h9m3 0h9m14 0h9m3 0h9m3 0h9m3 0h9M32 3l-6 18M67 3l-6 18"/>
    </svg>
    </div>
    </div>
    <div className="s-w__ring"></div>
    <div className="s-w__ring"></div>
    </div>
  </>
);

const ART: Record<string, (() => ReactNode)[]> = { 'leads-go-cold': [Inbox, Notes, Calendar] };

export const hasReasonArt = (slug: string) => slug in ART;
export function ReasonArt({ slug, i }: { slug: string; i: number }) {
  const Art = ART[slug]?.[i];
  return Art ? <div className="s-w" aria-hidden="true"><div className="s-w__stage"><Art /></div></div> : null;
}
