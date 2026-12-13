// A surface mark (kind landmark / region: a coloured area of an organ or bone, e.g. a venous plexus drawn on the uterus) is not a vessel even when its system is arterial or venous:
// it lies on the surface of its organ, so the vessel checks (touching, continuity, tree) leave it out.
import fs from 'node:fs';
const cards = JSON.parse(fs.readFileSync(new URL('../../app/mj-paokao.json', import.meta.url), 'utf8'));
export const isSurfaceMark = id => ['landmark', 'region'].includes(cards[id]?.kind);
