-- OpenMotion Toolkit v0.1.0 | Place in a ModuleScript named OpenMotion
local TweenService = game:GetService("TweenService")
local Motion = {}

-- Returns a playing Tween; caller can Cancel() or Destroy() it.
function Motion.tween(instance, goal, duration, style, direction)
    assert(duration > 0, "Duration must be positive")
    local info = TweenInfo.new(duration, style or Enum.EasingStyle.Quad, direction or Enum.EasingDirection.Out)
    local tween = TweenService:Create(instance, info, goal)
    tween:Play()
    return tween
end

-- Use on an anchored BasePart. The supplied offset is in world space.
-- Cancel the returned tween to stop floating; restore original CFrame if needed.
function Motion.float(part, height, halfPeriod)
    assert(part:IsA("BasePart") and part.Anchored, "An anchored BasePart is required")
    assert(halfPeriod > 0, "Half period must be positive")
    local goal = {CFrame = part.CFrame + Vector3.new(0, height, 0)}
    local info = TweenInfo.new(halfPeriod, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true)
    local tween = TweenService:Create(part, info, goal)
    tween:Play()
    return tween
end

-- Client-side camera transition. Caller manages CameraType and restoration.
function Motion.cameraTo(camera, target, duration)
    assert(camera:IsA("Camera") and camera.CameraType == Enum.CameraType.Scriptable, "Use a Scriptable Camera")
    return Motion.tween(camera, {CFrame = target}, duration, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut)
end

-- Animate a dedicated UIScale from a smaller value to its original scale.
function Motion.pop(scale, duration, startFactor)
    assert(scale:IsA("UIScale"), "Pass a UIScale instance")
    local factor = startFactor or 0.75
    assert(factor > 0 and factor <= 1, "startFactor must be in (0, 1]")
    assert(duration > 0, "Duration must be positive")
    local target = scale.Scale
    scale.Scale = target * factor
    return Motion.tween(scale, {Scale = target}, duration, Enum.EasingStyle.Back, Enum.EasingDirection.Out)
end

return Motion
