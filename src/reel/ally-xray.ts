import * as THREE from 'three'

/**
 * Teammates seen through walls, as the game's team outline shows them: the
 * part of the body hidden behind something is filled dark with a blue rim,
 * and the fill turns red from the feet up by the health the player has lost.
 * Parts in plain view are left alone.
 *
 * Drawn straight after the world, while its depth buffer is still there:
 *  1. the bodies again, writing only the stencil where they are the surface in
 *     view, so the fill never covers a visible part;
 *  2. the fill with the depth test off, wherever the stencil is still clear;
 *  3. the rim: the bodies shifted a few pixels each way, only where they land
 *     behind the world and on no body.
 */

export type XrayAlly = {
  /** The player's model and held weapon. */
  groups: readonly THREE.Object3D[]
  /** World height below which the fill is red; null when the health is unknown. */
  redBelow: number | null
  /**
   * World height below which nothing is drawn. Feet sink a little into the
   * floor, which would otherwise count as hidden and outline every boot.
   */
  floor: number
}

const FILL = new THREE.Color(0.02, 0.035, 0.07)
const HURT = new THREE.Color(0.86, 0.1, 0.13)
const RIM = new THREE.Color(0.33, 0.62, 1)
const RINGS: readonly { radius: number; opacity: number }[] = [
  { radius: 1.5, opacity: 0.95 },
  { radius: 3.5, opacity: 0.45 },
  { radius: 6, opacity: 0.18 }
]
const DIRECTIONS = Array.from({ length: 8 }, (_, index) => {
  const angle = (index * Math.PI) / 4
  return [Math.cos(angle), Math.sin(angle)] as const
})

const stencil = (func: THREE.StencilFunc, pass: THREE.StencilOp): Partial<THREE.MaterialParameters> => ({
  stencilWrite: true,
  stencilFunc: func,
  stencilRef: 0,
  stencilFail: THREE.KeepStencilOp,
  stencilZFail: THREE.KeepStencilOp,
  stencilZPass: pass
})

const fillMaterial = (): THREE.ShaderMaterial =>
  new THREE.ShaderMaterial({
    vertexShader: `
varying float vHeight;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vHeight = world.z;
  gl_Position = projectionMatrix * viewMatrix * world;
}`,
    fragmentShader: `
uniform vec3 fill;
uniform vec3 hurt;
uniform float redBelow;
uniform float floorHeight;
varying float vHeight;
void main() {
  if (vHeight < floorHeight) discard;
  gl_FragColor = vHeight < redBelow ? vec4(hurt, 0.8) : vec4(fill, 0.78);
}`,
    uniforms: { fill: { value: FILL }, hurt: { value: HURT }, redBelow: { value: -1e9 }, floorHeight: { value: -1e9 } },
    side: THREE.DoubleSide,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    ...stencil(THREE.EqualStencilFunc, THREE.IncrementStencilOp)
  })

export class AllyXray {
  private readonly scene = new THREE.Scene()
  private readonly proxies = new WeakMap<THREE.Mesh, THREE.Mesh>()
  private readonly fills = new WeakMap<THREE.Mesh, THREE.ShaderMaterial>()
  private readonly made: THREE.Material[] = []
  private readonly resolution = new THREE.Vector2(1, 1)

  // Slightly towards the camera, so a body always passes against its own depth.
  private readonly mask = new THREE.MeshBasicMaterial({
    colorWrite: false,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -4,
    ...stencil(THREE.AlwaysStencilFunc, THREE.IncrementStencilOp)
  })

  private readonly rim = new THREE.ShaderMaterial({
    vertexShader: `
uniform vec2 shift;
uniform vec2 resolution;
varying float vHeight;
void main() {
  vHeight = (modelMatrix * vec4(position, 1.0)).z;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position.xy += shift * 2.0 / resolution * gl_Position.w;
}`,
    fragmentShader: `
uniform vec3 color;
uniform float opacity;
uniform float floorHeight;
varying float vHeight;
void main() {
  if (vHeight < floorHeight) discard;
  gl_FragColor = vec4(color, opacity);
}`,
    uniforms: {
      shift: { value: new THREE.Vector2() },
      resolution: { value: this.resolution },
      color: { value: RIM },
      opacity: { value: 1 },
      floorHeight: { value: -1e9 }
    },
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    // Only where the shifted body lies behind the world.
    depthFunc: THREE.GreaterDepth,
    ...stencil(THREE.EqualStencilFunc, THREE.IncrementStencilOp)
  })

  /** Draws the allies over the world just rendered; call before its depth is cleared. */
  render(
    renderer: THREE.WebGLRenderer,
    camera: THREE.Camera,
    allies: readonly XrayAlly[],
    width: number,
    height: number
  ): void {
    this.scene.clear()
    const meshes: { proxy: THREE.Mesh; fill: THREE.ShaderMaterial }[] = []
    for (const ally of allies) {
      for (const group of ally.groups) {
        group.traverse((child) => {
          const source = child as THREE.Mesh
          if (!source.isMesh) return
          const proxy = this.proxy(source)
          proxy.matrix.copy(source.matrixWorld)
          const fill = this.fills.get(source) as THREE.ShaderMaterial
          fill.uniforms.redBelow.value = ally.redBelow ?? -1e9
          fill.uniforms.floorHeight.value = ally.floor
          // The rim is one material for every ally, so each mesh sets its own floor.
          proxy.onBeforeRender = (_renderer, _scene, _camera, _geometry, material) => {
            const uniform = (material as THREE.ShaderMaterial).uniforms?.floorHeight
            if (!uniform || material !== this.rim) return
            uniform.value = ally.floor
            ;(material as THREE.ShaderMaterial).uniformsNeedUpdate = true
          }
          this.scene.add(proxy)
          meshes.push({ proxy, fill })
        })
      }
    }
    if (!meshes.length) return
    this.resolution.set(width, height)

    for (const { proxy } of meshes) proxy.material = this.mask
    renderer.render(this.scene, camera)
    for (const { proxy, fill } of meshes) proxy.material = fill
    renderer.render(this.scene, camera)
    for (const { proxy } of meshes) proxy.material = this.rim
    for (const ring of RINGS) {
      this.rim.uniforms.opacity.value = ring.opacity
      for (const [x, y] of DIRECTIONS) {
        this.rim.uniforms.shift.value.set(x * ring.radius, y * ring.radius)
        renderer.render(this.scene, camera)
      }
    }
  }

  /** A second mesh over the same vertex buffers, so the model itself is never touched. */
  private proxy(source: THREE.Mesh): THREE.Mesh {
    let proxy = this.proxies.get(source)
    if (!proxy) {
      const fill = fillMaterial()
      this.made.push(fill)
      proxy = new THREE.Mesh(source.geometry, fill)
      proxy.frustumCulled = false
      proxy.matrixAutoUpdate = false
      this.proxies.set(source, proxy)
      this.fills.set(source, fill)
    }
    return proxy
  }

  dispose(): void {
    this.scene.clear()
    this.mask.dispose()
    this.rim.dispose()
    for (const material of this.made) material.dispose()
  }
}
