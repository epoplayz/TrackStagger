-- Paste into a Script in ServerScriptService after adding OpenMotion to ReplicatedStorage.
local Motion = require(game:GetService("ReplicatedStorage"):WaitForChild("OpenMotion"))
local part = Instance.new("Part")
part.Name = "OpenMotionDemo"
part.Anchored = true
part.Size = Vector3.new(4, 1, 4)
part.Position = Vector3.new(0, 5, 0)
part.Parent = workspace
local tween = Motion.float(part, 3, 1.5)
part.Destroying:Connect(function() tween:Cancel(); tween:Destroy() end)
