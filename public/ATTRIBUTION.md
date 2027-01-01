# Anatomy data attribution

BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.

- License: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html (updated 2025-02-27)
- Dataset: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html
- License terms: https://creativecommons.org/licenses/by/4.0/
- Source geometry: `isa_BP3D_4.0_obj_99.zip`, BodyParts3D 4.0.
- English names and relationships: IS-A and PART-OF concept, element, and inclusion tables from the same archive.
- Publication: Mitsuhashi et al. (2009), BodyParts3D: 3D structure database for anatomical concepts. https://doi.org/10.1093/nar/gkn613

Adaptations: axes and units converted from millimeters/Z-up to meters/Y-up; translated to rest at the stage; geometry simplified using meshoptimizer with 0.2% relative error limit per structure; normals quantized to signed 16-bit; packed into binary chunks; curated display system groupings and colors. The source contains 2,234 individual OBJ meshes; all remain represented. The combined hierarchy contains 3,432 named FMA concepts, which may reference multiple meshes. Original source identity is preserved in the manifest.

Source OBJ comments mention an older CC BY-SA 2.1 Japan license. The official current database license linked above supersedes that legacy text and explicitly permits redistribution and adaptation under CC BY 4.0.

BodyParts3D represents an adult male reference anatomy based on TARO MRI and anatomical illustration refinements. It is not a complete model of every possible human anatomical structure or variation. This interface is educational and is not a clinical tool.

## Female reproductive organs and serous membranes

The sex switch under Organs → Reproductive shows 33 female pelvic structures plus four pelvic bones (ovaries, uterine tubes, uterus and its ligaments, vagina, uterine arteries and veins). They come from Kristen Browne and Heidi Schlehlein, Human Reference Atlas / HuBMAP, *3D Reference Organ Set for Female v1.5* (2023), CC BY 4.0, DOI https://doi.org/10.48539/HBM352.BTSQ.586. Only these 33 meshes are kept (`scripts/data/hra-female-pelvis.json.gz`, extracted once by `scripts/extract-hra-female.mjs`); they are scaled and moved onto the BodyParts3D pelvis by `scripts/prepare-female.mjs`. The pelvic bones are also from this set: in female mode the sacrum, coccyx and the compact bone of the ilium, ischium and pubis (`scripts/data/hra-female-pelvis-bones.json.gz`, extracted by `scripts/extract-hra-pelvis-bones.mjs`) replace the BodyParts3D hip bones and sacrum. They are registered onto the body by `scripts/fit-female-pelvis.mjs` (a similarity fit to the atlas pelvis, with the femoral head centres as landmarks; the same transform places the organs). The muscles, ligaments and perineum remain the BodyParts3D male model and sit within a few millimetres of the female bones; this is a known limitation. One modification: in female mode the six levator ani muscles (iliococcygeus, pubococcygeus and puborectalis, left and right) are copies of the BodyParts3D muscles that this project has modified, raising their lower border with a smooth vertical shear so that they lie above the clitoral complex instead of around it (`scripts/lib/pelvic-floor-female.mjs`; the male muscles are drawn in male mode).

Two things in the pelvis were moved by this project because their source course was wrong (`scripts/patch-atlas-vessels.mjs`, `scripts/lib/nerve-corrections.mjs`): the BodyParts3D superior gluteal veins (FJ3531, FJ3616) now leave the pelvis through the greater sciatic foramen with the superior gluteal artery, and the Z-Anatomy superior gluteal nerves run through the foramen and between gluteus medius and minimus to tensor fasciae latae. Their shapes and thicknesses are the source meshes' own; only the centre lines were moved.

The BodyParts3D dorsal arteries of the penis (FJ3496, FJ3592) were moved by up to about 5 mm (`scripts/patch-penile-dorsal-arteries.mjs`) where the source runs into the male hip bone at the pubic arch; the move is the same for every vertex at the same position along the artery and falls to nothing over 14 mm, the proximal end (behind z = -26 mm) did not move, and the shape and thickness are the source mesh's own.

The breast (female only) uses the Human Reference Atlas *3D Reference Objects: Left / Right mammary gland, female, v1.1* (Kristen Browne and Heidi Schlehlein, HuBMAP / Human Reference Atlas), CC BY 4.0: adipose tissue, mammary lobes, main lactiferous ducts and sinuses, nipple, areola with areolar tubercles, and suspensory ligaments. Sources: https://cdn.humanatlas.io/digital-objects/ref-organ/mammary-gland-female-left/v1.1/assets/3d-vh-f-mammary-gland-l.glb and https://cdn.humanatlas.io/digital-objects/ref-organ/mammary-gland-female-right/v1.1/assets/3d-vh-f-mammary-gland-r.glb (sha256 in `scripts/data/hra-female-breast.json.gz`). The meshes were thinned (`scripts/extract-hra-breast.mjs`) and then scaled to 55 % and bent onto the chest wall of the male BodyParts3D body by `scripts/paokao-structures/neck-breast-vulva.mjs`; the shape of the tissues is the source's own.

The pleura and pericardium layers are schematic shells written by this project (`scripts/prepare-serous.mjs`): each is an offset of the lung lobe or heart wall surface, not a measured structure. The five lung lobes are BodyParts3D 3.0 meshes (CC BY-SA 2.1 Japan, FMA7333, FMA7383, FMA7337, FMA7370, FMA7371).

