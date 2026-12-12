# Manual test checklist

## After Effects
- [ ] Script launches on a test comp.
- [ ] Float moves a 2D layer vertically and preserves X position.
- [ ] Float preserves Z on a 3D layer.
- [ ] Shake changes position; pulse changes scale; swing changes rotation.
- [ ] Existing expression is untouched unless Replace is checked.
- [ ] Invalid input is rejected; locked layers are skipped.
- [ ] Ctrl+Z restores previous expressions.

## Roblox
- [ ] Float demo creates an anchored part that oscillates vertically.
- [ ] Generic tween reaches goal.
- [ ] UI pop returns UIScale to original scale.
- [ ] LocalScript camera example transitions and restores the camera.
- [ ] Cancelling a float stops movement.

Record actual app versions and results before publishing a stable release.
