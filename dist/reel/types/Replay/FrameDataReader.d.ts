import type { DeltaDecoderTable } from './DeltaDecoder';
import { type Reader } from '../Reader';
export { SVC } from './ServiceMessages';
export declare const frameReaders: {
    bad(): never;
    nop(): null;
    disconnect(r: Reader): {
        reason: string;
    };
    event(r: Reader, deltaDecoders: DeltaDecoderTable): {
        events: {
            index: number;
            packetIndex?: number;
            fireTime?: number;
            delta?: {
                [name: string]: any;
            };
        }[];
    };
    version(r: Reader): {
        version: number;
    };
    setView(r: Reader): {
        entityIndex: number;
    };
    sound(r: Reader): {
        flags: number;
        volume: number;
        attenuation: number;
        channel: number;
        entityIndex: number;
        soundIndex: number;
        xPosition: number;
        yPosition: number;
        zPosition: number;
        pitch: number;
    };
    time(r: Reader): {
        time: number;
    };
    print(r: Reader): {
        message: string;
    };
    stuffText(r: Reader): {
        commands: {
            func: string;
            params: string[];
        }[];
    };
    setAngle(r: Reader): {
        pitch: number;
        yaw: number;
        roll: number;
    };
    serverInfo(r: Reader): {
        protocol: number;
        spawnCount: number;
        mapCrc: number;
        clientDllHash: Uint8Array<ArrayBufferLike>;
        maxPlayers: number;
        playerIndex: number;
        isDeathmatch: number;
        gameDir: string;
        hostName: string;
        mapFileName: string;
        mapCycle: string;
    };
    lightStyle(r: Reader): {
        index: number;
        lightInfo: string;
    };
    updateUserInfo(r: Reader): {
        clientIndex: number;
        clientUserId: number;
        clientUserInfo: string;
        clientCdKeyHash: Uint8Array<ArrayBufferLike>;
    };
    deltaDescription(r: Reader, deltaDecoders: DeltaDecoderTable): {
        name: string;
        fields: {
            [name: string]: any;
        }[];
    };
    clientData(r: Reader, deltaDecoders: DeltaDecoderTable, isHltv: boolean): {
        clientData: {
            [name: string]: any;
        };
    };
    stopSound(r: Reader): {
        entityIndex: number;
    };
    pings(r: Reader): {
        slot: number;
        ping: number;
        loss: number;
    }[];
    particle(r: Reader): {
        position: number[];
        direction: number[];
        count: number;
        color: number;
    };
    damage(): null;
    spawnStatic(r: Reader): any;
    eventReliable(r: Reader, deltaDecoders: DeltaDecoderTable): {
        eventIndex: number;
        eventData: {
            [name: string]: any;
        };
        delayBit: number;
        delay: number;
    };
    spawnBaseLine(r: Reader, deltaDecoders: DeltaDecoderTable, _isHltv?: boolean, maxPlayers?: number): {
        entities: {
            [name: string]: any;
        }[];
        extraData: {
            [name: string]: any;
        }[];
    };
    tempEntity(r: Reader): import("./TempEntityReader").TempEntity;
    setPause(r: Reader): {
        isPaused: number;
    };
    signOnNum(r: Reader): {
        sign: number;
    };
    centerPrint(r: Reader): {
        message: string;
    };
    killedMonster(): null;
    foundSecret(): null;
    spawnStaticSound(r: Reader): {
        position: number[];
        soundIndex: number;
        volume: number;
        attenuation: number;
        entityIndex: number;
        pitch: number;
        flags: number;
    };
    intermission(): null;
    finale(r: Reader): {
        text: string;
    };
    cdTrack(r: Reader): {
        track: number;
        loopTrack: number;
    };
    restore(r: Reader): {
        saveName: string;
        maps: string[];
    };
    cutscene(r: Reader): {
        text: string;
    };
    weaponAnim(r: Reader): {
        sequenceNumber: number;
        weaponModelBodyGroup: number;
    };
    decalName(r: Reader): {
        positionIndex: number;
        decalName: string;
    };
    roomType(r: Reader): {
        type: number;
    };
    addAngle(r: Reader): {
        angleToAdd: number;
    };
    newUserMsg(r: Reader): {
        index: number;
        size: number;
        name: string;
    };
    packetEntities(r: Reader, deltaDecoders: DeltaDecoderTable, _isHltv?: boolean, maxPlayers?: number): {
        entityStates: {
            [name: string]: any;
        }[];
    };
    deltaPacketEntities(r: Reader, deltaDecoders: DeltaDecoderTable, _isHltv?: boolean, maxPlayers?: number): {
        entityStates: {
            [name: string]: any;
        }[];
        removedEntityIndices: number[];
    };
    choke(): null;
    resourceList(r: Reader): {
        type: number;
        name: string;
        index: number;
        size: number;
    }[];
    newMoveVars(r: Reader): {
        gravity: number;
        stopSpeed: number;
        maxSpeed: number;
        spectatorMaxSpeed: number;
        acceleration: number;
        airAcceleration: number;
        waterAcceleration: number;
        friction: number;
        edgeFriction: number;
        waterFriction: number;
        entityGravity: number;
        bounce: number;
        stepSize: number;
        maxVelocity: number;
        zMax: number;
        waveHeight: number;
        footsteps: number;
        rollAngle: number;
        rollSpeed: number;
        skyColor: number[];
        skyVec: number[];
        skyName: string;
    };
    resourceRequest(r: Reader): {
        spawnCount: number;
    };
    customization(r: Reader): {
        playerIndex: number;
        type: number;
        name: string;
        index: number;
        downloadSize: number;
        flags: number;
        md5hash: number[] | null;
    };
    crosshairAngle(r: Reader): {
        pitch: number;
        yaw: number;
    };
    soundFade(r: Reader): {
        initialPercent: number;
        holdTime: number;
        fadeOutTime: number;
        fadeInTime: number;
    };
    fileTxferFailed(r: Reader): {
        filename: string;
    };
    hltv(r: Reader): {
        mode: number;
    };
    director(r: Reader): {
        flag: number;
        message: string;
    };
    voiceInit(r: Reader): {
        codecName: string;
        quality: number;
    };
    voiceData(r: Reader): {
        playerIndex: number;
        data: Uint8Array<ArrayBufferLike>;
    };
    sendExtraInfo(r: Reader): {
        fallbackDir: string;
        canCheat: number;
    };
    timeScale(r: Reader): {
        timeScale: number;
    };
    resourceLocation(r: Reader): {
        url: string;
    };
    sendCvarValue(r: Reader): {
        name: string;
    };
    sendCvarValue2(r: Reader): {
        requestId: number;
        name: string;
    };
};
export declare function readFrame(r: Reader, type: number, deltaDecoders: DeltaDecoderTable, isHltv?: boolean, maxPlayers?: number): any;
