import * as THREE from 'three'
import { Wad } from '../Parsers/Wad.ts'
import { type BulletPath, BulletPaths } from './bullet-path.ts'
import { isFirearmEvent } from '../Replay/WeaponPlayback.ts'
import type { ReplayFrameSample } from './replay-session.ts'

/** The game's file of marks on walls, and its bullet holes in there. */
const DECAL_FILE = 'decals.wad'
const HOLE_NAMES = ['{shot1', '{shot2', '{shot3', '{shot4', '{shot5']
/** The game's own limit (mp_decals); the oldest hole goes first. */
const MAX_HOLES = 300
const RANGE = 8192
/** Kept off the wall by this much, so the two never flicker. */
const LIFT = 0.15
/** Bullets traced per frame while playing. */
const PER_FRAME = 12

type Pending = BulletPath & { bodies: THREE.Box3[] }

/**
 * Bullet holes on the map. A recording has no message for them: the game's
 * client makes them itself from each shot, and so does this. They stay until
 * the round is over.
 */
export class BulletHoles {
  private readonly paths = new BulletPaths()
  private readonly raycaster = new THREE.Raycaster()
  private readonly pending: Pending[] = []
  private readonly group = new THREE.Group()
  private meshes: THREE.InstancedMesh[] = []
  private placed: { mesh: THREE.InstancedMesh; index: number }[] = []
  private next = 0
  private readonly map: THREE.Object3D

  constructor(parent: THREE.Object3D, map: THREE.Object3D, file: (path: string) => Promise<ArrayBuffer | null>) {
    this.map = map
    this.raycaster.far = RANGE
    parent.add(this.group)
    void file(DECAL_FILE)
      .then((buffer) => {
        if (buffer) this.load(buffer)
      })
      .catch((error) => console.warn('[reel] no bullet holes', error))
  }

  /** Notes the shots of a sample; their holes appear with the next frames drawn. */
  add(sample: ReplayFrameSample): void {
    const shots = sample.shots.filter((shot) => isFirearmEvent(shot.weapon))
    if (!shots.length) return
    const bodies = new Map<number, THREE.Box3>()
    for (const player of sample.players) {
      if (!player.alive) continue
      const [x, y, z] = player.transform.origin
      const half = Number(player.entity.usehull) === 1 ? 18 : 36
      bodies.set(player.entityIndex, new THREE.Box3(new THREE.Vector3(x - 16, y - 16, z - half), new THREE.Vector3(x + 16, y + 16, z + half)))
    }
    for (const path of this.paths.of({ ...sample, shots })) {
      this.pending.push({ ...path, bodies: [...bodies].filter(([index]) => index !== path.shooter).map(([, box]) => box) })
    }
    if (this.pending.length > MAX_HOLES) this.pending.splice(0, this.pending.length - MAX_HOLES)
  }

  /** Makes the noted holes, a few at a time, or `all` of them after a jump in time. */
  update(all = false): void {
    if (!this.meshes.length) return
    for (const path of this.pending.splice(0, all ? this.pending.length : PER_FRAME)) this.trace(path)
  }

  clear(): void {
    this.pending.length = 0
    this.placed = []
    this.next = 0
    this.paths.clear()
    for (const mesh of this.meshes) mesh.count = 0
  }

  dispose(): void {
    this.clear()
    this.group.removeFromParent()
    for (const mesh of this.meshes) {
      const material = mesh.material as THREE.MeshBasicMaterial
      material.map?.dispose()
      material.dispose()
      mesh.geometry.dispose()
      mesh.dispose()
    }
    this.meshes = []
  }

  private load(buffer: ArrayBuffer): void {
    for (const entry of Wad.parse(buffer, DECAL_FILE).entries) {
      if ((entry.type !== 'decal' && entry.type !== 'texture') || !HOLE_NAMES.includes(entry.name.toLowerCase())) continue
      const texture = new THREE.DataTexture(entry.data, entry.width, entry.height, THREE.RGBAFormat)
      texture.magFilter = THREE.LinearFilter
      texture.minFilter = THREE.LinearMipmapLinearFilter
      texture.generateMipmaps = true
      texture.needsUpdate = true
      const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
      // One pixel of the artwork is one unit of the world, as in the game.
      const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(entry.width, entry.height), material, MAX_HOLES)
      mesh.count = 0
      mesh.frustumCulled = false
      this.group.add(mesh)
      this.meshes.push(mesh)
    }
  }

  private trace(path: Pending): void {
    const { ray } = this.raycaster
    ray.origin.fromArray(path.from)
    ray.direction.fromArray(path.direction)
    const hit = this.raycaster
      .intersectObject(this.map, true)
      // A bullet flies through the holes of a fence or a grate.
      .find(({ object }) => !((object as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.alphaTest.value)
    if (!hit?.face) return
    // Map faces wind the other way round, so their own normal points into the wall.
    const normal = hit.face.normal.clone().negate()
    // The back of a wall comes first only for a bullet that left through the sky.
    if (normal.dot(ray.direction) >= 0) return
    const reach = hit.distance * hit.distance
    const point = new THREE.Vector3()
    if (path.bodies.some((box) => ray.intersectBox(box, point) && point.distanceToSquared(ray.origin) < reach)) return
    this.place(hit.point, normal)
  }

  private place(point: THREE.Vector3, normal: THREE.Vector3): void {
    // Chosen by the spot, so the same shot has the same hole after a jump in time.
    const mesh = this.meshes[Math.abs(Math.floor(point.x) * 7 + Math.floor(point.y) * 13 + Math.floor(point.z) * 17) % this.meshes.length]
    const up = Math.abs(normal.z) > 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, 1)
    const across = new THREE.Vector3().crossVectors(up, normal).normalize()
    up.crossVectors(normal, across)
    const matrix = new THREE.Matrix4().makeBasis(across, up, normal).setPosition(point.clone().addScaledVector(normal, LIFT))
    let spot: { mesh: THREE.InstancedMesh; index: number }
    if (this.placed.length < MAX_HOLES) {
      spot = { mesh, index: mesh.count++ }
      this.placed.push(spot)
    } else {
      // Takes the place of the oldest one, artwork included.
      spot = this.placed[this.next]
      this.next = (this.next + 1) % MAX_HOLES
    }
    spot.mesh.setMatrixAt(spot.index, matrix)
    spot.mesh.instanceMatrix.needsUpdate = true
  }
}
