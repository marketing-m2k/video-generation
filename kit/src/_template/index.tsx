import { registerRoot } from 'remotion';
import vo from '../../public-__SLUG__/vo/vo-timing.json';
import config from './config.json';
import { buildFilm } from '../lib/film';
import { S1, S2, S3, S4 } from './scenes';

// Remotion needs registerRoot in the entry file itself.
registerRoot(buildFilm({
  vo, scenes: [S1, S2, S3, S4], pre: config.pre, tail: config.tail, chapters: config.chapters, theme: config.theme as 'dark' | 'light',
  sfx: [],
}).Root);
