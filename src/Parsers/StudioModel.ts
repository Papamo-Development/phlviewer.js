import { mat4, quat, vec3 } from 'gl-matrix'

export type StudioTexture = {
  name: string
  flags: number
  width: number
  height: number
  data: Uint8Array
}

export type StudioMesh = {
  textureIndex: number
  vertices: Float32Array
  positions: Float32Array
  boneIndices: Uint8Array
}

type StudioBone = {
  name: string
  parent: number
  values: Float32Array
  scales: Float32Array
}

type StudioAttachment = {
  bone: number
  origin: vec3
}

type StudioSequenceEvent = {
  frame: number
  event: number
  options: string
}

type StudioSequence = {
  label: string
  fps: number
  flags: number
  frameCount: number
  blendCount: number
  animationIndex: number
  linearMovement: vec3
  events: StudioSequenceEvent[]
}

type StudioBonePoses = {
  positions: vec3[]
  rotations: quat[]
}

const LOOPING = 1

/**
 * A model file's textures and skin table. Large GoldSrc models keep both in a
 * separate `nameT.mdl` with the same header layout.
 */
const readTextures = (buffer: ArrayBuffer): { textures: StudioTexture[]; skinReferences: number[] } => {
  const view = new DataView(buffer)
  const bytes = new Uint8Array(buffer)
  const i32 = (offset: number) => view.getInt32(offset, true)
  const u16 = (offset: number) => view.getUint16(offset, true)
  const str = (offset: number, length: number) => {
    let end = offset
    while (end < offset + length && bytes[end] !== 0) end++
    return new TextDecoder().decode(bytes.subarray(offset, end))
  }
  const textures: StudioTexture[] = []
  const textureCount = i32(180)
  const textureIndex = i32(184)
  for (let i = 0; i < textureCount; i++) {
    const offset = textureIndex + i * 80
    const flags = i32(offset + 64)
    const width = i32(offset + 68)
    const height = i32(offset + 72)
    const dataIndex = i32(offset + 76)
    const paletteIndex = dataIndex + width * height
    const data = new Uint8Array(width * height * 4)
    for (let pixel = 0; pixel < width * height; pixel++) {
      const color = bytes[dataIndex + pixel]
      data[pixel * 4] = bytes[paletteIndex + color * 3]
      data[pixel * 4 + 1] = bytes[paletteIndex + color * 3 + 1]
      data[pixel * 4 + 2] = bytes[paletteIndex + color * 3 + 2]
      data[pixel * 4 + 3] = (flags & 0x40) !== 0 && color === 255 ? 0 : 255
    }
    textures.push({ name: str(offset, 64), flags, width, height, data })
  }

  const skinReferences: number[] = []
  const skinReferenceCount = i32(192)
  const skinIndex = i32(200)
  for (let i = 0; i < skinReferenceCount; i++) {
    skinReferences.push(u16(skinIndex + i * 2))
  }
  return { textures, skinReferences }
}

export class StudioModel {
  name: string
  textures: StudioTexture[]
  meshes: StudioMesh[]
  sequences: StudioSequence[]

  private view: DataView
  private bytes: Uint8Array
  private bones: StudioBone[]
  private attachments: StudioAttachment[]
  private lastBoneTransforms: mat4[] = []

  constructor(
    name: string,
    textures: StudioTexture[],
    meshes: StudioMesh[],
    sequences: StudioSequence[],
    bones: StudioBone[],
    attachments: StudioAttachment[],
    buffer: ArrayBuffer
  ) {
    this.name = name
    this.textures = textures
    this.meshes = meshes
    this.sequences = sequences
    this.bones = bones
    this.attachments = attachments
    this.view = new DataView(buffer)
    this.bytes = new Uint8Array(buffer)
    this.updateVertices(0, 0)
  }

