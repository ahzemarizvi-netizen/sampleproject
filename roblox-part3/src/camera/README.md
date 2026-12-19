Camera direction lives next to the action in `src/scenes/scene*.ts` (`shots(t, [...])` lists with eased
position/look/fov keys plus a subtle `handheld()` drift). `src/environments/World3D.tsx` → `CameraRig`
applies the result each frame and widens authored lens values by `PORTRAIT_FOV` for the 9:16 frame.
