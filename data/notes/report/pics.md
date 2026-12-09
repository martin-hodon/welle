# pics -- report

## Structure
49 images, 32 MB, untracked: animals (5, genus names), architecture (7), geography (9 + .comments/ viewer sidecar), minerals (15), plants (3, genus names), stories (10, Disney films)
related: .images/ (1 OpenStax chemistry image, orbital shapes) at repo root

## Applied fixes
none

## Errors / issues
- no note links any image (grep `pics/` = 0) -> pictures and notes are disconnected
- naming mixed: Latin genus (Ceratotherium.jpg), English names with spaces (Mount Fuji.jpg), lowercase minerals (galena.jpg), underscores (The_Lion_King.jpg)
- folder names differ from note folders (animals/plants vs biology, minerals vs nature/minerals, stories ok)

## Reorganization proposals
small
1. move .images/CNX_Chem_06_03_Oshapes.jpg -> pics/science/
2. one naming rule: name exactly as the note term (genus for taxa, place name for places), spaces allowed or not -- pick one
larger
3. mirror note folders (pics/biology, pics/geography, pics/culture, pics/stories, pics/science) so a note `Term` and `pics/<folder>/<Term>.jpg` match -> a viewer/index can show the image next to the term
4. decide git: track pics (32 MB) or keep untracked + backup elsewhere