  private animationValue(sequence: StudioSequence, blendIndex: number, boneIndex: number, channel: number, frame: number) {
    const bone = this.bones[boneIndex]
    const base = bone.values[channel]
    if (!sequence.animationIndex) {
      return base
    }

    const animationOffset = sequence.animationIndex + (blendIndex * this.bones.length + boneIndex) * 12
    const valueOffset = this.view.getUint16(animationOffset + channel * 2, true)
    if (!valueOffset) {
      return base
    }

    let cursor = animationOffset + valueOffset
    let remaining = frame
    while (remaining >= this.bytes[cursor + 1] && this.bytes[cursor + 1] > 0) {
      remaining -= this.bytes[cursor + 1]
      cursor += (this.bytes[cursor] + 1) * 2
    }

    const valid = this.bytes[cursor]
    const valueIndex = valid > remaining ? remaining + 1 : valid
    const value = valueIndex > 0 ? this.view.getInt16(cursor + valueIndex * 2, true) : 0
    return base + value * bone.scales[channel]
  }

  private animationPoses(sequenceIndex: number, requestedFrame: number, animationBlendIndex: number) {
    const sequence = this.sequences[sequenceIndex] ?? this.sequences[0]
    if (!sequence) {
      return {
        positions: this.bones.map(() => vec3.create()),
        rotations: this.bones.map(() => quat.create())
      }
    }

    const lastFrame = Math.max(sequence.frameCount - 1, 0)
    let frame = requestedFrame
    if ((sequence.flags & LOOPING) !== 0 && lastFrame > 0) {
      frame %= lastFrame
    } else {
      frame = Math.min(frame, lastFrame)
    }
    const frame0 = Math.floor(frame)
    const frame1 = (sequence.flags & LOOPING) !== 0 && lastFrame > 0
      ? (frame0 + 1) % lastFrame
      : Math.min(frame0 + 1, lastFrame)
    const blend = frame - frame0

    const positions: vec3[] = []
    const rotations: quat[] = []

    for (let boneIndex = 0; boneIndex < this.bones.length; boneIndex++) {
      const position0 = vec3.create()
      const position1 = vec3.create()
      for (let channel = 0; channel < 3; channel++) {
        position0[channel] = this.animationValue(sequence, animationBlendIndex, boneIndex, channel, frame0)
        position1[channel] = this.animationValue(sequence, animationBlendIndex, boneIndex, channel, frame1)
      }
      vec3.lerp(position0, position0, position1, blend)

      const rotation0 = quat.create()
      const rotation1 = quat.create()
      const eulerQuaternion = (frameIndex: number, output: quat) => {
        const x = this.animationValue(sequence, animationBlendIndex, boneIndex, 3, frameIndex) * 0.5
        const y = this.animationValue(sequence, animationBlendIndex, boneIndex, 4, frameIndex) * 0.5
        const z = this.animationValue(sequence, animationBlendIndex, boneIndex, 5, frameIndex) * 0.5
        const sx = Math.sin(x)
        const cx = Math.cos(x)
        const sy = Math.sin(y)
        const cy = Math.cos(y)
        const sz = Math.sin(z)
        const cz = Math.cos(z)
        quat.set(output,
          sx * cy * cz - cx * sy * sz,
          cx * sy * cz + sx * cy * sz,
          cx * cy * sz - sx * sy * cz,
          cx * cy * cz + sx * sy * sz
        )
      }
      eulerQuaternion(frame0, rotation0)
      eulerQuaternion(frame1, rotation1)
      const rotation = quat.create()
      quat.slerp(rotation, rotation0, rotation1, blend)
      positions.push(position0)
      rotations.push(rotation)
    }
    return { positions, rotations }
  }

  private blendPoses(first: StudioBonePoses, second: StudioBonePoses, blend: number) {
    if (blend <= 0) {
      return first
    }
    if (blend >= 1) {
      return second
    }
    for (let boneIndex = 0; boneIndex < this.bones.length; boneIndex++) {
      vec3.lerp(first.positions[boneIndex], first.positions[boneIndex], second.positions[boneIndex], blend)
      quat.slerp(first.rotations[boneIndex], first.rotations[boneIndex], second.rotations[boneIndex], blend)
    }
    return first
  }

