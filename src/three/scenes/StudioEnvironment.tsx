import { Environment, Lightformer } from '@react-three/drei'

/**
 * Fully procedural studio lighting (no HDR downloads): long strip softboxes create the
 * classic vertical highlights seen in fragrance photography, plus a warm gold rim.
 */
export function StudioEnvironment({ intensity = 1 }: { intensity?: number }) {
  return (
    <>
      <Environment resolution={256} frames={1} background={false}>
        <Lightformer form="rect" intensity={2.2 * intensity} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 4, 1]} />
        <Lightformer form="rect" intensity={5 * intensity} position={[-4.5, 0.5, 1.5]} rotation-y={Math.PI / 2} scale={[0.5, 10, 1]} />
        <Lightformer form="rect" intensity={3.5 * intensity} color="#ffe2b0" position={[4.5, 0.5, 0.5]} rotation-y={-Math.PI / 2} scale={[0.35, 10, 1]} />
        <Lightformer form="rect" intensity={1.6 * intensity} position={[2.5, 1, 5]} scale={[1.2, 6, 1]} />
        <Lightformer form="ring" intensity={2.4 * intensity} color="#C6A15B" position={[0, 1, -7]} scale={5} />
        <Lightformer form="rect" intensity={0.8 * intensity} color="#E4C98C" position={[0, -4, 2]} rotation-x={-Math.PI / 2} scale={[8, 2, 1]} />
      </Environment>
      <ambientLight intensity={0.12} />
      <spotLight position={[3, 6, 4]} angle={0.4} penumbra={1} intensity={60 * intensity} color="#fff4e0" decay={2} />
      <pointLight position={[-3, 1.5, -2.5]} intensity={18 * intensity} color="#C6A15B" decay={2} />
    </>
  )
}