## Eye detail atlas

The eye detail atlas (眼) shows one left orbit assembled from two sources and packaged in `models/eye/` by `scripts/build-eye-atlas.mjs`.

**Layered eyeball (23 structures)**

- Model: *3D Reference Object Library, eye-male-left, v1.3*, HuBMAP / Human Reference Atlas (Cyberinfrastructure for Network Science Center, Indiana University), built from the Visible Human male data set.
- License: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
- Source file: https://cdn.humanatlas.io/digital-objects/ref-organ/eye-male-left/v1.3/assets/3d-vh-m-eye-l.glb (pinned by sha256 in the build script).
- Modified: simplified with meshoptimizer from 346,630 to 99,760 triangles (0.4% error limit per structure) and normals recomputed; scaled uniformly by 1.087 and translated so that it shares the optical axis and axial length of the BodyParts3D left eyeball (registration); structures renamed (English and Chinese display names) and given colours, transparency and layer groups for this interface.
- Not mirrored. The source is a left eye and it is shown as the left eye; this atlas has no right-eye model.

**Orbit (48 structures)**

- Extraocular muscles and their fascia, tarsal plates, lacrimal apparatus, orbital nerves, ophthalmic artery, optic nerve to superior colliculus, and the bones of the orbit: BodyParts3D 4.0 (as above, CC BY 4.0), taken from the packaged atlas.
- Modified: the two halves of the optic chiasm are joined into one structure. Three corrections where the orbit meets the registered eyeball: (1) the tendons of the four rectus muscles are drawn back so that they end 5.5 mm (medial), 6.5 mm (inferior), 6.9 mm (lateral) and 7.7 mm (superior) behind the corneal margin; (2) the parts of the six extraocular muscles and of levator palpebrae superioris that lay below the scleral surface are lifted onto it; (3) the last 14 mm of the optic nerve are bent by up to 3.8 mm so that it ends on the optic disc. All other geometry is unchanged.

**Infraorbital nerve (1 structure, schematic)**

- Written by this project in `scripts/build-eye-atlas.mjs`; no third-party model. A tube built along the BodyParts3D bones: from the inferior orbital fissure, forward on the floor of the orbit and through the maxilla to a point on its front surface 10 mm below the infraorbital margin, on the vertical line of the supraorbital notch, with six short branches on the face. It is a schematic model of the course, not a measured one.

The abducens nerve, the orbital veins, the infraorbital vessels, the central retinal vessels and the individual branches of the ophthalmic artery are not present in either source and are not shown.

## Ear detail atlas

The ear detail atlas (耳) shows one right ear assembled from three sources and packaged in `models/ear/` by `scripts/build-ear-atlas.mjs` (the source files are pinned by sha256 in `scripts/ear-source-files.json`; they are not kept in the repository).

**Membranous labyrinth (utricle, saccule, three semicircular ducts, three ampullae)**

- Model: IE-Map, an in-vivo atlas and template of the human inner ear (surface meshes of the human inner ear).
- License: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
- Source: https://github.com/pydsgz/IEMap (data files, Git LFS).
- Modified: moved onto the OpenEar specimen by a rigid transform (rotation and translation, scale fixed at 1) found by iterative closest point between the IE-Map scalae and semicircular canals and the OpenEar perilymphatic spaces (mean distance of the registered surfaces 0.16 to 0.73 mm, listed in `models/ear/ear-atlas.json`); faces turned outward; structures named (English and Chinese) and coloured for this interface. The IE-Map scalae and canals are used as the reference of the registration and as labels for the bony labyrinth below, and are not drawn themselves.

**Middle ear, bony labyrinth and nerves (ossicles, tympanic membrane, bony labyrinth, scala tympani, facial nerve, chorda tympani, cochlear nerve)**

- Model: OpenEar example set, specimen Delta.
- License: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
- Source: https://doi.org/10.5281/zenodo.4362584
- Modified: translated and rotated into the body frame of this atlas beside the auricle; the facial nerve and cochlear nerve meshes are slimmed towards their own centre lines (smooth radial move, topology unchanged; median radius 0.61 to 0.51 mm and 1.63 to 0.62 mm); the cast of the perilymphatic space (file `ScalaVestibuli.ply`, which holds the vestibule, the three canals and the scala vestibuli) is divided into vestibule, anterior, lateral and posterior canal and scala vestibuli by the nearest registered IE-Map structure, so the borders between these parts are approximate; the oval window and the round window are patches cut from the surface of the vestibule and the scala tympani around the footplate of the stapes and the round window niche; faces turned outward. The meshes are used as the source provides them.

**Auricle**

- Right external ear (FJ2811) of BodyParts3D 4.0, taken from the packaged atlas (CC BY 4.0, credited above). The source mesh is coarse (415 vertices). Modified: the mesh is smoothed by two levels of Loop subdivision (5,632 vertices); the result stays within 0.7 mm of the source surface (mean 0.2 mm), the shape is not otherwise changed.

**Schematic structures**

- The external acoustic meatus and the pharyngotympanic tube are tubes built by this project along the textbook course (`scripts/build-ear-atlas.mjs`); their position, length and width are estimates, not measured. The tube is narrow in its bony part, narrowest at the isthmus about a third of the way along, and widens steadily in its cartilaginous part towards the pharyngeal opening; its widest outer radius (2.4 mm) is smaller than the basal turn of the cochlea (4.3 mm). They carry no third-party geometry.