  private bonePoses(sequenceIndex: number, requestedFrame: number, blendValues: readonly [number, number] = [0, 0]) {
    const sequence = this.sequences[sequenceIndex] ?? this.sequences[0]
    const blendCount = Math.max(sequence?.blendCount ?? 1, 1)
    if (blendCount === 1) {
      return this.animationPoses(sequenceIndex, requestedFrame, 0)
    }

    // Counter-Strike player sequences use a square 3x3 grid. The first
    // blending byte moves across yaw and the second moves across pitch.
    const blendWidth = Math.round(Math.sqrt(blendCount))
    if (blendWidth * blendWidth === blendCount) {
      const x = Math.min(Math.max(blendValues[0], 0), 255) / 255 * (blendWidth - 1)
      const y = Math.min(Math.max(blendValues[1], 0), 255) / 255 * (blendWidth - 1)
      const x0 = Math.floor(x)
      const y0 = Math.floor(y)
      const x1 = Math.min(x0 + 1, blendWidth - 1)
      const y1 = Math.min(y0 + 1, blendWidth - 1)
      const top = this.blendPoses(
        this.animationPoses(sequenceIndex, requestedFrame, y0 * blendWidth + x0),
        this.animationPoses(sequenceIndex, requestedFrame, y0 * blendWidth + x1),
        x - x0
      )
      if (y0 === y1) {
        return top
      }
      const bottom = this.blendPoses(
        this.animationPoses(sequenceIndex, requestedFrame, y1 * blendWidth + x0),
        this.animationPoses(sequenceIndex, requestedFrame, y1 * blendWidth + x1),
        x - x0
      )
      return this.blendPoses(top, bottom, y - y0)
    }

    const blend = Math.min(Math.max(blendValues[0], 0), 255) / 255 * (blendCount - 1)
    const first = Math.floor(blend)
    const second = Math.min(first + 1, blendCount - 1)
    return this.blendPoses(
      this.animationPoses(sequenceIndex, requestedFrame, first),
      this.animationPoses(sequenceIndex, requestedFrame, second),
      blend - first
    )
  }

  private boneTransforms(
    sequenceIndex: number,
    frame: number,
    gaitSequenceIndex?: number,
    gaitFrame = 0,
    blendValues: readonly [number, number] = [0, 0]
  ) {
    const poses = this.bonePoses(sequenceIndex, frame, blendValues)
    if (gaitSequenceIndex !== undefined && gaitSequenceIndex > 0 && this.sequences[gaitSequenceIndex]) {
      const gaitPoses = this.bonePoses(gaitSequenceIndex, gaitFrame)
      let copyGait = true
      for (let boneIndex = 0; boneIndex < this.bones.length; boneIndex++) {
        const bone = this.bones[boneIndex]
        if (bone.name === 'Bip01 Spine') {
          copyGait = false
        } else if (bone.parent >= 0 && this.bones[bone.parent].name === 'Bip01 Pelvis') {
          copyGait = true
        }
        if (copyGait) {
          poses.positions[boneIndex] = gaitPoses.positions[boneIndex]
          poses.rotations[boneIndex] = gaitPoses.rotations[boneIndex]
        }
      }
    }

    const transforms: mat4[] = []
    for (let boneIndex = 0; boneIndex < this.bones.length; boneIndex++) {
      const transform = mat4.fromRotationTranslation(
        mat4.create(),
        poses.rotations[boneIndex],
        poses.positions[boneIndex]
      )
      const parent = this.bones[boneIndex].parent
      if (parent >= 0) {
        mat4.multiply(transform, transforms[parent], transform)
      }
      transforms.push(transform)
    }
    return transforms
  }

  updateVertices(sequenceIndex: number, time: number) {
    const sequence = this.sequences[sequenceIndex] ?? this.sequences[0]
    this.updateVerticesAtFrame(sequenceIndex, time * (sequence?.fps ?? 0))
  }

  updateVerticesAtFrame(
    sequenceIndex: number,
    frame: number,
    gaitSequenceIndex?: number,
    gaitFrame = 0,
    blendValues: readonly [number, number] = [0, 0]
  ) {
    const transforms = this.boneTransforms(sequenceIndex, frame, gaitSequenceIndex, gaitFrame, blendValues)
    this.lastBoneTransforms = transforms
    this.skinVertices(transforms)
  }

