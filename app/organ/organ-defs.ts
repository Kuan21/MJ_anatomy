import type {OrganDef} from './organ-types';
import type {OrganId} from './organ-ids';
/** Each organ definition is loaded on demand. */
export async function loadOrganDef(id: OrganId): Promise<OrganDef> {
  switch (id) {
    case 'stomach': return (await import('./organs/stomach')).STOMACH;
    case 'kidney': return (await import('./organs/kidney')).KIDNEY;
    case 'bladder': return (await import('./organs/bladder')).BLADDER;
    case 'prostate': return (await import('./organs/prostate')).PROSTATE;
    case 'testis': return (await import('./organs/testis')).TESTIS;
    case 'adrenal': return (await import('./organs/adrenal')).ADRENAL;
    case 'duodenum-pancreas-spleen': return (await import('./organs/duodenum-pancreas-spleen')).DUODENUM_PANCREAS_SPLEEN;
    case 'uterus': return (await import('./organs/uterus')).UTERUS;
    case 'liver-gallbladder': return (await import('./organs/liver-gallbladder')).LIVER_GALLBLADDER;
    case 'intestines': return (await import('./organs/intestines')).INTESTINES;
    case 'peritoneum': return (await import('./organs/peritoneum')).PERITONEUM;
    case 'inguinal': return (await import('./organs/inguinal')).INGUINAL;
    case 'abdominal-regions': return (await import('./organs/abdominal-regions')).ABDOMINAL_REGIONS;
    case 'abdominal-wall': return (await import('./organs/abdominal-wall')).ABDOMINAL_WALL;
    case 'abdominal-lymph': return (await import('./organs/abdominal-lymph')).ABDOMINAL_LYMPH;
    case 'esophagus': return (await import('./organs/esophagus')).ESOPHAGUS;
    case 'diaphragm': return (await import('./organs/diaphragm')).DIAPHRAGM;
  }
}
export type {OrganId};