The model is one right ear; nothing is mirrored and there is no left-ear model. The three sources come from different people, so the relative position and size of the parts are not the measurements of one ear. The tympanic cavity, tensor tympani, stapedius, cochlear duct, endolymphatic sac, vestibular nerve, vestibulocochlear nerve, spiral ganglion, vestibular ganglion and geniculate ganglion have no mesh in these sources and are not drawn; they have an information card only.

## Historical assets (not included in the current release)

Earlier repository revisions included female reference anatomy: Kristen Browne and Heidi Schlehlein, Human Reference Atlas / HuBMAP, *3D Reference Organ Set for Female v1.5* (2023). CC BY 4.0. Geometry adapted for this viewer.

- Source DOI: https://doi.org/10.48539/HBM352.BTSQ.586
- Dataset: https://lod.humanatlas.io/ref-organ/united-female/v1.5
- Original GLB: https://cdn.humanatlas.io/digital-objects/ref-organ/united-female/v1.5/assets/3d-vh-f-united.glb
- License: https://creativecommons.org/licenses/by/4.0/

Adaptations: translated native meter/Y-up coordinates onto the stage, coincident vertices welded and source normals averaged, geometry simplified with a 0.2% per-structure relative error bound, and normals quantized. Colors and display systems are curated for this interface. All 888 source meshes are represented, with 1,073 source nodes available as selectable individual or compound concepts.

This is a reference assembly with whole-body surface and selected organs, including female reproductive anatomy. Its skeleton and muscle coverage is partial. It is not a complete model of every human structure or a single-person scan. Eight placenta/umbilical structures are classified under Pregnancy reference and hidden by default.

Separately licensed additions (BodyParts3D 3.0, CC BY-SA 2.1 Japan, not the 4.0 CC BY terms above): the 47 facial/masticatory muscles (`models/facial/ATTRIBUTION.md`) and 28 structures that the 4.0 export omitted, such as latissimus dorsi and rectus abdominis (`models/supplement/ATTRIBUTION.md`).

## Peripheral nerves (Z-Anatomy)