  updateVerticesMerged(parentModel: StudioModel, sequenceIndex = 0, frame = 0) {
    const poses = this.bonePoses(sequenceIndex, frame)
    const transforms: mat4[] = []
    for (let boneIndex = 0; boneIndex < this.bones.length; boneIndex++) {
      const parentBoneIndex = parentModel.bones.findIndex((bone) => bone.name === this.bones[boneIndex].name)
      if (parentBoneIndex >= 0 && parentModel.lastBoneTransforms[parentBoneIndex]) {
        transforms.push(mat4.clone(parentModel.lastBoneTransforms[parentBoneIndex]))
        continue
      }

      const transform = mat4.fromRotationTranslation(
        mat4.create(),
        poses.rotations[boneIndex],
        poses.positions[boneIndex]
      )
      const parent = this.bones[boneIndex].parent
      if (parent >= 0) {
        mat4.multiply(transform, transforms[parent], transform)
      }
      transforms.push(transform)
    }
    this.lastBoneTransforms = transforms
    this.skinVertices(transforms)
  }

  getAttachmentPosition(index: number, output = vec3.create()) {
    const attachment = this.attachments[index]
    if (!attachment) {
      return null
    }
    const transform = this.lastBoneTransforms[attachment.bone]
    if (!transform) {
      return vec3.copy(output, attachment.origin)
    }
    return vec3.transformMat4(output, attachment.origin, transform)
  }

  private skinVertices(transforms: mat4[]) {
    const position = vec3.create()
    for (const mesh of this.meshes) {
      for (let vertex = 0; vertex < mesh.boneIndices.length; vertex++) {
        position[0] = mesh.positions[vertex * 3]
        position[1] = mesh.positions[vertex * 3 + 1]
        position[2] = mesh.positions[vertex * 3 + 2]
        vec3.transformMat4(position, position, transforms[mesh.boneIndices[vertex]])
        mesh.vertices[vertex * 5] = position[0]
        mesh.vertices[vertex * 5 + 1] = position[1]
        mesh.vertices[vertex * 5 + 2] = position[2]
      }
    }
  }

