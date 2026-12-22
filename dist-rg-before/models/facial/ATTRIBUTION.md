# BodyParts3D facial and masticatory muscle data

BodyParts3D, Copyright© The Database Center for Life Science licensed by CC Attribution-Share Alike 2.1 Japan.

These adapted data remain licensed under [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/).

Source: [official BodyParts3D 3.0 archive](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/20110915/BodyParts3D_3.0_obj_95.zip). [Archive license](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/20110915/README_e.html).

Changes: 47 facial/masticatory muscles selected; similarity-registered to the 4.0 coordinate frame using shared bone geometry; converted from millimeters/Z-up to meters/Y-up; normals quantized to Int16; indexed binary packaging. Source topology is unchanged. Registration is for educational visualization, not patient-specific measurement or specialist validation. Zygomaticus minor (left and right) is moved at packaging time onto a shorter course (about 34 mm, parallel to zygomaticus major, from the zygomatic bone to the lateral upper lip): each vertex keeps its place along the long axis and its offset across it, vertices are pushed out of the zygomatic bone and maxilla; vertex count and triangles unchanged (modified).

This separate facial dataset uses a share-alike license. Do not relabel it with the 4.0 archive's CC BY 4.0 license.


MJ Anatomy streams the binary geometry from the immutable OMFAtlas commit c835665a9ade09ee0b993cee6eee1b25b7f7311b; this metadata and the adapted geometry retain the source CC BY-SA 2.1 Japan terms.

The OMFAtlas repository that hosted that commit is no longer reachable. The same bytes (sha256 7f24687034d706fc08830f617da35f77cb951cd77621a562fa064fa09d5a1b69) are kept in `vendor/facial/facial.bin`, outside `public/`, under the same CC BY-SA 2.1 Japan terms; they were verified against the pinned hash before being added, and the build checks the hash on every use. The data derive from the BodyParts3D 3.0 archive cited above.

