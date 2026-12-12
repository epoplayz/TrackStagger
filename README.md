# TrackStagger

An experimental, offline timeline layout planner for Adobe Premiere Pro editors. Inspired by dense gaming and motion-graphics timelines where overlays and sound effects occupy multiple tracks.

## What it does

- Reads Final Cut Pro XML (`xmeml`) exported by Premiere Pro.
- Displays the original timeline and a suggested staggered layout.
- Suggests vertical moves within a user-selected range of existing video or audio tracks, retaining sequence start/end frame values.
- Avoids known overlaps, linked clips, nested clips, disabled/locked lanes and lanes with transitions or ambiguous timing where detectable.
- Exports a CSV of proposed moves for manual review. Does **not** edit a Premiere project or XML.

## Quick start

1. Export your sequence in Premiere Pro via **File > Export > Final Cut Pro XML**.
2. Download this repository and open `index.html` in a modern desktop browser (no server or npm required).
3. Choose the XML and sequence, then video or audio and a range of existing tracks reserved for overlays or SFX. For example, V2–V4 or A3–A5. Do not include your base footage, dialogue or music tracks.
4. Generate the layout plan and inspect the before/after views. Export the CSV if desired.
5. If you choose to follow suggestions, duplicate your sequence first, then manually move clips vertically without changing their timing. Check the resulting picture and sound.

## Status / limitations

**v0.1.0 — experimental prototype, not tested in Premiere Pro or with real Premiere exports.** The suggestions are not guaranteed to preserve the visual or audio result. Track-level effects, routing, masks, adjustment layers, compositing, unusual XML structures and metadata may not be fully recognized. Linked clip detection relies on exported link references. Unsupported or ambiguous timing can suppress suggestions. No new tracks are created. A crowded or incompatible sequence can produce zero moves. Preview uses frame positions, not media thumbnails. This is not a native Premiere extension and does not apply moves automatically.

No files are uploaded. There are no external dependencies or network requests. The source code was generated with AI assistance and is open for review and improvement. No adoption, compatibility, or production-readiness claims are made.

## Contributing

Feedback, small anonymized XML fixtures (only material you have permission to share), bug reports and improvements are welcome. See `ROADMAP.md` for possible next steps.

## References

- [Adobe: Export a project as Final Cut Pro XML](https://helpx.adobe.com/ie/premiere/desktop/render-and-export/export-files/export-a-project-as-a-final-cut-pro-xml-file.html)
- [Adobe Premiere UXP API reference](https://developer.adobe.com/premiere-pro/uxp/ppro_reference/) (possible future native integration)

## License

MIT. Independent project, not affiliated with Adobe.