The nerve meshes of the atlas (the peripheral nerves, ganglia, plexuses and the sympathetic trunk) are taken from the official Z-Anatomy nervous system model: [LluisV/Z-Anatomy](https://github.com/LluisV/Z-Anatomy) commit `6c7f9016bd5899ac8edafd31b9900c151df42ed6`, `Resources/Models/FBX/NervousSystem100.fbx`, CC BY-SA 4.0, a derivative of BodyParts3D (The Database Center for Life Science, CC BY-SA 2.1 Japan) as the model's own `License.txt` states. `scripts/extract-zanatomy-nervous.mjs` (a maintainer tool, not run by the build) converts the geometry from centimetres to metres and re-encodes it with Draco into `public/models/nervous.glb`; the file records the source file's SHA-256. Adapted mesh data remains under CC BY-SA 4.0. The course of some nerves is corrected by this project after loading (`scripts/lib/nerve-corrections.mjs`). Modification (CC BY-SA 4.0 requires saying so): on both sides the anterior root of the posterior femoral cutaneous nerve is moved 0.3 mm inwards where its surface lay on the sciatic nerve's surface, so that the two do not draw on top of each other; nothing else of the geometry is changed (`scripts/extract-zanatomy-nervous.mjs`).

## Schematic nerve and vein models (generated for this atlas)

Six structures of the suboccipital and posterior cervical region have no three-dimensional model in BodyParts3D or in the Z-Anatomy export (checked against [LluisV/Z-Anatomy](https://github.com/LluisV/Z-Anatomy) commit `6c7f9016bd5899ac8edafd31b9900c151df42ed6`, CC BY-SA 4.0: `NervousSystem100.fbx`, `CardioVascular41.fbx`, `MuscularSystem100.fbx` and the 1.0 export list contain only the grouping nodes "Cervical plexus" and "Cervical nerves", the "Occipital artery" and "Occipital vein", and no dorsal ramus, occipital, great auricular or suboccipital venous plexus mesh): suboccipital nerve (C1 dorsal ramus), greater occipital nerve (C2), third occipital nerve (C3), lesser occipital nerve, great auricular nerve and suboccipital venous plexus.

They are simplified tube models written by this project (`scripts/lib/nerve-schematics.mjs`): each tube follows the textbook course through landmarks measured on the BodyParts3D atlas meshes (atlas, axis, occipital bone, sternocleidomastoid, suboccipital muscles). They contain no third-party geometry. Calibre, curvature and branching are for orientation only, and every information card is marked 示意模型 (schematic model). The vertebral artery (BodyParts3D) lies 4.4–5.4 mm from the posterior arch of the atlas on both sides (`vertebralArteryReport`), i.e. beside C1 as expected.

## Brain detail mode: cut surfaces and CSF flow (generated for this atlas)

The brain detail mode (`#/organ/brain`) draws the Brain Project model (Z-Anatomy / BodyParts3D, CC BY-SA 4.0, see above) without changes to its triangles; unpaired midline structures that the file stores as a left and a right half (optic chiasm, pons, midbrain, tentorium cerebelli) are welded into one structure when loaded, the medulla oblongata, which the file holds only as a left half, is completed by its mirror image about the midline (示意：依左右對稱補建，右半不是來源模型的網格), and the body of the fornix is the part of the two fornix meshes that lies on the midline, listed as its own structure. Two things in it are written by this project and contain no third-party geometry: (1) the solid cut surfaces of a section, built in the browser by rasterising the model's surfaces into a 1.2 mm voxel grid, filling each organ between its own surfaces and labelling tissue by distance to the cortical surface (the 2.4 mm grey-matter rim is schematic, not a measurement); (2) the CSF flow animation, whose ventricles, choroid plexus and superior sagittal sinus are the model's own meshes, while the foramina, apertures, cisterns, subarachnoid space, spinal cord, central canal, lumbar cistern, cauda equina and arachnoid granulations are simplified schematic shapes (the spinal part is shortened and not to scale). Both are marked as schematic in the interface.

## Vessel ends (connector and taper pieces)

The BodyParts3D 4.0 vessels are closed tubes cut off where the segmentation stopped. `scripts/prepare-vessel-ends.mjs` audits every vessel end (`docs/vessel-ends.md`) and adds, under the concept of the vessel they belong to, a thin curved connector tube where a vessel of the same kind lies within 12 mm, and a tapered tip where a small vessel ends in muscle, organ or fascia. These pieces are generated by this project from the vessel meshes themselves (no third-party geometry); they are schematic and their calibre is estimated from the mesh.

## Course-summary structures (paokao)

`scripts/prepare-paokao.mjs` builds, for structures named in the course summary that have no ready-made model in the sources, simplified models (the earlier statement here that the Z-Anatomy export contains none of them was wrong for the retinacula, tendon sheaths and aponeuroses, which the tendon batch below now takes from it): tubes for vessels and nerves, ribbons for ligaments and retinacula, thin shells for fasciae and aponeuroses, translucent boxes for spaces, and thin patches cut from the atlas bone and lung meshes for bone landmarks and lung surface marks. They are generated by this project from standard anatomical descriptions of each structure (positions to be verified by the user against the public sources Gray’s Anatomy 1918 illustrations and OpenStax Anatomy and Physiology) on landmarks measured on the BodyParts3D atlas meshes; the patches are derived from BodyParts3D (CC BY-SA 2.1 Japan). The symmetrical sympathetic trunk and its ganglia now shown come from the Z-Anatomy `nervous.glb` already in the project (CC BY-SA 4.0). Every card says "Schematic model".

## Tendons, retinacula and tendon sheaths of the upper limb

- **Tendons (cut from the muscle meshes).** BodyParts3D draws the distal tendon of a muscle as the tapering end of the muscle mesh. `scripts/lib/tendon-cut.mjs` cuts each upper-limb muscle mesh at the musculotendinous junction (where the cross-section falls to 20 % of its largest value) into a muscle part and a tendon part that share the cut edge; the tendon part is subdivided and smoothed with that edge held fixed (`scripts/tendon/upper-limb-cuts.mjs`). The palmar aponeurosis is the part of the palmaris longus mesh distal to the flexor retinaculum. These parts are derived from BodyParts3D 4.0 (CC BY 4.0) and, for nothing here, from the 3.0 supplement. The muscle parts keep their ids and names; only their distal end is shorter.
- **Retinacula and tendon sheaths (Z-Anatomy).** The flexor and extensor retinaculum of the wrist, the six dorsal compartments, the common flexor tendon sheath and the sheaths of flexor pollicis longus, flexor carpi radialis and of the long head of biceps (intertubercular) are meshes of the Z-Anatomy muscular model, CC BY-SA 4.0 ([LluisV/Z-Anatomy](https://github.com/LluisV/Z-Anatomy), commit `6c7f9016bd5899ac8edafd31b9900c151df42ed6`, `MuscularSystem100.fbx` and `SkeletalSystem100.fbx`; its License.txt also asks for the BodyParts3D credit, CC BY-SA 2.1 Japan). `scripts/extract-zanatomy-limb.mjs` converts centimetres to metres, registers the meshes to this atlas with one similarity transform per side and region (fitted on the bones both models share; residual 0.2 mm at the wrist, about 3 mm at the shoulder), simplifies them and vendors them in `scripts/data/zanatomy-upper-limb.json.gz`, so the build never downloads them. They are adapted and are offered under CC BY-SA 4.0. Only this repository (LluisV/Z-Anatomy) was used, not the nqwrc/3d-anatomy collection.
- **Shoulder-girdle ligaments (generated).** The coraco-acromial, costoclavicular, superior and inferior transverse scapular ligaments are flat bands with thickness written by this project between landmarks measured on the BodyParts3D bone meshes (`scripts/paokao-structures/ligaments-upper-limb.mjs`); they contain no third-party geometry and are marked as schematic on their cards.
- **Branches of the external carotid artery (generated, schematic).** The superior thyroid, ascending pharyngeal, lingual, facial, occipital and posterior auricular arteries the two terminal branches (maxillary and superficial temporal arteries) and branches of those (inferior and superior labial, lateral nasal and angular arteries from the facial artery; frontal and parietal branches of the superficial temporal artery), left and right, are round tubes with wall thickness written by this project (`scripts/paokao-structures/eca-branches.mjs`). Each starts inside the wall of the external carotid artery as the viewer draws it (the Z-Anatomy neck-vessel tube after the load-time raise of the carotid bifurcation; its upper end is moved laterally and backward and the tube narrows upward at load time, modified, so that it lies behind the ramus of the mandible instead of inside it) at a fixed arc length from the bifurcation, follows the standard description of its course on landmarks measured on the BodyParts3D bones, hyoid, laryngeal cartilage and skin, and is kept clear of the bones and the laryngeal cartilages. They contain no third-party geometry; calibre is a typical value and the small twigs are not drawn. Positions are checked against the public sources Gray’s Anatomy (1918 illustrations) and OpenStax Anatomy and Physiology, and the final check is the user's. Every card says 示意模型 (schematic model).

## Tendons, retinacula and ligaments of the lower limb

- **Tendons (cut from the muscle meshes).** Same method as the upper limb (`scripts/lib/tendon-cut.mjs`, specs in `scripts/tendon/lower-limb-cuts.mjs`): quadriceps, hamstring, sartorius, gracilis, iliopsoas, popliteus, tibialis, fibularis, extensor and flexor tendons of the foot and plantaris are cut from BodyParts3D 4.0 muscle meshes (CC BY 4.0) into a muscle part and a tendon part sharing the cut edge. Where a source mesh ran through a bone (`clearBones`) the tendon is lifted out of it, and where it stopped a few millimetres short of its bone (`reachBone`) the end is moved onto the bone. The patellar ligament is the part of the rectus femoris mesh below the apex of the patella.
- **Retinacula and fasciae (Z-Anatomy).** The superior and inferior extensor retinacula of the ankle, the plantar aponeurosis and the medial and lateral patellar retinacula are meshes of the Z-Anatomy muscular model, CC BY-SA 4.0 ([LluisV/Z-Anatomy](https://github.com/LluisV/Z-Anatomy), commit `6c7f9016bd5899ac8edafd31b9900c151df42ed6`; its License.txt also asks for the BodyParts3D credit, CC BY-SA 2.1 Japan). `scripts/extract-zanatomy-leg.mjs` converts centimetres to metres, registers them to this atlas with a similarity transform per side and region (bone centres, then iterated closest point on the bone surfaces; residual about 4 mm), simplifies them and vendors them in `scripts/data/zanatomy-lower-limb.json.gz`. Derived meshes are provided under CC BY-SA 4.0.
- **Ligaments and retinacula built by this project.** The anterior and posterior talofibular, calcaneofibular, anterior tibiotalar and plantar calcaneonavicular (spring) ligaments, the fibular collateral ligament, the tendinous arch of soleus, the pes anserinus and the flexor and fibular retinacula of the ankle are bands, cords and sheets written by this project between landmarks measured on the BodyParts3D bone meshes (`scripts/paokao-structures/ligaments-lower-limb.mjs`); they contain no third-party geometry and are marked as schematic on their cards.

Clitoris and bulbs of the vestibule (female): the model is *Clitoris-MRI-2* by Bioscope (Romain Dewaele), [Thingiverse thing:5027449](https://www.thingiverse.com/thing:5027449), licensed Creative Commons - Attribution - Non-Commercial - Share Alike (CC BY-NC-SA). It was made from an MRI of a pre-menopausal woman without genital cutting, with the method of Abdulcadir et al., "In Vivo Imaging-Based 3-Dimensional Pelvic Prototype Models to Improve Education Regarding Sexual Anatomy and Physiology", J Sex Med 2020;17(9):1590-1602, [doi 10.1016/j.jsxm.2020.05.025](https://doi.org/10.1016/j.jsxm.2020.05.025). Modifications by this project (the licence requires saying so): the single closed surface is cut into six named parts (glans, body, two crura, two bulbs), the triangles are reduced for streaming, and the parts are scaled, rotated and moved to lie on the female hip bones (`scripts/extract-clitoris-mri.mjs`, `scripts/lib/clitoris-place.mjs`); the shape itself is not changed. Because of the Non-Commercial and Share-Alike terms this site stays non-commercial, and this adapted mesh data is offered under CC BY-NC-SA.

## Glands and parts of the neck (head and neck)

- **Thyroid gland, parathyroid glands, parotid gland (Z-Anatomy).** The thyroid gland (one mesh with its isthmus and pyramidal lobe), the four parathyroid glands, the parotid glands, the accessory parotid glands and the parotid ducts are meshes of the Z-Anatomy visceral model, CC BY-SA 4.0 ([LluisV/Z-Anatomy](https://github.com/LluisV/Z-Anatomy), commit `6c7f9016bd5899ac8edafd31b9900c151df42ed6`, `VisceralSystem100.fbx`, registered with `SkeletalSystem100.fbx`; its License.txt also asks for the BodyParts3D credit, CC BY-SA 2.1 Japan). `scripts/extract-zanatomy-headneck.mjs` (a maintainer tool, not run by the build) converts centimetres to metres, registers them to this atlas with one similarity transform per region (fitted on the centres of the hyoid, the laryngeal cartilages and the cervical vertebrae for the neck, residual about 3 mm; on the mandible, the maxillae, the atlas and the axis for the face, residual about 2 mm), welds and simplifies them and vendors them in `scripts/data/zanatomy-head-neck.json.gz`. Modified (已修改): registered, welded and simplified; the thyroid and parathyroid glands moved 12 mm down as one group (the open model places the isthmus level with the cricoid cartilage); the isthmus and the pyramidal lobe are regions of the thyroid mesh near the midline, lifted 0.5 mm. Derived meshes are provided under CC BY-SA 4.0.
- **Sternal and clavicular heads of sternocleidomastoid.** Regions of the BodyParts3D muscle mesh (CC BY-SA 2.1 Japan), the triangles of its two lower bands, lifted 0.5 mm (`scripts/paokao-structures/headneck-neck-parts.mjs`).
- **Superior, middle and inferior cervical ganglia (schematic).** Ovoids written by this project and placed on the Z-Anatomy sympathetic trunk of this atlas; no third-party geometry. Marked as schematic on their cards.
- **Paranasal sinuses, nasal mucosa and pharynx (Z-Anatomy).** The frontal and sphenoid sinuses and the anterior, middle and posterior ethmoidal cells of each side (`SkeletalSystem100.fbx`), and the nasal mucosa, nasopharynx, oropharynx and laryngopharynx (`VisceralSystem100.fbx`) are meshes of the same Z-Anatomy release (CC BY-SA 4.0, commit `6c7f9016bd5899ac8edafd31b9900c151df42ed6`), vendored in `scripts/data/zanatomy-head-neck.json.gz` by `scripts/extract-zanatomy-headneck.mjs`. The sinuses and the nasal mucosa are registered on the bones round the nasal cavity (frontal, sphenoid, ethmoid, maxillae, nasal, zygomatic and palatine bones, vomer; residual about 2 mm), the pharynx on the occipital and sphenoid bones, the cervical vertebrae, the mandible, the hyoid and the laryngeal cartilages (residual about 3 mm). Modified (已修改): registered, welded and simplified; the oropharynx is cut at the level of the palatoglossal arches (the model's mesh runs on forward as the lining of the mouth). Derived meshes are provided under CC BY-SA 4.0.
- **Maxillary sinus (schematic).** Built by this project from the inside of the BodyParts3D maxilla of each side (voxelised, a 1 mm wall left all round, smoothed; `scripts/paokao-structures/headneck-sinuses.mjs`); no third-party sinus geometry. Marked as schematic on its card.
- **Superior and middle nasal conchae, lingual tonsil.** Regions of the BodyParts3D ethmoid (the surface facing the nasal cavity) and tongue (the back third of its dorsum), lifted 0.4–0.5 mm (`scripts/paokao-structures/headneck-pharynx.mjs`).
- **Palatine, pharyngeal and tubal tonsils; vocal fold, vestibular fold, laryngeal ventricle (schematic).** Almond-shaped bodies and swept bands written by this project, placed on the Z-Anatomy pharynx and on the BodyParts3D vocal ligament and thyro-arytenoid of this atlas (`scripts/paokao-structures/headneck-pharynx.mjs`, `scripts/paokao-structures/headneck-larynx-folds.mjs`); no third-party geometry. Marked as schematic on their cards.
- **Abdominal and pelvic vessels (schematic).** The oesophageal branches of the left gastric and left inferior phrenic arteries, the oesophageal vein, the median sacral artery, the iliolumbar and inferior vesical arteries, the lumbar azygos vein and the superficial and deep circumflex iliac veins are tubes written by this project along their textbook courses, started on the BodyParts3D parent vessel of this atlas and placed between the neighbouring atlas meshes (`scripts/paokao-structures/abdomen-vessels.mjs`); no third-party geometry. Marked as schematic on their cards.

## Oesophagus detail mode (食道)

The oesophagus detail package (`models/organ/esophagus/`, built by `scripts/organ-atlas/esophagus.mjs`) shows the oesophagus and the inferior pharyngeal constrictor of BodyParts3D (CC BY 4.0) with the cricoid and thyroid cartilages, trachea, main bronchi, aorta, left atrium, diaphragm, stomach and the vertebrae C5–L1 (also BodyParts3D) for orientation. The oesophagus mesh is smoothed by subdivision and cut off where it enters the stomach (the cut is closed inside the stomach). Its three constrictions, the lower oesophageal sphincter and the oesophagogastric junction, and the cricopharyngeus on the inferior pharyngeal constrictor, are labels on the triangles of those surfaces (the surfaces are cut along planes; no geometry is added), placed by this project where the neighbouring BodyParts3D structures touch the oesophagus, with lengths after the usual anatomical descriptions (schematic).

## Organ detail modes (stomach)

The stomach detail mode (`#/organ/stomach`, built by `scripts/build-organ-atlas.mjs stomach` into `models/organ/stomach/`) uses the BodyParts3D 4.0 stomach, abdominal oesophagus and duodenum that are already in this viewer (CC BY 4.0, The Database Center for Life Science). Modified: the stomach surface is subdivided three times (Loop subdivision) so that it is smooth; oesophagus and duodenum are cut straight with a plane and subdivided once. The stomach regions (cardia, fundus, body, pyloric antrum, pyloric canal) and the markings (greater curvature, lesser curvature, angular incisure, cardial notch, pyloric sphincter band) are labels on the triangles of that same surface, placed by this project from landmarks of the mesh (schematic; no mesh was added).

Vessels, nerves and neighbouring organs of the stomach detail mode: the celiac trunk and its branches (common and proper hepatic, gastroduodenal, splenic, left and right gastric, left and right gastro-epiploic arteries), the gastric and gastro-epiploic veins, the splenic, superior mesenteric and portal veins, the spleen and the pancreas are BodyParts3D 4.0 meshes already in this viewer (CC BY 4.0), copied unchanged except that the superior mesenteric vein is cut at its lower end. The lower parts of the left and right vagus nerves are the Z-Anatomy nerve meshes of this viewer (CC BY-SA 4.0, derived from BodyParts3D, CC BY-SA 2.1 Japan), cut at the neck and chest, so the nerve data of this package remain under CC BY-SA 4.0. The oesophageal plexus, the two celiac ganglia and the two greater splanchnic nerves are the tubes and ganglion shapes built by this project for this viewer. The short and posterior gastric arteries and veins, the anterior vagal trunk, the anterior gastric branches and the celiac plexus are single smooth tubes built by this project along the textbook course (`scripts/organ-atlas/stomach-supply.mjs`); their starting and ending points are placed on the meshes above, and they are marked as schematic on their cards.

## Peritoneum detail mode (腹膜)

The peritoneum detail package (`models/organ/peritoneum/`, built by `scripts/organ-atlas/peritoneum.mjs`) shows the organs, vessels and ducts of the other organ detail packages and of BodyParts3D (CC BY 4.0) for orientation; the mesentery of the small intestine and the transverse mesocolon are BodyParts3D meshes. The greater and lesser omenta, the sigmoid mesocolon, the umbilical ligaments and folds, the splenocolic ligament and the paraduodenal fold are schematic sheets built in this project (示意模型) against the surfaces of those organs; the omental foramen, the paraduodenal fossa and the rectovesical pouch are schematic translucent bodies. They contain no third-party geometry.

## Kidney detail mode (腎)

The kidney detail package (`models/organ/kidney/`, built by `scripts/organ-atlas/kidney.mjs`) shows both kidneys.

- Model: *3D Reference Object Library, kidney-male-left and kidney-male-right, v1.3*, HuBMAP / Human Reference Atlas (Cyberinfrastructure for Network Science Center, Indiana University), built from the Visible Human male data set. Used for the outer surface, the cortex, the renal columns, the medullary pyramids, the papillae and the renal sinus.
- License: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
- Source files: https://cdn.humanatlas.io/digital-objects/ref-organ/kidney-male-left/v1.3/assets/3d-vh-m-kidney-l.glb and https://cdn.humanatlas.io/digital-objects/ref-organ/kidney-male-right/v1.3/assets/3d-vh-m-kidney-r.glb (pinned by sha256 in the build script).
- Modified: each kidney is registered onto the BodyParts3D kidney of this atlas (principal axes, affine fit, then a smooth thin-plate warp; the mean distance between the two outer surfaces is about 0.3 mm), the meshes are welded and renamed.
- Minor calyces, major calyces and the renal pelvis are schematic tubes built in this project (示意模型); the ureter, the suprarenal gland and the renal arteries and veins are BodyParts3D meshes (CC BY 4.0), the vessels and the ureter moved at build time by the renal hilum order shift of the main atlas.
- The perirenal fat, the renal fascia and the pararenal fat are schematic layers built in this project (示意模型) round each kidney and its suprarenal gland; their thickness is kept clear of the neighbouring BodyParts3D organs, muscles and bones (CC BY 4.0).

## Adrenal gland detail mode (腎上腺)

The adrenal detail package (`models/organ/adrenal/`, built by `scripts/organ-atlas/adrenal.mjs`) shows both glands. The outer surface, the kidneys, the aorta, the inferior vena cava and the suprarenal and inferior phrenic vessels are BodyParts3D meshes (CC BY 4.0); the vessels are moved at build time by the renal hilum order shift of the main atlas. The capsule, the three zones of the cortex and the medulla are schematic nested surfaces built in this project from the outer surface (示意模型); they are not tissue sections.


## Uterus, uterine tubes and ovaries detail mode (子宮、輸卵管與卵巢)

The detail package (`models/organ/uterus/`, built by `scripts/organ-atlas/uterus.mjs`) shows the female uterus, tubes and ovaries.

- Model: *3D Reference Object Library, uterus-female v1.2*, and the female pelvis pieces of the united female model (united-female v1.5, already used for the female pelvis of this atlas), HuBMAP / Human Reference Atlas (Cyberinfrastructure for Network Science Center, Indiana University), built from the Visible Human female data set. Used for the uterus (fundus, body, lower uterine segment, cervix, cervical os, cornua), the uterine tubes, the ovaries, the ligaments, the mesenteries and the uterine vessels.
- License: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
- Source file: https://cdn.humanatlas.io/digital-objects/ref-organ/uterus-female/v1.2/assets/3d-vh-f-uterus.glb (pinned by sha256 in the build script).
- Modified: all pieces are placed in the atlas frame with the same similarity transform as the female pelvis of this atlas; the ovaries are subdivided and their surfaces and borders are marked; the intramural parts of the tubes are split by side.
- The uterine cavity, the cervical canal, the medulla of the ovaries and the follicles are schematic (示意模型) built in this project; no external source.

## Abdominal lymphatics detail mode (腹部淋巴)

The abdominal lymph detail package (`models/organ/abdominal-lymph/`, built by `scripts/organ-atlas/abdominal-lymph.mjs`) shows the lymph trunks of the abdomen. The abdominal aorta and its unpaired and iliac branches, the inferior vena cava, the left renal vein and the vertebrae T12–L5 are BodyParts3D meshes (CC BY 4.0), shown for orientation. The cisterna chyli, the start of the thoracic duct, the intestinal trunk and the right and left lumbar trunks are schematic tubes built in this project (示意模型) along the course given by the usual anatomical descriptions, kept clear of the neighbouring vessels, muscles and bones. The lymph node groups have no model (card only).

## Diaphragm detail mode (橫膈)

The diaphragm detail package (`models/organ/diaphragm/`, built by `scripts/organ-atlas/diaphragm.mjs`) shows the diaphragm of BodyParts3D (CC BY 4.0) with the oesophagus, stomach, aorta, inferior vena cava, psoas major muscles and the lower thoracic and upper lumbar skeleton (also BodyParts3D) for orientation. The diaphragm surface is cut along curved borders (no geometry is added): its parts (central tendon, sternal, costal and lumbar parts, right and left crura) and the margins of the oesophageal and vena caval hiatuses are labels on the triangles of that surface, placed by this project after the usual anatomical descriptions (schematic). The median, medial and lateral arcuate ligaments (bands) and the phrenico-oesophageal ligament (a thin cuff) are schematic shapes built in this project (示意模型) and contain no third-party geometry.

## Urinary bladder detail mode (膀胱)

The bladder detail package (`models/organ/bladder/`, built by `scripts/organ-atlas/bladder.mjs`) shows the male bladder.

- Model: *3D Reference Object Library, urinary-bladder-male, v1.2*, HuBMAP / Human Reference Atlas (Cyberinfrastructure for Network Science Center, Indiana University), built from the Visible Human male data set. Used for the wall, the trigone, the two ureteric orifices and the smooth muscle of the neck.
- License: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
- Source file: https://cdn.humanatlas.io/digital-objects/ref-organ/urinary-bladder-male/v1.2/assets/3d-vh-m-urinary-bladder.glb (pinned by sha256 in the build script).
- Modified: the two halves of the wall are merged, welded and subdivided once; the whole set is registered onto the BodyParts3D bladder of this atlas (principal axes, affine fit, then a smooth thin-plate warp; the mean distance between the outer surfaces is about 0.3 mm); the parts of the wall (apex, body, fundus, neck) are marked on the surface.
- The ureterovesical junction is marked on the last 12 mm of each BodyParts3D ureter (CC BY 4.0) before its orifice (示意標示).
- The ureters, the urethra, the prostate and the seminal vesicles are BodyParts3D meshes (CC BY 4.0).

## Prostate and seminal vesicle detail mode (前列腺與精囊)

The prostate detail package (`models/organ/prostate/`, built by `scripts/organ-atlas/prostate.mjs`) shows the male prostate, its ducts, the seminal vesicles and the pelvic part of the vasa deferentia.

- Model: *3D Reference Object Library, prostate-male, v1.2*, HuBMAP / Human Reference Atlas (Cyberinfrastructure for Network Science Center, Indiana University), https://humanatlas.io
- License: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
- Source file: https://cdn.humanatlas.io/digital-objects/ref-organ/prostate-male/v1.2/assets/3d-vh-m-prostate.glb
- Modified: the zones, ducts, utricle, colliculus, seminal vesicles and vasa deferentia are fitted onto the BodyParts3D prostate and seminal vesicles (box fit and one smooth warp for the whole assembly), welded, and the finest ducts are reduced; the two sides of the seminal vesicles are separated; the zones are merged into one surface with a zone marking.
- The bladder, the urethra and the rectum are BodyParts3D meshes (CC BY 4.0).

## Testis and epididymis detail mode (睪丸與副睪)

The testis detail package (`models/organ/testis/`, built by `scripts/organ-atlas/testis.mjs`) shows both testes and epididymides.

- Model: BodyParts3D (DBCLS), https://dbarchive.biosciencedbc.jp/en/bodyparts3d/ , license CC BY 4.0 (the same atlas meshes as the main anatomy view).
- Modified: the testes are welded and subdivided twice for a smooth surface. The epididymides and the start of the vasa deferentia are schematic tubes (示意) built in this project along the back border of each testis (the atlas epididymis is only a small cap); the head, body and tail are marked on the tube.

## Abdominal wall layers detail mode (腹前壁層次)

The abdominal wall package (`models/organ/abdominal-wall/`, built by `scripts/organ-atlas/abdominal-wall.mjs`) shows the layers of the front and sides of the abdominal wall. The skin (cut to the trunk and upper thighs), the external oblique, the linea alba, the psoas major, the iliacus, the muscles of the upper thigh and buttock (merged per side) and the bones are BodyParts3D 4.0 meshes already in this viewer (CC BY 4.0); the internal oblique, transversus abdominis, rectus abdominis, pyramidalis and quadratus lumborum come from the BodyParts3D supplement of this viewer. The superficial fascia of the abdomen (with Camper's fascia marked on it), Scarpa's fascia, the deep fascia of the abdomen, the fascia lata, Colles' fascia and the psoas minor are schematic solids built by this project in the space between the skin and the muscles (示意模型; no external model). The tendinous intersections and the semilunar lines are labels on the triangles of the rectus abdominis and external oblique meshes.

## Fox loading animation images

The fox sprite sheets in `public/assets/fox/` (`walk.webp`, `turn-right.webp`, `turn-left.webp`, `sweep7.webp`) are used for the loading animation and the desk picture in the bottom-right corner. Images: provided by the project owner (使用者提供); used as supplied.


`public/assets/fox/fox-ears.webp` (three frames of the mascot's ears, used at the bottom-right of the landing page on phones): made for this site by the project owner; used as supplied.
