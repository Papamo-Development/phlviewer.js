import * as THREE from 'three'
import type { StudioModel, StudioTexture } from '../Parsers/StudioModel.ts'

// GoldSrc studio texture flags.
const NF_ADDITIVE = 0x20
const NF_MASKED = 0x40

const MODEL_VERTEX = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

// Models are drawn unlit but scaled by the light under them, so players do
// not glow against the lightmapped world. Raw colours match the world shader.
const MODEL_FRAGMENT = `
uniform sampler2D diffuse;
uniform float light;
uniform bool alphaTest;
uniform float opacity;
varying vec2 vUv;
void main() {
  vec4 color = texture2D(diffuse, vUv);
  if (alphaTest && color.a < 0.5) discard;
  gl_FragColor = vec4(color.rgb * light, color.a * opacity);
}`

const textureFor = (texture: StudioTexture): THREE.DataTexture => {
  const result = new THREE.DataTexture(texture.data, texture.width, texture.height, THREE.RGBAFormat)
  result.magFilter = THREE.LinearFilter
  result.minFilter = THREE.LinearMipmapLinearFilter
  result.generateMipmaps = true
  result.wrapS = THREE.RepeatWrapping
  result.wrapT = THREE.RepeatWrapping
  result.needsUpdate = true
  return result
}

/**
 * Three.js view of a StudioModel. The model skins its vertices on the CPU into
 * its own interleaved arrays (position, uv); this object shares those arrays
 * with the GPU and re-uploads them after each pose.
 */
export class StudioObject {
  readonly group = new THREE.Group()
  readonly model: StudioModel
  private readonly buffers: THREE.InterleavedBuffer[] = []
  private readonly materials: THREE.ShaderMaterial[] = []

  /** `textures` overrides the model's own, for models whose textures live in a `T.mdl`. */
  constructor(model: StudioModel, textures: StudioTexture[] = model.textures) {
    this.model = model
    const maps = textures.map(textureFor)
    for (const mesh of model.meshes) {
      const texture = textures[mesh.textureIndex]
      const map = maps[mesh.textureIndex]
      if (!texture || !map) continue
      const buffer = new THREE.InterleavedBuffer(mesh.vertices, 5)
      buffer.setUsage(THREE.DynamicDrawUsage)
      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.InterleavedBufferAttribute(buffer, 3, 0))
      geometry.setAttribute('uv', new THREE.InterleavedBufferAttribute(buffer, 2, 3))
      const additive = (texture.flags & NF_ADDITIVE) !== 0
      const material = new THREE.ShaderMaterial({
        vertexShader: MODEL_VERTEX,
        fragmentShader: MODEL_FRAGMENT,
        uniforms: {
          diffuse: { value: map },
          light: { value: 1 },
          alphaTest: { value: (texture.flags & NF_MASKED) !== 0 },
          opacity: { value: 1 }
        },
        side: THREE.DoubleSide,
        transparent: additive,
        depthWrite: !additive,
        blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending
      })
      const object = new THREE.Mesh(geometry, material)
      // Skinned vertices move outside the bind-pose bounds.
      object.frustumCulled = false
      this.group.add(object)
      this.buffers.push(buffer)
      this.materials.push(material)
    }
  }

  /** Uploads vertices after the StudioModel was posed. */
  commit(): void {
    for (const buffer of this.buffers) buffer.needsUpdate = true
  }

  setLight(light: number): void {
    for (const material of this.materials) material.uniforms.light.value = light
  }

  dispose(): void {
    for (const material of this.materials) {
      ;(material.uniforms.diffuse.value as THREE.Texture).dispose()
      material.dispose()
    }
    this.group.traverse((child) => (child as THREE.Mesh).geometry?.dispose())
  }
}
