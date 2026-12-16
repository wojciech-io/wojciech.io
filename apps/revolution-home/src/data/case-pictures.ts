import { roles } from './about';

/**
 * The picture of a role on its Cases card and on its company page: our own 3D scene of the work, from the same studio as
 * the article covers and the share cards. Files: public/revolution/h/work/<key>-{720,1200}.webp, 4:3, key as in `roles`.
 */
export const CASE_PICTURES: readonly string[] = roles.map((r) => r.key);

export const casePicture = (key: string, w: 720 | 1200) => `/revolution/h/work/${key}-${w}.webp`;

/** Logos drawn taller: Gi Group and Łódź leave a margin inside the file, SentiOne stacks its name. */
export const TALL = ['sentione', 'gigroup', 'lodz'];