  static parse(name: string, buffer: ArrayBuffer, textureFile?: ArrayBuffer) {
    const view = new DataView(buffer)
    const bytes = new Uint8Array(buffer)
    const i32 = (offset: number) => view.getInt32(offset, true)
    const i16 = (offset: number) => view.getInt16(offset, true)
    const f32 = (offset: number) => view.getFloat32(offset, true)
    const str = (offset: number, length: number) => {
      let result = ''
      for (let i = 0; i < length && bytes[offset + i] !== 0; i++) {
        result += String.fromCharCode(bytes[offset + i])
      }
      return result
    }

    if (str(0, 4) !== 'IDST' || i32(4) !== 10) {
      throw new Error(`Unsupported studio model: ${name}`)
    }

    const bones: StudioBone[] = []
    const boneCount = i32(140)
    const boneIndex = i32(144)
    for (let bone = 0; bone < boneCount; bone++) {
      const offset = boneIndex + bone * 112
      const values = new Float32Array(6)
      const scales = new Float32Array(6)
      for (let channel = 0; channel < 6; channel++) {
        values[channel] = f32(offset + 64 + channel * 4)
        scales[channel] = f32(offset + 88 + channel * 4)
      }
      bones.push({ name: str(offset, 32), parent: i32(offset + 32), values, scales })
    }

    const sequences: StudioSequence[] = []
    const sequenceCount = i32(164)
    const sequenceIndex = i32(168)
    for (let sequence = 0; sequence < sequenceCount; sequence++) {
      const offset = sequenceIndex + sequence * 176
      const events: StudioSequenceEvent[] = []
      const eventCount = i32(offset + 48)
      const eventIndex = i32(offset + 52)
      for (let event = 0; event < eventCount; event++) {
        const eventOffset = eventIndex + event * 76
        events.push({
          frame: i32(eventOffset),
          event: i32(eventOffset + 4),
          options: str(eventOffset + 12, 64)
        })
      }
      sequences.push({
        label: str(offset, 32).toLowerCase(),
        fps: f32(offset + 32),
        flags: i32(offset + 36),
        frameCount: i32(offset + 56),
        blendCount: i32(offset + 120),
        animationIndex: i32(offset + 124),
        linearMovement: vec3.fromValues(f32(offset + 76), f32(offset + 80), f32(offset + 84)),
        events
      })
    }

    const attachments: StudioAttachment[] = []
    const attachmentCount = i32(212)
    const attachmentIndex = i32(216)
    for (let attachment = 0; attachment < attachmentCount; attachment++) {
      const offset = attachmentIndex + attachment * 88
      attachments.push({
        bone: i32(offset + 36),
        origin: vec3.fromValues(f32(offset + 40), f32(offset + 44), f32(offset + 48))
      })
    }

    // Meshes need the texture sizes and skin table; a model without its own
    // takes them from its texture file when one is given.
    const own = readTextures(buffer)
    const { textures, skinReferences } = own.textures.length || !textureFile ? own : readTextures(textureFile)

    const meshData = new Map<number, { positions: number[]; boneIndices: number[]; vertices: number[] }>()
    const bodyPartCount = i32(204)
    const bodyPartIndex = i32(208)
    for (let bodyPart = 0; bodyPart < bodyPartCount; bodyPart++) {
      const bodyPartOffset = bodyPartIndex + bodyPart * 76
      if (i32(bodyPartOffset + 64) < 1) {
        continue
      }

      const modelOffset = i32(bodyPartOffset + 72)
      const meshCount = i32(modelOffset + 72)
      const meshIndex = i32(modelOffset + 76)
      const vertexBoneIndex = i32(modelOffset + 84)
      const vertexIndex = i32(modelOffset + 88)

      for (let mesh = 0; mesh < meshCount; mesh++) {
        const meshOffset = meshIndex + mesh * 20
        const trianglesIndex = i32(meshOffset + 4)
        const texture = skinReferences[i32(meshOffset + 8)] ?? i32(meshOffset + 8)
        const output = meshData.get(texture) ?? { positions: [], boneIndices: [], vertices: [] }
        let cursor = trianglesIndex

        while (true) {
          const command = i16(cursor)
          cursor += 2
          if (command === 0) {
            break
          }
          const count = Math.abs(command)
          const vertices = []
          for (let i = 0; i < count; i++) {
            vertices.push({ vertex: i16(cursor), s: i16(cursor + 4), t: i16(cursor + 6) })
            cursor += 8
          }

          const emit = (item: { vertex: number; s: number; t: number }) => {
            output.positions.push(
              f32(vertexIndex + item.vertex * 12),
              f32(vertexIndex + item.vertex * 12 + 4),
              f32(vertexIndex + item.vertex * 12 + 8)
            )
            output.boneIndices.push(bytes[vertexBoneIndex + item.vertex])
            output.vertices.push(0, 0, 0, item.s / (textures[texture]?.width ?? 1), item.t / (textures[texture]?.height ?? 1))
          }

          for (let i = 2; i < count; i++) {
            if (command > 0) {
              if ((i & 1) === 0) {
                emit(vertices[i - 2]); emit(vertices[i - 1]); emit(vertices[i])
              } else {
                emit(vertices[i - 1]); emit(vertices[i - 2]); emit(vertices[i])
              }
            } else {
              emit(vertices[0]); emit(vertices[i - 1]); emit(vertices[i])
            }
          }
        }
        meshData.set(texture, output)
      }
    }

    const meshes = Array.from(meshData, ([textureIndex, data]) => ({
      textureIndex,
      vertices: new Float32Array(data.vertices),
      positions: new Float32Array(data.positions),
      boneIndices: new Uint8Array(data.boneIndices)
    }))
    return new StudioModel(name.replace(/\\/g, '/').toLowerCase(), textures, meshes, sequences, bones, attachments, buffer)
  }
}
