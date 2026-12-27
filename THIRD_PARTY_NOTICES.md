# Third-party notices

## Workout.cool muscle illustration and sample exercise data

This project uses an adapted front/back muscle illustration and selected sample exercise metadata from [Workout.cool](https://github.com/Snouzy/workout-cool).

Copyright (c) 2023 Mathias Bradiceanu

MIT License

Copyright (c) 2023 Mathias Bradiceanu

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the
following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

The bundled `data/sample-exercises.csv` contains three distinct sample exercise records. FORMA only incorporates the relevant sample metadata for Barbell Alternating Reverse Lunges, Bench Hops, and the existing Face Pull entry. It is not the full Workout.cool exercise catalogue.


## SparkyFitness Exercise Library

Source: [CodeWithCJ/SparkyFitnessExerciseLibrary](https://github.com/CodeWithCJ/SparkyFitnessExerciseLibrary)

FORMA's maintainer has obtained permission from the SparkyFitness project author to use the library materials in this project. Keep the permission record with the project. The upstream license and all third-party notices are reproduced here so the source terms remain visible. The standard upstream license is non-commercial; any commercial deployment must be covered by the author's explicit permission.

The FORMA integration uses the exercise catalog metadata and references the upstream demonstration media. It does not use SparkyFitness branding, logo, or character to brand FORMA or imply endorsement.

### SparkyFitness Exercise Library license

Copyright (c) 2025–present codewithcj

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software, data, and associated documentation and media files,
including exercise data, translations, images, animations, and videos (the
"Software"), to use, copy, modify, and distribute the Software for
**non-commercial purposes only**, subject to the following conditions:

1. Non-Commercial Use Only  
   The Software may not be used, directly or indirectly, in any product, service,
   or project primarily intended for or resulting in commercial advantage or
   monetary compensation, without prior written permission from the author.
   Non-commercial use includes personal, educational, or nonprofit activities,
   provided they do not generate revenue.

2. Modifications & Derivative Works  
   You may modify the Software or create derivative works for non-commercial
   purposes. Derivative works are any modified versions of the Software or new
   works that incorporate substantial portions of it. All derivative works
   must also be licensed under these same non-commercial terms unless
   explicitly approved in writing by the author.

3. Distribution  
   You may distribute the Software or derivative works for non-commercial
   purposes, provided that all copies include this copyright notice and
   license in their entirety.

4. Attribution  
   This copyright notice and license must be included in all copies or
   substantial portions of the Software.

5. No Warranty  
   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
   IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
   FITNESS FOR A PARTICULAR PURPOSE, AND NONINFRINGEMENT. IN NO EVENT SHALL
   THE AUTHOR BE LIABLE FOR ANY CLAIM, DAMAGES, OR OTHER LIABILITY ARISING FROM
   THE USE OF THE SOFTWARE.

6. Contributor Assignment  
   By submitting any code, documentation, or other contributions (the
   "Contribution") to this project, you hereby assign **all** right, title,
   and interest in the Contribution to the original author (codewithcj). You
   waive any claim of ownership or compensation for your Contribution, and
   acknowledge that contributions do not grant the contributor any rights to
   use the Software commercially.

   Where a Contribution is a photo or video in which the contributor or
   another person appears, or that was generated or animated from footage or
   images of a person, the contributor may instead grant the original author a
   perpetual, worldwide, irrevocable, royalty-free license to use, modify,
   sublicense, and distribute it, and confirms that every such person has
   consented to that use. For any media Contribution, the contributor confirms
   they have the right to license it under these terms, including under the
   terms of any tool or source material used to make it.

7. Termination  
   This license terminates automatically if you breach any of its terms,
   including using the Software for commercial purposes without permission.
   Upon termination, you must cease all use and distribution of the Software
   and destroy all copies in your possession.

8. Third-Party Material  
   Files listed in NOTICE.md, and media whose metadata names a different
   license or rights holder, are governed by that license instead of these
   terms. Their notices must be kept with them.

9. Trademarks  
   The SparkyFitness name, logo, and character are not licensed under these
   terms. You may not use them to brand or promote a product, service, or
   content, or in a way that suggests endorsement, without prior written
   permission from the author. Redistributing unmodified files in which they
   appear, for non-commercial purposes under these terms, is permitted.

---

For commercial use, licensing, or partnership inquiries, please contact the author:
https://github.com/codewithcj

> **Note:** "codewithcj" refers to the GitHub handle of the original author.


### Exercise data: MIT License

Parts of the exercise names, categories, muscle and equipment data, and instruction text were adapted from an open-source dataset. The SparkyFitness notice reproduces the following notice, which is retained here:

MIT License

Copyright (c) 2026 Hasan Emir Yıldırım

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation and data files (the "Software"),
to deal in the Software without restriction, including without limitation
the rights to use, copy, modify, merge, publish, distribute, sublicense,
and/or sell copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

### Free Exercise DB

The upstream notice states that 1,236 exercise entries include identifiers from [yuhonas/free-exercise-db](https://github.com/yuhonas/free-exercise-db), released under The Unlicense. This dataset is credited as a courtesy. No images from that project are used by this integration.

### Exercise videos by Your Move

The upstream notice identifies 25 exercise videos as originating from [Your Move](https://ymove.app/free-exercise-videos), under its free-video terms. These videos may be used for commercial purposes with credit, but may not be sold or redistributed as a standalone product or video library. They must be credited as **"Exercise video by Your Move"** with a link to [Your Move's exercise API](https://ymove.app/exercise-api). Do not use these videos to train a machine-learning model without a separate written agreement with Your Move. The FORMA detail panel displays the required credit for the videos it embeds.

The remaining SparkyFitness demonstration media is covered by the SparkyFitness license and the permission noted above.


## ExerciseDB V1 online catalogue (AscendAPI)

FORMA includes an optional, read-only ExerciseDB V1 browser in the Exercise Library. It requests small pages from the hosted free API only when the user opens the online tab, searches, browses, or loads another page. The response is not imported into saved exercises, routines, workout history, local storage, or the cloud-sync dataset. The interface displays AscendAPI credit and links to the API documentation.

**Free-tier terms:** AscendAPI documents the hosted V1 tier as 1,500 exercises with 180p GIFs, no API key, strict rate limits, and non-commercial use only. Do not use this free endpoint in a monetized product or commercial deployment. Review the current provider terms before changing how the integration is used.

## RepDB Preview animation samples

The supplied ZIP separates RepDB's free static illustration dataset from its animation preview bundle. FORMA uses the 30-exercise **RepDB Preview** animation sample, not the full paid animation dataset.

The Exercise Library's RepDB Animations tab uses the English preview metadata supplied in `preview.en.json`, reduced to the fields needed for browsing and stored in `js/repdb-animation-data.js`. When an exercise is selected, FORMA requests only that animation from RepDB's official preview host:

- Male character: `https://repdb.co/preview/images/animations/<slug>.webp`
- Female character: `https://repdb.co/preview/female/images/animations/<slug>.webp`

The site also retains five locally bundled, resized sample clips for matched exercises in the existing Encyclopedia. All 30 preview exercises are available in the RepDB Animations tab with a male/female selector. The browser loads only the currently selected clip rather than fetching the entire collection.

**Licence:** RepDB identifies this 30-animation preview pack as **CC BY-NC 4.0**, for evaluation and non-commercial projects only. The preview pack is not a commercial licence and does not grant commercial use of the paid animation collection. Do not use these preview animations in paid apps, advertising-supported products, client work, or other monetized deployments. Obtain a suitable commercial licence directly from RepDB before such use. FORMA displays visible attribution and links to RepDB and the licence.

The separate `repdb-free/` folder in the supplied ZIP contains static exercise illustrations under a different attribution licence; those static assets are not imported by this animation integration.
