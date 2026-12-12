# OpenMotion Toolkit

A starter collection of editable motion tools for Adobe After Effects and Roblox Studio. Designed for independent editors, motion designers and game creators. Experimental v0.1.0; not yet tested in either host application.

## After Effects

1. Extract the ZIP. Open a composition and create a test solid or shape layer.
2. Choose File > Scripts > Run Script File and select `after-effects/OpenMotion.jsx`.
3. Select one or more layers, choose a preset, adjust amplitude and frequency, and click Apply Motion.
4. Play the timeline. Ctrl+Z undoes the operation.

| Preset | Amplitude | Frequency |
|---|---|---|
| Float | Pixels | Cycles/second |
| Shake | Approximate pixels | Wiggles/second |
| Pulse | Percent of existing scale | Cycles/second |
| Swing | Degrees | Cycles/second |

Existing expressions are skipped by default. Locked layers, unsupported properties and separated Position dimensions are skipped. Use a test composition first. For a dockable panel, place the JSX in After Effects' Scripts/ScriptUI Panels folder and restart AE. A floating window is enough for initial tests.

## Roblox Studio

1. Open a test Baseplate. In Explorer, create a ModuleScript named `OpenMotion` inside ReplicatedStorage.
2. Replace its contents with `roblox/OpenMotion.luau`.
3. Create a Script inside ServerScriptService and paste `roblox/FloatDemo.server.luau` into it.
4. Click Play. An anchored platform should move up and down smoothly.

The module also provides generic property tweening, cinematic camera movement and UI pop animation. Example UI usage in a LocalScript with a UIScale child of the GUI element:

```lua
local Motion = require(game:GetService("ReplicatedStorage"):WaitForChild("OpenMotion"))
Motion.pop(script.Parent:WaitForChild("UIScale"), 0.35, 0.75)
```

Example camera use in a LocalScript (in StarterPlayerScripts):

```lua
local Motion = require(game:GetService("ReplicatedStorage"):WaitForChild("OpenMotion"))
local camera = workspace.CurrentCamera
local oldType = camera.CameraType
local oldCFrame = camera.CFrame
camera.CameraType = Enum.CameraType.Scriptable
local target = CFrame.lookAt(Vector3.new(12, 9, 12), Vector3.new(0, 3, 0))
local tween = Motion.cameraTo(camera, target, 2)
tween.Completed:Wait()
-- Restore normal gameplay camera after the demonstration.
camera.CFrame = oldCFrame
camera.CameraType = oldType
tween:Destroy()
```

Avoid overlapping tweens on the same property; cancel/destroy previous tweens before starting a replacement. For Roblox character rig animation, use the Roblox Animation Editor; this version does not generate rig keyframes or export animation assets.

## Test status

`node tests/check-ae.cjs` runs a JavaScript syntax and expression smoke test with mocked AE values. This is not a test inside After Effects. Roblox runtime testing is still required. See TESTING.md.

## Contributing

Report bugs with app version, steps to reproduce, expected and actual behavior. Contributions could add rig utilities, easing presets, demos or accessibility improvements. Do not submit copyrighted assets or private client files. No third-party assets are bundled.

## License

MIT. This is a proposed starter release; review the code and license before publishing it under your account. No existing users, downloads or external contributors are claimed.

## References

- Adobe expression basics: https://helpx.adobe.com/after-effects/desktop/work-with-expressions/expression-basics/expression-language.html
- AE scripting property reference: https://ae-scripting.docsforadobe.dev/property/property/
- Roblox TweenService: https://create.roblox.com/docs/reference/engine/classes/TweenService
