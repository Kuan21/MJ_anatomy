import type {Part} from './anatomy';

/** Reproductive anatomy depends on the sex shown: the Human Reference Atlas female organs, or the BodyParts3D male organs. Everything else is shared. */
/** Male-only anatomy that sits outside the reproductive system (the vessels and nerves of the penis and scrotum, the spermatic cord's vessels) is hidden with it. */
const MALE_ONLY=/\b(penis|penile|scrot|testic|spermatic|prostat|vas deferens|ductus deferens|seminal|bulbourethral|cavernos|bulb of (the )?penis|glans|epididym)/i;
const FEMALE_ONLY=/\b(uterus|uterine|ovari|vagin|clitor|vulva|labi(a|um)\b|vestibul[a-z]* bulb|broad ligament)/i;

/** The BodyParts3D pelvis is male; in female mode the Human Reference Atlas female hip bones and sacrum are drawn instead. */
const MALE_PELVIC_BONE=/^(?:(?:Left|Right) hip bone|Sacrum)$/;
/** Likewise the male bladder, ureters and urethra: the male bladder lies where the uterus is, so the female set from the same atlas replaces them. */
const MALE_URINARY=/^(?:Urinary bladder|(?:Left|Right) ureter|Urethra)$/;

/** The levator ani of the atlas is male (a deep funnel that hangs below the vulva's erectile structures); in female mode the lifted female copies (ids HRAF-FJ…, scripts/lib/pelvic-floor-female.mjs) are drawn instead. */
const MALE_PELVIC_FLOOR=/^(?:Left|Right) (?:iliococcygeus|pubococcygeus|puborectalis)$/;

/** The atlas skin is a male surface (the penis and scrotum are part of the mesh) and its pubic hair patch follows it; in female mode the female copies (ids HRAF-skin and HRAF-pubic-hair, groin reshaped) are drawn instead. */
const MALE_SKIN=(part:Part)=>part.system==='integumentary'&&(part.name==='Skin'||part.name==='Pubic hair')&&!part.sex;

/** The neutral view (no sex chosen, the default): nothing that belongs to one sex only. Bones, muscles, vessels, nerves and the shared organs stay; the reproductive organs, their vessels and nerves,
 * the structures built for one sex (the breast, the perineal muscles, the female pelvis copies), the penile urethra and the skin (the atlas skin carries a penis and a scrotum) are not drawn.
 * A patch of the male hip bone (a bone landmark) stays, because the bone it lies on is drawn. */
const neutralHides=(part:Part)=>part.system==='reproductive'||MALE_ONLY.test(part.name)||FEMALE_ONLY.test(part.name)||MALE_SKIN(part)
 ||part.sex==='female'||(part.sex==='male'&&part.system!=='skeletal')||(part.system==='urinary'&&part.name==='Urethra')||(part.system==='integumentary'&&part.sex!==undefined);

export const matchesSex=(part:Part,sex:'male'|'female'|undefined)=>{
 if(sex===undefined)return !neutralHides(part);
 const shown=sex;
 if(part.sex==='female')return shown==='female';
 // a patch cut from a BodyParts3D (male) pelvic bone, whose female copy is drawn in female mode (hip-bone landmarks)
 if(part.sex==='male')return shown==='male';
 if(part.sex!=='female'){ if(shown==='female'&&(MALE_ONLY.test(part.name)||(part.system==='skeletal'&&MALE_PELVIC_BONE.test(part.name))||(part.system==='urinary'&&MALE_URINARY.test(part.name))||(part.system==='muscular'&&MALE_PELVIC_FLOOR.test(part.name))||MALE_SKIN(part)))return false; if(shown==='male'&&FEMALE_ONLY.test(part.name))return false; }
 if(part.system==='reproductive')return shown==='male';
 return true;
};
