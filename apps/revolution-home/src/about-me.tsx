/* The photo on About: him, standing on the bottom edge of the hero band, which crops him like a window sill.
   The outline is a still, so it never flickers. Only the eyelids move: eight frames of a blink from h/video/me-5,
   cut to the pixels that change and laid over the eyes. */
import './about-me.css';

export function AboutMe() {
  return (
    <figure className="ab-me">
      <img src="/revolution/h/me-about.webp" srcSet="/revolution/h/me-about-720.webp 720w, /revolution/h/me-about.webp 1219w" sizes="(max-width: 899px) calc(100vw - 40px), 640px" alt="Wojciech Luszczynski" width="1219" height="1316" fetchPriority="high" />
      <i className="ab-me__blink" aria-hidden="true" />
    </figure>
  );
}
