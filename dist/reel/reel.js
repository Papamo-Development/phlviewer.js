import { n as e } from "./__vite-browser-external.js";
import { a as t, c as n, i as r, l as i, n as a, r as o, t as s } from "./src.js";
var c = (e) => e / 480, l = (e) => Math.trunc(e), u = (e, t, n, r) => {
	let i = l(e === -1 ? (r - t) / 2 : e < 0 ? (1 + e) * r - n : e * r);
	return i + t > r ? r - t : Math.max(0, i);
}, d = (e, t, n) => {
	let r = l(e === -1 ? (n - t) * .5 : e < 0 ? (1 + e) * n - t : e * n);
	return r + t > n ? n - t : Math.max(0, r);
}, f = (e) => Math.min(255, Math.max(0, l(e))), p = (e, t, n, r) => {
	let i = [];
	if (e.effect !== 2) {
		let n = e.fadeIn + e.hold, a = 0;
		r < e.fadeIn ? a = (e.fadeIn - r) / e.fadeIn * 255 : r > n && (a = e.fadeOut > 0 ? (r - n) / e.fadeOut * 255 : 255);
		let o = (255 - f(a)) / 256;
		for (let e = 0; e < t; e++) i.push({
			own: o,
			effect: 0
		});
		return i;
	}
	let a = e.fadeIn * (t + n) + e.hold, o = r > a && e.fadeOut > 0 ? (r - a) / e.fadeOut * 255 : 0;
	for (let n = 0; n < t; n++) {
		let t = e.fadeIn * (n + 1);
		if (t > r) {
			i.push({
				own: 0,
				effect: 0
			});
			continue;
		}
		let s = r - t;
		if (r > a) i.push({
			own: (255 - f(o)) / 256,
			effect: 0
		});
		else if (s > e.effectTime) i.push({
			own: 255 / 256,
			effect: 0
		});
		else {
			let t = f(255 - (s * (1 / e.effectTime) * 255 + .5));
			i.push({
				own: (255 - t) / 256,
				effect: t / 256
			});
		}
	}
	return i;
}, m = (e, t, n, r, i, a, o) => {
	let s = a - i.startedAt;
	if (s < 0 || a > i.expiresAt) return;
	let l = c(n), f = Math.round(t / l), m = o ?? i.text.split("\n"), h = m.reduce((e, t) => e + [...t].length, 0), g = m.map((e) => r.width(e)), _ = Math.max(...g), v = p(i, h, m.length - 1, s), y = d(i.y, m.length * r.height, 480), b = 0;
	m.forEach((t, n) => {
		let a = u(i.x, g[n], _, f);
		for (let n of t) {
			let t = v[b++], o = a * l, s = 0;
			(t.own > 0 || t.effect === 0) && (s = r.draw(e, n, o, y * l, {
				color: i.color,
				scale: l,
				alpha: t.own
			})), t.effect > 0 && (s = r.draw(e, n, o, y * l, {
				color: i.effectColor,
				scale: l,
				alpha: t.effect
			})), a += s / l;
		}
		y += r.height;
	});
}, h = class {
	start = null;
	player = null;
	lastTime = -Infinity;
	update(e, t, n, r, i) {
		let a = /(?:^|_)shoot_c4$/i.test(r), o = this.start !== null && e - this.start >= 2.25 && /(?:^|_)aim_c4$/i.test(r);
		(t !== this.player || e < this.lastTime || !n || i || !a && !o) && (this.start = null), n && !i && a && this.start === null && (this.start = e), this.player = t, this.lastTime = e;
	}
	at(e) {
		if (this.start === null || !Number.isFinite(e)) return null;
		let t = e - this.start;
		return t >= 0 && t < 3 ? t / 3 : null;
	}
};
function g(e, t, n, r) {
	if (r === null || !Number.isFinite(r)) return;
	let i = c(n), a = Math.round(t / i), o = Math.trunc(a / 4), s = Math.trunc(a / 2), l = (t, n, r, a) => e.fillRect(t * i, n * i, r * i, a * i);
	e.save(), e.globalCompositeOperation = "lighter", e.fillStyle = "rgb(255, 160, 0)", e.globalAlpha = 160 / 255, l(o + 2, 306, Math.max(0, Math.min(1, r)) * (s - 4), 6), e.globalAlpha = 100 / 255, l(o + 1, 304, s - 1, 1), l(o, 304, 1, 9), l(o + s - 1, 305, 1, 9), l(o, 313, s - 1, 1), e.restore();
}
//#endregion
//#region src/reel/announcement.ts
var _ = [
	255,
	160,
	0
], v = .4, y = (e, t, n, r, i) => {
	e.save(), e.globalAlpha = Math.min(1, i.alpha), e.textAlign = "center", e.textBaseline = "top", e.font = i.font, r.forEach((r, a) => {
		let o = n + a * i.lineHeight;
		e.fillStyle = "#000000", e.fillText(r, t / 2 + i.shadow, o + i.shadow, t * .92), e.fillStyle = i.color, e.fillText(r, t / 2, o, t * .92);
	}), e.restore();
}, b = (e, t, n, r, i, a = null) => {
	if (!r || i <= 0) return;
	if (a) {
		let i = c(n), o = Math.round(t / i), s = r.split("\n"), l = s.length <= 4 ? Math.trunc(n / i * .35) : 48;
		for (let t of s) {
			let n = Math.trunc((o - a.face.width(t)) / 2);
			a.face.draw(e, t, n * i, l * i, {
				color: _,
				scale: i,
				blend: a.blend
			}), l += a.face.height;
		}
		return;
	}
	let o = Math.min(t, n) / 720;
	y(e, t, n * .35, [r], {
		font: `600 ${18 * o}px Verdana, "DejaVu Sans", sans-serif`,
		color: "rgb(255, 180, 30)",
		lineHeight: 22 * o,
		shadow: Math.max(1, o),
		alpha: i / v
	});
}, x = /^(CT|T) win\nMVP: (.+)\n(.+) \((\d+)\)$/, S = (e) => {
	let t = x.exec(e.trim());
	return t && {
		side: t[1] === "CT" ? "ct" : "terrorist",
		player: t[2],
		award: t[3],
		value: Number(t[4])
	};
}, C = (e) => [
	e.side === "ct" ? "Counter Terrorist Win" : "Terrorist Win",
	`MVP: ${e.player}`,
	`${e.award} (${e.value})`
], w = /* @__PURE__ */ function(e) {
	return e[e.UByte = 0] = "UByte", e[e.Byte = 1] = "Byte", e[e.UShort = 2] = "UShort", e[e.Short = 3] = "Short", e[e.UInt = 4] = "UInt", e[e.Int = 5] = "Int", e[e.Float = 6] = "Float", e[e.Double = 7] = "Double", e[e.NString = 8] = "NString", e[e.String = 9] = "String", e;
}({}), T = class {
	data;
	offset;
	constructor(e) {
		this.data = new DataView(e), this.offset = 0;
	}
	length() {
		return this.data.byteLength;
	}
	tell() {
		return this.offset;
	}
	seek(e) {
		this.offset = Math.max(0, e);
	}
	skip(e) {
		this.seek(this.tell() + e);
	}
	b() {
		let e = this.data.getInt8(this.offset);
		return this.skip(1), e;
	}
	ub() {
		let e = this.data.getUint8(this.offset);
		return this.skip(1), e;
	}
	s(e = !0) {
		let t = this.data.getInt16(this.offset, e);
		return this.skip(2), t;
	}
	us(e = !0) {
		let t = this.data.getUint16(this.offset, e);
		return this.skip(2), t;
	}
	i(e = !0) {
		let t = this.data.getInt32(this.tell(), e);
		return this.skip(4), t;
	}
	ui(e = !0) {
		let t = this.data.getUint32(this.tell(), e);
		return this.skip(4), t;
	}
	f(e = !0) {
		let t = this.data.getFloat32(this.tell(), e);
		return this.skip(4), t;
	}
	lf(e = !0) {
		let t = this.data.getFloat64(this.tell(), e);
		return this.skip(8), t;
	}
	str() {
		let e = this.ub(), t = "";
		for (; e !== 0;) t += String.fromCharCode(e), e = this.ub();
		return t;
	}
	nstr(e) {
		let t = e;
		if (t < 0) return "";
		let n = "";
		for (; t > 0;) {
			--t;
			let e = this.ub();
			if (e === 0) break;
			n += String.fromCharCode(e);
		}
		return t !== 0 && this.skip(t), n;
	}
	arr(e, t) {
		let n = e;
		t.bind(this);
		let r = [];
		for (; n-- > 0;) r.push(t());
		return r;
	}
	arrx(e, t, n = 0) {
		switch (t) {
			case 0: {
				let t = new Uint8Array(this.data.buffer, this.tell(), e);
				return this.skip(e), t;
			}
			case 1: {
				let t = new Int8Array(this.data.buffer, this.tell(), e);
				return this.skip(e), t;
			}
			case 2: {
				let t = new Uint16Array(this.data.buffer, this.tell(), e);
				return this.skip(e * 2), t;
			}
			case 3: {
				let t = new Int16Array(this.data.buffer, this.tell(), e);
				return this.skip(e * 2), t;
			}
			case 4: {
				let t = new Uint32Array(this.data.buffer, this.tell(), e);
				return this.skip(e * 4), t;
			}
			case 5: {
				let t = new Int32Array(this.data.buffer, this.tell(), e);
				return this.skip(e * 4), t;
			}
			case 6: {
				let t = new Float32Array(this.data.buffer, this.tell(), e);
				return this.skip(e * 4), t;
			}
			case 7: {
				let t = new Float64Array(this.data.buffer, this.tell(), e);
				return this.skip(e * 8), t;
			}
			case 8: {
				let t = e, r = [];
				for (; t-- > 0;) r.push(this.nstr(n));
				return r;
			}
			case 9: {
				let t = e, n = [];
				for (; t-- > 0;) n.push(this.str());
				return n;
			}
		}
	}
};
//#endregion
//#region src/Util.ts
function E(e, t) {
	return e.slice(e.lastIndexOf("/") + 1).replace(t || "", "");
}
//#endregion
//#region src/Replay/ReplayMap.ts
var D = class {
	name;
	chunks;
	resources;
	constructor(e) {
		this.name = E(e, ".bsp"), this.chunks = [], this.resources = {
			sounds: [],
			skins: [],
			models: [],
			decals: [],
			custom: [],
			events: []
		};
	}
	setResources(e) {
		for (let t of e) switch (t.type) {
			case 0:
				t.used = !1, this.resources.sounds.push(t);
				break;
			case 1:
				this.resources.skins.push(t);
				break;
			case 2:
				t.used = !1, this.resources.models.push(t);
				break;
			case 3:
				this.resources.decals.push(t);
				break;
			case 4:
				this.resources.custom.push(t);
				break;
			case 5:
				this.resources.events.push(t);
				break;
		}
	}
	addChunk(e) {
		this.chunks.push(e);
	}
}, O = class {
	state;
	startTime;
	timeLength;
	data;
	reader;
	constructor(e, t) {
		this.state = e.clone(), this.startTime = t, this.timeLength = 10, this.data = null, this.reader = null;
	}
	setData(e) {
		this.data = new Uint8Array(e.length);
		for (let t = 0; t < e.length; ++t) this.data[t] = e[t];
		this.reader = new T(this.data.buffer);
	}
};
//#endregion
//#region src/Replay/readCoord.ts
function k(e) {
	let t = e.readBits(1), n = e.readBits(1);
	if (!t && !n) return 0;
	let r = e.readBits(1), i = 0, a = 0;
	t && (i = e.readBits(12)), n && (a = e.readBits(3));
	let o = i + a / 32;
	return r && (o = -o), o;
}
//#endregion
//#region src/Replay/DeltaType.ts
var A = /* @__PURE__ */ function(e) {
	return e[e.DT_BYTE = 1] = "DT_BYTE", e[e.DT_SHORT = 2] = "DT_SHORT", e[e.DT_FLOAT = 4] = "DT_FLOAT", e[e.DT_INTEGER = 8] = "DT_INTEGER", e[e.DT_ANGLE = 16] = "DT_ANGLE", e[e.DT_TIMEWINDOW_8 = 32] = "DT_TIMEWINDOW_8", e[e.DT_TIMEWINDOW_BIG = 64] = "DT_TIMEWINDOW_BIG", e[e.DT_STRING = 128] = "DT_STRING", e[e.DT_SIGNED = -2147483648] = "DT_SIGNED", e;
}({});
//#endregion
//#region src/Replay/readDelta.ts
function j(e, t) {
	let n = {}, r = e.readBits(3), i = [];
	for (let t = 0; t < r; ++t) i.push(e.readBits(8));
	let a = !1;
	for (let o = 0; o < r; ++o) {
		for (let r = 0; r < 8; ++r) {
			let s = r + o * 8;
			if (s === t.length) {
				a = !0;
				break;
			}
			if (i[o] & 1 << r) if (t[s].flags & A.DT_BYTE) if (t[s].flags & A.DT_SIGNED) {
				let r = e.readBits(1) ? -1 : 1, i = e.readBits(t[s].bits - 1), a = t[s].divisor;
				n[t[s].name] = r * i / a;
			} else {
				let r = e.readBits(t[s].bits), i = t[s].divisor;
				n[t[s].name] = r / i;
			}
			else if (t[s].flags & A.DT_SHORT) if (t[s].flags & A.DT_SIGNED) {
				let r = e.readBits(1) ? -1 : 1, i = e.readBits(t[s].bits - 1), a = t[s].divisor;
				n[t[s].name] = r * i / a;
			} else {
				let r = e.readBits(t[s].bits), i = t[s].divisor;
				n[t[s].name] = r / i;
			}
			else if (t[s].flags & A.DT_INTEGER) if (t[s].flags & A.DT_SIGNED) {
				let r = e.readBits(1) ? -1 : 1, i = e.readBits(t[s].bits - 1), a = t[s].divisor;
				n[t[s].name] = r * i / a;
			} else {
				let r = e.readBits(t[s].bits), i = t[s].divisor;
				n[t[s].name] = r / i;
			}
			else if (t[s].flags & A.DT_FLOAT || t[s].flags & A.DT_TIMEWINDOW_8 || t[s].flags & A.DT_TIMEWINDOW_BIG) if (t[s].flags & A.DT_SIGNED) {
				let r = e.readBits(1) ? -1 : 1, i = e.readBits(t[s].bits - 1), a = t[s].divisor;
				n[t[s].name] = r * i / a;
			} else {
				let r = e.readBits(t[s].bits), i = t[s].divisor;
				n[t[s].name] = r / i;
			}
			else if (t[s].flags & A.DT_ANGLE) {
				let r = e.readBits(t[s].bits), i = 360 / (1 << t[s].bits);
				n[t[s].name] = r * i;
			} else t[s].flags & A.DT_STRING && (n[t[s].name] = e.readString());
		}
		if (a) break;
	}
	return n;
}
var M = { delta_description_t: [
	{
		name: "flags",
		bits: 32,
		divisor: 1,
		flags: A.DT_INTEGER
	},
	{
		name: "name",
		bits: 8,
		divisor: 1,
		flags: A.DT_STRING
	},
	{
		name: "offset",
		bits: 16,
		divisor: 1,
		flags: A.DT_INTEGER
	},
	{
		name: "size",
		bits: 8,
		divisor: 1,
		flags: A.DT_INTEGER
	},
	{
		name: "bits",
		bits: 8,
		divisor: 1,
		flags: A.DT_INTEGER
	},
	{
		name: "divisor",
		bits: 32,
		divisor: 4e3,
		flags: A.DT_FLOAT
	},
	{
		name: "preMultiplier",
		bits: 32,
		divisor: 4e3,
		flags: A.DT_FLOAT
	}
] }, N = () => ({ ...M }), ee = class e {
	static scratch = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(8));
	view;
	constructor(e) {
		this.view = new Uint8Array(e, 0, e.byteLength);
	}
	getBits(e, t, n = !1) {
		let r = e;
		if (t > this.view.length * 8 - r) throw Error("Bits out of bounds");
		let i = 0;
		for (let e = 0; e < t;) {
			let n = t - e, a = r & 7, o = this.view[r >> 3], s = Math.min(n, 8 - a), c = (1 << s) - 1, l = o >> a & c;
			i |= l << e, r += s, e += s;
		}
		return n ? (t !== 32 && i & 1 << t - 1 && (i |= -1 ^ (1 << t) - 1), i) : i >>> 0;
	}
	getInt8(e) {
		return this.getBits(e, 8, !0);
	}
	getUint8(e) {
		return this.getBits(e, 8, !1);
	}
	getInt16(e) {
		return this.getBits(e, 16, !0);
	}
	getUint16(e) {
		return this.getBits(e, 16, !1);
	}
	getInt32(e) {
		return this.getBits(e, 32, !0);
	}
	getUint32(e) {
		return this.getBits(e, 32, !1);
	}
	getFloat32(t) {
		return e.scratch.setUint32(0, this.getUint32(t)), e.scratch.getFloat32(0);
	}
	getFloat64(t) {
		return e.scratch.setUint32(0, this.getUint32(t)), e.scratch.setUint32(4, this.getUint32(t + 32)), e.scratch.getFloat64(0);
	}
}, P = class {
	view;
	index;
	constructor(e) {
		this.view = new ee(e), this.index = 0;
	}
	readBits(e, t = !1) {
		let n = this.view.getBits(this.index, e, t);
		return this.index += e, n;
	}
	readInt8() {
		let e = this.view.getInt8(this.index);
		return this.index += 8, e;
	}
	readUint8() {
		let e = this.view.getUint8(this.index);
		return this.index += 8, e;
	}
	readInt16() {
		let e = this.view.getInt16(this.index);
		return this.index += 16, e;
	}
	readUint16() {
		let e = this.view.getUint16(this.index);
		return this.index += 16, e;
	}
	readInt32() {
		let e = this.view.getInt32(this.index);
		return this.index += 32, e;
	}
	readUint32() {
		let e = this.view.getUint32(this.index);
		return this.index += 32, e;
	}
	readFloat32() {
		let e = this.view.getFloat32(this.index);
		return this.index += 32, e;
	}
	readFloat64() {
		let e = this.view.getFloat64(this.index);
		return this.index += 64, e;
	}
	readString(e = 0, t = !1) {
		let n = 0, r = [], i = !0;
		for (; !e || e && n < e;) {
			let t = this.readUint8();
			if (t === 0 && (i = !1, !e)) break;
			i && r.push(t), n++;
		}
		let a = String.fromCharCode.apply(null, r);
		if (t) try {
			return decodeURIComponent(a);
		} catch {
			return a;
		}
		else return a;
	}
}, F = {
	BeamPoints: 0,
	BeamEntityPoint: 1,
	Gunshot: 2,
	Explosion: 3,
	TarExplosion: 4,
	Smoke: 5,
	Tracer: 6,
	Lightning: 7,
	BeamEntities: 8,
	Sparks: 9,
	LavaSplash: 10,
	Teleport: 11,
	Explosion2: 12,
	BspDecal: 13,
	Implosion: 14,
	SpriteTrail: 15,
	Sprite: 17,
	BeamSprite: 18,
	BeamTorus: 19,
	BeamDisk: 20,
	BeamCylinder: 21,
	BeamFollow: 22,
	GlowSprite: 23,
	BeamRing: 24,
	StreakSplash: 25,
	DynamicLight: 27,
	EntityLight: 28,
	TextMessage: 29,
	Line: 30,
	Box: 31,
	KillBeam: 99,
	LargeFunnel: 100,
	BloodStream: 101,
	ShowLine: 102,
	Blood: 103,
	Decal: 104,
	Fizz: 105,
	Model: 106,
	ExplodeModel: 107,
	BreakModel: 108,
	GunshotDecal: 109,
	SpriteSpray: 110,
	ArmorRicochet: 111,
	PlayerDecal: 112,
	Bubbles: 113,
	BubbleTrail: 114,
	BloodSprite: 115,
	WorldDecal: 116,
	WorldDecalHigh: 117,
	DecalHigh: 118,
	Projectile: 119,
	Spray: 120,
	PlayerSprites: 121,
	ParticleBurst: 122,
	FireField: 123,
	PlayerAttachment: 124,
	KillPlayerAttachments: 125,
	MultiGunshot: 126,
	UserTracer: 127
}, te = {
	[F.BeamPoints]: 24,
	[F.BeamEntityPoint]: 20,
	[F.TarExplosion]: 6,
	[F.Lightning]: 17,
	[F.BeamEntities]: 16,
	[F.LavaSplash]: 6,
	[F.Teleport]: 6,
	[F.Explosion2]: 8,
	[F.Implosion]: 9,
	[F.SpriteTrail]: 19,
	[F.Sprite]: 10,
	[F.BeamSprite]: 16,
	[F.BeamTorus]: 24,
	[F.BeamDisk]: 24,
	[F.BeamCylinder]: 24,
	[F.BeamFollow]: 10,
	[F.BeamRing]: 16,
	[F.DynamicLight]: 12,
	[F.EntityLight]: 16,
	[F.Line]: 17,
	[F.Box]: 17,
	[F.KillBeam]: 2,
	[F.LargeFunnel]: 10,
	[F.ShowLine]: 12,
	[F.Blood]: 14,
	[F.Fizz]: 5,
	[F.Model]: 17,
	[F.ExplodeModel]: 13,
	[F.SpriteSpray]: 17,
	[F.PlayerDecal]: 10,
	[F.Bubbles]: 19,
	[F.BubbleTrail]: 19,
	[F.Projectile]: 16,
	[F.Spray]: 18,
	[F.PlayerSprites]: 5,
	[F.ParticleBurst]: 10,
	[F.PlayerAttachment]: 7,
	[F.KillPlayerAttachments]: 1,
	[F.MultiGunshot]: 18,
	[F.UserTracer]: 15
}, I = (e) => [
	e.s() / 8,
	e.s() / 8,
	e.s() / 8
], ne = (e) => {
	let t = e.ub(), n = { type: t }, r = te[t];
	if (r !== void 0) return e.skip(r), n;
	switch (t) {
		case F.Gunshot:
		case F.Sparks:
			n.position = I(e);
			break;
		case F.Explosion:
			n.position = I(e), n.modelIndex = e.us(), n.scale = e.ub() / 10, n.frameRate = e.ub(), n.flags = e.ub();
			break;
		case F.FireField:
			n.position = I(e), n.radius = e.s(), n.modelIndex = e.us(), n.count = e.ub(), n.flags = e.ub(), n.life = e.ub() / 10;
			break;
		case F.Smoke:
			n.position = I(e), n.modelIndex = e.us(), n.scale = e.ub() / 10, n.frameRate = e.ub();
			break;
		case F.Tracer:
			n.position = I(e), n.endPosition = I(e);
			break;
		case F.BspDecal:
			e.skip(8), e.s() && e.skip(2);
			break;
		case F.GlowSprite:
			n.position = I(e), n.modelIndex = e.us(), n.life = e.ub() / 10, n.scale = e.ub() / 10, n.brightness = e.ub();
			break;
		case F.StreakSplash:
			n.position = I(e), n.direction = I(e), n.color = e.ub(), n.count = e.s(), n.speed = e.s(), n.randomVelocity = e.s();
			break;
		case F.BreakModel:
			n.position = I(e), n.size = I(e), n.velocity = I(e), n.randomization = e.ub(), n.modelIndex = e.us(), n.count = e.ub(), n.life = e.ub() / 10, n.flags = e.ub();
			break;
		case F.TextMessage:
			n.channel = e.ub(), n.x = e.s(), n.y = e.s(), n.effect = e.ub(), n.textColor = [
				e.ub(),
				e.ub(),
				e.ub(),
				e.ub()
			], n.effectColor = [
				e.ub(),
				e.ub(),
				e.ub(),
				e.ub()
			], n.fadeInTime = e.us(), n.fadeOutTime = e.us(), n.holdTime = e.us(), n.effect === 2 && (n.effectTime = e.us()), n.message = e.str();
			break;
		case F.BloodStream:
			n.position = I(e), n.direction = I(e), n.color = e.ub(), n.amount = e.ub();
			break;
		case F.Decal:
			n.position = I(e), n.decalIndex = e.ub(), n.entityIndex = e.s();
			break;
		case F.GunshotDecal:
			n.position = I(e), n.entityIndex = e.s(), n.decalIndex = e.ub();
			break;
		case F.ArmorRicochet:
			n.position = I(e), n.scale = e.ub() / 10;
			break;
		case F.BloodSprite:
			n.position = I(e), n.sprayModelIndex = e.us(), n.dropModelIndex = e.us(), n.color = e.ub(), n.amount = e.ub();
			break;
		case F.WorldDecal:
		case F.WorldDecalHigh:
			n.position = I(e), n.decalIndex = e.ub() + (t === F.WorldDecalHigh ? 256 : 0), n.entityIndex = 0;
			break;
		case F.DecalHigh:
			n.position = I(e), n.decalIndex = e.ub() + 256, n.entityIndex = e.s();
			break;
		default: throw Error(`Unknown temp entity type: ${t}`);
	}
	return n;
}, re = (e, t, n = []) => {
	for (let r of n) t[r] || delete e[r];
}, L = (e, t) => e > 0 && e <= t, ie = (e, t, n) => ({
	...e,
	...t,
	...n
}), ae = 16384, oe = (e, t) => {
	if (Number.isFinite(t.effects) && (!Number.isInteger(t.effects) || t.effects < 0 || t.effects & -256)) return !1;
	if (!e) return !0;
	for (let n = 0; n < 3; n++) {
		let r = `origin[${n}]`;
		if (Number.isFinite(e[r]) && Number.isFinite(t[r]) && Math.abs(t[r] - e[r]) > ae) return !1;
	}
	return !0;
}, R = {
	BAD: 0,
	NOP: 1,
	DISCONNECT: 2,
	EVENT: 3,
	VERSION: 4,
	SETVIEW: 5,
	SOUND: 6,
	TIME: 7,
	PRINT: 8,
	STUFFTEXT: 9,
	SETANGLE: 10,
	SERVERINFO: 11,
	LIGHTSTYLE: 12,
	UPDATEUSERINFO: 13,
	DELTADESCRIPTION: 14,
	CLIENTDATA: 15,
	STOPSOUND: 16,
	PINGS: 17,
	PARTICLE: 18,
	DAMAGE: 19,
	SPAWN: 20,
	EVENT_RELIABLE: 21,
	SPAWNBASELINE: 22,
	TEMPENTITY: 23,
	SETPAUSE: 24,
	SIGNONNUM: 25,
	CENTERPRINT: 26,
	KILLEDMONSTER: 27,
	FOUNDSECRET: 28,
	SPAWNSTATICSOUND: 29,
	INTERMISSION: 30,
	FINALE: 31,
	CDTRACK: 32,
	RESTORE: 33,
	CUTSCENE: 34,
	WEAPONANIM: 35,
	DECALNAME: 36,
	ROOMTYPE: 37,
	ADDANGLE: 38,
	NEWUSERMSG: 39,
	PACKETENTITIES: 40,
	DELTAPACKETENTITIES: 41,
	CHOKE: 42,
	RESOURCELIST: 43,
	NEWMOVEVARS: 44,
	RESOURCEREQUEST: 45,
	CUSTOMIZATION: 46,
	CROSSHAIRANGLE: 47,
	SOUNDFADE: 48,
	FILETXFERFAILED: 49,
	HLTV: 50,
	DIRECTOR: 51,
	VOICEINIT: 52,
	VOICEDATA: 53,
	SENDEXTRAINFO: 54,
	TIMESCALE: 55,
	RESOURCELOCATION: 56,
	SENDCVARVALUE: 57,
	SENDCVARVALUE2: 58
}, z = {
	bad() {
		throw Error("Invalid message type");
	},
	nop() {
		return null;
	},
	disconnect(e) {
		return { reason: e.str() };
	},
	event(e, t) {
		let n = new P(e.data.buffer);
		n.index = e.tell() * 8;
		let r = [], i = n.readBits(5);
		for (let e = 0; e < i; ++e) {
			let e = { index: n.readBits(10) };
			n.readBits(1) && (e.packetIndex = n.readBits(11), n.readBits(1) && (e.delta = j(n, t.event_t))), n.readBits(1) && (e.fireTime = n.readBits(16)), r.push(e);
		}
		return n.index % 8 > 0 ? e.seek(Math.floor(n.index / 8) + 1) : e.seek(n.index / 8), { events: r };
	},
	version(e) {
		return { version: e.ui() };
	},
	setView(e) {
		return { entityIndex: e.s() };
	},
	sound(e) {
		let t = new P(e.data.buffer);
		t.index = e.tell() * 8;
		let n = t.readBits(9), r = 1;
		n & 1 && (r = t.readBits(8) / 255);
		let i = 1;
		n & 2 && (i = t.readBits(8) / 64);
		let a = t.readBits(3), o = t.readBits(11), s;
		s = n & 4 ? t.readBits(16) : t.readBits(8);
		let c = t.readBits(1), l = t.readBits(1), u = t.readBits(1), d = 0, f = 0, p = 0;
		c && (d = k(t)), l && (f = k(t)), u && (p = k(t));
		let m = 100;
		return n & 8 && (m = t.readBits(8)), t.index % 8 > 0 ? e.seek(Math.floor(t.index / 8) + 1) : e.seek(t.index / 8), {
			flags: n,
			volume: r,
			attenuation: i,
			channel: a,
			entityIndex: o,
			soundIndex: s,
			xPosition: d,
			yPosition: f,
			zPosition: p,
			pitch: m
		};
	},
	time(e) {
		return { time: e.f() };
	},
	print(e) {
		return { message: e.str() };
	},
	stuffText(e) {
		return { commands: e.str().split(";").map((e) => {
			let t = e.split(/\s*("[^"]+"|[^\s"]+)/).map((e) => e.replace(/^"(.*)"$/, "$1").trim()).filter((e) => e);
			return {
				func: t[0],
				params: t.slice(1)
			};
		}) };
	},
	setAngle(e) {
		return {
			pitch: e.s(),
			yaw: e.s(),
			roll: e.s()
		};
	},
	serverInfo(e) {
		let t = {
			protocol: e.i(),
			spawnCount: e.i(),
			mapCrc: e.i(),
			clientDllHash: e.arrx(16, w.UByte),
			maxPlayers: e.ub(),
			playerIndex: e.ub(),
			isDeathmatch: e.ub(),
			gameDir: e.str(),
			hostName: e.str(),
			mapFileName: e.str(),
			mapCycle: e.str()
		};
		return e.skip(1), t;
	},
	lightStyle(e) {
		return {
			index: e.ub(),
			lightInfo: e.str()
		};
	},
	updateUserInfo(e) {
		return {
			clientIndex: e.ub(),
			clientUserId: e.ui(),
			clientUserInfo: e.str(),
			clientCdKeyHash: e.arrx(16, w.UByte)
		};
	},
	deltaDescription(e, t) {
		let n = {
			name: e.str(),
			fields: []
		}, r = new P(e.data.buffer), i = e.us();
		r.index = e.tell() * 8;
		for (let e = 0; e < i; ++e) n.fields.push(j(r, t.delta_description_t));
		return t[n.name] = n.fields, r.index % 8 > 0 ? e.seek(Math.floor(r.index / 8) + 1) : e.seek(r.index / 8), n;
	},
	clientData(e, t, n) {
		if (n) return { clientData: {} };
		let r = new P(e.data.buffer);
		r.index = e.tell() * 8, r.readBits(1) && (r.index += 8);
		let i = t.clientdata_t, a = j(r, i), o = t.weapon_data_t;
		for (; r.readBits(1);) r.index += 6, j(r, o);
		return r.index % 8 > 0 ? e.seek(Math.floor(r.index / 8) + 1) : e.seek(r.index / 8), { clientData: a };
	},
	stopSound(e) {
		return { entityIndex: e.s() };
	},
	pings(e) {
		let t = new P(e.data.buffer);
		t.index = e.tell() * 8;
		let n = [];
		for (; t.readBits(1);) n.push({
			slot: t.readBits(8),
			ping: t.readBits(8),
			loss: t.readBits(8)
		});
		return t.index % 8 > 0 ? e.seek(Math.floor(t.index / 8) + 1) : e.seek(t.index / 8), n;
	},
	particle(e) {
		return {
			position: [
				e.s() / 8,
				e.s() / 8,
				e.s() / 8
			],
			direction: [
				e.b(),
				e.b(),
				e.b()
			],
			count: e.ub(),
			color: e.ub()
		};
	},
	damage() {
		return null;
	},
	spawnStatic(e) {
		let t = {
			modelIndex: e.s(),
			sequence: e.b(),
			frame: e.b(),
			colorMap: e.s(),
			skin: e.b(),
			position: [],
			rotation: []
		};
		return t.position[0] = e.s() / 8, t.rotation[0] = e.b() * (360 / 256), t.position[1] = e.s() / 8, t.rotation[1] = e.b() * (360 / 256), t.position[2] = e.s() / 8, t.rotation[2] = e.b() * (360 / 256), t.renderMode = e.b(), t.renderMode && (t.renderAmt = e.b(), t.renderColor = [
			e.ub(),
			e.ub(),
			e.ub()
		], t.renderFx = e.b()), t;
	},
	eventReliable(e, t) {
		let n = new P(e.data.buffer);
		n.index = e.tell() * 8;
		let r = n.readBits(10), i = j(n, t.event_t), a = n.readBits(1), o = 0;
		return a && (o = n.readBits(16)), n.index % 8 > 0 ? e.seek(Math.floor(n.index / 8) + 1) : e.seek(n.index / 8), {
			eventIndex: r,
			eventData: i,
			delayBit: a,
			delay: o
		};
	},
	spawnBaseLine(e, t, n = !1, r = 32) {
		let i = new P(e.data.buffer);
		i.index = e.tell() * 8;
		let a = [];
		for (;;) {
			let e = i.readBits(11);
			if (e === 2047) break;
			let n = i.readBits(2), o;
			o = n & 1 ? L(e, r) ? "entity_state_player_t" : "entity_state_t" : "custom_entity_state_t", a[e] = j(i, t[o]);
		}
		if (i.readBits(5) !== 31) throw Error("Bad spawnbaseline");
		let o = i.readBits(6), s = [];
		for (let e = 0; e < o; ++e) s.push(j(i, t.entity_state_t));
		return i.index % 8 > 0 ? e.seek(Math.floor(i.index / 8) + 1) : e.seek(i.index / 8), {
			entities: a,
			extraData: s
		};
	},
	tempEntity(e) {
		return ne(e);
	},
	setPause(e) {
		return { isPaused: e.b() };
	},
	signOnNum(e) {
		return { sign: e.b() };
	},
	centerPrint(e) {
		return { message: e.str() };
	},
	killedMonster() {
		return null;
	},
	foundSecret() {
		return null;
	},
	spawnStaticSound(e) {
		return {
			position: [
				e.s() / 8,
				e.s() / 8,
				e.s() / 8
			],
			soundIndex: e.us(),
			volume: e.ub() / 255,
			attenuation: e.ub() / 64,
			entityIndex: e.us(),
			pitch: e.ub(),
			flags: e.ub()
		};
	},
	intermission() {
		return null;
	},
	finale(e) {
		return { text: e.str() };
	},
	cdTrack(e) {
		return {
			track: e.b(),
			loopTrack: e.b()
		};
	},
	restore(e) {
		let t = e.str(), n = e.ub(), r = [];
		for (let t = 0; t < n; ++t) r.push(e.str());
		return {
			saveName: t,
			maps: r
		};
	},
	cutscene(e) {
		return { text: e.str() };
	},
	weaponAnim(e) {
		return {
			sequenceNumber: e.b(),
			weaponModelBodyGroup: e.b()
		};
	},
	decalName(e) {
		return {
			positionIndex: e.ub(),
			decalName: e.str()
		};
	},
	roomType(e) {
		return { type: e.us() };
	},
	addAngle(e) {
		return { angleToAdd: e.s() / (360 / 65536) };
	},
	newUserMsg(e) {
		return {
			index: e.ub(),
			size: e.b(),
			name: e.nstr(16)
		};
	},
	packetEntities(e, t, n = !1, r = 32) {
		let i = new P(e.data.buffer);
		i.index = e.tell() * 8;
		let a = [];
		i.readBits(16);
		let o = 0;
		for (; i.readBits(16) !== 0;) {
			i.index -= 16, i.readBits(1) ? o++ : i.readBits(1) ? o = i.readBits(11) : o += i.readBits(6);
			let e = i.readBits(1);
			i.readBits(1) && (i.index += 6);
			let n = "entity_state_t";
			L(o, r) ? n = "entity_state_player_t" : e && (n = "custom_entity_state_t"), a[o] = j(i, t[n]);
		}
		return i.index % 8 > 0 ? e.seek(Math.floor(i.index / 8) + 1) : e.seek(i.index / 8), { entityStates: a };
	},
	deltaPacketEntities(e, t, n = !1, r = 32) {
		let i = new P(e.data.buffer);
		i.index = e.tell() * 8, i.readBits(16), i.index += 8;
		let a = [], o = [], s = 0;
		for (; i.readBits(16) !== 0;) {
			i.index -= 16;
			let e = i.readBits(1);
			if (i.readBits(1) ? s = i.readBits(11) : s += i.readBits(6), e) {
				o.push(s);
				continue;
			}
			let n = i.readBits(1), c = "entity_state_t";
			L(s, r) ? c = "entity_state_player_t" : n && (c = "custom_entity_state_t"), a[s] = j(i, t[c]);
		}
		return i.index % 8 > 0 ? e.seek(Math.floor(i.index / 8) + 1) : e.seek(i.index / 8), {
			entityStates: a,
			removedEntityIndices: o
		};
	},
	choke() {
		return null;
	},
	resourceList(e) {
		let t = new P(e.data.buffer);
		t.index = e.tell() * 8;
		let n = [], r = t.readBits(12);
		for (let e = 0; e < r; ++e) {
			let e = {
				type: t.readBits(4),
				name: t.readString(),
				index: t.readBits(12),
				size: t.readBits(24)
			};
			t.readBits(3) & 4 && (t.index += 128), t.readBits(1) && (t.index += 256), n.push(e);
		}
		if (t.readBits(1)) for (; t.readBits(1);) {
			let e = t.readBits(1) ? 5 : 10;
			t.index += e;
		}
		return t.index % 8 > 0 ? e.seek(Math.floor(t.index / 8) + 1) : e.seek(t.index / 8), n;
	},
	newMoveVars(e) {
		return {
			gravity: e.f(),
			stopSpeed: e.f(),
			maxSpeed: e.f(),
			spectatorMaxSpeed: e.f(),
			acceleration: e.f(),
			airAcceleration: e.f(),
			waterAcceleration: e.f(),
			friction: e.f(),
			edgeFriction: e.f(),
			waterFriction: e.f(),
			entityGravity: e.f(),
			bounce: e.f(),
			stepSize: e.f(),
			maxVelocity: e.f(),
			zMax: e.f(),
			waveHeight: e.f(),
			footsteps: e.b(),
			rollAngle: e.f(),
			rollSpeed: e.f(),
			skyColor: [
				e.f(),
				e.f(),
				e.f()
			],
			skyVec: [
				e.f(),
				e.f(),
				e.f()
			],
			skyName: e.str()
		};
	},
	resourceRequest(e) {
		let t = { spawnCount: e.i() };
		return e.skip(4), t;
	},
	customization(e) {
		let t = e.ub(), n = e.ub(), r = e.str(), i = e.us(), a = e.ui(), o = e.ub(), s = null;
		return o & 4 && (s = [
			e.i(),
			e.i(),
			e.i(),
			e.i()
		]), {
			playerIndex: t,
			type: n,
			name: r,
			index: i,
			downloadSize: a,
			flags: o,
			md5hash: s
		};
	},
	crosshairAngle(e) {
		return {
			pitch: e.b(),
			yaw: e.b()
		};
	},
	soundFade(e) {
		return {
			initialPercent: e.ub(),
			holdTime: e.ub(),
			fadeOutTime: e.ub(),
			fadeInTime: e.ub()
		};
	},
	fileTxferFailed(e) {
		return { filename: e.str() };
	},
	hltv(e) {
		return { mode: e.ub() };
	},
	director(e) {
		let t = e.ub();
		return {
			flag: e.ub(),
			message: e.nstr(t - 1)
		};
	},
	voiceInit(e) {
		return {
			codecName: e.str(),
			quality: e.b()
		};
	},
	voiceData(e) {
		let t = e.ub(), n = e.us();
		return {
			playerIndex: t,
			data: e.arrx(n, w.UByte)
		};
	},
	sendExtraInfo(e) {
		return {
			fallbackDir: e.str(),
			canCheat: e.ub()
		};
	},
	timeScale(e) {
		return { timeScale: e.f() };
	},
	resourceLocation(e) {
		return { url: e.str() };
	},
	sendCvarValue(e) {
		return { name: e.str() };
	},
	sendCvarValue2(e) {
		return {
			requestId: e.ui(),
			name: e.str()
		};
	}
}, se = [
	z.bad,
	z.nop,
	z.disconnect,
	z.event,
	z.version,
	z.setView,
	z.sound,
	z.time,
	z.print,
	z.stuffText,
	z.setAngle,
	z.serverInfo,
	z.lightStyle,
	z.updateUserInfo,
	z.deltaDescription,
	z.clientData,
	z.stopSound,
	z.pings,
	z.particle,
	z.damage,
	z.spawnStatic,
	z.eventReliable,
	z.spawnBaseLine,
	z.tempEntity,
	z.setPause,
	z.signOnNum,
	z.centerPrint,
	z.killedMonster,
	z.foundSecret,
	z.spawnStaticSound,
	z.intermission,
	z.finale,
	z.cdTrack,
	z.restore,
	z.cutscene,
	z.weaponAnim,
	z.decalName,
	z.roomType,
	z.addAngle,
	z.newUserMsg,
	z.packetEntities,
	z.deltaPacketEntities,
	z.choke,
	z.resourceList,
	z.newMoveVars,
	z.resourceRequest,
	z.customization,
	z.crosshairAngle,
	z.soundFade,
	z.fileTxferFailed,
	z.hltv,
	z.director,
	z.voiceInit,
	z.voiceData,
	z.sendExtraInfo,
	z.timeScale,
	z.resourceLocation,
	z.sendCvarValue,
	z.sendCvarValue2
];
function ce(e, t, n, r = !1, i = 32) {
	if (t === 0) return null;
	let a = se[t];
	return a ? a(e, n, r, i) : null;
}
//#endregion
//#region src/Replay/TextMessages.ts
var le = {
	"#Affirmative": "Affirmative.",
	"#All_Hostages_Rescued": "All Hostages have been rescued!",
	"#Bomb_Defused": "The bomb has been defused!",
	"#Bomb_Planted": "The bomb has been planted!",
	"#CTs_PreventEscape": "The CTs have prevented most of the terrorists from escaping!",
	"#CTs_Win": "Counter-Terrorists Win!",
	"#Cover_me": "Cover Me!",
	"#Enemy_down": "Enemy down.",
	"#Enemy_spotted": "Enemy spotted.",
	"#Escaping_Terrorists_Neutralized": "All of the escaping terrorists have been neutralized!",
	"#Fire_in_the_hole": "Fire in the hole!",
	"#Follow_me": "Follow Me.",
	"#Game_Commencing": "Game Commencing!",
	"#Game_will_restart_in": "The game will restart in %s1 %s2",
	"#Get_in_position_and_wait": "Get in position and wait for my go.",
	"#Get_out_of_there": "Get out of there, it's gonna blow!",
	"#Go_go_go": "Go go go!",
	"#Hold_this_position": "Hold This Position.",
	"#Hostages_Not_Rescued": "Hostages have not been rescued!",
	"#In_position": "I'm in position.",
	"#Need_backup": "Need backup.",
	"#Negative": "Negative.",
	"#Regroup_team": "Regroup Team.",
	"#Report_in_team": "Report in, team.",
	"#Reporting_in": "Reporting in.",
	"#Roger_that": "Roger that.",
	"#Round_Draw": "Round Draw!",
	"#Sector_clear": "Sector clear.",
	"#Stick_together_team": "Stick together, team.",
	"#Storm_the_front": "Storm the Front!",
	"#Taking_fire": "Taking Fire...Need Assistance!",
	"#Target_Bombed": "Target Successfully Bombed!",
	"#Target_Saved": "Target has been saved!",
	"#Team_fall_back": "Team, fall back!",
	"#Terrorists_Escaped": "The terrorists have escaped!",
	"#Terrorists_Not_Escaped": "Terrorists have not escaped!",
	"#Terrorists_Win": "Terrorists Win!",
	"#VIP_Assassinated": "VIP has been assassinated!",
	"#VIP_Escaped": "The VIP has escaped!",
	"#VIP_Not_Escaped": "VIP has not escaped!",
	"#You_take_the_point": "You Take the Point."
}, ue = (e) => !e.startsWith("#") || e in le, de = (e, t = []) => {
	let n = le[e] ?? e.replace(/^#/, "");
	return t.forEach((e, t) => {
		n = n.split(`%s${t + 1}`).join(e);
	}), n.replace(/[\r\n]+/g, "").trim();
}, fe = (e, t) => e === 0 ? -8 : t === 1 ? 12 : 20, pe = /^(?:ak47|aug|awp|deagle|elite(?:_(?:left|right))?|famas|fiveseven|g3sg1|galil|glock18|m249|m3|m4a1|mac10|mp5n|p228|p90|scout|sg550|sg552|tmp|ump45|usp|xm1014)$/, me = (e) => pe.test(e), he = (e, t) => {
	let n = e.delta?.entindex;
	if (Number.isFinite(n) && n > 0) return n;
	if (!Number.isFinite(e.packetIndex) || e.packetIndex < 0) return null;
	let r = [];
	return t.forEach((e, t) => {
		e && r.push(t);
	}), r[e.packetIndex] ?? null;
}, ge = new TextDecoder("utf-8", { fatal: !0 }), _e = (e) => {
	if (!/[\u0080-\u00ff]/.test(e)) return e;
	let t = Uint8Array.from(e, (e) => e.charCodeAt(0) & 255);
	try {
		return ge.decode(t);
	} catch {
		return e;
	}
}, ve = (e, t) => {
	let n = [];
	for (let r = t; r < e.length;) {
		let t = r;
		for (; t < e.length && e[t] !== 0;) t++;
		n.push(new TextDecoder().decode(e.slice(r, t)).replace(/[\x01-\x04]/g, "")), r = t + 1;
	}
	return n;
}, B = (e) => /^(?:urban|gsg9|gign|sas|vip|spetsnaz)$/i.test(e ?? "") ? "ct" : /^(?:terror|leet|arctic|guerilla|militia)$/i.test(e ?? "") ? "terrorist" : null, ye = 90, be = 128, xe = {
	aug: [90, 55],
	awp: [
		90,
		40,
		10
	],
	g3sg1: [
		90,
		40,
		15
	],
	scout: [
		90,
		40,
		15
	],
	sg550: [
		90,
		40,
		15
	],
	sg552: [90, 55]
}, V = {
	awp: 1.45,
	scout: 1.25
}, Se = (e = "") => {
	let t = e.replace(/\\/g, "/");
	return (t.match(/models\/(?:p|v)_(?:shield_)?([^/]+)\.mdl$/i)?.[1] ?? t.match(/\/([a-z0-9]+)\/[a-f0-9]{8,}\/[pv]\.mdl$/i)?.[1] ?? "").toLowerCase();
}, H = (e) => Number.isFinite(e) && Number(e) > 0 ? Number(e) : ye, U = (e) => {
	if (e.length < 4) return null;
	let t = "";
	for (let n = 3; n < e.length && e[n] !== 0; n++) t += String.fromCharCode(e[n]);
	return {
		killerIndex: e[0],
		victimIndex: e[1],
		headshot: e[2] !== 0,
		weapon: t.toLowerCase()
	};
}, Ce = (e) => {
	if (e.length < 2) return null;
	let [t = "", n = "", r = ""] = ve(e, 1);
	return t ? {
		senderIndex: e[0],
		format: t,
		senderName: n.trim(),
		message: r
	} : null;
}, we = (e, t, n) => ({
	"#Cstrike_Chat_CT": `(Counter-Terrorist) ${t} :  ${n}`,
	"#Cstrike_Chat_T": `(Terrorist) ${t} :  ${n}`,
	"#Cstrike_Chat_CT_Dead": `*DEAD*(Counter-Terrorist) ${t} :  ${n}`,
	"#Cstrike_Chat_T_Dead": `*DEAD*(Terrorist) ${t} :  ${n}`,
	"#Cstrike_Chat_Spec": `(Spectator) ${t} :  ${n}`,
	"#Cstrike_Chat_All": `${t} :  ${n}`,
	"#Cstrike_Chat_AllDead": `*DEAD* ${t} :  ${n}`,
	"#Cstrike_Chat_AllSpec": `*SPEC* ${t} :  ${n}`
}[e] ?? e).replace(/[\r\n]+/g, "").trim(), Te = () => ({
	health: {},
	scores: {
		ct: 0,
		terrorist: 0
	},
	bombPlantedAt: null
}), Ee = (e, t) => {
	let n = t;
	for (; n < e.length && e[n] !== 0;) n++;
	return [String.fromCharCode(...e.subarray(t, n)), n + 1];
}, De = /(^|\/)flashbang-[12]\.wav$|^16competitive\/flashbang\/[^/]+\/action\.wav$/i, Oe = class e {
	cameraPos;
	cameraRot;
	cameraFov;
	entities;
	playerFovs;
	playerZoomResumes;
	players;
	decals;
	weaponEvents;
	deathNotices;
	chatMessages;
	hudMessages;
	hudTexts;
	brokenBrushPositions;
	effects;
	corpses;
	lastRoundTime;
	lastRoundTimeAt;
	maxPlayers;
	entityBaselines;
	hud;
	weaponSince;
	constructor(e = null) {
		e ? (this.cameraPos = JSON.parse(JSON.stringify(e.cameraPos)), this.cameraRot = JSON.parse(JSON.stringify(e.cameraRot)), this.cameraFov = H(e.cameraFov), this.entities = JSON.parse(JSON.stringify(e.entities)), this.playerFovs = JSON.parse(JSON.stringify(e.playerFovs ?? [])), this.playerZoomResumes = JSON.parse(JSON.stringify(e.playerZoomResumes ?? [])), this.players = JSON.parse(JSON.stringify(e.players ?? [])), this.decals = JSON.parse(JSON.stringify(e.decals ?? [])), this.weaponEvents = JSON.parse(JSON.stringify(e.weaponEvents ?? [])), this.deathNotices = JSON.parse(JSON.stringify(e.deathNotices ?? [])), this.chatMessages = JSON.parse(JSON.stringify(e.chatMessages ?? [])), this.hudMessages = JSON.parse(JSON.stringify(e.hudMessages ?? [])), this.hudTexts = JSON.parse(JSON.stringify(e.hudTexts ?? {})), this.brokenBrushPositions = JSON.parse(JSON.stringify(e.brokenBrushPositions ?? [])), this.effects = JSON.parse(JSON.stringify(e.effects ?? [])), this.lastRoundTime = e.lastRoundTime ?? null, this.lastRoundTimeAt = e.lastRoundTimeAt ?? 0, this.maxPlayers = e.maxPlayers ?? 32, this.entityBaselines = JSON.parse(JSON.stringify(e.entityBaselines ?? [])), this.hud = JSON.parse(JSON.stringify(e.hud ?? Te())), this.weaponSince = [...e.weaponSince ?? []], this.corpses = [...e.corpses ?? []]) : (this.cameraPos = [
			0,
			0,
			0
		], this.cameraRot = [
			0,
			0,
			0
		], this.cameraFov = ye, this.entities = [], this.playerFovs = [], this.playerZoomResumes = [], this.players = [], this.decals = [], this.weaponEvents = [], this.deathNotices = [], this.chatMessages = [], this.hudMessages = [], this.hudTexts = {}, this.brokenBrushPositions = [], this.effects = [], this.lastRoundTime = null, this.lastRoundTimeAt = 0, this.maxPlayers = 32, this.entityBaselines = [], this.hud = Te(), this.weaponSince = [], this.corpses = []);
	}
	addRadioMessage(e, t, n, r = !1, i = "") {
		let a = e > 0 ? this.players[e] : void 0, o = a?.name?.trim() || i.trim();
		!o || !t || (this.chatMessages = this.chatMessages.filter((e) => e.expiresAt >= n), !(r && this.chatMessages.some((e) => e.text === `${o} (RADIO): ${t}` && e.expiresAt >= n + 4.5)) && (this.chatMessages.push({
			senderIndex: e,
			senderName: o,
			senderTeam: B(a?.model),
			text: `${o} (RADIO): ${t}`,
			expiresAt: n + 5
		}), this.chatMessages.length > 5 && this.chatMessages.shift()));
	}
	getWeaponName(e, t) {
		let n = this.entities[e]?.weaponmodel, r = t.find((e) => e.index === n)?.name;
		return Se(r);
	}
	resumeReadyZooms(e, t) {
		this.playerZoomResumes.forEach((n, r) => {
			!n || e < n.readyAt || (this.getWeaponName(r, t) === n.weapon && (this.playerFovs[r] = n.fov), delete this.playerZoomResumes[r]);
		});
	}
	handleBoltActionShot(e, t, n, r) {
		let i = V[t];
		if (!i || this.getWeaponName(e, r) !== t) return;
		let a = H(this.playerFovs[e]);
		a !== ye && (this.playerFovs[e] = ye, this.playerZoomResumes[e] = {
			fov: a,
			readyAt: n + i,
			weapon: t
		});
	}
	noteSmokeGrenade(e, t, n) {
		let r = String(n.find((t) => t.index === e.index)?.name ?? "");
		if (!/(^|[\\/])createsmoke\.sc$/i.test(r) || e.delta?.bparam2) return;
		let i = [
			e.delta?.["origin[0]"],
			e.delta?.["origin[1]"],
			e.delta?.["origin[2]"]
		].map(Number);
		i.every(Number.isFinite) && this.effects.push({
			kind: "smoke-grenade",
			time: t,
			position: i
		});
	}
	describeShot(e, t, n) {
		return {
			time: t,
			weapon: (n.find((t) => t.index === e.index)?.name ?? "").replace(/\\/g, "/").match(/events\/([^/]+)\.sc$/i)?.[1]?.toLowerCase() ?? "",
			shooter: he(e, this.entities)
		};
	}
	handleWeaponEvent(e, t, n, r) {
		let { weapon: i, shooter: a } = this.describeShot(e, t, r);
		a !== null && this.handleBoltActionShot(a, i, t, n);
	}
	feedFrame(e, t = [], n = [], r = []) {
		switch (this.resumeReadyZooms(e.time, t), e.type) {
			case 0:
			case 1:
				this.cameraPos[0] = e.camera.position[0], this.cameraPos[1] = e.camera.position[1], this.cameraPos[2] = e.camera.position[2], this.cameraRot[0] = e.camera.orientation[0], this.cameraRot[1] = e.camera.orientation[1], this.cameraRot[2] = e.camera.orientation[2];
				for (let i of e.data) {
					if (i.type === R.SERVERINFO && Number.isInteger(i.data?.maxPlayers)) {
						this.maxPlayers = i.data.maxPlayers;
						continue;
					}
					if (i.type === R.SPAWNBASELINE) {
						this.entityBaselines = JSON.parse(JSON.stringify(i.data.entities ?? []));
						continue;
					}
					if (i.type >= 64 && i.data?.name === "HLTV") {
						let e = i.data.payload;
						if (e && e.length >= 2 && e[1] & 128) {
							let t = e[1] & 127;
							if (e[0] === 0) for (let e = 1; e <= this.maxPlayers; e++) this.hud.health[e] = t;
							else this.hud.health[e[0]] = t;
						}
					}
					if (i.type >= 64 && i.data?.name === "TeamScore") {
						let e = i.data.payload;
						if (e) {
							let [t, n] = Ee(e, 0);
							if (n + 1 < e.length) {
								let r = e[n] | e[n + 1] << 8;
								/^ct$/i.test(t) ? this.hud.scores.ct = r : /^terrorist$/i.test(t) && (this.hud.scores.terrorist = r);
							}
						}
					}
					if (i.type >= 64 && i.data?.name === "TextMsg") {
						let t = i.data.payload;
						t && Ee(t, 1)[0] === "#Bomb_Planted" && (this.hud.bombPlantedAt = e.time);
					}
					if (i.type >= 64 && i.data?.name === "SetFOV") {
						this.cameraFov = H(i.data.payload?.[0]);
						continue;
					}
					if (i.type >= 64 && i.data?.name === "RoundTime") {
						let t = i.data.payload;
						if (t && t.length >= 2) {
							let n = t[0] | t[1] << 8;
							(this.lastRoundTime === n && e.time - this.lastRoundTimeAt > 10 || this.lastRoundTime !== null && n > this.lastRoundTime + 2) && (this.brokenBrushPositions = [], this.hud.bombPlantedAt = null, this.corpses = []), this.lastRoundTime = n, this.lastRoundTimeAt = e.time;
						}
						continue;
					}
					if (i.type === R.CLIENTDATA && Number.isFinite(i.data?.clientData?.fov) && (this.cameraFov = H(i.data.clientData.fov)), i.type === R.SOUND) {
						let r = n.find((e) => e.index === i.data.soundIndex)?.name ?? "";
						if (De.test(r.replace(/\\/g, "/")) && Number.isFinite(i.data.xPosition) && this.effects.push({
							kind: "flashbang",
							time: e.time,
							position: [
								i.data.xPosition,
								i.data.yPosition,
								i.data.zPosition
							]
						}), /^weapons[\\/]zoom\.wav$/i.test(r)) {
							let e = i.data.entityIndex, n = xe[this.getWeaponName(e, t)];
							if (n) {
								delete this.playerZoomResumes[e];
								let t = H(this.playerFovs[e]), r = n.indexOf(t);
								this.playerFovs[e] = n[(r + 1) % n.length];
							}
						}
					}
					if (i.type >= 64 && i.data?.name === "DeathMsg") {
						let n = U(i.data.payload);
						if (n) {
							this.handleBoltActionShot(n.killerIndex, n.weapon, e.time, t);
							let r = this.players[n.killerIndex], i = this.players[n.victimIndex];
							this.deathNotices = this.deathNotices.filter((t) => t.expiresAt >= e.time), this.deathNotices.push({
								...n,
								killerName: r?.name ?? "",
								victimName: i?.name ?? (n.victimIndex === 255 ? n.weapon : ""),
								killerTeam: B(r?.model),
								victimTeam: B(i?.model),
								teamKill: n.weapon === "teammate",
								expiresAt: e.time + 6
							}), this.deathNotices.length > 4 && this.deathNotices.shift();
						}
						continue;
					}
					if (i.type >= 64 && i.data?.name === "TextMsg") {
						let t = i.data.payload, n = t[0], [r = "", ...a] = ve(t, 1);
						if (n === 3 && r === "#Game_radio") {
							let t = (a[0] ?? "").trim(), n = de(a[1] ?? ""), r = this.players.findIndex((e) => e?.name?.trim() === t);
							this.addRadioMessage(r, n, e.time, n === "Fire in the hole!", t);
						} else if (n === 3) {
							let t = ue(r) ? de(r, a) : "";
							t && (this.chatMessages = this.chatMessages.filter((t) => t.expiresAt >= e.time), this.chatMessages.push({
								senderIndex: 0,
								senderName: "",
								text: t,
								senderTeam: null,
								expiresAt: e.time + 5
							}), this.chatMessages.length > 5 && this.chatMessages.shift());
						} else if (n === 4) {
							let t = ue(r) ? de(r, a) : "";
							t && (this.hudMessages = [{
								token: r,
								text: t,
								expiresAt: e.time + 3
							}]);
						}
						continue;
					}
					if (i.type >= 64 && i.data?.name === "SayText") {
						let t = Ce(i.data.payload);
						if (t) {
							let n = this.players[t.senderIndex], r = t.senderName || n?.name?.trim() || "", i = we(t.format, r, t.message);
							if (!i) continue;
							this.chatMessages = this.chatMessages.filter((t) => t.expiresAt >= e.time), this.chatMessages.push({
								senderIndex: t.senderIndex,
								senderName: r,
								text: i,
								senderTeam: B(n?.model),
								expiresAt: e.time + 5
							}), this.chatMessages.length > 5 && this.chatMessages.shift();
						}
						continue;
					}
					if (i.type === R.TEMPENTITY && [
						104,
						109,
						116,
						117,
						118
					].includes(i.data.type) && this.decals.push(JSON.parse(JSON.stringify(i.data))), i.type === R.TEMPENTITY && i.data.type === 29) {
						let t = (e) => Math.max(0, Number(e) || 0) / 256, n = _e(String(i.data.message ?? "")), r = Number(i.data.effect) || 0, a = t(i.data.fadeInTime), o = t(i.data.holdTime), s = t(i.data.fadeOutTime), c = Number(i.data.channel) || 0, l = (e) => {
							let [t = 0, n = 0, r = 0] = Array.isArray(e) ? e.map(Number) : [];
							return [
								t,
								n,
								r
							];
						};
						this.hudTexts[c] = {
							channel: c,
							text: n,
							startedAt: e.time,
							expiresAt: e.time + (r === 2 ? a * [...n].length : a) + o + s,
							x: Number(i.data.x) / 8192,
							y: Number(i.data.y) / 8192,
							effect: r,
							color: l(i.data.textColor),
							effectColor: l(i.data.effectColor),
							fadeIn: a,
							hold: o,
							fadeOut: s,
							effectTime: t(i.data.effectTime)
						};
					}
					if (i.type === R.TEMPENTITY && (i.data.type === 3 || i.data.type === 5) && i.data.position) {
						let n = String(t.find((e) => e.index === i.data.modelIndex)?.name ?? "");
						n && this.effects.push({
							kind: "sprite",
							time: e.time,
							position: [...i.data.position],
							sprite: n.replace(/\\/g, "/").toLowerCase(),
							scale: Number(i.data.scale) || 1,
							frameRate: Number(i.data.frameRate) || 10,
							additive: i.data.type === 3 && (Number(i.data.flags) & 2) == 0
						});
					}
					if (i.type === R.TEMPENTITY && i.data.type === 115 && i.data.position) {
						let n = (e) => String(t.find((t) => t.index === e)?.name ?? "").replace(/\\/g, "/").toLowerCase(), r = n(i.data.sprayModelIndex);
						r && this.effects.push({
							kind: "blood",
							time: e.time,
							position: [...i.data.position],
							spray: r,
							drop: n(i.data.dropModelIndex),
							color: Number(i.data.color) || 0,
							amount: Number(i.data.amount) || 1
						});
					}
					if (i.type === R.TEMPENTITY && i.data.type === 23 && i.data.position) {
						let n = String(t.find((e) => e.index === i.data.modelIndex)?.name ?? "");
						n && this.effects.push({
							kind: "glow",
							time: e.time,
							position: [...i.data.position],
							sprite: n.replace(/\\/g, "/").toLowerCase(),
							scale: Number(i.data.scale) || 1,
							life: Number(i.data.life) || 0,
							brightness: Math.min(1, (Number(i.data.brightness) || 0) / 255)
						});
					}
					if (i.type === R.TEMPENTITY && i.data.type === 123 && i.data.position) {
						let n = String(t.find((e) => e.index === i.data.modelIndex)?.name ?? "");
						n && this.effects.push({
							kind: "field",
							time: e.time,
							position: [...i.data.position],
							sprite: n.replace(/\\/g, "/").toLowerCase(),
							radius: Number(i.data.radius) || 0,
							count: Number(i.data.count) || 1,
							flags: Number(i.data.flags) || 0,
							life: Number(i.data.life) || .1
						});
					}
					if (i.type === R.TEMPENTITY && i.data.type === 108 && i.data.position) {
						let e = i.data.position;
						this.brokenBrushPositions.some((t) => Math.hypot(t[0] - e[0], t[1] - e[1], t[2] - e[2]) < 1) || this.brokenBrushPositions.push([...e]);
					}
					if (i.type === R.EVENT) for (let n of i.data.events) this.noteSmokeGrenade(n, e.time, r), this.handleWeaponEvent(n, e.time, t, r), this.weaponEvents.push({
						...JSON.parse(JSON.stringify(n)),
						tick: e.tick,
						...this.describeShot(n, e.time, r)
					});
					else if (i.type === R.EVENT_RELIABLE) {
						let n = {
							index: i.data.eventIndex,
							packetIndex: i.data.eventData?.entindex,
							delta: JSON.parse(JSON.stringify(i.data.eventData ?? {})),
							tick: e.tick
						};
						this.handleWeaponEvent(n, e.time, t, r), this.weaponEvents.push({
							...n,
							...this.describeShot(n, e.time, r)
						});
					}
					if (i.type === R.UPDATEUSERINFO) {
						let e = _e(i.data.clientUserInfo).split("\\"), t = {};
						for (let n = 1; n + 1 < e.length; n += 2) t[e[n]] = e[n + 1];
						this.players[i.data.clientIndex + 1] = {
							userId: i.data.clientUserId,
							...t
						};
						continue;
					}
					i.type !== R.PACKETENTITIES && i.type !== R.DELTAPACKETENTITIES || (re(this.entities, i.data.entityStates, i.data.removedEntityIndices), i.data.entityStates.forEach((n, r) => {
						if (!n || L(r, this.maxPlayers) && !oe(this.entities[r], n)) return;
						let i = ie(this.entityBaselines[r], this.entities[r], n);
						if (Number.isFinite(i.modelindex)) {
							let e = t.find((e) => e.index === i.modelindex);
							e && (e.used = !0);
						}
						if (Number.isFinite(i.modelindex) && Number.isFinite(n.owner)) {
							let r = t.find((e) => e.index === i.modelindex)?.name ?? "";
							/^models[\\/]w_(?:hegrenade|flashbang|smokegrenade)\.mdl$/i.test(r) && this.addRadioMessage(n.owner, "Fire in the hole!", e.time, !0);
						}
						let a = this.entities[r]?.weaponmodel, o = i.aiment;
						L(o, this.maxPlayers) && (this.entities[r]?.aiment !== o || this.entities[r]?.modelindex !== i.modelindex) && (this.weaponSince[o] = e.time);
						let s = this.entities[r];
						this.entities[r] = i, L(r, this.maxPlayers) && (i.solid === 0 ? (Number(i.effects) & be) === 0 && (this.corpses[r] || s && s.solid !== 0) && (this.corpses[r] = i) : delete this.corpses[r]), Number.isFinite(n.weaponmodel) && n.weaponmodel !== a && (this.weaponSince[r] = e.time, this.playerFovs[r] = ye, delete this.playerZoomResumes[r]);
					}));
				}
				break;
			case 4:
				this.cameraFov = H(e.clientData?.fov);
				break;
		}
	}
	clone() {
		return new e(this);
	}
}, ke = /* @__PURE__ */ new Set([
	"#CTs_Win",
	"#Terrorists_Win",
	"#Round_Draw"
]), Ae = (e, t) => {
	let n = "";
	for (let r = t; r < e.length && e[r] !== 0; r++) n += String.fromCharCode(e[r]);
	return n;
}, je = (e = "") => /^(?:urban|gsg9|gign|sas|vip|spetsnaz)$/i.test(e) ? "ct" : /^(?:terror|leet|arctic|guerilla|militia)$/i.test(e) ? "terrorist" : null, Me = 76561197960265728n, Ne = 76561202255233023n, Pe = (e) => {
	let t = String(e?.["*sid"] ?? "").trim();
	if (!/^\d+$/.test(t)) return null;
	let n = BigInt(t);
	return n >= Me && n <= Ne ? t : null;
}, Fe = (e, t) => {
	let n = Pe(e);
	if (n) return `steam:${n}`;
	let r = Number(e?.userId);
	return Number.isFinite(r) && r > 0 ? `user:${r}` : `slot:${t}:${String(e?.name ?? "").trim().toLowerCase()}`;
}, Ie = class {
	kills = [];
	playerKills = /* @__PURE__ */ new Map();
	rounds = [{
		mapIndex: 0,
		round: 0,
		startTime: 0,
		endTime: Infinity
	}];
	mapIndex = 0;
	round = 0;
	lastRoundTime = null;
	lastRoundStartTime = 0;
	pendingRound = !1;
	observe(e, t, n) {
		if (n !== this.mapIndex && (this.closeRound(e.time), this.mapIndex = n, this.round = 0, this.lastRoundTime = null, this.lastRoundStartTime = e.time, this.pendingRound = !1, this.rounds.push({
			mapIndex: n,
			round: 0,
			startTime: e.time,
			endTime: Infinity
		})), !(e.type >= 2)) for (let r of e.data) {
			let i = r.data?.name, a = r.data?.payload;
			if (r.type >= 64 && i === "RoundTime" && a && a.length >= 2) {
				let t = a[0] | a[1] << 8, n = this.lastRoundTime === t && e.time - this.lastRoundStartTime > 10;
				(this.pendingRound || n || this.lastRoundTime !== null && t > this.lastRoundTime + 2) && this.startRound(e.time), this.lastRoundTime = t;
				continue;
			}
			if (r.type >= 64 && i === "ResetHUD" && this.pendingRound) {
				this.startRound(e.time);
				continue;
			}
			if (r.type >= 64 && i === "TextMsg" && a) {
				let t = Ae(a, 1);
				ke.has(t) && (this.closeRound(e.time), this.pendingRound = !0);
				continue;
			}
			if (r.type < 64 || i !== "DeathMsg" || !a || a.length < 4) continue;
			this.pendingRound && this.startRound(e.time);
			let o = a[0], s = a[1], c = t[o], l = t[s], u = String(c?.name ?? "").trim(), d = String(l?.name ?? "").trim(), f = Ae(a, 3).toLowerCase();
			if (o <= 0 || s <= 0 || o === s || !u || !d || f === "teammate") continue;
			let p = je(c?.model), m = je(l?.model);
			if (p && m && p === m) continue;
			let h = Fe(c, o);
			this.kills.push({
				playerId: h,
				killerIndex: o,
				victimIndex: s,
				time: e.time,
				tick: e.tick,
				mapIndex: n,
				round: this.round,
				weapon: f,
				headshot: a[2] !== 0
			});
			let g = this.playerKills.get(h);
			this.playerKills.set(h, {
				name: u,
				count: (g?.count ?? 0) + 1
			});
		}
	}
	finish(e) {
		return this.closeRound(e), {
			players: Array.from(this.playerKills, ([e, t]) => ({
				id: e,
				name: t.name,
				killCount: t.count
			})).sort((e, t) => e.name.localeCompare(t.name) || e.id.localeCompare(t.id)),
			kills: this.kills.map((e) => ({ ...e })),
			rounds: this.rounds.map((t) => ({
				...t,
				endTime: Math.min(t.endTime, e)
			}))
		};
	}
	closeRound(e) {
		let t = this.rounds[this.rounds.length - 1];
		t && t.endTime === Infinity && (t.endTime = Math.max(t.startTime, e));
	}
	startRound(e) {
		this.closeRound(e), this.round++, this.pendingRound = !1, this.lastRoundStartTime = e, this.rounds.push({
			mapIndex: this.mapIndex,
			round: this.round,
			startTime: e,
			endTime: Infinity
		});
	}
}, Le = 7, Re = {
	"#CTs_Win": {
		winner: "ct",
		reason: "cts-win"
	},
	"#Terrorists_Win": {
		winner: "terrorist",
		reason: "terrorists-win"
	},
	"#Round_Draw": {
		winner: null,
		reason: "draw"
	}
}, ze = {
	"#Target_Bombed": {
		winner: "terrorist",
		reason: "bomb-exploded"
	},
	"#Bomb_Defused": {
		winner: "ct",
		reason: "bomb-defused"
	},
	"#Target_Saved": {
		winner: "ct",
		reason: "target-saved"
	},
	"#All_Hostages_Rescued": {
		winner: "ct",
		reason: "hostages-rescued"
	},
	"#Hostages_Not_Rescued": {
		winner: "terrorist",
		reason: "hostages-not-rescued"
	},
	"#VIP_Escaped": {
		winner: "ct",
		reason: "vip-escaped"
	},
	"#VIP_Assassinated": {
		winner: "terrorist",
		reason: "vip-assassinated"
	},
	"#VIP_Not_Escaped": {
		winner: "terrorist",
		reason: "vip-not-escaped"
	},
	"#Terrorists_Escaped": {
		winner: "terrorist",
		reason: "terrorists-escaped"
	},
	"#CTs_PreventEscape": {
		winner: "ct",
		reason: "escape-prevented"
	},
	"#Escaping_Terrorists_Neutralized": {
		winner: "ct",
		reason: "escapees-neutralized"
	},
	"#Terrorists_Not_Escaped": {
		winner: "ct",
		reason: "terrorists-not-escaped"
	}
}, Be = 30, Ve = {
	"#Bomb_Planted": "bomb-planted",
	"#Bomb_Defused": "bomb-defused",
	"#Target_Bombed": "bomb-exploded"
}, He = (e, t) => {
	let n = "";
	for (let r = t; r < e.length && e[r] !== 0; r++) n += String.fromCharCode(e[r]);
	return n;
}, Ue = (e = "") => /^(?:urban|gsg9|gign|sas|vip|spetsnaz)$/i.test(e) ? "ct" : /^(?:terror|leet|arctic|guerilla|militia)$/i.test(e) ? "terrorist" : null, We = {
	CT: "ct",
	TERRORIST: "terrorist"
}, Ge = /(?: \[sub\]|^16C_SUB_\d+)$/, Ke = 24, qe = /^16C_SUB_\d+$/, Je = 10, Ye = (e) => {
	let t = Number(e);
	return Number.isInteger(t) && t > 0 ? t : null;
}, Xe = 76561197960265728n, Ze = 76561202255233023n, Qe = (e) => {
	let t = String(e?.["*sid"] ?? "").trim();
	if (!/^\d+$/.test(t)) return null;
	let n = BigInt(t);
	return n >= Xe && n <= Ze ? t : null;
}, $e = (e, t) => {
	t !== "" && !e.includes(t) && e.push(t);
}, et = class {
	events = [];
	players = /* @__PURE__ */ new Map();
	slots = /* @__PURE__ */ new Map();
	fallbackPlayer = 0;
	slotTeams = /* @__PURE__ */ new Map();
	returned = /* @__PURE__ */ new Map();
	mapIndex = -1;
	round = 0;
	roundStarted = !1;
	pendingRound = !1;
	lastRoundTime = null;
	lastRoundStartTime = 0;
	deathMessageCount = 0;
	roundStartDeaths = 0;
	clock = [];
	scores = [];
	previousClock = null;
	observe(e, t, n, r) {
		if (n !== this.mapIndex && this.startMap(e, n, r), this.synchronizePlayers(e, t), !(e.type >= 2)) for (let n of e.data) {
			if (n.type === Le && typeof n.data?.time == "number") {
				this.noteClock(e.time, n.data.time);
				continue;
			}
			if (n.type < 64) continue;
			let r = n.data?.name, i = n.data?.payload;
			if (r === "RoundTime" && i && i.length >= 2) {
				let t = i[0] | i[1] << 8, n = this.lastRoundTime === t && e.time - this.lastRoundStartTime > 10;
				if (this.roundStarted && !this.pendingRound && this.lastRoundTime !== null && t > this.lastRoundTime + 2 && e.time - this.lastRoundStartTime <= Be && this.deathMessageCount === this.roundStartDeaths) {
					this.lastRoundTime = t;
					continue;
				}
				(!this.roundStarted || this.pendingRound || n || this.lastRoundTime !== null && t > this.lastRoundTime + 2) && this.startRound(e), this.lastRoundTime = t;
				continue;
			}
			if (r === "TeamInfo" && i && i.length >= 2) {
				this.slotTeams.set(i[0], We[He(i, 1)] ?? null), this.synchronizePlayers(e, t);
				continue;
			}
			if (r === "TeamScore" && i) {
				this.noteScore(e.time, i);
				continue;
			}
			if (r === "ResetHUD" && this.pendingRound) {
				this.startRound(e);
				continue;
			}
			if (r === "TextMsg" && i) {
				let t = He(i, 1), n = Re[t] ?? ze[t];
				n && !this.pendingRound && (this.ensureRound(e), this.events.push({
					type: "round-end",
					time: e.time,
					tick: e.tick,
					mapIndex: this.mapIndex,
					round: this.round,
					...n
				}), this.pendingRound = !0);
				let r = Ve[t];
				r && (this.roundStarted || this.startRound(e), this.events.push({
					type: "objective",
					time: e.time,
					tick: e.tick,
					mapIndex: this.mapIndex,
					round: this.round,
					objective: r
				}));
				continue;
			}
			r !== "DeathMsg" || !i || i.length < 4 || this.observeDeath(e, t, i);
		}
	}
	finish() {
		let e = [];
		this.deathMessageCount === 0 && e.push("No player death messages were found in the demo.");
		let t = this.samePlayers(), n = /* @__PURE__ */ new Map(), r = [...this.players.values()].sort((e, n) => Number(t.has(e.ref)) - Number(t.has(n.ref)));
		for (let e of r) {
			let r = t.get(e.ref) ?? e.ref, i = n.get(r);
			if (!i) {
				n.set(r, {
					...e,
					userIds: [...e.userIds],
					slots: [...e.slots],
					names: [...e.names],
					models: [...e.models],
					teams: [...e.teams],
					aliases: []
				});
				continue;
			}
			i.aliases.push(e.ref);
			for (let t of e.userIds) $e(i.userIds, t);
			for (let t of e.slots) $e(i.slots, t);
			for (let t of e.names) $e(i.names, t);
			for (let t of e.models) $e(i.models, t);
			for (let t of e.teams) $e(i.teams, t);
		}
		return {
			players: [...n.values()].sort((e, t) => e.ref.localeCompare(t.ref)),
			events: this.events.map((e) => e.type === "player-update" ? {
				...e,
				player: t.get(e.player) ?? e.player
			} : e.type === "kill" ? {
				...e,
				killer: e.killer === null ? null : t.get(e.killer) ?? e.killer,
				victim: t.get(e.victim) ?? e.victim
			} : { ...e }),
			warnings: e,
			clock: this.clock.map((e) => ({ ...e })),
			scores: this.scores.map((e) => ({ ...e }))
		};
	}
	samePlayers() {
		let e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = (e, t) => {
			let i = r.get(e);
			if (!i) return;
			r.delete(e);
			let a = n.get(i.ref) ?? [];
			a.push({
				from: i.from,
				to: t
			}), n.set(i.ref, a);
		};
		for (let n of this.events) {
			if (n.type === "map-start") for (let e of [...r.keys()]) i(e, n.time);
			n.type === "player-update" && ((r.get(n.slot)?.ref !== n.player || !n.name) && i(n.slot, n.time), n.name && (r.has(n.slot) || r.set(n.slot, {
				ref: n.player,
				from: n.time
			}), e.set(n.player, n.name), n.team && t.set(n.player, n.team)));
		}
		for (let e of [...r.keys()]) i(e, Infinity);
		let a = (e, t) => (n.get(e) ?? []).some((e) => (n.get(t) ?? []).some((t) => e.from < t.to && t.from < e.to)), o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Set(), l = (r) => {
			let i = n.get(r)?.[0]?.from;
			if (i === void 0) return "";
			let a = t.get(r), o = {
				ref: "",
				name: "",
				to: -Infinity
			};
			for (let [s, l] of n) {
				let n = e.get(s) ?? "";
				if (s === r || c.has(s) || qe.test(n)) continue;
				let u = Math.max(...l.map((e) => e.to)), d = t.get(s);
				u > i || i - u > Je || a && d && a !== d || u > o.to && (o = {
					ref: s,
					name: n,
					to: u
				});
			}
			return o.ref && c.add(o.ref), o.name;
		}, u = [...this.players.values()].map((t) => {
			let n = e.get(t.ref) ?? "", r = qe.test(n) && l(t.ref) || n;
			return {
				ref: t.ref,
				name: r.replace(/ \[sub\]$/, "").slice(0, Ke),
				steam: t.steamId64 !== null,
				standIn: t.names.some((e) => Ge.test(e))
			};
		}), d = (e) => e.steam ? 0 : e.standIn ? 2 : 1;
		u.sort((e, t) => d(e) - d(t));
		for (let e of u) {
			if (!e.name) continue;
			let t = o.get(e.name) ?? [], n = t.find((t) => e.standIn && !e.steam ? !0 : !e.steam && !t.steam && !t.members.some((t) => a(t, e.ref)));
			n ? (n.members.push(e.ref), s.set(e.ref, n.ref)) : (t.push({
				ref: e.ref,
				members: [e.ref],
				steam: e.steam
			}), o.set(e.name, t));
		}
		return s;
	}
	teamOf(e, t) {
		let n = this.slotTeams.get(e);
		return n === void 0 ? Ue(t) : n;
	}
	noteClock(e, t) {
		let n = this.clock[this.clock.length - 1], r = n ? n.serverTime + (e - n.demoTime) : t, i = Math.abs(t - r) > .25 || n?.mapIndex !== this.mapIndex;
		(!n || i || e - n.demoTime >= 1) && (i && n && this.previousClock && this.previousClock.demoTime > n.demoTime && this.clock.push(this.previousClock), this.clock.push({
			mapIndex: this.mapIndex,
			demoTime: e,
			serverTime: t
		})), this.previousClock = {
			mapIndex: this.mapIndex,
			demoTime: e,
			serverTime: t
		};
	}
	noteScore(e, t) {
		let n = He(t, 0), r = n.length + 1;
		if (r + 1 >= t.length) return;
		let i = /^ct$/i.test(n) ? "ct" : /^terrorist$/i.test(n) ? "terrorist" : null;
		if (!i) return;
		let a = t[r] | t[r + 1] << 8, o = this.scores[this.scores.length - 1], s = o?.mapIndex === this.mapIndex ? o : {
			ct: 0,
			terrorist: 0
		};
		o?.mapIndex === this.mapIndex && o[i] === a || this.scores.push({
			ct: s.ct,
			terrorist: s.terrorist,
			[i]: a,
			mapIndex: this.mapIndex,
			time: e
		});
	}
	startMap(e, t, n) {
		this.slots.clear(), this.slotTeams.clear(), this.mapIndex = t, this.round = 0, this.roundStarted = !1, this.pendingRound = !1, this.lastRoundTime = null, this.lastRoundStartTime = e.time, this.events.push({
			type: "map-start",
			time: e.time,
			tick: e.tick,
			mapIndex: t,
			mapName: n
		});
	}
	startRound(e) {
		this.round++, this.roundStarted = !0, this.pendingRound = !1, this.lastRoundStartTime = e.time, this.roundStartDeaths = this.deathMessageCount, this.events.push({
			type: "round-start",
			time: e.time,
			tick: e.tick,
			mapIndex: this.mapIndex,
			round: this.round
		});
	}
	ensureRound(e) {
		(!this.roundStarted || this.pendingRound) && this.startRound(e);
	}
	synchronizePlayers(e, t) {
		t.forEach((n, r) => {
			if (!n || r <= 0 || String(n["*hltv"] ?? "") === "1") return;
			let i = Ye(n.userId), a = Qe(n), o = String(n.name ?? "").trim(), s = String(n.model ?? "").trim().toLowerCase();
			if (!o && i === null) return;
			o || this.slotTeams.delete(r);
			let c = this.slots.get(r), l = c?.ref, u = a === null ? null : `steam:${a}`;
			(!l || u !== null || i !== null && l !== `demo-user:${i}`) && (l = u ?? (i === null ? `anonymous:${++this.fallbackPlayer}` : `demo-user:${i}`)), u === null && (l = this.returningPlayer(l, r, o, t));
			let d = o ? this.teamOf(r, s) : null, f = `${l}\u0000${i ?? ""}\u0000${o}\u0000${s}\u0000${d ?? ""}`;
			if (c?.signature === f) return;
			this.slots.set(r, {
				ref: l,
				signature: f
			});
			let p = this.players.get(l);
			p || (p = {
				ref: l,
				steamId64: a,
				userIds: [],
				slots: [],
				names: [],
				models: [],
				teams: []
			}, this.players.set(l, p)), i !== null && $e(p.userIds, i), $e(p.slots, r), $e(p.names, o), $e(p.models, s), d && $e(p.teams, d), this.events.push({
				type: "player-update",
				time: e.time,
				tick: e.tick,
				mapIndex: this.mapIndex,
				player: l,
				slot: r,
				steamId64: a,
				userId: i,
				name: o,
				model: s,
				team: d
			});
		});
	}
	returningPlayer(e, t, n, r) {
		let i = this.returned.get(e);
		if (i) return i;
		if (!n || this.players.has(e)) return e;
		let a = /* @__PURE__ */ new Set();
		this.slots.forEach((e, n) => {
			let i = r[n];
			n !== t && i && String(i.name ?? "").trim() && a.add(e.ref);
		});
		for (let t of this.players.values()) if (!(t.steamId64 !== null || a.has(t.ref)) && t.names[t.names.length - 1] === n) return this.returned.set(e, t.ref), t.ref;
		return e;
	}
	observeDeath(e, t, n) {
		let r = n[0], i = n[1], a = t[i];
		if (i <= 0 || !a) return;
		this.deathMessageCount++, this.roundStarted || this.startRound(e);
		let o = r > 0 ? t[r] : void 0, s = o ? this.slots.get(r)?.ref ?? null : null, c = this.slots.get(i)?.ref;
		if (!c) return;
		let l = o ? this.teamOf(r, o.model) : null, u = this.teamOf(i, a.model), d = He(n, 3).toLowerCase(), f = r === i, p = r === 0 || !o;
		this.events.push({
			type: "kill",
			time: e.time,
			tick: e.tick,
			mapIndex: this.mapIndex,
			round: this.round,
			killer: s,
			victim: c,
			killerSlot: r,
			victimSlot: i,
			killerName: String(o?.name ?? "").trim(),
			victimName: String(a.name ?? "").trim(),
			killerTeam: l,
			victimTeam: u,
			weapon: d,
			headshot: n[2] !== 0,
			teamKill: d === "teammate" || !f && l !== null && l === u,
			suicide: f,
			world: p
		});
	}
}, tt = 5, nt = (e) => e.killer !== null && !e.teamKill && !e.suicide && !e.world, rt = (e, t, n) => `${e}:${t}:${n}`, it = (e) => rt(e.mapIndex, e.round, e.killer), at = (e, t) => `${e}:${t}`, ot = (e) => `${e} ${e === 1 ? "kill" : "kills"}`, st = (e) => (e.headshot ? 100 : 0) + ({
	scout: 60,
	deagle: 50,
	awp: 40,
	grenade: 35,
	usp: 25,
	glock18: 25
}[e.weapon] ?? 0), ct = (e, t, n, r, i) => `${e}:${t}:${n}:${r}:${i}`, lt = (e, t, n, r, i, a, o, s, c) => {
	n.killer && e.push({
		id: ct(t, n.mapIndex, n.round, n.killer, n.time),
		type: t,
		playerId: n.killer,
		player: n.killerName,
		title: s,
		detail: c,
		time: n.time,
		seekTime: Math.max(r, n.time - 5),
		endTime: i,
		eventTimes: [...a],
		entityIndex: n.killerSlot,
		establishEntityIndex: o,
		mapIndex: n.mapIndex,
		round: n.round
	});
}, ut = (e) => {
	let t = [], n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
	for (let a of e.events) if (a.type === "round-start") n.set(at(a.mapIndex, a.round), a.time);
	else if (a.type === "kill" && nt(a)) {
		let e = r.get(it(a)) ?? [];
		e.push(a), r.set(it(a), e);
		let o = i.get(a.killer) ?? [];
		o.push(a), i.set(a.killer, o), a.weapon === "knife" && lt(t, "knife-kill", a, n.get(at(a.mapIndex, a.round)) ?? 0, a.time + 3, [a.time], a.victimSlot, `${a.killerName} got a knife kill`, `Knife kill on ${a.victimName}`);
	}
	for (let e of r.values()) {
		e.sort((e, t) => e.time - t.time);
		let r = e[0], i = n.get(at(r.mapIndex, r.round)) ?? 0;
		e.length >= 3 && lt(t, "round-multikill", r, i, e[e.length - 1].time + 3, e.map((e) => e.time), r.victimSlot, `${r.killerName} had a ${e.length}K round`, `${ot(e.length)} in round ${r.round}`);
		let a = [], o = () => {
			if (a.length < 2) {
				a = [];
				return;
			}
			let e = a[0], n = a[a.length - 1].time - e.time;
			lt(t, "quick-multikill", e, i, a[a.length - 1].time + 3, a.map((e) => e.time), null, `${e.killerName} got a quick ${a.length}K`, `${ot(a.length)} in ${n.toFixed(1)}s`), a = [];
		};
		for (let t of e) {
			let e = a[a.length - 1];
			e && t.time - e.time > tt && o(), a.push(t);
		}
		o();
	}
	let a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = null, l = (e, t) => {
		if (!c || s.has(e)) return;
		let n = [...o.values()].filter((t) => t.team === e), i = [...o.values()].filter((t) => t.team !== e);
		if (n.length !== 1 || i.length < 2) return;
		let a = n[0], l = Math.max(c.startTime, t - 5), u = (r.get(rt(c.mapIndex, c.round, a.ref)) ?? []).filter((e) => e.time >= l && e.time <= t).map((e) => e.time), d = u.length > 0 ? Math.max(c.startTime, u[0] - 5) : l;
		s.set(e, {
			...a,
			opponents: i.length,
			time: t,
			seekTime: d,
			eventTimes: [.../* @__PURE__ */ new Set([...u, t])],
			establishEntityIndex: i[0]?.slot ?? null,
			mapIndex: c.mapIndex,
			round: c.round
		});
	};
	for (let n of e.events) {
		if (n.type === "map-start") {
			a.clear(), o.clear(), s.clear(), c = null;
			continue;
		}
		if (n.type === "player-update") {
			let e = a.get(n.slot), t = e ? o.has(e.ref) : !0;
			if (e && c && o.delete(e.ref), n.team) {
				let e = {
					ref: n.player,
					name: n.name,
					slot: n.slot,
					team: n.team
				};
				a.set(n.slot, e), c && t && o.set(e.ref, e);
			} else a.delete(n.slot);
			c && (l("ct", n.time), l("terrorist", n.time));
			continue;
		}
		if (n.type === "round-start") {
			c = {
				mapIndex: n.mapIndex,
				round: n.round,
				startTime: n.time
			}, o = new Map([...a.values()].map((e) => [e.ref, e])), s = /* @__PURE__ */ new Map(), l("ct", n.time), l("terrorist", n.time);
			continue;
		}
		if (n.type === "kill" && c) {
			o.delete(n.victim), l("ct", n.time), l("terrorist", n.time);
			for (let e of s.values()) n.time !== e.time && (n.killer === e.ref || n.victim === e.ref) && e.eventTimes.push(n.time);
			continue;
		}
		if (n.type === "round-end" && c) {
			let e = n.winner, r = e ? s.get(e) : void 0;
			r && o.has(r.ref) && t.push({
				id: ct("clutch", r.mapIndex, r.round, r.ref, r.time),
				type: "clutch",
				playerId: r.ref,
				player: r.name,
				title: `${r.name} won a 1v${r.opponents} clutch`,
				detail: `Clutch in round ${r.round}`,
				time: r.time,
				seekTime: r.seekTime,
				endTime: n.time,
				eventTimes: [...r.eventTimes, n.time],
				entityIndex: r.slot,
				establishEntityIndex: r.establishEntityIndex,
				mapIndex: r.mapIndex,
				round: r.round
			}), c = null, o.clear(), s.clear();
		}
	}
	let u = new Set(t.map((e) => e.playerId));
	for (let [e, r] of i) {
		if (u.has(e)) continue;
		let i = [...r].sort((e, t) => st(t) - st(e) || e.time - t.time)[0], a = n.get(at(i.mapIndex, i.round)) ?? 0, o = i.weapon === "glock18" ? "Glock" : i.weapon.toLocaleUpperCase();
		lt(t, "single-kill", i, a, i.time + 2, [i.time], null, i.headshot ? `${i.killerName} hit a ${o} headshot` : `${i.killerName} got a ${o} pick`, `${i.headshot ? "Headshot" : "Kill"} on ${i.victimName} in round ${i.round}`);
	}
	return t.sort((e, t) => e.time - t.time || e.type.localeCompare(t.type));
}, dt = (e) => e.nstr(8) === "HLDEMO", ft = (e) => ({
	demoProtocol: e.ui(),
	netProtocol: e.ui(),
	mapName: e.nstr(260),
	modName: e.nstr(260),
	mapCrc: e.i(),
	dirOffset: e.ui()
}), pt = (e, t) => {
	e.seek(t);
	let n = e.ui(), r = [];
	for (let t = 0; t < n; ++t) r.push({
		id: e.ui(),
		name: e.nstr(64),
		flags: e.ui(),
		cdTrack: e.i(),
		time: e.f(),
		frames: e.ui(),
		offset: e.ui(),
		length: e.ui()
	});
	return r;
}, mt = (e, t, n) => {
	let r = [], i = new Uint8Array(e.data.buffer);
	for (let a = t; a + 22 < n; ++a) {
		if (i[a] !== R.UPDATEUSERINFO || i[a + 1] > 31 || i[a + 6] !== 92) continue;
		let t = a + 6, o = Math.min(n - 16, t + 1024);
		for (; t < o && i[t] !== 0;) {
			let e = i[t];
			if (e < 32 || e > 126) break;
			t++;
		}
		if (t >= o || i[t] !== 0) continue;
		let s = "";
		for (let e = a + 6; e < t; ++e) s += String.fromCharCode(i[e]);
		!s.includes("\\name\\") || !s.includes("\\model\\") || (r.push({
			type: R.UPDATEUSERINFO,
			data: {
				clientIndex: i[a + 1],
				clientUserId: e.data.getUint32(a + 2, !0),
				clientUserInfo: s,
				clientCdKeyHash: i.slice(t + 1, t + 17)
			}
		}), a = t + 16);
	}
	return r;
}, ht = (e, t, n) => {
	let r = e.ui(), i = e.tell(), a = i + r, o = [];
	for (; e.tell() < a;) {
		let r = e.ub();
		if (r === 1) continue;
		if (r >= 64) {
			let t = n[r], i = t && t.size > -1 ? t.size : e.ub();
			o.push({
				type: r,
				data: {
					name: t?.name ?? "",
					payload: e.arrx(i, w.UByte)
				}
			});
			continue;
		}
		let i;
		try {
			i = ce(e, r, t, n.isHltv === !0, n.maxPlayers ?? 32);
		} catch (t) {
			if (t instanceof Error && t.message === "Bad spawnbaseline") {
				console.warn("Skipping unsupported spawn baseline packet"), e.seek(a);
				break;
			}
			throw t;
		}
		i ? (r === 39 ? n[i.index] = i : r === R.SERVERINFO ? n.maxPlayers = i.maxPlayers : r === R.HLTV && (n.isHltv = !0), o.push({
			type: r,
			data: i
		})) : e.seek(a);
	}
	e.seek(a);
	let s = new Set(o.filter((e) => e.type === R.UPDATEUSERINFO).map((e) => `${e.data.clientIndex}\u0000${e.data.clientUserId}\u0000${e.data.clientUserInfo}`));
	for (let t of mt(e, i, a)) {
		let e = `${t.data.clientIndex}\u0000${t.data.clientUserId}\u0000${t.data.clientUserInfo}`;
		s.has(e) || o.push(t);
	}
	return o;
}, gt = (e, t, n) => {
	let r = {
		type: e.ub(),
		time: e.f(),
		tick: e.ui()
	};
	switch (r.type) {
		case 0:
		case 1:
			e.skip(4), r.camera = {
				position: [
					e.f(),
					e.f(),
					e.f()
				],
				orientation: [
					e.f(),
					e.f(),
					e.f()
				]
			}, e.skip(436), r.data = ht(e, t, n);
			break;
		case 2: break;
		case 3:
			r.command = e.nstr(64);
			break;
		case 4:
			r.clientData = {
				position: [
					e.f(),
					e.f(),
					e.f()
				],
				rotation: [
					e.f(),
					e.f(),
					e.f()
				],
				weaponFlags: e.ui(),
				fov: e.f()
			};
			break;
		case 5: break;
		case 6:
			e.skip(84);
			break;
		case 7:
			e.skip(8);
			break;
		case 8:
			r.sound = {
				channel: e.i(),
				sample: e.nstr(e.ui()),
				attenuation: e.f(),
				volume: e.f(),
				flags: e.ui(),
				pitch: e.i()
			};
			break;
		case 9:
			e.skip(e.ui());
			break;
		default:
			r.error = !0;
			break;
	}
	return r;
}, _t = class e {
	header;
	mapName;
	directories;
	constructor(e, t) {
		this.header = e, this.mapName = this.header.mapName, this.directories = t;
	}
	static parseFromArrayBuffer(t) {
		let n = new T(t);
		if (n.nstr(8) !== "HLDEMO") throw Error("Invalid replay format");
		let r = {};
		r.demoProtocol = n.ui(), r.netProtocol = n.ui(), r.mapName = n.nstr(260), r.modName = n.nstr(260), r.mapCrc = n.i(), r.dirOffset = n.ui(), n.seek(r.dirOffset);
		let i = n.ui(), a = [];
		for (let e = 0; e < i; ++e) a.push({
			id: n.ui(),
			name: n.nstr(64),
			flags: n.ui(),
			cdTrack: n.i(),
			time: n.f(),
			frames: n.ui(),
			offset: n.ui(),
			length: n.ui(),
			macros: []
		});
		for (let e = 0; e < a.length; ++e) {
			n.seek(a[e].offset);
			let t = !1;
			for (; !t;) {
				let r = {
					type: n.b(),
					time: n.f(),
					frame: n.ui()
				};
				switch (r.type) {
					case 0:
					case 1:
						n.skip(4), r.camera = {
							position: [
								n.f(),
								n.f(),
								n.f()
							],
							orientation: [
								n.f(),
								n.f(),
								n.f()
							]
						}, n.skip(436), n.skip(n.ui());
						break;
					case 2: break;
					case 3:
						r.command = n.nstr(64);
						break;
					case 4:
						n.skip(32);
						break;
					case 5:
						t = !0;
						break;
					case 6:
						n.skip(84);
						break;
					case 7:
						n.skip(8);
						break;
					case 8:
						n.skip(4), n.skip(n.ui() + 16);
						break;
					case 9:
						n.skip(n.ui());
						break;
					default: {
						let e = Number(n.tell() - 9).toString(16), t = [`Unexpected macro (${r.type})`, ` at offset = ${e}.`].join("");
						throw Error(t);
					}
				}
				a[e].macros.push(r);
			}
		}
		return new e(r, a);
	}
	static parseFullFromArrayBuffer(t) {
		let n = new T(t);
		if (n.nstr(8) !== "HLDEMO") throw Error("Invalid replay format");
		let r = {};
		r.demoProtocol = n.ui(), r.netProtocol = n.ui(), r.mapName = n.nstr(260), r.modName = n.nstr(260), r.mapCrc = n.i(), r.dirOffset = n.ui(), n.seek(r.dirOffset);
		let i = n.ui(), a = [];
		for (let e = 0; e < i; ++e) a.push({
			id: n.ui(),
			name: n.nstr(64),
			flags: n.ui(),
			cdTrack: n.i(),
			time: n.f(),
			frames: n.ui(),
			offset: n.ui(),
			length: n.ui(),
			macros: []
		});
		let o = N(), s = [];
		for (let e = 0; e < a.length; ++e) {
			n.seek(a[e].offset);
			let t = !1;
			for (; !t;) {
				let r = {
					type: n.b(),
					time: n.f(),
					frame: n.ui()
				};
				switch (r.type) {
					case 0:
					case 1: {
						n.skip(4), r.camera = {
							position: [
								n.f(),
								n.f(),
								n.f()
							],
							orientation: [
								n.f(),
								n.f(),
								n.f()
							],
							forward: [
								n.f(),
								n.f(),
								n.f()
							],
							right: [
								n.f(),
								n.f(),
								n.f()
							],
							up: [
								n.f(),
								n.f(),
								n.f()
							]
						}, r.RefParams = {
							frametime: n.f(),
							time: n.f(),
							intermission: n.i(),
							paused: n.i(),
							spectator: n.i(),
							onground: n.i(),
							waterlevel: n.i(),
							velocity: [
								n.f(),
								n.f(),
								n.f()
							],
							origin: [
								n.f(),
								n.f(),
								n.f()
							],
							viewHeight: [
								n.f(),
								n.f(),
								n.f()
							],
							idealPitch: n.f(),
							viewAngles: [
								n.f(),
								n.f(),
								n.f()
							],
							health: n.i(),
							crosshairAngle: [
								n.f(),
								n.f(),
								n.f()
							],
							viewSize: n.f(),
							punchAngle: [
								n.f(),
								n.f(),
								n.f()
							],
							maxClients: n.i(),
							viewEntity: n.i(),
							playerCount: n.i(),
							maxEntities: n.i(),
							demoPlayback: n.i(),
							hardware: n.i(),
							smoothing: n.i(),
							ptr_cmd: n.i(),
							ptr_movevars: n.i(),
							viewport: [
								n.i(),
								n.i(),
								n.i(),
								n.i()
							],
							nextView: n.i(),
							onlyClientDraw: n.i()
						}, r.UserCmd = {
							lerp_msec: n.s(),
							msec: n.ub(),
							UNUSED1: n.ub(),
							viewAngles: [
								n.f(),
								n.f(),
								n.f()
							],
							forwardMove: n.f(),
							sideMove: n.f(),
							upMove: n.f(),
							lightLevel: n.b(),
							UNUSED2: n.ub(),
							buttons: n.us(),
							impulse: n.b(),
							weaponSelect: n.b(),
							UNUSED: n.s(),
							impactIndex: n.i(),
							impactPosition: [
								n.f(),
								n.f(),
								n.f()
							]
						}, r.MoveVars = {
							gravity: n.f(),
							stopSpeed: n.f(),
							maxSpeed: n.f(),
							spectatorMaxSpeed: n.f(),
							acceleration: n.f(),
							airAcceleration: n.f(),
							waterAcceleration: n.f(),
							friction: n.f(),
							edgeFriction: n.f(),
							waterFriction: n.f(),
							entityGravity: n.f(),
							bounce: n.f(),
							stepSize: n.f(),
							maxVelocity: n.f(),
							zMax: n.f(),
							waveHeight: n.f(),
							footsteps: n.i(),
							skyName: n.nstr(32),
							rollAngle: n.f(),
							rollSpeed: n.f(),
							skyColor: [
								n.f(),
								n.f(),
								n.f()
							],
							skyVec: [
								n.f(),
								n.f(),
								n.f()
							]
						}, r.view = [
							n.f(),
							n.f(),
							n.f()
						], r.viewModel = n.i(), r.incoming_sequence = n.i(), r.incoming_acknowledged = n.i(), r.incoming_reliable_acknowledged = n.i(), r.incoming_reliable_sequence = n.i(), r.outgoing_sequence = n.i(), r.reliable_sequence = n.i(), r.last_reliable_sequence = n.i();
						let e = n.ui() + n.tell();
						for (r.frameData = []; n.tell() < e;) {
							let t = n.ub();
							if (t === 1) continue;
							if (t >= 64) {
								s[t] && s[t].size > -1 ? n.skip(s[t].size) : n.skip(n.ub());
								continue;
							}
							let i = ce(n, t, o, s.isHltv === !0, s.maxPlayers ?? 32);
							i ? (t === 39 ? s[i.index] = i : t === R.SERVERINFO ? s.maxPlayers = i.maxPlayers : t === R.HLTV && (s.isHltv = !0), r.frameData.push({
								type: t,
								frameData: i
							})) : n.seek(e);
						}
						n.seek(e);
						break;
					}
					case 2: break;
					case 3:
						r.command = n.nstr(64);
						break;
					case 4:
						r.clientData = {
							position: [
								n.f(),
								n.f(),
								n.f()
							],
							rotation: [
								n.f(),
								n.f(),
								n.f()
							],
							weaponFlags: n.ui(),
							fov: n.f()
						};
						break;
					case 5:
						t = !0;
						break;
					case 6:
						r.event = {
							flags: n.ui(),
							index: n.ui(),
							delay: n.f(),
							args: {
								flags: n.ui(),
								entityIndex: n.ui(),
								position: [
									n.f(),
									n.f(),
									n.f()
								],
								rotation: [
									n.f(),
									n.f(),
									n.f()
								],
								velocity: [
									n.f(),
									n.f(),
									n.f()
								],
								ducking: n.ui(),
								fparam1: n.f(),
								fparam2: n.f(),
								iparam1: n.i(),
								iparam2: n.i(),
								bparam1: n.i(),
								bparam2: n.i()
							}
						};
						break;
					case 7:
						r.weaponAnimation = {
							animation: n.i(),
							body: n.i()
						};
						break;
					case 8:
						r.sound = {
							channel: n.i(),
							sample: n.nstr(n.ui()),
							attenuation: n.f(),
							volume: n.f(),
							flags: n.ui(),
							pitch: n.i()
						};
						break;
					case 9:
						n.skip(n.ui());
						break;
					default: {
						let e = Number(n.tell() - 9).toString(16), t = `Unexpected macro (${r.type}) at offset = ${e}`;
						throw Error(t);
					}
				}
				a[e].macros.push(r);
			}
		}
		return new e(r, a);
	}
	static parseIntoChunks(e) {
		let t = new T(e);
		if (!dt(t)) throw Error("Invalid replay file format");
		let n = [], r = N(), i = [], a = new Ie(), o = new et(), s = ft(t), c = pt(t, s.dirOffset), l, u, d, f, p = new Oe(), m = c[0].offset + c[0].length;
		for (t.seek(c[0].offset); t.tell() < m;) {
			let e = gt(t, r, i);
			if (p.feedFrame(e, l?.resources.models, l?.resources.sounds, l?.resources.events), e.error) throw Error("Encountered error while reading replay");
			if (e.type < 2) {
				let t = e.data.find((e) => e.type === R.SERVERINFO);
				t && (l = new D(t.data.mapFileName), n.push(l));
				let r = e.data.find((e) => e.type === R.RESOURCELIST);
				r && l && l.setResources(r.data);
			}
		}
		if (!(l instanceof D)) throw Error("Error while parsing replay.");
		for (f = t.tell(), u = new O(p, 0), l.addChunk(u), m = c[1].offset + c[1].length, t.seek(c[1].offset);;) {
			let e = t.tell();
			if (e >= m) {
				let n = d.time - u.startTime;
				u.timeLength = n;
				let r = e - f;
				t.seek(f), u.setData(t.arrx(r, w.UByte)), t.seek(e);
				break;
			}
			let s = gt(t, r, i);
			if (p.feedFrame(s, l.resources.models, l.resources.sounds, l.resources.events), a.observe(s, p.players, Math.max(0, n.indexOf(l))), o.observe(s, p.players, Math.max(0, n.indexOf(l)), l.name), d = s, s.error) throw Error("Encountered error while reading replay");
			if (s.type < 2) {
				let r = s.data.find((e) => e.type === R.SERVERINFO);
				if (r) {
					l = new D(r.data.mapFileName), n.push(l);
					let i = d.time - u.startTime;
					u.timeLength = i;
					let a = e - f, o = t.tell();
					t.seek(f), u.setData(t.arrx(a, w.UByte)), t.seek(o), f = e, u = new O(p, s.time), l.addChunk(u);
				}
				let i = s.data.find((e) => e.type === R.RESOURCELIST);
				if (i && l.setResources(i.data), r) continue;
				for (let e = 0; e < s.data.length; ++e) {
					let t = s.data[e];
					if (t.type === R.SOUND || t.type === R.SPAWNSTATICSOUND) {
						let e = l.resources.sounds.find((e) => e.index === t.data.soundIndex);
						e && (e.used = !0);
					} else if (t.type === R.STUFFTEXT) {
						let e = l.resources.sounds, n = t.data.commands;
						for (let t = 0; t < n.length; ++t) {
							let r = n[t], i = r.func;
							if ((i === "speak" || i === "spk") && r.params.length === 1) {
								let t = `${r.params[0]}.wav`, n = e.find((e) => e.name === t);
								n && (n.used = !0);
							}
						}
					}
				}
			} else if (s.type === 8) {
				let e = l.resources.sounds.find((e) => e.name === s.sound.sample);
				e && (e.used = !0);
			}
			if (u.startTime + 10 < s.time) {
				u.timeLength = s.time - u.startTime;
				let n = e - f, r = t.tell();
				t.seek(f), u.setData(t.arrx(n, w.UByte)), t.seek(r), f = e, u = new O(p, s.time), l.addChunk(u);
			}
		}
		let h = o.finish();
		return {
			length: c[1].time,
			gameDir: s.modName,
			maps: n,
			deltaDecoders: r,
			customMessages: i,
			highlights: a.finish(c[1].time),
			matchEvents: h,
			weaponEvents: p.weaponEvents,
			moments: ut(h),
			header: s
		};
	}
	static readHeader(e) {
		return ft(e);
	}
	static readDirectories(e, t) {
		return pt(e, t);
	}
	static readFrame(e, t, n) {
		return gt(e, t, n);
	}
	static readFrameData(e, t, n) {
		return gt(e, t, n);
	}
}, vt = 544, yt = (e, t, n) => {
	if (t + 9 > n) return -1;
	let r = e.getUint8(t), i = t + 9;
	switch (r) {
		case 0:
		case 1: {
			if (i + 468 > n) return -1;
			let r = 477 + e.getUint32(i + 464, !0);
			return t + r <= n ? r : -1;
		}
		case 2:
		case 5: return 9;
		case 3: return t + 73 <= n ? 73 : -1;
		case 4: return t + 41 <= n ? 41 : -1;
		case 6: return t + 93 <= n ? 93 : -1;
		case 7: return t + 17 <= n ? 17 : -1;
		case 8: {
			if (i + 8 > n) return -1;
			let r = 17 + e.getUint32(i + 4, !0) + 16;
			return t + r <= n ? r : -1;
		}
		case 9: {
			if (i + 4 > n) return -1;
			let r = 13 + e.getUint32(i, !0);
			return t + r <= n ? r : -1;
		}
		default: throw Error("Encountered error while reading replay");
	}
}, bt = class {
	parsed;
	finished = !1;
	bytes = new Uint8Array(1 << 20);
	used = 0;
	reader = new T(this.bytes.buffer);
	offset = vt;
	phase = "header";
	state = new Oe();
	events = new et();
	currentMap;
	currentChunk;
	chunkOffset = 0;
	lastTime = 0;
	constructor() {
		this.parsed = {
			length: 0,
			gameDir: "",
			maps: [],
			deltaDecoders: N(),
			customMessages: [],
			highlights: new Ie().finish(0),
			matchEvents: this.events.finish(),
			weaponEvents: this.state.weaponEvents,
			moments: [],
			header: null
		}, this.parsed.moments = ut(this.parsed.matchEvents);
	}
	get byteLength() {
		return this.used;
	}
	append(e) {
		if (this.finished || e.length === 0) return !1;
		if (this.used + e.length > this.bytes.length) {
			let t = new Uint8Array(Math.max(this.bytes.length * 2, this.used + e.length));
			t.set(this.bytes.subarray(0, this.used)), this.bytes = t, this.reader = new T(t.buffer);
		}
		if (this.bytes.set(e, this.used), this.used += e.length, this.phase === "header") {
			if (this.used < vt) return !1;
			if (this.reader.seek(0), !dt(this.reader)) throw Error("Invalid replay file format");
			this.parsed.header = ft(this.reader), this.parsed.gameDir = this.parsed.header.modName, this.phase = "loading";
		}
		let t = this.parsed.length, n = this.reader.data;
		for (; !this.finished;) {
			let e = yt(n, this.offset, this.used);
			if (e < 0) break;
			let t = this.offset;
			this.reader.seek(t);
			let r = gt(this.reader, this.parsed.deltaDecoders, this.parsed.customMessages);
			this.offset = t + e, this.phase === "loading" ? this.loadingFrame(r) : this.playbackFrame(r, t);
		}
		return this.parsed.length === t && !this.finished ? !1 : (this.parsed.matchEvents = this.events.finish(), this.parsed.moments = ut(this.parsed.matchEvents), !0);
	}
	noteMap(e) {
		if (e.type >= 2) return !1;
		let t = e.data.find((e) => e.type === R.SERVERINFO);
		t && (this.currentMap = new D(t.data.mapFileName), this.parsed.maps.push(this.currentMap));
		let n = e.data.find((e) => e.type === R.RESOURCELIST);
		return n && this.currentMap && this.currentMap.setResources(n.data), !!t;
	}
	feed(e) {
		this.state.feedFrame(e, this.currentMap?.resources.models, this.currentMap?.resources.sounds, this.currentMap?.resources.events);
	}
	loadingFrame(e) {
		if (this.feed(e), this.noteMap(e), e.type === 5) {
			if (!this.currentMap) throw Error("Error while parsing replay.");
			this.phase = "playback", this.chunkOffset = this.offset, this.currentChunk = new O(this.state, 0), this.currentMap.addChunk(this.currentChunk);
		}
	}
	closeChunk(e, t) {
		let n = this.currentChunk;
		n.timeLength = t - n.startTime, n.setData(this.bytes.subarray(this.chunkOffset, e)), this.parsed.length = Math.max(this.parsed.length, t);
	}
	openChunk(e, t) {
		this.chunkOffset = e, this.currentChunk = new O(this.state, t), this.currentMap.addChunk(this.currentChunk);
	}
	playbackFrame(e, t) {
		let n = this.currentMap;
		if (e.type === 5) {
			this.closeChunk(this.offset, this.lastTime), this.finished = !0;
			return;
		}
		this.feed(e);
		let r = Math.max(0, this.parsed.maps.indexOf(n));
		if (this.events.observe(e, this.state.players, r, n.name), this.lastTime = e.time, e.type < 2) {
			if (this.noteMap(e)) {
				let n = this.currentChunk;
				n.timeLength = e.time - n.startTime, n.setData(this.bytes.subarray(this.chunkOffset, t)), this.openChunk(t, e.time);
				return;
			}
			let n = this.currentMap.resources.sounds;
			for (let t of e.data) if (t.type === R.SOUND || t.type === R.SPAWNSTATICSOUND) {
				let e = n.find((e) => e.index === t.data.soundIndex);
				e && (e.used = !0);
			} else if (t.type === R.STUFFTEXT) {
				for (let e of t.data.commands) if ((e.func === "speak" || e.func === "spk") && e.params.length === 1) {
					let t = n.find((t) => t.name === `${e.params[0]}.wav`);
					t && (t.used = !0);
				}
			}
		} else if (e.type === 8) {
			let t = n.resources.sounds.find((t) => t.name === e.sound.sample);
			t && (t.used = !0);
		}
		this.currentChunk.startTime + 10 < e.time && (this.closeChunk(t, e.time), this.openChunk(t, e.time));
	}
}, xt = (e, t) => {
	let n = e[t.mapIndex];
	return t.chunkIndex + 1 < n.chunks.length ? {
		mapIndex: t.mapIndex,
		chunkIndex: t.chunkIndex + 1
	} : t.mapIndex + 1 < e.length ? {
		mapIndex: t.mapIndex + 1,
		chunkIndex: 0
	} : null;
}, St = class {
	maps;
	createReader;
	decodeFrame;
	mapIndex = 0;
	chunkIndex = 0;
	reader = null;
	constructor(e, t, n) {
		this.maps = e, this.createReader = t, this.decodeFrame = n, this.reset();
	}
	getPosition() {
		return {
			mapIndex: this.mapIndex,
			chunkIndex: this.chunkIndex,
			offset: this.reader?.tell() ?? 0
		};
	}
	reset() {
		this.setPosition({
			mapIndex: 0,
			chunkIndex: 0,
			offset: 0
		});
	}
	seek(e) {
		let t = this.maps[e.mapIndex], n = t?.chunks[e.chunkIndex];
		if (!t || !n) throw RangeError("Replay frame cursor position is outside the replay");
		let r = n.data?.byteLength ?? 0;
		if (!Number.isInteger(e.offset) || e.offset < 0 || e.offset > r) throw RangeError("Replay frame cursor offset is outside the chunk");
		this.setPosition(e);
	}
	read() {
		if (!this.maps.length) return null;
		for (; !this.reader || this.reader.tell() >= this.reader.length();) {
			let e = xt(this.maps, {
				mapIndex: this.mapIndex,
				chunkIndex: this.chunkIndex
			});
			if (!e) return null;
			this.setPosition({
				...e,
				offset: 0
			});
		}
		return {
			...this.getPosition(),
			frame: this.decodeFrame(this.reader)
		};
	}
	peek() {
		let e = this.getPosition();
		try {
			return this.read();
		} finally {
			this.setPosition(e);
		}
	}
	setPosition(e) {
		this.mapIndex = e.mapIndex, this.chunkIndex = e.chunkIndex;
		let t = this.maps[this.mapIndex]?.chunks[this.chunkIndex]?.data;
		if (!t?.byteLength) {
			this.reader = null;
			return;
		}
		let n = t.byteOffset === 0 && t.byteLength === t.buffer.byteLength ? t.buffer : t.slice().buffer;
		this.reader = this.createReader(n), this.reader.seek(e.offset);
	}
}, Ct = (e, t, n, r) => {
	let i = e?.[`${t}[${n}]`];
	return Number.isFinite(i) ? Number(i) : r;
}, wt = (e) => {
	let t = Ct(e, "origin", 0), n = Ct(e, "origin", 1), r = Ct(e, "origin", 2);
	return t === void 0 || n === void 0 || r === void 0 ? null : {
		origin: [
			t,
			n,
			r
		],
		angles: [
			Ct(e, "angles", 0, 0),
			Ct(e, "angles", 1, 0),
			Ct(e, "angles", 2, 0)
		]
	};
}, Tt = (e) => Math.min(1, Math.max(0, e)), Et = (e, t, n) => {
	let r = Tt(n);
	if (r === 0) return e;
	if (r === 1) return t;
	let i = (t - e) % 360;
	return i > 180 && (i -= 360), i < -180 && (i += 360), e + i * r;
}, Dt = (e, t, n) => {
	let r = Tt(n);
	return {
		origin: e.origin.map((e, n) => e + (t.origin[n] - e) * r),
		angles: e.angles.map((e, n) => Et(e, t.angles[n], r))
	};
}, Ot = 64, kt = 32, At = 128, jt = 256, Mt = (e, t, n) => {
	let r = [];
	for (let n = 1; n <= Math.min(kt, t); n++) r[n] = wt(e[n]) ?? void 0;
	if (n?.size) {
		let i = 0;
		for (let a = t + 1; a < e.length && i < jt; a++) {
			let t = e[a];
			if (!t || !n.has(t.modelindex) || (Number(t.effects) & At) !== 0) continue;
			let o = wt(t);
			o && (r[a] = o, i++);
		}
	}
	return r;
}, Nt = (e) => e.type < 2 && e.data.some((e) => e.type === R.PACKETENTITIES || e.type === R.DELTAPACKETENTITIES), Pt = (e, t) => Math.hypot(t.origin[0] - e.origin[0], t.origin[1] - e.origin[1], t.origin[2] - e.origin[2]) <= Ot, Ft = (e, t, n) => {
	let r = t.time - e.time, i = r > 0 ? Math.min(1, Math.max(0, (n - e.time) / r)) : 1, a = [], o = Math.max(kt, e.transforms.length - 1, t.transforms.length - 1);
	for (let n = 1; n <= o; n++) {
		let r = e.transforms[n], o = t.transforms[n];
		if (n > kt && (!r || !o)) {
			a[n] = i < 1 ? r : o;
			continue;
		}
		r && o && e.mapIndex === t.mapIndex && Pt(r, o) ? a[n] = Dt(r, o, i) : a[n] = i < 1 ? r : o;
	}
	return a;
}, It = class {
	objectModels;
	maps;
	frames;
	state;
	previous;
	next = null;
	constructor(e, t, n, r, i, a = []) {
		this.objectModels = a, this.maps = e, this.frames = t, this.state = n, this.previous = {
			time: r,
			mapIndex: i,
			transforms: Mt(n.entities, n.maxPlayers, a[i])
		};
	}
	sample(e) {
		for (; !this.next || this.next.time <= e;) if (this.next &&= (this.previous = this.next, null), !this.readNextSnapshot()) return this.previous.transforms;
		return Ft(this.previous, this.next, e);
	}
	readNextSnapshot() {
		for (;;) {
			let e = this.frames.read();
			if (!e) return !1;
			let t = this.maps[e.mapIndex]?.resources;
			if (!t) return !1;
			if (this.state.feedFrame(e.frame, t.models, t.sounds, t.events), Nt(e.frame)) return this.next = {
				time: e.frame.time,
				mapIndex: e.mapIndex,
				transforms: Mt(this.state.entities, this.state.maxPlayers, this.objectModels[e.mapIndex])
			}, !0;
		}
	}
}, Lt = typeof Float32Array < "u" ? Float32Array : Array;
Math.PI / 180, 180 / Math.PI;
//#endregion
//#region node_modules/gl-matrix/esm/mat4.js
function Rt() {
	var e = new Lt(16);
	return Lt != Float32Array && (e[1] = 0, e[2] = 0, e[3] = 0, e[4] = 0, e[6] = 0, e[7] = 0, e[8] = 0, e[9] = 0, e[11] = 0, e[12] = 0, e[13] = 0, e[14] = 0), e[0] = 1, e[5] = 1, e[10] = 1, e[15] = 1, e;
}
function zt(e) {
	var t = new Lt(16);
	return t[0] = e[0], t[1] = e[1], t[2] = e[2], t[3] = e[3], t[4] = e[4], t[5] = e[5], t[6] = e[6], t[7] = e[7], t[8] = e[8], t[9] = e[9], t[10] = e[10], t[11] = e[11], t[12] = e[12], t[13] = e[13], t[14] = e[14], t[15] = e[15], t;
}
function Bt(e, t, n) {
	var r = t[0], i = t[1], a = t[2], o = t[3], s = t[4], c = t[5], l = t[6], u = t[7], d = t[8], f = t[9], p = t[10], m = t[11], h = t[12], g = t[13], _ = t[14], v = t[15], y = n[0], b = n[1], x = n[2], S = n[3];
	return e[0] = y * r + b * s + x * d + S * h, e[1] = y * i + b * c + x * f + S * g, e[2] = y * a + b * l + x * p + S * _, e[3] = y * o + b * u + x * m + S * v, y = n[4], b = n[5], x = n[6], S = n[7], e[4] = y * r + b * s + x * d + S * h, e[5] = y * i + b * c + x * f + S * g, e[6] = y * a + b * l + x * p + S * _, e[7] = y * o + b * u + x * m + S * v, y = n[8], b = n[9], x = n[10], S = n[11], e[8] = y * r + b * s + x * d + S * h, e[9] = y * i + b * c + x * f + S * g, e[10] = y * a + b * l + x * p + S * _, e[11] = y * o + b * u + x * m + S * v, y = n[12], b = n[13], x = n[14], S = n[15], e[12] = y * r + b * s + x * d + S * h, e[13] = y * i + b * c + x * f + S * g, e[14] = y * a + b * l + x * p + S * _, e[15] = y * o + b * u + x * m + S * v, e;
}
function Vt(e, t, n) {
	var r = t[0], i = t[1], a = t[2], o = t[3], s = r + r, c = i + i, l = a + a, u = r * s, d = r * c, f = r * l, p = i * c, m = i * l, h = a * l, g = o * s, _ = o * c, v = o * l;
	return e[0] = 1 - (p + h), e[1] = d + v, e[2] = f - _, e[3] = 0, e[4] = d - v, e[5] = 1 - (u + h), e[6] = m + g, e[7] = 0, e[8] = f + _, e[9] = m - g, e[10] = 1 - (u + p), e[11] = 0, e[12] = n[0], e[13] = n[1], e[14] = n[2], e[15] = 1, e;
}
//#endregion
//#region node_modules/gl-matrix/esm/mat3.js
function Ht() {
	var e = new Lt(9);
	return Lt != Float32Array && (e[1] = 0, e[2] = 0, e[3] = 0, e[5] = 0, e[6] = 0, e[7] = 0), e[0] = 1, e[4] = 1, e[8] = 1, e;
}
//#endregion
//#region node_modules/gl-matrix/esm/vec3.js
function Ut() {
	var e = new Lt(3);
	return Lt != Float32Array && (e[0] = 0, e[1] = 0, e[2] = 0), e;
}
function Wt(e) {
	var t = e[0], n = e[1], r = e[2];
	return Math.sqrt(t * t + n * n + r * r);
}
function Gt(e, t, n) {
	var r = new Lt(3);
	return r[0] = e, r[1] = t, r[2] = n, r;
}
function Kt(e, t) {
	return e[0] = t[0], e[1] = t[1], e[2] = t[2], e;
}
function qt(e, t) {
	var n = t[0], r = t[1], i = t[2], a = n * n + r * r + i * i;
	return a > 0 && (a = 1 / Math.sqrt(a)), e[0] = t[0] * a, e[1] = t[1] * a, e[2] = t[2] * a, e;
}
function Jt(e, t) {
	return e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
}
function Yt(e, t, n) {
	var r = t[0], i = t[1], a = t[2], o = n[0], s = n[1], c = n[2];
	return e[0] = i * c - a * s, e[1] = a * o - r * c, e[2] = r * s - i * o, e;
}
function Xt(e, t, n, r) {
	var i = t[0], a = t[1], o = t[2];
	return e[0] = i + r * (n[0] - i), e[1] = a + r * (n[1] - a), e[2] = o + r * (n[2] - o), e;
}
function Zt(e, t, n) {
	var r = t[0], i = t[1], a = t[2], o = n[3] * r + n[7] * i + n[11] * a + n[15];
	return o ||= 1, e[0] = (n[0] * r + n[4] * i + n[8] * a + n[12]) / o, e[1] = (n[1] * r + n[5] * i + n[9] * a + n[13]) / o, e[2] = (n[2] * r + n[6] * i + n[10] * a + n[14]) / o, e;
}
var Qt = Wt;
(function() {
	var e = Ut();
	return function(t, n, r, i, a, o) {
		var s, c;
		for (n ||= 3, r ||= 0, c = i ? Math.min(i * n + r, t.length) : t.length, s = r; s < c; s += n) e[0] = t[s], e[1] = t[s + 1], e[2] = t[s + 2], a(e, e, o), t[s] = e[0], t[s + 1] = e[1], t[s + 2] = e[2];
		return t;
	};
})();
//#endregion
//#region node_modules/gl-matrix/esm/vec4.js
function $t() {
	var e = new Lt(4);
	return Lt != Float32Array && (e[0] = 0, e[1] = 0, e[2] = 0, e[3] = 0), e;
}
function en(e, t, n, r, i) {
	return e[0] = t, e[1] = n, e[2] = r, e[3] = i, e;
}
function tn(e, t) {
	var n = t[0], r = t[1], i = t[2], a = t[3], o = n * n + r * r + i * i + a * a;
	return o > 0 && (o = 1 / Math.sqrt(o)), e[0] = n * o, e[1] = r * o, e[2] = i * o, e[3] = a * o, e;
}
(function() {
	var e = $t();
	return function(t, n, r, i, a, o) {
		var s, c;
		for (n ||= 4, r ||= 0, c = i ? Math.min(i * n + r, t.length) : t.length, s = r; s < c; s += n) e[0] = t[s], e[1] = t[s + 1], e[2] = t[s + 2], e[3] = t[s + 3], a(e, e, o), t[s] = e[0], t[s + 1] = e[1], t[s + 2] = e[2], t[s + 3] = e[3];
		return t;
	};
})();
//#endregion
//#region node_modules/gl-matrix/esm/quat.js
function nn() {
	var e = new Lt(4);
	return Lt != Float32Array && (e[0] = 0, e[1] = 0, e[2] = 0), e[3] = 1, e;
}
function rn(e, t, n) {
	n *= .5;
	var r = Math.sin(n);
	return e[0] = r * t[0], e[1] = r * t[1], e[2] = r * t[2], e[3] = Math.cos(n), e;
}
function an(e, t, n, r) {
	var i = t[0], a = t[1], o = t[2], s = t[3], c = n[0], l = n[1], u = n[2], d = n[3], f, p = i * c + a * l + o * u + s * d, m, h, g;
	return p < 0 && (p = -p, c = -c, l = -l, u = -u, d = -d), 1 - p > 1e-6 ? (f = Math.acos(p), m = Math.sin(f), h = Math.sin((1 - r) * f) / m, g = Math.sin(r * f) / m) : (h = 1 - r, g = r), e[0] = h * i + g * c, e[1] = h * a + g * l, e[2] = h * o + g * u, e[3] = h * s + g * d, e;
}
function on(e, t) {
	var n = t[0] + t[4] + t[8], r;
	if (n > 0) r = Math.sqrt(n + 1), e[3] = .5 * r, r = .5 / r, e[0] = (t[5] - t[7]) * r, e[1] = (t[6] - t[2]) * r, e[2] = (t[1] - t[3]) * r;
	else {
		var i = 0;
		t[4] > t[0] && (i = 1), t[8] > t[i * 3 + i] && (i = 2);
		var a = (i + 1) % 3, o = (i + 2) % 3;
		r = Math.sqrt(t[i * 3 + i] - t[a * 3 + a] - t[o * 3 + o] + 1), e[i] = .5 * r, r = .5 / r, e[3] = (t[a * 3 + o] - t[o * 3 + a]) * r, e[a] = (t[a * 3 + i] + t[i * 3 + a]) * r, e[o] = (t[o * 3 + i] + t[i * 3 + o]) * r;
	}
	return e;
}
var sn = en, cn = tn;
(function() {
	var e = Ut(), t = Gt(1, 0, 0), n = Gt(0, 1, 0);
	return function(r, i, a) {
		var o = Jt(i, a);
		return o < -.999999 ? (Yt(e, t, i), Qt(e) < 1e-6 && Yt(e, n, i), qt(e, e), rn(r, e, Math.PI), r) : o > .999999 ? (r[0] = 0, r[1] = 0, r[2] = 0, r[3] = 1, r) : (Yt(e, i, a), r[0] = e[0], r[1] = e[1], r[2] = e[2], r[3] = 1 + o, cn(r, r));
	};
})(), function() {
	var e = nn(), t = nn();
	return function(n, r, i, a, o, s) {
		return an(e, r, o, s), an(t, i, a, s), an(n, e, t, 2 * s * (1 - s)), n;
	};
}(), function() {
	var e = Ht();
	return function(t, n, r, i) {
		return e[0] = r[0], e[3] = r[1], e[6] = r[2], e[1] = i[0], e[4] = i[1], e[7] = i[2], e[2] = -n[0], e[5] = -n[1], e[8] = -n[2], cn(t, on(t, e));
	};
}();
//#endregion
//#region src/Parsers/StudioModel.ts
var ln = 1, un = (e) => {
	let t = new DataView(e), n = new Uint8Array(e), r = (e) => t.getInt32(e, !0), i = (e) => t.getUint16(e, !0), a = (e, t) => {
		let r = e;
		for (; r < e + t && n[r] !== 0;) r++;
		return new TextDecoder().decode(n.subarray(e, r));
	}, o = [], s = r(180), c = r(184);
	for (let e = 0; e < s; e++) {
		let t = c + e * 80, i = r(t + 64), s = r(t + 68), l = r(t + 72), u = r(t + 76), d = u + s * l, f = new Uint8Array(s * l * 4);
		for (let e = 0; e < s * l; e++) {
			let t = n[u + e];
			f[e * 4] = n[d + t * 3], f[e * 4 + 1] = n[d + t * 3 + 1], f[e * 4 + 2] = n[d + t * 3 + 2], f[e * 4 + 3] = i & 64 && t === 255 ? 0 : 255;
		}
		o.push({
			name: a(t, 64),
			flags: i,
			width: s,
			height: l,
			data: f
		});
	}
	let l = [], u = r(192), d = r(200);
	for (let e = 0; e < u; e++) l.push(i(d + e * 2));
	return {
		textures: o,
		skinReferences: l
	};
}, dn = class e {
	name;
	textures;
	meshes;
	sequences;
	view;
	bytes;
	bones;
	attachments;
	lastBoneTransforms = [];
	constructor(e, t, n, r, i, a, o) {
		this.name = e, this.textures = t, this.meshes = n, this.sequences = r, this.bones = i, this.attachments = a, this.view = new DataView(o), this.bytes = new Uint8Array(o), this.updateVertices(0, 0);
	}
	animationValue(e, t, n, r, i) {
		let a = this.bones[n], o = a.values[r];
		if (!e.animationIndex) return o;
		let s = e.animationIndex + (t * this.bones.length + n) * 12, c = this.view.getUint16(s + r * 2, !0);
		if (!c) return o;
		let l = s + c, u = i;
		for (; u >= this.bytes[l + 1] && this.bytes[l + 1] > 0;) u -= this.bytes[l + 1], l += (this.bytes[l] + 1) * 2;
		let d = this.bytes[l], f = d > u ? u + 1 : d;
		return o + (f > 0 ? this.view.getInt16(l + f * 2, !0) : 0) * a.scales[r];
	}
	animationPoses(e, t, n) {
		let r = this.sequences[e] ?? this.sequences[0];
		if (!r) return {
			positions: this.bones.map(() => Ut()),
			rotations: this.bones.map(() => nn())
		};
		let i = Math.max(r.frameCount - 1, 0), a = t;
		(r.flags & ln) !== 0 && i > 0 ? a %= i : a = Math.min(a, i);
		let o = Math.floor(a), s = (r.flags & ln) !== 0 && i > 0 ? (o + 1) % i : Math.min(o + 1, i), c = a - o, l = [], u = [];
		for (let e = 0; e < this.bones.length; e++) {
			let t = Ut(), i = Ut();
			for (let a = 0; a < 3; a++) t[a] = this.animationValue(r, n, e, a, o), i[a] = this.animationValue(r, n, e, a, s);
			Xt(t, t, i, c);
			let a = nn(), d = nn(), f = (t, i) => {
				let a = this.animationValue(r, n, e, 3, t) * .5, o = this.animationValue(r, n, e, 4, t) * .5, s = this.animationValue(r, n, e, 5, t) * .5, c = Math.sin(a), l = Math.cos(a), u = Math.sin(o), d = Math.cos(o), f = Math.sin(s), p = Math.cos(s);
				sn(i, c * d * p - l * u * f, l * u * p + c * d * f, l * d * f - c * u * p, l * d * p + c * u * f);
			};
			f(o, a), f(s, d);
			let p = nn();
			an(p, a, d, c), l.push(t), u.push(p);
		}
		return {
			positions: l,
			rotations: u
		};
	}
	blendPoses(e, t, n) {
		if (n <= 0) return e;
		if (n >= 1) return t;
		for (let r = 0; r < this.bones.length; r++) Xt(e.positions[r], e.positions[r], t.positions[r], n), an(e.rotations[r], e.rotations[r], t.rotations[r], n);
		return e;
	}
	bonePoses(e, t, n = [0, 0]) {
		let r = this.sequences[e] ?? this.sequences[0], i = Math.max(r?.blendCount ?? 1, 1);
		if (i === 1) return this.animationPoses(e, t, 0);
		let a = Math.round(Math.sqrt(i));
		if (a * a === i) {
			let r = Math.min(Math.max(n[0], 0), 255) / 255 * (a - 1), i = Math.min(Math.max(n[1], 0), 255) / 255 * (a - 1), o = Math.floor(r), s = Math.floor(i), c = Math.min(o + 1, a - 1), l = Math.min(s + 1, a - 1), u = this.blendPoses(this.animationPoses(e, t, s * a + o), this.animationPoses(e, t, s * a + c), r - o);
			if (s === l) return u;
			let d = this.blendPoses(this.animationPoses(e, t, l * a + o), this.animationPoses(e, t, l * a + c), r - o);
			return this.blendPoses(u, d, i - s);
		}
		let o = Math.min(Math.max(n[0], 0), 255) / 255 * (i - 1), s = Math.floor(o), c = Math.min(s + 1, i - 1);
		return this.blendPoses(this.animationPoses(e, t, s), this.animationPoses(e, t, c), o - s);
	}
	boneTransforms(e, t, n, r = 0, i = [0, 0]) {
		let a = this.bonePoses(e, t, i);
		if (n !== void 0 && n > 0 && this.sequences[n]) {
			let e = this.bonePoses(n, r), t = !0;
			for (let n = 0; n < this.bones.length; n++) {
				let r = this.bones[n];
				r.name === "Bip01 Spine" ? t = !1 : r.parent >= 0 && this.bones[r.parent].name === "Bip01 Pelvis" && (t = !0), t && (a.positions[n] = e.positions[n], a.rotations[n] = e.rotations[n]);
			}
		}
		let o = [];
		for (let e = 0; e < this.bones.length; e++) {
			let t = Vt(Rt(), a.rotations[e], a.positions[e]), n = this.bones[e].parent;
			n >= 0 && Bt(t, o[n], t), o.push(t);
		}
		return o;
	}
	updateVertices(e, t) {
		let n = this.sequences[e] ?? this.sequences[0];
		this.updateVerticesAtFrame(e, t * (n?.fps ?? 0));
	}
	updateVerticesAtFrame(e, t, n, r = 0, i = [0, 0]) {
		let a = this.boneTransforms(e, t, n, r, i);
		this.lastBoneTransforms = a, this.skinVertices(a);
	}
	updateVerticesMerged(e, t = 0, n = 0) {
		let r = this.bonePoses(t, n), i = [];
		for (let t = 0; t < this.bones.length; t++) {
			let n = e.bones.findIndex((e) => e.name === this.bones[t].name);
			if (n >= 0 && e.lastBoneTransforms[n]) {
				i.push(zt(e.lastBoneTransforms[n]));
				continue;
			}
			let a = Vt(Rt(), r.rotations[t], r.positions[t]), o = this.bones[t].parent;
			o >= 0 && Bt(a, i[o], a), i.push(a);
		}
		this.lastBoneTransforms = i, this.skinVertices(i);
	}
	getAttachmentPosition(e, t = Ut()) {
		let n = this.attachments[e];
		if (!n) return null;
		let r = this.lastBoneTransforms[n.bone];
		return r ? Zt(t, n.origin, r) : Kt(t, n.origin);
	}
	skinVertices(e) {
		let t = Ut();
		for (let n of this.meshes) for (let r = 0; r < n.boneIndices.length; r++) t[0] = n.positions[r * 3], t[1] = n.positions[r * 3 + 1], t[2] = n.positions[r * 3 + 2], Zt(t, t, e[n.boneIndices[r]]), n.vertices[r * 5] = t[0], n.vertices[r * 5 + 1] = t[1], n.vertices[r * 5 + 2] = t[2];
	}
	static parse(t, n, r) {
		let i = new DataView(n), a = new Uint8Array(n), o = (e) => i.getInt32(e, !0), s = (e) => i.getInt16(e, !0), c = (e) => i.getFloat32(e, !0), l = (e, t) => {
			let n = "";
			for (let r = 0; r < t && a[e + r] !== 0; r++) n += String.fromCharCode(a[e + r]);
			return n;
		};
		if (l(0, 4) !== "IDST" || o(4) !== 10) throw Error(`Unsupported studio model: ${t}`);
		let u = [], d = o(140), f = o(144);
		for (let e = 0; e < d; e++) {
			let t = f + e * 112, n = /* @__PURE__ */ new Float32Array(6), r = /* @__PURE__ */ new Float32Array(6);
			for (let e = 0; e < 6; e++) n[e] = c(t + 64 + e * 4), r[e] = c(t + 88 + e * 4);
			u.push({
				name: l(t, 32),
				parent: o(t + 32),
				values: n,
				scales: r
			});
		}
		let p = [], m = o(164), h = o(168);
		for (let e = 0; e < m; e++) {
			let t = h + e * 176, n = [], r = o(t + 48), i = o(t + 52);
			for (let e = 0; e < r; e++) {
				let t = i + e * 76;
				n.push({
					frame: o(t),
					event: o(t + 4),
					options: l(t + 12, 64)
				});
			}
			p.push({
				label: l(t, 32).toLowerCase(),
				fps: c(t + 32),
				flags: o(t + 36),
				frameCount: o(t + 56),
				blendCount: o(t + 120),
				animationIndex: o(t + 124),
				linearMovement: Gt(c(t + 76), c(t + 80), c(t + 84)),
				events: n
			});
		}
		let g = [], _ = o(212), v = o(216);
		for (let e = 0; e < _; e++) {
			let t = v + e * 88;
			g.push({
				bone: o(t + 36),
				origin: Gt(c(t + 40), c(t + 44), c(t + 48))
			});
		}
		let y = un(n), { textures: b, skinReferences: x } = y.textures.length || !r ? y : un(r), S = /* @__PURE__ */ new Map(), C = o(204), w = o(208);
		for (let e = 0; e < C; e++) {
			let t = w + e * 76;
			if (o(t + 64) < 1) continue;
			let n = o(t + 72), r = o(n + 72), i = o(n + 76), l = o(n + 84), u = o(n + 88);
			for (let e = 0; e < r; e++) {
				let t = i + e * 20, n = o(t + 4), r = x[o(t + 8)] ?? o(t + 8), d = S.get(r) ?? {
					positions: [],
					boneIndices: [],
					vertices: []
				}, f = n;
				for (;;) {
					let e = s(f);
					if (f += 2, e === 0) break;
					let t = Math.abs(e), n = [];
					for (let e = 0; e < t; e++) n.push({
						vertex: s(f),
						s: s(f + 4),
						t: s(f + 6)
					}), f += 8;
					let i = (e) => {
						d.positions.push(c(u + e.vertex * 12), c(u + e.vertex * 12 + 4), c(u + e.vertex * 12 + 8)), d.boneIndices.push(a[l + e.vertex]), d.vertices.push(0, 0, 0, e.s / (b[r]?.width ?? 1), e.t / (b[r]?.height ?? 1));
					};
					for (let r = 2; r < t; r++) e > 0 ? r & 1 ? (i(n[r - 1]), i(n[r - 2]), i(n[r])) : (i(n[r - 2]), i(n[r - 1]), i(n[r])) : (i(n[0]), i(n[r - 1]), i(n[r]));
				}
				S.set(r, d);
			}
		}
		let T = Array.from(S, ([e, t]) => ({
			textureIndex: e,
			vertices: new Float32Array(t.vertices),
			positions: new Float32Array(t.positions),
			boneIndices: new Uint8Array(t.boneIndices)
		}));
		return new e(t.replace(/\\/g, "/").toLowerCase(), b, T, p, u, g, n);
	}
}, fn = (e) => async (t) => {
	for (let n of e) {
		let e = await fetch(`${n}/${t}`).catch(() => null);
		if (e?.ok && !e.headers.get("content-type")?.includes("text/html")) return e.arrayBuffer();
	}
	return null;
}, pn = class {
	source;
	files = /* @__PURE__ */ new Map();
	models = /* @__PURE__ */ new Map();
	constructor(e) {
		this.source = e;
	}
	async retryMissing(e) {
		for (let [t, n] of [...this.files]) t.startsWith(e) && !await n.catch(() => null) && this.files.delete(t);
	}
	file(e) {
		let t = e.replace(/\\/g, "/").toLowerCase(), n = this.files.get(t);
		return n || (n = this.source(t), this.files.set(t, n)), n;
	}
	model(e) {
		let t = e.replace(/\\/g, "/").toLowerCase(), n = this.models.get(t);
		return n || (n = (async () => {
			let e = await this.file(t);
			if (!e) return null;
			try {
				let n = dn.parse(t, e);
				if (n.textures.length) return {
					buffer: e,
					textures: n.textures
				};
				let r = await this.file(t.replace(/\.mdl$/, "t.mdl")) ?? void 0;
				return {
					buffer: e,
					textures: r ? dn.parse(t, e, r).textures : [],
					textureFile: r
				};
			} catch (e) {
				return console.warn("[reel] unreadable model", t, e), null;
			}
		})(), this.models.set(t, n)), n;
	}
	async instance(e) {
		let t = await this.model(e);
		return t ? {
			model: dn.parse(e, t.buffer, t.textureFile),
			textures: t.textures
		} : null;
	}
}, mn = (e) => `models/player/${e}/${e}.mdl`, hn = (e) => e.match(/^models\/player\/([^/]+)\//)?.[1] ?? e.match(/\/(player_(?:ct|t))\//)?.[1] ?? "", gn = /^(models\/.+)\/([a-z0-9]+)\/[a-f0-9]{8,}\/p\.mdl$/, _n = (e, t = /* @__PURE__ */ new Map(), n = []) => {
	let r = e.replace(/\\/g, "/").toLowerCase(), i = [], a = t.get(r);
	a && i.push(a.toLowerCase());
	let o = r.replace(/\/p(_[^/]*)?\.mdl$/, "/v$1.mdl");
	o !== r && i.push(o);
	let s = r.match(gn);
	if (s) {
		let e = `${s[1]}/${s[2]}/`, t = n.map((e) => e.replace(/\\/g, "/").toLowerCase()).filter((t) => t.startsWith(e) && /^[a-f0-9]{8,}\/v\.mdl$/.test(t.slice(e.length)));
		new Set(t).size === 1 && i.push(t[0]), i.push(`models/v_${s[2]}.mdl`);
	}
	return [...new Set(i)];
}, vn = (e = {}) => new Map(Object.entries(e).map(([e, t]) => [e.replace(/\\/g, "/").toLowerCase(), t.replace(/\\/g, "/").toLowerCase()])), yn = (...e) => async (t) => {
	for (let n of e) {
		let e = await n(t).catch(() => null);
		if (e) return e;
	}
	return null;
}, bn = 1e3, xn = .8, Sn = {
	ak47: { sounds: ["weapons/ak47-1.wav", "weapons/ak47-2.wav"] },
	aug: { sounds: ["weapons/aug-1.wav"] },
	awp: { sounds: ["weapons/awp1.wav"] },
	deagle: { sounds: ["weapons/deagle-1.wav", "weapons/deagle-2.wav"] },
	elite_left: { sounds: ["weapons/elite_fire.wav"] },
	elite_right: { sounds: ["weapons/elite_fire.wav"] },
	famas: { sounds: ["weapons/famas-1.wav", "weapons/famas-2.wav"] },
	fiveseven: { sounds: ["weapons/fiveseven-1.wav"] },
	g3sg1: { sounds: ["weapons/g3sg1-1.wav"] },
	galil: { sounds: ["weapons/galil-1.wav", "weapons/galil-2.wav"] },
	glock18: { sounds: ["weapons/glock18-1.wav", "weapons/glock18-2.wav"] },
	knife: { sounds: ["weapons/knife_slash1.wav", "weapons/knife_slash2.wav"] },
	m249: { sounds: ["weapons/m249-1.wav", "weapons/m249-2.wav"] },
	m3: { sounds: ["weapons/m3-1.wav"] },
	m4a1: {
		sounds: ["weapons/m4a1_unsil-1.wav", "weapons/m4a1_unsil-2.wav"],
		silenced: {
			param: "bparam1",
			sounds: ["weapons/m4a1-1.wav"]
		}
	},
	mac10: { sounds: ["weapons/mac10-1.wav"] },
	mp5n: { sounds: ["weapons/mp5-1.wav", "weapons/mp5-2.wav"] },
	p228: { sounds: ["weapons/p228-1.wav"] },
	p90: { sounds: ["weapons/p90-1.wav"] },
	scout: { sounds: ["weapons/scout_fire-1.wav"] },
	sg550: { sounds: ["weapons/sg550-1.wav"] },
	sg552: { sounds: ["weapons/sg552-1.wav", "weapons/sg552-2.wav"] },
	tmp: { sounds: ["weapons/tmp-1.wav", "weapons/tmp-2.wav"] },
	ump45: { sounds: ["weapons/ump45-1.wav"] },
	usp: {
		sounds: ["weapons/usp_unsil-1.wav"],
		silenced: {
			param: "bparam2",
			sounds: ["weapons/usp1.wav", "weapons/usp2.wav"]
		}
	},
	xm1014: { sounds: ["weapons/xm1014-1.wav"] }
}, Cn = (e) => {
	let t = Math.sin(e * 12.9898) * 43758.5453;
	return t - Math.floor(t);
}, wn = (e, t) => {
	let n = Sn[e.weapon];
	if (!n) return null;
	let r = n.silenced && e.args?.[n.silenced.param] ? n.silenced.sounds : n.sounds;
	return r[Math.floor(Cn(t) * r.length) % r.length];
}, Tn = (e, t, n, r) => {
	let i = t[0] - e.origin[0], a = t[1] - e.origin[1], o = t[2] - e.origin[2], s = Math.hypot(i, a, o), c = Math.max(0, 1 - s * r / bn);
	if (c === 0) return [0, 0];
	let l = e.yaw * Math.PI / 180, u = (s > 1 ? (i * Math.sin(l) - a * Math.cos(l)) / s : 0) * .7;
	return [n * c * (1 - u), n * c * (1 + u)];
}, En = (e) => /^(?:urban|gsg9|gign|sas|vip|spetsnaz|player_ct)$/i.test(e) ? "ct" : /^(?:terror|leet|arctic|guerilla|militia|player_t)$/i.test(e) ? "terrorist" : null, Dn = [
	"terwin",
	"ctwin",
	"rounddraw",
	"bombpl",
	"bombdef"
], On = (e) => {
	let t = new Map(Dn.map((e) => [`MRAD_${e.toUpperCase()}`, `radio/${e}.wav`]));
	for (let n of e.split(/\r?\n/)) {
		let e = n.trim().split(/\s+/);
		if (e.length < 2 || e[0].startsWith("//")) continue;
		let r = e.slice(1).find((e) => e.includes("/"));
		r && t.set(e[0].toUpperCase(), `${r.replace(/[(].*$/, "")}.wav`);
	}
	return t;
}, kn = (e) => e >= 5001 && e <= 5031 && (e - 5001) % 10 == 0 ? (e - 5001) / 10 : null, An = (e) => {
	let t = Number.parseInt(e, 10);
	if (!Number.isFinite(t) || t < 0) return {
		sprite: 0,
		scale: .5
	};
	let n = Math.floor(t / 10) * .1;
	return {
		sprite: t % 10 % 3,
		scale: n || .5
	};
}, jn = (e) => {
	for (let t of e?.events ?? []) {
		let e = kn(t.event);
		if (e !== null) return {
			attachment: e,
			options: t.options
		};
	}
	return null;
}, Mn = .5, Nn = (e) => e + 1 / Mn, Pn = (e, t) => e <= t ? 1 : Math.max(0, 1 - (e - t) * Mn), Fn = (e) => {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.split(/\r?\n/)) {
		let e = n.trim().split(/\s+/);
		if (e.length < 7 || e[1] !== "640") continue;
		let [r, , i, a, o, s, c] = e, l = [
			a,
			o,
			s,
			c
		].map(Number);
		l.some((e) => !Number.isFinite(e)) || t.set(r.toLowerCase(), {
			name: r.toLowerCase(),
			sheet: i,
			x: l[0],
			y: l[1],
			width: l[2],
			height: l[3]
		});
	}
	return [...t.values()];
}, In = (e) => {
	let t = e.toLowerCase();
	return !t || t === "world" || t === "worldspawn" ? "d_skull" : `d_${t}`;
}, Ln = (e) => {
	let t = ((e + 180) % 360 + 360) % 360 - 180;
	return Math.max(-89, Math.min(89, t * -3));
}, Rn = (e) => fe(e?.solid, e?.usehull), zn = [
	[
		10,
		15,
		"carbine"
	],
	[
		16,
		21,
		"onehanded"
	],
	[
		22,
		29,
		"dualpistols"
	],
	[
		30,
		35,
		"rifle"
	],
	[
		36,
		41,
		"mp5"
	],
	[
		42,
		47,
		"shotgun"
	],
	[
		48,
		53,
		"m249"
	],
	[
		56,
		59,
		"grenade"
	],
	[
		60,
		64,
		"c4"
	],
	[
		65,
		72,
		"dualpistols"
	],
	[
		73,
		76,
		"knife"
	],
	[
		77,
		82,
		"ak47"
	]
], Bn = {
	carbine: [
		"famas",
		"aug",
		"p90",
		"ump45"
	],
	onehanded: [
		"usp",
		"glock18",
		"deagle",
		"p228",
		"fiveseven",
		"mac10",
		"tmp"
	],
	dualpistols: ["elite"],
	rifle: [
		"m4a1",
		"awp",
		"scout",
		"sg550"
	],
	mp5: [
		"mp5navy",
		"sg552",
		"g3sg1"
	],
	shotgun: ["m3"],
	m249: ["m249", "xm1014"],
	grenade: [
		"hegrenade",
		"flashbang",
		"smokegrenade"
	],
	c4: ["c4"],
	knife: ["knife"],
	ak47: ["ak47", "galil"]
}, Vn = (e) => {
	let t = zn.find(([t, n]) => e >= t && e <= n);
	return t ? Bn[t[2]] : [];
}, Hn = (e) => e === "mp5n" || e === "mp5" ? "mp5navy" : e.startsWith("elite") ? "elite" : e.startsWith("knife") ? "knife" : e, Un = (e) => {
	let t = Vn(e.sequence);
	if (t.length === 0) return null;
	let n = t.filter((t) => e.skinned.has(t)), r = n.length > 0 ? n : t;
	if (r.length === 1) return r[0];
	let i = -Infinity, a = Infinity;
	for (let t of e.deaths) if (t <= e.time) i = t;
	else {
		a = t;
		break;
	}
	let o = null, s = null;
	for (let t of e.shots) {
		let n = Hn(t.weapon);
		if (!r.includes(n)) continue;
		let c = Math.abs(t.time - e.time);
		(!s || c < s.away) && (s = {
			weapon: n,
			away: c
		}), t.time > i && t.time <= a && (!o || c < o.away) && (o = {
			weapon: n,
			away: c
		});
	}
	return o ? o.weapon : s ? s.weapon : e.team === "terrorist" && r.includes("glock18") ? "glock18" : r[0];
}, Wn = (e, t, n) => e !== null && e > t - n && e < t ? e : t, Gn = /^models\/.+\/([a-z0-9]+)\/[a-f0-9]{8,}\/p\.mdl$/, Kn = (e) => {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = n.replace(/\\/g, "/").toLowerCase(), r = e.match(Gn)?.[1];
		if (!r || r.startsWith("player_")) continue;
		let i = Hn(r), a = t.get(i) ?? [];
		a.includes(e) || t.set(i, [...a, e]);
	}
	return t;
}, qn = (e, t) => {
	let n = t.get(e) ?? [];
	return n.length === 1 ? n[0] : `models/p_${e === "mp5navy" ? "mp5" : e}.mdl`;
}, Jn = (e) => {
	if (e.stop || e.entityIndex < 1 || e.entityIndex > 32) return null;
	let t = e.name.replace(/\\/g, "/").toLowerCase(), n;
	if (t === "weapons/knife_stab.wav") n = "stab-hit";
	else if (/^weapons\/knife_slash[12]\.wav$/.test(t)) n = e.pitch === 94 ? "stab-miss" : "slash";
	else if (/^weapons\/knife_hit(?:[1-4]|wall1)\.wav$/.test(t)) n = "slash";
	else return null;
	return {
		time: e.time,
		entityIndex: e.entityIndex,
		action: n
	};
}, Yn = class {
	pending = [];
	add(e) {
		let t = Jn(e);
		t && this.pending.push(t);
	}
	take(e) {
		let t = this.pending.filter((t) => t.time <= e);
		return this.pending = this.pending.filter((t) => t.time > e), t;
	}
	reset() {
		this.pending = [];
	}
}, Xn = (e, t, n) => {
	let r = t === "slash" ? [
		RegExp(`^midslash${n}$`, "i"),
		/^midslash/i,
		/^slash/i,
		/^attack/i
	] : [
		t === "stab-hit" ? /^stab_hit$/i : /^stab_miss$/i,
		/^stab/i,
		/^attack/i
	];
	for (let t of r) {
		let n = e.findIndex((e) => t.test(e));
		if (n >= 0) return n;
	}
	return null;
}, Zn = class {
	state;
	maps;
	read;
	sequences = [];
	coming = [];
	held = null;
	ended = !1;
	constructor(e, t, n) {
		this.state = e, this.maps = t, this.read = n, this.note(-Infinity), this.coming = [];
	}
	note(e) {
		for (let t = 1; t <= this.state.maxPlayers; t++) {
			let n = Number(this.state.entities[t]?.sequence);
			!Number.isFinite(n) || n === this.sequences[t] || (this.sequences[t] = n, this.coming.push({
				time: e,
				entityIndex: t,
				sequence: n
			}));
		}
	}
	ahead(e) {
		for (; !this.ended;) {
			let t;
			try {
				t = this.held ?? this.read();
			} catch {
				this.ended = !0;
				break;
			}
			if (!t) break;
			if (t.frame.time > e + 1.5) {
				this.held = t;
				break;
			}
			this.held = null;
			let n = this.maps[t.mapIndex]?.resources;
			if (n) {
				try {
					this.state.feedFrame(t.frame, n.models, n.sounds, n.events);
				} catch {
					this.ended = !0;
					break;
				}
				this.note(t.frame.time);
			}
		}
		return this.coming = this.coming.filter((t) => t.time > e), this.coming;
	}
}, Qn = /^models\/w_[a-z0-9_.-]+\.mdl$/, $n = /\/p_null\.mdl$/i, er = 128, tr = (e, t) => {
	for (let { text: n, expiresAt: r, channel: i } of Object.values(e)) {
		let e = r > t ? S(n) : null;
		if (e) return {
			...e,
			expiresAt: r,
			channel: i
		};
	}
	return null;
}, nr = /* @__PURE__ */ new Set(["#Terrorists_Win", "#CTs_Win"]), rr = 3, ir = .3, ar = (e, t) => {
	let n = e.hudMessages.find((e) => e.expiresAt > t) ?? null;
	return !n || !nr.has(n.token) ? n : t < n.expiresAt - rr + ir || Object.values(e.hudTexts).some(({ text: e }) => S(e)) ? null : n;
}, or = class e {
	get mapName() {
		return this.parsed.maps[0]?.name ?? "";
	}
	netProtocol = 0;
	get length() {
		return this.parsed.length;
	}
	get matchEvents() {
		return this.parsed.matchEvents;
	}
	stream = null;
	parsed;
	state = null;
	sampler = null;
	mapIndex = 0;
	seenWeaponEvents = 0;
	seenEffects = 0;
	customMessages;
	soundRecorder = null;
	knifeAttacks = new Yn();
	scout = null;
	constructor(e) {
		this.parsed = e, this.customMessages = Object.assign([], e.customMessages);
	}
	static fromBuffer(t) {
		let n = new e(_t.parseIntoChunks(t));
		return t.byteLength >= 16 && (n.netProtocol = new DataView(t).getUint32(12, !0)), n;
	}
	static live() {
		let t = new bt(), n = new e(t.parsed);
		return n.stream = t, n;
	}
	append(e) {
		let t = this.stream;
		if (!t) throw Error("This replay is not live");
		let n = t.append(e);
		return this.netProtocol === 0 && t.parsed.header && (this.netProtocol = t.parsed.header.netProtocol ?? 0), Object.assign(this.customMessages, t.parsed.customMessages), n;
	}
	get byteLength() {
		return this.stream?.byteLength ?? 0;
	}
	get complete() {
		return this.stream ? this.stream.finished : !0;
	}
	get modelNames() {
		return (this.resources.models ?? []).map((e) => String(e.name ?? ""));
	}
	carriedModel(e, t) {
		for (let n = e.maxPlayers + 1; n < e.entities.length; n++) {
			let r = e.entities[n];
			if (!r || r.aiment !== t) continue;
			let i = this.resources.models.find((e) => e.index === r.modelindex)?.name;
			if (typeof i == "string" && /\/p(_[^/]*)?\.mdl$/i.test(i.replace(/\\/g, "/"))) return i;
		}
		return null;
	}
	shotsBySlot = /* @__PURE__ */ new Map();
	shotsRead = 0;
	skins = null;
	missingModel(e, t, n, r) {
		let i = this.parsed.weaponEvents;
		for (; this.shotsRead < i.length; this.shotsRead++) {
			let { time: e, weapon: t, shooter: n } = i[this.shotsRead];
			if (n === null || !t) continue;
			let r = this.shotsBySlot.get(n) ?? [];
			r.push({
				time: e,
				weapon: t
			}), this.shotsBySlot.set(n, r);
		}
		this.skins?.resources !== this.resources && (this.skins = {
			resources: this.resources,
			models: Kn(this.modelNames)
		});
		let a = this.skins.models, o = Un({
			sequence: Number(t.sequence),
			time: n,
			shots: this.shotsBySlot.get(e) ?? [],
			deaths: this.deathsOf(e),
			skinned: new Set(a.keys()),
			team: En(r)
		});
		if (o === null) return this.lastMissing.get(e) ?? null;
		let s = qn(o, a);
		return this.lastMissing.set(e, s), s;
	}
	lastMissing = /* @__PURE__ */ new Map();
	deaths = null;
	deathsOf(e) {
		if (this.deaths?.of !== this.matchEvents) {
			let e = /* @__PURE__ */ new Map();
			for (let t of this.matchEvents.events) t.type === "kill" && e.set(t.victimSlot, [...e.get(t.victimSlot) ?? [], t.time]);
			this.deaths = {
				of: this.matchEvents,
				bySlot: e
			};
		}
		return this.deaths.bySlot.get(e) ?? [];
	}
	get resources() {
		return this.parsed.maps[this.mapIndex].resources;
	}
	decode(e) {
		let t = _t.readFrame(e, this.parsed.deltaDecoders, this.customMessages);
		return this.collectSounds(t, this.soundRecorder), t;
	}
	recordSounds() {
		let e = [];
		return this.soundRecorder = e, {
			messages: e,
			stop: () => {
				this.soundRecorder === e && (this.soundRecorder = null);
			}
		};
	}
	collectSounds(e, t) {
		if (!(e.type >= 2 || !Array.isArray(e.data))) {
			for (let n of e.data) if (n.type === 6) {
				let r = n.data;
				if (r.flags & 16) continue;
				let i = this.resources.sounds?.find((e) => e.index === r.soundIndex)?.name;
				if (!i || /common[\\/]null\.wav$/i.test(i)) continue;
				let a = {
					kind: "sound",
					time: e.time,
					name: String(i).replace(/^[*!#]/, "").replace(/\\/g, "/"),
					volume: r.volume,
					attenuation: r.attenuation,
					channel: r.channel,
					entityIndex: r.entityIndex,
					origin: [
						r.xPosition,
						r.yPosition,
						r.zPosition
					],
					pitch: r.pitch || 100,
					stop: (r.flags & 32) != 0
				};
				this.knifeAttacks.add(a), t?.push(a);
			} else if (t && n.type === 9) for (let r of n.data?.commands ?? []) {
				let n = String(r.func ?? "").toLowerCase();
				if ((n === "play" || n === "spk" || n === "speak" || n === "playvol") && r.params[0]) {
					let i = n === "playvol" ? Number.parseFloat(r.params[1]) : 1, a = String(r.params[0]).replace(/\\/g, "/");
					t.push({
						kind: "local",
						time: e.time,
						name: /\.wav$/i.test(a) ? a : `${a}.wav`,
						volume: Number.isFinite(i) ? i : 1
					});
				}
			}
			else if (t && n.type >= 64 && n.data?.name === "SendAudio") {
				let r = n.data.payload;
				if (!r || r.length < 3) continue;
				let i = 1;
				for (; i < r.length && r[i] !== 0;) i++;
				let a = String.fromCharCode(...r.subarray(1, i)), o = i + 2 < r.length ? r[i + 1] | r[i + 2] << 8 : 100;
				t.push({
					kind: "sentence",
					time: e.time,
					sentence: a,
					entityIndex: r[0],
					pitch: o || 100
				});
			}
		}
	}
	seek(e) {
		let t = this.parsed.maps, n = 0, r = 0;
		for (let i = 0; i < t.length; i++) t[i].chunks.forEach((t, a) => {
			t.startTime <= e && (n = i, r = a);
		});
		this.mapIndex = n, this.lastMissing.clear();
		let i = t[n].chunks[r], a = i.state.clone(), o = i.reader;
		for (o.seek(0); o.tell() < o.length();) {
			let t = o.tell(), n = this.decode(o);
			if (n.time > e) {
				o.seek(t);
				break;
			}
			a.feedFrame(n, this.resources.models, this.resources.sounds, this.resources.events);
		}
		let s = new St(t, (e) => new T(e), (e) => this.decode(e));
		s.seek({
			mapIndex: n,
			chunkIndex: r,
			offset: o.tell()
		});
		let c = new St(t, (e) => new T(e), (e) => _t.readFrame(e, this.parsed.deltaDecoders, this.customMessages));
		c.seek({
			mapIndex: n,
			chunkIndex: r,
			offset: o.tell()
		}), this.scout = new Zn(a.clone(), t, () => c.read()), this.state = a;
		let l = t.map((e) => new Set((e.resources?.models ?? []).filter((e) => Qn.test(String(e.name ?? "").replace(/\\/g, "/").toLowerCase())).map((e) => e.index)));
		this.sampler = new It(t, s, a, e, n, l), this.knifeAttacks.reset(), this.seenWeaponEvents = a.weaponEvents.length;
		let u = a.effects.findIndex((t) => t.time >= e - 20);
		this.seenEffects = u < 0 ? a.effects.length : u;
	}
	sample(e) {
		(!this.sampler || !this.state) && this.seek(e);
		let t = this.sampler.sample(e), n = this.state, r = /* @__PURE__ */ new Set(), i = [];
		for (let e of n.weaponEvents.slice(this.seenWeaponEvents)) {
			let t = he(e, n.entities);
			if (t === null) continue;
			r.add(t);
			let a = this.resources.events?.find((t) => t.index === e.index)?.name, o = String(a ?? "").replace(/\\/g, "/").match(/events\/([^/]+)\.sc$/i)?.[1]?.toLowerCase();
			o && i.push({
				entityIndex: t,
				weapon: o,
				args: e.delta ?? {}
			});
		}
		this.seenWeaponEvents = n.weaponEvents.length;
		let a = [];
		for (let r = 1; r <= n.maxPlayers; r++) {
			let i = t[r], o = n.entities[r], s = n.players[r], c = n.corpses[r];
			if (c && (!i || !o || o.solid === 0 && (Number(o.effects) & er) !== 0) && (i = wt(c) ?? void 0, o = {
				...c,
				frame: 255
			}), !i || !o || !s) continue;
			let l = this.resources.models.find((e) => e.index === o.weaponmodel)?.name ?? null, u = String(this.resources.models.find((e) => e.index === o.modelindex)?.name ?? "").replace(/\\/g, "/").toLowerCase(), d = /^models\/.+\.mdl$/.test(u) ? u : null, f = String(s.model ?? "").toLowerCase(), p = f || (d ? hn(d) : "");
			l && $n.test(l) && (l = this.carriedModel(n, r) ?? (o.solid === 0 ? null : this.missingModel(r, o, e, p))), a.push({
				entityIndex: r,
				name: String(s.name ?? ""),
				model: p,
				modelPath: d ?? (f ? mn(f) : null),
				transform: i,
				entity: o,
				weaponModel: l,
				weaponSince: n.weaponSince[r] ?? null,
				alive: o.solid !== 0,
				fov: o.solid !== 0 && n.playerFovs[r] > 0 ? n.playerFovs[r] : 90
			});
		}
		let o = n.effects.slice(this.seenEffects).filter((t) => t.time <= e);
		this.seenEffects += o.length;
		let s = [];
		for (let e = n.maxPlayers + 1; e < t.length; e++) {
			let r = t[e], i = n.entities[e];
			if (!r || !i) continue;
			let a = String(this.resources.models.find((e) => e.index === i.modelindex)?.name ?? "").replace(/\\/g, "/").toLowerCase();
			Qn.test(a) && s.push({
				entityIndex: e,
				model: a,
				transform: r,
				entity: i
			});
		}
		return {
			time: e,
			players: a,
			objects: s,
			effects: o,
			shooters: [...r],
			shots: i,
			knifeAttacks: this.knifeAttacks.take(e),
			comingBodies: this.scout?.ahead(e) ?? [],
			deathNotices: n.deathNotices.filter((t) => t.expiresAt >= e),
			chatMessages: n.chatMessages.filter((t) => t.expiresAt >= e),
			hudTexts: Object.values(n.hudTexts).filter((t) => t.startedAt <= e && t.expiresAt >= e),
			roundMvp: tr(n.hudTexts, e),
			announcement: ar(n, e),
			hud: {
				health: { ...n.hud.health },
				scores: { ...n.hud.scores },
				roundTimeLeft: n.lastRoundTime === null ? null : Math.max(0, n.lastRoundTime - (e - n.lastRoundTimeAt)),
				bombPlanted: n.hud.bombPlantedAt !== null && n.hud.bombPlantedAt <= e
			}
		};
	}
}, sr = (e, t) => {
	let n = [], r = [], i = (e) => {
		let t = n[n.length - 1] ?? null;
		t !== (r[r.length - 1]?.slot ?? null) && r.push({
			time: e,
			slot: t
		});
	};
	for (let r of e.events) {
		if (r.type === "map-start") {
			n.length = 0, i(r.time);
			continue;
		}
		if (r.type !== "player-update") continue;
		let e = n.indexOf(r.slot), a = r.player === t && r.name !== "";
		if (a && e < 0) n.push(r.slot);
		else if (!a && e >= 0) n.splice(e, 1);
		else continue;
		i(r.time);
	}
	return r;
}, cr = (e, t) => {
	let n = null;
	for (let r of e) if (r.slot !== null && (r.time > t && n !== null || (n = r.slot, r.time > t))) break;
	return n;
}, lr = (e) => e ?? null, ur = .5, dr = (e, t, n) => {
	let r = Math.max(t, n - ur), i = 0;
	for (let t of e) {
		if (t.time > r) break;
		i = t.ct + t.terrorist;
	}
	return i;
}, fr = (e, t) => {
	let n = [...e.events].sort((e, t) => e.time - t.time), r = /* @__PURE__ */ new Map(), i = [], a = null, o = () => {
		let e = {
			ct: 0,
			terrorist: 0
		};
		for (let t of r.values()) t && (e[t] += 1);
		return e;
	};
	for (let e of n) e.type === "player-update" ? r.set(e.slot, lr(e.team)) : e.type === "round-start" ? (a && i.push({
		...a,
		endTime: e.time
	}), a = {
		round: e.round,
		startTime: e.time,
		endTime: t,
		winner: null,
		sizes: o()
	}) : e.type === "round-end" && a && a.round === e.round ? (i.push({
		...a,
		endTime: e.time,
		winner: lr(e.winner)
	}), a = null) : e.type === "kill" && e.victim && (e.victimTeam && r.set(e.victimSlot, e.victimTeam), e.killer && e.killerTeam && r.set(e.killerSlot, e.killerTeam));
	a && i.push(a);
	let s = e.scores ?? [];
	if (s.some((e) => e.ct + e.terrorist > 0)) for (let e of i) e.played = dr(s, e.startTime, e.endTime);
	return {
		kills: n.flatMap((e) => e.type === "kill" ? [{
			time: e.time,
			round: e.round,
			killer: e.killer,
			victim: e.victim,
			killerTeam: lr(e.killerTeam),
			victimTeam: lr(e.victimTeam),
			weapon: e.weapon,
			headshot: e.headshot,
			teamKill: e.teamKill,
			suicide: e.suicide,
			world: e.world
		}] : []),
		rounds: i
	};
}, pr = (e) => {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.events) {
		if (n.type !== "player-update" || !n.name) continue;
		let e = t.get(n.player);
		mr.test(n.name) && e && !mr.test(e) || t.set(n.player, n.name);
	}
	return t;
}, mr = / \[sub\]$|^16C_(?:SUB|FILLER)_\d+$/, hr = /^16C_(?:SUB|FILLER)_\d+$/, gr = 30, _r = (e, t) => {
	let n = /* @__PURE__ */ new Map();
	for (let r of e.events) r.type !== "player-update" || !r.team || (r.time <= t || !n.has(r.player)) && n.set(r.player, r.team);
	return n;
}, vr = (e, t) => e.players.find((e) => e.ref === t || e.aliases?.includes(t))?.ref ?? t, yr = (e, t) => {
	t = vr(e, t);
	let n = e.players.find((e) => e.ref === t);
	return {
		name: pr(e).get(t) ?? n?.names[n.names.length - 1] ?? t,
		slot: n?.slots[n.slots.length - 1] ?? null
	};
}, br = (e, t, n) => {
	if (!n.every((e) => !e || hr.test(e))) return !1;
	let r = 0, i = null;
	for (let n of sr(e, t)) i !== null && (r += n.time - i), i = n.slot === null ? null : n.time;
	let a = e.events[e.events.length - 1]?.time ?? 0;
	return i !== null && (r += a - i), r < gr;
}, xr = (e, t = Infinity) => {
	let n = pr(e), r = _r(e, t);
	return e.players.filter((t) => t.slots.length > 0 && t.names.some((e) => e) && !br(e, t.ref, t.names)).map((e) => {
		let t = e.names.filter((e) => e), i = n.get(e.ref) ?? t[t.length - 1];
		return {
			ref: e.ref,
			name: i,
			names: t,
			steamId64: e.steamId64,
			team: r.get(e.ref) ?? e.teams[e.teams.length - 1] ?? null,
			bot: /^BOT\s/.test(i)
		};
	});
}, Sr = (e) => (e.find((e) => e.steamId64) ?? e.find((e) => !e.bot) ?? e[0])?.ref ?? null, Cr = (e, t) => {
	let n = (e) => e.trim().toLowerCase();
	for (let r of t.map(n).filter((e) => e)) {
		let t = e.find((e) => e.names.some((e) => n(e) === r));
		if (t) return t.ref;
		let i = e.find((e) => !e.bot && e.names.some((e) => n(e).endsWith(` ${r}`) || n(e).endsWith(`]${r}`)));
		if (i) return i.ref;
	}
	return null;
}, wr = {
	kill: 100,
	headshot: 20,
	knife: 200,
	opening: 30,
	roundWinning: 50,
	quickFollowUp: 40,
	clutchPerEnemy: 150,
	multiKill: {
		3: 150,
		4: 300,
		5: 600
	}
}, Tr = 3, Er = (e) => e === "knife", Dr = (e) => e.filter((e) => e.killer && !e.teamKill && !e.suicide && !e.world), Or = (e) => e === "ct" ? "terrorist" : "ct", kr = (e, t, n, r) => t.sizes[n] - e.filter((e) => e.time < r && e.victimTeam === n).length, Ar = (e, t, n) => {
	let r = wr, i = [], a = e.length * r.kill, o = e.filter((e) => e.headshot).length;
	a += o * r.headshot, e.length >= 2 && o === e.length && i.push("headshots");
	let s = e.filter((e) => Er(e.weapon)).length;
	a += s * r.knife, s && i.push("knife");
	let c = Math.min(e.length, 5);
	a += r.multiKill[c] ?? 0, c >= 2 && i.unshift(c === 5 ? "ace" : `${c}k`);
	for (let t = 1; t < e.length; t++) e[t].time - e[t - 1].time <= Tr && (a += r.quickFollowUp);
	let l = Dr(t);
	l[0] === e[0] && (a += r.opening, i.push("opening"));
	let u = 0, d = e[0].killerTeam;
	if (n && d && n.winner === d) {
		l[l.length - 1] === e[e.length - 1] && (a += r.roundWinning);
		let o = kr(t, n, d, e[0].time), s = kr(t, n, Or(d), e[0].time);
		o === 1 && s >= 2 && e.length >= 2 && (u = s, a += s * r.clutchPerEnemy, i.unshift("clutch"));
	}
	return {
		score: a,
		tags: i,
		clutchAgainst: u
	};
}, jr = (e) => {
	let t = new Map(e.rounds.map((e) => [e.round, e])), n = /* @__PURE__ */ new Map();
	for (let t of [...e.kills].sort((e, t) => e.time - t.time)) {
		let e = n.get(t.round) ?? [];
		e.push(t), n.set(t.round, e);
	}
	let r = [];
	for (let [e, i] of n) {
		let n = t.get(e), a = /* @__PURE__ */ new Map();
		for (let e of Dr(i)) {
			let t = a.get(e.killer) ?? [];
			t.push(e), a.set(e.killer, t);
		}
		for (let [t, o] of a) {
			let a = null;
			for (let r = 0; r < o.length; r++) for (let s = r; s < o.length && !(o[s].time - o[r].time > 14); s++) {
				let c = o.slice(r, s + 1), l = Ar(c, i, n);
				a && l.score <= a.score || (a = {
					player: t,
					round: e,
					startTime: Math.max(n?.startTime ?? 0, c[0].time - 4),
					endTime: c[c.length - 1].time + 2,
					killTimes: c.map((e) => e.time),
					...l
				});
			}
			a && r.push(a);
		}
	}
	return r;
}, Mr = (e, t) => e.startTime < t.endTime && t.startTime < e.endTime, Nr = (e) => {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) t.set(n.player, (t.get(n.player) ?? 0) + n.score);
	let n = null;
	for (let [e, r] of t) (n === null || r > (t.get(n) ?? 0)) && (n = e);
	return n;
}, Pr = (e, t, n = 3) => {
	let r = [], i = e.filter((e) => e.player === t).sort((e, t) => t.score - e.score || e.startTime - t.startTime);
	for (let e of i) {
		if (r.length >= n) break;
		r.some((t) => Mr(t, e)) || r.push(e);
	}
	return r.sort((e, t) => e.startTime - t.startTime);
}, Fr = {
	ace: "ace",
	"4k": "4k",
	"3k": "3k",
	"2k": "2k",
	clutch: "clutch",
	knife: "knife",
	headshots: "headshots",
	opening: "opening"
}, Ir = {
	roundPrefix: (e) => `Round ${e} · `,
	killed: (e, t) => `killed ${e} (${t})`,
	killedBy: (e, t) => `killed by ${e} (${t})`,
	died: "died",
	weaponDetail: (e, t) => `${e}${t ? ", headshot" : ""}`,
	bombPlanted: "Bomb planted",
	bombDefused: "Bomb defused",
	bombExploded: "Bomb exploded",
	tag: (e) => Fr[e],
	clipTitle: (e, t) => `${e.join(" ") || "kills"}, round ${t}`,
	ctWin: "CT win",
	tWin: "T win",
	noWinner: "no winner",
	roundTooltip: (e, t) => `Round ${e} · ${t}`,
	highlightTooltip: (e, t) => `Highlight ${e}: ${t}`,
	clickClip: "click to select the clip",
	clickRound: "click to select, Shift+click to add",
	sectionTooltip: (e, t) => `Section ${e}${t ? " (5 minutes max)" : ""}`,
	shiftClickAdjacent: "Shift+click adds only the round next to the section",
	sectionTooLong: (e) => `Can't add: the section would be ${e}, over the 5 minute limit`
}, Lr = 4.5, Rr = (e) => Math.min(1, Math.max(0, e)), zr = (e, t, n) => Rr((e - t) / (n - t)), Br = (e) => 1 - (1 - e) ** 3, Vr = (e) => 1 + 2.70158 * (e - 1) ** 3 + 1.70158 * (e - 1) ** 2, Hr = (e) => {
	let t = e, n = t.naturalWidth || (typeof t.width == "number" ? t.width : 0), r = t.naturalHeight || (typeof t.height == "number" ? t.height : 0);
	return {
		width: n || 1,
		height: r || 1
	};
}, Ur = /* @__PURE__ */ new WeakMap(), Wr = (e, t, n) => {
	let r = Ur.get(e);
	if (r && r.width === t) return r.canvas;
	let i = e, { width: a, height: o } = Hr(e);
	for (; a / 2 >= t;) {
		let e = document.createElement("canvas");
		e.width = Math.round(a / 2), e.height = Math.round(o / 2);
		let t = e.getContext("2d");
		t.imageSmoothingQuality = "high", t.drawImage(i, 0, 0, e.width, e.height), i = e, a = e.width, o = e.height;
	}
	let s = document.createElement("canvas");
	s.width = t, s.height = n;
	let c = s.getContext("2d");
	return c.imageSmoothingQuality = "high", c.drawImage(i, 0, 0, t, n), Ur.set(e, {
		width: t,
		canvas: s
	}), s;
};
function Gr(e, t, n, r, i, a) {
	let o = Math.max(2.5, r.seconds ?? 4.5), s = r.accent ?? "#fbbf24", c = n / 1080;
	e.save(), e.globalAlpha = 1, e.fillStyle = "#050505", e.fillRect(0, 0, t, n);
	let l = Br(zr(i, 0, .7));
	if (a) {
		let r = 1 + .04 * Br(zr(i, 0, o));
		e.globalAlpha = 1 - .85 * l, e.drawImage(a, (t - t * r) / 2, (n - n * r) / 2, t * r, n * r), e.globalAlpha = 1;
	}
	let u = e.createRadialGradient(t / 2, n * .45, 0, t / 2, n * .45, n * .7);
	u.addColorStop(0, `rgba(255, 255, 255, ${.07 * l})`), u.addColorStop(1, "rgba(0, 0, 0, 0)"), e.fillStyle = u, e.fillRect(0, 0, t, n);
	let d = n * (r.name ? .42 : .5);
	if (r.logo) {
		let n = zr(i, .3, 1.1), a = .6 + .4 * Vr(n), o = Hr(r.logo), s = 440 * c, l = Math.min(s / o.width, s / o.height), u = Wr(r.logo, Math.round(o.width * l), Math.round(o.height * l)), f = o.width * l * a, p = o.height * l * a, m = (t - f) / 2, h = d - p / 2;
		e.imageSmoothingQuality = "high", e.globalAlpha = Br(n), e.drawImage(u, m, h, f, p);
		let g = zr(i, 1.1, 1.8);
		if (g > 0 && g < 1) {
			let t = document.createElement("canvas");
			t.width = Math.ceil(f), t.height = Math.ceil(p);
			let n = t.getContext("2d");
			n.drawImage(u, 0, 0, f, p), n.globalCompositeOperation = "source-in";
			let r = -f * .5 + g * f * 2, i = n.createLinearGradient(r - f * .25, 0, r + f * .25, p);
			i.addColorStop(0, "rgba(255,255,255,0)"), i.addColorStop(.5, "rgba(255,255,255,0.75)"), i.addColorStop(1, "rgba(255,255,255,0)"), n.fillStyle = i, n.fillRect(0, 0, f, p), e.globalAlpha = 1, e.drawImage(t, m, h);
		}
		e.globalAlpha = 1;
	}
	if (r.name) {
		let n = Br(zr(i, 1, 1.6)), a = (r.logo ? d + 290 * c : d) + (1 - n) * 30 * c;
		e.globalAlpha = n, e.fillStyle = "#ffffff", e.textAlign = "center", e.textBaseline = "middle";
		let o = 72 * c;
		e.font = `700 ${o}px system-ui, "Segoe UI", sans-serif`;
		let l = t * .8, u = e.measureText(r.name).width;
		u > l && (o *= l / u, e.font = `700 ${o}px system-ui, "Segoe UI", sans-serif`), e.shadowColor = "rgba(0, 0, 0, 0.6)", e.shadowBlur = 18 * c, e.fillText(r.name, t / 2, a), e.shadowBlur = 0;
		let f = Br(zr(i, 1.3, 1.9)), p = Math.min(e.measureText(r.name).width, l) * f;
		e.globalAlpha = n, e.fillStyle = s, e.fillRect(t / 2 - p / 2, a + o * .7, p, 6 * c), e.globalAlpha = 1;
	}
	let f = zr(i, o - .5, o);
	f > 0 && (e.globalAlpha = f, e.fillStyle = "#000000", e.fillRect(0, 0, t, n)), e.restore();
}
//#endregion
//#region src/reel/server-hud.ts
var Kr = 2e5, qr = (e) => {
	let t = [];
	for (let n of e.split(/\r?\n/)) {
		if (t.length >= Kr) break;
		let [e, r, i, a, o, s, c] = n.split("	").map(Number);
		[
			e,
			r,
			i,
			a,
			o
		].every(Number.isFinite) && (r < 1 || r > 32 || i < 0 || a < 0 || t.push({
			time: e,
			slot: r,
			money: Math.round(i),
			armor: Math.round(a),
			helmet: o === 1,
			assists: Number.isInteger(s) && s >= 0 ? s : null,
			health: Number.isInteger(c) && c >= 0 ? c : null
		}));
	}
	return t;
}, Jr = (e, t) => {
	if (!e.length) return null;
	let n = e[e.length - 1].mapIndex, r = e.filter((e) => e.mapIndex === n), i = r[0], a = r[r.length - 1];
	if (t < i.serverTime - 1 || t > a.serverTime + 1) return null;
	let o = 0, s = r.length - 1;
	for (; s - o > 1;) {
		let e = o + s >> 1;
		r[e].serverTime <= t ? o = e : s = e;
	}
	let c = r[o], l = r[s];
	if (l.serverTime === c.serverTime) return c.demoTime;
	let u = Math.min(1, Math.max(0, (t - c.serverTime) / (l.serverTime - c.serverTime)));
	return c.demoTime + u * (l.demoTime - c.demoTime);
}, Yr = (e, t, n) => {
	let r = e.filter((e) => e.slot === n).map((e) => ({
		row: e,
		demoTime: Jr(t, e.time)
	})).filter((e) => e.demoTime !== null).sort((e, t) => e.demoTime - t.demoTime);
	return r.length ? (e) => {
		let t = -1, n = r.length;
		for (; n - t > 1;) {
			let i = t + n >> 1;
			r[i].demoTime <= e ? t = i : n = i;
		}
		if (t < 0) return null;
		let { money: i, armor: a, helmet: o, health: s } = r[t].row;
		return {
			money: i,
			armor: a,
			helmet: o && a > 0,
			...s === null ? {} : { health: s }
		};
	} : null;
}, Xr = (e, t, n) => {
	let r = /* @__PURE__ */ new Map();
	for (let i of e) {
		let e = n(i);
		if (e === null) continue;
		let a = Jr(t, i.time);
		if (a === null) continue;
		let o = r.get(i.slot) ?? [];
		o.push({
			time: a,
			armor: e
		}), r.set(i.slot, o);
	}
	if (!r.size) return null;
	for (let e of r.values()) e.sort((e, t) => e.time - t.time);
	return (e) => {
		let t = /* @__PURE__ */ new Map();
		for (let [n, i] of r) {
			let r = -1, a = i.length;
			for (; a - r > 1;) {
				let t = r + a >> 1;
				i[t].time <= e ? r = t : a = t;
			}
			r >= 0 && t.set(n, i[r].armor);
		}
		return t;
	};
}, Zr = (e, t) => Xr(e, t, (e) => e.armor), Qr = (e, t) => Xr(e, t, (e) => e.health), $r = (e, t) => {
	let n = e.filter((e) => e.assists !== null).map((e) => ({
		slot: e.slot,
		assists: e.assists,
		demoTime: Jr(t, e.time)
	})).filter((e) => e.demoTime !== null).sort((e, t) => e.demoTime - t.demoTime);
	return n.length ? (e) => {
		let t = /* @__PURE__ */ new Map();
		for (let r of n) {
			if (r.demoTime > e) break;
			t.set(r.slot, r.assists);
		}
		return t;
	} : null;
}, ei = 1e3, ti = 1001, ni = 1002, ri = 1003, ii = 1004, ai = 1005, oi = 1006, si = 1007, ci = 1008, li = 1009, ui = 1010, di = 1011, fi = 1012, pi = 1013, mi = 1014, hi = 1015, gi = 1016, _i = 1017, vi = 1018, yi = 1020, bi = 35902, xi = 35899, Si = 1021, Ci = 1022, wi = 1023, Ti = 1026, Ei = 1027, Di = 1028, Oi = 1029, ki = 1030, Ai = 1031, ji = 1033, Mi = 33776, Ni = 33777, Pi = 33778, Fi = 33779, Ii = 35840, Li = 35841, Ri = 35842, zi = 35843, Bi = 36196, Vi = 37492, Hi = 37496, Ui = 37488, Wi = 37489, Gi = 37490, Ki = 37491, qi = 37808, Ji = 37809, Yi = 37810, Xi = 37811, Zi = 37812, Qi = 37813, $i = 37814, ea = 37815, ta = 37816, na = 37817, ra = 37818, ia = 37819, aa = 37820, oa = 37821, sa = 36492, ca = 36494, la = 36495, ua = 36283, da = 36284, fa = 36285, pa = 36286, ma = 2300, ha = 2301, ga = 2302, _a = 2303, va = 2400, ya = 2401, ba = 2402, xa = 3200, Sa = "srgb", Ca = "srgb-linear", wa = "linear", Ta = "srgb", Ea = 7680, Da = 7682, Oa = 35044, ka = 35048, Aa = 2e3;
function ja(e) {
	for (let t = e.length - 1; t >= 0; --t) if (e[t] >= 65535) return !0;
	return !1;
}
function Ma(e) {
	return ArrayBuffer.isView(e) && !(e instanceof DataView);
}
function Na(e) {
	return document.createElementNS("http://www.w3.org/1999/xhtml", e);
}
function Pa() {
	let e = Na("canvas");
	return e.style.display = "block", e;
}
var Fa = {}, Ia = null;
function La(...e) {
	let t = "THREE." + e.shift();
	Ia ? Ia("log", t, ...e) : console.log(t, ...e);
}
function Ra(e) {
	let t = e[0];
	if (typeof t == "string" && t.startsWith("TSL:")) {
		let t = e[1];
		t && t.isStackTrace ? e[0] += " " + t.getLocation() : e[1] = "Stack trace not available. Enable \"THREE.Node.captureStackTrace\" to capture stack traces.";
	}
	return e;
}
function W(...e) {
	e = Ra(e);
	let t = "THREE." + e.shift();
	if (Ia) Ia("warn", t, ...e);
	else {
		let n = e[0];
		n && n.isStackTrace ? console.warn(n.getError(t)) : console.warn(t, ...e);
	}
}
function G(...e) {
	e = Ra(e);
	let t = "THREE." + e.shift();
	if (Ia) Ia("error", t, ...e);
	else {
		let n = e[0];
		n && n.isStackTrace ? console.error(n.getError(t)) : console.error(t, ...e);
	}
}
function za(...e) {
	let t = e.join(" ");
	t in Fa || (Fa[t] = !0, W(...e));
}
function Ba(e, t, n) {
	return new Promise(function(r, i) {
		function a() {
			switch (e.clientWaitSync(t, e.SYNC_FLUSH_COMMANDS_BIT, 0)) {
				case e.WAIT_FAILED:
					i();
					break;
				case e.TIMEOUT_EXPIRED:
					setTimeout(a, n);
					break;
				default: r();
			}
		}
		setTimeout(a, n);
	});
}
var Va = {
	0: 0,
	2: 6,
	4: 4,
	3: 5,
	1: 1,
	6: 2,
	7: 7,
	5: 3
}, Ha = class {
	addEventListener(e, t) {
		this._listeners === void 0 && (this._listeners = {});
		let n = this._listeners;
		n[e] === void 0 && (n[e] = []), n[e].indexOf(t) === -1 && n[e].push(t);
	}
	hasEventListener(e, t) {
		let n = this._listeners;
		return n === void 0 ? !1 : n[e] !== void 0 && n[e].indexOf(t) !== -1;
	}
	removeEventListener(e, t) {
		let n = this._listeners;
		if (n === void 0) return;
		let r = n[e];
		if (r !== void 0) {
			let e = r.indexOf(t);
			e !== -1 && r.splice(e, 1);
		}
	}
	dispatchEvent(e) {
		let t = this._listeners;
		if (t === void 0) return;
		let n = t[e.type];
		if (n !== void 0) {
			e.target = this;
			let t = n.slice(0);
			for (let n = 0, r = t.length; n < r; n++) t[n].call(this, e);
			e.target = null;
		}
	}
}, Ua = /* @__PURE__ */ "00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff".split("."), Wa = Math.PI / 180, Ga = 180 / Math.PI;
function Ka() {
	let e = Math.random() * 4294967295 | 0, t = Math.random() * 4294967295 | 0, n = Math.random() * 4294967295 | 0, r = Math.random() * 4294967295 | 0;
	return (Ua[e & 255] + Ua[e >> 8 & 255] + Ua[e >> 16 & 255] + Ua[e >> 24 & 255] + "-" + Ua[t & 255] + Ua[t >> 8 & 255] + "-" + Ua[t >> 16 & 15 | 64] + Ua[t >> 24 & 255] + "-" + Ua[n & 63 | 128] + Ua[n >> 8 & 255] + "-" + Ua[n >> 16 & 255] + Ua[n >> 24 & 255] + Ua[r & 255] + Ua[r >> 8 & 255] + Ua[r >> 16 & 255] + Ua[r >> 24 & 255]).toLowerCase();
}
function K(e, t, n) {
	return Math.max(t, Math.min(n, e));
}
function qa(e, t) {
	return (e % t + t) % t;
}
function Ja(e, t, n) {
	return (1 - n) * e + n * t;
}
function Ya(e) {
	return 2 ** Math.floor(Math.log(e) / Math.LN2);
}
function Xa(e) {
	switch (e.constructor) {
		case Uint32Array: return 4294967295;
		case Uint16Array: return 65535;
		case Uint8Array:
		case Uint8ClampedArray: return 255;
		case Int32Array: return 2147483647;
		case Int16Array: return 32767;
		case Int8Array: return 127;
		default: return;
	}
}
function Za(e, t) {
	if (t.constructor === Float32Array) return e;
	let n = Xa(t);
	if (n === void 0) throw Error("THREE.MathUtils: Invalid component type.");
	return Math.max(e / n, -1);
}
function Qa(e, t) {
	if (t.constructor === Float32Array) return e;
	let n = Xa(t);
	if (n === void 0) throw Error("THREE.MathUtils: Invalid component type.");
	return Math.round(e * n);
}
var q = class {
	static {
		this.prototype.isVector2 = !0;
	}
	constructor(e = 0, t = 0) {
		this.x = e, this.y = t;
	}
	get width() {
		return this.x;
	}
	set width(e) {
		this.x = e;
	}
	get height() {
		return this.y;
	}
	set height(e) {
		this.y = e;
	}
	set(e, t) {
		return this.x = e, this.y = t, this;
	}
	setScalar(e) {
		return this.x = e, this.y = e, this;
	}
	setX(e) {
		return this.x = e, this;
	}
	setY(e) {
		return this.y = e, this;
	}
	setComponent(e, t) {
		switch (e) {
			case 0:
				this.x = t;
				break;
			case 1:
				this.y = t;
				break;
			default: throw Error("THREE.Vector2: index is out of range: " + e);
		}
		return this;
	}
	getComponent(e) {
		switch (e) {
			case 0: return this.x;
			case 1: return this.y;
			default: throw Error("THREE.Vector2: index is out of range: " + e);
		}
	}
	clone() {
		return new this.constructor(this.x, this.y);
	}
	copy(e) {
		return this.x = e.x, this.y = e.y, this;
	}
	add(e) {
		return this.x += e.x, this.y += e.y, this;
	}
	addScalar(e) {
		return this.x += e, this.y += e, this;
	}
	addVectors(e, t) {
		return this.x = e.x + t.x, this.y = e.y + t.y, this;
	}
	addScaledVector(e, t) {
		return this.x += e.x * t, this.y += e.y * t, this;
	}
	sub(e) {
		return this.x -= e.x, this.y -= e.y, this;
	}
	subScalar(e) {
		return this.x -= e, this.y -= e, this;
	}
	subVectors(e, t) {
		return this.x = e.x - t.x, this.y = e.y - t.y, this;
	}
	multiply(e) {
		return this.x *= e.x, this.y *= e.y, this;
	}
	multiplyScalar(e) {
		return this.x *= e, this.y *= e, this;
	}
	divide(e) {
		return this.x /= e.x, this.y /= e.y, this;
	}
	divideScalar(e) {
		return this.multiplyScalar(1 / e);
	}
	applyMatrix3(e) {
		let t = this.x, n = this.y, r = e.elements;
		return this.x = r[0] * t + r[3] * n + r[6], this.y = r[1] * t + r[4] * n + r[7], this;
	}
	min(e) {
		return this.x = Math.min(this.x, e.x), this.y = Math.min(this.y, e.y), this;
	}
	max(e) {
		return this.x = Math.max(this.x, e.x), this.y = Math.max(this.y, e.y), this;
	}
	clamp(e, t) {
		return this.x = K(this.x, e.x, t.x), this.y = K(this.y, e.y, t.y), this;
	}
	clampScalar(e, t) {
		return this.x = K(this.x, e, t), this.y = K(this.y, e, t), this;
	}
	clampLength(e, t) {
		let n = this.length();
		return this.divideScalar(n || 1).multiplyScalar(K(n, e, t));
	}
	floor() {
		return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this;
	}
	ceil() {
		return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this;
	}
	round() {
		return this.x = Math.round(this.x), this.y = Math.round(this.y), this;
	}
	roundToZero() {
		return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this;
	}
	negate() {
		return this.x = -this.x, this.y = -this.y, this;
	}
	dot(e) {
		return this.x * e.x + this.y * e.y;
	}
	cross(e) {
		return this.x * e.y - this.y * e.x;
	}
	lengthSq() {
		return this.x * this.x + this.y * this.y;
	}
	length() {
		return Math.sqrt(this.x * this.x + this.y * this.y);
	}
	manhattanLength() {
		return Math.abs(this.x) + Math.abs(this.y);
	}
	normalize() {
		return this.divideScalar(this.length() || 1);
	}
	angle() {
		return Math.atan2(-this.y, -this.x) + Math.PI;
	}
	angleTo(e) {
		let t = Math.sqrt(this.lengthSq() * e.lengthSq());
		if (t === 0) return Math.PI / 2;
		let n = this.dot(e) / t;
		return Math.acos(K(n, -1, 1));
	}
	distanceTo(e) {
		return Math.sqrt(this.distanceToSquared(e));
	}
	distanceToSquared(e) {
		let t = this.x - e.x, n = this.y - e.y;
		return t * t + n * n;
	}
	manhattanDistanceTo(e) {
		return Math.abs(this.x - e.x) + Math.abs(this.y - e.y);
	}
	setLength(e) {
		return this.normalize().multiplyScalar(e);
	}
	lerp(e, t) {
		return this.x += (e.x - this.x) * t, this.y += (e.y - this.y) * t, this;
	}
	lerpVectors(e, t, n) {
		return this.x = e.x + (t.x - e.x) * n, this.y = e.y + (t.y - e.y) * n, this;
	}
	equals(e) {
		return e.x === this.x && e.y === this.y;
	}
	fromArray(e, t = 0) {
		return this.x = e[t], this.y = e[t + 1], this;
	}
	toArray(e = [], t = 0) {
		return e[t] = this.x, e[t + 1] = this.y, e;
	}
	fromBufferAttribute(e, t) {
		return this.x = e.getX(t), this.y = e.getY(t), this;
	}
	rotateAround(e, t) {
		let n = Math.cos(t), r = Math.sin(t), i = this.x - e.x, a = this.y - e.y;
		return this.x = i * n - a * r + e.x, this.y = i * r + a * n + e.y, this;
	}
	random() {
		return this.x = Math.random(), this.y = Math.random(), this;
	}
	*[Symbol.iterator]() {
		yield this.x, yield this.y;
	}
}, $a = class {
	constructor(e = 0, t = 0, n = 0, r = 1) {
		this.isQuaternion = !0, this._x = e, this._y = t, this._z = n, this._w = r;
	}
	static slerpFlat(e, t, n, r, i, a, o) {
		let s = n[r + 0], c = n[r + 1], l = n[r + 2], u = n[r + 3], d = i[a + 0], f = i[a + 1], p = i[a + 2], m = i[a + 3];
		if (u !== m || s !== d || c !== f || l !== p) {
			let e = s * d + c * f + l * p + u * m;
			e < 0 && (d = -d, f = -f, p = -p, m = -m, e = -e);
			let t = 1 - o;
			if (e < .9995) {
				let n = Math.acos(e), r = Math.sin(n);
				t = Math.sin(t * n) / r, o = Math.sin(o * n) / r, s = s * t + d * o, c = c * t + f * o, l = l * t + p * o, u = u * t + m * o;
			} else {
				s = s * t + d * o, c = c * t + f * o, l = l * t + p * o, u = u * t + m * o;
				let e = 1 / Math.sqrt(s * s + c * c + l * l + u * u);
				s *= e, c *= e, l *= e, u *= e;
			}
		}
		e[t] = s, e[t + 1] = c, e[t + 2] = l, e[t + 3] = u;
	}
	static multiplyQuaternionsFlat(e, t, n, r, i, a) {
		let o = n[r], s = n[r + 1], c = n[r + 2], l = n[r + 3], u = i[a], d = i[a + 1], f = i[a + 2], p = i[a + 3];
		return e[t] = o * p + l * u + s * f - c * d, e[t + 1] = s * p + l * d + c * u - o * f, e[t + 2] = c * p + l * f + o * d - s * u, e[t + 3] = l * p - o * u - s * d - c * f, e;
	}
	get x() {
		return this._x;
	}
	set x(e) {
		this._x = e, this._onChangeCallback();
	}
	get y() {
		return this._y;
	}
	set y(e) {
		this._y = e, this._onChangeCallback();
	}
	get z() {
		return this._z;
	}
	set z(e) {
		this._z = e, this._onChangeCallback();
	}
	get w() {
		return this._w;
	}
	set w(e) {
		this._w = e, this._onChangeCallback();
	}
	set(e, t, n, r) {
		return this._x = e, this._y = t, this._z = n, this._w = r, this._onChangeCallback(), this;
	}
	clone() {
		return new this.constructor(this._x, this._y, this._z, this._w);
	}
	copy(e) {
		return this._x = e.x, this._y = e.y, this._z = e.z, this._w = e.w, this._onChangeCallback(), this;
	}
	setFromEuler(e, t = !0) {
		let n = e._x, r = e._y, i = e._z, a = e._order, o = Math.cos, s = Math.sin, c = o(n / 2), l = o(r / 2), u = o(i / 2), d = s(n / 2), f = s(r / 2), p = s(i / 2);
		switch (a) {
			case "XYZ":
				this._x = d * l * u + c * f * p, this._y = c * f * u - d * l * p, this._z = c * l * p + d * f * u, this._w = c * l * u - d * f * p;
				break;
			case "YXZ":
				this._x = d * l * u + c * f * p, this._y = c * f * u - d * l * p, this._z = c * l * p - d * f * u, this._w = c * l * u + d * f * p;
				break;
			case "ZXY":
				this._x = d * l * u - c * f * p, this._y = c * f * u + d * l * p, this._z = c * l * p + d * f * u, this._w = c * l * u - d * f * p;
				break;
			case "ZYX":
				this._x = d * l * u - c * f * p, this._y = c * f * u + d * l * p, this._z = c * l * p - d * f * u, this._w = c * l * u + d * f * p;
				break;
			case "YZX":
				this._x = d * l * u + c * f * p, this._y = c * f * u + d * l * p, this._z = c * l * p - d * f * u, this._w = c * l * u - d * f * p;
				break;
			case "XZY":
				this._x = d * l * u - c * f * p, this._y = c * f * u - d * l * p, this._z = c * l * p + d * f * u, this._w = c * l * u + d * f * p;
				break;
			default: W("Quaternion: .setFromEuler() encountered an unknown order: " + a);
		}
		return t === !0 && this._onChangeCallback(), this;
	}
	setFromAxisAngle(e, t) {
		let n = t / 2, r = Math.sin(n);
		return this._x = e.x * r, this._y = e.y * r, this._z = e.z * r, this._w = Math.cos(n), this._onChangeCallback(), this;
	}
	setFromRotationMatrix(e) {
		let t = e.elements, n = t[0], r = t[4], i = t[8], a = t[1], o = t[5], s = t[9], c = t[2], l = t[6], u = t[10], d = n + o + u;
		if (d > 0) {
			let e = .5 / Math.sqrt(d + 1);
			this._w = .25 / e, this._x = (l - s) * e, this._y = (i - c) * e, this._z = (a - r) * e;
		} else if (n > o && n > u) {
			let e = 2 * Math.sqrt(1 + n - o - u);
			this._w = (l - s) / e, this._x = .25 * e, this._y = (r + a) / e, this._z = (i + c) / e;
		} else if (o > u) {
			let e = 2 * Math.sqrt(1 + o - n - u);
			this._w = (i - c) / e, this._x = (r + a) / e, this._y = .25 * e, this._z = (s + l) / e;
		} else {
			let e = 2 * Math.sqrt(1 + u - n - o);
			this._w = (a - r) / e, this._x = (i + c) / e, this._y = (s + l) / e, this._z = .25 * e;
		}
		return this._onChangeCallback(), this;
	}
	setFromUnitVectors(e, t) {
		let n = e.dot(t) + 1;
		return n < 1e-8 ? (n = 0, Math.abs(e.x) > Math.abs(e.z) ? (this._x = -e.y, this._y = e.x, this._z = 0, this._w = n) : (this._x = 0, this._y = -e.z, this._z = e.y, this._w = n)) : (this._x = e.y * t.z - e.z * t.y, this._y = e.z * t.x - e.x * t.z, this._z = e.x * t.y - e.y * t.x, this._w = n), this.normalize();
	}
	angleTo(e) {
		return 2 * Math.acos(Math.abs(K(this.dot(e), -1, 1)));
	}
	rotateTowards(e, t) {
		let n = this.angleTo(e);
		if (n === 0) return this;
		let r = Math.min(1, t / n);
		return this.slerp(e, r), this;
	}
	identity() {
		return this.set(0, 0, 0, 1);
	}
	invert() {
		return this.conjugate();
	}
	conjugate() {
		return this._x *= -1, this._y *= -1, this._z *= -1, this._onChangeCallback(), this;
	}
	dot(e) {
		return this._x * e._x + this._y * e._y + this._z * e._z + this._w * e._w;
	}
	lengthSq() {
		return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
	}
	length() {
		return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w);
	}
	normalize() {
		let e = this.length();
		return e === 0 ? (this._x = 0, this._y = 0, this._z = 0, this._w = 1) : (e = 1 / e, this._x *= e, this._y *= e, this._z *= e, this._w *= e), this._onChangeCallback(), this;
	}
	multiply(e) {
		return this.multiplyQuaternions(this, e);
	}
	premultiply(e) {
		return this.multiplyQuaternions(e, this);
	}
	multiplyQuaternions(e, t) {
		let n = e._x, r = e._y, i = e._z, a = e._w, o = t._x, s = t._y, c = t._z, l = t._w;
		return this._x = n * l + a * o + r * c - i * s, this._y = r * l + a * s + i * o - n * c, this._z = i * l + a * c + n * s - r * o, this._w = a * l - n * o - r * s - i * c, this._onChangeCallback(), this;
	}
	slerp(e, t) {
		let n = e._x, r = e._y, i = e._z, a = e._w, o = this.dot(e);
		o < 0 && (n = -n, r = -r, i = -i, a = -a, o = -o);
		let s = 1 - t;
		if (o < .9995) {
			let e = Math.acos(o), c = Math.sin(e);
			s = Math.sin(s * e) / c, t = Math.sin(t * e) / c, this._x = this._x * s + n * t, this._y = this._y * s + r * t, this._z = this._z * s + i * t, this._w = this._w * s + a * t, this._onChangeCallback();
		} else this._x = this._x * s + n * t, this._y = this._y * s + r * t, this._z = this._z * s + i * t, this._w = this._w * s + a * t, this.normalize();
		return this;
	}
	slerpQuaternions(e, t, n) {
		return this.copy(e).slerp(t, n);
	}
	random() {
		let e = 2 * Math.PI * Math.random(), t = 2 * Math.PI * Math.random(), n = Math.random(), r = Math.sqrt(1 - n), i = Math.sqrt(n);
		return this.set(r * Math.sin(e), r * Math.cos(e), i * Math.sin(t), i * Math.cos(t));
	}
	equals(e) {
		return e._x === this._x && e._y === this._y && e._z === this._z && e._w === this._w;
	}
	fromArray(e, t = 0) {
		return this._x = e[t], this._y = e[t + 1], this._z = e[t + 2], this._w = e[t + 3], this._onChangeCallback(), this;
	}
	toArray(e = [], t = 0) {
		return e[t] = this._x, e[t + 1] = this._y, e[t + 2] = this._z, e[t + 3] = this._w, e;
	}
	fromBufferAttribute(e, t) {
		return this._x = e.getX(t), this._y = e.getY(t), this._z = e.getZ(t), this._w = e.getW(t), this._onChangeCallback(), this;
	}
	toJSON() {
		return this.toArray();
	}
	_onChange(e) {
		return this._onChangeCallback = e, this;
	}
	_onChangeCallback() {}
	*[Symbol.iterator]() {
		yield this._x, yield this._y, yield this._z, yield this._w;
	}
}, J = class {
	static {
		this.prototype.isVector3 = !0;
	}
	constructor(e = 0, t = 0, n = 0) {
		this.x = e, this.y = t, this.z = n;
	}
	set(e, t, n) {
		return n === void 0 && (n = this.z), this.x = e, this.y = t, this.z = n, this;
	}
	setScalar(e) {
		return this.x = e, this.y = e, this.z = e, this;
	}
	setX(e) {
		return this.x = e, this;
	}
	setY(e) {
		return this.y = e, this;
	}
	setZ(e) {
		return this.z = e, this;
	}
	setComponent(e, t) {
		switch (e) {
			case 0:
				this.x = t;
				break;
			case 1:
				this.y = t;
				break;
			case 2:
				this.z = t;
				break;
			default: throw Error("THREE.Vector3: index is out of range: " + e);
		}
		return this;
	}
	getComponent(e) {
		switch (e) {
			case 0: return this.x;
			case 1: return this.y;
			case 2: return this.z;
			default: throw Error("THREE.Vector3: index is out of range: " + e);
		}
	}
	clone() {
		return new this.constructor(this.x, this.y, this.z);
	}
	copy(e) {
		return this.x = e.x, this.y = e.y, this.z = e.z, this;
	}
	add(e) {
		return this.x += e.x, this.y += e.y, this.z += e.z, this;
	}
	addScalar(e) {
		return this.x += e, this.y += e, this.z += e, this;
	}
	addVectors(e, t) {
		return this.x = e.x + t.x, this.y = e.y + t.y, this.z = e.z + t.z, this;
	}
	addScaledVector(e, t) {
		return this.x += e.x * t, this.y += e.y * t, this.z += e.z * t, this;
	}
	sub(e) {
		return this.x -= e.x, this.y -= e.y, this.z -= e.z, this;
	}
	subScalar(e) {
		return this.x -= e, this.y -= e, this.z -= e, this;
	}
	subVectors(e, t) {
		return this.x = e.x - t.x, this.y = e.y - t.y, this.z = e.z - t.z, this;
	}
	multiply(e) {
		return this.x *= e.x, this.y *= e.y, this.z *= e.z, this;
	}
	multiplyScalar(e) {
		return this.x *= e, this.y *= e, this.z *= e, this;
	}
	multiplyVectors(e, t) {
		return this.x = e.x * t.x, this.y = e.y * t.y, this.z = e.z * t.z, this;
	}
	applyEuler(e) {
		return this.applyQuaternion(to.setFromEuler(e));
	}
	applyAxisAngle(e, t) {
		return this.applyQuaternion(to.setFromAxisAngle(e, t));
	}
	applyMatrix3(e) {
		let t = this.x, n = this.y, r = this.z, i = e.elements;
		return this.x = i[0] * t + i[3] * n + i[6] * r, this.y = i[1] * t + i[4] * n + i[7] * r, this.z = i[2] * t + i[5] * n + i[8] * r, this;
	}
	applyNormalMatrix(e) {
		return this.applyMatrix3(e).normalize();
	}
	applyMatrix4(e) {
		let t = this.x, n = this.y, r = this.z, i = e.elements, a = 1 / (i[3] * t + i[7] * n + i[11] * r + i[15]);
		return this.x = (i[0] * t + i[4] * n + i[8] * r + i[12]) * a, this.y = (i[1] * t + i[5] * n + i[9] * r + i[13]) * a, this.z = (i[2] * t + i[6] * n + i[10] * r + i[14]) * a, this;
	}
	applyQuaternion(e) {
		let t = this.x, n = this.y, r = this.z, i = e.x, a = e.y, o = e.z, s = e.w, c = 2 * (a * r - o * n), l = 2 * (o * t - i * r), u = 2 * (i * n - a * t);
		return this.x = t + s * c + a * u - o * l, this.y = n + s * l + o * c - i * u, this.z = r + s * u + i * l - a * c, this;
	}
	project(e) {
		return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix);
	}
	unproject(e) {
		return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld);
	}
	transformDirection(e) {
		let t = this.x, n = this.y, r = this.z, i = e.elements;
		return this.x = i[0] * t + i[4] * n + i[8] * r, this.y = i[1] * t + i[5] * n + i[9] * r, this.z = i[2] * t + i[6] * n + i[10] * r, this.normalize();
	}
	divide(e) {
		return this.x /= e.x, this.y /= e.y, this.z /= e.z, this;
	}
	divideScalar(e) {
		return this.multiplyScalar(1 / e);
	}
	min(e) {
		return this.x = Math.min(this.x, e.x), this.y = Math.min(this.y, e.y), this.z = Math.min(this.z, e.z), this;
	}
	max(e) {
		return this.x = Math.max(this.x, e.x), this.y = Math.max(this.y, e.y), this.z = Math.max(this.z, e.z), this;
	}
	clamp(e, t) {
		return this.x = K(this.x, e.x, t.x), this.y = K(this.y, e.y, t.y), this.z = K(this.z, e.z, t.z), this;
	}
	clampScalar(e, t) {
		return this.x = K(this.x, e, t), this.y = K(this.y, e, t), this.z = K(this.z, e, t), this;
	}
	clampLength(e, t) {
		let n = this.length();
		return this.divideScalar(n || 1).multiplyScalar(K(n, e, t));
	}
	floor() {
		return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this;
	}
	ceil() {
		return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this;
	}
	round() {
		return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this;
	}
	roundToZero() {
		return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this;
	}
	negate() {
		return this.x = -this.x, this.y = -this.y, this.z = -this.z, this;
	}
	dot(e) {
		return this.x * e.x + this.y * e.y + this.z * e.z;
	}
	lengthSq() {
		return this.x * this.x + this.y * this.y + this.z * this.z;
	}
	length() {
		return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
	}
	manhattanLength() {
		return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z);
	}
	normalize() {
		return this.divideScalar(this.length() || 1);
	}
	setLength(e) {
		return this.normalize().multiplyScalar(e);
	}
	lerp(e, t) {
		return this.x += (e.x - this.x) * t, this.y += (e.y - this.y) * t, this.z += (e.z - this.z) * t, this;
	}
	lerpVectors(e, t, n) {
		return this.x = e.x + (t.x - e.x) * n, this.y = e.y + (t.y - e.y) * n, this.z = e.z + (t.z - e.z) * n, this;
	}
	cross(e) {
		return this.crossVectors(this, e);
	}
	crossVectors(e, t) {
		let n = e.x, r = e.y, i = e.z, a = t.x, o = t.y, s = t.z;
		return this.x = r * s - i * o, this.y = i * a - n * s, this.z = n * o - r * a, this;
	}
	projectOnVector(e) {
		let t = e.lengthSq();
		if (t === 0) return this.set(0, 0, 0);
		let n = e.dot(this) / t;
		return this.copy(e).multiplyScalar(n);
	}
	projectOnPlane(e) {
		return eo.copy(this).projectOnVector(e), this.sub(eo);
	}
	reflect(e) {
		return this.sub(eo.copy(e).multiplyScalar(2 * this.dot(e)));
	}
	angleTo(e) {
		let t = Math.sqrt(this.lengthSq() * e.lengthSq());
		if (t === 0) return Math.PI / 2;
		let n = this.dot(e) / t;
		return Math.acos(K(n, -1, 1));
	}
	distanceTo(e) {
		return Math.sqrt(this.distanceToSquared(e));
	}
	distanceToSquared(e) {
		let t = this.x - e.x, n = this.y - e.y, r = this.z - e.z;
		return t * t + n * n + r * r;
	}
	manhattanDistanceTo(e) {
		return Math.abs(this.x - e.x) + Math.abs(this.y - e.y) + Math.abs(this.z - e.z);
	}
	setFromSpherical(e) {
		return this.setFromSphericalCoords(e.radius, e.phi, e.theta);
	}
	setFromSphericalCoords(e, t, n) {
		let r = Math.sin(t) * e;
		return this.x = r * Math.sin(n), this.y = Math.cos(t) * e, this.z = r * Math.cos(n), this;
	}
	setFromCylindrical(e) {
		return this.setFromCylindricalCoords(e.radius, e.theta, e.y);
	}
	setFromCylindricalCoords(e, t, n) {
		return this.x = e * Math.sin(t), this.y = n, this.z = e * Math.cos(t), this;
	}
	setFromMatrixPosition(e) {
		let t = e.elements;
		return this.x = t[12], this.y = t[13], this.z = t[14], this;
	}
	setFromMatrixScale(e) {
		let t = this.setFromMatrixColumn(e, 0).length(), n = this.setFromMatrixColumn(e, 1).length(), r = this.setFromMatrixColumn(e, 2).length();
		return this.x = t, this.y = n, this.z = r, this;
	}
	setFromMatrixColumn(e, t) {
		return this.fromArray(e.elements, t * 4);
	}
	setFromMatrix3Column(e, t) {
		return this.fromArray(e.elements, t * 3);
	}
	setFromEuler(e) {
		return this.x = e._x, this.y = e._y, this.z = e._z, this;
	}
	setFromColor(e) {
		return this.x = e.r, this.y = e.g, this.z = e.b, this;
	}
	equals(e) {
		return e.x === this.x && e.y === this.y && e.z === this.z;
	}
	fromArray(e, t = 0) {
		return this.x = e[t], this.y = e[t + 1], this.z = e[t + 2], this;
	}
	toArray(e = [], t = 0) {
		return e[t] = this.x, e[t + 1] = this.y, e[t + 2] = this.z, e;
	}
	fromBufferAttribute(e, t) {
		return this.x = e.getX(t), this.y = e.getY(t), this.z = e.getZ(t), this;
	}
	random() {
		return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this;
	}
	randomDirection() {
		let e = Math.random() * Math.PI * 2, t = Math.random() * 2 - 1, n = Math.sqrt(1 - t * t);
		return this.x = n * Math.cos(e), this.y = t, this.z = n * Math.sin(e), this;
	}
	*[Symbol.iterator]() {
		yield this.x, yield this.y, yield this.z;
	}
}, eo = /*@__PURE__*/ new J(), to = /*@__PURE__*/ new $a(), Y = class {
	static {
		this.prototype.isMatrix3 = !0;
	}
	constructor(e, t, n, r, i, a, o, s, c) {
		this.elements = [
			1,
			0,
			0,
			0,
			1,
			0,
			0,
			0,
			1
		], e !== void 0 && this.set(e, t, n, r, i, a, o, s, c);
	}
	set(e, t, n, r, i, a, o, s, c) {
		let l = this.elements;
		return l[0] = e, l[1] = r, l[2] = o, l[3] = t, l[4] = i, l[5] = s, l[6] = n, l[7] = a, l[8] = c, this;
	}
	identity() {
		return this.set(1, 0, 0, 0, 1, 0, 0, 0, 1), this;
	}
	copy(e) {
		let t = this.elements, n = e.elements;
		return t[0] = n[0], t[1] = n[1], t[2] = n[2], t[3] = n[3], t[4] = n[4], t[5] = n[5], t[6] = n[6], t[7] = n[7], t[8] = n[8], this;
	}
	extractBasis(e, t, n) {
		return e.setFromMatrix3Column(this, 0), t.setFromMatrix3Column(this, 1), n.setFromMatrix3Column(this, 2), this;
	}
	setFromMatrix4(e) {
		let t = e.elements;
		return this.set(t[0], t[4], t[8], t[1], t[5], t[9], t[2], t[6], t[10]), this;
	}
	multiply(e) {
		return this.multiplyMatrices(this, e);
	}
	premultiply(e) {
		return this.multiplyMatrices(e, this);
	}
	multiplyMatrices(e, t) {
		let n = e.elements, r = t.elements, i = this.elements, a = n[0], o = n[3], s = n[6], c = n[1], l = n[4], u = n[7], d = n[2], f = n[5], p = n[8], m = r[0], h = r[3], g = r[6], _ = r[1], v = r[4], y = r[7], b = r[2], x = r[5], S = r[8];
		return i[0] = a * m + o * _ + s * b, i[3] = a * h + o * v + s * x, i[6] = a * g + o * y + s * S, i[1] = c * m + l * _ + u * b, i[4] = c * h + l * v + u * x, i[7] = c * g + l * y + u * S, i[2] = d * m + f * _ + p * b, i[5] = d * h + f * v + p * x, i[8] = d * g + f * y + p * S, this;
	}
	multiplyScalar(e) {
		let t = this.elements;
		return t[0] *= e, t[3] *= e, t[6] *= e, t[1] *= e, t[4] *= e, t[7] *= e, t[2] *= e, t[5] *= e, t[8] *= e, this;
	}
	determinant() {
		let e = this.elements, t = e[0], n = e[1], r = e[2], i = e[3], a = e[4], o = e[5], s = e[6], c = e[7], l = e[8];
		return t * a * l - t * o * c - n * i * l + n * o * s + r * i * c - r * a * s;
	}
	invert() {
		let e = this.elements, t = e[0], n = e[1], r = e[2], i = e[3], a = e[4], o = e[5], s = e[6], c = e[7], l = e[8], u = l * a - o * c, d = o * s - l * i, f = c * i - a * s, p = t * u + n * d + r * f;
		if (p === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
		let m = 1 / p;
		return e[0] = u * m, e[1] = (r * c - l * n) * m, e[2] = (o * n - r * a) * m, e[3] = d * m, e[4] = (l * t - r * s) * m, e[5] = (r * i - o * t) * m, e[6] = f * m, e[7] = (n * s - c * t) * m, e[8] = (a * t - n * i) * m, this;
	}
	transpose() {
		let e, t = this.elements;
		return e = t[1], t[1] = t[3], t[3] = e, e = t[2], t[2] = t[6], t[6] = e, e = t[5], t[5] = t[7], t[7] = e, this;
	}
	getNormalMatrix(e) {
		return this.setFromMatrix4(e).invert().transpose();
	}
	transposeIntoArray(e) {
		let t = this.elements;
		return e[0] = t[0], e[1] = t[3], e[2] = t[6], e[3] = t[1], e[4] = t[4], e[5] = t[7], e[6] = t[2], e[7] = t[5], e[8] = t[8], this;
	}
	setUvTransform(e, t, n, r, i, a, o) {
		let s = Math.cos(i), c = Math.sin(i);
		return this.set(n * s, n * c, -n * (s * a + c * o) + a + e, -r * c, r * s, -r * (-c * a + s * o) + o + t, 0, 0, 1), this;
	}
	scale(e, t) {
		return za("Matrix3: .scale() is deprecated. Use .makeScale() instead."), this.premultiply(no.makeScale(e, t)), this;
	}
	rotate(e) {
		return za("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."), this.premultiply(no.makeRotation(-e)), this;
	}
	translate(e, t) {
		return za("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."), this.premultiply(no.makeTranslation(e, t)), this;
	}
	makeTranslation(e, t) {
		return e.isVector2 ? this.set(1, 0, e.x, 0, 1, e.y, 0, 0, 1) : this.set(1, 0, e, 0, 1, t, 0, 0, 1), this;
	}
	makeRotation(e) {
		let t = Math.cos(e), n = Math.sin(e);
		return this.set(t, -n, 0, n, t, 0, 0, 0, 1), this;
	}
	makeScale(e, t) {
		return this.set(e, 0, 0, 0, t, 0, 0, 0, 1), this;
	}
	equals(e) {
		let t = this.elements, n = e.elements;
		for (let e = 0; e < 9; e++) if (t[e] !== n[e]) return !1;
		return !0;
	}
	fromArray(e, t = 0) {
		for (let n = 0; n < 9; n++) this.elements[n] = e[n + t];
		return this;
	}
	toArray(e = [], t = 0) {
		let n = this.elements;
		return e[t] = n[0], e[t + 1] = n[1], e[t + 2] = n[2], e[t + 3] = n[3], e[t + 4] = n[4], e[t + 5] = n[5], e[t + 6] = n[6], e[t + 7] = n[7], e[t + 8] = n[8], e;
	}
	clone() {
		return new this.constructor().fromArray(this.elements);
	}
}, no = /*@__PURE__*/ new Y(), ro = /*@__PURE__*/ new Y().set(.4123908, .3575843, .1804808, .212639, .7151687, .0721923, .0193308, .1191948, .9505322), io = /*@__PURE__*/ new Y().set(3.2409699, -1.5373832, -.4986108, -.9692436, 1.8759675, .0415551, .0556301, -.203977, 1.0569715);
function ao() {
	let e = {
		enabled: !0,
		workingColorSpace: Ca,
		spaces: {},
		convert: function(e, t, n) {
			return this.enabled === !1 || t === n || !t || !n ? e : (this.spaces[t].transfer === "srgb" && (e.r = oo(e.r), e.g = oo(e.g), e.b = oo(e.b)), this.spaces[t].primaries !== this.spaces[n].primaries && (e.applyMatrix3(this.spaces[t].toXYZ), e.applyMatrix3(this.spaces[n].fromXYZ)), this.spaces[n].transfer === "srgb" && (e.r = so(e.r), e.g = so(e.g), e.b = so(e.b)), e);
		},
		workingToColorSpace: function(e, t) {
			return this.convert(e, this.workingColorSpace, t);
		},
		colorSpaceToWorking: function(e, t) {
			return this.convert(e, t, this.workingColorSpace);
		},
		getPrimaries: function(e) {
			return this.spaces[e].primaries;
		},
		getTransfer: function(e) {
			return e === "" ? wa : this.spaces[e].transfer;
		},
		getToneMappingMode: function(e) {
			return this.spaces[e].outputColorSpaceConfig.toneMappingMode || "standard";
		},
		getLuminanceCoefficients: function(e, t = this.workingColorSpace) {
			return e.fromArray(this.spaces[t].luminanceCoefficients);
		},
		define: function(e) {
			Object.assign(this.spaces, e);
		},
		_getMatrix: function(e, t, n) {
			return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ);
		},
		_getDrawingBufferColorSpace: function(e) {
			return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace;
		},
		_getUnpackColorSpace: function(e = this.workingColorSpace) {
			return this.spaces[e].workingColorSpaceConfig.unpackColorSpace;
		}
	}, t = [
		.64,
		.33,
		.3,
		.6,
		.15,
		.06
	], n = [
		.2126,
		.7152,
		.0722
	], r = [.3127, .329];
	return e.define({
		[Ca]: {
			primaries: t,
			whitePoint: r,
			transfer: wa,
			toXYZ: ro,
			fromXYZ: io,
			luminanceCoefficients: n,
			workingColorSpaceConfig: { unpackColorSpace: Sa },
			outputColorSpaceConfig: { drawingBufferColorSpace: Sa }
		},
		[Sa]: {
			primaries: t,
			whitePoint: r,
			transfer: Ta,
			toXYZ: ro,
			fromXYZ: io,
			luminanceCoefficients: n,
			outputColorSpaceConfig: { drawingBufferColorSpace: Sa }
		}
	}), e;
}
var X = /*@__PURE__*/ ao();
function oo(e) {
	return e < .04045 ? e * .0773993808 : (e * .9478672986 + .0521327014) ** 2.4;
}
function so(e) {
	return e < .0031308 ? e * 12.92 : 1.055 * e ** .41666 - .055;
}
var co, lo = class {
	static getDataURL(e, t = "image/png") {
		if (/^data:/i.test(e.src) || typeof HTMLCanvasElement > "u") return e.src;
		let n;
		if (e instanceof HTMLCanvasElement) n = e;
		else {
			co === void 0 && (co = Na("canvas")), co.width = e.width, co.height = e.height;
			let t = co.getContext("2d");
			e instanceof ImageData ? t.putImageData(e, 0, 0) : t.drawImage(e, 0, 0, e.width, e.height), n = co;
		}
		return n.toDataURL(t);
	}
	static sRGBToLinear(e) {
		if (typeof HTMLImageElement < "u" && e instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && e instanceof ImageBitmap) {
			let t = Na("canvas");
			t.width = e.width, t.height = e.height;
			let n = t.getContext("2d");
			n.drawImage(e, 0, 0, e.width, e.height);
			let r = n.getImageData(0, 0, e.width, e.height), i = r.data;
			for (let e = 0; e < i.length; e++) i[e] = oo(i[e] / 255) * 255;
			return n.putImageData(r, 0, 0), t;
		} else if (e.data) {
			let t = e.data.slice(0);
			for (let e = 0; e < t.length; e++) t instanceof Uint8Array || t instanceof Uint8ClampedArray ? t[e] = Math.floor(oo(t[e] / 255) * 255) : t[e] = oo(t[e]);
			return {
				data: t,
				width: e.width,
				height: e.height
			};
		} else return W("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."), e;
	}
}, uo = 0, fo = class {
	constructor(e = null) {
		this.isTextureSource = !0, Object.defineProperty(this, "id", { value: uo++ }), this.uuid = Ka(), this.data = e, this.dataReady = !0, this.version = 0;
	}
	getSize(e) {
		let t = this.data;
		return typeof HTMLVideoElement < "u" && t instanceof HTMLVideoElement ? e.set(t.videoWidth, t.videoHeight, 0) : typeof VideoFrame < "u" && t instanceof VideoFrame ? e.set(t.displayWidth, t.displayHeight, 0) : t === null ? e.set(0, 0, 0) : e.set(t.width || 0, t.height || 0, t.depth || 0), e;
	}
	set needsUpdate(e) {
		e === !0 && this.version++;
	}
	toJSON(e) {
		let t = e === void 0 || typeof e == "string";
		if (!t && e.images[this.uuid] !== void 0) return e.images[this.uuid];
		let n = {
			uuid: this.uuid,
			url: ""
		}, r = this.data;
		if (r !== null) {
			let e;
			if (Array.isArray(r)) {
				e = [];
				for (let t = 0, n = r.length; t < n; t++) r[t].isDataTexture ? e.push(po(r[t].image)) : e.push(po(r[t]));
			} else e = po(r);
			n.url = e;
		}
		return t || (e.images[this.uuid] = n), n;
	}
};
function po(e) {
	return typeof HTMLImageElement < "u" && e instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && e instanceof ImageBitmap ? lo.getDataURL(e) : e.data ? {
		data: Array.from(e.data),
		width: e.width,
		height: e.height,
		type: e.data.constructor.name
	} : (W("Texture: Unable to serialize Texture."), {});
}
var mo = 0, ho = /*@__PURE__*/ new J(), go = class e extends Ha {
	constructor(t = e.DEFAULT_IMAGE, n = e.DEFAULT_MAPPING, r = ti, i = ti, a = oi, o = ci, s = wi, c = li, l = e.DEFAULT_ANISOTROPY, u = "") {
		super(), this.isTexture = !0, Object.defineProperty(this, "id", { value: mo++ }), this.uuid = Ka(), this.name = "", this.source = new fo(t), this.mipmaps = [], this.mapping = n, this.channel = 0, this.wrapS = r, this.wrapT = i, this.magFilter = a, this.minFilter = o, this.anisotropy = l, this.format = s, this.internalFormat = null, this.type = c, this.offset = new q(0, 0), this.repeat = new q(1, 1), this.center = new q(0, 0), this.rotation = 0, this.matrixAutoUpdate = !0, this.matrix = new Y(), this.generateMipmaps = !0, this.mipmapsAutoUpdate = !0, this.premultiplyAlpha = !1, this.flipY = !0, this.unpackAlignment = 4, this.colorSpace = u, this.userData = {}, this.updateRanges = [], this.version = 0, this.onUpdate = null, this.renderTarget = null, this.isRenderTargetTexture = !1, this.isArrayTexture = !!(t && t.depth && t.depth > 1), this.pmremVersion = 0, this.isPMREMTexture = !1, this.normalized = !1;
	}
	get width() {
		return this.source.getSize(ho).x;
	}
	get height() {
		return this.source.getSize(ho).y;
	}
	get depth() {
		return this.source.getSize(ho).z;
	}
	get image() {
		return this.source.data;
	}
	set image(e) {
		this.source.data = e;
	}
	updateMatrix() {
		this.matrix.setUvTransform(this.offset.x, this.offset.y, this.repeat.x, this.repeat.y, this.rotation, this.center.x, this.center.y);
	}
	addUpdateRange(e, t) {
		this.updateRanges.push({
			start: e,
			count: t
		});
	}
	clearUpdateRanges() {
		this.updateRanges.length = 0;
	}
	clone() {
		return new this.constructor().copy(this);
	}
	copy(e) {
		return this.name = e.name, this.source = e.source, this.mipmaps = e.mipmaps.slice(0), this.mapping = e.mapping, this.channel = e.channel, this.wrapS = e.wrapS, this.wrapT = e.wrapT, this.magFilter = e.magFilter, this.minFilter = e.minFilter, this.anisotropy = e.anisotropy, this.format = e.format, this.internalFormat = e.internalFormat, this.type = e.type, this.normalized = e.normalized, this.offset.copy(e.offset), this.repeat.copy(e.repeat), this.center.copy(e.center), this.rotation = e.rotation, this.matrixAutoUpdate = e.matrixAutoUpdate, this.matrix.copy(e.matrix), this.generateMipmaps = e.generateMipmaps, this.mipmapsAutoUpdate = e.mipmapsAutoUpdate, this.premultiplyAlpha = e.premultiplyAlpha, this.flipY = e.flipY, this.unpackAlignment = e.unpackAlignment, this.colorSpace = e.colorSpace, this.renderTarget = e.renderTarget, this.isRenderTargetTexture = e.isRenderTargetTexture, this.isPMREMTexture = e.isPMREMTexture, this.isArrayTexture = e.isArrayTexture, this.userData = JSON.parse(JSON.stringify(e.userData)), this.needsUpdate = !0, this;
	}
	setValues(e) {
		for (let t in e) {
			let n = e[t];
			if (n === void 0) {
				W(`Texture.setValues(): parameter '${t}' has value of undefined.`);
				continue;
			}
			let r = this[t];
			if (r === void 0) {
				W(`Texture.setValues(): property '${t}' does not exist.`);
				continue;
			}
			r && n && r.isVector2 && n.isVector2 || r && n && r.isVector3 && n.isVector3 || r && n && r.isMatrix3 && n.isMatrix3 ? r.copy(n) : this[t] = n;
		}
	}
	toJSON(e) {
		let t = e === void 0 || typeof e == "string";
		if (!t && e.textures[this.uuid] !== void 0) return e.textures[this.uuid];
		let n = {
			metadata: {
				version: 4.7,
				type: "Texture",
				generator: "Texture.toJSON"
			},
			uuid: this.uuid,
			name: this.name,
			image: this.source.toJSON(e).uuid,
			mapping: this.mapping,
			channel: this.channel,
			repeat: [this.repeat.x, this.repeat.y],
			offset: [this.offset.x, this.offset.y],
			center: [this.center.x, this.center.y],
			rotation: this.rotation,
			wrap: [this.wrapS, this.wrapT],
			format: this.format,
			internalFormat: this.internalFormat,
			type: this.type,
			normalized: this.normalized,
			colorSpace: this.colorSpace,
			minFilter: this.minFilter,
			magFilter: this.magFilter,
			anisotropy: this.anisotropy,
			flipY: this.flipY,
			generateMipmaps: this.generateMipmaps,
			mipmapsAutoUpdate: this.mipmapsAutoUpdate,
			premultiplyAlpha: this.premultiplyAlpha,
			unpackAlignment: this.unpackAlignment
		};
		return Object.keys(this.userData).length > 0 && (n.userData = this.userData), t || (e.textures[this.uuid] = n), n;
	}
	dispose() {
		this.dispatchEvent({ type: "dispose" });
	}
	transformUv(e) {
		if (this.mapping !== 300) return e;
		if (e.applyMatrix3(this.matrix), e.x < 0 || e.x > 1) switch (this.wrapS) {
			case ei:
				e.x -= Math.floor(e.x);
				break;
			case ti:
				e.x = e.x < 0 ? 0 : 1;
				break;
			case ni:
				Math.abs(Math.floor(e.x) % 2) === 1 ? e.x = Math.ceil(e.x) - e.x : e.x -= Math.floor(e.x);
				break;
		}
		if (e.y < 0 || e.y > 1) switch (this.wrapT) {
			case ei:
				e.y -= Math.floor(e.y);
				break;
			case ti:
				e.y = e.y < 0 ? 0 : 1;
				break;
			case ni:
				Math.abs(Math.floor(e.y) % 2) === 1 ? e.y = Math.ceil(e.y) - e.y : e.y -= Math.floor(e.y);
				break;
		}
		return this.flipY && (e.y = 1 - e.y), e;
	}
	set needsUpdate(e) {
		e === !0 && (this.version++, this.source.needsUpdate = !0);
	}
	set needsPMREMUpdate(e) {
		e === !0 && this.pmremVersion++;
	}
};
go.DEFAULT_IMAGE = null, go.DEFAULT_MAPPING = 300, go.DEFAULT_ANISOTROPY = 1;
var _o = class {
	static {
		this.prototype.isVector4 = !0;
	}
	constructor(e = 0, t = 0, n = 0, r = 1) {
		this.x = e, this.y = t, this.z = n, this.w = r;
	}
	get width() {
		return this.z;
	}
	set width(e) {
		this.z = e;
	}
	get height() {
		return this.w;
	}
	set height(e) {
		this.w = e;
	}
	set(e, t, n, r) {
		return this.x = e, this.y = t, this.z = n, this.w = r, this;
	}
	setScalar(e) {
		return this.x = e, this.y = e, this.z = e, this.w = e, this;
	}
	setX(e) {
		return this.x = e, this;
	}
	setY(e) {
		return this.y = e, this;
	}
	setZ(e) {
		return this.z = e, this;
	}
	setW(e) {
		return this.w = e, this;
	}
	setComponent(e, t) {
		switch (e) {
			case 0:
				this.x = t;
				break;
			case 1:
				this.y = t;
				break;
			case 2:
				this.z = t;
				break;
			case 3:
				this.w = t;
				break;
			default: throw Error("THREE.Vector4: index is out of range: " + e);
		}
		return this;
	}
	getComponent(e) {
		switch (e) {
			case 0: return this.x;
			case 1: return this.y;
			case 2: return this.z;
			case 3: return this.w;
			default: throw Error("THREE.Vector4: index is out of range: " + e);
		}
	}
	clone() {
		return new this.constructor(this.x, this.y, this.z, this.w);
	}
	copy(e) {
		return this.x = e.x, this.y = e.y, this.z = e.z, this.w = e.w === void 0 ? 1 : e.w, this;
	}
	add(e) {
		return this.x += e.x, this.y += e.y, this.z += e.z, this.w += e.w, this;
	}
	addScalar(e) {
		return this.x += e, this.y += e, this.z += e, this.w += e, this;
	}
	addVectors(e, t) {
		return this.x = e.x + t.x, this.y = e.y + t.y, this.z = e.z + t.z, this.w = e.w + t.w, this;
	}
	addScaledVector(e, t) {
		return this.x += e.x * t, this.y += e.y * t, this.z += e.z * t, this.w += e.w * t, this;
	}
	sub(e) {
		return this.x -= e.x, this.y -= e.y, this.z -= e.z, this.w -= e.w, this;
	}
	subScalar(e) {
		return this.x -= e, this.y -= e, this.z -= e, this.w -= e, this;
	}
	subVectors(e, t) {
		return this.x = e.x - t.x, this.y = e.y - t.y, this.z = e.z - t.z, this.w = e.w - t.w, this;
	}
	multiply(e) {
		return this.x *= e.x, this.y *= e.y, this.z *= e.z, this.w *= e.w, this;
	}
	multiplyScalar(e) {
		return this.x *= e, this.y *= e, this.z *= e, this.w *= e, this;
	}
	applyMatrix4(e) {
		let t = this.x, n = this.y, r = this.z, i = this.w, a = e.elements;
		return this.x = a[0] * t + a[4] * n + a[8] * r + a[12] * i, this.y = a[1] * t + a[5] * n + a[9] * r + a[13] * i, this.z = a[2] * t + a[6] * n + a[10] * r + a[14] * i, this.w = a[3] * t + a[7] * n + a[11] * r + a[15] * i, this;
	}
	divide(e) {
		return this.x /= e.x, this.y /= e.y, this.z /= e.z, this.w /= e.w, this;
	}
	divideScalar(e) {
		return this.multiplyScalar(1 / e);
	}
	setAxisAngleFromQuaternion(e) {
		this.w = 2 * Math.acos(e.w);
		let t = Math.sqrt(1 - e.w * e.w);
		return t < 1e-4 ? (this.x = 1, this.y = 0, this.z = 0) : (this.x = e.x / t, this.y = e.y / t, this.z = e.z / t), this;
	}
	setAxisAngleFromRotationMatrix(e) {
		let t, n, r, i, a = .01, o = .1, s = e.elements, c = s[0], l = s[4], u = s[8], d = s[1], f = s[5], p = s[9], m = s[2], h = s[6], g = s[10];
		if (Math.abs(l - d) < a && Math.abs(u - m) < a && Math.abs(p - h) < a) {
			if (Math.abs(l + d) < o && Math.abs(u + m) < o && Math.abs(p + h) < o && Math.abs(c + f + g - 3) < o) return this.set(1, 0, 0, 0), this;
			t = Math.PI;
			let e = (c + 1) / 2, s = (f + 1) / 2, _ = (g + 1) / 2, v = (l + d) / 4, y = (u + m) / 4, b = (p + h) / 4;
			return e > s && e > _ ? e < a ? (n = 0, r = .707106781, i = .707106781) : (n = Math.sqrt(e), r = v / n, i = y / n) : s > _ ? s < a ? (n = .707106781, r = 0, i = .707106781) : (r = Math.sqrt(s), n = v / r, i = b / r) : _ < a ? (n = .707106781, r = .707106781, i = 0) : (i = Math.sqrt(_), n = y / i, r = b / i), this.set(n, r, i, t), this;
		}
		let _ = Math.sqrt((h - p) * (h - p) + (u - m) * (u - m) + (d - l) * (d - l));
		return Math.abs(_) < .001 && (_ = 1), this.x = (h - p) / _, this.y = (u - m) / _, this.z = (d - l) / _, this.w = Math.acos((c + f + g - 1) / 2), this;
	}
	setFromMatrixPosition(e) {
		let t = e.elements;
		return this.x = t[12], this.y = t[13], this.z = t[14], this.w = t[15], this;
	}
	min(e) {
		return this.x = Math.min(this.x, e.x), this.y = Math.min(this.y, e.y), this.z = Math.min(this.z, e.z), this.w = Math.min(this.w, e.w), this;
	}
	max(e) {
		return this.x = Math.max(this.x, e.x), this.y = Math.max(this.y, e.y), this.z = Math.max(this.z, e.z), this.w = Math.max(this.w, e.w), this;
	}
	clamp(e, t) {
		return this.x = K(this.x, e.x, t.x), this.y = K(this.y, e.y, t.y), this.z = K(this.z, e.z, t.z), this.w = K(this.w, e.w, t.w), this;
	}
	clampScalar(e, t) {
		return this.x = K(this.x, e, t), this.y = K(this.y, e, t), this.z = K(this.z, e, t), this.w = K(this.w, e, t), this;
	}
	clampLength(e, t) {
		let n = this.length();
		return this.divideScalar(n || 1).multiplyScalar(K(n, e, t));
	}
	floor() {
		return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this.w = Math.floor(this.w), this;
	}
	ceil() {
		return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this.w = Math.ceil(this.w), this;
	}
	round() {
		return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this.w = Math.round(this.w), this;
	}
	roundToZero() {
		return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this.w = Math.trunc(this.w), this;
	}
	negate() {
		return this.x = -this.x, this.y = -this.y, this.z = -this.z, this.w = -this.w, this;
	}
	dot(e) {
		return this.x * e.x + this.y * e.y + this.z * e.z + this.w * e.w;
	}
	lengthSq() {
		return this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w;
	}
	length() {
		return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);
	}
	manhattanLength() {
		return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z) + Math.abs(this.w);
	}
	normalize() {
		return this.divideScalar(this.length() || 1);
	}
	setLength(e) {
		return this.normalize().multiplyScalar(e);
	}
	lerp(e, t) {
		return this.x += (e.x - this.x) * t, this.y += (e.y - this.y) * t, this.z += (e.z - this.z) * t, this.w += (e.w - this.w) * t, this;
	}
	lerpVectors(e, t, n) {
		return this.x = e.x + (t.x - e.x) * n, this.y = e.y + (t.y - e.y) * n, this.z = e.z + (t.z - e.z) * n, this.w = e.w + (t.w - e.w) * n, this;
	}
	equals(e) {
		return e.x === this.x && e.y === this.y && e.z === this.z && e.w === this.w;
	}
	fromArray(e, t = 0) {
		return this.x = e[t], this.y = e[t + 1], this.z = e[t + 2], this.w = e[t + 3], this;
	}
	toArray(e = [], t = 0) {
		return e[t] = this.x, e[t + 1] = this.y, e[t + 2] = this.z, e[t + 3] = this.w, e;
	}
	fromBufferAttribute(e, t) {
		return this.x = e.getX(t), this.y = e.getY(t), this.z = e.getZ(t), this.w = e.getW(t), this;
	}
	random() {
		return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this.w = Math.random(), this;
	}
	*[Symbol.iterator]() {
		yield this.x, yield this.y, yield this.z, yield this.w;
	}
}, vo = class extends Ha {
	constructor(e = 1, t = 1, n = {}) {
		super(), n = Object.assign({
			generateMipmaps: !1,
			internalFormat: null,
			minFilter: oi,
			depthBuffer: !0,
			stencilBuffer: !1,
			resolveColorBuffer: !0,
			resolveDepthBuffer: !0,
			resolveStencilBuffer: !0,
			storeMultisampledColorBuffer: !0,
			storeMultisampledDepthBuffer: !0,
			storeMultisampledStencilBuffer: !0,
			depthTexture: null,
			samples: 0,
			count: 1,
			depth: 1,
			multiview: !1,
			useArrayDepthTexture: !1
		}, n), this.isRenderTarget = !0, this.width = e, this.height = t, this.depth = n.depth, this.scissor = new _o(0, 0, e, t), this.scissorTest = !1, this.viewport = new _o(0, 0, e, t), this.textures = [];
		let r = n.count;
		for (let i = 0; i < r; i++) this.textures[i] = new go({
			width: e,
			height: t,
			depth: n.depth
		}), this.textures[i].isRenderTargetTexture = !0, this.textures[i].renderTarget = this;
		this._setTextureOptions(n), this.depthBuffer = n.depthBuffer, this.stencilBuffer = n.stencilBuffer, this.resolveColorBuffer = n.resolveColorBuffer, this.resolveDepthBuffer = n.resolveDepthBuffer, this.resolveStencilBuffer = n.resolveStencilBuffer, this.storeMultisampledColorBuffer = n.storeMultisampledColorBuffer, this.storeMultisampledDepthBuffer = n.storeMultisampledDepthBuffer, this.storeMultisampledStencilBuffer = n.storeMultisampledStencilBuffer, this._depthTexture = null, this.depthTexture = n.depthTexture, this.samples = n.samples, this.multiview = n.multiview, this.useArrayDepthTexture = n.useArrayDepthTexture;
	}
	_setTextureOptions(e = {}) {
		let t = {
			minFilter: oi,
			generateMipmaps: !1,
			flipY: !1,
			internalFormat: null
		};
		e.mapping !== void 0 && (t.mapping = e.mapping), e.wrapS !== void 0 && (t.wrapS = e.wrapS), e.wrapT !== void 0 && (t.wrapT = e.wrapT), e.wrapR !== void 0 && (t.wrapR = e.wrapR), e.magFilter !== void 0 && (t.magFilter = e.magFilter), e.minFilter !== void 0 && (t.minFilter = e.minFilter), e.format !== void 0 && (t.format = e.format), e.type !== void 0 && (t.type = e.type), e.anisotropy !== void 0 && (t.anisotropy = e.anisotropy), e.colorSpace !== void 0 && (t.colorSpace = e.colorSpace), e.flipY !== void 0 && (t.flipY = e.flipY), e.generateMipmaps !== void 0 && (t.generateMipmaps = e.generateMipmaps), e.mipmapsAutoUpdate !== void 0 && (t.mipmapsAutoUpdate = e.mipmapsAutoUpdate), e.internalFormat !== void 0 && (t.internalFormat = e.internalFormat);
		for (let e = 0; e < this.textures.length; e++) this.textures[e].setValues(t);
	}
	get texture() {
		return this.textures[0];
	}
	set texture(e) {
		this.textures[0] = e;
	}
	set depthTexture(e) {
		this._depthTexture !== null && this._depthTexture.renderTarget === this && (this._depthTexture.renderTarget = null), e !== null && e.renderTarget === null && (e.renderTarget = this), this._depthTexture = e;
	}
	get depthTexture() {
		return this._depthTexture;
	}
	setSize(e, t, n = 1) {
		if (this.width !== e || this.height !== t || this.depth !== n) {
			this.width = e, this.height = t, this.depth = n;
			for (let r = 0, i = this.textures.length; r < i; r++) this.textures[r].image.width = e, this.textures[r].image.height = t, this.textures[r].image.depth = n, this.textures[r].isData3DTexture !== !0 && (this.textures[r].isArrayTexture = this.textures[r].image.depth > 1);
			this.dispose();
		}
		this.viewport.set(0, 0, e, t), this.scissor.set(0, 0, e, t);
	}
	clone() {
		return new this.constructor().copy(this);
	}
	copy(e) {
		this.width = e.width, this.height = e.height, this.depth = e.depth, this.scissor.copy(e.scissor), this.scissorTest = e.scissorTest, this.viewport.copy(e.viewport), this.textures.length = 0;
		for (let t = 0, n = e.textures.length; t < n; t++) {
			this.textures[t] = e.textures[t].clone(), this.textures[t].isRenderTargetTexture = !0, this.textures[t].renderTarget = this;
			let n = Object.assign({}, e.textures[t].image);
			this.textures[t].source = new fo(n);
		}
		if (this.depthBuffer = e.depthBuffer, this.stencilBuffer = e.stencilBuffer, this.resolveColorBuffer = e.resolveColorBuffer, this.resolveDepthBuffer = e.resolveDepthBuffer, this.resolveStencilBuffer = e.resolveStencilBuffer, this.storeMultisampledColorBuffer = e.storeMultisampledColorBuffer, this.storeMultisampledDepthBuffer = e.storeMultisampledDepthBuffer, this.storeMultisampledStencilBuffer = e.storeMultisampledStencilBuffer, e.depthTexture !== null) if (e.depthTexture.renderTarget === e) {
			let t = e.depthTexture.clone();
			t.renderTarget = null, this.depthTexture = t;
		} else this.depthTexture = e.depthTexture;
		else this.depthTexture = null;
		return this.samples = e.samples, this.multiview = e.multiview, this.useArrayDepthTexture = e.useArrayDepthTexture, this;
	}
	dispose() {
		this.dispatchEvent({ type: "dispose" });
	}
}, yo = class extends vo {
	constructor(e = 1, t = 1, n = {}) {
		super(e, t, n), this.isWebGLRenderTarget = !0;
	}
}, bo = class extends go {
	constructor(e = null, t = 1, n = 1, r = 1) {
		super(null), this.isDataArrayTexture = !0, this.image = {
			data: e,
			width: t,
			height: n,
			depth: r
		}, this.magFilter = ri, this.minFilter = ri, this.wrapR = ti, this.generateMipmaps = !1, this.flipY = !1, this.unpackAlignment = 1, this.layerUpdates = /* @__PURE__ */ new Set();
	}
	copy(e) {
		return super.copy(e), this.wrapR = e.wrapR, this;
	}
	addLayerUpdate(e) {
		this.layerUpdates.add(e);
	}
	clearLayerUpdates() {
		this.layerUpdates.clear();
	}
}, xo = class extends go {
	constructor(e = null, t = 1, n = 1, r = 1) {
		super(null), this.isData3DTexture = !0, this.image = {
			data: e,
			width: t,
			height: n,
			depth: r
		}, this.magFilter = ri, this.minFilter = ri, this.wrapR = ti, this.generateMipmaps = !1, this.flipY = !1, this.unpackAlignment = 1;
	}
	copy(e) {
		return super.copy(e), this.wrapR = e.wrapR, this;
	}
}, So = class e {
	static {
		this.prototype.isMatrix4 = !0;
	}
	constructor(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
		this.elements = [
			1,
			0,
			0,
			0,
			0,
			1,
			0,
			0,
			0,
			0,
			1,
			0,
			0,
			0,
			0,
			1
		], e !== void 0 && this.set(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
	}
	set(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
		let g = this.elements;
		return g[0] = e, g[4] = t, g[8] = n, g[12] = r, g[1] = i, g[5] = a, g[9] = o, g[13] = s, g[2] = c, g[6] = l, g[10] = u, g[14] = d, g[3] = f, g[7] = p, g[11] = m, g[15] = h, this;
	}
	identity() {
		return this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
	}
	clone() {
		return new e().fromArray(this.elements);
	}
	copy(e) {
		let t = this.elements, n = e.elements;
		return t[0] = n[0], t[1] = n[1], t[2] = n[2], t[3] = n[3], t[4] = n[4], t[5] = n[5], t[6] = n[6], t[7] = n[7], t[8] = n[8], t[9] = n[9], t[10] = n[10], t[11] = n[11], t[12] = n[12], t[13] = n[13], t[14] = n[14], t[15] = n[15], this;
	}
	copyPosition(e) {
		let t = this.elements, n = e.elements;
		return t[12] = n[12], t[13] = n[13], t[14] = n[14], this;
	}
	setFromMatrix3(e) {
		let t = e.elements;
		return this.set(t[0], t[3], t[6], 0, t[1], t[4], t[7], 0, t[2], t[5], t[8], 0, 0, 0, 0, 1), this;
	}
	extractBasis(e, t, n) {
		return this.determinantAffine() === 0 ? (e.set(1, 0, 0), t.set(0, 1, 0), n.set(0, 0, 1), this) : (e.setFromMatrixColumn(this, 0), t.setFromMatrixColumn(this, 1), n.setFromMatrixColumn(this, 2), this);
	}
	makeBasis(e, t, n) {
		return this.set(e.x, t.x, n.x, 0, e.y, t.y, n.y, 0, e.z, t.z, n.z, 0, 0, 0, 0, 1), this;
	}
	extractRotation(e) {
		if (e.determinantAffine() === 0) return this.identity();
		let t = this.elements, n = e.elements, r = 1 / Co.setFromMatrixColumn(e, 0).length(), i = 1 / Co.setFromMatrixColumn(e, 1).length(), a = 1 / Co.setFromMatrixColumn(e, 2).length();
		return t[0] = n[0] * r, t[1] = n[1] * r, t[2] = n[2] * r, t[3] = 0, t[4] = n[4] * i, t[5] = n[5] * i, t[6] = n[6] * i, t[7] = 0, t[8] = n[8] * a, t[9] = n[9] * a, t[10] = n[10] * a, t[11] = 0, t[12] = 0, t[13] = 0, t[14] = 0, t[15] = 1, this;
	}
	makeRotationFromEuler(e) {
		let t = this.elements, n = e.x, r = e.y, i = e.z, a = Math.cos(n), o = Math.sin(n), s = Math.cos(r), c = Math.sin(r), l = Math.cos(i), u = Math.sin(i);
		if (e.order === "XYZ") {
			let e = a * l, n = a * u, r = o * l, i = o * u;
			t[0] = s * l, t[4] = -s * u, t[8] = c, t[1] = n + r * c, t[5] = e - i * c, t[9] = -o * s, t[2] = i - e * c, t[6] = r + n * c, t[10] = a * s;
		} else if (e.order === "YXZ") {
			let e = s * l, n = s * u, r = c * l, i = c * u;
			t[0] = e + i * o, t[4] = r * o - n, t[8] = a * c, t[1] = a * u, t[5] = a * l, t[9] = -o, t[2] = n * o - r, t[6] = i + e * o, t[10] = a * s;
		} else if (e.order === "ZXY") {
			let e = s * l, n = s * u, r = c * l, i = c * u;
			t[0] = e - i * o, t[4] = -a * u, t[8] = r + n * o, t[1] = n + r * o, t[5] = a * l, t[9] = i - e * o, t[2] = -a * c, t[6] = o, t[10] = a * s;
		} else if (e.order === "ZYX") {
			let e = a * l, n = a * u, r = o * l, i = o * u;
			t[0] = s * l, t[4] = r * c - n, t[8] = e * c + i, t[1] = s * u, t[5] = i * c + e, t[9] = n * c - r, t[2] = -c, t[6] = o * s, t[10] = a * s;
		} else if (e.order === "YZX") {
			let e = a * s, n = a * c, r = o * s, i = o * c;
			t[0] = s * l, t[4] = i - e * u, t[8] = r * u + n, t[1] = u, t[5] = a * l, t[9] = -o * l, t[2] = -c * l, t[6] = n * u + r, t[10] = e - i * u;
		} else if (e.order === "XZY") {
			let e = a * s, n = a * c, r = o * s, i = o * c;
			t[0] = s * l, t[4] = -u, t[8] = c * l, t[1] = e * u + i, t[5] = a * l, t[9] = n * u - r, t[2] = r * u - n, t[6] = o * l, t[10] = i * u + e;
		}
		return t[3] = 0, t[7] = 0, t[11] = 0, t[12] = 0, t[13] = 0, t[14] = 0, t[15] = 1, this;
	}
	makeRotationFromQuaternion(e) {
		return this.compose(To, e, Eo);
	}
	lookAt(e, t, n) {
		let r = this.elements;
		return ko.subVectors(e, t), ko.lengthSq() === 0 && (ko.z = 1), ko.normalize(), Do.crossVectors(n, ko), Do.lengthSq() === 0 && (Math.abs(n.z) === 1 ? ko.x += 1e-4 : ko.z += 1e-4, ko.normalize(), Do.crossVectors(n, ko)), Do.normalize(), Oo.crossVectors(ko, Do), r[0] = Do.x, r[4] = Oo.x, r[8] = ko.x, r[1] = Do.y, r[5] = Oo.y, r[9] = ko.y, r[2] = Do.z, r[6] = Oo.z, r[10] = ko.z, this;
	}
	multiply(e) {
		return this.multiplyMatrices(this, e);
	}
	premultiply(e) {
		return this.multiplyMatrices(e, this);
	}
	multiplyMatrices(e, t) {
		let n = e.elements, r = t.elements, i = this.elements, a = n[0], o = n[4], s = n[8], c = n[12], l = n[1], u = n[5], d = n[9], f = n[13], p = n[2], m = n[6], h = n[10], g = n[14], _ = n[3], v = n[7], y = n[11], b = n[15], x = r[0], S = r[4], C = r[8], w = r[12], T = r[1], E = r[5], D = r[9], O = r[13], k = r[2], A = r[6], j = r[10], M = r[14], N = r[3], ee = r[7], P = r[11], F = r[15];
		return i[0] = a * x + o * T + s * k + c * N, i[4] = a * S + o * E + s * A + c * ee, i[8] = a * C + o * D + s * j + c * P, i[12] = a * w + o * O + s * M + c * F, i[1] = l * x + u * T + d * k + f * N, i[5] = l * S + u * E + d * A + f * ee, i[9] = l * C + u * D + d * j + f * P, i[13] = l * w + u * O + d * M + f * F, i[2] = p * x + m * T + h * k + g * N, i[6] = p * S + m * E + h * A + g * ee, i[10] = p * C + m * D + h * j + g * P, i[14] = p * w + m * O + h * M + g * F, i[3] = _ * x + v * T + y * k + b * N, i[7] = _ * S + v * E + y * A + b * ee, i[11] = _ * C + v * D + y * j + b * P, i[15] = _ * w + v * O + y * M + b * F, this;
	}
	multiplyScalar(e) {
		let t = this.elements;
		return t[0] *= e, t[4] *= e, t[8] *= e, t[12] *= e, t[1] *= e, t[5] *= e, t[9] *= e, t[13] *= e, t[2] *= e, t[6] *= e, t[10] *= e, t[14] *= e, t[3] *= e, t[7] *= e, t[11] *= e, t[15] *= e, this;
	}
	determinant() {
		let e = this.elements, t = e[0], n = e[4], r = e[8], i = e[12], a = e[1], o = e[5], s = e[9], c = e[13], l = e[2], u = e[6], d = e[10], f = e[14], p = e[3], m = e[7], h = e[11], g = e[15], _ = s * f - c * d, v = o * f - c * u, y = o * d - s * u, b = a * f - c * l, x = a * d - s * l, S = a * u - o * l;
		return t * (m * _ - h * v + g * y) - n * (p * _ - h * b + g * x) + r * (p * v - m * b + g * S) - i * (p * y - m * x + h * S);
	}
	determinantAffine() {
		let e = this.elements, t = e[0], n = e[4], r = e[8], i = e[1], a = e[5], o = e[9], s = e[2], c = e[6], l = e[10];
		return t * (a * l - o * c) - n * (i * l - o * s) + r * (i * c - a * s);
	}
	transpose() {
		let e = this.elements, t;
		return t = e[1], e[1] = e[4], e[4] = t, t = e[2], e[2] = e[8], e[8] = t, t = e[6], e[6] = e[9], e[9] = t, t = e[3], e[3] = e[12], e[12] = t, t = e[7], e[7] = e[13], e[13] = t, t = e[11], e[11] = e[14], e[14] = t, this;
	}
	setPosition(e, t, n) {
		let r = this.elements;
		return e.isVector3 ? (r[12] = e.x, r[13] = e.y, r[14] = e.z) : (r[12] = e, r[13] = t, r[14] = n), this;
	}
	invert() {
		let e = this.elements, t = e[0], n = e[1], r = e[2], i = e[3], a = e[4], o = e[5], s = e[6], c = e[7], l = e[8], u = e[9], d = e[10], f = e[11], p = e[12], m = e[13], h = e[14], g = e[15], _ = t * o - n * a, v = t * s - r * a, y = t * c - i * a, b = n * s - r * o, x = n * c - i * o, S = r * c - i * s, C = l * m - u * p, w = l * h - d * p, T = l * g - f * p, E = u * h - d * m, D = u * g - f * m, O = d * g - f * h, k = _ * O - v * D + y * E + b * T - x * w + S * C;
		if (k === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
		let A = 1 / k;
		return e[0] = (o * O - s * D + c * E) * A, e[1] = (r * D - n * O - i * E) * A, e[2] = (m * S - h * x + g * b) * A, e[3] = (d * x - u * S - f * b) * A, e[4] = (s * T - a * O - c * w) * A, e[5] = (t * O - r * T + i * w) * A, e[6] = (h * y - p * S - g * v) * A, e[7] = (l * S - d * y + f * v) * A, e[8] = (a * D - o * T + c * C) * A, e[9] = (n * T - t * D - i * C) * A, e[10] = (p * x - m * y + g * _) * A, e[11] = (u * y - l * x - f * _) * A, e[12] = (o * w - a * E - s * C) * A, e[13] = (t * E - n * w + r * C) * A, e[14] = (m * v - p * b - h * _) * A, e[15] = (l * b - u * v + d * _) * A, this;
	}
	scale(e) {
		let t = this.elements, n = e.x, r = e.y, i = e.z;
		return t[0] *= n, t[4] *= r, t[8] *= i, t[1] *= n, t[5] *= r, t[9] *= i, t[2] *= n, t[6] *= r, t[10] *= i, t[3] *= n, t[7] *= r, t[11] *= i, this;
	}
	getMaxScaleOnAxis() {
		let e = this.elements, t = e[0] * e[0] + e[1] * e[1] + e[2] * e[2], n = e[4] * e[4] + e[5] * e[5] + e[6] * e[6], r = e[8] * e[8] + e[9] * e[9] + e[10] * e[10];
		return Math.sqrt(Math.max(t, n, r));
	}
	makeTranslation(e, t, n) {
		return e.isVector3 ? this.set(1, 0, 0, e.x, 0, 1, 0, e.y, 0, 0, 1, e.z, 0, 0, 0, 1) : this.set(1, 0, 0, e, 0, 1, 0, t, 0, 0, 1, n, 0, 0, 0, 1), this;
	}
	makeRotationX(e) {
		let t = Math.cos(e), n = Math.sin(e);
		return this.set(1, 0, 0, 0, 0, t, -n, 0, 0, n, t, 0, 0, 0, 0, 1), this;
	}
	makeRotationY(e) {
		let t = Math.cos(e), n = Math.sin(e);
		return this.set(t, 0, n, 0, 0, 1, 0, 0, -n, 0, t, 0, 0, 0, 0, 1), this;
	}
	makeRotationZ(e) {
		let t = Math.cos(e), n = Math.sin(e);
		return this.set(t, -n, 0, 0, n, t, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
	}
	makeRotationAxis(e, t) {
		let n = Math.cos(t), r = Math.sin(t), i = 1 - n, a = e.x, o = e.y, s = e.z, c = i * a, l = i * o;
		return this.set(c * a + n, c * o - r * s, c * s + r * o, 0, c * o + r * s, l * o + n, l * s - r * a, 0, c * s - r * o, l * s + r * a, i * s * s + n, 0, 0, 0, 0, 1), this;
	}
	makeScale(e, t, n) {
		return this.set(e, 0, 0, 0, 0, t, 0, 0, 0, 0, n, 0, 0, 0, 0, 1), this;
	}
	makeShear(e, t, n, r, i, a) {
		return this.set(1, n, i, 0, e, 1, a, 0, t, r, 1, 0, 0, 0, 0, 1), this;
	}
	compose(e, t, n) {
		let r = this.elements, i = t._x, a = t._y, o = t._z, s = t._w, c = i + i, l = a + a, u = o + o, d = i * c, f = i * l, p = i * u, m = a * l, h = a * u, g = o * u, _ = s * c, v = s * l, y = s * u, b = n.x, x = n.y, S = n.z;
		return r[0] = (1 - (m + g)) * b, r[1] = (f + y) * b, r[2] = (p - v) * b, r[3] = 0, r[4] = (f - y) * x, r[5] = (1 - (d + g)) * x, r[6] = (h + _) * x, r[7] = 0, r[8] = (p + v) * S, r[9] = (h - _) * S, r[10] = (1 - (d + m)) * S, r[11] = 0, r[12] = e.x, r[13] = e.y, r[14] = e.z, r[15] = 1, this;
	}
	decompose(e, t, n) {
		let r = this.elements;
		e.x = r[12], e.y = r[13], e.z = r[14];
		let i = this.determinantAffine();
		if (i === 0) return n.set(1, 1, 1), t.identity(), this;
		let a = Co.set(r[0], r[1], r[2]).length(), o = Co.set(r[4], r[5], r[6]).length(), s = Co.set(r[8], r[9], r[10]).length();
		i < 0 && (a = -a), wo.copy(this);
		let c = 1 / a, l = 1 / o, u = 1 / s;
		return wo.elements[0] *= c, wo.elements[1] *= c, wo.elements[2] *= c, wo.elements[4] *= l, wo.elements[5] *= l, wo.elements[6] *= l, wo.elements[8] *= u, wo.elements[9] *= u, wo.elements[10] *= u, t.setFromRotationMatrix(wo), n.x = a, n.y = o, n.z = s, this;
	}
	makePerspective(e, t, n, r, i, a, o = Aa, s = !1) {
		let c = this.elements, l = 2 * i / (t - e), u = 2 * i / (n - r), d = (t + e) / (t - e), f = (n + r) / (n - r), p, m;
		if (s) p = i / (a - i), m = a * i / (a - i);
		else if (o === 2e3) p = -(a + i) / (a - i), m = -2 * a * i / (a - i);
		else if (o === 2001) p = -a / (a - i), m = -a * i / (a - i);
		else throw Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: " + o);
		return c[0] = l, c[4] = 0, c[8] = d, c[12] = 0, c[1] = 0, c[5] = u, c[9] = f, c[13] = 0, c[2] = 0, c[6] = 0, c[10] = p, c[14] = m, c[3] = 0, c[7] = 0, c[11] = -1, c[15] = 0, this;
	}
	makeOrthographic(e, t, n, r, i, a, o = Aa, s = !1) {
		let c = this.elements, l = 2 / (t - e), u = 2 / (n - r), d = -(t + e) / (t - e), f = -(n + r) / (n - r), p, m;
		if (s) p = 1 / (a - i), m = a / (a - i);
		else if (o === 2e3) p = -2 / (a - i), m = -(a + i) / (a - i);
		else if (o === 2001) p = -1 / (a - i), m = -i / (a - i);
		else throw Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: " + o);
		return c[0] = l, c[4] = 0, c[8] = 0, c[12] = d, c[1] = 0, c[5] = u, c[9] = 0, c[13] = f, c[2] = 0, c[6] = 0, c[10] = p, c[14] = m, c[3] = 0, c[7] = 0, c[11] = 0, c[15] = 1, this;
	}
	equals(e) {
		let t = this.elements, n = e.elements;
		for (let e = 0; e < 16; e++) if (t[e] !== n[e]) return !1;
		return !0;
	}
	fromArray(e, t = 0) {
		for (let n = 0; n < 16; n++) this.elements[n] = e[n + t];
		return this;
	}
	toArray(e = [], t = 0) {
		let n = this.elements;
		return e[t] = n[0], e[t + 1] = n[1], e[t + 2] = n[2], e[t + 3] = n[3], e[t + 4] = n[4], e[t + 5] = n[5], e[t + 6] = n[6], e[t + 7] = n[7], e[t + 8] = n[8], e[t + 9] = n[9], e[t + 10] = n[10], e[t + 11] = n[11], e[t + 12] = n[12], e[t + 13] = n[13], e[t + 14] = n[14], e[t + 15] = n[15], e;
	}
}, Co = /*@__PURE__*/ new J(), wo = /*@__PURE__*/ new So(), To = /*@__PURE__*/ new J(0, 0, 0), Eo = /*@__PURE__*/ new J(1, 1, 1), Do = /*@__PURE__*/ new J(), Oo = /*@__PURE__*/ new J(), ko = /*@__PURE__*/ new J(), Ao = /*@__PURE__*/ new So(), jo = /*@__PURE__*/ new $a(), Mo = class e {
	constructor(t = 0, n = 0, r = 0, i = e.DEFAULT_ORDER) {
		this.isEuler = !0, this._x = t, this._y = n, this._z = r, this._order = i;
	}
	get x() {
		return this._x;
	}
	set x(e) {
		this._x = e, this._onChangeCallback();
	}
	get y() {
		return this._y;
	}
	set y(e) {
		this._y = e, this._onChangeCallback();
	}
	get z() {
		return this._z;
	}
	set z(e) {
		this._z = e, this._onChangeCallback();
	}
	get order() {
		return this._order;
	}
	set order(e) {
		this._order = e, this._onChangeCallback();
	}
	set(e, t, n, r = this._order) {
		return this._x = e, this._y = t, this._z = n, this._order = r, this._onChangeCallback(), this;
	}
	clone() {
		return new this.constructor(this._x, this._y, this._z, this._order);
	}
	copy(e) {
		return this._x = e._x, this._y = e._y, this._z = e._z, this._order = e._order, this._onChangeCallback(), this;
	}
	setFromRotationMatrix(e, t = this._order, n = !0) {
		let r = e.elements, i = r[0], a = r[4], o = r[8], s = r[1], c = r[5], l = r[9], u = r[2], d = r[6], f = r[10];
		switch (t) {
			case "XYZ":
				this._y = Math.asin(K(o, -1, 1)), Math.abs(o) < .9999999 ? (this._x = Math.atan2(-l, f), this._z = Math.atan2(-a, i)) : (this._x = Math.atan2(d, c), this._z = 0);
				break;
			case "YXZ":
				this._x = Math.asin(-K(l, -1, 1)), Math.abs(l) < .9999999 ? (this._y = Math.atan2(o, f), this._z = Math.atan2(s, c)) : (this._y = Math.atan2(-u, i), this._z = 0);
				break;
			case "ZXY":
				this._x = Math.asin(K(d, -1, 1)), Math.abs(d) < .9999999 ? (this._y = Math.atan2(-u, f), this._z = Math.atan2(-a, c)) : (this._y = 0, this._z = Math.atan2(s, i));
				break;
			case "ZYX":
				this._y = Math.asin(-K(u, -1, 1)), Math.abs(u) < .9999999 ? (this._x = Math.atan2(d, f), this._z = Math.atan2(s, i)) : (this._x = 0, this._z = Math.atan2(-a, c));
				break;
			case "YZX":
				this._z = Math.asin(K(s, -1, 1)), Math.abs(s) < .9999999 ? (this._x = Math.atan2(-l, c), this._y = Math.atan2(-u, i)) : (this._x = 0, this._y = Math.atan2(o, f));
				break;
			case "XZY":
				this._z = Math.asin(-K(a, -1, 1)), Math.abs(a) < .9999999 ? (this._x = Math.atan2(d, c), this._y = Math.atan2(o, i)) : (this._x = Math.atan2(-l, f), this._y = 0);
				break;
			default: W("Euler: .setFromRotationMatrix() encountered an unknown order: " + t);
		}
		return this._order = t, n === !0 && this._onChangeCallback(), this;
	}
	setFromQuaternion(e, t, n) {
		return Ao.makeRotationFromQuaternion(e), this.setFromRotationMatrix(Ao, t, n);
	}
	setFromVector3(e, t = this._order) {
		return this.set(e.x, e.y, e.z, t);
	}
	reorder(e) {
		return jo.setFromEuler(this), this.setFromQuaternion(jo, e);
	}
	equals(e) {
		return e._x === this._x && e._y === this._y && e._z === this._z && e._order === this._order;
	}
	fromArray(e) {
		return this._x = e[0], this._y = e[1], this._z = e[2], e[3] !== void 0 && (this._order = e[3]), this._onChangeCallback(), this;
	}
	toArray(e = [], t = 0) {
		return e[t] = this._x, e[t + 1] = this._y, e[t + 2] = this._z, e[t + 3] = this._order, e;
	}
	_onChange(e) {
		return this._onChangeCallback = e, this;
	}
	_onChangeCallback() {}
	*[Symbol.iterator]() {
		yield this._x, yield this._y, yield this._z, yield this._order;
	}
};
Mo.DEFAULT_ORDER = "XYZ";
var No = class {
	constructor() {
		this.mask = 1;
	}
	set(e) {
		this.mask = (1 << e | 0) >>> 0;
	}
	enable(e) {
		this.mask |= 1 << e | 0;
	}
	enableAll() {
		this.mask = -1;
	}
	toggle(e) {
		this.mask ^= 1 << e | 0;
	}
	disable(e) {
		this.mask &= ~(1 << e | 0);
	}
	disableAll() {
		this.mask = 0;
	}
	test(e) {
		return (this.mask & e.mask) !== 0;
	}
	isEnabled(e) {
		return (this.mask & (1 << e | 0)) != 0;
	}
}, Po = 0, Fo = /*@__PURE__*/ new J(), Io = /*@__PURE__*/ new $a(), Lo = /*@__PURE__*/ new So(), Ro = /*@__PURE__*/ new J(), zo = /*@__PURE__*/ new J(), Bo = /*@__PURE__*/ new J(), Vo = /*@__PURE__*/ new $a(), Ho = /*@__PURE__*/ new J(1, 0, 0), Uo = /*@__PURE__*/ new J(0, 1, 0), Wo = /*@__PURE__*/ new J(0, 0, 1), Go = { type: "added" }, Ko = { type: "removed" }, qo = {
	type: "childadded",
	child: null
}, Jo = {
	type: "childremoved",
	child: null
}, Yo = class e extends Ha {
	constructor() {
		super(), this.isObject3D = !0, Object.defineProperty(this, "id", { value: Po++ }), this.uuid = Ka(), this.name = "", this.type = "Object3D", this.parent = null, this.children = [], this.up = e.DEFAULT_UP.clone();
		let t = new J(), n = new Mo(), r = new $a(), i = new J(1, 1, 1);
		function a() {
			r.setFromEuler(n, !1);
		}
		function o() {
			n.setFromQuaternion(r, void 0, !1);
		}
		n._onChange(a), r._onChange(o), Object.defineProperties(this, {
			position: {
				configurable: !0,
				enumerable: !0,
				value: t
			},
			rotation: {
				configurable: !0,
				enumerable: !0,
				value: n
			},
			quaternion: {
				configurable: !0,
				enumerable: !0,
				value: r
			},
			scale: {
				configurable: !0,
				enumerable: !0,
				value: i
			},
			modelViewMatrix: { value: new So() },
			normalMatrix: { value: new Y() }
		}), this.matrix = new So(), this.matrixWorld = new So(), this.matrixAutoUpdate = e.DEFAULT_MATRIX_AUTO_UPDATE, this.matrixWorldAutoUpdate = e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE, this.matrixWorldNeedsUpdate = !1, this.layers = new No(), this.visible = !0, this.castShadow = !1, this.receiveShadow = !1, this.frustumCulled = !0, this.renderOrder = 0, this.animations = [], this.customDepthMaterial = void 0, this.customDistanceMaterial = void 0, this.static = !1, this.userData = {}, this.pivot = null;
	}
	onBeforeShadow() {}
	onAfterShadow() {}
	onBeforeRender() {}
	onAfterRender() {}
	applyMatrix4(e) {
		this.matrixAutoUpdate && this.updateMatrix(), this.matrix.premultiply(e), this.matrix.decompose(this.position, this.quaternion, this.scale), this.pivot !== null && this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot);
	}
	applyQuaternion(e) {
		return this.quaternion.premultiply(e), this;
	}
	setRotationFromAxisAngle(e, t) {
		this.quaternion.setFromAxisAngle(e, t);
	}
	setRotationFromEuler(e) {
		this.quaternion.setFromEuler(e, !0);
	}
	setRotationFromMatrix(e) {
		this.quaternion.setFromRotationMatrix(e);
	}
	setRotationFromQuaternion(e) {
		this.quaternion.copy(e);
	}
	rotateOnAxis(e, t) {
		return Io.setFromAxisAngle(e, t), this.quaternion.multiply(Io), this;
	}
	rotateOnWorldAxis(e, t) {
		return Io.setFromAxisAngle(e, t), this.quaternion.premultiply(Io), this;
	}
	rotateX(e) {
		return this.rotateOnAxis(Ho, e);
	}
	rotateY(e) {
		return this.rotateOnAxis(Uo, e);
	}
	rotateZ(e) {
		return this.rotateOnAxis(Wo, e);
	}
	translateOnAxis(e, t) {
		return Fo.copy(e).applyQuaternion(this.quaternion), this.position.add(Fo.multiplyScalar(t)), this;
	}
	translateX(e) {
		return this.translateOnAxis(Ho, e);
	}
	translateY(e) {
		return this.translateOnAxis(Uo, e);
	}
	translateZ(e) {
		return this.translateOnAxis(Wo, e);
	}
	localToWorld(e) {
		return this.updateWorldMatrix(!0, !1), e.applyMatrix4(this.matrixWorld);
	}
	worldToLocal(e) {
		return this.updateWorldMatrix(!0, !1), e.applyMatrix4(Lo.copy(this.matrixWorld).invert());
	}
	lookAt(e, t, n) {
		e.isVector3 ? Ro.copy(e) : Ro.set(e, t, n);
		let r = this.parent;
		this.updateWorldMatrix(!0, !1), zo.setFromMatrixPosition(this.matrixWorld), this.isCamera || this.isLight ? Lo.lookAt(zo, Ro, this.up) : Lo.lookAt(Ro, zo, this.up), this.quaternion.setFromRotationMatrix(Lo), r && (Lo.extractRotation(r.matrixWorld), Io.setFromRotationMatrix(Lo), this.quaternion.premultiply(Io.invert()));
	}
	add(e) {
		if (arguments.length > 1) {
			for (let e = 0; e < arguments.length; e++) this.add(arguments[e]);
			return this;
		}
		return e === this ? (G("Object3D.add: object can't be added as a child of itself.", e), this) : (e && e.isObject3D ? (e.removeFromParent(), e.parent = this, this.children.push(e), e.dispatchEvent(Go), qo.child = e, this.dispatchEvent(qo), qo.child = null) : G("Object3D.add: object not an instance of THREE.Object3D.", e), this);
	}
	remove(e) {
		if (arguments.length > 1) {
			for (let e = 0; e < arguments.length; e++) this.remove(arguments[e]);
			return this;
		}
		let t = this.children.indexOf(e);
		return t !== -1 && (e.parent = null, this.children.splice(t, 1), e.dispatchEvent(Ko), Jo.child = e, this.dispatchEvent(Jo), Jo.child = null), this;
	}
	removeFromParent() {
		let e = this.parent;
		return e !== null && e.remove(this), this;
	}
	clear() {
		return this.remove(...this.children);
	}
	attach(e) {
		return this.updateWorldMatrix(!0, !1), Lo.copy(this.matrixWorld).invert(), e.parent !== null && (e.parent.updateWorldMatrix(!0, !1), Lo.multiply(e.parent.matrixWorld)), e.applyMatrix4(Lo), e.removeFromParent(), e.parent = this, this.children.push(e), e.updateWorldMatrix(!1, !0), e.dispatchEvent(Go), qo.child = e, this.dispatchEvent(qo), qo.child = null, this;
	}
	getObjectById(e) {
		return this.getObjectByProperty("id", e);
	}
	getObjectByName(e) {
		return this.getObjectByProperty("name", e);
	}
	getObjectByProperty(e, t) {
		if (this[e] === t) return this;
		for (let n = 0, r = this.children.length; n < r; n++) {
			let r = this.children[n].getObjectByProperty(e, t);
			if (r !== void 0) return r;
		}
	}
	getObjectsByProperty(e, t, n = []) {
		this[e] === t && n.push(this);
		let r = this.children;
		for (let i = 0, a = r.length; i < a; i++) r[i].getObjectsByProperty(e, t, n);
		return n;
	}
	getWorldPosition(e) {
		return this.updateWorldMatrix(!0, !1), e.setFromMatrixPosition(this.matrixWorld);
	}
	getWorldQuaternion(e) {
		return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(zo, e, Bo), e;
	}
	getWorldScale(e) {
		return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(zo, Vo, e), e;
	}
	getWorldDirection(e) {
		this.updateWorldMatrix(!0, !1);
		let t = this.matrixWorld.elements;
		return e.set(t[8], t[9], t[10]).normalize();
	}
	raycast() {}
	intersectsFrustum() {
		return !0;
	}
	traverse(e) {
		e(this);
		let t = this.children;
		for (let n = 0, r = t.length; n < r; n++) t[n].traverse(e);
	}
	traverseVisible(e) {
		if (this.visible === !1) return;
		e(this);
		let t = this.children;
		for (let n = 0, r = t.length; n < r; n++) t[n].traverseVisible(e);
	}
	traverseAncestors(e) {
		let t = this.parent;
		t !== null && (e(t), t.traverseAncestors(e));
	}
	updateMatrix() {
		this.matrix.compose(this.position, this.quaternion, this.scale);
		let e = this.pivot;
		if (e !== null) {
			let t = e.x, n = e.y, r = e.z, i = this.matrix.elements;
			i[12] += t - i[0] * t - i[4] * n - i[8] * r, i[13] += n - i[1] * t - i[5] * n - i[9] * r, i[14] += r - i[2] * t - i[6] * n - i[10] * r;
		}
		this.matrixWorldNeedsUpdate = !0;
	}
	updateMatrixWorld(e) {
		this.matrixAutoUpdate && this.updateMatrix(), (this.matrixWorldNeedsUpdate || e) && (this.matrixWorldAutoUpdate === !0 && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), this.matrixWorldNeedsUpdate = !1, e = !0);
		let t = this.children;
		for (let n = 0, r = t.length; n < r; n++) t[n].updateMatrixWorld(e);
	}
	updateWorldMatrix(e, t, n = !1) {
		let r = this.parent;
		if (e === !0 && r !== null && r.updateWorldMatrix(!0, !1), this.matrixAutoUpdate && this.updateMatrix(), (this.matrixWorldNeedsUpdate || n) && (this.matrixWorldAutoUpdate === !0 && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), this.matrixWorldNeedsUpdate = !1, n = !0), t === !0) {
			let e = this.children;
			for (let t = 0, r = e.length; t < r; t++) e[t].updateWorldMatrix(!1, !0, n);
		}
	}
	toJSON(e) {
		let t = e === void 0 || typeof e == "string", n = {};
		t && (e = {
			geometries: {},
			materials: {},
			textures: {},
			images: {},
			shapes: {},
			skeletons: {},
			animations: {},
			nodes: {}
		}, n.metadata = {
			version: 4.7,
			type: "Object",
			generator: "Object3D.toJSON"
		});
		let r = {};
		r.uuid = this.uuid, r.type = this.type, r.name = this.name, r.castShadow = this.castShadow, r.receiveShadow = this.receiveShadow, r.visible = this.visible, r.frustumCulled = this.frustumCulled, r.renderOrder = this.renderOrder, r.static = this.static, r.matrixAutoUpdate = this.matrixAutoUpdate, Object.keys(this.userData).length > 0 && (r.userData = this.userData), r.layers = this.layers.mask, r.matrix = this.matrix.toArray(), r.up = this.up.toArray(), this.pivot !== null && (r.pivot = this.pivot.toArray()), this.morphTargetDictionary !== void 0 && (r.morphTargetDictionary = Object.assign({}, this.morphTargetDictionary)), this.morphTargetInfluences !== void 0 && (r.morphTargetInfluences = this.morphTargetInfluences.slice()), this.isInstancedMesh && (r.type = "InstancedMesh", r.count = this.count, r.instanceMatrix = this.instanceMatrix.toJSON(), this.instanceColor !== null && (r.instanceColor = this.instanceColor.toJSON())), this.isBatchedMesh && (r.type = "BatchedMesh", r.perObjectFrustumCulled = this.perObjectFrustumCulled, r.sortObjects = this.sortObjects, r.drawRanges = this._drawRanges, r.reservedRanges = this._reservedRanges, r.geometryInfo = this._geometryInfo.map((e) => ({
			...e,
			boundingBox: e.boundingBox ? e.boundingBox.toJSON() : void 0,
			boundingSphere: e.boundingSphere ? e.boundingSphere.toJSON() : void 0
		})), r.instanceInfo = this._instanceInfo.map((e) => ({ ...e })), r.availableInstanceIds = this._availableInstanceIds.slice(), r.availableGeometryIds = this._availableGeometryIds.slice(), r.nextIndexStart = this._nextIndexStart, r.nextVertexStart = this._nextVertexStart, r.geometryCount = this._geometryCount, r.maxInstanceCount = this._maxInstanceCount, r.maxVertexCount = this._maxVertexCount, r.maxIndexCount = this._maxIndexCount, r.geometryInitialized = this._geometryInitialized, r.matricesTexture = this._matricesTexture.toJSON(e), r.indirectTexture = this._indirectTexture.toJSON(e), this._colorsTexture !== null && (r.colorsTexture = this._colorsTexture.toJSON(e)), this.boundingSphere !== null && (r.boundingSphere = this.boundingSphere.toJSON()), this.boundingBox !== null && (r.boundingBox = this.boundingBox.toJSON()));
		function i(t, n) {
			return t[n.uuid] === void 0 && (t[n.uuid] = n.toJSON(e)), n.uuid;
		}
		if (this.isScene) this.background && (this.background.isColor ? r.background = this.background.toJSON() : this.background.isTexture && (r.background = this.background.toJSON(e).uuid)), this.environment && this.environment.isTexture && this.environment.isRenderTargetTexture !== !0 && (r.environment = this.environment.toJSON(e).uuid);
		else if (this.isMesh || this.isLine || this.isPoints) {
			r.geometry = i(e.geometries, this.geometry);
			let t = this.geometry.parameters;
			if (t !== void 0 && t.shapes !== void 0) {
				let n = t.shapes;
				if (Array.isArray(n)) for (let t = 0, r = n.length; t < r; t++) {
					let r = n[t];
					i(e.shapes, r);
				}
				else i(e.shapes, n);
			}
		}
		if (this.isSkinnedMesh && (r.bindMode = this.bindMode, r.bindMatrix = this.bindMatrix.toArray(), this.skeleton !== void 0 && (i(e.skeletons, this.skeleton), r.skeleton = this.skeleton.uuid)), this.material !== void 0) if (Array.isArray(this.material)) {
			let t = [];
			for (let n = 0, r = this.material.length; n < r; n++) t.push(i(e.materials, this.material[n]));
			r.material = t;
		} else r.material = i(e.materials, this.material);
		if (this.children.length > 0) {
			r.children = [];
			for (let t = 0; t < this.children.length; t++) r.children.push(this.children[t].toJSON(e).object);
		}
		if (this.animations.length > 0) {
			r.animations = [];
			for (let t = 0; t < this.animations.length; t++) {
				let n = this.animations[t];
				r.animations.push(i(e.animations, n));
			}
		}
		if (t) {
			let t = a(e.geometries), r = a(e.materials), i = a(e.textures), o = a(e.images), s = a(e.shapes), c = a(e.skeletons), l = a(e.animations), u = a(e.nodes);
			t.length > 0 && (n.geometries = t), r.length > 0 && (n.materials = r), i.length > 0 && (n.textures = i), o.length > 0 && (n.images = o), s.length > 0 && (n.shapes = s), c.length > 0 && (n.skeletons = c), l.length > 0 && (n.animations = l), u.length > 0 && (n.nodes = u);
		}
		return n.object = r, n;
		function a(e) {
			let t = [];
			for (let n in e) {
				let r = e[n];
				delete r.metadata, t.push(r);
			}
			return t;
		}
	}
	clone(e) {
		return new this.constructor().copy(this, e);
	}
	copy(e, t = !0) {
		if (this.name = e.name, this.up.copy(e.up), this.position.copy(e.position), this.rotation.order = e.rotation.order, this.quaternion.copy(e.quaternion), this.scale.copy(e.scale), this.pivot = e.pivot === null ? null : e.pivot.clone(), this.matrix.copy(e.matrix), this.matrixWorld.copy(e.matrixWorld), this.matrixAutoUpdate = e.matrixAutoUpdate, this.matrixWorldAutoUpdate = e.matrixWorldAutoUpdate, this.matrixWorldNeedsUpdate = e.matrixWorldNeedsUpdate, this.layers.mask = e.layers.mask, this.visible = e.visible, this.castShadow = e.castShadow, this.receiveShadow = e.receiveShadow, this.frustumCulled = e.frustumCulled, this.renderOrder = e.renderOrder, this.static = e.static, this.animations = e.animations.slice(), this.userData = JSON.parse(JSON.stringify(e.userData)), t === !0) for (let t = 0; t < e.children.length; t++) {
			let n = e.children[t];
			this.add(n.clone());
		}
		return this;
	}
	dispose() {
		this.dispatchEvent({ type: "dispose" });
	}
};
Yo.DEFAULT_UP = /*@__PURE__*/ new J(0, 1, 0), Yo.DEFAULT_MATRIX_AUTO_UPDATE = !0, Yo.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = !0;
var Xo = class extends Yo {
	constructor() {
		super(), this.isGroup = !0, this.type = "Group";
	}
}, Zo = { type: "move" }, Qo = class {
	constructor() {
		this._targetRay = null, this._grip = null, this._hand = null;
	}
	getHandSpace() {
		return this._hand === null && (this._hand = new Xo(), this._hand.matrixAutoUpdate = !1, this._hand.visible = !1, this._hand.joints = {}, this._hand.inputState = { pinching: !1 }), this._hand;
	}
	getTargetRaySpace() {
		return this._targetRay === null && (this._targetRay = new Xo(), this._targetRay.matrixAutoUpdate = !1, this._targetRay.visible = !1, this._targetRay.hasLinearVelocity = !1, this._targetRay.linearVelocity = new J(), this._targetRay.hasAngularVelocity = !1, this._targetRay.angularVelocity = new J()), this._targetRay;
	}
	getGripSpace() {
		return this._grip === null && (this._grip = new Xo(), this._grip.matrixAutoUpdate = !1, this._grip.visible = !1, this._grip.hasLinearVelocity = !1, this._grip.linearVelocity = new J(), this._grip.hasAngularVelocity = !1, this._grip.angularVelocity = new J(), this._grip.eventsEnabled = !1), this._grip;
	}
	dispatchEvent(e) {
		return this._targetRay !== null && this._targetRay.dispatchEvent(e), this._grip !== null && this._grip.dispatchEvent(e), this._hand !== null && this._hand.dispatchEvent(e), this;
	}
	connect(e) {
		if (e && e.hand) {
			let t = this._hand;
			if (t) for (let n of e.hand.values()) this._getHandJoint(t, n);
		}
		return this.dispatchEvent({
			type: "connected",
			data: e
		}), this;
	}
	disconnect(e) {
		return this.dispatchEvent({
			type: "disconnected",
			data: e
		}), this._targetRay !== null && (this._targetRay.visible = !1), this._grip !== null && (this._grip.visible = !1), this._hand !== null && (this._hand.visible = !1), this;
	}
	update(e, t, n) {
		let r = null, i = null, a = null, o = this._targetRay, s = this._grip, c = this._hand;
		if (e && t.session.visibilityState !== "visible-blurred") {
			if (c && e.hand) {
				a = !0;
				for (let r of e.hand.values()) {
					let e = t.getJointPose(r, n), i = this._getHandJoint(c, r);
					e !== null && (i.matrix.fromArray(e.transform.matrix), i.matrix.decompose(i.position, i.quaternion, i.scale), i.matrixWorldNeedsUpdate = !0, i.jointRadius = e.radius), i.visible = e !== null;
				}
				let r = c.joints["index-finger-tip"], i = c.joints["thumb-tip"], o = r.position.distanceTo(i.position);
				c.inputState.pinching && o > .025 ? (c.inputState.pinching = !1, this.dispatchEvent({
					type: "pinchend",
					handedness: e.handedness,
					target: this
				})) : !c.inputState.pinching && o <= .015 && (c.inputState.pinching = !0, this.dispatchEvent({
					type: "pinchstart",
					handedness: e.handedness,
					target: this
				}));
			} else s !== null && e.gripSpace && (i = t.getPose(e.gripSpace, n), i !== null && (s.matrix.fromArray(i.transform.matrix), s.matrix.decompose(s.position, s.quaternion, s.scale), s.matrixWorldNeedsUpdate = !0, i.linearVelocity ? (s.hasLinearVelocity = !0, s.linearVelocity.copy(i.linearVelocity)) : s.hasLinearVelocity = !1, i.angularVelocity ? (s.hasAngularVelocity = !0, s.angularVelocity.copy(i.angularVelocity)) : s.hasAngularVelocity = !1, s.eventsEnabled && s.dispatchEvent({
				type: "gripUpdated",
				data: e,
				target: this
			})));
			o !== null && (r = t.getPose(e.targetRaySpace, n), r === null && i !== null && (r = i), r !== null && (o.matrix.fromArray(r.transform.matrix), o.matrix.decompose(o.position, o.quaternion, o.scale), o.matrixWorldNeedsUpdate = !0, r.linearVelocity ? (o.hasLinearVelocity = !0, o.linearVelocity.copy(r.linearVelocity)) : o.hasLinearVelocity = !1, r.angularVelocity ? (o.hasAngularVelocity = !0, o.angularVelocity.copy(r.angularVelocity)) : o.hasAngularVelocity = !1, this.dispatchEvent(Zo)));
		}
		return o !== null && (o.visible = r !== null), s !== null && (s.visible = i !== null), c !== null && (c.visible = a !== null), this;
	}
	_getHandJoint(e, t) {
		if (e.joints[t.jointName] === void 0) {
			let n = new Xo();
			n.matrixAutoUpdate = !1, n.visible = !1, e.joints[t.jointName] = n, e.add(n);
		}
		return e.joints[t.jointName];
	}
}, $o = {
	aliceblue: 15792383,
	antiquewhite: 16444375,
	aqua: 65535,
	aquamarine: 8388564,
	azure: 15794175,
	beige: 16119260,
	bisque: 16770244,
	black: 0,
	blanchedalmond: 16772045,
	blue: 255,
	blueviolet: 9055202,
	brown: 10824234,
	burlywood: 14596231,
	cadetblue: 6266528,
	chartreuse: 8388352,
	chocolate: 13789470,
	coral: 16744272,
	cornflowerblue: 6591981,
	cornsilk: 16775388,
	crimson: 14423100,
	cyan: 65535,
	darkblue: 139,
	darkcyan: 35723,
	darkgoldenrod: 12092939,
	darkgray: 11119017,
	darkgreen: 25600,
	darkgrey: 11119017,
	darkkhaki: 12433259,
	darkmagenta: 9109643,
	darkolivegreen: 5597999,
	darkorange: 16747520,
	darkorchid: 10040012,
	darkred: 9109504,
	darksalmon: 15308410,
	darkseagreen: 9419919,
	darkslateblue: 4734347,
	darkslategray: 3100495,
	darkslategrey: 3100495,
	darkturquoise: 52945,
	darkviolet: 9699539,
	deeppink: 16716947,
	deepskyblue: 49151,
	dimgray: 6908265,
	dimgrey: 6908265,
	dodgerblue: 2003199,
	firebrick: 11674146,
	floralwhite: 16775920,
	forestgreen: 2263842,
	fuchsia: 16711935,
	gainsboro: 14474460,
	ghostwhite: 16316671,
	gold: 16766720,
	goldenrod: 14329120,
	gray: 8421504,
	green: 32768,
	greenyellow: 11403055,
	grey: 8421504,
	honeydew: 15794160,
	hotpink: 16738740,
	indianred: 13458524,
	indigo: 4915330,
	ivory: 16777200,
	khaki: 15787660,
	lavender: 15132410,
	lavenderblush: 16773365,
	lawngreen: 8190976,
	lemonchiffon: 16775885,
	lightblue: 11393254,
	lightcoral: 15761536,
	lightcyan: 14745599,
	lightgoldenrodyellow: 16448210,
	lightgray: 13882323,
	lightgreen: 9498256,
	lightgrey: 13882323,
	lightpink: 16758465,
	lightsalmon: 16752762,
	lightseagreen: 2142890,
	lightskyblue: 8900346,
	lightslategray: 7833753,
	lightslategrey: 7833753,
	lightsteelblue: 11584734,
	lightyellow: 16777184,
	lime: 65280,
	limegreen: 3329330,
	linen: 16445670,
	magenta: 16711935,
	maroon: 8388608,
	mediumaquamarine: 6737322,
	mediumblue: 205,
	mediumorchid: 12211667,
	mediumpurple: 9662683,
	mediumseagreen: 3978097,
	mediumslateblue: 8087790,
	mediumspringgreen: 64154,
	mediumturquoise: 4772300,
	mediumvioletred: 13047173,
	midnightblue: 1644912,
	mintcream: 16121850,
	mistyrose: 16770273,
	moccasin: 16770229,
	navajowhite: 16768685,
	navy: 128,
	oldlace: 16643558,
	olive: 8421376,
	olivedrab: 7048739,
	orange: 16753920,
	orangered: 16729344,
	orchid: 14315734,
	palegoldenrod: 15657130,
	palegreen: 10025880,
	paleturquoise: 11529966,
	palevioletred: 14381203,
	papayawhip: 16773077,
	peachpuff: 16767673,
	peru: 13468991,
	pink: 16761035,
	plum: 14524637,
	powderblue: 11591910,
	purple: 8388736,
	rebeccapurple: 6697881,
	red: 16711680,
	rosybrown: 12357519,
	royalblue: 4286945,
	saddlebrown: 9127187,
	salmon: 16416882,
	sandybrown: 16032864,
	seagreen: 3050327,
	seashell: 16774638,
	sienna: 10506797,
	silver: 12632256,
	skyblue: 8900331,
	slateblue: 6970061,
	slategray: 7372944,
	slategrey: 7372944,
	snow: 16775930,
	springgreen: 65407,
	steelblue: 4620980,
	tan: 13808780,
	teal: 32896,
	thistle: 14204888,
	tomato: 16737095,
	turquoise: 4251856,
	violet: 15631086,
	wheat: 16113331,
	white: 16777215,
	whitesmoke: 16119285,
	yellow: 16776960,
	yellowgreen: 10145074
}, es = {
	h: 0,
	s: 0,
	l: 0
}, ts = {
	h: 0,
	s: 0,
	l: 0
};
function ns(e, t, n) {
	return n < 0 && (n += 1), n > 1 && --n, n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * 6 * (2 / 3 - n) : e;
}
var Z = class {
	constructor(e, t, n) {
		return this.isColor = !0, this.r = 1, this.g = 1, this.b = 1, this.set(e, t, n);
	}
	set(e, t, n) {
		if (t === void 0 && n === void 0) {
			let t = e;
			t && t.isColor ? this.copy(t) : typeof t == "number" ? this.setHex(t) : typeof t == "string" && this.setStyle(t);
		} else this.setRGB(e, t, n);
		return this;
	}
	setScalar(e) {
		return this.r = e, this.g = e, this.b = e, this;
	}
	setHex(e, t = Sa) {
		return e = Math.floor(e), this.r = (e >> 16 & 255) / 255, this.g = (e >> 8 & 255) / 255, this.b = (e & 255) / 255, X.colorSpaceToWorking(this, t), this;
	}
	setRGB(e, t, n, r = X.workingColorSpace) {
		return this.r = e, this.g = t, this.b = n, X.colorSpaceToWorking(this, r), this;
	}
	setHSL(e, t, n, r = X.workingColorSpace) {
		if (e = qa(e, 1), t = K(t, 0, 1), n = K(n, 0, 1), t === 0) this.r = this.g = this.b = n;
		else {
			let r = n <= .5 ? n * (1 + t) : n + t - n * t, i = 2 * n - r;
			this.r = ns(i, r, e + 1 / 3), this.g = ns(i, r, e), this.b = ns(i, r, e - 1 / 3);
		}
		return X.colorSpaceToWorking(this, r), this;
	}
	setStyle(e, t = Sa) {
		function n(t) {
			t !== void 0 && parseFloat(t) < 1 && W("Color: Alpha component of " + e + " will be ignored.");
		}
		let r;
		if (r = /^(\w+)\(([^\)]*)\)/.exec(e)) {
			let i, a = r[1], o = r[2];
			switch (a) {
				case "rgb":
				case "rgba":
					if (i = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o)) return n(i[4]), this.setRGB(Math.min(255, parseInt(i[1], 10)) / 255, Math.min(255, parseInt(i[2], 10)) / 255, Math.min(255, parseInt(i[3], 10)) / 255, t);
					if (i = /^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o)) return n(i[4]), this.setRGB(Math.min(100, parseFloat(i[1])) / 100, Math.min(100, parseFloat(i[2])) / 100, Math.min(100, parseFloat(i[3])) / 100, t);
					break;
				case "hsl":
				case "hsla":
					if (i = /^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o)) return n(i[4]), this.setHSL(parseFloat(i[1]) / 360, parseFloat(i[2]) / 100, parseFloat(i[3]) / 100, t);
					break;
				default: W("Color: Unknown color model " + e);
			}
		} else if (r = /^\#([A-Fa-f\d]+)$/.exec(e)) {
			let n = r[1], i = n.length;
			if (i === 3) return this.setRGB(parseInt(n.charAt(0), 16) / 15, parseInt(n.charAt(1), 16) / 15, parseInt(n.charAt(2), 16) / 15, t);
			if (i === 6) return this.setHex(parseInt(n, 16), t);
			W("Color: Invalid hex color " + e);
		} else if (e && e.length > 0) return this.setColorName(e, t);
		return this;
	}
	setColorName(e, t = Sa) {
		let n = $o[e.toLowerCase()];
		return n === void 0 ? W("Color: Unknown color " + e) : this.setHex(n, t), this;
	}
	clone() {
		return new this.constructor(this.r, this.g, this.b);
	}
	copy(e) {
		return this.r = e.r, this.g = e.g, this.b = e.b, this;
	}
	copySRGBToLinear(e) {
		return this.r = oo(e.r), this.g = oo(e.g), this.b = oo(e.b), this;
	}
	copyLinearToSRGB(e) {
		return this.r = so(e.r), this.g = so(e.g), this.b = so(e.b), this;
	}
	convertSRGBToLinear() {
		return this.copySRGBToLinear(this), this;
	}
	convertLinearToSRGB() {
		return this.copyLinearToSRGB(this), this;
	}
	getHex(e = Sa) {
		return X.workingToColorSpace(rs.copy(this), e), Math.round(K(rs.r * 255, 0, 255)) * 65536 + Math.round(K(rs.g * 255, 0, 255)) * 256 + Math.round(K(rs.b * 255, 0, 255));
	}
	getHexString(e = Sa) {
		return ("000000" + this.getHex(e).toString(16)).slice(-6);
	}
	getHSL(e, t = X.workingColorSpace) {
		X.workingToColorSpace(rs.copy(this), t);
		let n = rs.r, r = rs.g, i = rs.b, a = Math.max(n, r, i), o = Math.min(n, r, i), s, c, l = (o + a) / 2;
		if (o === a) s = 0, c = 0;
		else {
			let e = a - o;
			switch (c = l <= .5 ? e / (a + o) : e / (2 - a - o), a) {
				case n:
					s = (r - i) / e + (r < i ? 6 : 0);
					break;
				case r:
					s = (i - n) / e + 2;
					break;
				case i:
					s = (n - r) / e + 4;
					break;
			}
			s /= 6;
		}
		return e.h = s, e.s = c, e.l = l, e;
	}
	getRGB(e, t = X.workingColorSpace) {
		return X.workingToColorSpace(rs.copy(this), t), e.r = rs.r, e.g = rs.g, e.b = rs.b, e;
	}
	getStyle(e = Sa) {
		X.workingToColorSpace(rs.copy(this), e);
		let t = rs.r, n = rs.g, r = rs.b;
		return e === "srgb" ? `rgb(${Math.round(t * 255)},${Math.round(n * 255)},${Math.round(r * 255)})` : `color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`;
	}
	offsetHSL(e, t, n) {
		return this.getHSL(es), this.setHSL(es.h + e, es.s + t, es.l + n);
	}
	add(e) {
		return this.r += e.r, this.g += e.g, this.b += e.b, this;
	}
	addColors(e, t) {
		return this.r = e.r + t.r, this.g = e.g + t.g, this.b = e.b + t.b, this;
	}
	addScalar(e) {
		return this.r += e, this.g += e, this.b += e, this;
	}
	sub(e) {
		return this.r = Math.max(0, this.r - e.r), this.g = Math.max(0, this.g - e.g), this.b = Math.max(0, this.b - e.b), this;
	}
	multiply(e) {
		return this.r *= e.r, this.g *= e.g, this.b *= e.b, this;
	}
	multiplyScalar(e) {
		return this.r *= e, this.g *= e, this.b *= e, this;
	}
	lerp(e, t) {
		return this.r += (e.r - this.r) * t, this.g += (e.g - this.g) * t, this.b += (e.b - this.b) * t, this;
	}
	lerpColors(e, t, n) {
		return this.r = e.r + (t.r - e.r) * n, this.g = e.g + (t.g - e.g) * n, this.b = e.b + (t.b - e.b) * n, this;
	}
	lerpHSL(e, t) {
		this.getHSL(es), e.getHSL(ts);
		let n = Ja(es.h, ts.h, t), r = Ja(es.s, ts.s, t), i = Ja(es.l, ts.l, t);
		return this.setHSL(n, r, i), this;
	}
	setFromVector3(e) {
		return this.r = e.x, this.g = e.y, this.b = e.z, this;
	}
	applyMatrix3(e) {
		let t = this.r, n = this.g, r = this.b, i = e.elements;
		return this.r = i[0] * t + i[3] * n + i[6] * r, this.g = i[1] * t + i[4] * n + i[7] * r, this.b = i[2] * t + i[5] * n + i[8] * r, this;
	}
	equals(e) {
		return e.r === this.r && e.g === this.g && e.b === this.b;
	}
	fromArray(e, t = 0) {
		return this.r = e[t], this.g = e[t + 1], this.b = e[t + 2], this;
	}
	toArray(e = [], t = 0) {
		return e[t] = this.r, e[t + 1] = this.g, e[t + 2] = this.b, e;
	}
	fromBufferAttribute(e, t) {
		return this.r = e.getX(t), this.g = e.getY(t), this.b = e.getZ(t), this;
	}
	toJSON() {
		return this.getHex();
	}
	*[Symbol.iterator]() {
		yield this.r, yield this.g, yield this.b;
	}
}, rs = /*@__PURE__*/ new Z();
Z.NAMES = $o;
var is = class extends Yo {
	constructor() {
		super(), this.isScene = !0, this.type = "Scene", this.background = null, this.environment = null, this.fog = null, this.backgroundBlurriness = 0, this.backgroundIntensity = 1, this.backgroundRotation = new Mo(), this.environmentIntensity = 1, this.environmentRotation = new Mo(), this.overrideMaterial = null, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
	}
	copy(e, t) {
		return super.copy(e, t), this.background = e.background === null ? null : e.background.clone(), this.environment = e.environment === null ? null : e.environment.clone(), this.fog = e.fog === null ? null : e.fog.clone(), this.backgroundBlurriness = e.backgroundBlurriness, this.backgroundIntensity = e.backgroundIntensity, this.backgroundRotation.copy(e.backgroundRotation), this.environmentIntensity = e.environmentIntensity, this.environmentRotation.copy(e.environmentRotation), this.overrideMaterial = e.overrideMaterial === null ? null : e.overrideMaterial.clone(), this.matrixAutoUpdate = e.matrixAutoUpdate, this;
	}
	toJSON(e) {
		let t = super.toJSON(e);
		return this.fog !== null && (t.object.fog = this.fog.toJSON()), t.object.backgroundBlurriness = this.backgroundBlurriness, t.object.backgroundIntensity = this.backgroundIntensity, t.object.backgroundRotation = this.backgroundRotation.toArray(), t.object.environmentIntensity = this.environmentIntensity, t.object.environmentRotation = this.environmentRotation.toArray(), t;
	}
}, as = /*@__PURE__*/ new J(), os = /*@__PURE__*/ new J(), ss = /*@__PURE__*/ new J(), cs = /*@__PURE__*/ new J(), ls = /*@__PURE__*/ new J(), us = /*@__PURE__*/ new J(), ds = /*@__PURE__*/ new J(), fs = /*@__PURE__*/ new J(), ps = /*@__PURE__*/ new J(), ms = /*@__PURE__*/ new J(), hs = /*@__PURE__*/ new _o(), gs = /*@__PURE__*/ new _o(), _s = /*@__PURE__*/ new _o(), vs = class e {
	constructor(e = new J(), t = new J(), n = new J()) {
		this.a = e, this.b = t, this.c = n;
	}
	static getNormal(e, t, n, r) {
		r.subVectors(n, t), as.subVectors(e, t), r.cross(as);
		let i = r.lengthSq();
		return i > 0 ? r.multiplyScalar(1 / Math.sqrt(i)) : r.set(0, 0, 0);
	}
	static getBarycoord(e, t, n, r, i) {
		as.subVectors(r, t), os.subVectors(n, t), ss.subVectors(e, t);
		let a = as.dot(as), o = as.dot(os), s = as.dot(ss), c = os.dot(os), l = os.dot(ss), u = a * c - o * o;
		if (u === 0) return i.set(0, 0, 0), null;
		let d = 1 / u, f = (c * s - o * l) * d, p = (a * l - o * s) * d;
		return i.set(1 - f - p, p, f);
	}
	static containsPoint(e, t, n, r) {
		return this.getBarycoord(e, t, n, r, cs) === null ? !1 : cs.x >= 0 && cs.y >= 0 && cs.x + cs.y <= 1;
	}
	static getInterpolation(e, t, n, r, i, a, o, s) {
		return this.getBarycoord(e, t, n, r, cs) === null ? (s.x = 0, s.y = 0, "z" in s && (s.z = 0), "w" in s && (s.w = 0), null) : (s.setScalar(0), s.addScaledVector(i, cs.x), s.addScaledVector(a, cs.y), s.addScaledVector(o, cs.z), s);
	}
	static getInterpolatedAttribute(e, t, n, r, i, a) {
		return hs.setScalar(0), gs.setScalar(0), _s.setScalar(0), hs.fromBufferAttribute(e, t), gs.fromBufferAttribute(e, n), _s.fromBufferAttribute(e, r), a.setScalar(0), a.addScaledVector(hs, i.x), a.addScaledVector(gs, i.y), a.addScaledVector(_s, i.z), a;
	}
	static isFrontFacing(e, t, n, r) {
		return as.subVectors(n, t), os.subVectors(e, t), as.cross(os).dot(r) < 0;
	}
	set(e, t, n) {
		return this.a.copy(e), this.b.copy(t), this.c.copy(n), this;
	}
	setFromPointsAndIndices(e, t, n, r) {
		return this.a.copy(e[t]), this.b.copy(e[n]), this.c.copy(e[r]), this;
	}
	setFromAttributeAndIndices(e, t, n, r) {
		return this.a.fromBufferAttribute(e, t), this.b.fromBufferAttribute(e, n), this.c.fromBufferAttribute(e, r), this;
	}
	clone() {
		return new this.constructor().copy(this);
	}
	copy(e) {
		return this.a.copy(e.a), this.b.copy(e.b), this.c.copy(e.c), this;
	}
	getArea() {
		return as.subVectors(this.c, this.b), os.subVectors(this.a, this.b), as.cross(os).length() * .5;
	}
	getMidpoint(e) {
		return e.addVectors(this.a, this.b).add(this.c).multiplyScalar(1 / 3);
	}
	getNormal(t) {
		return e.getNormal(this.a, this.b, this.c, t);
	}
	getPlane(e) {
		return e.setFromCoplanarPoints(this.a, this.b, this.c);
	}
	getBarycoord(t, n) {
		return e.getBarycoord(t, this.a, this.b, this.c, n);
	}
	getInterpolation(t, n, r, i, a) {
		return e.getInterpolation(t, this.a, this.b, this.c, n, r, i, a);
	}
	containsPoint(t) {
		return e.containsPoint(t, this.a, this.b, this.c);
	}
	isFrontFacing(t) {
		return e.isFrontFacing(this.a, this.b, this.c, t);
	}
	intersectsBox(e) {
		return e.intersectsTriangle(this);
	}
	closestPointToPoint(e, t) {
		let n = this.a, r = this.b, i = this.c, a, o;
		ls.subVectors(r, n), us.subVectors(i, n), fs.subVectors(e, n);
		let s = ls.dot(fs), c = us.dot(fs);
		if (s <= 0 && c <= 0) return t.copy(n);
		ps.subVectors(e, r);
		let l = ls.dot(ps), u = us.dot(ps);
		if (l >= 0 && u <= l) return t.copy(r);
		let d = s * u - l * c;
		if (d <= 0 && s >= 0 && l <= 0 && s - l > 0) return a = s / (s - l), t.copy(n).addScaledVector(ls, a);
		ms.subVectors(e, i);
		let f = ls.dot(ms), p = us.dot(ms);
		if (p >= 0 && f <= p) return t.copy(i);
		let m = f * c - s * p;
		if (m <= 0 && c >= 0 && p <= 0) return o = c / (c - p), t.copy(n).addScaledVector(us, o);
		let h = l * p - f * u;
		if (h <= 0 && u - l >= 0 && f - p >= 0) return ds.subVectors(i, r), o = (u - l) / (u - l + (f - p)), t.copy(r).addScaledVector(ds, o);
		let g = 1 / (h + m + d);
		return a = m * g, o = d * g, t.copy(n).addScaledVector(ls, a).addScaledVector(us, o);
	}
	equals(e) {
		return e.a.equals(this.a) && e.b.equals(this.b) && e.c.equals(this.c);
	}
}, ys = class {
	constructor(e = new J(Infinity, Infinity, Infinity), t = new J(-Infinity, -Infinity, -Infinity)) {
		this.isBox3 = !0, this.min = e, this.max = t;
	}
	set(e, t) {
		return this.min.copy(e), this.max.copy(t), this;
	}
	setFromArray(e) {
		this.makeEmpty();
		for (let t = 0, n = e.length; t < n; t += 3) this.expandByPoint(xs.fromArray(e, t));
		return this;
	}
	setFromBufferAttribute(e) {
		this.makeEmpty();
		for (let t = 0, n = e.count; t < n; t++) this.expandByPoint(xs.fromBufferAttribute(e, t));
		return this;
	}
	setFromPoints(e) {
		this.makeEmpty();
		for (let t = 0, n = e.length; t < n; t++) this.expandByPoint(e[t]);
		return this;
	}
	setFromCenterAndSize(e, t) {
		let n = xs.copy(t).multiplyScalar(.5);
		return this.min.copy(e).sub(n), this.max.copy(e).add(n), this;
	}
	setFromObject(e, t = !1) {
		return this.makeEmpty(), this.expandByObject(e, t);
	}
	clone() {
		return new this.constructor().copy(this);
	}
	copy(e) {
		return this.min.copy(e.min), this.max.copy(e.max), this;
	}
	makeEmpty() {
		return this.min.x = this.min.y = this.min.z = Infinity, this.max.x = this.max.y = this.max.z = -Infinity, this;
	}
	isEmpty() {
		return this.max.x < this.min.x || this.max.y < this.min.y || this.max.z < this.min.z;
	}
	getCenter(e) {
		return this.isEmpty() ? e.set(0, 0, 0) : e.addVectors(this.min, this.max).multiplyScalar(.5);
	}
	getSize(e) {
		return this.isEmpty() ? e.set(0, 0, 0) : e.subVectors(this.max, this.min);
	}
	expandByPoint(e) {
		return this.min.min(e), this.max.max(e), this;
	}
	expandByVector(e) {
		return this.min.sub(e), this.max.add(e), this;
	}
	expandByScalar(e) {
		return this.min.addScalar(-e), this.max.addScalar(e), this;
	}
	expandByObject(e, t = !1) {
		e.updateWorldMatrix(!1, !1);
		let n = e.geometry;
		if (n !== void 0) {
			let r = n.getAttribute("position");
			if (t === !0 && r !== void 0 && e.isInstancedMesh !== !0 && e.isBatchedMesh !== !0) for (let t = 0, n = r.count; t < n; t++) e.isMesh === !0 ? e.getVertexPosition(t, xs) : xs.fromBufferAttribute(r, t), xs.applyMatrix4(e.matrixWorld), this.expandByPoint(xs);
			else e.boundingBox === void 0 ? (n.boundingBox === null && n.computeBoundingBox(), Ss.copy(n.boundingBox)) : (e.boundingBox === null && e.computeBoundingBox(), Ss.copy(e.boundingBox)), Ss.applyMatrix4(e.matrixWorld), this.union(Ss);
		}
		let r = e.children;
		for (let e = 0, n = r.length; e < n; e++) this.expandByObject(r[e], t);
		return this;
	}
	containsPoint(e) {
		return e.x >= this.min.x && e.x <= this.max.x && e.y >= this.min.y && e.y <= this.max.y && e.z >= this.min.z && e.z <= this.max.z;
	}
	containsBox(e) {
		return this.min.x <= e.min.x && e.max.x <= this.max.x && this.min.y <= e.min.y && e.max.y <= this.max.y && this.min.z <= e.min.z && e.max.z <= this.max.z;
	}
	getParameter(e, t) {
		return t.set((e.x - this.min.x) / (this.max.x - this.min.x), (e.y - this.min.y) / (this.max.y - this.min.y), (e.z - this.min.z) / (this.max.z - this.min.z));
	}
	intersectsBox(e) {
		return e.max.x >= this.min.x && e.min.x <= this.max.x && e.max.y >= this.min.y && e.min.y <= this.max.y && e.max.z >= this.min.z && e.min.z <= this.max.z;
	}
	intersectsSphere(e) {
		return this.clampPoint(e.center, xs), xs.distanceToSquared(e.center) <= e.radius * e.radius;
	}
	intersectsPlane(e) {
		let t, n;
		return e.normal.x > 0 ? (t = e.normal.x * this.min.x, n = e.normal.x * this.max.x) : (t = e.normal.x * this.max.x, n = e.normal.x * this.min.x), e.normal.y > 0 ? (t += e.normal.y * this.min.y, n += e.normal.y * this.max.y) : (t += e.normal.y * this.max.y, n += e.normal.y * this.min.y), e.normal.z > 0 ? (t += e.normal.z * this.min.z, n += e.normal.z * this.max.z) : (t += e.normal.z * this.max.z, n += e.normal.z * this.min.z), t <= -e.constant && n >= -e.constant;
	}
	intersectsTriangle(e) {
		if (this.isEmpty()) return !1;
		this.getCenter(ks), As.subVectors(this.max, ks), Cs.subVectors(e.a, ks), ws.subVectors(e.b, ks), Ts.subVectors(e.c, ks), Es.subVectors(ws, Cs), Ds.subVectors(Ts, ws), Os.subVectors(Cs, Ts);
		let t = [
			0,
			-Es.z,
			Es.y,
			0,
			-Ds.z,
			Ds.y,
			0,
			-Os.z,
			Os.y,
			Es.z,
			0,
			-Es.x,
			Ds.z,
			0,
			-Ds.x,
			Os.z,
			0,
			-Os.x,
			-Es.y,
			Es.x,
			0,
			-Ds.y,
			Ds.x,
			0,
			-Os.y,
			Os.x,
			0
		];
		return !Ns(t, Cs, ws, Ts, As) || (t = [
			1,
			0,
			0,
			0,
			1,
			0,
			0,
			0,
			1
		], !Ns(t, Cs, ws, Ts, As)) ? !1 : (js.crossVectors(Es, Ds), t = [
			js.x,
			js.y,
			js.z
		], Ns(t, Cs, ws, Ts, As));
	}
	clampPoint(e, t) {
		return t.copy(e).clamp(this.min, this.max);
	}
	distanceToPoint(e) {
		return this.clampPoint(e, xs).distanceTo(e);
	}
	getBoundingSphere(e) {
		return this.isEmpty() ? e.makeEmpty() : (this.getCenter(e.center), e.radius = this.getSize(xs).length() * .5), e;
	}
	intersect(e) {
		return this.min.max(e.min), this.max.min(e.max), this.isEmpty() && this.makeEmpty(), this;
	}
	union(e) {
		return this.min.min(e.min), this.max.max(e.max), this;
	}
	applyMatrix4(e) {
		return this.isEmpty() ? this : (bs[0].set(this.min.x, this.min.y, this.min.z).applyMatrix4(e), bs[1].set(this.min.x, this.min.y, this.max.z).applyMatrix4(e), bs[2].set(this.min.x, this.max.y, this.min.z).applyMatrix4(e), bs[3].set(this.min.x, this.max.y, this.max.z).applyMatrix4(e), bs[4].set(this.max.x, this.min.y, this.min.z).applyMatrix4(e), bs[5].set(this.max.x, this.min.y, this.max.z).applyMatrix4(e), bs[6].set(this.max.x, this.max.y, this.min.z).applyMatrix4(e), bs[7].set(this.max.x, this.max.y, this.max.z).applyMatrix4(e), this.setFromPoints(bs), this);
	}
	translate(e) {
		return this.min.add(e), this.max.add(e), this;
	}
	equals(e) {
		return e.min.equals(this.min) && e.max.equals(this.max);
	}
	toJSON() {
		return {
			min: this.min.toArray(),
			max: this.max.toArray()
		};
	}
	fromJSON(e) {
		return this.min.fromArray(e.min), this.max.fromArray(e.max), this;
	}
}, bs = [
	/*@__PURE__*/ new J(),
	/*@__PURE__*/ new J(),
	/*@__PURE__*/ new J(),
	/*@__PURE__*/ new J(),
	/*@__PURE__*/ new J(),
	/*@__PURE__*/ new J(),
	/*@__PURE__*/ new J(),
	/*@__PURE__*/ new J()
], xs = /*@__PURE__*/ new J(), Ss = /*@__PURE__*/ new ys(), Cs = /*@__PURE__*/ new J(), ws = /*@__PURE__*/ new J(), Ts = /*@__PURE__*/ new J(), Es = /*@__PURE__*/ new J(), Ds = /*@__PURE__*/ new J(), Os = /*@__PURE__*/ new J(), ks = /*@__PURE__*/ new J(), As = /*@__PURE__*/ new J(), js = /*@__PURE__*/ new J(), Ms = /*@__PURE__*/ new J();
function Ns(e, t, n, r, i) {
	for (let a = 0, o = e.length - 3; a <= o; a += 3) {
		Ms.fromArray(e, a);
		let o = i.x * Math.abs(Ms.x) + i.y * Math.abs(Ms.y) + i.z * Math.abs(Ms.z), s = t.dot(Ms), c = n.dot(Ms), l = r.dot(Ms);
		if (Math.max(-Math.max(s, c, l), Math.min(s, c, l)) > o) return !1;
	}
	return !0;
}
var Ps = /*@__PURE__*/ new J(), Fs = /*@__PURE__*/ new q(), Is = 0, Ls = class extends Ha {
	constructor(e, t, n = !1) {
		if (super(), Array.isArray(e)) throw TypeError("THREE.BufferAttribute: array should be a Typed Array.");
		this.isBufferAttribute = !0, Object.defineProperty(this, "id", { value: Is++ }), this.name = "", this.array = e, this.itemSize = t, this.count = e === void 0 ? 0 : e.length / t, this.normalized = n, this.usage = Oa, this.updateRanges = [], this.gpuType = hi, this.version = 0, this._normalizationScale = e === void 0 ? void 0 : Xa(e);
	}
	onUploadCallback() {}
	set needsUpdate(e) {
		e === !0 && this.version++;
	}
	setUsage(e) {
		return this.usage = e, this;
	}
	addUpdateRange(e, t) {
		this.updateRanges.push({
			start: e,
			count: t
		});
	}
	clearUpdateRanges() {
		this.updateRanges.length = 0;
	}
	copy(e) {
		return this.name = e.name, this.array = new e.array.constructor(e.array), this.itemSize = e.itemSize, this.count = e.count, this.normalized = e.normalized, this.usage = e.usage, this.gpuType = e.gpuType, this._normalizationScale = e._normalizationScale, this;
	}
	copyAt(e, t, n) {
		e *= this.itemSize, n *= t.itemSize;
		for (let r = 0, i = this.itemSize; r < i; r++) this.array[e + r] = t.array[n + r];
		return this;
	}
	copyArray(e) {
		return this.array.set(e), this;
	}
	applyMatrix3(e) {
		if (this.itemSize === 2) for (let t = 0, n = this.count; t < n; t++) Fs.fromBufferAttribute(this, t), Fs.applyMatrix3(e), this.setXY(t, Fs.x, Fs.y);
		else if (this.itemSize === 3) for (let t = 0, n = this.count; t < n; t++) Ps.fromBufferAttribute(this, t), Ps.applyMatrix3(e), this.setXYZ(t, Ps.x, Ps.y, Ps.z);
		return this;
	}
	applyMatrix4(e) {
		for (let t = 0, n = this.count; t < n; t++) Ps.fromBufferAttribute(this, t), Ps.applyMatrix4(e), this.setXYZ(t, Ps.x, Ps.y, Ps.z);
		return this;
	}
	applyNormalMatrix(e) {
		for (let t = 0, n = this.count; t < n; t++) Ps.fromBufferAttribute(this, t), Ps.applyNormalMatrix(e), this.setXYZ(t, Ps.x, Ps.y, Ps.z);
		return this;
	}
	transformDirection(e) {
		for (let t = 0, n = this.count; t < n; t++) Ps.fromBufferAttribute(this, t), Ps.transformDirection(e), this.setXYZ(t, Ps.x, Ps.y, Ps.z);
		return this;
	}
	set(e, t = 0) {
		return this.array.set(e, t), this;
	}
	getComponent(e, t) {
		let n = this.array[e * this.itemSize + t];
		return this.normalized && (n = this._denormalize(n)), n;
	}
	setComponent(e, t, n) {
		return this.normalized && (n = this._normalize(n)), this.array[e * this.itemSize + t] = n, this;
	}
	getX(e) {
		let t = this.array[e * this.itemSize];
		return this.normalized && (t = this._denormalize(t)), t;
	}
	setX(e, t) {
		return this.normalized && (t = this._normalize(t)), this.array[e * this.itemSize] = t, this;
	}
	getY(e) {
		let t = this.array[e * this.itemSize + 1];
		return this.normalized && (t = this._denormalize(t)), t;
	}
	setY(e, t) {
		return this.normalized && (t = this._normalize(t)), this.array[e * this.itemSize + 1] = t, this;
	}
	getZ(e) {
		let t = this.array[e * this.itemSize + 2];
		return this.normalized && (t = this._denormalize(t)), t;
	}
	setZ(e, t) {
		return this.normalized && (t = this._normalize(t)), this.array[e * this.itemSize + 2] = t, this;
	}
	getW(e) {
		let t = this.array[e * this.itemSize + 3];
		return this.normalized && (t = this._denormalize(t)), t;
	}
	setW(e, t) {
		return this.normalized && (t = this._normalize(t)), this.array[e * this.itemSize + 3] = t, this;
	}
	setXY(e, t, n) {
		return e *= this.itemSize, this.normalized && (t = this._normalize(t), n = this._normalize(n)), this.array[e + 0] = t, this.array[e + 1] = n, this;
	}
	setXYZ(e, t, n, r) {
		return e *= this.itemSize, this.normalized && (t = this._normalize(t), n = this._normalize(n), r = this._normalize(r)), this.array[e + 0] = t, this.array[e + 1] = n, this.array[e + 2] = r, this;
	}
	setXYZW(e, t, n, r, i) {
		return e *= this.itemSize, this.normalized && (t = this._normalize(t), n = this._normalize(n), r = this._normalize(r), i = this._normalize(i)), this.array[e + 0] = t, this.array[e + 1] = n, this.array[e + 2] = r, this.array[e + 3] = i, this;
	}
	onUpload(e) {
		return this.onUploadCallback = e, this;
	}
	clone() {
		return new this.constructor(this.array, this.itemSize).copy(this);
	}
	toJSON() {
		let e = {
			itemSize: this.itemSize,
			type: this.array.constructor.name,
			array: Array.from(this.array),
			normalized: this.normalized
		};
		return e.name = this.name, e.usage = this.usage, e.gpuType = this.gpuType, e;
	}
	dispose() {
		this.dispatchEvent({ type: "dispose" });
	}
	_denormalize(e) {
		let t = this._normalizationScale;
		return t === void 0 ? Za(e, this.array) : Math.max(e / t, -1);
	}
	_normalize(e) {
		let t = this._normalizationScale;
		return t === void 0 ? Qa(e, this.array) : Math.round(e * t);
	}
}, Rs = class extends Ls {
	constructor(e, t, n) {
		super(new Uint16Array(e), t, n);
	}
}, zs = class extends Ls {
	constructor(e, t, n) {
		super(new Uint32Array(e), t, n);
	}
}, Bs = class extends Ls {
	constructor(e, t, n) {
		super(new Float32Array(e), t, n);
	}
}, Vs = /*@__PURE__*/ new ys(), Hs = /*@__PURE__*/ new J(), Us = /*@__PURE__*/ new J(), Ws = class {
	constructor(e = new J(), t = -1) {
		this.isSphere = !0, this.center = e, this.radius = t;
	}
	set(e, t) {
		return this.center.copy(e), this.radius = t, this;
	}
	setFromPoints(e, t) {
		let n = this.center;
		t === void 0 ? Vs.setFromPoints(e).getCenter(n) : n.copy(t);
		let r = 0;
		for (let t = 0, i = e.length; t < i; t++) r = Math.max(r, n.distanceToSquared(e[t]));
		return this.radius = Math.sqrt(r), this;
	}
	copy(e) {
		return this.center.copy(e.center), this.radius = e.radius, this;
	}
	isEmpty() {
		return this.radius < 0;
	}
	makeEmpty() {
		return this.center.set(0, 0, 0), this.radius = -1, this;
	}
	containsPoint(e) {
		return e.distanceToSquared(this.center) <= this.radius * this.radius;
	}
	distanceToPoint(e) {
		return e.distanceTo(this.center) - this.radius;
	}
	intersectsSphere(e) {
		let t = this.radius + e.radius;
		return e.center.distanceToSquared(this.center) <= t * t;
	}
	intersectsBox(e) {
		return e.intersectsSphere(this);
	}
	intersectsPlane(e) {
		return Math.abs(e.distanceToPoint(this.center)) <= this.radius;
	}
	clampPoint(e, t) {
		let n = this.center.distanceToSquared(e);
		return t.copy(e), n > this.radius * this.radius && (t.sub(this.center).normalize(), t.multiplyScalar(this.radius).add(this.center)), t;
	}
	getBoundingBox(e) {
		return this.isEmpty() ? (e.makeEmpty(), e) : (e.set(this.center, this.center), e.expandByScalar(this.radius), e);
	}
	applyMatrix4(e) {
		return this.center.applyMatrix4(e), this.radius *= e.getMaxScaleOnAxis(), this;
	}
	translate(e) {
		return this.center.add(e), this;
	}
	expandByPoint(e) {
		if (this.isEmpty()) return this.center.copy(e), this.radius = 0, this;
		Hs.subVectors(e, this.center);
		let t = Hs.lengthSq();
		if (t > this.radius * this.radius) {
			let e = Math.sqrt(t), n = (e - this.radius) * .5;
			this.center.addScaledVector(Hs, n / e), this.radius += n;
		}
		return this;
	}
	union(e) {
		return e.isEmpty() ? this : this.isEmpty() ? (this.copy(e), this) : (this.center.equals(e.center) === !0 ? this.radius = Math.max(this.radius, e.radius) : (Us.subVectors(e.center, this.center).setLength(e.radius), this.expandByPoint(Hs.copy(e.center).add(Us)), this.expandByPoint(Hs.copy(e.center).sub(Us))), this);
	}
	equals(e) {
		return e.center.equals(this.center) && e.radius === this.radius;
	}
	clone() {
		return new this.constructor().copy(this);
	}
	toJSON() {
		return {
			radius: this.radius,
			center: this.center.toArray()
		};
	}
	fromJSON(e) {
		return this.radius = e.radius, this.center.fromArray(e.center), this;
	}
}, Gs = 0, Ks = /*@__PURE__*/ new So(), qs = /*@__PURE__*/ new Yo(), Js = /*@__PURE__*/ new J(), Ys = /*@__PURE__*/ new ys(), Xs = /*@__PURE__*/ new ys(), Zs = /*@__PURE__*/ new J(), Qs = class e extends Ha {
	constructor() {
		super(), this.isBufferGeometry = !0, Object.defineProperty(this, "id", { value: Gs++ }), this.uuid = Ka(), this.name = "", this.type = "BufferGeometry", this.index = null, this.indirect = null, this.indirectOffset = 0, this.attributes = {}, this.morphAttributes = {}, this.morphTargetsRelative = !1, this.groups = [], this.boundingBox = null, this.boundingSphere = null, this.drawRange = {
			start: 0,
			count: Infinity
		}, this.userData = {}, this._transformed = !1;
	}
	getIndex() {
		return this.index;
	}
	setIndex(e) {
		return Array.isArray(e) ? this.index = new (ja(e) ? zs : Rs)(e, 1) : this.index = e, this;
	}
	setIndirect(e, t = 0) {
		return this.indirect = e, this.indirectOffset = t, this;
	}
	getIndirect() {
		return this.indirect;
	}
	getAttribute(e) {
		return this.attributes[e];
	}
	setAttribute(e, t) {
		return this.attributes[e] = t, this;
	}
	deleteAttribute(e) {
		return delete this.attributes[e], this;
	}
	hasAttribute(e) {
		return this.attributes[e] !== void 0;
	}
	addGroup(e, t, n = 0) {
		this.groups.push({
			start: e,
			count: t,
			materialIndex: n
		});
	}
	clearGroups() {
		this.groups = [];
	}
	setDrawRange(e, t) {
		this.drawRange.start = e, this.drawRange.count = t;
	}
	applyMatrix4(e) {
		let t = this.attributes.position;
		t !== void 0 && (t.applyMatrix4(e), t.needsUpdate = !0);
		let n = this.attributes.normal;
		if (n !== void 0) {
			let t = new Y().getNormalMatrix(e);
			n.applyNormalMatrix(t), n.needsUpdate = !0;
		}
		let r = this.attributes.tangent;
		return r !== void 0 && (r.transformDirection(e), r.needsUpdate = !0), this.boundingBox !== null && this.computeBoundingBox(), this.boundingSphere !== null && this.computeBoundingSphere(), this._transformed = !0, this;
	}
	applyQuaternion(e) {
		return Ks.makeRotationFromQuaternion(e), this.applyMatrix4(Ks), this;
	}
	rotateX(e) {
		return Ks.makeRotationX(e), this.applyMatrix4(Ks), this;
	}
	rotateY(e) {
		return Ks.makeRotationY(e), this.applyMatrix4(Ks), this;
	}
	rotateZ(e) {
		return Ks.makeRotationZ(e), this.applyMatrix4(Ks), this;
	}
	translate(e, t, n) {
		return Ks.makeTranslation(e, t, n), this.applyMatrix4(Ks), this;
	}
	scale(e, t, n) {
		return Ks.makeScale(e, t, n), this.applyMatrix4(Ks), this;
	}
	lookAt(e) {
		return qs.lookAt(e), qs.updateMatrix(), this.applyMatrix4(qs.matrix), this;
	}
	center() {
		return this.computeBoundingBox(), this.boundingBox.getCenter(Js).negate(), this.translate(Js.x, Js.y, Js.z), this;
	}
	setFromPoints(e) {
		let t = this.getAttribute("position");
		if (t === void 0) {
			let t = [];
			for (let n = 0, r = e.length; n < r; n++) {
				let r = e[n];
				t.push(r.x, r.y, r.z || 0);
			}
			this.setAttribute("position", new Bs(t, 3));
		} else {
			let n = Math.min(e.length, t.count);
			for (let r = 0; r < n; r++) {
				let n = e[r];
				t.setXYZ(r, n.x, n.y, n.z || 0);
			}
			e.length > t.count && W("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."), t.needsUpdate = !0;
		}
		return this;
	}
	computeBoundingBox() {
		this.boundingBox === null && (this.boundingBox = new ys());
		let e = this.attributes.position, t = this.morphAttributes.position;
		if (e && e.isGLBufferAttribute) {
			G("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.", this), this.boundingBox.set(new J(-Infinity, -Infinity, -Infinity), new J(Infinity, Infinity, Infinity));
			return;
		}
		if (e !== void 0) {
			if (this.boundingBox.setFromBufferAttribute(e), t) for (let e = 0, n = t.length; e < n; e++) {
				let n = t[e];
				Ys.setFromBufferAttribute(n), this.morphTargetsRelative ? (Zs.addVectors(this.boundingBox.min, Ys.min), this.boundingBox.expandByPoint(Zs), Zs.addVectors(this.boundingBox.max, Ys.max), this.boundingBox.expandByPoint(Zs)) : (this.boundingBox.expandByPoint(Ys.min), this.boundingBox.expandByPoint(Ys.max));
			}
		} else this.boundingBox.makeEmpty();
		(isNaN(this.boundingBox.min.x) || isNaN(this.boundingBox.min.y) || isNaN(this.boundingBox.min.z)) && G("BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The \"position\" attribute is likely to have NaN values.", this);
	}
	computeBoundingSphere() {
		this.boundingSphere === null && (this.boundingSphere = new Ws());
		let e = this.attributes.position, t = this.morphAttributes.position;
		if (e && e.isGLBufferAttribute) {
			G("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.", this), this.boundingSphere.set(new J(), Infinity);
			return;
		}
		if (e) {
			let n = this.boundingSphere.center;
			if (Ys.setFromBufferAttribute(e), t) for (let e = 0, n = t.length; e < n; e++) {
				let n = t[e];
				Xs.setFromBufferAttribute(n), this.morphTargetsRelative ? (Zs.addVectors(Ys.min, Xs.min), Ys.expandByPoint(Zs), Zs.addVectors(Ys.max, Xs.max), Ys.expandByPoint(Zs)) : (Ys.expandByPoint(Xs.min), Ys.expandByPoint(Xs.max));
			}
			Ys.getCenter(n);
			let r = 0;
			for (let t = 0, i = e.count; t < i; t++) Zs.fromBufferAttribute(e, t), r = Math.max(r, n.distanceToSquared(Zs));
			if (t) for (let i = 0, a = t.length; i < a; i++) {
				let a = t[i], o = this.morphTargetsRelative;
				for (let t = 0, i = a.count; t < i; t++) Zs.fromBufferAttribute(a, t), o && (Js.fromBufferAttribute(e, t), Zs.add(Js)), r = Math.max(r, n.distanceToSquared(Zs));
			}
			this.boundingSphere.radius = Math.sqrt(r), isNaN(this.boundingSphere.radius) && G("BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The \"position\" attribute is likely to have NaN values.", this);
		}
	}
	computeTangents() {
		let e = this.index, t = this.attributes;
		if (e === null || t.position === void 0 || t.normal === void 0 || t.uv === void 0) {
			G("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");
			return;
		}
		let n = t.position, r = t.normal, i = t.uv, a = this.getAttribute("tangent");
		(a === void 0 || a.count !== n.count) && (a = new Ls(new Float32Array(4 * n.count), 4), this.setAttribute("tangent", a));
		let o = [], s = [], c = new Uint8Array(n.count);
		for (let e = 0; e < n.count; e++) o[e] = new J(), s[e] = new J();
		let l = new J(), u = new J(), d = new J(), f = new q(), p = new q(), m = new q(), h = new J(), g = new J();
		function _(e, t, r) {
			c[e] = c[t] = c[r] = 1, l.fromBufferAttribute(n, e), u.fromBufferAttribute(n, t), d.fromBufferAttribute(n, r), f.fromBufferAttribute(i, e), p.fromBufferAttribute(i, t), m.fromBufferAttribute(i, r), u.sub(l), d.sub(l), p.sub(f), m.sub(f);
			let a = 1 / (p.x * m.y - m.x * p.y);
			isFinite(a) && (h.copy(u).multiplyScalar(m.y).addScaledVector(d, -p.y).multiplyScalar(a), g.copy(d).multiplyScalar(p.x).addScaledVector(u, -m.x).multiplyScalar(a), o[e].add(h), o[t].add(h), o[r].add(h), s[e].add(g), s[t].add(g), s[r].add(g));
		}
		let v = this.groups;
		v.length === 0 && (v = [{
			start: 0,
			count: e.count
		}]);
		for (let t = 0, n = v.length; t < n; ++t) {
			let n = v[t], r = n.start, i = n.count;
			for (let t = r, n = r + i; t < n; t += 3) _(e.getX(t + 0), e.getX(t + 1), e.getX(t + 2));
		}
		let y = new J(), b = new J(), x = new J(), S = new J();
		function C(e) {
			x.fromBufferAttribute(r, e), S.copy(x);
			let t = o[e];
			y.copy(t), y.sub(x.multiplyScalar(x.dot(t))).normalize(), b.crossVectors(S, t);
			let n = b.dot(s[e]) < 0 ? -1 : 1;
			a.setXYZW(e, y.x, y.y, y.z, n);
		}
		for (let e = 0, t = n.count; e < t; ++e) c[e] && C(e);
		this._transformed = !0;
	}
	computeVertexNormals() {
		let e = this.index, t = this.getAttribute("position");
		if (t !== void 0) {
			let n = this.getAttribute("normal");
			if (n === void 0 || n.count !== t.count) n = new Ls(new Float32Array(t.count * 3), 3), this.setAttribute("normal", n);
			else for (let e = 0, t = n.count; e < t; e++) n.setXYZ(e, 0, 0, 0);
			let r = new J(), i = new J(), a = new J(), o = new J(), s = new J(), c = new J(), l = new J(), u = new J();
			if (e) for (let d = 0, f = e.count; d < f; d += 3) {
				let f = e.getX(d + 0), p = e.getX(d + 1), m = e.getX(d + 2);
				r.fromBufferAttribute(t, f), i.fromBufferAttribute(t, p), a.fromBufferAttribute(t, m), l.subVectors(a, i), u.subVectors(r, i), l.cross(u), o.fromBufferAttribute(n, f), s.fromBufferAttribute(n, p), c.fromBufferAttribute(n, m), o.add(l), s.add(l), c.add(l), n.setXYZ(f, o.x, o.y, o.z), n.setXYZ(p, s.x, s.y, s.z), n.setXYZ(m, c.x, c.y, c.z);
			}
			else for (let e = 0, o = t.count; e < o; e += 3) r.fromBufferAttribute(t, e + 0), i.fromBufferAttribute(t, e + 1), a.fromBufferAttribute(t, e + 2), l.subVectors(a, i), u.subVectors(r, i), l.cross(u), n.setXYZ(e + 0, l.x, l.y, l.z), n.setXYZ(e + 1, l.x, l.y, l.z), n.setXYZ(e + 2, l.x, l.y, l.z);
			this.normalizeNormals(), n.needsUpdate = !0;
		}
	}
	normalizeNormals() {
		let e = this.attributes.normal;
		for (let t = 0, n = e.count; t < n; t++) Zs.fromBufferAttribute(e, t), Zs.normalize(), e.setXYZ(t, Zs.x, Zs.y, Zs.z);
	}
	toNonIndexed() {
		function t(e, t) {
			let n = e.array, r = e.itemSize, i = e.normalized, a = new n.constructor(t.length * r), o = 0, s = 0;
			for (let i = 0, c = t.length; i < c; i++) {
				o = e.isInterleavedBufferAttribute ? t[i] * e.data.stride + e.offset : t[i] * r;
				for (let e = 0; e < r; e++) a[s++] = n[o++];
			}
			return new Ls(a, r, i);
		}
		if (this.index === null) return W("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."), this;
		let n = new e(), r = this.index.array, i = this.attributes;
		for (let e in i) {
			let a = i[e], o = t(a, r);
			n.setAttribute(e, o);
		}
		let a = this.morphAttributes;
		for (let e in a) {
			let i = [], o = a[e];
			for (let e = 0, n = o.length; e < n; e++) {
				let n = o[e], a = t(n, r);
				i.push(a);
			}
			n.morphAttributes[e] = i;
		}
		n.morphTargetsRelative = this.morphTargetsRelative;
		let o = this.groups;
		for (let e = 0, t = o.length; e < t; e++) {
			let t = o[e];
			n.addGroup(t.start, t.count, t.materialIndex);
		}
		return n;
	}
	toJSON() {
		let e = { metadata: {
			version: 4.7,
			type: "BufferGeometry",
			generator: "BufferGeometry.toJSON"
		} };
		if (e.uuid = this.uuid, e.type = this.parameters !== void 0 && this._transformed === !0 ? "BufferGeometry" : this.type, e.name = this.name, Object.keys(this.userData).length > 0 && (e.userData = this.userData), this.parameters !== void 0 && this._transformed !== !0) {
			let t = this.parameters;
			for (let n in t) t[n] !== void 0 && (e[n] = t[n]);
			return e;
		}
		e.data = { attributes: {} };
		let t = this.index;
		t !== null && (e.data.index = {
			type: t.array.constructor.name,
			array: Array.prototype.slice.call(t.array)
		});
		let n = this.attributes;
		for (let t in n) {
			let r = n[t];
			e.data.attributes[t] = r.toJSON(e.data);
		}
		let r = {}, i = !1;
		for (let t in this.morphAttributes) {
			let n = this.morphAttributes[t], a = [];
			for (let t = 0, r = n.length; t < r; t++) {
				let r = n[t];
				a.push(r.toJSON(e.data));
			}
			a.length > 0 && (r[t] = a, i = !0);
		}
		i && (e.data.morphAttributes = r, e.data.morphTargetsRelative = this.morphTargetsRelative);
		let a = this.groups;
		a.length > 0 && (e.data.groups = JSON.parse(JSON.stringify(a)));
		let o = this.boundingSphere;
		return o !== null && (e.data.boundingSphere = o.toJSON()), e;
	}
	clone() {
		return new this.constructor().copy(this);
	}
	copy(e) {
		this.index = null, this.attributes = {}, this.morphAttributes = {}, this.groups = [], this.boundingBox = null, this.boundingSphere = null;
		let t = {};
		this.name = e.name;
		let n = e.index;
		n !== null && this.setIndex(n.clone());
		let r = e.attributes;
		for (let e in r) {
			let n = r[e];
			this.setAttribute(e, n.clone(t));
		}
		let i = e.morphAttributes;
		for (let e in i) {
			let n = [], r = i[e];
			for (let e = 0, i = r.length; e < i; e++) n.push(r[e].clone(t));
			this.morphAttributes[e] = n;
		}
		this.morphTargetsRelative = e.morphTargetsRelative;
		let a = e.groups;
		for (let e = 0, t = a.length; e < t; e++) {
			let t = a[e];
			this.addGroup(t.start, t.count, t.materialIndex);
		}
		let o = e.boundingBox;
		o !== null && (this.boundingBox = o.clone());
		let s = e.boundingSphere;
		return s !== null && (this.boundingSphere = s.clone()), this.drawRange.start = e.drawRange.start, this.drawRange.count = e.drawRange.count, this.userData = e.userData, this._transformed = e._transformed, this;
	}
	dispose() {
		this.dispatchEvent({ type: "dispose" });
	}
}, $s = class {
	constructor(e, t) {
		this.isInterleavedBuffer = !0, this.array = e, this.stride = t, this.count = e === void 0 ? 0 : e.length / t, this.usage = Oa, this.updateRanges = [], this.version = 0, this.uuid = Ka();
	}
	onUploadCallback() {}
	set needsUpdate(e) {
		e === !0 && this.version++;
	}
	setUsage(e) {
		return this.usage = e, this;
	}
	addUpdateRange(e, t) {
		this.updateRanges.push({
			start: e,
			count: t
		});
	}
	clearUpdateRanges() {
		this.updateRanges.length = 0;
	}
	copy(e) {
		return this.array = new e.array.constructor(e.array), this.count = e.count, this.stride = e.stride, this.usage = e.usage, this;
	}
	copyAt(e, t, n) {
		e *= this.stride, n *= t.stride;
		for (let r = 0, i = this.stride; r < i; r++) this.array[e + r] = t.array[n + r];
		return this;
	}
	set(e, t = 0) {
		return this.array.set(e, t), this;
	}
	clone(e) {
		e.arrayBuffers === void 0 && (e.arrayBuffers = {});
		let t = ec(this.array);
		e.arrayBuffers[t] === void 0 && (e.arrayBuffers[t] = this.array.slice(0).buffer);
		let n = new this.array.constructor(e.arrayBuffers[t]), r = new this.constructor(n, this.stride);
		return r.setUsage(this.usage), r;
	}
	onUpload(e) {
		return this.onUploadCallback = e, this;
	}
	toJSON(e) {
		e.arrayBuffers === void 0 && (e.arrayBuffers = {});
		let t = ec(this.array);
		e.arrayBuffers[t] === void 0 && (e.arrayBuffers[t] = Array.from(new Uint32Array(this.array.slice(0).buffer)));
		let n = {
			uuid: this.uuid,
			buffer: t,
			type: this.array.constructor.name,
			stride: this.stride
		};
		return n.usage = this.usage, n;
	}
};
function ec(e) {
	return e.buffer._uuid === void 0 && (e.buffer._uuid = Ka()), e.byteOffset === 0 && e.byteLength === e.buffer.byteLength ? e.buffer._uuid : e.buffer._uuid + ":" + e.byteOffset + ":" + e.byteLength;
}
var tc = /*@__PURE__*/ new J(), nc = class e {
	constructor(e, t, n, r = !1) {
		this.isInterleavedBufferAttribute = !0, this.name = "", this.data = e, this.itemSize = t, this.offset = n, this.normalized = r, this._normalizationScale = e === void 0 ? void 0 : Xa(e.array);
	}
	get count() {
		return this.data.count;
	}
	get array() {
		return this.data.array;
	}
	set needsUpdate(e) {
		this.data.needsUpdate = e;
	}
	applyMatrix4(e) {
		for (let t = 0, n = this.data.count; t < n; t++) tc.fromBufferAttribute(this, t), tc.applyMatrix4(e), this.setXYZ(t, tc.x, tc.y, tc.z);
		return this;
	}
	applyNormalMatrix(e) {
		for (let t = 0, n = this.count; t < n; t++) tc.fromBufferAttribute(this, t), tc.applyNormalMatrix(e), this.setXYZ(t, tc.x, tc.y, tc.z);
		return this;
	}
	transformDirection(e) {
		for (let t = 0, n = this.count; t < n; t++) tc.fromBufferAttribute(this, t), tc.transformDirection(e), this.setXYZ(t, tc.x, tc.y, tc.z);
		return this;
	}
	getComponent(e, t) {
		let n = this.array[e * this.data.stride + this.offset + t];
		return this.normalized && (n = this._denormalize(n)), n;
	}
	setComponent(e, t, n) {
		return this.normalized && (n = this._normalize(n)), this.data.array[e * this.data.stride + this.offset + t] = n, this;
	}
	setX(e, t) {
		return this.normalized && (t = this._normalize(t)), this.data.array[e * this.data.stride + this.offset] = t, this;
	}
	setY(e, t) {
		return this.normalized && (t = this._normalize(t)), this.data.array[e * this.data.stride + this.offset + 1] = t, this;
	}
	setZ(e, t) {
		return this.normalized && (t = this._normalize(t)), this.data.array[e * this.data.stride + this.offset + 2] = t, this;
	}
	setW(e, t) {
		return this.normalized && (t = this._normalize(t)), this.data.array[e * this.data.stride + this.offset + 3] = t, this;
	}
	getX(e) {
		let t = this.data.array[e * this.data.stride + this.offset];
		return this.normalized && (t = this._denormalize(t)), t;
	}
	getY(e) {
		let t = this.data.array[e * this.data.stride + this.offset + 1];
		return this.normalized && (t = this._denormalize(t)), t;
	}
	getZ(e) {
		let t = this.data.array[e * this.data.stride + this.offset + 2];
		return this.normalized && (t = this._denormalize(t)), t;
	}
	getW(e) {
		let t = this.data.array[e * this.data.stride + this.offset + 3];
		return this.normalized && (t = this._denormalize(t)), t;
	}
	setXY(e, t, n) {
		return e = e * this.data.stride + this.offset, this.normalized && (t = this._normalize(t), n = this._normalize(n)), this.data.array[e + 0] = t, this.data.array[e + 1] = n, this;
	}
	setXYZ(e, t, n, r) {
		return e = e * this.data.stride + this.offset, this.normalized && (t = this._normalize(t), n = this._normalize(n), r = this._normalize(r)), this.data.array[e + 0] = t, this.data.array[e + 1] = n, this.data.array[e + 2] = r, this;
	}
	setXYZW(e, t, n, r, i) {
		return e = e * this.data.stride + this.offset, this.normalized && (t = this._normalize(t), n = this._normalize(n), r = this._normalize(r), i = this._normalize(i)), this.data.array[e + 0] = t, this.data.array[e + 1] = n, this.data.array[e + 2] = r, this.data.array[e + 3] = i, this;
	}
	clone(t) {
		if (t === void 0) {
			La("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");
			let e = [];
			for (let t = 0; t < this.count; t++) {
				let n = t * this.data.stride + this.offset;
				for (let t = 0; t < this.itemSize; t++) e.push(this.data.array[n + t]);
			}
			return new Ls(new this.array.constructor(e), this.itemSize, this.normalized);
		} else return t.interleavedBuffers === void 0 && (t.interleavedBuffers = {}), t.interleavedBuffers[this.data.uuid] === void 0 && (t.interleavedBuffers[this.data.uuid] = this.data.clone(t)), new e(t.interleavedBuffers[this.data.uuid], this.itemSize, this.offset, this.normalized);
	}
	toJSON(e) {
		if (e === void 0) {
			La("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");
			let e = [];
			for (let t = 0; t < this.count; t++) {
				let n = t * this.data.stride + this.offset;
				for (let t = 0; t < this.itemSize; t++) e.push(this.data.array[n + t]);
			}
			return {
				itemSize: this.itemSize,
				type: this.array.constructor.name,
				array: e,
				normalized: this.normalized
			};
		} else return e.interleavedBuffers === void 0 && (e.interleavedBuffers = {}), e.interleavedBuffers[this.data.uuid] === void 0 && (e.interleavedBuffers[this.data.uuid] = this.data.toJSON(e)), {
			isInterleavedBufferAttribute: !0,
			itemSize: this.itemSize,
			data: this.data.uuid,
			offset: this.offset,
			normalized: this.normalized
		};
	}
	_denormalize(e) {
		let t = this._normalizationScale;
		return t === void 0 ? Za(e, this.data.array) : Math.max(e / t, -1);
	}
	_normalize(e) {
		let t = this._normalizationScale;
		return t === void 0 ? Qa(e, this.data.array) : Math.round(e * t);
	}
}, rc = /*@__PURE__*/ new J(), ic = /*@__PURE__*/ new J(), ac = /*@__PURE__*/ new Y(), oc = class {
	constructor(e = new J(1, 0, 0), t = 0) {
		this.isPlane = !0, this.normal = e, this.constant = t;
	}
	set(e, t) {
		return this.normal.copy(e), this.constant = t, this;
	}
	setComponents(e, t, n, r) {
		return this.normal.set(e, t, n), this.constant = r, this;
	}
	setFromNormalAndCoplanarPoint(e, t) {
		return this.normal.copy(e), this.constant = -t.dot(this.normal), this;
	}
	setFromCoplanarPoints(e, t, n) {
		let r = rc.subVectors(n, t).cross(ic.subVectors(e, t)).normalize();
		return this.setFromNormalAndCoplanarPoint(r, e), this;
	}
	copy(e) {
		return this.normal.copy(e.normal), this.constant = e.constant, this;
	}
	normalize() {
		let e = 1 / this.normal.length();
		return this.normal.multiplyScalar(e), this.constant *= e, this;
	}
	negate() {
		return this.constant *= -1, this.normal.negate(), this;
	}
	distanceToPoint(e) {
		return this.normal.dot(e) + this.constant;
	}
	distanceToSphere(e) {
		return this.distanceToPoint(e.center) - e.radius;
	}
	projectPoint(e, t) {
		return t.copy(e).addScaledVector(this.normal, -this.distanceToPoint(e));
	}
	intersectLine(e, t, n = !0) {
		let r = e.delta(rc), i = this.normal.dot(r);
		if (i === 0) return this.distanceToPoint(e.start) === 0 ? t.copy(e.start) : null;
		let a = -(e.start.dot(this.normal) + this.constant) / i;
		return n === !0 && (a < 0 || a > 1) ? null : t.copy(e.start).addScaledVector(r, a);
	}
	intersectsLine(e) {
		let t = this.distanceToPoint(e.start), n = this.distanceToPoint(e.end);
		return t < 0 && n > 0 || n < 0 && t > 0;
	}
	intersectsBox(e) {
		return e.intersectsPlane(this);
	}
	intersectsSphere(e) {
		return e.intersectsPlane(this);
	}
	coplanarPoint(e) {
		return e.copy(this.normal).multiplyScalar(-this.constant);
	}
	applyMatrix4(e, t) {
		let n = t || ac.getNormalMatrix(e), r = this.coplanarPoint(rc).applyMatrix4(e), i = this.normal.applyMatrix3(n).normalize();
		return this.constant = -r.dot(i), this;
	}
	translate(e) {
		return this.constant -= e.dot(this.normal), this;
	}
	equals(e) {
		return e.normal.equals(this.normal) && e.constant === this.constant;
	}
	clone() {
		return new this.constructor().copy(this);
	}
	toJSON() {
		return {
			normal: this.normal.toArray(),
			constant: this.constant
		};
	}
	fromJSON(e) {
		return this.normal.fromArray(e.normal), this.constant = e.constant, this;
	}
}, sc = 0, cc = class extends Ha {
	constructor() {
		super(), this.isMaterial = !0, Object.defineProperty(this, "id", { value: sc++ }), this.uuid = Ka(), this.name = "", this.type = "Material", this.blending = 1, this.side = 0, this.vertexColors = !1, this.opacity = 1, this.transparent = !1, this.alphaHash = !1, this.blendSrc = 204, this.blendDst = 205, this.blendEquation = 100, this.blendSrcAlpha = null, this.blendDstAlpha = null, this.blendEquationAlpha = null, this.blendColor = new Z(0, 0, 0), this.blendAlpha = 0, this.depthFunc = 3, this.depthTest = !0, this.depthWrite = !0, this.stencilWriteMask = 255, this.stencilFunc = 519, this.stencilRef = 0, this.stencilFuncMask = 255, this.stencilFail = Ea, this.stencilZFail = Ea, this.stencilZPass = Ea, this.stencilWrite = !1, this.clippingPlanes = null, this.clipIntersection = !1, this.clipShadows = !1, this.shadowSide = null, this.colorWrite = !0, this.precision = null, this.polygonOffset = !1, this.polygonOffsetFactor = 0, this.polygonOffsetUnits = 0, this.dithering = !1, this.alphaToCoverage = !1, this.premultipliedAlpha = !1, this.forceSinglePass = !1, this.allowOverride = !0, this.visible = !0, this.toneMapped = !0, this.userData = {}, this.version = 0, this._alphaTest = 0;
	}
	get alphaTest() {
		return this._alphaTest;
	}
	set alphaTest(e) {
		this._alphaTest > 0 != e > 0 && this.version++, this._alphaTest = e;
	}
	onBeforeRender() {}
	onBeforeCompile() {}
	customProgramCacheKey() {
		return this.onBeforeCompile.toString();
	}
	setValues(e) {
		if (e !== void 0) for (let t in e) {
			let n = e[t];
			if (n === void 0) {
				W(`Material: parameter '${t}' has value of undefined.`);
				continue;
			}
			let r = this[t];
			if (r === void 0) {
				W(`Material: '${t}' is not a property of THREE.${this.type}.`);
				continue;
			}
			r && r.isColor ? r.set(n) : r && r.isVector2 && n && n.isVector2 || r && r.isEuler && n && n.isEuler || r && r.isVector3 && n && n.isVector3 ? r.copy(n) : this[t] = n;
		}
	}
	toJSON(e) {
		let t = e === void 0 || typeof e == "string";
		t && (e = {
			textures: {},
			images: {}
		});
		let n = { metadata: {
			version: 4.7,
			type: "Material",
			generator: "Material.toJSON"
		} };
		n.uuid = this.uuid, n.type = this.type, n.blending = this.blending, n.side = this.side, n.shadowSide = this.shadowSide, n.vertexColors = this.vertexColors, n.opacity = this.opacity, n.transparent = this.transparent, n.blendSrc = this.blendSrc, n.blendDst = this.blendDst, n.blendEquation = this.blendEquation, n.blendSrcAlpha = this.blendSrcAlpha, n.blendDstAlpha = this.blendDstAlpha, n.blendEquationAlpha = this.blendEquationAlpha, n.blendColor = this.blendColor.getHex(), n.blendAlpha = this.blendAlpha, n.depthFunc = this.depthFunc, n.depthTest = this.depthTest, n.depthWrite = this.depthWrite, n.colorWrite = this.colorWrite, n.clipIntersection = this.clipIntersection, n.clipShadows = this.clipShadows, n.stencilWriteMask = this.stencilWriteMask, n.stencilFunc = this.stencilFunc, n.stencilRef = this.stencilRef, n.stencilFuncMask = this.stencilFuncMask, n.stencilFail = this.stencilFail, n.stencilZFail = this.stencilZFail, n.stencilZPass = this.stencilZPass, n.stencilWrite = this.stencilWrite, n.polygonOffset = this.polygonOffset, n.polygonOffsetFactor = this.polygonOffsetFactor, n.polygonOffsetUnits = this.polygonOffsetUnits, n.dithering = this.dithering, n.alphaTest = this.alphaTest, n.alphaHash = this.alphaHash, n.alphaToCoverage = this.alphaToCoverage, n.premultipliedAlpha = this.premultipliedAlpha, n.forceSinglePass = this.forceSinglePass, n.allowOverride = this.allowOverride, n.visible = this.visible, n.toneMapped = this.toneMapped, n.name = this.name, this.color && this.color.isColor && (n.color = this.color.getHex()), this.roughness !== void 0 && (n.roughness = this.roughness), this.metalness !== void 0 && (n.metalness = this.metalness), this.sheen !== void 0 && (n.sheen = this.sheen), this.sheenColor && this.sheenColor.isColor && (n.sheenColor = this.sheenColor.getHex()), this.sheenRoughness !== void 0 && (n.sheenRoughness = this.sheenRoughness), this.emissive && this.emissive.isColor && (n.emissive = this.emissive.getHex()), this.emissiveIntensity !== void 0 && (n.emissiveIntensity = this.emissiveIntensity), this.specular && this.specular.isColor && (n.specular = this.specular.getHex()), this.specularIntensity !== void 0 && (n.specularIntensity = this.specularIntensity), this.specularColor && this.specularColor.isColor && (n.specularColor = this.specularColor.getHex()), this.shininess !== void 0 && (n.shininess = this.shininess), this.clearcoat !== void 0 && (n.clearcoat = this.clearcoat), this.clearcoatRoughness !== void 0 && (n.clearcoatRoughness = this.clearcoatRoughness), this.diffuseRoughness !== void 0 && (n.diffuseRoughness = this.diffuseRoughness), this.diffuseRoughnessMap && this.diffuseRoughnessMap.isTexture && (n.diffuseRoughnessMap = this.diffuseRoughnessMap.toJSON(e).uuid), this.clearcoatMap && this.clearcoatMap.isTexture && (n.clearcoatMap = this.clearcoatMap.toJSON(e).uuid), this.clearcoatRoughnessMap && this.clearcoatRoughnessMap.isTexture && (n.clearcoatRoughnessMap = this.clearcoatRoughnessMap.toJSON(e).uuid), this.clearcoatNormalMap && this.clearcoatNormalMap.isTexture && (n.clearcoatNormalMap = this.clearcoatNormalMap.toJSON(e).uuid, n.clearcoatNormalScale = this.clearcoatNormalScale.toArray()), this.sheenColorMap && this.sheenColorMap.isTexture && (n.sheenColorMap = this.sheenColorMap.toJSON(e).uuid), this.sheenRoughnessMap && this.sheenRoughnessMap.isTexture && (n.sheenRoughnessMap = this.sheenRoughnessMap.toJSON(e).uuid), this.dispersion !== void 0 && (n.dispersion = this.dispersion), this.retroreflectivity !== void 0 && (n.retroreflectivity = this.retroreflectivity), this.iridescence !== void 0 && (n.iridescence = this.iridescence), this.iridescenceIOR !== void 0 && (n.iridescenceIOR = this.iridescenceIOR), this.iridescenceThicknessMinimum !== void 0 && (n.iridescenceThicknessMinimum = this.iridescenceThicknessMinimum), this.iridescenceThicknessMaximum !== void 0 && (n.iridescenceThicknessMaximum = this.iridescenceThicknessMaximum), this.iridescenceMap && this.iridescenceMap.isTexture && (n.iridescenceMap = this.iridescenceMap.toJSON(e).uuid), this.iridescenceThicknessMap && this.iridescenceThicknessMap.isTexture && (n.iridescenceThicknessMap = this.iridescenceThicknessMap.toJSON(e).uuid), this.anisotropy !== void 0 && (n.anisotropy = this.anisotropy), this.anisotropyRotation !== void 0 && (n.anisotropyRotation = this.anisotropyRotation), this.anisotropyMap && this.anisotropyMap.isTexture && (n.anisotropyMap = this.anisotropyMap.toJSON(e).uuid), this.map && this.map.isTexture && (n.map = this.map.toJSON(e).uuid), this.matcap && this.matcap.isTexture && (n.matcap = this.matcap.toJSON(e).uuid), this.alphaMap && this.alphaMap.isTexture && (n.alphaMap = this.alphaMap.toJSON(e).uuid), this.lightMap && this.lightMap.isTexture && (n.lightMap = this.lightMap.toJSON(e).uuid, n.lightMapIntensity = this.lightMapIntensity), this.aoMap && this.aoMap.isTexture && (n.aoMap = this.aoMap.toJSON(e).uuid, n.aoMapIntensity = this.aoMapIntensity), this.bumpMap && this.bumpMap.isTexture && (n.bumpMap = this.bumpMap.toJSON(e).uuid, n.bumpScale = this.bumpScale), this.normalMap && this.normalMap.isTexture && (n.normalMap = this.normalMap.toJSON(e).uuid, n.normalMapType = this.normalMapType, n.normalScale = this.normalScale.toArray()), this.displacementMap && this.displacementMap.isTexture && (n.displacementMap = this.displacementMap.toJSON(e).uuid, n.displacementScale = this.displacementScale, n.displacementBias = this.displacementBias), this.roughnessMap && this.roughnessMap.isTexture && (n.roughnessMap = this.roughnessMap.toJSON(e).uuid), this.metalnessMap && this.metalnessMap.isTexture && (n.metalnessMap = this.metalnessMap.toJSON(e).uuid), this.emissiveMap && this.emissiveMap.isTexture && (n.emissiveMap = this.emissiveMap.toJSON(e).uuid), this.specularMap && this.specularMap.isTexture && (n.specularMap = this.specularMap.toJSON(e).uuid), this.specularIntensityMap && this.specularIntensityMap.isTexture && (n.specularIntensityMap = this.specularIntensityMap.toJSON(e).uuid), this.specularColorMap && this.specularColorMap.isTexture && (n.specularColorMap = this.specularColorMap.toJSON(e).uuid), this.envMap && this.envMap.isTexture && (n.envMap = this.envMap.toJSON(e).uuid, this.combine !== void 0 && (n.combine = this.combine)), this.envMapRotation !== void 0 && (n.envMapRotation = this.envMapRotation.toArray()), this.envMapIntensity !== void 0 && (n.envMapIntensity = this.envMapIntensity), this.reflectivity !== void 0 && (n.reflectivity = this.reflectivity), this.refractionRatio !== void 0 && (n.refractionRatio = this.refractionRatio), this.gradientMap && this.gradientMap.isTexture && (n.gradientMap = this.gradientMap.toJSON(e).uuid), this.transmission !== void 0 && (n.transmission = this.transmission), this.transmissionMap && this.transmissionMap.isTexture && (n.transmissionMap = this.transmissionMap.toJSON(e).uuid), this.thickness !== void 0 && (n.thickness = this.thickness), this.thicknessMap && this.thicknessMap.isTexture && (n.thicknessMap = this.thicknessMap.toJSON(e).uuid), this.attenuationDistance !== void 0 && (n.attenuationDistance = this.attenuationDistance), this.attenuationColor !== void 0 && (n.attenuationColor = this.attenuationColor.getHex()), this.size !== void 0 && (n.size = this.size), this.sizeAttenuation !== void 0 && (n.sizeAttenuation = this.sizeAttenuation), Array.isArray(this.clippingPlanes) && this.clippingPlanes.length > 0 && (n.clippingPlanes = this.clippingPlanes.map((e) => e.toJSON())), this.rotation !== void 0 && (n.rotation = this.rotation), this.depthPacking !== void 0 && (n.depthPacking = this.depthPacking), this.linewidth !== void 0 && (n.linewidth = this.linewidth), this.linecap !== void 0 && (n.linecap = this.linecap), this.linejoin !== void 0 && (n.linejoin = this.linejoin), this.dashSize !== void 0 && (n.dashSize = this.dashSize), this.gapSize !== void 0 && (n.gapSize = this.gapSize), this.scale !== void 0 && (n.scale = this.scale), this.wireframe !== void 0 && (n.wireframe = this.wireframe), this.wireframeLinewidth !== void 0 && (n.wireframeLinewidth = this.wireframeLinewidth), this.wireframeLinecap !== void 0 && (n.wireframeLinecap = this.wireframeLinecap), this.wireframeLinejoin !== void 0 && (n.wireframeLinejoin = this.wireframeLinejoin), this.flatShading !== void 0 && (n.flatShading = this.flatShading), this.fog !== void 0 && (n.fog = this.fog), Object.keys(this.userData).length > 0 && (n.userData = this.userData);
		function r(e) {
			let t = [];
			for (let n in e) {
				let r = e[n];
				delete r.metadata, t.push(r);
			}
			return t;
		}
		if (t) {
			let t = r(e.textures), i = r(e.images);
			t.length > 0 && (n.textures = t), i.length > 0 && (n.images = i);
		}
		return n;
	}
	fromJSON(e, t) {
		if (e.uuid !== void 0 && (this.uuid = e.uuid), e.name !== void 0 && (this.name = e.name), e.color !== void 0 && this.color !== void 0 && this.color.setHex(e.color), e.roughness !== void 0 && (this.roughness = e.roughness), e.metalness !== void 0 && (this.metalness = e.metalness), e.sheen !== void 0 && (this.sheen = e.sheen), e.sheenColor !== void 0 && (this.sheenColor = new Z().setHex(e.sheenColor)), e.sheenRoughness !== void 0 && (this.sheenRoughness = e.sheenRoughness), e.emissive !== void 0 && this.emissive !== void 0 && this.emissive.setHex(e.emissive), e.specular !== void 0 && this.specular !== void 0 && this.specular.setHex(e.specular), e.specularIntensity !== void 0 && (this.specularIntensity = e.specularIntensity), e.specularColor !== void 0 && this.specularColor !== void 0 && this.specularColor.setHex(e.specularColor), e.shininess !== void 0 && (this.shininess = e.shininess), e.clearcoat !== void 0 && (this.clearcoat = e.clearcoat), e.clearcoatRoughness !== void 0 && (this.clearcoatRoughness = e.clearcoatRoughness), e.diffuseRoughness !== void 0 && (this.diffuseRoughness = e.diffuseRoughness), e.dispersion !== void 0 && (this.dispersion = e.dispersion), e.retroreflectivity !== void 0 && (this.retroreflectivity = e.retroreflectivity), e.iridescence !== void 0 && (this.iridescence = e.iridescence), e.iridescenceIOR !== void 0 && (this.iridescenceIOR = e.iridescenceIOR), e.iridescenceThicknessMinimum !== void 0 && (this.iridescenceThicknessMinimum = e.iridescenceThicknessMinimum), e.iridescenceThicknessMaximum !== void 0 && (this.iridescenceThicknessMaximum = e.iridescenceThicknessMaximum), e.iridescenceThicknessRange !== void 0 && (this.iridescenceThicknessMinimum = e.iridescenceThicknessRange[0], this.iridescenceThicknessMaximum = e.iridescenceThicknessRange[1]), e.transmission !== void 0 && (this.transmission = e.transmission), e.thickness !== void 0 && (this.thickness = e.thickness), e.attenuationDistance !== void 0 && (this.attenuationDistance = e.attenuationDistance), e.attenuationColor !== void 0 && this.attenuationColor !== void 0 && this.attenuationColor.setHex(e.attenuationColor), e.anisotropy !== void 0 && (this.anisotropy = e.anisotropy), e.anisotropyRotation !== void 0 && (this.anisotropyRotation = e.anisotropyRotation), e.fog !== void 0 && (this.fog = e.fog), e.flatShading !== void 0 && (this.flatShading = e.flatShading), e.blending !== void 0 && (this.blending = e.blending), e.combine !== void 0 && (this.combine = e.combine), e.side !== void 0 && (this.side = e.side), e.shadowSide !== void 0 && (this.shadowSide = e.shadowSide), e.opacity !== void 0 && (this.opacity = e.opacity), e.transparent !== void 0 && (this.transparent = e.transparent), e.alphaTest !== void 0 && (this.alphaTest = e.alphaTest), e.alphaHash !== void 0 && (this.alphaHash = e.alphaHash), e.depthFunc !== void 0 && (this.depthFunc = e.depthFunc), e.depthTest !== void 0 && (this.depthTest = e.depthTest), e.depthWrite !== void 0 && (this.depthWrite = e.depthWrite), e.colorWrite !== void 0 && (this.colorWrite = e.colorWrite), e.clippingPlanes !== void 0 && (this.clippingPlanes = e.clippingPlanes.map((e) => new oc().fromJSON(e))), e.clipIntersection !== void 0 && (this.clipIntersection = e.clipIntersection), e.clipShadows !== void 0 && (this.clipShadows = e.clipShadows), e.depthPacking !== void 0 && (this.depthPacking = e.depthPacking), e.blendSrc !== void 0 && (this.blendSrc = e.blendSrc), e.blendDst !== void 0 && (this.blendDst = e.blendDst), e.blendEquation !== void 0 && (this.blendEquation = e.blendEquation), e.blendSrcAlpha !== void 0 && (this.blendSrcAlpha = e.blendSrcAlpha), e.blendDstAlpha !== void 0 && (this.blendDstAlpha = e.blendDstAlpha), e.blendEquationAlpha !== void 0 && (this.blendEquationAlpha = e.blendEquationAlpha), e.blendColor !== void 0 && this.blendColor !== void 0 && this.blendColor.setHex(e.blendColor), e.blendAlpha !== void 0 && (this.blendAlpha = e.blendAlpha), e.stencilWriteMask !== void 0 && (this.stencilWriteMask = e.stencilWriteMask), e.stencilFunc !== void 0 && (this.stencilFunc = e.stencilFunc), e.stencilRef !== void 0 && (this.stencilRef = e.stencilRef), e.stencilFuncMask !== void 0 && (this.stencilFuncMask = e.stencilFuncMask), e.stencilFail !== void 0 && (this.stencilFail = e.stencilFail), e.stencilZFail !== void 0 && (this.stencilZFail = e.stencilZFail), e.stencilZPass !== void 0 && (this.stencilZPass = e.stencilZPass), e.stencilWrite !== void 0 && (this.stencilWrite = e.stencilWrite), e.wireframe !== void 0 && (this.wireframe = e.wireframe), e.wireframeLinewidth !== void 0 && (this.wireframeLinewidth = e.wireframeLinewidth), e.wireframeLinecap !== void 0 && (this.wireframeLinecap = e.wireframeLinecap), e.wireframeLinejoin !== void 0 && (this.wireframeLinejoin = e.wireframeLinejoin), e.rotation !== void 0 && (this.rotation = e.rotation), e.linewidth !== void 0 && (this.linewidth = e.linewidth), e.linecap !== void 0 && (this.linecap = e.linecap), e.linejoin !== void 0 && (this.linejoin = e.linejoin), e.dashSize !== void 0 && (this.dashSize = e.dashSize), e.gapSize !== void 0 && (this.gapSize = e.gapSize), e.scale !== void 0 && (this.scale = e.scale), e.polygonOffset !== void 0 && (this.polygonOffset = e.polygonOffset), e.polygonOffsetFactor !== void 0 && (this.polygonOffsetFactor = e.polygonOffsetFactor), e.polygonOffsetUnits !== void 0 && (this.polygonOffsetUnits = e.polygonOffsetUnits), e.dithering !== void 0 && (this.dithering = e.dithering), e.alphaToCoverage !== void 0 && (this.alphaToCoverage = e.alphaToCoverage), e.premultipliedAlpha !== void 0 && (this.premultipliedAlpha = e.premultipliedAlpha), e.forceSinglePass !== void 0 && (this.forceSinglePass = e.forceSinglePass), e.allowOverride !== void 0 && (this.allowOverride = e.allowOverride), e.visible !== void 0 && (this.visible = e.visible), e.toneMapped !== void 0 && (this.toneMapped = e.toneMapped), e.userData !== void 0 && (this.userData = e.userData), e.vertexColors !== void 0 && (typeof e.vertexColors == "number" ? this.vertexColors = e.vertexColors > 0 : this.vertexColors = e.vertexColors), e.size !== void 0 && (this.size = e.size), e.sizeAttenuation !== void 0 && (this.sizeAttenuation = e.sizeAttenuation), e.map !== void 0 && (this.map = t[e.map] || null), e.matcap !== void 0 && (this.matcap = t[e.matcap] || null), e.alphaMap !== void 0 && (this.alphaMap = t[e.alphaMap] || null), e.bumpMap !== void 0 && (this.bumpMap = t[e.bumpMap] || null), e.bumpScale !== void 0 && (this.bumpScale = e.bumpScale), e.normalMap !== void 0 && (this.normalMap = t[e.normalMap] || null), e.normalMapType !== void 0 && (this.normalMapType = e.normalMapType), e.normalScale !== void 0) {
			let t = e.normalScale;
			Array.isArray(t) === !1 && (t = [t, t]), this.normalScale = new q().fromArray(t);
		}
		return e.displacementMap !== void 0 && (this.displacementMap = t[e.displacementMap] || null), e.displacementScale !== void 0 && (this.displacementScale = e.displacementScale), e.displacementBias !== void 0 && (this.displacementBias = e.displacementBias), e.roughnessMap !== void 0 && (this.roughnessMap = t[e.roughnessMap] || null), e.metalnessMap !== void 0 && (this.metalnessMap = t[e.metalnessMap] || null), e.emissiveMap !== void 0 && (this.emissiveMap = t[e.emissiveMap] || null), e.emissiveIntensity !== void 0 && (this.emissiveIntensity = e.emissiveIntensity), e.specularMap !== void 0 && (this.specularMap = t[e.specularMap] || null), e.specularIntensityMap !== void 0 && (this.specularIntensityMap = t[e.specularIntensityMap] || null), e.specularColorMap !== void 0 && (this.specularColorMap = t[e.specularColorMap] || null), e.envMap !== void 0 && (this.envMap = t[e.envMap] || null), e.envMapRotation !== void 0 && this.envMapRotation.fromArray(e.envMapRotation), e.envMapIntensity !== void 0 && (this.envMapIntensity = e.envMapIntensity), e.reflectivity !== void 0 && (this.reflectivity = e.reflectivity), e.refractionRatio !== void 0 && (this.refractionRatio = e.refractionRatio), e.lightMap !== void 0 && (this.lightMap = t[e.lightMap] || null), e.lightMapIntensity !== void 0 && (this.lightMapIntensity = e.lightMapIntensity), e.aoMap !== void 0 && (this.aoMap = t[e.aoMap] || null), e.aoMapIntensity !== void 0 && (this.aoMapIntensity = e.aoMapIntensity), e.gradientMap !== void 0 && (this.gradientMap = t[e.gradientMap] || null), e.clearcoatMap !== void 0 && (this.clearcoatMap = t[e.clearcoatMap] || null), e.clearcoatRoughnessMap !== void 0 && (this.clearcoatRoughnessMap = t[e.clearcoatRoughnessMap] || null), e.clearcoatNormalMap !== void 0 && (this.clearcoatNormalMap = t[e.clearcoatNormalMap] || null), e.clearcoatNormalScale !== void 0 && (this.clearcoatNormalScale = new q().fromArray(e.clearcoatNormalScale)), e.diffuseRoughnessMap !== void 0 && (this.diffuseRoughnessMap = t[e.diffuseRoughnessMap] || null), e.iridescenceMap !== void 0 && (this.iridescenceMap = t[e.iridescenceMap] || null), e.iridescenceThicknessMap !== void 0 && (this.iridescenceThicknessMap = t[e.iridescenceThicknessMap] || null), e.transmissionMap !== void 0 && (this.transmissionMap = t[e.transmissionMap] || null), e.thicknessMap !== void 0 && (this.thicknessMap = t[e.thicknessMap] || null), e.anisotropyMap !== void 0 && (this.anisotropyMap = t[e.anisotropyMap] || null), e.sheenColorMap !== void 0 && (this.sheenColorMap = t[e.sheenColorMap] || null), e.sheenRoughnessMap !== void 0 && (this.sheenRoughnessMap = t[e.sheenRoughnessMap] || null), this;
	}
	clone() {
		return new this.constructor().copy(this);
	}
	copy(e) {
		this.name = e.name, this.blending = e.blending, this.side = e.side, this.vertexColors = e.vertexColors, this.opacity = e.opacity, this.transparent = e.transparent, this.blendSrc = e.blendSrc, this.blendDst = e.blendDst, this.blendEquation = e.blendEquation, this.blendSrcAlpha = e.blendSrcAlpha, this.blendDstAlpha = e.blendDstAlpha, this.blendEquationAlpha = e.blendEquationAlpha, this.blendColor.copy(e.blendColor), this.blendAlpha = e.blendAlpha, this.depthFunc = e.depthFunc, this.depthTest = e.depthTest, this.depthWrite = e.depthWrite, this.stencilWriteMask = e.stencilWriteMask, this.stencilFunc = e.stencilFunc, this.stencilRef = e.stencilRef, this.stencilFuncMask = e.stencilFuncMask, this.stencilFail = e.stencilFail, this.stencilZFail = e.stencilZFail, this.stencilZPass = e.stencilZPass, this.stencilWrite = e.stencilWrite;
		let t = e.clippingPlanes, n = null;
		if (t !== null) {
			let e = t.length;
			n = Array(e);
			for (let r = 0; r !== e; ++r) n[r] = t[r].clone();
		}
		return this.clippingPlanes = n, this.clipIntersection = e.clipIntersection, this.clipShadows = e.clipShadows, this.shadowSide = e.shadowSide, this.colorWrite = e.colorWrite, this.precision = e.precision, this.polygonOffset = e.polygonOffset, this.polygonOffsetFactor = e.polygonOffsetFactor, this.polygonOffsetUnits = e.polygonOffsetUnits, this.dithering = e.dithering, this.alphaTest = e.alphaTest, this.alphaHash = e.alphaHash, this.alphaToCoverage = e.alphaToCoverage, this.premultipliedAlpha = e.premultipliedAlpha, this.forceSinglePass = e.forceSinglePass, this.allowOverride = e.allowOverride, this.visible = e.visible, this.toneMapped = e.toneMapped, this.userData = JSON.parse(JSON.stringify(e.userData)), this;
	}
	dispose() {
		this.dispatchEvent({ type: "dispose" });
	}
	set needsUpdate(e) {
		e === !0 && this.version++;
	}
}, lc = class extends cc {
	constructor(e) {
		super(), this.isSpriteMaterial = !0, this.type = "SpriteMaterial", this.color = new Z(16777215), this.map = null, this.alphaMap = null, this.rotation = 0, this.sizeAttenuation = !0, this.transparent = !0, this.fog = !0, this.setValues(e);
	}
	copy(e) {
		return super.copy(e), this.color.copy(e.color), this.map = e.map, this.alphaMap = e.alphaMap, this.rotation = e.rotation, this.sizeAttenuation = e.sizeAttenuation, this.fog = e.fog, this;
	}
}, uc, dc = /*@__PURE__*/ new J(), fc = /*@__PURE__*/ new J(), pc = /*@__PURE__*/ new J(), mc = /*@__PURE__*/ new q(), hc = /*@__PURE__*/ new q(), gc = /*@__PURE__*/ new So(), _c = /*@__PURE__*/ new J(), vc = /*@__PURE__*/ new J(), yc = /*@__PURE__*/ new J(), bc = /*@__PURE__*/ new q(), xc = /*@__PURE__*/ new q(), Sc = /*@__PURE__*/ new q(), Cc = class extends Yo {
	constructor(e = new lc()) {
		if (super(), this.isSprite = !0, this.type = "Sprite", uc === void 0) {
			uc = new Qs();
			let e = new $s(new Float32Array([
				-.5,
				-.5,
				0,
				0,
				0,
				.5,
				-.5,
				0,
				1,
				0,
				.5,
				.5,
				0,
				1,
				1,
				-.5,
				.5,
				0,
				0,
				1
			]), 5);
			uc.setIndex([
				0,
				1,
				2,
				0,
				2,
				3
			]), uc.setAttribute("position", new nc(e, 3, 0, !1)), uc.setAttribute("uv", new nc(e, 2, 3, !1));
		}
		this.geometry = uc, this.material = e, this.center = new q(.5, .5), this.count = 1;
	}
	intersectsFrustum(e) {
		return e.intersectsSprite(this);
	}
	raycast(e, t) {
		e.camera === null && G("Sprite: \"Raycaster.camera\" needs to be set in order to raycast against sprites."), fc.setFromMatrixScale(this.matrixWorld), gc.copy(e.camera.matrixWorld), this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse, this.matrixWorld), pc.setFromMatrixPosition(this.modelViewMatrix), e.camera.isPerspectiveCamera && this.material.sizeAttenuation === !1 && fc.multiplyScalar(-pc.z);
		let n = this.material.rotation, r, i;
		n !== 0 && (i = Math.cos(n), r = Math.sin(n));
		let a = this.center;
		wc(_c.set(-.5, -.5, 0), pc, a, fc, r, i), wc(vc.set(.5, -.5, 0), pc, a, fc, r, i), wc(yc.set(.5, .5, 0), pc, a, fc, r, i), bc.set(0, 0), xc.set(1, 0), Sc.set(1, 1);
		let o = e.ray.intersectTriangle(_c, vc, yc, !1, dc);
		if (o === null && (wc(vc.set(-.5, .5, 0), pc, a, fc, r, i), xc.set(0, 1), o = e.ray.intersectTriangle(_c, yc, vc, !1, dc), o === null)) return;
		let s = e.ray.origin.distanceTo(dc);
		s < e.near || s > e.far || t.push({
			distance: s,
			point: dc.clone(),
			uv: vs.getInterpolation(dc, _c, vc, yc, bc, xc, Sc, new q()),
			face: null,
			object: this
		});
	}
	copy(e, t) {
		return super.copy(e, t), e.center !== void 0 && this.center.copy(e.center), this.material = e.material, this;
	}
	toJSON(e) {
		let t = super.toJSON(e);
		return t.object.center = this.center.toArray(), t;
	}
};
function wc(e, t, n, r, i, a) {
	mc.subVectors(e, n).addScalar(.5).multiply(r), i === void 0 ? hc.copy(mc) : (hc.x = a * mc.x - i * mc.y, hc.y = i * mc.x + a * mc.y), e.copy(t), e.x += hc.x, e.y += hc.y, e.applyMatrix4(gc);
}
var Tc = /*@__PURE__*/ new J(), Ec = /*@__PURE__*/ new J(), Dc = /*@__PURE__*/ new J(), Oc = /*@__PURE__*/ new J(), kc = class {
	constructor(e = new J(), t = new J(0, 0, -1)) {
		this.origin = e, this.direction = t;
	}
	set(e, t) {
		return this.origin.copy(e), this.direction.copy(t), this;
	}
	copy(e) {
		return this.origin.copy(e.origin), this.direction.copy(e.direction), this;
	}
	at(e, t) {
		return t.copy(this.origin).addScaledVector(this.direction, e);
	}
	lookAt(e) {
		return this.direction.copy(e).sub(this.origin).normalize(), this;
	}
	recast(e) {
		return this.origin.copy(this.at(e, Tc)), this;
	}
	closestPointToPoint(e, t) {
		t.subVectors(e, this.origin);
		let n = t.dot(this.direction);
		return n < 0 ? t.copy(this.origin) : t.copy(this.origin).addScaledVector(this.direction, n);
	}
	distanceToPoint(e) {
		return Math.sqrt(this.distanceSqToPoint(e));
	}
	distanceSqToPoint(e) {
		let t = Tc.subVectors(e, this.origin).dot(this.direction);
		return t < 0 ? this.origin.distanceToSquared(e) : (Tc.copy(this.origin).addScaledVector(this.direction, t), Tc.distanceToSquared(e));
	}
	distanceSqToSegment(e, t, n, r) {
		Ec.copy(e).add(t).multiplyScalar(.5), Dc.copy(t).sub(e).normalize(), Oc.copy(this.origin).sub(Ec);
		let i = e.distanceTo(t) * .5, a = -this.direction.dot(Dc), o = Oc.dot(this.direction), s = -Oc.dot(Dc), c = Oc.lengthSq(), l = Math.abs(1 - a * a), u, d, f, p;
		if (l > 0) if (u = a * s - o, d = a * o - s, p = i * l, u >= 0) if (d >= -p) if (d <= p) {
			let e = 1 / l;
			u *= e, d *= e, f = u * (u + a * d + 2 * o) + d * (a * u + d + 2 * s) + c;
		} else d = i, u = Math.max(0, -(a * d + o)), f = -u * u + d * (d + 2 * s) + c;
		else d = -i, u = Math.max(0, -(a * d + o)), f = -u * u + d * (d + 2 * s) + c;
		else d <= -p ? (u = Math.max(0, -(-a * i + o)), d = u > 0 ? -i : Math.min(Math.max(-i, -s), i), f = -u * u + d * (d + 2 * s) + c) : d <= p ? (u = 0, d = Math.min(Math.max(-i, -s), i), f = d * (d + 2 * s) + c) : (u = Math.max(0, -(a * i + o)), d = u > 0 ? i : Math.min(Math.max(-i, -s), i), f = -u * u + d * (d + 2 * s) + c);
		else d = a > 0 ? -i : i, u = Math.max(0, -(a * d + o)), f = -u * u + d * (d + 2 * s) + c;
		return n && n.copy(this.origin).addScaledVector(this.direction, u), r && r.copy(Ec).addScaledVector(Dc, d), f;
	}
	intersectSphere(e, t) {
		if (e.radius < 0) return null;
		Tc.subVectors(e.center, this.origin);
		let n = Tc.dot(this.direction), r = Tc.dot(Tc) - n * n, i = e.radius * e.radius;
		if (r > i) return null;
		let a = Math.sqrt(i - r), o = n - a, s = n + a;
		return s < 0 ? null : o < 0 ? this.at(s, t) : this.at(o, t);
	}
	intersectsSphere(e) {
		return e.radius < 0 ? !1 : this.distanceSqToPoint(e.center) <= e.radius * e.radius;
	}
	distanceToPlane(e) {
		let t = e.normal.dot(this.direction);
		if (t === 0) return e.distanceToPoint(this.origin) === 0 ? 0 : null;
		let n = -(this.origin.dot(e.normal) + e.constant) / t;
		return n >= 0 ? n : null;
	}
	intersectPlane(e, t) {
		let n = this.distanceToPlane(e);
		return n === null ? null : this.at(n, t);
	}
	intersectsPlane(e) {
		let t = e.distanceToPoint(this.origin);
		return t === 0 || e.normal.dot(this.direction) * t < 0;
	}
	intersectBox(e, t) {
		let n, r, i, a, o, s, c = 1 / this.direction.x, l = 1 / this.direction.y, u = 1 / this.direction.z, d = this.origin;
		return c >= 0 ? (n = (e.min.x - d.x) * c, r = (e.max.x - d.x) * c) : (n = (e.max.x - d.x) * c, r = (e.min.x - d.x) * c), l >= 0 ? (i = (e.min.y - d.y) * l, a = (e.max.y - d.y) * l) : (i = (e.max.y - d.y) * l, a = (e.min.y - d.y) * l), n > a || i > r || ((i > n || isNaN(n)) && (n = i), (a < r || isNaN(r)) && (r = a), u >= 0 ? (o = (e.min.z - d.z) * u, s = (e.max.z - d.z) * u) : (o = (e.max.z - d.z) * u, s = (e.min.z - d.z) * u), n > s || o > r) || ((o > n || n !== n) && (n = o), (s < r || r !== r) && (r = s), r < 0) ? null : this.at(n >= 0 ? n : r, t);
	}
	intersectsBox(e) {
		return this.intersectBox(e, Tc) !== null;
	}
	intersectTriangle(e, t, n, r, i) {
		let a = this.origin, o = this.direction, s = o.x, c = o.y, l = o.z, u = e.x - a.x, d = e.y - a.y, f = e.z - a.z, p = t.x - a.x, m = t.y - a.y, h = t.z - a.z, g = n.x - a.x, _ = n.y - a.y, v = n.z - a.z, y = Math.abs(s), b = Math.abs(c), x = Math.abs(l), S, C, w, T, E, D, O, k, A, j, M, N;
		if (y >= b && y >= x ? (w = s, D = u, A = p, N = g, s >= 0 ? (S = c, C = l, T = d, E = f, O = m, k = h, j = _, M = v) : (S = l, C = c, T = f, E = d, O = h, k = m, j = v, M = _)) : b >= x ? (w = c, D = d, A = m, N = _, c >= 0 ? (S = l, C = s, T = f, E = u, O = h, k = p, j = v, M = g) : (S = s, C = l, T = u, E = f, O = p, k = h, j = g, M = v)) : (w = l, D = f, A = h, N = v, l >= 0 ? (S = s, C = c, T = u, E = d, O = p, k = m, j = g, M = _) : (S = c, C = s, T = d, E = u, O = m, k = p, j = _, M = g)), w === 0) return null;
		let ee = S / w, P = C / w, F = 1 / w, te = T - ee * D, I = E - P * D, ne = O - ee * A, re = k - P * A, L = j - ee * N, ie = M - P * N, ae = L * re - ie * ne, oe = te * ie - I * L, R = ne * I - re * te;
		if (r) {
			if (ae < 0 || oe < 0 || R < 0) return null;
		} else if ((ae < 0 || oe < 0 || R < 0) && (ae > 0 || oe > 0 || R > 0)) return null;
		let z = ae + oe + R;
		if (z === 0) return null;
		let se = F * (ae * D + oe * A + R * N);
		return (z > 0 ? se < 0 : se > 0) ? null : this.at(se / z, i);
	}
	applyMatrix4(e) {
		return this.origin.applyMatrix4(e), this.direction.transformDirection(e), this;
	}
	equals(e) {
		return e.origin.equals(this.origin) && e.direction.equals(this.direction);
	}
	clone() {
		return new this.constructor().copy(this);
	}
}, Ac = class extends cc {
	constructor(e) {
		super(), this.isMeshBasicMaterial = !0, this.type = "MeshBasicMaterial", this.color = new Z(16777215), this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.specularMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new Mo(), this.combine = 0, this.reflectivity = 1, this.refractionRatio = .98, this.wireframe = !1, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.fog = !0, this.setValues(e);
	}
	copy(e) {
		return super.copy(e), this.color.copy(e.color), this.map = e.map, this.lightMap = e.lightMap, this.lightMapIntensity = e.lightMapIntensity, this.aoMap = e.aoMap, this.aoMapIntensity = e.aoMapIntensity, this.specularMap = e.specularMap, this.alphaMap = e.alphaMap, this.envMap = e.envMap, this.envMapRotation.copy(e.envMapRotation), this.combine = e.combine, this.reflectivity = e.reflectivity, this.refractionRatio = e.refractionRatio, this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this.wireframeLinecap = e.wireframeLinecap, this.wireframeLinejoin = e.wireframeLinejoin, this.fog = e.fog, this;
	}
}, jc = /*@__PURE__*/ new So(), Mc = /*@__PURE__*/ new kc(), Nc = /*@__PURE__*/ new Ws(), Pc = /*@__PURE__*/ new J(), Fc = /*@__PURE__*/ new J(), Ic = /*@__PURE__*/ new J(), Lc = /*@__PURE__*/ new J(), Rc = /*@__PURE__*/ new J(), zc = /*@__PURE__*/ new J(), Bc = /*@__PURE__*/ new J(), Vc = /*@__PURE__*/ new J(), Hc = class extends Yo {
	constructor(e = new Qs(), t = new Ac()) {
		super(), this.isMesh = !0, this.type = "Mesh", this.geometry = e, this.material = t, this.morphTargetDictionary = void 0, this.morphTargetInfluences = void 0, this.count = 1, this.updateMorphTargets();
	}
	copy(e, t) {
		return super.copy(e, t), e.morphTargetInfluences === void 0 ? this.morphTargetInfluences = void 0 : this.morphTargetInfluences = e.morphTargetInfluences.slice(), e.morphTargetDictionary === void 0 ? this.morphTargetDictionary = void 0 : this.morphTargetDictionary = Object.assign({}, e.morphTargetDictionary), this.material = Array.isArray(e.material) ? e.material.slice() : e.material, this.geometry = e.geometry, this;
	}
	updateMorphTargets() {
		let e = this.geometry.morphAttributes, t = Object.keys(e);
		if (t.length > 0) {
			let n = e[t[0]];
			if (n !== void 0) {
				this.morphTargetInfluences = [], this.morphTargetDictionary = {};
				for (let e = 0, t = n.length; e < t; e++) {
					let t = n[e].name || String(e);
					this.morphTargetInfluences.push(0), this.morphTargetDictionary[t] = e;
				}
			}
		}
	}
	getVertexPosition(e, t) {
		let n = this.geometry, r = n.attributes.position, i = n.morphAttributes.position, a = n.morphTargetsRelative;
		t.fromBufferAttribute(r, e);
		let o = this.morphTargetInfluences;
		if (i && o) {
			zc.set(0, 0, 0);
			for (let n = 0, r = i.length; n < r; n++) {
				let r = o[n], s = i[n];
				r !== 0 && (Rc.fromBufferAttribute(s, e), a ? zc.addScaledVector(Rc, r) : zc.addScaledVector(Rc.sub(t), r));
			}
			t.add(zc);
		}
		return t;
	}
	intersectsFrustum(e) {
		return e.intersectsObject(this);
	}
	raycast(e, t) {
		let n = this.geometry, r = this.material, i = this.matrixWorld;
		r !== void 0 && (n.boundingSphere === null && n.computeBoundingSphere(), Nc.copy(n.boundingSphere), Nc.applyMatrix4(i), Mc.copy(e.ray).recast(e.near), !(Nc.containsPoint(Mc.origin) === !1 && (Mc.intersectSphere(Nc, Pc) === null || Mc.origin.distanceToSquared(Pc) > (e.far - e.near) ** 2)) && (jc.copy(i).invert(), Mc.copy(e.ray).applyMatrix4(jc), !(n.boundingBox !== null && Mc.intersectsBox(n.boundingBox) === !1) && this._computeIntersections(e, t, Mc)));
	}
	_computeIntersections(e, t, n) {
		let r, i = this.geometry, a = this.material, o = i.index, s = i.attributes.position, c = i.attributes.uv, l = i.attributes.uv1, u = i.attributes.normal, d = i.groups, f = i.drawRange;
		if (o !== null) if (Array.isArray(a)) for (let i = 0, s = d.length; i < s; i++) {
			let s = d[i], p = a[s.materialIndex], m = Math.max(s.start, f.start), h = Math.min(o.count, Math.min(s.start + s.count, f.start + f.count));
			for (let i = m, a = h; i < a; i += 3) {
				let a = o.getX(i), d = o.getX(i + 1), f = o.getX(i + 2);
				r = Wc(this, p, e, n, c, l, u, a, d, f), r && (r.faceIndex = Math.floor(i / 3), r.face.materialIndex = s.materialIndex, t.push(r));
			}
		}
		else {
			let i = Math.max(0, f.start), s = Math.min(o.count, f.start + f.count);
			for (let d = i, f = s; d < f; d += 3) {
				let i = o.getX(d), s = o.getX(d + 1), f = o.getX(d + 2);
				r = Wc(this, a, e, n, c, l, u, i, s, f), r && (r.faceIndex = Math.floor(d / 3), t.push(r));
			}
		}
		else if (s !== void 0) if (Array.isArray(a)) for (let i = 0, o = d.length; i < o; i++) {
			let o = d[i], p = a[o.materialIndex], m = Math.max(o.start, f.start), h = Math.min(s.count, Math.min(o.start + o.count, f.start + f.count));
			for (let i = m, a = h; i < a; i += 3) {
				let a = i, s = i + 1, d = i + 2;
				r = Wc(this, p, e, n, c, l, u, a, s, d), r && (r.faceIndex = Math.floor(i / 3), r.face.materialIndex = o.materialIndex, t.push(r));
			}
		}
		else {
			let i = Math.max(0, f.start), o = Math.min(s.count, f.start + f.count);
			for (let s = i, d = o; s < d; s += 3) {
				let i = s, o = s + 1, d = s + 2;
				r = Wc(this, a, e, n, c, l, u, i, o, d), r && (r.faceIndex = Math.floor(s / 3), t.push(r));
			}
		}
	}
};
function Uc(e, t, n, r, i, a, o, s) {
	let c;
	if (c = t.side === 1 ? r.intersectTriangle(o, a, i, !0, s) : r.intersectTriangle(i, a, o, t.side === 0, s), c === null) return null;
	Vc.copy(s), Vc.applyMatrix4(e.matrixWorld);
	let l = n.ray.origin.distanceTo(Vc);
	return l < n.near || l > n.far ? null : {
		distance: l,
		point: Vc.clone(),
		object: e
	};
}
function Wc(e, t, n, r, i, a, o, s, c, l) {
	e.getVertexPosition(s, Fc), e.getVertexPosition(c, Ic), e.getVertexPosition(l, Lc);
	let u = Uc(e, t, n, r, Fc, Ic, Lc, Bc);
	if (u) {
		let e = new J();
		vs.getBarycoord(Bc, Fc, Ic, Lc, e), i && (u.uv = vs.getInterpolatedAttribute(i, s, c, l, e, new q())), a && (u.uv1 = vs.getInterpolatedAttribute(a, s, c, l, e, new q())), o && (u.normal = vs.getInterpolatedAttribute(o, s, c, l, e, new J()), u.normal.dot(r.direction) > 0 && u.normal.multiplyScalar(-1));
		let t = {
			a: s,
			b: c,
			c: l,
			normal: new J(),
			materialIndex: 0
		};
		vs.getNormal(Fc, Ic, Lc, t.normal), u.face = t, u.barycoord = e;
	}
	return u;
}
var Gc = class extends go {
	constructor(e = null, t = 1, n = 1, r, i, a, o, s, c = ri, l = ri, u, d) {
		super(null, a, o, s, c, l, r, i, u, d), this.isDataTexture = !0, this.image = {
			data: e,
			width: t,
			height: n
		}, this.generateMipmaps = !1, this.flipY = !1, this.unpackAlignment = 1;
	}
}, Kc = class extends Ls {
	constructor(e, t, n, r = 1) {
		super(e, t, n), this.isInstancedBufferAttribute = !0, this.meshPerAttribute = r;
	}
	copy(e) {
		return super.copy(e), this.meshPerAttribute = e.meshPerAttribute, this;
	}
	toJSON() {
		let e = super.toJSON();
		return e.meshPerAttribute = this.meshPerAttribute, e.isInstancedBufferAttribute = !0, e;
	}
}, qc = /*@__PURE__*/ new So(), Jc = /*@__PURE__*/ new So(), Yc = [], Xc = /*@__PURE__*/ new ys(), Zc = /*@__PURE__*/ new So(), Qc = /*@__PURE__*/ new Hc(), $c = /*@__PURE__*/ new Ws(), el = class extends Hc {
	constructor(e, t, n) {
		super(e, t), this.isInstancedMesh = !0, this.instanceMatrix = new Kc(new Float32Array(n * 16), 16), this.instanceColor = null, this.morphTexture = null, this.count = n, this.boundingBox = null, this.boundingSphere = null;
		for (let e = 0; e < n; e++) this.setMatrixAt(e, Zc);
	}
	computeBoundingBox() {
		let e = this.geometry, t = this.count;
		this.boundingBox === null && (this.boundingBox = new ys()), e.boundingBox === null && e.computeBoundingBox(), this.boundingBox.makeEmpty();
		for (let n = 0; n < t; n++) this.getMatrixAt(n, qc), Xc.copy(e.boundingBox).applyMatrix4(qc), this.boundingBox.union(Xc);
	}
	computeBoundingSphere() {
		let e = this.geometry, t = this.count;
		this.boundingSphere === null && (this.boundingSphere = new Ws()), e.boundingSphere === null && e.computeBoundingSphere(), this.boundingSphere.makeEmpty();
		for (let n = 0; n < t; n++) this.getMatrixAt(n, qc), $c.copy(e.boundingSphere).applyMatrix4(qc), this.boundingSphere.union($c);
	}
	copy(e, t) {
		return super.copy(e, t), this.instanceMatrix.copy(e.instanceMatrix), this.morphTexture = e.morphTexture === null ? null : e.morphTexture.clone(), this.instanceColor = e.instanceColor === null ? null : e.instanceColor.clone(), this.count = e.count, this.boundingBox = e.boundingBox === null ? null : e.boundingBox.clone(), this.boundingSphere = e.boundingSphere === null ? null : e.boundingSphere.clone(), this;
	}
	getColorAt(e, t) {
		return this.instanceColor === null ? t.setRGB(1, 1, 1) : t.fromArray(this.instanceColor.array, e * 3);
	}
	getMatrixAt(e, t) {
		return t.fromArray(this.instanceMatrix.array, e * 16);
	}
	getMorphAt(e, t) {
		let n = t.morphTargetInfluences, r = this.morphTexture.source.data.data, i = e * (n.length + 1) + 1;
		for (let e = 0; e < n.length; e++) n[e] = r[i + e];
	}
	raycast(e, t) {
		let n = this.matrixWorld, r = this.count;
		if (Qc.geometry = this.geometry, Qc.material = this.material, Qc.material !== void 0 && (this.boundingSphere === null && this.computeBoundingSphere(), $c.copy(this.boundingSphere), $c.applyMatrix4(n), e.ray.intersectsSphere($c) !== !1)) for (let i = 0; i < r; i++) {
			this.getMatrixAt(i, qc), Jc.multiplyMatrices(n, qc), Qc.matrixWorld = Jc, Qc.raycast(e, Yc);
			for (let e = 0, n = Yc.length; e < n; e++) {
				let n = Yc[e];
				n.instanceId = i, n.object = this, t.push(n);
			}
			Yc.length = 0;
		}
	}
	setColorAt(e, t) {
		return this.instanceColor === null && (this.instanceColor = new Kc(new Float32Array(this.instanceMatrix.count * 3).fill(1), 3)), t.toArray(this.instanceColor.array, e * 3), this;
	}
	setMatrixAt(e, t) {
		return t.toArray(this.instanceMatrix.array, e * 16), this;
	}
	setMorphAt(e, t) {
		let n = t.morphTargetInfluences, r = n.length + 1;
		this.morphTexture === null && (this.morphTexture = new Gc(new Float32Array(r * this.count), r, this.count, Di, hi));
		let i = this.morphTexture.source.data.data, a = 0;
		for (let e = 0; e < n.length; e++) a += n[e];
		let o = this.geometry.morphTargetsRelative ? 1 : 1 - a, s = r * e;
		return i[s] = o, i.set(n, s + 1), this;
	}
	updateMorphTargets() {}
	dispose() {
		super.dispose(), this.instanceMatrix.dispose(), this.instanceColor !== null && this.instanceColor.dispose(), this.morphTexture !== null && (this.morphTexture.dispose(), this.morphTexture = null);
	}
}, tl = /*@__PURE__*/ new Ws(), nl = /*@__PURE__*/ new q(.5, .5), rl = /*@__PURE__*/ new J(), il = class {
	constructor(e = new oc(), t = new oc(), n = new oc(), r = new oc(), i = new oc(), a = new oc()) {
		this.planes = [
			e,
			t,
			n,
			r,
			i,
			a
		];
	}
	set(e, t, n, r, i, a) {
		let o = this.planes;
		return o[0].copy(e), o[1].copy(t), o[2].copy(n), o[3].copy(r), o[4].copy(i), o[5].copy(a), this;
	}
	copy(e) {
		let t = this.planes;
		for (let n = 0; n < 6; n++) t[n].copy(e.planes[n]);
		return this;
	}
	setFromProjectionMatrix(e, t = Aa, n = !1) {
		let r = this.planes, i = e.elements, a = i[0], o = i[1], s = i[2], c = i[3], l = i[4], u = i[5], d = i[6], f = i[7], p = i[8], m = i[9], h = i[10], g = i[11], _ = i[12], v = i[13], y = i[14], b = i[15];
		if (r[0].setComponents(c - a, f - l, g - p, b - _).normalize(), r[1].setComponents(c + a, f + l, g + p, b + _).normalize(), r[2].setComponents(c + o, f + u, g + m, b + v).normalize(), r[3].setComponents(c - o, f - u, g - m, b - v).normalize(), n) r[4].setComponents(s, d, h, y).normalize(), r[5].setComponents(c - s, f - d, g - h, b - y).normalize();
		else if (r[4].setComponents(c - s, f - d, g - h, b - y).normalize(), t === 2e3) r[5].setComponents(c + s, f + d, g + h, b + y).normalize();
		else if (t === 2001) r[5].setComponents(s, d, h, y).normalize();
		else throw Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: " + t);
		return this;
	}
	intersectsObject(e) {
		if (e.boundingSphere !== void 0) e.boundingSphere === null && e.computeBoundingSphere(), tl.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);
		else {
			let t = e.geometry;
			t.boundingSphere === null && t.computeBoundingSphere(), tl.copy(t.boundingSphere).applyMatrix4(e.matrixWorld);
		}
		return this.intersectsSphere(tl);
	}
	intersectsSprite(e) {
		return tl.center.set(0, 0, 0), tl.radius = .7071067811865476 + nl.distanceTo(e.center), tl.applyMatrix4(e.matrixWorld), this.intersectsSphere(tl);
	}
	intersectsSphere(e) {
		let t = this.planes, n = e.center, r = -e.radius;
		for (let e = 0; e < 6; e++) if (t[e].distanceToPoint(n) < r) return !1;
		return !0;
	}
	intersectsBox(e) {
		let t = this.planes;
		for (let n = 0; n < 6; n++) {
			let r = t[n];
			if (rl.x = r.normal.x > 0 ? e.max.x : e.min.x, rl.y = r.normal.y > 0 ? e.max.y : e.min.y, rl.z = r.normal.z > 0 ? e.max.z : e.min.z, r.distanceToPoint(rl) < 0) return !1;
		}
		return !0;
	}
	containsPoint(e) {
		let t = this.planes;
		for (let n = 0; n < 6; n++) if (t[n].distanceToPoint(e) < 0) return !1;
		return !0;
	}
	clone() {
		return new this.constructor().copy(this);
	}
}, al = /*@__PURE__*/ new So(), ol = class e {
	constructor() {
		this.coordinateSystem = Aa, this._frustums = [], this._count = 0;
	}
	setFromArrayCamera(e) {
		let t = e.cameras, n = this._frustums;
		for (let e = 0; e < t.length; e++) {
			let r = t[e];
			al.multiplyMatrices(r.projectionMatrix, r.matrixWorldInverse), n[e] === void 0 && (n[e] = new il()), n[e].setFromProjectionMatrix(al, r.coordinateSystem, r.reversedDepth);
		}
		return this._count = t.length, this;
	}
	getFrustum(e) {
		return this._frustums[e];
	}
	intersectsObject(e) {
		let t = this._frustums;
		for (let n = 0; n < this._count; n++) if (t[n].intersectsObject(e)) return !0;
		return !1;
	}
	intersectsSprite(e) {
		let t = this._frustums;
		for (let n = 0; n < this._count; n++) if (t[n].intersectsSprite(e)) return !0;
		return !1;
	}
	intersectsSphere(e) {
		let t = this._frustums;
		for (let n = 0; n < this._count; n++) if (t[n].intersectsSphere(e)) return !0;
		return !1;
	}
	intersectsBox(e) {
		let t = this._frustums;
		for (let n = 0; n < this._count; n++) if (t[n].intersectsBox(e)) return !0;
		return !1;
	}
	containsPoint(e) {
		let t = this._frustums;
		for (let n = 0; n < this._count; n++) if (t[n].containsPoint(e)) return !0;
		return !1;
	}
	copy(e) {
		this.coordinateSystem = e.coordinateSystem;
		let t = this._frustums, n = e._frustums;
		for (let r = 0; r < e._count; r++) t[r] === void 0 && (t[r] = new il()), t[r].copy(n[r]);
		return this._count = e._count, this;
	}
	clone() {
		return new e().copy(this);
	}
}, sl = class extends go {
	constructor(e = [], t = 301, n, r, i, a, o, s, c, l) {
		super(e, t, n, r, i, a, o, s, c, l), this.isCubeTexture = !0, this.flipY = !1;
	}
	get images() {
		return this.image;
	}
	set images(e) {
		this.image = e;
	}
}, cl = class extends go {
	constructor(e, t, n = mi, r, i, a, o = ri, s = ri, c, l = Ti, u = 1) {
		if (l !== 1026 && l !== 1027) throw Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");
		super({
			width: e,
			height: t,
			depth: u
		}, r, i, a, o, s, l, n, c), this.isDepthTexture = !0, this.flipY = !1, this.generateMipmaps = !1, this.compareFunction = null;
	}
	copy(e) {
		return super.copy(e), this.source = new fo(Object.assign({}, e.image)), this.compareFunction = e.compareFunction, this;
	}
	toJSON(e) {
		let t = super.toJSON(e);
		return t.compareFunction = this.compareFunction, t;
	}
}, ll = class extends cl {
	constructor(e, t = mi, n = 301, r, i, a = ri, o = ri, s, c = Ti) {
		let l = {
			width: e,
			height: e,
			depth: 1
		}, u = [
			l,
			l,
			l,
			l,
			l,
			l
		];
		super(e, e, t, n, r, i, a, o, s, c), this.image = u, this.isCubeDepthTexture = !0, this.isCubeTexture = !0;
	}
	get images() {
		return this.image;
	}
	set images(e) {
		this.image = e;
	}
}, ul = class extends go {
	constructor(e = null) {
		super(), this.sourceTexture = e, this.isExternalTexture = !0;
	}
	copy(e) {
		return super.copy(e), this.sourceTexture = e.sourceTexture, this;
	}
}, dl = class e extends Qs {
	constructor(e = 1, t = 1, n = 1, r = 1, i = 1, a = 1) {
		super(), this.type = "BoxGeometry", this.parameters = {
			width: e,
			height: t,
			depth: n,
			widthSegments: r,
			heightSegments: i,
			depthSegments: a
		};
		let o = this;
		r = Math.floor(r), i = Math.floor(i), a = Math.floor(a);
		let s = [], c = [], l = [], u = [], d = 0, f = 0;
		p("z", "y", "x", -1, -1, n, t, e, a, i, 0), p("z", "y", "x", 1, -1, n, t, -e, a, i, 1), p("x", "z", "y", 1, 1, e, n, t, r, a, 2), p("x", "z", "y", 1, -1, e, n, -t, r, a, 3), p("x", "y", "z", 1, -1, e, t, n, r, i, 4), p("x", "y", "z", -1, -1, e, t, -n, r, i, 5), this.setIndex(s), this.setAttribute("position", new Bs(c, 3)), this.setAttribute("normal", new Bs(l, 3)), this.setAttribute("uv", new Bs(u, 2));
		function p(e, t, n, r, i, a, p, m, h, g, _) {
			let v = a / h, y = p / g, b = a / 2, x = p / 2, S = m / 2, C = h + 1, w = g + 1, T = 0, E = 0, D = new J();
			for (let a = 0; a < w; a++) {
				let o = a * y - x;
				for (let s = 0; s < C; s++) D[e] = (s * v - b) * r, D[t] = o * i, D[n] = S, c.push(D.x, D.y, D.z), D[e] = 0, D[t] = 0, D[n] = m > 0 ? 1 : -1, l.push(D.x, D.y, D.z), u.push(s / h), u.push(1 - a / g), T += 1;
			}
			for (let e = 0; e < g; e++) for (let t = 0; t < h; t++) {
				let n = d + t + C * e, r = d + t + C * (e + 1), i = d + (t + 1) + C * (e + 1), a = d + (t + 1) + C * e;
				s.push(n, r, a), s.push(r, i, a), E += 6;
			}
			o.addGroup(f, E, _), f += E, d += T;
		}
	}
	copy(e) {
		return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
	}
	static fromJSON(t) {
		return new e(t.width, t.height, t.depth, t.widthSegments, t.heightSegments, t.depthSegments);
	}
}, fl = class e extends Qs {
	constructor(e = 1, t = 1, n = 1, r = 1) {
		super(), this.type = "PlaneGeometry", this.parameters = {
			width: e,
			height: t,
			widthSegments: n,
			heightSegments: r
		};
		let i = e / 2, a = t / 2, o = Math.floor(n), s = Math.floor(r), c = o + 1, l = s + 1, u = e / o, d = t / s, f = [], p = [], m = [], h = [];
		for (let e = 0; e < l; e++) {
			let t = e * d - a;
			for (let n = 0; n < c; n++) {
				let r = n * u - i;
				p.push(r, -t, 0), m.push(0, 0, 1), h.push(n / o), h.push(1 - e / s);
			}
		}
		for (let e = 0; e < s; e++) for (let t = 0; t < o; t++) {
			let n = t + c * e, r = t + c * (e + 1), i = t + 1 + c * (e + 1), a = t + 1 + c * e;
			f.push(n, r, a), f.push(r, i, a);
		}
		this.setIndex(f), this.setAttribute("position", new Bs(p, 3)), this.setAttribute("normal", new Bs(m, 3)), this.setAttribute("uv", new Bs(h, 2));
	}
	copy(e) {
		return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
	}
	static fromJSON(t) {
		return new e(t.width, t.height, t.widthSegments, t.heightSegments);
	}
};
function pl(e) {
	let t = {};
	for (let n in e) {
		t[n] = {};
		for (let r in e[n]) {
			let i = e[n][r];
			if (hl(i)) i.isRenderTargetTexture ? (W("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."), t[n][r] = null) : t[n][r] = i.clone();
			else if (Array.isArray(i)) if (hl(i[0])) {
				let e = [];
				for (let t = 0, n = i.length; t < n; t++) e[t] = i[t].clone();
				t[n][r] = e;
			} else t[n][r] = i.slice();
			else t[n][r] = i;
		}
	}
	return t;
}
function ml(e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = pl(e[n]);
		for (let e in r) t[e] = r[e];
	}
	return t;
}
function hl(e) {
	return e && (e.isColor || e.isMatrix3 || e.isMatrix4 || e.isVector2 || e.isVector3 || e.isVector4 || e.isTexture || e.isQuaternion);
}
function gl(e) {
	let t = [];
	for (let n = 0; n < e.length; n++) t.push(e[n].clone());
	return t;
}
function _l(e) {
	let t = e.getRenderTarget();
	return t === null ? e.outputColorSpace : t.isXRRenderTarget === !0 ? t.texture.colorSpace : X.workingColorSpace;
}
var vl = {
	clone: pl,
	merge: ml
}, yl = "void main() {\n	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );\n}", bl = "void main() {\n	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );\n}", xl = class extends cc {
	constructor(e) {
		super(), this.isShaderMaterial = !0, this.type = "ShaderMaterial", this.defines = {}, this.uniforms = {}, this.uniformsGroups = [], this.vertexShader = yl, this.fragmentShader = bl, this.linewidth = 1, this.wireframe = !1, this.wireframeLinewidth = 1, this.fog = !1, this.lights = !1, this.clipping = !1, this.forceSinglePass = !0, this.extensions = {
			clipCullDistance: !1,
			multiDraw: !1
		}, this.defaultAttributeValues = {
			color: [
				1,
				1,
				1
			],
			uv: [0, 0],
			uv1: [0, 0]
		}, this.index0AttributeName = void 0, this.uniformsNeedUpdate = !1, this.glslVersion = null, e !== void 0 && this.setValues(e);
	}
	copy(e) {
		return super.copy(e), this.fragmentShader = e.fragmentShader, this.vertexShader = e.vertexShader, this.uniforms = pl(e.uniforms), this.uniformsGroups = gl(e.uniformsGroups), this.defines = Object.assign({}, e.defines), this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this.fog = e.fog, this.lights = e.lights, this.clipping = e.clipping, this.extensions = Object.assign({}, e.extensions), this.glslVersion = e.glslVersion, this.defaultAttributeValues = Object.assign({}, e.defaultAttributeValues), this.index0AttributeName = e.index0AttributeName, this.uniformsNeedUpdate = e.uniformsNeedUpdate, this;
	}
	toJSON(e) {
		let t = super.toJSON(e);
		t.glslVersion = this.glslVersion, t.uniforms = {};
		for (let n in this.uniforms) {
			let r = this.uniforms[n].value;
			r && r.isTexture ? t.uniforms[n] = {
				type: "t",
				value: r.toJSON(e).uuid
			} : r && r.isColor ? t.uniforms[n] = {
				type: "c",
				value: r.getHex()
			} : r && r.isVector2 ? t.uniforms[n] = {
				type: "v2",
				value: r.toArray()
			} : r && r.isVector3 ? t.uniforms[n] = {
				type: "v3",
				value: r.toArray()
			} : r && r.isVector4 ? t.uniforms[n] = {
				type: "v4",
				value: r.toArray()
			} : r && r.isMatrix3 ? t.uniforms[n] = {
				type: "m3",
				value: r.toArray()
			} : r && r.isMatrix4 ? t.uniforms[n] = {
				type: "m4",
				value: r.toArray()
			} : t.uniforms[n] = { value: r };
		}
		Object.keys(this.defines).length > 0 && (t.defines = this.defines), t.vertexShader = this.vertexShader, t.fragmentShader = this.fragmentShader, t.lights = this.lights, t.clipping = this.clipping;
		let n = {};
		for (let e in this.extensions) this.extensions[e] === !0 && (n[e] = !0);
		return Object.keys(n).length > 0 && (t.extensions = n), t;
	}
	fromJSON(e, t) {
		if (super.fromJSON(e, t), e.uniforms !== void 0) for (let n in e.uniforms) {
			let r = e.uniforms[n];
			switch (this.uniforms[n] = {}, r.type) {
				case "t":
					this.uniforms[n].value = t[r.value] || null;
					break;
				case "c":
					this.uniforms[n].value = new Z().setHex(r.value);
					break;
				case "v2":
					this.uniforms[n].value = new q().fromArray(r.value);
					break;
				case "v3":
					this.uniforms[n].value = new J().fromArray(r.value);
					break;
				case "v4":
					this.uniforms[n].value = new _o().fromArray(r.value);
					break;
				case "m3":
					this.uniforms[n].value = new Y().fromArray(r.value);
					break;
				case "m4":
					this.uniforms[n].value = new So().fromArray(r.value);
					break;
				default: this.uniforms[n].value = r.value;
			}
		}
		if (e.defines !== void 0 && (this.defines = e.defines), e.vertexShader !== void 0 && (this.vertexShader = e.vertexShader), e.fragmentShader !== void 0 && (this.fragmentShader = e.fragmentShader), e.glslVersion !== void 0 && (this.glslVersion = e.glslVersion), e.extensions !== void 0) for (let t in e.extensions) this.extensions[t] = e.extensions[t];
		return e.lights !== void 0 && (this.lights = e.lights), e.clipping !== void 0 && (this.clipping = e.clipping), this;
	}
}, Sl = class extends xl {
	constructor(e) {
		super(e), this.isRawShaderMaterial = !0, this.type = "RawShaderMaterial";
	}
}, Cl = class extends cc {
	constructor(e) {
		super(), this.isMeshDepthMaterial = !0, this.type = "MeshDepthMaterial", this.depthPacking = xa, this.map = null, this.alphaMap = null, this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.wireframe = !1, this.wireframeLinewidth = 1, this.setValues(e);
	}
	copy(e) {
		return super.copy(e), this.depthPacking = e.depthPacking, this.map = e.map, this.alphaMap = e.alphaMap, this.displacementMap = e.displacementMap, this.displacementScale = e.displacementScale, this.displacementBias = e.displacementBias, this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this;
	}
}, wl = class extends cc {
	constructor(e) {
		super(), this.isMeshDistanceMaterial = !0, this.type = "MeshDistanceMaterial", this.map = null, this.alphaMap = null, this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.setValues(e);
	}
	copy(e) {
		return super.copy(e), this.map = e.map, this.alphaMap = e.alphaMap, this.displacementMap = e.displacementMap, this.displacementScale = e.displacementScale, this.displacementBias = e.displacementBias, this;
	}
};
function Tl(e, t) {
	return !e || e.constructor === t ? e : typeof t.BYTES_PER_ELEMENT == "number" ? new t(e) : Array.prototype.slice.call(e);
}
function El(e) {
	return e !== void 0 && e.inTangents !== void 0 && e.outTangents !== void 0;
}
var Dl = class {
	constructor(e, t, n, r) {
		this.parameterPositions = e, this._cachedIndex = 0, this.resultBuffer = r === void 0 ? new t.constructor(n) : r, this.sampleValues = t, this.valueSize = n, this.settings = null, this.DefaultSettings_ = {};
	}
	evaluate(e) {
		let t = this.parameterPositions, n = this._cachedIndex, r = t[n], i = t[n - 1];
		validate_interval: {
			seek: {
				let a;
				linear_scan: {
					forward_scan: if (!(e < r)) {
						for (let a = n + 2;;) {
							if (r === void 0) {
								if (e < i) break forward_scan;
								return n = t.length, this._cachedIndex = n, this.copySampleValue_(n - 1);
							}
							if (n === a) break;
							if (i = r, r = t[++n], e < r) break seek;
						}
						a = t.length;
						break linear_scan;
					}
					if (!(e >= i)) {
						let o = t[1];
						e < o && (n = 2, i = o);
						for (let a = n - 2;;) {
							if (i === void 0) return this._cachedIndex = 0, this.copySampleValue_(0);
							if (n === a) break;
							if (r = i, i = t[--n - 1], e >= i) break seek;
						}
						a = n, n = 0;
						break linear_scan;
					}
					break validate_interval;
				}
				for (; n < a;) {
					let r = n + a >>> 1;
					e < t[r] ? a = r : n = r + 1;
				}
				if (r = t[n], i = t[n - 1], i === void 0) return this._cachedIndex = 0, this.copySampleValue_(0);
				if (r === void 0) return n = t.length, this._cachedIndex = n, this.copySampleValue_(n - 1);
			}
			this._cachedIndex = n, this.intervalChanged_(n, i, r);
		}
		return this.interpolate_(n, i, e, r);
	}
	getSettings_() {
		return this.settings || this.DefaultSettings_;
	}
	copySampleValue_(e) {
		let t = this.resultBuffer, n = this.sampleValues, r = this.valueSize, i = e * r;
		for (let e = 0; e !== r; ++e) t[e] = n[i + e];
		return t;
	}
	interpolate_() {
		throw Error("THREE.Interpolant: Call to abstract method.");
	}
	intervalChanged_() {}
}, Ol = class extends Dl {
	constructor(e, t, n, r) {
		super(e, t, n, r), this._weightPrev = -0, this._offsetPrev = -0, this._weightNext = -0, this._offsetNext = -0, this.DefaultSettings_ = {
			endingStart: va,
			endingEnd: va
		};
	}
	intervalChanged_(e, t, n) {
		let r = this.parameterPositions, i = e - 2, a = e + 1, o = r[i], s = r[a];
		if (o === void 0) switch (this.getSettings_().endingStart) {
			case ya:
				i = e, o = 2 * t - n;
				break;
			case ba:
				i = r.length - 2, o = t + r[i] - r[i + 1];
				break;
			default: i = e, o = n;
		}
		if (s === void 0) switch (this.getSettings_().endingEnd) {
			case ya:
				a = e, s = 2 * n - t;
				break;
			case ba:
				a = 1, s = n + r[1] - r[0];
				break;
			default: a = e - 1, s = t;
		}
		let c = (n - t) * .5, l = this.valueSize;
		this._weightPrev = c / (t - o), this._weightNext = c / (s - n), this._offsetPrev = i * l, this._offsetNext = a * l;
	}
	interpolate_(e, t, n, r) {
		let i = this.resultBuffer, a = this.sampleValues, o = this.valueSize, s = e * o, c = s - o, l = this._offsetPrev, u = this._offsetNext, d = this._weightPrev, f = this._weightNext, p = (n - t) / (r - t), m = p * p, h = m * p, g = -d * h + 2 * d * m - d * p, _ = (1 + d) * h + (-1.5 - 2 * d) * m + (-.5 + d) * p + 1, v = (-1 - f) * h + (1.5 + f) * m + .5 * p, y = f * h - f * m;
		for (let e = 0; e !== o; ++e) i[e] = g * a[l + e] + _ * a[c + e] + v * a[s + e] + y * a[u + e];
		return i;
	}
}, kl = class extends Dl {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
	interpolate_(e, t, n, r) {
		let i = this.resultBuffer, a = this.sampleValues, o = this.valueSize, s = e * o, c = s - o, l = (n - t) / (r - t), u = 1 - l;
		for (let e = 0; e !== o; ++e) i[e] = a[c + e] * u + a[s + e] * l;
		return i;
	}
}, Al = class extends Dl {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
	interpolate_(e) {
		return this.copySampleValue_(e - 1);
	}
}, jl = class extends Dl {
	interpolate_(e, t, n, r) {
		let i = this.resultBuffer, a = this.sampleValues, o = this.valueSize, s = e * o, c = s - o, l = this.inTangents, u = this.outTangents;
		if (!l || !u) {
			let e = (n - t) / (r - t), l = 1 - e;
			for (let t = 0; t !== o; ++t) i[t] = a[c + t] * l + a[s + t] * e;
			return i;
		}
		let d = o * 2, f = e - 1;
		for (let p = 0; p !== o; ++p) {
			let o = a[c + p], m = a[s + p], h = f * d + p * 2, g = u[h], _ = u[h + 1], v = e * d + p * 2, y = l[v], b = l[v + 1];
			i[p] = Ml(Pl(n, t, g, y, r), o, _, b, m);
		}
		return i;
	}
};
function Ml(e, t, n, r, i) {
	let a = 1 - e;
	return a * a * a * t + 3 * a * a * e * n + 3 * a * e * e * r + e * e * e * i;
}
function Nl(e, t, n, r, i) {
	let a = 1 - e;
	return 3 * a * a * (n - t) + 6 * a * e * (r - n) + 3 * e * e * (i - r);
}
function Pl(e, t, n, r, i) {
	let a = (e - t) / (i - t);
	for (let o = 0; o < 8; o++) {
		let o = Ml(a, t, n, r, i) - e;
		if (Math.abs(o) < 1e-10) break;
		let s = Nl(a, t, n, r, i);
		if (Math.abs(s) < 1e-10) break;
		a = Math.max(0, Math.min(1, a - o / s));
	}
	return a;
}
var Fl = class {
	constructor(e, t, n, r) {
		if (e === void 0) throw Error("THREE.KeyframeTrack: track name is undefined");
		if (t === void 0 || t.length === 0) throw Error("THREE.KeyframeTrack: no keyframes in track named " + e);
		this.name = e, this.times = Tl(t, this.TimeBufferType), this.values = Tl(n, this.ValueBufferType), this.setInterpolation(r || this.DefaultInterpolation);
	}
	static toJSON(e) {
		let t = e.constructor, n;
		if (t.toJSON !== this.toJSON) n = t.toJSON(e);
		else {
			n = {
				name: e.name,
				times: Tl(e.times, Array),
				values: Tl(e.values, Array)
			};
			let t = e.getInterpolation();
			t !== e.DefaultInterpolation && (n.interpolation = t), El(e.settings) && (n.settings = {
				inTangents: Tl(e.settings.inTangents, Array),
				outTangents: Tl(e.settings.outTangents, Array)
			});
		}
		return n.type = e.ValueTypeName, n;
	}
	InterpolantFactoryMethodDiscrete(e) {
		return new Al(this.times, this.values, this.getValueSize(), e);
	}
	InterpolantFactoryMethodLinear(e) {
		return new kl(this.times, this.values, this.getValueSize(), e);
	}
	InterpolantFactoryMethodSmooth(e) {
		return new Ol(this.times, this.values, this.getValueSize(), e);
	}
	InterpolantFactoryMethodBezier(e) {
		let t = new jl(this.times, this.values, this.getValueSize(), e);
		return this.settings && (t.inTangents = this.settings.inTangents, t.outTangents = this.settings.outTangents), t;
	}
	setInterpolation(e) {
		let t;
		switch (e) {
			case ma:
				t = this.InterpolantFactoryMethodDiscrete;
				break;
			case ha:
				t = this.InterpolantFactoryMethodLinear;
				break;
			case ga:
				t = this.InterpolantFactoryMethodSmooth;
				break;
			case _a:
				t = this.InterpolantFactoryMethodBezier;
				break;
		}
		if (t === void 0) {
			let t = "unsupported interpolation for " + this.ValueTypeName + " keyframe track named " + this.name;
			if (this.createInterpolant === void 0) if (e !== this.DefaultInterpolation) this.setInterpolation(this.DefaultInterpolation);
			else throw Error(t);
			return W("KeyframeTrack:", t), this;
		}
		return this.createInterpolant = t, this;
	}
	getInterpolation() {
		switch (this.createInterpolant) {
			case this.InterpolantFactoryMethodDiscrete: return ma;
			case this.InterpolantFactoryMethodLinear: return ha;
			case this.InterpolantFactoryMethodSmooth: return ga;
			case this.InterpolantFactoryMethodBezier: return _a;
		}
	}
	getValueSize() {
		return this.values.length / this.times.length;
	}
	shift(e) {
		if (e !== 0) {
			let t = this.times;
			for (let n = 0, r = t.length; n !== r; ++n) t[n] += e;
			El(this.settings) && (Il(this.settings.inTangents, e), Il(this.settings.outTangents, e));
		}
		return this;
	}
	scale(e) {
		if (e !== 1) {
			let t = this.times;
			for (let n = 0, r = t.length; n !== r; ++n) t[n] *= e;
			El(this.settings) && (Ll(this.settings.inTangents, e), Ll(this.settings.outTangents, e));
		}
		return this;
	}
	trim(e, t) {
		let n = this.times, r = n.length, i = 0, a = r - 1;
		for (; i !== r && n[i] < e;) ++i;
		for (; a !== -1 && n[a] > t;) --a;
		if (++a, i !== 0 || a !== r) {
			i >= a && (a = Math.max(a, 1), i = a - 1);
			let e = this.getValueSize();
			this.times = n.slice(i, a), this.values = this.values.slice(i * e, a * e);
		}
		return this;
	}
	validate() {
		let e = !0, t = this.getValueSize();
		t - Math.floor(t) !== 0 && (G("KeyframeTrack: Invalid value size in track.", this), e = !1);
		let n = this.times, r = this.values, i = n.length;
		i === 0 && (G("KeyframeTrack: Track is empty.", this), e = !1);
		let a = null;
		for (let t = 0; t !== i; t++) {
			let r = n[t];
			if (typeof r == "number" && isNaN(r)) {
				G("KeyframeTrack: Time is not a valid number.", this, t, r), e = !1;
				break;
			}
			if (a !== null && a > r) {
				G("KeyframeTrack: Out of order keys.", this, t, r, a), e = !1;
				break;
			}
			a = r;
		}
		if (r !== void 0 && Ma(r)) for (let t = 0, n = r.length; t !== n; ++t) {
			let n = r[t];
			if (isNaN(n)) {
				G("KeyframeTrack: Value is not a valid number.", this, t, n), e = !1;
				break;
			}
		}
		return e;
	}
	optimize() {
		let e = this.times.slice(), t = this.values.slice(), n = this.getValueSize(), r = this.getInterpolation() === ga, i = e.length - 1, a = 1;
		for (let o = 1; o < i; ++o) {
			let i = !1, s = e[o];
			if (s !== e[o + 1] && (o !== 1 || s !== e[0])) if (r) i = !0;
			else {
				let e = o * n, r = e - n, a = e + n;
				for (let o = 0; o !== n; ++o) {
					let n = t[e + o];
					if (n !== t[r + o] || n !== t[a + o]) {
						i = !0;
						break;
					}
				}
			}
			if (i) {
				if (o !== a) {
					e[a] = e[o];
					let r = o * n, i = a * n;
					for (let e = 0; e !== n; ++e) t[i + e] = t[r + e];
				}
				++a;
			}
		}
		if (i > 0) {
			e[a] = e[i];
			for (let e = i * n, r = a * n, o = 0; o !== n; ++o) t[r + o] = t[e + o];
			++a;
		}
		return a === e.length ? (this.times = e, this.values = t) : (this.times = e.slice(0, a), this.values = t.slice(0, a * n)), this;
	}
	clone() {
		let e = this.times.slice(), t = this.values.slice(), n = this.constructor, r = new n(this.name, e, t);
		return r.createInterpolant = this.createInterpolant, El(this.settings) && (r.settings = {
			inTangents: this.settings.inTangents.slice(),
			outTangents: this.settings.outTangents.slice()
		}), r;
	}
};
function Il(e, t) {
	for (let n = 0, r = e.length; n !== r; n += 2) e[n] += t;
}
function Ll(e, t) {
	for (let n = 0, r = e.length; n !== r; n += 2) e[n] *= t;
}
Fl.prototype.ValueTypeName = "", Fl.prototype.TimeBufferType = Float32Array, Fl.prototype.ValueBufferType = Float32Array, Fl.prototype.DefaultInterpolation = ha;
var Rl = class extends Fl {
	constructor(e, t, n) {
		super(e, t, n);
	}
};
Rl.prototype.ValueTypeName = "bool", Rl.prototype.ValueBufferType = Array, Rl.prototype.DefaultInterpolation = ma, Rl.prototype.InterpolantFactoryMethodLinear = void 0, Rl.prototype.InterpolantFactoryMethodSmooth = void 0;
var zl = class extends Fl {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
};
zl.prototype.ValueTypeName = "color";
var Bl = class extends Fl {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
};
Bl.prototype.ValueTypeName = "number";
var Vl = class extends Dl {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
	interpolate_(e, t, n, r) {
		let i = this.resultBuffer, a = this.sampleValues, o = this.valueSize, s = (n - t) / (r - t), c = e * o;
		for (let e = c + o; c !== e; c += 4) $a.slerpFlat(i, 0, a, c - o, a, c, s);
		return i;
	}
}, Hl = class extends Fl {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
	InterpolantFactoryMethodLinear(e) {
		return new Vl(this.times, this.values, this.getValueSize(), e);
	}
};
Hl.prototype.ValueTypeName = "quaternion", Hl.prototype.InterpolantFactoryMethodSmooth = void 0;
var Ul = class extends Fl {
	constructor(e, t, n) {
		super(e, t, n);
	}
};
Ul.prototype.ValueTypeName = "string", Ul.prototype.ValueBufferType = Array, Ul.prototype.DefaultInterpolation = ma, Ul.prototype.InterpolantFactoryMethodLinear = void 0, Ul.prototype.InterpolantFactoryMethodSmooth = void 0;
var Wl = class extends Fl {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
};
Wl.prototype.ValueTypeName = "vector";
var Gl = /*@__PURE__*/ new class {
	constructor(e, t, n) {
		let r = this, i = !1, a = 0, o = 0, s, c = [];
		this.onStart = void 0, this.onLoad = e, this.onProgress = t, this.onError = n, this._abortController = null, this.itemStart = function(e) {
			o++, i === !1 && r.onStart !== void 0 && r.onStart(e, a, o), i = !0;
		}, this.itemEnd = function(e) {
			a++, r.onProgress !== void 0 && r.onProgress(e, a, o), a === o && (i = !1, r.onLoad !== void 0 && r.onLoad());
		}, this.itemError = function(e) {
			r.onError !== void 0 && r.onError(e);
		}, this.resolveURL = function(e) {
			return e = e.normalize("NFC"), s ? s(e) : e;
		}, this.setURLModifier = function(e) {
			return s = e, this;
		}, this.addHandler = function(e, t) {
			return c.push(e, t), this;
		}, this.removeHandler = function(e) {
			let t = c.indexOf(e);
			return t !== -1 && c.splice(t, 2), this;
		}, this.getHandler = function(e) {
			for (let t = 0, n = c.length; t < n; t += 2) {
				let n = c[t], r = c[t + 1];
				if (n.global && (n.lastIndex = 0), n.test(e)) return r;
			}
			return null;
		}, this.abort = function() {
			return this.abortController.abort(), this._abortController = null, this;
		};
	}
	get abortController() {
		return this._abortController ||= new AbortController(), this._abortController;
	}
}(), Kl = class {
	constructor(e) {
		this.manager = e === void 0 ? Gl : e, this.crossOrigin = "anonymous", this.withCredentials = !1, this.path = "", this.resourcePath = "", this.requestHeader = {}, this.priority = "auto", this.cache = "default", typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
	}
	load() {}
	loadAsync(e, t) {
		let n = this;
		return new Promise(function(r, i) {
			n.load(e, r, t, i);
		});
	}
	parse() {}
	setCrossOrigin(e) {
		return this.crossOrigin = e, this;
	}
	setWithCredentials(e) {
		return this.withCredentials = e, this;
	}
	setPath(e) {
		return this.path = e, this;
	}
	setResourcePath(e) {
		return this.resourcePath = e, this;
	}
	setRequestHeader(e) {
		return this.requestHeader = e, this;
	}
	setPriority(e) {
		return this.priority = e, this;
	}
	setCache(e) {
		return this.cache = e, this;
	}
	abort() {
		return this;
	}
};
Kl.DEFAULT_MATERIAL_NAME = "__DEFAULT";
var ql = /*@__PURE__*/ new J(), Jl = /*@__PURE__*/ new $a(), Yl = /*@__PURE__*/ new J(), Xl = class extends Yo {
	constructor() {
		super(), this.isCamera = !0, this.type = "Camera", this.matrixWorldInverse = new So(), this.projectionMatrix = new So(), this.projectionMatrixInverse = new So(), this.coordinateSystem = Aa, this._reversedDepth = !1;
	}
	get reversedDepth() {
		return this._reversedDepth;
	}
	copy(e, t) {
		return super.copy(e, t), this.matrixWorldInverse.copy(e.matrixWorldInverse), this.projectionMatrix.copy(e.projectionMatrix), this.projectionMatrixInverse.copy(e.projectionMatrixInverse), this.coordinateSystem = e.coordinateSystem, this;
	}
	getWorldDirection(e) {
		return super.getWorldDirection(e).negate();
	}
	updateMatrixWorld(e) {
		super.updateMatrixWorld(e), this.matrixWorld.decompose(ql, Jl, Yl), Yl.x === 1 && Yl.y === 1 && Yl.z === 1 ? this.matrixWorldInverse.copy(this.matrixWorld).invert() : this.matrixWorldInverse.compose(ql, Jl, Yl.set(1, 1, 1)).invert();
	}
	updateWorldMatrix(e, t, n = !1) {
		super.updateWorldMatrix(e, t, n), this.matrixWorld.decompose(ql, Jl, Yl), Yl.x === 1 && Yl.y === 1 && Yl.z === 1 ? this.matrixWorldInverse.copy(this.matrixWorld).invert() : this.matrixWorldInverse.compose(ql, Jl, Yl.set(1, 1, 1)).invert();
	}
	clone() {
		return new this.constructor().copy(this);
	}
}, Zl = /*@__PURE__*/ new J(), Ql = /*@__PURE__*/ new q(), $l = /*@__PURE__*/ new q(), eu = class extends Xl {
	constructor(e = 50, t = 1, n = .1, r = 2e3) {
		super(), this.isPerspectiveCamera = !0, this.type = "PerspectiveCamera", this.fov = e, this.zoom = 1, this.near = n, this.far = r, this.focus = 10, this.aspect = t, this.view = null, this.filmGauge = 35, this.filmOffset = 0, this.updateProjectionMatrix();
	}
	copy(e, t) {
		return super.copy(e, t), this.fov = e.fov, this.zoom = e.zoom, this.near = e.near, this.far = e.far, this.focus = e.focus, this.aspect = e.aspect, this.view = e.view === null ? null : Object.assign({}, e.view), this.filmGauge = e.filmGauge, this.filmOffset = e.filmOffset, this;
	}
	setFocalLength(e) {
		let t = .5 * this.getFilmHeight() / e;
		this.fov = Ga * 2 * Math.atan(t), this.updateProjectionMatrix();
	}
	getFocalLength() {
		let e = Math.tan(Wa * .5 * this.fov);
		return .5 * this.getFilmHeight() / e;
	}
	getEffectiveFOV() {
		return Ga * 2 * Math.atan(Math.tan(Wa * .5 * this.fov) / this.zoom);
	}
	getFilmWidth() {
		return this.filmGauge * Math.min(this.aspect, 1);
	}
	getFilmHeight() {
		return this.filmGauge / Math.max(this.aspect, 1);
	}
	getViewBounds(e, t, n) {
		Zl.set(-1, -1, .5).applyMatrix4(this.projectionMatrixInverse), t.set(Zl.x, Zl.y).multiplyScalar(-e / Zl.z), Zl.set(1, 1, .5).applyMatrix4(this.projectionMatrixInverse), n.set(Zl.x, Zl.y).multiplyScalar(-e / Zl.z);
	}
	getViewSize(e, t) {
		return this.getViewBounds(e, Ql, $l), t.subVectors($l, Ql);
	}
	setViewOffset(e, t, n, r, i, a) {
		this.aspect = e / t, this.view === null && (this.view = {
			enabled: !0,
			fullWidth: 1,
			fullHeight: 1,
			offsetX: 0,
			offsetY: 0,
			width: 1,
			height: 1
		}), this.view.enabled = !0, this.view.fullWidth = e, this.view.fullHeight = t, this.view.offsetX = n, this.view.offsetY = r, this.view.width = i, this.view.height = a, this.updateProjectionMatrix();
	}
	clearViewOffset() {
		this.view !== null && (this.view.enabled = !1), this.updateProjectionMatrix();
	}
	updateProjectionMatrix() {
		let e = this.near, t = e * Math.tan(Wa * .5 * this.fov) / this.zoom, n = 2 * t, r = this.aspect * n, i = -.5 * r, a = this.view;
		if (this.view !== null && this.view.enabled) {
			let e = a.fullWidth, o = a.fullHeight;
			i += a.offsetX * r / e, t -= a.offsetY * n / o, r *= a.width / e, n *= a.height / o;
		}
		let o = this.filmOffset;
		o !== 0 && (i += e * o / this.getFilmWidth()), this.projectionMatrix.makePerspective(i, i + r, t, t - n, e, this.far, this.coordinateSystem, this.reversedDepth), this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
	}
	toJSON(e) {
		let t = super.toJSON(e);
		return t.object.fov = this.fov, t.object.zoom = this.zoom, t.object.near = this.near, t.object.far = this.far, t.object.focus = this.focus, t.object.aspect = this.aspect, this.view !== null && (t.object.view = Object.assign({}, this.view)), t.object.filmGauge = this.filmGauge, t.object.filmOffset = this.filmOffset, t;
	}
}, tu = class extends Xl {
	constructor(e = -1, t = 1, n = 1, r = -1, i = .1, a = 2e3) {
		super(), this.isOrthographicCamera = !0, this.type = "OrthographicCamera", this.zoom = 1, this.view = null, this.left = e, this.right = t, this.top = n, this.bottom = r, this.near = i, this.far = a, this.updateProjectionMatrix();
	}
	copy(e, t) {
		return super.copy(e, t), this.left = e.left, this.right = e.right, this.top = e.top, this.bottom = e.bottom, this.near = e.near, this.far = e.far, this.zoom = e.zoom, this.view = e.view === null ? null : Object.assign({}, e.view), this;
	}
	setViewOffset(e, t, n, r, i, a) {
		this.view === null && (this.view = {
			enabled: !0,
			fullWidth: 1,
			fullHeight: 1,
			offsetX: 0,
			offsetY: 0,
			width: 1,
			height: 1
		}), this.view.enabled = !0, this.view.fullWidth = e, this.view.fullHeight = t, this.view.offsetX = n, this.view.offsetY = r, this.view.width = i, this.view.height = a, this.updateProjectionMatrix();
	}
	clearViewOffset() {
		this.view !== null && (this.view.enabled = !1), this.updateProjectionMatrix();
	}
	updateProjectionMatrix() {
		let e = (this.right - this.left) / (2 * this.zoom), t = (this.top - this.bottom) / (2 * this.zoom), n = (this.right + this.left) / 2, r = (this.top + this.bottom) / 2, i = n - e, a = n + e, o = r + t, s = r - t;
		if (this.view !== null && this.view.enabled) {
			let e = (this.right - this.left) / this.view.fullWidth / this.zoom, t = (this.top - this.bottom) / this.view.fullHeight / this.zoom;
			i += e * this.view.offsetX, a = i + e * this.view.width, o -= t * this.view.offsetY, s = o - t * this.view.height;
		}
		this.projectionMatrix.makeOrthographic(i, a, o, s, this.near, this.far, this.coordinateSystem, this.reversedDepth), this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
	}
	toJSON(e) {
		let t = super.toJSON(e);
		return t.object.zoom = this.zoom, t.object.left = this.left, t.object.right = this.right, t.object.top = this.top, t.object.bottom = this.bottom, t.object.near = this.near, t.object.far = this.far, this.view !== null && (t.object.view = Object.assign({}, this.view)), t;
	}
}, nu = -90, ru = 1, iu = class extends Yo {
	constructor(e, t, n) {
		super(), this.type = "CubeCamera", this.renderTarget = n, this.coordinateSystem = null, this.activeMipmapLevel = 0;
		let r = new eu(nu, ru, e, t);
		r.layers = this.layers, this.add(r);
		let i = new eu(nu, ru, e, t);
		i.layers = this.layers, this.add(i);
		let a = new eu(nu, ru, e, t);
		a.layers = this.layers, this.add(a);
		let o = new eu(nu, ru, e, t);
		o.layers = this.layers, this.add(o);
		let s = new eu(nu, ru, e, t);
		s.layers = this.layers, this.add(s);
		let c = new eu(nu, ru, e, t);
		c.layers = this.layers, this.add(c);
	}
	updateCoordinateSystem() {
		let e = this.coordinateSystem, t = this.children.concat(), [n, r, i, a, o, s] = t;
		for (let e of t) this.remove(e);
		if (e === 2e3) n.up.set(0, 1, 0), n.lookAt(1, 0, 0), r.up.set(0, 1, 0), r.lookAt(-1, 0, 0), i.up.set(0, 0, -1), i.lookAt(0, 1, 0), a.up.set(0, 0, 1), a.lookAt(0, -1, 0), o.up.set(0, 1, 0), o.lookAt(0, 0, 1), s.up.set(0, 1, 0), s.lookAt(0, 0, -1);
		else if (e === 2001) n.up.set(0, -1, 0), n.lookAt(-1, 0, 0), r.up.set(0, -1, 0), r.lookAt(1, 0, 0), i.up.set(0, 0, 1), i.lookAt(0, 1, 0), a.up.set(0, 0, -1), a.lookAt(0, -1, 0), o.up.set(0, -1, 0), o.lookAt(0, 0, 1), s.up.set(0, -1, 0), s.lookAt(0, 0, -1);
		else throw Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: " + e);
		for (let e of t) this.add(e), e.updateMatrixWorld();
	}
	update(e, t) {
		this.parent === null && this.updateMatrixWorld();
		let { renderTarget: n, activeMipmapLevel: r } = this;
		this.coordinateSystem !== e.coordinateSystem && (this.coordinateSystem = e.coordinateSystem, this.updateCoordinateSystem());
		let [i, a, o, s, c, l] = this.children, u = e.getRenderTarget(), d = e.getActiveCubeFace(), f = e.getActiveMipmapLevel(), p = e.xr.enabled;
		e.xr.enabled = !1;
		let m = n.texture.mipmapsAutoUpdate;
		n.texture.mipmapsAutoUpdate = !1;
		let h = !1;
		h = e.isWebGLRenderer === !0 ? e.state.buffers.depth.getReversed() : e.reversedDepthBuffer, e.setRenderTarget(n, 0, r), h && e.autoClear === !1 && e.clearDepth(), e.render(t, i), e.setRenderTarget(n, 1, r), h && e.autoClear === !1 && e.clearDepth(), e.render(t, a), e.setRenderTarget(n, 2, r), h && e.autoClear === !1 && e.clearDepth(), e.render(t, o), e.setRenderTarget(n, 3, r), h && e.autoClear === !1 && e.clearDepth(), e.render(t, s), e.setRenderTarget(n, 4, r), h && e.autoClear === !1 && e.clearDepth(), e.render(t, c), n.texture.mipmapsAutoUpdate = m, e.setRenderTarget(n, 5, r), h && e.autoClear === !1 && e.clearDepth(), e.render(t, l), e.setRenderTarget(u, d, f), e.xr.enabled = p, n.texture.needsPMREMUpdate = !0;
	}
}, au = class extends eu {
	constructor(e = []) {
		super(), this.isArrayCamera = !0, this.isMultiViewCamera = !1, this.cameras = e, this.perCameraFrustumCulled = !1;
	}
}, ou = "\\[\\]\\.:\\/", su = /* @__PURE__ */ RegExp("[\\[\\]\\.:\\/]", "g"), cu = "[^\\[\\]\\.:\\/]", lu = "[^" + ou.replace("\\.", "") + "]", uu = /*@__PURE__*/ "((?:WC+[\\/:])*)".replace("WC", cu), du = /*@__PURE__*/ "(WCOD+)?".replace("WCOD", lu), fu = /*@__PURE__*/ "(?:\\.(WC+)(?:\\[(.+)\\])?)?".replace("WC", cu), pu = /*@__PURE__*/ "\\.(WC+)(?:\\[(.+)\\])?".replace("WC", cu), mu = RegExp("^" + uu + du + fu + pu + "$"), hu = [
	"material",
	"materials",
	"bones",
	"map"
], gu = class {
	constructor(e, t, n) {
		let r = n || _u.parseTrackName(t);
		this._targetGroup = e, this._bindings = e.subscribe_(t, r);
	}
	getValue(e, t) {
		this.bind();
		let n = this._targetGroup.nCachedObjects_, r = this._bindings[n];
		r !== void 0 && r.getValue(e, t);
	}
	setValue(e, t) {
		let n = this._bindings;
		for (let r = this._targetGroup.nCachedObjects_, i = n.length; r !== i; ++r) n[r].setValue(e, t);
	}
	bind() {
		let e = this._bindings;
		for (let t = this._targetGroup.nCachedObjects_, n = e.length; t !== n; ++t) e[t].bind();
	}
	unbind() {
		let e = this._bindings;
		for (let t = this._targetGroup.nCachedObjects_, n = e.length; t !== n; ++t) e[t].unbind();
	}
}, _u = class e {
	constructor(t, n, r) {
		this.path = n, this.parsedPath = r || e.parseTrackName(n), this.node = e.findNode(t, this.parsedPath.nodeName), this.rootNode = t, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
	}
	static create(t, n, r) {
		return t && t.isAnimationObjectGroup ? new e.Composite(t, n, r) : new e(t, n, r);
	}
	static sanitizeNodeName(e) {
		return e.replace(/\s/g, "_").replace(su, "");
	}
	static parseTrackName(e) {
		let t = mu.exec(e);
		if (t === null) throw Error("THREE.PropertyBinding: Cannot parse trackName: " + e);
		let n = {
			nodeName: t[2],
			objectName: t[3],
			objectIndex: t[4],
			propertyName: t[5],
			propertyIndex: t[6]
		}, r = n.nodeName && n.nodeName.lastIndexOf(".");
		if (r !== void 0 && r !== -1) {
			let e = n.nodeName.substring(r + 1);
			hu.indexOf(e) !== -1 && (n.nodeName = n.nodeName.substring(0, r), n.objectName = e);
		}
		if (n.propertyName === null || n.propertyName.length === 0) throw Error("THREE.PropertyBinding: can not parse propertyName from trackName: " + e);
		return n;
	}
	static findNode(e, t) {
		if (t === void 0 || t === "" || t === "." || t === -1 || t === e.name || t === e.uuid) return e;
		if (e.skeleton) {
			let n = e.skeleton.getBoneByName(t);
			if (n !== void 0) return n;
		}
		if (e.children) {
			let n = function(e) {
				for (let r = 0; r < e.length; r++) {
					let i = e[r];
					if (i.name === t || i.uuid === t) return i;
					let a = n(i.children);
					if (a) return a;
				}
				return null;
			}, r = n(e.children);
			if (r) return r;
		}
		return null;
	}
	_getValue_unavailable() {}
	_setValue_unavailable() {}
	_getValue_direct(e, t) {
		e[t] = this.targetObject[this.propertyName];
	}
	_getValue_array(e, t) {
		let n = this.resolvedProperty;
		for (let r = 0, i = n.length; r !== i; ++r) e[t++] = n[r];
	}
	_getValue_arrayElement(e, t) {
		e[t] = this.resolvedProperty[this.propertyIndex];
	}
	_getValue_toArray(e, t) {
		this.resolvedProperty.toArray(e, t);
	}
	_setValue_direct(e, t) {
		this.targetObject[this.propertyName] = e[t];
	}
	_setValue_direct_setNeedsUpdate(e, t) {
		this.targetObject[this.propertyName] = e[t], this.targetObject.needsUpdate = !0;
	}
	_setValue_direct_setMatrixWorldNeedsUpdate(e, t) {
		this.targetObject[this.propertyName] = e[t], this.targetObject.matrixWorldNeedsUpdate = !0;
	}
	_setValue_array(e, t) {
		let n = this.resolvedProperty;
		for (let r = 0, i = n.length; r !== i; ++r) n[r] = e[t++];
	}
	_setValue_array_setNeedsUpdate(e, t) {
		let n = this.resolvedProperty;
		for (let r = 0, i = n.length; r !== i; ++r) n[r] = e[t++];
		this.targetObject.needsUpdate = !0;
	}
	_setValue_array_setMatrixWorldNeedsUpdate(e, t) {
		let n = this.resolvedProperty;
		for (let r = 0, i = n.length; r !== i; ++r) n[r] = e[t++];
		this.targetObject.matrixWorldNeedsUpdate = !0;
	}
	_setValue_arrayElement(e, t) {
		this.resolvedProperty[this.propertyIndex] = e[t];
	}
	_setValue_arrayElement_setNeedsUpdate(e, t) {
		this.resolvedProperty[this.propertyIndex] = e[t], this.targetObject.needsUpdate = !0;
	}
	_setValue_arrayElement_setMatrixWorldNeedsUpdate(e, t) {
		this.resolvedProperty[this.propertyIndex] = e[t], this.targetObject.matrixWorldNeedsUpdate = !0;
	}
	_setValue_fromArray(e, t) {
		this.resolvedProperty.fromArray(e, t);
	}
	_setValue_fromArray_setNeedsUpdate(e, t) {
		this.resolvedProperty.fromArray(e, t), this.targetObject.needsUpdate = !0;
	}
	_setValue_fromArray_setMatrixWorldNeedsUpdate(e, t) {
		this.resolvedProperty.fromArray(e, t), this.targetObject.matrixWorldNeedsUpdate = !0;
	}
	_getValue_unbound(e, t) {
		this.bind(), this.getValue(e, t);
	}
	_setValue_unbound(e, t) {
		this.bind(), this.setValue(e, t);
	}
	bind() {
		let t = this.node, n = this.parsedPath, r = n.objectName, i = n.propertyName, a = n.propertyIndex;
		if (t || (t = e.findNode(this.rootNode, n.nodeName), this.node = t), this.getValue = this._getValue_unavailable, this.setValue = this._setValue_unavailable, !t) {
			W("PropertyBinding: No target node found for track: " + this.path + ".");
			return;
		}
		if (r) {
			let e = n.objectIndex;
			switch (r) {
				case "materials":
					if (!t.material) {
						G("PropertyBinding: Can not bind to material as node does not have a material.", this);
						return;
					}
					if (!t.material.materials) {
						G("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.", this);
						return;
					}
					t = t.material.materials;
					break;
				case "bones":
					if (!t.skeleton) {
						G("PropertyBinding: Can not bind to bones as node does not have a skeleton.", this);
						return;
					}
					t = t.skeleton.bones;
					for (let n = 0; n < t.length; n++) if (t[n].name === e) {
						e = n;
						break;
					}
					break;
				case "map":
					if ("map" in t) {
						t = t.map;
						break;
					}
					if (!t.material) {
						G("PropertyBinding: Can not bind to material as node does not have a material.", this);
						return;
					}
					if (!t.material.map) {
						G("PropertyBinding: Can not bind to material.map as node.material does not have a map.", this);
						return;
					}
					t = t.material.map;
					break;
				default:
					if (t[r] === void 0) {
						G("PropertyBinding: Can not bind to objectName of node undefined.", this);
						return;
					}
					t = t[r];
			}
			if (e !== void 0) {
				if (t[e] === void 0) {
					G("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.", this, t);
					return;
				}
				t = t[e];
			}
		}
		let o = t[i];
		if (o === void 0) {
			let e = n.nodeName;
			G("PropertyBinding: Trying to update property for track: " + e + "." + i + " but it wasn't found.", t);
			return;
		}
		let s = this.Versioning.None;
		this.targetObject = t, t.isMaterial === !0 ? s = this.Versioning.NeedsUpdate : t.isObject3D === !0 && (s = this.Versioning.MatrixWorldNeedsUpdate);
		let c = this.BindingType.Direct;
		if (a !== void 0) {
			if (i === "morphTargetInfluences") {
				if (!t.geometry) {
					G("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.", this);
					return;
				}
				if (!t.geometry.morphAttributes) {
					G("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.", this);
					return;
				}
				t.morphTargetDictionary[a] !== void 0 && (a = t.morphTargetDictionary[a]);
			}
			c = this.BindingType.ArrayElement, this.resolvedProperty = o, this.propertyIndex = a;
		} else o.fromArray !== void 0 && o.toArray !== void 0 ? (c = this.BindingType.HasFromToArray, this.resolvedProperty = o) : Array.isArray(o) ? (c = this.BindingType.EntireArray, this.resolvedProperty = o) : this.propertyName = i;
		this.getValue = this.GetterByBindingType[c], this.setValue = this.SetterByBindingTypeAndVersioning[c][s];
	}
	unbind() {
		this.node = null, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
	}
};
_u.Composite = gu, _u.prototype.BindingType = {
	Direct: 0,
	EntireArray: 1,
	ArrayElement: 2,
	HasFromToArray: 3
}, _u.prototype.Versioning = {
	None: 0,
	NeedsUpdate: 1,
	MatrixWorldNeedsUpdate: 2
}, _u.prototype.GetterByBindingType = [
	_u.prototype._getValue_direct,
	_u.prototype._getValue_array,
	_u.prototype._getValue_arrayElement,
	_u.prototype._getValue_toArray
], _u.prototype.SetterByBindingTypeAndVersioning = [
	[
		_u.prototype._setValue_direct,
		_u.prototype._setValue_direct_setNeedsUpdate,
		_u.prototype._setValue_direct_setMatrixWorldNeedsUpdate
	],
	[
		_u.prototype._setValue_array,
		_u.prototype._setValue_array_setNeedsUpdate,
		_u.prototype._setValue_array_setMatrixWorldNeedsUpdate
	],
	[
		_u.prototype._setValue_arrayElement,
		_u.prototype._setValue_arrayElement_setNeedsUpdate,
		_u.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate
	],
	[
		_u.prototype._setValue_fromArray,
		_u.prototype._setValue_fromArray_setNeedsUpdate,
		_u.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate
	]
];
var vu = /*@__PURE__*/ new So(), yu = class {
	constructor(e, t, n = 0, r = Infinity) {
		this.ray = new kc(e, t), this.near = n, this.far = r, this.camera = null, this.layers = new No(), this.params = {
			Mesh: {},
			Line: { threshold: 1 },
			LOD: {},
			Points: { threshold: 1 },
			Sprite: {}
		};
	}
	set(e, t) {
		this.ray.set(e, t);
	}
	setFromCamera(e, t) {
		t.isPerspectiveCamera ? (this.ray.origin.setFromMatrixPosition(t.matrixWorld), this.ray.direction.set(e.x, e.y, .5).unproject(t).sub(this.ray.origin).normalize(), this.camera = t) : t.isOrthographicCamera ? (this.ray.origin.set(e.x, e.y, t.projectionMatrix.elements[14]).unproject(t), this.ray.direction.set(0, 0, -1).transformDirection(t.matrixWorld), this.camera = t) : G("Raycaster: Unsupported camera type: " + t.type);
	}
	setFromXRController(e) {
		return vu.identity().extractRotation(e.matrixWorld), this.ray.origin.setFromMatrixPosition(e.matrixWorld), this.ray.direction.set(0, 0, -1).applyMatrix4(vu), this;
	}
	intersectObject(e, t = !0, n = []) {
		return xu(e, this, n, t), n.sort(bu), n;
	}
	intersectObjects(e, t = !0, n = []) {
		for (let r = 0, i = e.length; r < i; r++) xu(e[r], this, n, t);
		return n.sort(bu), n;
	}
};
function bu(e, t) {
	return e.distance - t.distance;
}
function xu(e, t, n, r) {
	let i = !0;
	if (e.layers.test(t.layers) && e.raycast(t, n) === !1 && (i = !1), i === !0 && r === !0) {
		let r = e.children;
		for (let e = 0, i = r.length; e < i; e++) xu(r[e], t, n, !0);
	}
}
(class {
	static {
		this.prototype.isMatrix2 = !0;
	}
	constructor(e, t, n, r) {
		this.elements = [
			1,
			0,
			0,
			1
		], e !== void 0 && this.set(e, t, n, r);
	}
	identity() {
		return this.set(1, 0, 0, 1), this;
	}
	fromArray(e, t = 0) {
		for (let n = 0; n < 4; n++) this.elements[n] = e[n + t];
		return this;
	}
	set(e, t, n, r) {
		let i = this.elements;
		return i[0] = e, i[2] = t, i[1] = n, i[3] = r, this;
	}
});
function Su(e, t, n, r) {
	let i = Cu(r);
	switch (n) {
		case Si: return e * t;
		case Di: return e * t / i.components * i.byteLength;
		case Oi: return e * t / i.components * i.byteLength;
		case ki: return e * t * 2 / i.components * i.byteLength;
		case Ai: return e * t * 2 / i.components * i.byteLength;
		case Ci: return e * t * 3 / i.components * i.byteLength;
		case wi: return e * t * 4 / i.components * i.byteLength;
		case ji: return e * t * 4 / i.components * i.byteLength;
		case Mi:
		case Ni: return Math.floor((e + 3) / 4) * Math.floor((t + 3) / 4) * 8;
		case Pi:
		case Fi: return Math.floor((e + 3) / 4) * Math.floor((t + 3) / 4) * 16;
		case Li:
		case zi: return Math.max(e, 16) * Math.max(t, 8) / 4;
		case Ii:
		case Ri: return Math.max(e, 8) * Math.max(t, 8) / 2;
		case Bi:
		case Vi:
		case Ui:
		case Wi: return Math.floor((e + 3) / 4) * Math.floor((t + 3) / 4) * 8;
		case Hi:
		case Gi:
		case Ki: return Math.floor((e + 3) / 4) * Math.floor((t + 3) / 4) * 16;
		case qi: return Math.floor((e + 3) / 4) * Math.floor((t + 3) / 4) * 16;
		case Ji: return Math.floor((e + 4) / 5) * Math.floor((t + 3) / 4) * 16;
		case Yi: return Math.floor((e + 4) / 5) * Math.floor((t + 4) / 5) * 16;
		case Xi: return Math.floor((e + 5) / 6) * Math.floor((t + 4) / 5) * 16;
		case Zi: return Math.floor((e + 5) / 6) * Math.floor((t + 5) / 6) * 16;
		case Qi: return Math.floor((e + 7) / 8) * Math.floor((t + 4) / 5) * 16;
		case $i: return Math.floor((e + 7) / 8) * Math.floor((t + 5) / 6) * 16;
		case ea: return Math.floor((e + 7) / 8) * Math.floor((t + 7) / 8) * 16;
		case ta: return Math.floor((e + 9) / 10) * Math.floor((t + 4) / 5) * 16;
		case na: return Math.floor((e + 9) / 10) * Math.floor((t + 5) / 6) * 16;
		case ra: return Math.floor((e + 9) / 10) * Math.floor((t + 7) / 8) * 16;
		case ia: return Math.floor((e + 9) / 10) * Math.floor((t + 9) / 10) * 16;
		case aa: return Math.floor((e + 11) / 12) * Math.floor((t + 9) / 10) * 16;
		case oa: return Math.floor((e + 11) / 12) * Math.floor((t + 11) / 12) * 16;
		case sa:
		case ca:
		case la: return Math.ceil(e / 4) * Math.ceil(t / 4) * 16;
		case ua:
		case da: return Math.ceil(e / 4) * Math.ceil(t / 4) * 8;
		case fa:
		case pa: return Math.ceil(e / 4) * Math.ceil(t / 4) * 16;
	}
	throw Error(`Unable to determine texture byte length for ${n} format.`);
}
function Cu(e) {
	switch (e) {
		case li:
		case ui: return {
			byteLength: 1,
			components: 1
		};
		case fi:
		case di:
		case gi: return {
			byteLength: 2,
			components: 1
		};
		case _i:
		case vi: return {
			byteLength: 2,
			components: 4
		};
		case mi:
		case pi:
		case hi: return {
			byteLength: 4,
			components: 1
		};
		case bi:
		case xi: return {
			byteLength: 4,
			components: 3
		};
	}
	throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`);
}
typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register", { detail: { revision: "187" } })), typeof window < "u" && (window.__THREE__ ? W("WARNING: Multiple instances of Three.js being imported.") : window.__THREE__ = "187");
//#endregion
//#region node_modules/three/build/three.module.js
function wu() {
	let e = null, t = !1, n = null, r = null;
	function i(t, a) {
		r = e.requestAnimationFrame(i), n(t, a);
	}
	return {
		start: function() {
			t !== !0 && n !== null && e !== null && (r = e.requestAnimationFrame(i), t = !0);
		},
		stop: function() {
			e !== null && e.cancelAnimationFrame(r), t = !1;
		},
		setAnimationLoop: function(e) {
			n = e;
		},
		setContext: function(t) {
			e = t;
		}
	};
}
function Tu(e) {
	let t = /* @__PURE__ */ new WeakMap();
	function n(t, n) {
		let r = t.array, i = t.usage, a = r.byteLength, o = e.createBuffer();
		e.bindBuffer(n, o), e.bufferData(n, r, i), t.onUploadCallback();
		let s;
		if (r instanceof Float32Array) s = e.FLOAT;
		else if (typeof Float16Array < "u" && r instanceof Float16Array) s = e.HALF_FLOAT;
		else if (r instanceof Uint16Array) s = t.isFloat16BufferAttribute ? e.HALF_FLOAT : e.UNSIGNED_SHORT;
		else if (r instanceof Int16Array) s = e.SHORT;
		else if (r instanceof Uint32Array) s = e.UNSIGNED_INT;
		else if (r instanceof Int32Array) s = e.INT;
		else if (r instanceof Int8Array) s = e.BYTE;
		else if (r instanceof Uint8Array) s = e.UNSIGNED_BYTE;
		else if (r instanceof Uint8ClampedArray) s = e.UNSIGNED_BYTE;
		else throw Error("THREE.WebGLAttributes: Unsupported buffer data format: " + r);
		return {
			buffer: o,
			type: s,
			bytesPerElement: r.BYTES_PER_ELEMENT,
			version: t.version,
			size: a
		};
	}
	function r(t, n, r) {
		let i = n.array, a = n.updateRanges;
		if (e.bindBuffer(r, t), a.length === 0) e.bufferSubData(r, 0, i);
		else {
			a.sort((e, t) => e.start - t.start);
			let t = 0;
			for (let e = 1; e < a.length; e++) {
				let n = a[t], r = a[e];
				r.start <= n.start + n.count + 1 ? n.count = Math.max(n.count, r.start + r.count - n.start) : (++t, a[t] = r);
			}
			a.length = t + 1;
			for (let t = 0, n = a.length; t < n; t++) {
				let n = a[t];
				e.bufferSubData(r, n.start * i.BYTES_PER_ELEMENT, i, n.start, n.count);
			}
			n.clearUpdateRanges();
		}
		n.onUploadCallback();
	}
	function i(e) {
		return e.isInterleavedBufferAttribute && (e = e.data), t.get(e);
	}
	function a(n) {
		n.isInterleavedBufferAttribute && (n = n.data);
		let r = t.get(n);
		r && (e.deleteBuffer(r.buffer), t.delete(n));
	}
	function o(e, i) {
		if (e.isInterleavedBufferAttribute && (e = e.data), e.isGLBufferAttribute) {
			let n = t.get(e);
			(!n || n.version < e.version) && t.set(e, {
				buffer: e.buffer,
				type: e.type,
				bytesPerElement: e.elementSize,
				version: e.version
			});
			return;
		}
		let a = t.get(e);
		if (a === void 0) t.set(e, n(e, i));
		else if (a.version < e.version) {
			if (a.size !== e.array.byteLength) throw Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");
			r(a.buffer, e, i), a.version = e.version;
		}
	}
	return {
		get: i,
		remove: a,
		update: o
	};
}
var Q = {
	alphahash_fragment: "#ifdef USE_ALPHAHASH\n	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;\n#endif",
	alphahash_pars_fragment: "#ifdef USE_ALPHAHASH\n	const float ALPHA_HASH_SCALE = 0.05;\n	float hash2D( vec2 value ) {\n		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );\n	}\n	float hash3D( vec3 value ) {\n		return hash2D( vec2( hash2D( value.xy ), value.z ) );\n	}\n	float getAlphaHashThreshold( vec3 position ) {\n		float maxDeriv = max(\n			length( dFdx( position.xyz ) ),\n			length( dFdy( position.xyz ) )\n		);\n		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );\n		vec2 pixScales = vec2(\n			exp2( floor( log2( pixScale ) ) ),\n			exp2( ceil( log2( pixScale ) ) )\n		);\n		vec2 alpha = vec2(\n			hash3D( floor( pixScales.x * position.xyz ) ),\n			hash3D( floor( pixScales.y * position.xyz ) )\n		);\n		float lerpFactor = fract( log2( pixScale ) );\n		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;\n		float a = min( lerpFactor, 1.0 - lerpFactor );\n		vec3 cases = vec3(\n			x * x / ( 2.0 * a * ( 1.0 - a ) ),\n			( x - 0.5 * a ) / ( 1.0 - a ),\n			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )\n		);\n		float threshold = ( x < ( 1.0 - a ) )\n			? ( ( x < a ) ? cases.x : cases.y )\n			: cases.z;\n		return clamp( threshold , 1.0e-6, 1.0 );\n	}\n#endif",
	alphamap_fragment: "#ifdef USE_ALPHAMAP\n	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;\n#endif",
	alphamap_pars_fragment: "#ifdef USE_ALPHAMAP\n	uniform sampler2D alphaMap;\n#endif",
	alphatest_fragment: "#ifdef USE_ALPHATEST\n	#ifdef ALPHA_TO_COVERAGE\n	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );\n	if ( diffuseColor.a == 0.0 ) discard;\n	#else\n	if ( diffuseColor.a < alphaTest ) discard;\n	#endif\n#endif",
	alphatest_pars_fragment: "#ifdef USE_ALPHATEST\n	uniform float alphaTest;\n#endif",
	aomap_fragment: "#ifdef USE_AOMAP\n	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;\n	reflectedLight.indirectDiffuse *= ambientOcclusion;\n	#if defined( USE_CLEARCOAT ) \n		clearcoatSpecularIndirect *= ambientOcclusion;\n	#endif\n	#if defined( USE_SHEEN ) \n		sheenSpecularIndirect *= ambientOcclusion;\n	#endif\n	#if defined( USE_ENVMAP ) && defined( STANDARD )\n		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );\n		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );\n	#endif\n#endif",
	aomap_pars_fragment: "#ifdef USE_AOMAP\n	uniform sampler2D aoMap;\n	uniform float aoMapIntensity;\n#endif",
	batching_pars_vertex: "#ifdef USE_BATCHING\n	#if ! defined( GL_ANGLE_multi_draw )\n	#define gl_DrawID _gl_DrawID\n	uniform int _gl_DrawID;\n	#endif\n	uniform highp sampler2D batchingTexture;\n	uniform highp usampler2D batchingIdTexture;\n	mat4 getBatchingMatrix( const in float i ) {\n		int size = textureSize( batchingTexture, 0 ).x;\n		int j = int( i ) * 4;\n		int x = j % size;\n		int y = j / size;\n		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );\n		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );\n		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );\n		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );\n		return mat4( v1, v2, v3, v4 );\n	}\n	float getIndirectIndex( const in int i ) {\n		int size = textureSize( batchingIdTexture, 0 ).x;\n		int x = i % size;\n		int y = i / size;\n		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );\n	}\n#endif\n#ifdef USE_BATCHING_COLOR\n	uniform sampler2D batchingColorTexture;\n	vec4 getBatchingColor( const in float i ) {\n		int size = textureSize( batchingColorTexture, 0 ).x;\n		int j = int( i );\n		int x = j % size;\n		int y = j / size;\n		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );\n	}\n#endif",
	batching_vertex: "#ifdef USE_BATCHING\n	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );\n#endif",
	begin_vertex: "vec3 transformed = vec3( position );\n#ifdef USE_ALPHAHASH\n	vPosition = vec3( position );\n#endif",
	beginnormal_vertex: "vec3 objectNormal = vec3( normal );\n#ifdef USE_TANGENT\n	vec3 objectTangent = vec3( tangent.xyz );\n#endif",
	bsdfs: "float G_BlinnPhong_Implicit( ) {\n	return 0.25;\n}\nfloat D_BlinnPhong( const in float shininess, const in float dotNH ) {\n	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );\n}\nvec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {\n	vec3 halfDir = normalize( lightDir + viewDir );\n	float dotNH = saturate( dot( normal, halfDir ) );\n	float dotVH = saturate( dot( viewDir, halfDir ) );\n	vec3 F = F_Schlick( specularColor, 1.0, dotVH );\n	float G = G_BlinnPhong_Implicit( );\n	float D = D_BlinnPhong( shininess, dotNH );\n	return F * ( G * D );\n} // validated",
	iridescence_fragment: "#ifdef USE_IRIDESCENCE\n	const mat3 XYZ_TO_REC709 = mat3(\n		 3.2404542, -0.9692660,  0.0556434,\n		-1.5371385,  1.8760108, -0.2040259,\n		-0.4985314,  0.0415560,  1.0572252\n	);\n	vec3 Fresnel0ToIor( vec3 fresnel0 ) {\n		vec3 sqrtF0 = sqrt( fresnel0 );\n		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );\n	}\n	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {\n		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );\n	}\n	float IorToFresnel0( float transmittedIor, float incidentIor ) {\n		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));\n	}\n	vec3 evalSensitivity( float OPD, vec3 shift ) {\n		float phase = 2.0 * PI * OPD * 1.0e-9;\n		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );\n		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );\n		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );\n		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );\n		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );\n		xyz /= 1.0685e-7;\n		vec3 rgb = XYZ_TO_REC709 * xyz;\n		return rgb;\n	}\n	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {\n		vec3 I;\n		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );\n		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );\n		float cosTheta2Sq = 1.0 - sinTheta2Sq;\n		if ( cosTheta2Sq < 0.0 ) {\n			return vec3( 1.0 );\n		}\n		float cosTheta2 = sqrt( cosTheta2Sq );\n		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );\n		float R12 = F_Schlick( R0, 1.0, cosTheta1 );\n		float T121 = 1.0 - R12;\n		float phi12 = 0.0;\n		if ( iridescenceIOR < outsideIOR ) phi12 = PI;\n		float phi21 = PI - phi12;\n		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );\n		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );\n		vec3 phi23 = vec3( 0.0 );\n		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;\n		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;\n		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;\n		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;\n		vec3 phi = vec3( phi21 ) + phi23;\n		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );\n		vec3 r123 = sqrt( R123 );\n		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );\n		vec3 C0 = R12 + Rs;\n		I = C0;\n		vec3 Cm = Rs - T121;\n		for ( int m = 1; m <= 2; ++ m ) {\n			Cm *= r123;\n			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );\n			I += Cm * Sm;\n		}\n		return max( I, vec3( 0.0 ) );\n	}\n#endif",
	bumpmap_pars_fragment: "#ifdef USE_BUMPMAP\n	uniform sampler2D bumpMap;\n	uniform float bumpScale;\n	vec2 dHdxy_fwd() {\n		vec2 dSTdx = dFdx( vBumpMapUv );\n		vec2 dSTdy = dFdy( vBumpMapUv );\n		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;\n		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;\n		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;\n		return vec2( dBx, dBy );\n	}\n	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {\n		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );\n		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );\n		vec3 vN = surf_norm;\n		vec3 R1 = cross( vSigmaY, vN );\n		vec3 R2 = cross( vN, vSigmaX );\n		float fDet = dot( vSigmaX, R1 ) * faceDirection;\n		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );\n		return normalize( abs( fDet ) * surf_norm - vGrad );\n	}\n#endif",
	clipping_planes_fragment: "#if NUM_CLIPPING_PLANES > 0\n	vec4 plane;\n	#ifdef ALPHA_TO_COVERAGE\n		float distanceToPlane, distanceGradient;\n		float clipOpacity = 1.0;\n		#pragma unroll_loop_start\n		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {\n			plane = clippingPlanes[ i ];\n			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;\n			distanceGradient = fwidth( distanceToPlane ) / 2.0;\n			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );\n			if ( clipOpacity == 0.0 ) discard;\n		}\n		#pragma unroll_loop_end\n		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES\n			float unionClipOpacity = 1.0;\n			#pragma unroll_loop_start\n			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {\n				plane = clippingPlanes[ i ];\n				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;\n				distanceGradient = fwidth( distanceToPlane ) / 2.0;\n				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );\n			}\n			#pragma unroll_loop_end\n			clipOpacity *= 1.0 - unionClipOpacity;\n		#endif\n		diffuseColor.a *= clipOpacity;\n		if ( diffuseColor.a == 0.0 ) discard;\n	#else\n		#pragma unroll_loop_start\n		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {\n			plane = clippingPlanes[ i ];\n			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;\n		}\n		#pragma unroll_loop_end\n		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES\n			bool clipped = true;\n			#pragma unroll_loop_start\n			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {\n				plane = clippingPlanes[ i ];\n				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;\n			}\n			#pragma unroll_loop_end\n			if ( clipped ) discard;\n		#endif\n	#endif\n#endif",
	clipping_planes_pars_fragment: "#if NUM_CLIPPING_PLANES > 0\n	varying vec3 vClipPosition;\n	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];\n#endif",
	clipping_planes_pars_vertex: "#if NUM_CLIPPING_PLANES > 0\n	varying vec3 vClipPosition;\n#endif",
	clipping_planes_vertex: "#if NUM_CLIPPING_PLANES > 0\n	vClipPosition = - mvPosition.xyz;\n#endif",
	color_fragment: "#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )\n	diffuseColor *= vColor;\n#endif",
	color_pars_fragment: "#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )\n	varying vec4 vColor;\n#endif",
	color_pars_vertex: "#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )\n	varying vec4 vColor;\n#endif",
	color_vertex: "#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )\n	vColor = vec4( 1.0 );\n#endif\n#ifdef USE_COLOR_ALPHA\n	vColor *= color;\n#elif defined( USE_COLOR )\n	vColor.rgb *= color;\n#endif\n#ifdef USE_INSTANCING_COLOR\n	vColor.rgb *= instanceColor.rgb;\n#endif\n#ifdef USE_BATCHING_COLOR\n	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );\n#endif",
	common: "#define PI 3.141592653589793\n#define PI2 6.283185307179586\n#define PI_HALF 1.5707963267948966\n#define RECIPROCAL_PI 0.3183098861837907\n#define RECIPROCAL_PI2 0.15915494309189535\n#define EPSILON 1e-6\n#ifndef saturate\n#define saturate( a ) clamp( a, 0.0, 1.0 )\n#endif\n#define whiteComplement( a ) ( 1.0 - saturate( a ) )\nfloat pow2( const in float x ) { return x*x; }\nvec3 pow2( const in vec3 x ) { return x*x; }\nfloat pow3( const in float x ) { return x*x*x; }\nfloat pow4( const in float x ) { float x2 = x*x; return x2*x2; }\nfloat max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }\nfloat average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }\nhighp float rand( const in vec2 uv ) {\n	const highp float a = 12.9898, b = 78.233, c = 43758.5453;\n	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );\n	return fract( sin( sn ) * c );\n}\n#ifdef HIGH_PRECISION\n	float precisionSafeLength( vec3 v ) { return length( v ); }\n#else\n	float precisionSafeLength( vec3 v ) {\n		float maxComponent = max3( abs( v ) );\n		return length( v / maxComponent ) * maxComponent;\n	}\n#endif\nstruct IncidentLight {\n	vec3 color;\n	vec3 direction;\n	bool visible;\n};\nstruct ReflectedLight {\n	vec3 directDiffuse;\n	vec3 directSpecular;\n	vec3 indirectDiffuse;\n	vec3 indirectSpecular;\n};\n#ifdef USE_ALPHAHASH\n	varying vec3 vPosition;\n#endif\nvec3 transformDirection( in vec3 dir, in mat4 matrix ) {\n	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );\n}\n#define inverseTransformDirection transformDirectionByInverseViewMatrix\nvec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {\n	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );\n}\nvec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {\n	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );\n}\nbool isPerspectiveMatrix( mat4 m ) {\n	return m[ 2 ][ 3 ] == - 1.0;\n}\nvec2 equirectUv( in vec3 dir ) {\n	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;\n	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;\n	return vec2( u, v );\n}\nvec3 BRDF_Lambert( const in vec3 diffuseColor ) {\n	return RECIPROCAL_PI * diffuseColor;\n}\nvec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {\n	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );\n	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );\n}\nfloat F_Schlick( const in float f0, const in float f90, const in float dotVH ) {\n	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );\n	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );\n} // validated",
	defaultnormal_vertex: "vec3 transformedNormal = objectNormal;\n#ifdef USE_TANGENT\n	vec3 transformedTangent = objectTangent;\n#endif\n#ifdef USE_BATCHING\n	mat3 bm = mat3( batchingMatrix );\n	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );\n	transformedNormal = bm * transformedNormal;\n	#ifdef USE_TANGENT\n		transformedTangent = bm * transformedTangent;\n	#endif\n#endif\n#ifdef USE_INSTANCING\n	mat3 im = mat3( instanceMatrix );\n	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );\n	transformedNormal = im * transformedNormal;\n	#ifdef USE_TANGENT\n		transformedTangent = im * transformedTangent;\n	#endif\n#endif\ntransformedNormal = normalMatrix * transformedNormal;\n#ifdef FLIP_SIDED\n	transformedNormal = - transformedNormal;\n#endif\n#ifdef USE_TANGENT\n	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;\n#endif",
	displacementmap_pars_vertex: "#ifdef USE_DISPLACEMENTMAP\n	uniform sampler2D displacementMap;\n	uniform float displacementScale;\n	uniform float displacementBias;\n#endif",
	displacementmap_vertex: "#ifdef USE_DISPLACEMENTMAP\n	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );\n#endif",
	emissivemap_fragment: "#ifdef USE_EMISSIVEMAP\n	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );\n	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE\n		emissiveColor = sRGBTransferEOTF( emissiveColor );\n	#endif\n	totalEmissiveRadiance *= emissiveColor.rgb;\n#endif",
	emissivemap_pars_fragment: "#ifdef USE_EMISSIVEMAP\n	uniform sampler2D emissiveMap;\n#endif",
	colorspace_fragment: "gl_FragColor = linearToOutputTexel( gl_FragColor );",
	colorspace_pars_fragment: "vec4 LinearTransferOETF( in vec4 value ) {\n	return value;\n}\nvec4 sRGBTransferEOTF( in vec4 value ) {\n	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );\n}\nvec4 sRGBTransferOETF( in vec4 value ) {\n	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );\n}",
	envmap_fragment: "#ifdef USE_ENVMAP\n	#ifdef ENV_WORLDPOS\n		vec3 cameraToFrag;\n		if ( isOrthographic ) {\n			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );\n		} else {\n			cameraToFrag = normalize( vWorldPosition - cameraPosition );\n		}\n		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );\n		#ifdef ENVMAP_MODE_REFLECTION\n			vec3 reflectVec = reflect( cameraToFrag, worldNormal );\n		#else\n			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );\n		#endif\n	#else\n		vec3 reflectVec = vReflect;\n	#endif\n	#ifdef ENVMAP_TYPE_CUBE\n		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );\n		#ifdef ENVMAP_BLENDING_MULTIPLY\n			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );\n		#elif defined( ENVMAP_BLENDING_MIX )\n			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );\n		#elif defined( ENVMAP_BLENDING_ADD )\n			outgoingLight += envColor.xyz * specularStrength * reflectivity;\n		#endif\n	#endif\n#endif",
	envmap_common_pars_fragment: "#ifdef USE_ENVMAP\n	uniform float envMapIntensity;\n	uniform mat3 envMapRotation;\n	uniform samplerCube envMap;\n	#ifdef ENVMAP_TYPE_PMREM\n		float roughnessToMip( const in float roughness ) {\n			float r = clamp( roughness, 0.0, 1.0 );\n			return ENVMAP_MAX_LOD * r * ( 2.0 - r );\n		}\n	#endif\n#endif",
	envmap_pars_fragment: "#ifdef USE_ENVMAP\n	uniform float reflectivity;\n	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )\n		#define ENV_WORLDPOS\n	#endif\n	#ifdef ENV_WORLDPOS\n		varying vec3 vWorldPosition;\n		uniform float refractionRatio;\n	#else\n		varying vec3 vReflect;\n	#endif\n#endif",
	envmap_pars_vertex: "#ifdef USE_ENVMAP\n	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )\n		#define ENV_WORLDPOS\n	#endif\n	#ifdef ENV_WORLDPOS\n		\n		varying vec3 vWorldPosition;\n	#else\n		varying vec3 vReflect;\n		uniform float refractionRatio;\n	#endif\n#endif",
	envmap_physical_pars_fragment: "#ifdef USE_ENVMAP\n	vec3 getIBLIrradiance( const in vec3 normal ) {\n		#ifdef ENVMAP_TYPE_PMREM\n			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );\n			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );\n			return PI * envMapColor.rgb * envMapIntensity;\n		#else\n			return vec3( 0.0 );\n		#endif\n	}\n	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {\n		#ifdef ENVMAP_TYPE_PMREM\n			vec3 reflectVec = reflect( - viewDir, normal );\n			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );\n			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );\n			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );\n			return envMapColor.rgb * envMapIntensity;\n		#else\n			return vec3( 0.0 );\n		#endif\n	}\n	#ifdef USE_RETROREFLECTION\n		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {\n			#ifdef ENVMAP_TYPE_PMREM\n				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );\n				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );\n				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );\n				return envMapColor.rgb * envMapIntensity;\n			#else\n				return vec3( 0.0 );\n			#endif\n		}\n	#endif\n	#ifdef USE_ANISOTROPY\n		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {\n			#ifdef ENVMAP_TYPE_PMREM\n				vec3 bentNormal = cross( bitangent, viewDir );\n				bentNormal = normalize( cross( bentNormal, bitangent ) );\n				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );\n				return getIBLRadiance( viewDir, bentNormal, roughness );\n			#else\n				return vec3( 0.0 );\n			#endif\n		}\n		#ifdef USE_RETROREFLECTION\n			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {\n				#ifdef ENVMAP_TYPE_PMREM\n					vec3 bentNormal = cross( bitangent, viewDir );\n					bentNormal = normalize( cross( bentNormal, bitangent ) );\n					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );\n					return getIBLRetroRadiance( viewDir, bentNormal, roughness );\n				#else\n					return vec3( 0.0 );\n				#endif\n			}\n		#endif\n	#endif\n#endif",
	envmap_vertex: "#ifdef USE_ENVMAP\n	#ifdef ENV_WORLDPOS\n		vWorldPosition = worldPosition.xyz;\n	#else\n		vec3 cameraToVertex;\n		if ( isOrthographic ) {\n			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );\n		} else {\n			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );\n		}\n		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );\n		#ifdef ENVMAP_MODE_REFLECTION\n			vReflect = reflect( cameraToVertex, worldNormal );\n		#else\n			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );\n		#endif\n	#endif\n#endif",
	fog_vertex: "#ifdef USE_FOG\n	vFogDepth = - mvPosition.z;\n#endif",
	fog_pars_vertex: "#ifdef USE_FOG\n	varying float vFogDepth;\n#endif",
	fog_fragment: "#ifdef USE_FOG\n	#ifdef FOG_EXP2\n		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );\n	#else\n		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );\n	#endif\n	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );\n#endif",
	fog_pars_fragment: "#ifdef USE_FOG\n	uniform vec3 fogColor;\n	varying float vFogDepth;\n	#ifdef FOG_EXP2\n		uniform float fogDensity;\n	#else\n		uniform float fogNear;\n		uniform float fogFar;\n	#endif\n#endif",
	gradientmap_pars_fragment: "#ifdef USE_GRADIENTMAP\n	uniform sampler2D gradientMap;\n#endif\nvec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {\n	float dotNL = dot( normal, lightDirection );\n	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );\n	#ifdef USE_GRADIENTMAP\n		return vec3( texture2D( gradientMap, coord ).r );\n	#else\n		vec2 fw = fwidth( coord ) * 0.5;\n		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );\n	#endif\n}",
	lightmap_pars_fragment: "#ifdef USE_LIGHTMAP\n	uniform sampler2D lightMap;\n	uniform float lightMapIntensity;\n#endif",
	lights_lambert_fragment: "LambertMaterial material;\nmaterial.diffuseColor = diffuseColor.rgb;\nmaterial.specularStrength = specularStrength;",
	lights_lambert_pars_fragment: "varying vec3 vViewPosition;\nstruct LambertMaterial {\n	vec3 diffuseColor;\n	float specularStrength;\n};\nvoid RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {\n	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n	vec3 irradiance = dotNL * directLight.color;\n	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\nvoid RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {\n	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\n#define RE_Direct				RE_Direct_Lambert\n#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert",
	lights_pars_begin: "uniform bool receiveShadow;\nuniform vec3 ambientLightColor;\n#if defined( USE_LIGHT_PROBES )\n	uniform vec3 lightProbe[ 9 ];\n#endif\nvec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {\n	float x = normal.x, y = normal.y, z = normal.z;\n	vec3 result = shCoefficients[ 0 ] * 0.886227;\n	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;\n	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;\n	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;\n	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;\n	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;\n	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );\n	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;\n	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );\n	return result;\n}\nvec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {\n	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );\n	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );\n	return irradiance;\n}\nvec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {\n	vec3 irradiance = ambientLightColor;\n	return irradiance;\n}\nfloat getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {\n	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );\n	if ( cutoffDistance > 0.0 ) {\n		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );\n	}\n	return distanceFalloff;\n}\nfloat getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {\n	return smoothstep( coneCosine, penumbraCosine, angleCosine );\n}\n#if NUM_SUN_LIGHTS > 0\n	struct SunLight {\n		vec3 direction;\n		vec3 color;\n	};\n	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];\n	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {\n		light.color = sunLight.color;\n		light.direction = sunLight.direction;\n		light.visible = true;\n	}\n#endif\n#if NUM_DIR_LIGHTS > 0\n	struct DirectionalLight {\n		vec3 direction;\n		vec3 color;\n	};\n	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];\n	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {\n		light.color = directionalLight.color;\n		light.direction = directionalLight.direction;\n		light.visible = true;\n	}\n#endif\n#if NUM_POINT_LIGHTS > 0\n	struct PointLight {\n		vec3 position;\n		vec3 color;\n		float distance;\n		float decay;\n	};\n	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];\n	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {\n		vec3 lVector = pointLight.position - geometryPosition;\n		light.direction = normalize( lVector );\n		float lightDistance = length( lVector );\n		light.color = pointLight.color;\n		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );\n		light.visible = ( light.color != vec3( 0.0 ) );\n	}\n#endif\n#if NUM_SPOT_LIGHTS > 0\n	struct SpotLight {\n		vec3 position;\n		vec3 direction;\n		vec3 color;\n		float distance;\n		float decay;\n		float coneCos;\n		float penumbraCos;\n	};\n	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];\n	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {\n		vec3 lVector = spotLight.position - geometryPosition;\n		light.direction = normalize( lVector );\n		float angleCos = dot( light.direction, spotLight.direction );\n		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );\n		if ( spotAttenuation > 0.0 ) {\n			float lightDistance = length( lVector );\n			light.color = spotLight.color * spotAttenuation;\n			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );\n			light.visible = ( light.color != vec3( 0.0 ) );\n		} else {\n			light.color = vec3( 0.0 );\n			light.visible = false;\n		}\n	}\n#endif\n#if NUM_RECT_AREA_LIGHTS > 0\n	struct RectAreaLight {\n		vec3 color;\n		vec3 position;\n		vec3 halfWidth;\n		vec3 halfHeight;\n	};\n	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;\n	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];\n#endif\n#if NUM_HEMI_LIGHTS > 0\n	struct HemisphereLight {\n		vec3 direction;\n		vec3 skyColor;\n		vec3 groundColor;\n	};\n	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];\n	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {\n		float dotNL = dot( normal, hemiLight.direction );\n		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;\n		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );\n		return irradiance;\n	}\n#endif\n#include <lightprobes_pars_fragment>",
	lights_toon_fragment: "ToonMaterial material;\nmaterial.diffuseColor = diffuseColor.rgb;",
	lights_toon_pars_fragment: "varying vec3 vViewPosition;\nstruct ToonMaterial {\n	vec3 diffuseColor;\n};\nvoid RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {\n	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;\n	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\nvoid RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {\n	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\n#define RE_Direct				RE_Direct_Toon\n#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon",
	lights_phong_fragment: "BlinnPhongMaterial material;\nmaterial.diffuseColor = diffuseColor.rgb;\nmaterial.specularColor = specular;\nmaterial.specularShininess = shininess;\nmaterial.specularStrength = specularStrength;",
	lights_phong_pars_fragment: "varying vec3 vViewPosition;\nstruct BlinnPhongMaterial {\n	vec3 diffuseColor;\n	vec3 specularColor;\n	float specularShininess;\n	float specularStrength;\n};\nvoid RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {\n	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n	vec3 irradiance = dotNL * directLight.color;\n	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;\n}\nvoid RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {\n	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\n#define RE_Direct				RE_Direct_BlinnPhong\n#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong",
	lights_physical_fragment: "PhysicalMaterial material;\nmaterial.diffuseColor = diffuseColor.rgb;\nmaterial.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );\nmaterial.metalness = metalnessFactor;\nvec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );\nfloat geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );\nmaterial.roughness = max( roughnessFactor, 0.045 );\nmaterial.roughness += geometryRoughness;\nmaterial.roughness = min( material.roughness, 1.0 );\n#ifdef USE_DIFFUSE_ROUGHNESS\n	float diffuseRoughnessFactor = diffuseRoughness;\n	#ifdef USE_DIFFUSE_ROUGHNESSMAP\n		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;\n	#endif\n	material.diffuseRoughness = saturate( diffuseRoughnessFactor );\n#endif\n#ifdef IOR\n	material.ior = ior;\n	#ifdef USE_SPECULAR\n		float specularIntensityFactor = specularIntensity;\n		vec3 specularColorFactor = specularColor;\n		#ifdef USE_SPECULAR_COLORMAP\n			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;\n		#endif\n		#ifdef USE_SPECULAR_INTENSITYMAP\n			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;\n		#endif\n		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );\n	#else\n		float specularIntensityFactor = 1.0;\n		vec3 specularColorFactor = vec3( 1.0 );\n		material.specularF90 = 1.0;\n	#endif\n	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;\n	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );\n#else\n	material.specularColor = vec3( 0.04 );\n	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );\n	material.specularF90 = 1.0;\n#endif\n#ifdef USE_CLEARCOAT\n	material.clearcoat = clearcoat;\n	material.clearcoatRoughness = clearcoatRoughness;\n	material.clearcoatF0 = vec3( 0.04 );\n	material.clearcoatF90 = 1.0;\n	#ifdef USE_CLEARCOATMAP\n		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;\n	#endif\n	#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;\n	#endif\n	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );\n	material.clearcoatRoughness += geometryRoughness;\n	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );\n#endif\n#ifdef USE_DISPERSION\n	material.dispersion = dispersion;\n#endif\n#ifdef USE_RETROREFLECTION\n	material.retroreflectivity = retroreflectivity;\n#endif\n#ifdef USE_IRIDESCENCE\n	material.iridescence = iridescence;\n	material.iridescenceIOR = iridescenceIOR;\n	#ifdef USE_IRIDESCENCEMAP\n		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;\n	#endif\n	#ifdef USE_IRIDESCENCE_THICKNESSMAP\n		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;\n	#else\n		material.iridescenceThickness = iridescenceThicknessMaximum;\n	#endif\n#endif\n#ifdef USE_SHEEN\n	material.sheenColor = sheenColor;\n	#ifdef USE_SHEEN_COLORMAP\n		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;\n	#endif\n	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );\n	#ifdef USE_SHEEN_ROUGHNESSMAP\n		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;\n	#endif\n#endif\n#ifdef USE_ANISOTROPY\n	#ifdef USE_ANISOTROPYMAP\n		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );\n		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;\n		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;\n	#else\n		vec2 anisotropyV = anisotropyVector;\n	#endif\n	material.anisotropy = length( anisotropyV );\n	if( material.anisotropy == 0.0 ) {\n		anisotropyV = vec2( 1.0, 0.0 );\n	} else {\n		anisotropyV /= material.anisotropy;\n		material.anisotropy = saturate( material.anisotropy );\n	}\n	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );\n	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;\n	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;\n#endif",
	lights_physical_pars_fragment: "uniform sampler2D dfgLUT;\nstruct PhysicalMaterial {\n	vec3 diffuseColor;\n	vec3 diffuseContribution;\n	vec3 specularColor;\n	vec3 specularColorBlended;\n	float roughness;\n	float metalness;\n	float specularF90;\n	float dispersion;\n	vec2 dfg;\n	vec3 multiScatteringCompensation;\n	#ifdef USE_DIFFUSE_ROUGHNESS\n		float diffuseRoughness;\n	#endif\n	#ifdef USE_RETROREFLECTION\n		float retroreflectivity;\n	#endif\n	#ifdef USE_CLEARCOAT\n		float clearcoat;\n		float clearcoatRoughness;\n		vec3 clearcoatF0;\n		float clearcoatF90;\n	#endif\n	#ifdef USE_IRIDESCENCE\n		float iridescence;\n		float iridescenceIOR;\n		float iridescenceThickness;\n		vec3 iridescenceFresnel;\n		vec3 iridescenceF0Dielectric;\n		vec3 iridescenceF0Metallic;\n	#endif\n	#ifdef USE_SHEEN\n		vec3 sheenColor;\n		float sheenRoughness;\n	#endif\n	#ifdef IOR\n		float ior;\n	#endif\n	#ifdef USE_TRANSMISSION\n		float transmission;\n		float transmissionAlpha;\n		float thickness;\n		float attenuationDistance;\n		vec3 attenuationColor;\n	#endif\n	#ifdef USE_ANISOTROPY\n		float anisotropy;\n		float alphaT;\n		vec3 anisotropyT;\n		vec3 anisotropyB;\n	#endif\n};\nvec3 clearcoatSpecularDirect = vec3( 0.0 );\nvec3 clearcoatSpecularIndirect = vec3( 0.0 );\nvec3 sheenSpecularDirect = vec3( 0.0 );\nvec3 sheenSpecularIndirect = vec3(0.0 );\nvec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {\n    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );\n    float x2 = x * x;\n    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );\n    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );\n}\n#ifdef USE_DIFFUSE_ROUGHNESS\n	const float EON_EPSILON = 1e-7;\n	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {\n		float muComp = 1.0 - mu;\n		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );\n		return A * ( 1.0 + roughness * gOverPi );\n	}\n	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {\n		vec3 rho = saturate( diffuseColor );\n		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );\n		float dotNL = saturate( dot( normal, lightDir ) );\n		float dotNV = saturate( dot( normal, viewDir ) );\n		float s = dot( lightDir, viewDir ) - dotNL * dotNV;\n		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;\n		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );\n		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );\n		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );\n		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );\n		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );\n		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );\n		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI\n			* max( EON_EPSILON, 1.0 - albedoV )\n			* max( EON_EPSILON, 1.0 - albedoL )\n			/ max( EON_EPSILON, 1.0 - averageAlbedo );\n		return singleScatter + multiScatter;\n	}\n	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {\n		vec3 rho = saturate( diffuseColor );\n		if ( roughness <= EON_EPSILON ) return rho;\n		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );\n		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );\n		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );\n		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );\n		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );\n	}\n#endif\nfloat V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {\n	float a2 = pow2( alpha );\n	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );\n	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );\n	return 0.5 / max( gv + gl, EPSILON );\n}\nfloat D_GGX( const in float alpha, const in float dotNH ) {\n	float a2 = pow2( alpha );\n	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;\n	return RECIPROCAL_PI * a2 / pow2( denom );\n}\n#ifdef USE_ANISOTROPY\n	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {\n		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );\n		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );\n		return 0.5 / max( gv + gl, EPSILON );\n	}\n	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {\n		float a2 = alphaT * alphaB;\n		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );\n		highp float v2 = dot( v, v );\n		float w2 = a2 / v2;\n		return RECIPROCAL_PI * a2 * pow2 ( w2 );\n	}\n#endif\n#ifdef USE_CLEARCOAT\n	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {\n		vec3 f0 = material.clearcoatF0;\n		float f90 = material.clearcoatF90;\n		float roughness = max( material.clearcoatRoughness, 0.045 );\n		float alpha = pow2( roughness );\n		vec3 halfDir = normalize( lightDir + viewDir );\n		float dotNL = saturate( dot( normal, lightDir ) );\n		float dotNV = saturate( dot( normal, viewDir ) );\n		float dotNH = saturate( dot( normal, halfDir ) );\n		float dotVH = saturate( dot( viewDir, halfDir ) );\n		vec3 F = F_Schlick( f0, f90, dotVH );\n		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );\n		float D = D_GGX( alpha, dotNH );\n		return F * ( V * D );\n	}\n#endif\nvec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {\n	vec3 f0 = material.specularColorBlended;\n	float f90 = material.specularF90;\n	float roughness = max( material.roughness, 0.045 );\n	float alpha = pow2( roughness );\n	vec3 halfDir = normalize( lightDir + viewDir );\n	float dotNL = saturate( dot( normal, lightDir ) );\n	float dotNV = saturate( dot( normal, viewDir ) );\n	float dotNH = saturate( dot( normal, halfDir ) );\n	float dotVH = saturate( dot( viewDir, halfDir ) );\n	vec3 F = F_Schlick( f0, f90, dotVH );\n	#ifdef USE_IRIDESCENCE\n		F = mix( F, material.iridescenceFresnel, material.iridescence );\n	#endif\n	#ifdef USE_ANISOTROPY\n		float dotTL = dot( material.anisotropyT, lightDir );\n		float dotTV = dot( material.anisotropyT, viewDir );\n		float dotTH = dot( material.anisotropyT, halfDir );\n		float dotBL = dot( material.anisotropyB, lightDir );\n		float dotBV = dot( material.anisotropyB, viewDir );\n		float dotBH = dot( material.anisotropyB, halfDir );\n		float alphaT = max( material.alphaT, alpha );\n		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );\n		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );\n	#else\n		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );\n		float D = D_GGX( alpha, dotNH );\n	#endif\n	return F * ( V * D );\n}\nvec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {\n	const float LUT_SIZE = 64.0;\n	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;\n	const float LUT_BIAS = 0.5 / LUT_SIZE;\n	float dotNV = saturate( dot( N, V ) );\n	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );\n	uv = uv * LUT_SCALE + LUT_BIAS;\n	return uv;\n}\nfloat LTC_ClippedSphereFormFactor( const in vec3 f ) {\n	float l = length( f );\n	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );\n}\nvec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {\n	float x = dot( v1, v2 );\n	float y = abs( x );\n	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;\n	float b = 3.4175940 + ( 4.1616724 + y ) * y;\n	float v = a / b;\n	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;\n	return cross( v1, v2 ) * theta_sintheta;\n}\nvec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {\n	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];\n	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];\n	vec3 lightNormal = cross( v1, v2 );\n	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );\n	vec3 T1, T2;\n	T1 = normalize( V - N * dot( V, N ) );\n	T2 = - cross( N, T1 );\n	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );\n	vec3 coords[ 4 ];\n	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );\n	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );\n	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );\n	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );\n	coords[ 0 ] = normalize( coords[ 0 ] );\n	coords[ 1 ] = normalize( coords[ 1 ] );\n	coords[ 2 ] = normalize( coords[ 2 ] );\n	coords[ 3 ] = normalize( coords[ 3 ] );\n	vec3 vectorFormFactor = vec3( 0.0 );\n	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );\n	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );\n	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );\n	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );\n	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );\n	return vec3( result );\n}\n#if defined( USE_SHEEN )\nfloat D_Charlie( float roughness, float dotNH ) {\n	float alpha = pow2( roughness );\n	float invAlpha = 1.0 / alpha;\n	float cos2h = dotNH * dotNH;\n	float sin2h = max( 1.0 - cos2h, 0.0078125 );\n	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );\n}\nfloat V_Neubelt( float dotNV, float dotNL ) {\n	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );\n}\nvec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {\n	vec3 halfDir = normalize( lightDir + viewDir );\n	float dotNL = saturate( dot( normal, lightDir ) );\n	float dotNV = saturate( dot( normal, viewDir ) );\n	float dotNH = saturate( dot( normal, halfDir ) );\n	float D = D_Charlie( sheenRoughness, dotNH );\n	float V = V_Neubelt( dotNV, dotNL );\n	return sheenColor * ( D * V );\n}\n#endif\nfloat IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {\n	float dotNV = saturate( dot( normal, viewDir ) );\n	float r2 = roughness * roughness;\n	float rInv = 1.0 / ( roughness + 0.1 );\n	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;\n	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;\n	float DG = exp( a * dotNV + b );\n	return saturate( DG );\n}\nvec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {\n	float dotNV = saturate( dot( normal, viewDir ) );\n	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;\n	return specularColor * fab.x + specularF90 * fab.y;\n}\n#ifdef USE_IRIDESCENCE\nvoid computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {\n#else\nvoid computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {\n#endif\n	#ifdef USE_IRIDESCENCE\n		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );\n	#else\n		vec3 Fr = specularColor;\n	#endif\n	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;\n	float Ess = fab.x + fab.y;\n	float Ems = 1.0 - Ess;\n	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );\n	singleScatter += FssEss;\n	multiScatter += Fms * Ems;\n}\n#if NUM_RECT_AREA_LIGHTS > 0\n	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {\n		vec3 normal = geometryNormal;\n		vec3 viewDir = geometryViewDir;\n		vec3 position = geometryPosition;\n		vec3 lightPos = rectAreaLight.position;\n		vec3 halfWidth = rectAreaLight.halfWidth;\n		vec3 halfHeight = rectAreaLight.halfHeight;\n		vec3 lightColor = rectAreaLight.color;\n		float roughness = material.roughness;\n		vec3 rectCoords[ 4 ];\n		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;\n		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;\n		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;\n		vec2 uv = LTC_Uv( normal, viewDir, roughness );\n		vec4 t1 = texture2D( ltc_1, uv );\n		vec4 t2 = texture2D( ltc_2, uv );\n		mat3 mInv = mat3(\n			vec3( t1.x, 0, t1.y ),\n			vec3(    0, 1,    0 ),\n			vec3( t1.z, 0, t1.w )\n		);\n		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );\n		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );\n		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );\n		#ifdef USE_CLEARCOAT\n			vec3 Ncc = geometryClearcoatNormal;\n			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );\n			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );\n			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );\n			mat3 mInvClearcoat = mat3(\n				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),\n				vec3(             0, 1,             0 ),\n				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )\n			);\n			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;\n			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );\n		#endif\n	}\n#endif\nvoid RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {\n	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n	vec3 irradiance = dotNL * directLight.color;\n	#ifdef USE_CLEARCOAT\n		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );\n		vec3 ccIrradiance = dotNLcc * directLight.color;\n		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );\n	#endif\n	#ifdef USE_SHEEN\n \n 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );\n \n 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );\n 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );\n \n 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );\n \n 		irradiance *= sheenEnergyComp;\n \n 	#endif\n	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );\n	#ifdef USE_RETROREFLECTION\n		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );\n		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );\n		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );\n	#endif\n	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;\n	vec3 halfDir = normalize( directLight.direction + geometryViewDir );\n	float dotVH = saturate( dot( geometryViewDir, halfDir ) );\n	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );\n	#ifdef USE_RETROREFLECTION\n		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );\n		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );\n		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );\n		F = mix( F, retroF, saturate( material.retroreflectivity ) );\n	#endif\n	#ifdef USE_DIFFUSE_ROUGHNESS\n		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );\n	#else\n		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );\n	#endif\n	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );\n}\nvoid RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {\n	vec3 singleScattering = vec3( 0.0 );\n	vec3 multiScattering = vec3( 0.0 );\n	#ifdef USE_IRIDESCENCE\n		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );\n	#else\n		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );\n	#endif\n	#ifdef USE_DIFFUSE_ROUGHNESS\n		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );\n		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );\n		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );\n	#else\n		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );\n	#endif\n	#ifdef USE_SHEEN\n		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );\n		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;\n		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;\n		diffuse *= sheenEnergyComp;\n	#endif\n	reflectedLight.indirectDiffuse += diffuse;\n}\nvoid RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {\n	#ifdef USE_CLEARCOAT\n		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );\n	#endif\n	#ifdef USE_SHEEN\n		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;\n 	#endif\n	vec3 singleScatteringDielectric = vec3( 0.0 );\n	vec3 multiScatteringDielectric = vec3( 0.0 );\n	vec3 singleScatteringMetallic = vec3( 0.0 );\n	vec3 multiScatteringMetallic = vec3( 0.0 );\n	#ifdef USE_IRIDESCENCE\n		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );\n		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );\n	#else\n		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );\n		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );\n	#endif\n	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );\n	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );\n	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;\n	#ifdef USE_DIFFUSE_ROUGHNESS\n		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );\n		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );\n	#else\n		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );\n	#endif\n	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;\n	vec3 indirectSpecular = radiance * singleScattering;\n	indirectSpecular += multiScattering * cosineWeightedIrradiance;\n	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;\n	#ifdef USE_SHEEN\n		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );\n		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;\n		indirectSpecular *= sheenEnergyComp;\n		indirectDiffuse *= sheenEnergyComp;\n	#endif\n	reflectedLight.indirectSpecular += indirectSpecular;\n	reflectedLight.indirectDiffuse += indirectDiffuse;\n}\n#define RE_Direct				RE_Direct_Physical\n#define RE_Direct_RectArea		RE_Direct_RectArea_Physical\n#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical\n#define RE_IndirectSpecular		RE_IndirectSpecular_Physical\nfloat computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {\n	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );\n}",
	lights_fragment_begin: "\nvec3 geometryPosition = - vViewPosition;\nvec3 geometryNormal = normal;\nvec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );\nvec3 geometryClearcoatNormal = vec3( 0.0 );\n#ifdef USE_CLEARCOAT\n	geometryClearcoatNormal = clearcoatNormal;\n#endif\n#ifdef USE_IRIDESCENCE\n	float dotNVi = saturate( dot( normal, geometryViewDir ) );\n	if ( material.iridescenceThickness == 0.0 ) {\n		material.iridescence = 0.0;\n	} else {\n		material.iridescence = saturate( material.iridescence );\n	}\n	if ( material.iridescence > 0.0 ) {\n		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );\n		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );\n		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );\n		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );\n		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );\n	}\n#endif\n#ifdef STANDARD\n	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );\n	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;\n	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )\n		float EssMs = material.dfg.x + material.dfg.y;\n		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );\n	#endif\n#endif\nIncidentLight directLight;\n#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )\n	PointLight pointLight;\n	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0\n	PointLightShadow pointLightShadow;\n	#endif\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {\n		pointLight = pointLights[ i ];\n		getPointLightInfo( pointLight, geometryPosition, directLight );\n		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )\n		pointLightShadow = pointLightShadows[ i ];\n		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;\n		#endif\n		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n	}\n	#pragma unroll_loop_end\n#endif\n#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )\n	SpotLight spotLight;\n	vec4 spotColor;\n	vec3 spotLightCoord;\n	bool inSpotLightMap;\n	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0\n	SpotLightShadow spotLightShadow;\n	#endif\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {\n		spotLight = spotLights[ i ];\n		getSpotLightInfo( spotLight, geometryPosition, directLight );\n		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )\n		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX\n		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )\n		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS\n		#else\n		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )\n		#endif\n		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )\n			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;\n			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );\n			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );\n			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;\n		#endif\n		#undef SPOT_LIGHT_MAP_INDEX\n		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )\n		spotLightShadow = spotLightShadows[ i ];\n		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;\n		#endif\n		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n	}\n	#pragma unroll_loop_end\n#endif\n#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )\n	SunLight sunLight;\n	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0\n	SunLightShadow sunLightShadow;\n	#endif\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {\n		sunLight = sunLights[ i ];\n		getSunLightInfo( sunLight, directLight );\n		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )\n		sunLightShadow = sunLightShadows[ i ];\n		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;\n		#endif\n		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n	}\n	#pragma unroll_loop_end\n#endif\n#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )\n	DirectionalLight directionalLight;\n	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0\n	DirectionalLightShadow directionalLightShadow;\n	#endif\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {\n		directionalLight = directionalLights[ i ];\n		getDirectionalLightInfo( directionalLight, directLight );\n		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )\n		directionalLightShadow = directionalLightShadows[ i ];\n		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;\n		#endif\n		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n	}\n	#pragma unroll_loop_end\n#endif\n#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )\n	RectAreaLight rectAreaLight;\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {\n		rectAreaLight = rectAreaLights[ i ];\n		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n	}\n	#pragma unroll_loop_end\n#endif\n#if defined( RE_IndirectDiffuse )\n	vec3 iblIrradiance = vec3( 0.0 );\n	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );\n	#if defined( USE_LIGHT_PROBES )\n		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );\n	#endif\n	#if ( NUM_HEMI_LIGHTS > 0 )\n		#pragma unroll_loop_start\n		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {\n			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );\n		}\n		#pragma unroll_loop_end\n	#endif\n	#if NUM_LIGHT_PROBE_GRIDS > 0\n		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;\n		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );\n		int probeGrid = - 1;\n		#pragma unroll_loop_start\n		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {\n			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;\n		}\n		#pragma unroll_loop_end\n		#pragma unroll_loop_start\n		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {\n			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );\n		}\n		#pragma unroll_loop_end\n	#endif\n#endif\n#if defined( RE_IndirectSpecular )\n	vec3 radiance = vec3( 0.0 );\n	vec3 clearcoatRadiance = vec3( 0.0 );\n#endif",
	lights_fragment_maps: "#if defined( RE_IndirectDiffuse )\n	#ifdef USE_LIGHTMAP\n		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );\n		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;\n		irradiance += lightMapIrradiance;\n	#endif\n	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )\n		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )\n			iblIrradiance += getIBLIrradiance( geometryNormal );\n		#endif\n	#endif\n#endif\n#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )\n	#ifdef USE_ANISOTROPY\n		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );\n	#else\n		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );\n	#endif\n	#ifdef USE_RETROREFLECTION\n		#ifdef USE_ANISOTROPY\n			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );\n		#else\n			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );\n		#endif\n		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );\n	#endif\n	radiance += iblRadiance;\n	#ifdef USE_CLEARCOAT\n		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );\n	#endif\n#endif",
	lights_fragment_end: "#if defined( RE_IndirectDiffuse )\n	#if defined( LAMBERT ) || defined( PHONG )\n		irradiance += iblIrradiance;\n	#endif\n	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n#endif\n#if defined( RE_IndirectSpecular )\n	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n#endif",
	lightprobes_pars_fragment: "#if NUM_LIGHT_PROBE_GRIDS > 0\nuniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];\nuniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];\nuniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];\nuniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];\nbool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {\n	vec3 spacing = ( probesMax - probesMin ) / probesResolution;\n	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;\n	vec3 margin = spacing * 0.01;\n	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );\n}\nvec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {\n	vec3 res = probesResolution;\n	vec3 gridRange = probesMax - probesMin;\n	vec3 probeSpacing = gridRange / res;\n	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;\n	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );\n	float nz          = res.z;\n	float paddedSlices = nz + 2.0;\n	float atlasDepth  = 7.0 * paddedSlices;\n	float uvZBase     = uvw.z * nz + 1.0;\n	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );\n	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );\n	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );\n	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );\n	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );\n	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );\n	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );\n	vec3 c0 = s0.xyz;\n	vec3 c1 = vec3( s0.w, s1.xy );\n	vec3 c2 = vec3( s1.zw, s2.x );\n	vec3 c3 = s2.yzw;\n	vec3 c4 = s3.xyz;\n	vec3 c5 = vec3( s3.w, s4.xy );\n	vec3 c6 = vec3( s4.zw, s5.x );\n	vec3 c7 = s5.yzw;\n	vec3 c8 = s6.xyz;\n	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;\n	vec3 result = c0 * 0.886227;\n	result += c1 * 2.0 * 0.511664 * y;\n	result += c2 * 2.0 * 0.511664 * z;\n	result += c3 * 2.0 * 0.511664 * x;\n	result += c4 * 2.0 * 0.429043 * x * y;\n	result += c5 * 2.0 * 0.429043 * y * z;\n	result += c6 * ( 0.743125 * z * z - 0.247708 );\n	result += c7 * 2.0 * 0.429043 * x * z;\n	result += c8 * 0.429043 * ( x * x - y * y );\n	return max( result, vec3( 0.0 ) );\n}\n#endif",
	logdepthbuf_fragment: "#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )\n	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;\n#endif",
	logdepthbuf_pars_fragment: "#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )\n	uniform float logDepthBufFC;\n	varying float vFragDepth;\n	varying float vIsPerspective;\n#endif",
	logdepthbuf_pars_vertex: "#ifdef USE_LOGARITHMIC_DEPTH_BUFFER\n	varying float vFragDepth;\n	varying float vIsPerspective;\n#endif",
	logdepthbuf_vertex: "#ifdef USE_LOGARITHMIC_DEPTH_BUFFER\n	vFragDepth = 1.0 + gl_Position.w;\n	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );\n#endif",
	map_fragment: "#ifdef USE_MAP\n	vec4 sampledDiffuseColor = texture2D( map, vMapUv );\n	#ifdef DECODE_VIDEO_TEXTURE\n		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );\n	#endif\n	diffuseColor *= sampledDiffuseColor;\n#endif",
	map_pars_fragment: "#ifdef USE_MAP\n	uniform sampler2D map;\n#endif",
	map_particle_fragment: "#if defined( USE_MAP ) || defined( USE_ALPHAMAP )\n	#if defined( USE_POINTS_UV )\n		vec2 uv = vUv;\n	#else\n		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;\n	#endif\n#endif\n#ifdef USE_MAP\n	diffuseColor *= texture2D( map, uv );\n#endif\n#ifdef USE_ALPHAMAP\n	diffuseColor.a *= texture2D( alphaMap, uv ).g;\n#endif",
	map_particle_pars_fragment: "#if defined( USE_POINTS_UV )\n	varying vec2 vUv;\n#else\n	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )\n		uniform mat3 uvTransform;\n	#endif\n#endif\n#ifdef USE_MAP\n	uniform sampler2D map;\n#endif\n#ifdef USE_ALPHAMAP\n	uniform sampler2D alphaMap;\n#endif",
	metalnessmap_fragment: "float metalnessFactor = metalness;\n#ifdef USE_METALNESSMAP\n	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );\n	metalnessFactor *= texelMetalness.b;\n#endif",
	metalnessmap_pars_fragment: "#ifdef USE_METALNESSMAP\n	uniform sampler2D metalnessMap;\n#endif",
	morphinstance_vertex: "#ifdef USE_INSTANCING_MORPH\n	float morphTargetInfluences[ MORPHTARGETS_COUNT ];\n	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;\n	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {\n		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;\n	}\n#endif",
	morphcolor_vertex: "#if defined( USE_MORPHCOLORS )\n	#if defined( USE_COLOR_ALPHA )\n		vColor *= morphTargetBaseInfluence;\n	#elif defined( USE_COLOR )\n		vColor.rgb *= morphTargetBaseInfluence;\n	#endif\n	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {\n		#if defined( USE_COLOR_ALPHA )\n			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];\n		#elif defined( USE_COLOR )\n			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];\n		#endif\n	}\n#endif",
	morphnormal_vertex: "#ifdef USE_MORPHNORMALS\n	objectNormal *= morphTargetBaseInfluence;\n	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {\n		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];\n	}\n#endif",
	morphtarget_pars_vertex: "#ifdef USE_MORPHTARGETS\n	#ifndef USE_INSTANCING_MORPH\n		uniform float morphTargetBaseInfluence;\n		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];\n	#endif\n	uniform sampler2DArray morphTargetsTexture;\n	uniform ivec2 morphTargetsTextureSize;\n	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {\n		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;\n		int y = texelIndex / morphTargetsTextureSize.x;\n		int x = texelIndex - y * morphTargetsTextureSize.x;\n		ivec3 morphUV = ivec3( x, y, morphTargetIndex );\n		return texelFetch( morphTargetsTexture, morphUV, 0 );\n	}\n#endif",
	morphtarget_vertex: "#ifdef USE_MORPHTARGETS\n	transformed *= morphTargetBaseInfluence;\n	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {\n		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];\n	}\n#endif",
	normal_fragment_begin: "float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;\n#ifdef FLAT_SHADED\n	vec3 fdx = dFdx( vViewPosition );\n	vec3 fdy = dFdy( vViewPosition );\n	vec3 normal = normalize( cross( fdx, fdy ) );\n#else\n	vec3 normal = normalize( vNormal );\n	#ifdef DOUBLE_SIDED\n		normal *= faceDirection;\n	#endif\n#endif\n#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )\n	#ifdef USE_TANGENT\n		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );\n	#else\n		mat3 tbn = getTangentFrame( - vViewPosition, normal,\n		#if defined( USE_NORMALMAP )\n			vNormalMapUv\n		#elif defined( USE_CLEARCOAT_NORMALMAP )\n			vClearcoatNormalMapUv\n		#else\n			vUv\n		#endif\n		);\n	#endif\n	#ifdef DOUBLE_SIDED\n		tbn[0] *= faceDirection;\n		tbn[1] *= faceDirection;\n	#endif\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n	#ifdef USE_TANGENT\n		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );\n	#else\n		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );\n	#endif\n	#ifdef DOUBLE_SIDED\n		tbn2[0] *= faceDirection;\n		tbn2[1] *= faceDirection;\n	#endif\n#endif\nvec3 nonPerturbedNormal = normal;",
	normal_fragment_maps: "#ifdef USE_NORMALMAP_OBJECTSPACE\n	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;\n	#ifdef FLIP_SIDED\n		normal = - normal;\n	#endif\n	#ifdef DOUBLE_SIDED\n		normal = normal * faceDirection;\n	#endif\n	normal = normalize( normalMatrix * normal );\n#elif defined( USE_NORMALMAP_TANGENTSPACE )\n	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;\n	#if defined( USE_PACKED_NORMALMAP )\n		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );\n	#endif\n	mapN.xy *= normalScale;\n	normal = normalize( tbn * mapN );\n#elif defined( USE_BUMPMAP )\n	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );\n#endif",
	normal_pars_fragment: "#ifndef FLAT_SHADED\n	varying vec3 vNormal;\n	#ifdef USE_TANGENT\n		varying vec3 vTangent;\n		varying vec3 vBitangent;\n	#endif\n#endif",
	normal_pars_vertex: "#ifndef FLAT_SHADED\n	varying vec3 vNormal;\n	#ifdef USE_TANGENT\n		varying vec3 vTangent;\n		varying vec3 vBitangent;\n	#endif\n#endif",
	normal_vertex: "#ifndef FLAT_SHADED\n	vNormal = normalize( transformedNormal );\n	#ifdef USE_TANGENT\n		vTangent = normalize( transformedTangent );\n		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );\n		#ifdef FLIP_SIDED\n			vBitangent = - vBitangent;\n		#endif\n	#endif\n#endif",
	normalmap_pars_fragment: "#ifdef USE_NORMALMAP\n	uniform sampler2D normalMap;\n	uniform vec2 normalScale;\n#endif\n#ifdef USE_NORMALMAP_OBJECTSPACE\n	uniform mat3 normalMatrix;\n#endif\n#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )\n	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {\n		vec3 q0 = dFdx( eye_pos.xyz );\n		vec3 q1 = dFdy( eye_pos.xyz );\n		vec2 st0 = dFdx( uv.st );\n		vec2 st1 = dFdy( uv.st );\n		vec3 N = surf_norm;\n		vec3 q1perp = cross( q1, N );\n		vec3 q0perp = cross( N, q0 );\n		vec3 T = q1perp * st0.x + q0perp * st1.x;\n		vec3 B = q1perp * st0.y + q0perp * st1.y;\n		float det = max( dot( T, T ), dot( B, B ) );\n		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );\n		return mat3( T * scale, B * scale, N );\n	}\n#endif",
	clearcoat_normal_fragment_begin: "#ifdef USE_CLEARCOAT\n	vec3 clearcoatNormal = nonPerturbedNormal;\n#endif",
	clearcoat_normal_fragment_maps: "#ifdef USE_CLEARCOAT_NORMALMAP\n	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;\n	clearcoatMapN.xy *= clearcoatNormalScale;\n	clearcoatNormal = normalize( tbn2 * clearcoatMapN );\n#endif",
	clearcoat_pars_fragment: "#ifdef USE_CLEARCOATMAP\n	uniform sampler2D clearcoatMap;\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n	uniform sampler2D clearcoatNormalMap;\n	uniform vec2 clearcoatNormalScale;\n#endif\n#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n	uniform sampler2D clearcoatRoughnessMap;\n#endif",
	iridescence_pars_fragment: "#ifdef USE_IRIDESCENCEMAP\n	uniform sampler2D iridescenceMap;\n#endif\n#ifdef USE_IRIDESCENCE_THICKNESSMAP\n	uniform sampler2D iridescenceThicknessMap;\n#endif",
	opaque_fragment: "#ifdef OPAQUE\ndiffuseColor.a = 1.0;\n#endif\n#ifdef USE_TRANSMISSION\ndiffuseColor.a *= material.transmissionAlpha;\n#endif\ngl_FragColor = vec4( outgoingLight, diffuseColor.a );",
	packing: "vec3 packNormalToRGB( const in vec3 normal ) {\n	return normalize( normal ) * 0.5 + 0.5;\n}\nvec3 unpackRGBToNormal( const in vec3 rgb ) {\n	return 2.0 * rgb.xyz - 1.0;\n}\nconst float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;\nconst float Inv255 = 1. / 255.;\nconst vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );\nconst vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );\nconst vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );\nconst vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );\nvec4 packDepthToRGBA( const in float v ) {\n	if( v <= 0.0 )\n		return vec4( 0., 0., 0., 0. );\n	if( v >= 1.0 )\n		return vec4( 1., 1., 1., 1. );\n	float vuf;\n	float af = modf( v * PackFactors.a, vuf );\n	float bf = modf( vuf * ShiftRight8, vuf );\n	float gf = modf( vuf * ShiftRight8, vuf );\n	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );\n}\nvec3 packDepthToRGB( const in float v ) {\n	if( v <= 0.0 )\n		return vec3( 0., 0., 0. );\n	if( v >= 1.0 )\n		return vec3( 1., 1., 1. );\n	float vuf;\n	float bf = modf( v * PackFactors.b, vuf );\n	float gf = modf( vuf * ShiftRight8, vuf );\n	return vec3( vuf * Inv255, gf * PackUpscale, bf );\n}\nvec2 packDepthToRG( const in float v ) {\n	if( v <= 0.0 )\n		return vec2( 0., 0. );\n	if( v >= 1.0 )\n		return vec2( 1., 1. );\n	float vuf;\n	float gf = modf( v * 256., vuf );\n	return vec2( vuf * Inv255, gf );\n}\nfloat unpackRGBAToDepth( const in vec4 v ) {\n	return dot( v, UnpackFactors4 );\n}\nfloat unpackRGBToDepth( const in vec3 v ) {\n	return dot( v, UnpackFactors3 );\n}\nfloat unpackRGToDepth( const in vec2 v ) {\n	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;\n}\nvec4 pack2HalfToRGBA( const in vec2 v ) {\n	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );\n	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );\n}\nvec2 unpackRGBATo2Half( const in vec4 v ) {\n	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );\n}\nfloat viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {\n	return ( viewZ + near ) / ( near - far );\n}\nfloat orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {\n	#ifdef USE_REVERSED_DEPTH_BUFFER\n	\n		return depth * ( far - near ) - far;\n	#else\n		return depth * ( near - far ) - near;\n	#endif\n}\nfloat viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {\n	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );\n}\nfloat perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {\n	\n	#ifdef USE_REVERSED_DEPTH_BUFFER\n		return ( near * far ) / ( ( near - far ) * depth - near );\n	#else\n		return ( near * far ) / ( ( far - near ) * depth - far );\n	#endif\n}",
	premultiplied_alpha_fragment: "#ifdef PREMULTIPLIED_ALPHA\n	gl_FragColor.rgb *= gl_FragColor.a;\n#endif",
	project_vertex: "vec4 mvPosition = vec4( transformed, 1.0 );\n#ifdef USE_BATCHING\n	mvPosition = batchingMatrix * mvPosition;\n#endif\n#ifdef USE_INSTANCING\n	mvPosition = instanceMatrix * mvPosition;\n#endif\nmvPosition = modelViewMatrix * mvPosition;\ngl_Position = projectionMatrix * mvPosition;",
	dithering_fragment: "#ifdef DITHERING\n	gl_FragColor.rgb = dithering( gl_FragColor.rgb );\n#endif",
	dithering_pars_fragment: "#ifdef DITHERING\n	vec3 dithering( vec3 color ) {\n		float grid_position = rand( gl_FragCoord.xy );\n		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );\n		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );\n		return color + dither_shift_RGB;\n	}\n#endif",
	roughnessmap_fragment: "float roughnessFactor = roughness;\n#ifdef USE_ROUGHNESSMAP\n	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );\n	roughnessFactor *= texelRoughness.g;\n#endif",
	roughnessmap_pars_fragment: "#ifdef USE_ROUGHNESSMAP\n	uniform sampler2D roughnessMap;\n#endif",
	shadowmap_pars_fragment: "#if NUM_SPOT_LIGHT_COORDS > 0\n	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];\n#endif\n#if NUM_SPOT_LIGHT_MAPS > 0\n	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];\n#endif\n#ifdef USE_SHADOWMAP\n	#if NUM_SUN_LIGHT_SHADOWS > 0\n		#define SUN_LIGHT_CASCADES 2\n		#if defined( SHADOWMAP_TYPE_PCF )\n			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];\n		#else\n			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];\n		#endif\n		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];\n		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];\n		varying vec4 vSunShadowWorldPosition;\n		varying vec3 vSunShadowWorldNormal;\n		struct SunLightShadow {\n			float shadowIntensity;\n			float shadowBias;\n			float shadowNormalBias;\n			float shadowRadius;\n			vec2 shadowMapSize;\n		};\n		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];\n	#endif\n	#if NUM_DIR_LIGHT_SHADOWS > 0\n		#if defined( SHADOWMAP_TYPE_PCF )\n			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];\n		#else\n			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];\n		#endif\n		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];\n		struct DirectionalLightShadow {\n			float shadowIntensity;\n			float shadowBias;\n			float shadowNormalBias;\n			float shadowRadius;\n			vec2 shadowMapSize;\n		};\n		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];\n	#endif\n	#if NUM_SPOT_LIGHT_SHADOWS > 0\n		#if defined( SHADOWMAP_TYPE_PCF )\n			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];\n		#else\n			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];\n		#endif\n		struct SpotLightShadow {\n			float shadowIntensity;\n			float shadowBias;\n			float shadowNormalBias;\n			float shadowRadius;\n			vec2 shadowMapSize;\n		};\n		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];\n	#endif\n	#if NUM_POINT_LIGHT_SHADOWS > 0\n		#if defined( SHADOWMAP_TYPE_PCF )\n			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];\n		#elif defined( SHADOWMAP_TYPE_BASIC )\n			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];\n		#endif\n		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];\n		struct PointLightShadow {\n			float shadowIntensity;\n			float shadowBias;\n			float shadowNormalBias;\n			float shadowRadius;\n			vec2 shadowMapSize;\n			float shadowCameraNear;\n			float shadowCameraFar;\n		};\n		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];\n	#endif\n	#if defined( SHADOWMAP_TYPE_PCF )\n		float interleavedGradientNoise( vec2 position ) {\n			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );\n		}\n		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {\n			const float goldenAngle = 2.399963229728653;\n			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );\n			float theta = float( sampleIndex ) * goldenAngle + phi;\n			return vec2( cos( theta ), sin( theta ) ) * r;\n		}\n	#endif\n	#if defined( SHADOWMAP_TYPE_PCF )\n		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {\n			float shadow = 1.0;\n			shadowCoord.xyz /= shadowCoord.w;\n			#ifdef USE_REVERSED_DEPTH_BUFFER\n				shadowCoord.z -= shadowBias;\n			#else\n				shadowCoord.z += shadowBias;\n			#endif\n			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;\n			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;\n			if ( frustumTest ) {\n				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;\n				vec2 radius = shadowRadius * texelSize;\n				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;\n				shadow = (\n					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +\n					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +\n					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +\n					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +\n					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )\n				) * 0.2;\n			}\n			return mix( 1.0, shadow, shadowIntensity );\n		}\n	#elif defined( SHADOWMAP_TYPE_VSM )\n		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {\n			float shadow = 1.0;\n			shadowCoord.xyz /= shadowCoord.w;\n			#ifdef USE_REVERSED_DEPTH_BUFFER\n				shadowCoord.z -= shadowBias;\n			#else\n				shadowCoord.z += shadowBias;\n			#endif\n			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;\n			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;\n			if ( frustumTest ) {\n				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;\n				float mean = distribution.x;\n				float variance = distribution.y * distribution.y;\n				#ifdef USE_REVERSED_DEPTH_BUFFER\n					float hard_shadow = step( mean, shadowCoord.z );\n				#else\n					float hard_shadow = step( shadowCoord.z, mean );\n				#endif\n				\n				if ( hard_shadow == 1.0 ) {\n					shadow = 1.0;\n				} else {\n					variance = max( variance, 0.0000001 );\n					float d = shadowCoord.z - mean;\n					float p_max = variance / ( variance + d * d );\n					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );\n					shadow = max( hard_shadow, p_max );\n				}\n			}\n			return mix( 1.0, shadow, shadowIntensity );\n		}\n	#else\n		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {\n			float shadow = 1.0;\n			shadowCoord.xyz /= shadowCoord.w;\n			#ifdef USE_REVERSED_DEPTH_BUFFER\n				shadowCoord.z -= shadowBias;\n			#else\n				shadowCoord.z += shadowBias;\n			#endif\n			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;\n			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;\n			if ( frustumTest ) {\n				float depth = texture2D( shadowMap, shadowCoord.xy ).r;\n				#ifdef USE_REVERSED_DEPTH_BUFFER\n					shadow = step( depth, shadowCoord.z );\n				#else\n					shadow = step( shadowCoord.z, depth );\n				#endif\n			}\n			return mix( 1.0, shadow, shadowIntensity );\n		}\n	#endif\n	#if NUM_SUN_LIGHT_SHADOWS > 0\n		float getSunShadow(\n			#if defined( SHADOWMAP_TYPE_PCF )\n				sampler2DShadow shadowMap,\n			#else\n				sampler2D shadowMap,\n			#endif\n			SunLightShadow sunLightShadow,\n			int shadowIndex\n		) {\n			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );\n			float viewDepth = vSunShadowWorldPosition.w;\n			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;\n			float shadow = 1.0;\n			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {\n				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];\n				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {\n					float cascadeShadow = getShadow(\n						shadowMap,\n						sunLightShadow.shadowMapSize,\n						sunLightShadow.shadowIntensity,\n						sunLightShadow.shadowBias,\n						sunLightShadow.shadowRadius,\n						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition\n					);\n					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );\n				}\n			}\n			return shadow;\n		}\n	#endif\n	#if NUM_POINT_LIGHT_SHADOWS > 0\n	#if defined( SHADOWMAP_TYPE_PCF )\n	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {\n		float shadow = 1.0;\n		vec3 lightToPosition = shadowCoord.xyz;\n		vec3 bd3D = normalize( lightToPosition );\n		vec3 absVec = abs( lightToPosition );\n		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );\n		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {\n			float lightDistance = length( lightToPosition );\n			float depthRange = shadowCameraFar - shadowCameraNear;\n			#ifdef USE_REVERSED_DEPTH_BUFFER\n				float depthA = - shadowCameraNear / depthRange - shadowBias;\n				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );\n			#else\n				float depthA = shadowCameraFar / depthRange + shadowBias;\n				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );\n			#endif\n			float texelSize = shadowRadius / shadowMapSize.x;\n			vec3 absDir = abs( bd3D );\n			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );\n			tangent = normalize( cross( bd3D, tangent ) );\n			vec3 bitangent = cross( bd3D, tangent );\n			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;\n			shadow = 0.0;\n			for ( int i = 0; i < 5; i ++ ) {\n				vec2 offset = vogelDiskSample( i, 5, phi );\n				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;\n				vec3 absDirection = abs( direction );\n				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );\n				shadow += texture( shadowMap, vec4( direction, dp ) );\n			}\n			shadow *= 0.2;\n		}\n		return mix( 1.0, shadow, shadowIntensity );\n	}\n	#elif defined( SHADOWMAP_TYPE_BASIC )\n	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {\n		float shadow = 1.0;\n		vec3 lightToPosition = shadowCoord.xyz;\n		vec3 absVec = abs( lightToPosition );\n		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );\n		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {\n			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );\n			dp += shadowBias;\n			vec3 bd3D = normalize( lightToPosition );\n			float depth = textureCube( shadowMap, bd3D ).r;\n			#ifdef USE_REVERSED_DEPTH_BUFFER\n				depth = 1.0 - depth;\n			#endif\n			shadow = step( dp, depth );\n		}\n		return mix( 1.0, shadow, shadowIntensity );\n	}\n	#endif\n	#endif\n#endif",
	shadowmap_pars_vertex: "#if NUM_SPOT_LIGHT_COORDS > 0\n	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];\n	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];\n#endif\n#ifdef USE_SHADOWMAP\n	#if NUM_SUN_LIGHT_SHADOWS > 0\n		varying vec4 vSunShadowWorldPosition;\n		varying vec3 vSunShadowWorldNormal;\n	#endif\n	#if NUM_DIR_LIGHT_SHADOWS > 0\n		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];\n		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];\n		struct DirectionalLightShadow {\n			float shadowIntensity;\n			float shadowBias;\n			float shadowNormalBias;\n			float shadowRadius;\n			vec2 shadowMapSize;\n		};\n		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];\n	#endif\n	#if NUM_SPOT_LIGHT_SHADOWS > 0\n		struct SpotLightShadow {\n			float shadowIntensity;\n			float shadowBias;\n			float shadowNormalBias;\n			float shadowRadius;\n			vec2 shadowMapSize;\n		};\n		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];\n	#endif\n	#if NUM_POINT_LIGHT_SHADOWS > 0\n		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];\n		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];\n		struct PointLightShadow {\n			float shadowIntensity;\n			float shadowBias;\n			float shadowNormalBias;\n			float shadowRadius;\n			vec2 shadowMapSize;\n			float shadowCameraNear;\n			float shadowCameraFar;\n		};\n		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];\n	#endif\n#endif",
	shadowmap_vertex: "#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )\n	#ifdef HAS_NORMAL\n		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );\n	#else\n		vec3 shadowWorldNormal = vec3( 0.0 );\n	#endif\n	vec4 shadowWorldPosition;\n#endif\n#if defined( USE_SHADOWMAP )\n	#if NUM_SUN_LIGHT_SHADOWS > 0\n		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );\n		vSunShadowWorldNormal = shadowWorldNormal;\n	#endif\n	#if NUM_DIR_LIGHT_SHADOWS > 0\n		#pragma unroll_loop_start\n		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {\n			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );\n			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;\n		}\n		#pragma unroll_loop_end\n	#endif\n	#if NUM_POINT_LIGHT_SHADOWS > 0\n		#pragma unroll_loop_start\n		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {\n			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );\n			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;\n		}\n		#pragma unroll_loop_end\n	#endif\n#endif\n#if NUM_SPOT_LIGHT_COORDS > 0\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {\n		shadowWorldPosition = worldPosition;\n		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )\n			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;\n		#endif\n		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;\n	}\n	#pragma unroll_loop_end\n#endif",
	shadowmask_pars_fragment: "float getShadowMask() {\n	float shadow = 1.0;\n	#ifdef USE_SHADOWMAP\n	#if NUM_SUN_LIGHT_SHADOWS > 0\n	SunLightShadow sunLight;\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {\n		sunLight = sunLightShadows[ i ];\n		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;\n	}\n	#pragma unroll_loop_end\n	#endif\n	#if NUM_DIR_LIGHT_SHADOWS > 0\n	DirectionalLightShadow directionalLight;\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {\n		directionalLight = directionalLightShadows[ i ];\n		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;\n	}\n	#pragma unroll_loop_end\n	#endif\n	#if NUM_SPOT_LIGHT_SHADOWS > 0\n	SpotLightShadow spotLight;\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {\n		spotLight = spotLightShadows[ i ];\n		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;\n	}\n	#pragma unroll_loop_end\n	#endif\n	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )\n	PointLightShadow pointLight;\n	#pragma unroll_loop_start\n	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {\n		pointLight = pointLightShadows[ i ];\n		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;\n	}\n	#pragma unroll_loop_end\n	#endif\n	#endif\n	return shadow;\n}",
	skinbase_vertex: "#ifdef USE_SKINNING\n	mat4 boneMatX = getBoneMatrix( skinIndex.x );\n	mat4 boneMatY = getBoneMatrix( skinIndex.y );\n	mat4 boneMatZ = getBoneMatrix( skinIndex.z );\n	mat4 boneMatW = getBoneMatrix( skinIndex.w );\n#endif",
	skinning_pars_vertex: "#ifdef USE_SKINNING\n	uniform mat4 bindMatrix;\n	uniform mat4 bindMatrixInverse;\n	uniform highp sampler2D boneTexture;\n	mat4 getBoneMatrix( const in float i ) {\n		int size = textureSize( boneTexture, 0 ).x;\n		int j = int( i ) * 4;\n		int x = j % size;\n		int y = j / size;\n		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );\n		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );\n		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );\n		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );\n		return mat4( v1, v2, v3, v4 );\n	}\n#endif",
	skinning_vertex: "#ifdef USE_SKINNING\n	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );\n	vec4 skinned = vec4( 0.0 );\n	skinned += boneMatX * skinVertex * skinWeight.x;\n	skinned += boneMatY * skinVertex * skinWeight.y;\n	skinned += boneMatZ * skinVertex * skinWeight.z;\n	skinned += boneMatW * skinVertex * skinWeight.w;\n	transformed = ( bindMatrixInverse * skinned ).xyz;\n#endif",
	skinnormal_vertex: "#ifdef USE_SKINNING\n	mat4 skinMatrix = mat4( 0.0 );\n	skinMatrix += skinWeight.x * boneMatX;\n	skinMatrix += skinWeight.y * boneMatY;\n	skinMatrix += skinWeight.z * boneMatZ;\n	skinMatrix += skinWeight.w * boneMatW;\n	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;\n	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;\n	#ifdef USE_TANGENT\n		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;\n	#endif\n#endif",
	specularmap_fragment: "float specularStrength;\n#ifdef USE_SPECULARMAP\n	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );\n	specularStrength = texelSpecular.r;\n#else\n	specularStrength = 1.0;\n#endif",
	specularmap_pars_fragment: "#ifdef USE_SPECULARMAP\n	uniform sampler2D specularMap;\n#endif",
	tonemapping_fragment: "#if defined( TONE_MAPPING )\n	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );\n#endif",
	tonemapping_pars_fragment: "#ifndef saturate\n#define saturate( a ) clamp( a, 0.0, 1.0 )\n#endif\nuniform float toneMappingExposure;\nvec3 LinearToneMapping( vec3 color ) {\n	return saturate( toneMappingExposure * color );\n}\nvec3 ReinhardToneMapping( vec3 color ) {\n	color *= toneMappingExposure;\n	return saturate( color / ( vec3( 1.0 ) + color ) );\n}\nvec3 CineonToneMapping( vec3 color ) {\n	color *= toneMappingExposure;\n	color = max( vec3( 0.0 ), color - 0.004 );\n	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );\n}\nvec3 RRTAndODTFit( vec3 v ) {\n	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;\n	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;\n	return a / b;\n}\nvec3 ACESFilmicToneMapping( vec3 color ) {\n	const mat3 ACESInputMat = mat3(\n		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),\n		vec3( 0.04823, 0.01566, 0.83777 )\n	);\n	const mat3 ACESOutputMat = mat3(\n		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),\n		vec3( -0.07367, -0.00605,  1.07602 )\n	);\n	color *= toneMappingExposure / 0.6;\n	color = ACESInputMat * color;\n	color = RRTAndODTFit( color );\n	color = ACESOutputMat * color;\n	return saturate( color );\n}\nconst mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(\n	vec3( 1.6605, - 0.1246, - 0.0182 ),\n	vec3( - 0.5876, 1.1329, - 0.1006 ),\n	vec3( - 0.0728, - 0.0083, 1.1187 )\n);\nconst mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(\n	vec3( 0.6274, 0.0691, 0.0164 ),\n	vec3( 0.3293, 0.9195, 0.0880 ),\n	vec3( 0.0433, 0.0113, 0.8956 )\n);\nvec3 agxDefaultContrastApprox( vec3 x ) {\n	vec3 x2 = x * x;\n	vec3 x4 = x2 * x2;\n	return + 15.5 * x4 * x2\n		- 40.14 * x4 * x\n		+ 31.96 * x4\n		- 6.868 * x2 * x\n		+ 0.4298 * x2\n		+ 0.1191 * x\n		- 0.00232;\n}\nvec3 AgXToneMapping( vec3 color ) {\n	const mat3 AgXInsetMatrix = mat3(\n		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),\n		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),\n		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )\n	);\n	const mat3 AgXOutsetMatrix = mat3(\n		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),\n		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),\n		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )\n	);\n	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;\n	color *= toneMappingExposure;\n	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;\n	color = AgXInsetMatrix * color;\n	color = max( color, 1e-10 );	color = log2( color );\n	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );\n	color = clamp( color, 0.0, 1.0 );\n	color = agxDefaultContrastApprox( color );\n	color = AgXOutsetMatrix * color;\n	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );\n	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;\n	color = clamp( color, 0.0, 1.0 );\n	return color;\n}\nvec3 NeutralToneMapping( vec3 color ) {\n	const float StartCompression = 0.8 - 0.04;\n	const float Desaturation = 0.15;\n	color *= toneMappingExposure;\n	float x = min( color.r, min( color.g, color.b ) );\n	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;\n	color -= offset;\n	float peak = max( color.r, max( color.g, color.b ) );\n	if ( peak < StartCompression ) return color;\n	float d = 1. - StartCompression;\n	float newPeak = 1. - d * d / ( peak + d - StartCompression );\n	color *= newPeak / peak;\n	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );\n	return mix( color, vec3( newPeak ), g );\n}\nvec3 CustomToneMapping( vec3 color ) { return color; }",
	transmission_fragment: "#ifdef USE_TRANSMISSION\n	material.transmission = transmission;\n	material.transmissionAlpha = 1.0;\n	material.thickness = thickness;\n	material.attenuationDistance = attenuationDistance;\n	material.attenuationColor = attenuationColor;\n	#ifdef USE_TRANSMISSIONMAP\n		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;\n	#endif\n	#ifdef USE_THICKNESSMAP\n		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;\n	#endif\n	vec3 pos = vWorldPosition;\n	vec3 v = normalize( cameraPosition - pos );\n	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );\n	vec4 transmitted = getIBLVolumeRefraction(\n		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,\n		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,\n		material.attenuationColor, material.attenuationDistance );\n	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );\n	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );\n#endif",
	transmission_pars_fragment: "#ifdef USE_TRANSMISSION\n	uniform float transmission;\n	uniform float thickness;\n	uniform float attenuationDistance;\n	uniform vec3 attenuationColor;\n	#ifdef USE_TRANSMISSIONMAP\n		uniform sampler2D transmissionMap;\n	#endif\n	#ifdef USE_THICKNESSMAP\n		uniform sampler2D thicknessMap;\n	#endif\n	uniform vec2 transmissionSamplerSize;\n	uniform sampler2D transmissionSamplerMap;\n	uniform mat4 modelMatrix;\n	uniform mat4 projectionMatrix;\n	varying vec3 vWorldPosition;\n	float w0( float a ) {\n		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );\n	}\n	float w1( float a ) {\n		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );\n	}\n	float w2( float a ){\n		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );\n	}\n	float w3( float a ) {\n		return ( 1.0 / 6.0 ) * ( a * a * a );\n	}\n	float g0( float a ) {\n		return w0( a ) + w1( a );\n	}\n	float g1( float a ) {\n		return w2( a ) + w3( a );\n	}\n	float h0( float a ) {\n		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );\n	}\n	float h1( float a ) {\n		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );\n	}\n	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {\n		uv = uv * texelSize.zw + 0.5;\n		vec2 iuv = floor( uv );\n		vec2 fuv = fract( uv );\n		float g0x = g0( fuv.x );\n		float g1x = g1( fuv.x );\n		float h0x = h0( fuv.x );\n		float h1x = h1( fuv.x );\n		float h0y = h0( fuv.y );\n		float h1y = h1( fuv.y );\n		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;\n		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;\n		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;\n		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;\n		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +\n			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );\n	}\n	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {\n		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );\n		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );\n		vec2 fLodSizeInv = 1.0 / fLodSize;\n		vec2 cLodSizeInv = 1.0 / cLodSize;\n		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );\n		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );\n		return mix( fSample, cSample, fract( lod ) );\n	}\n	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {\n		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );\n		vec3 modelScale;\n		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );\n		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );\n		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );\n		return normalize( refractionVector ) * thickness * modelScale;\n	}\n	float applyIorToRoughness( const in float roughness, const in float ior ) {\n		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );\n	}\n	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {\n		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );\n		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );\n	}\n	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {\n		if ( isinf( attenuationDistance ) ) {\n			return vec3( 1.0 );\n		} else {\n			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;\n			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;\n		}\n	}\n	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,\n		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,\n		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,\n		const in vec3 attenuationColor, const in float attenuationDistance ) {\n		vec4 transmittedLight;\n		vec3 transmittance;\n		#ifdef USE_DISPERSION\n			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;\n			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );\n			for ( int i = 0; i < 3; i ++ ) {\n				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );\n				vec3 refractedRayExit = position + transmissionRay;\n				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );\n				vec2 refractionCoords = ndcPos.xy / ndcPos.w;\n				refractionCoords += 1.0;\n				refractionCoords /= 2.0;\n				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );\n				transmittedLight[ i ] = transmissionSample[ i ];\n				transmittedLight.a += transmissionSample.a;\n				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];\n			}\n			transmittedLight.a /= 3.0;\n		#else\n			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );\n			vec3 refractedRayExit = position + transmissionRay;\n			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );\n			vec2 refractionCoords = ndcPos.xy / ndcPos.w;\n			refractionCoords += 1.0;\n			refractionCoords /= 2.0;\n			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );\n			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );\n		#endif\n		vec3 attenuatedColor = transmittance * transmittedLight.rgb;\n		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );\n		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;\n		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );\n	}\n#endif",
	uv_pars_fragment: "#if defined( USE_UV ) || defined( USE_ANISOTROPY )\n	varying vec2 vUv;\n#endif\n#ifdef USE_MAP\n	varying vec2 vMapUv;\n#endif\n#ifdef USE_ALPHAMAP\n	varying vec2 vAlphaMapUv;\n#endif\n#ifdef USE_LIGHTMAP\n	varying vec2 vLightMapUv;\n#endif\n#ifdef USE_AOMAP\n	varying vec2 vAoMapUv;\n#endif\n#ifdef USE_BUMPMAP\n	varying vec2 vBumpMapUv;\n#endif\n#ifdef USE_NORMALMAP\n	varying vec2 vNormalMapUv;\n#endif\n#ifdef USE_EMISSIVEMAP\n	varying vec2 vEmissiveMapUv;\n#endif\n#ifdef USE_METALNESSMAP\n	varying vec2 vMetalnessMapUv;\n#endif\n#ifdef USE_ROUGHNESSMAP\n	varying vec2 vRoughnessMapUv;\n#endif\n#ifdef USE_DIFFUSE_ROUGHNESSMAP\n	varying vec2 vDiffuseRoughnessMapUv;\n#endif\n#ifdef USE_ANISOTROPYMAP\n	varying vec2 vAnisotropyMapUv;\n#endif\n#ifdef USE_CLEARCOATMAP\n	varying vec2 vClearcoatMapUv;\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n	varying vec2 vClearcoatNormalMapUv;\n#endif\n#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n	varying vec2 vClearcoatRoughnessMapUv;\n#endif\n#ifdef USE_IRIDESCENCEMAP\n	varying vec2 vIridescenceMapUv;\n#endif\n#ifdef USE_IRIDESCENCE_THICKNESSMAP\n	varying vec2 vIridescenceThicknessMapUv;\n#endif\n#ifdef USE_SHEEN_COLORMAP\n	varying vec2 vSheenColorMapUv;\n#endif\n#ifdef USE_SHEEN_ROUGHNESSMAP\n	varying vec2 vSheenRoughnessMapUv;\n#endif\n#ifdef USE_SPECULARMAP\n	varying vec2 vSpecularMapUv;\n#endif\n#ifdef USE_SPECULAR_COLORMAP\n	varying vec2 vSpecularColorMapUv;\n#endif\n#ifdef USE_SPECULAR_INTENSITYMAP\n	varying vec2 vSpecularIntensityMapUv;\n#endif\n#ifdef USE_TRANSMISSIONMAP\n	uniform mat3 transmissionMapTransform;\n	varying vec2 vTransmissionMapUv;\n#endif\n#ifdef USE_THICKNESSMAP\n	uniform mat3 thicknessMapTransform;\n	varying vec2 vThicknessMapUv;\n#endif",
	uv_pars_vertex: "#if defined( USE_UV ) || defined( USE_ANISOTROPY )\n	varying vec2 vUv;\n#endif\n#ifdef USE_MAP\n	uniform mat3 mapTransform;\n	varying vec2 vMapUv;\n#endif\n#ifdef USE_ALPHAMAP\n	uniform mat3 alphaMapTransform;\n	varying vec2 vAlphaMapUv;\n#endif\n#ifdef USE_LIGHTMAP\n	uniform mat3 lightMapTransform;\n	varying vec2 vLightMapUv;\n#endif\n#ifdef USE_AOMAP\n	uniform mat3 aoMapTransform;\n	varying vec2 vAoMapUv;\n#endif\n#ifdef USE_BUMPMAP\n	uniform mat3 bumpMapTransform;\n	varying vec2 vBumpMapUv;\n#endif\n#ifdef USE_NORMALMAP\n	uniform mat3 normalMapTransform;\n	varying vec2 vNormalMapUv;\n#endif\n#ifdef USE_DISPLACEMENTMAP\n	uniform mat3 displacementMapTransform;\n	varying vec2 vDisplacementMapUv;\n#endif\n#ifdef USE_EMISSIVEMAP\n	uniform mat3 emissiveMapTransform;\n	varying vec2 vEmissiveMapUv;\n#endif\n#ifdef USE_METALNESSMAP\n	uniform mat3 metalnessMapTransform;\n	varying vec2 vMetalnessMapUv;\n#endif\n#ifdef USE_ROUGHNESSMAP\n	uniform mat3 roughnessMapTransform;\n	varying vec2 vRoughnessMapUv;\n#endif\n#ifdef USE_DIFFUSE_ROUGHNESSMAP\n	uniform mat3 diffuseRoughnessMapTransform;\n	varying vec2 vDiffuseRoughnessMapUv;\n#endif\n#ifdef USE_ANISOTROPYMAP\n	uniform mat3 anisotropyMapTransform;\n	varying vec2 vAnisotropyMapUv;\n#endif\n#ifdef USE_CLEARCOATMAP\n	uniform mat3 clearcoatMapTransform;\n	varying vec2 vClearcoatMapUv;\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n	uniform mat3 clearcoatNormalMapTransform;\n	varying vec2 vClearcoatNormalMapUv;\n#endif\n#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n	uniform mat3 clearcoatRoughnessMapTransform;\n	varying vec2 vClearcoatRoughnessMapUv;\n#endif\n#ifdef USE_SHEEN_COLORMAP\n	uniform mat3 sheenColorMapTransform;\n	varying vec2 vSheenColorMapUv;\n#endif\n#ifdef USE_SHEEN_ROUGHNESSMAP\n	uniform mat3 sheenRoughnessMapTransform;\n	varying vec2 vSheenRoughnessMapUv;\n#endif\n#ifdef USE_IRIDESCENCEMAP\n	uniform mat3 iridescenceMapTransform;\n	varying vec2 vIridescenceMapUv;\n#endif\n#ifdef USE_IRIDESCENCE_THICKNESSMAP\n	uniform mat3 iridescenceThicknessMapTransform;\n	varying vec2 vIridescenceThicknessMapUv;\n#endif\n#ifdef USE_SPECULARMAP\n	uniform mat3 specularMapTransform;\n	varying vec2 vSpecularMapUv;\n#endif\n#ifdef USE_SPECULAR_COLORMAP\n	uniform mat3 specularColorMapTransform;\n	varying vec2 vSpecularColorMapUv;\n#endif\n#ifdef USE_SPECULAR_INTENSITYMAP\n	uniform mat3 specularIntensityMapTransform;\n	varying vec2 vSpecularIntensityMapUv;\n#endif\n#ifdef USE_TRANSMISSIONMAP\n	uniform mat3 transmissionMapTransform;\n	varying vec2 vTransmissionMapUv;\n#endif\n#ifdef USE_THICKNESSMAP\n	uniform mat3 thicknessMapTransform;\n	varying vec2 vThicknessMapUv;\n#endif",
	uv_vertex: "#if defined( USE_UV ) || defined( USE_ANISOTROPY )\n	vUv = vec3( uv, 1 ).xy;\n#endif\n#ifdef USE_MAP\n	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_ALPHAMAP\n	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_LIGHTMAP\n	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_AOMAP\n	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_BUMPMAP\n	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_NORMALMAP\n	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_DISPLACEMENTMAP\n	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_EMISSIVEMAP\n	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_METALNESSMAP\n	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_ROUGHNESSMAP\n	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_DIFFUSE_ROUGHNESSMAP\n	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_ANISOTROPYMAP\n	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_CLEARCOATMAP\n	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_IRIDESCENCEMAP\n	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_IRIDESCENCE_THICKNESSMAP\n	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_SHEEN_COLORMAP\n	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_SHEEN_ROUGHNESSMAP\n	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_SPECULARMAP\n	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_SPECULAR_COLORMAP\n	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_SPECULAR_INTENSITYMAP\n	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_TRANSMISSIONMAP\n	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_THICKNESSMAP\n	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;\n#endif",
	worldpos_vertex: "#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0\n	vec4 worldPosition = vec4( transformed, 1.0 );\n	#ifdef USE_BATCHING\n		worldPosition = batchingMatrix * worldPosition;\n	#endif\n	#ifdef USE_INSTANCING\n		worldPosition = instanceMatrix * worldPosition;\n	#endif\n	worldPosition = modelMatrix * worldPosition;\n#endif",
	background_vert: "varying vec2 vUv;\nuniform mat3 uvTransform;\nvoid main() {\n	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;\n	gl_Position = vec4( position.xy, 1.0, 1.0 );\n}",
	background_frag: "uniform sampler2D t2D;\nuniform float backgroundIntensity;\nvarying vec2 vUv;\nvoid main() {\n	vec4 texColor = texture2D( t2D, vUv );\n	#ifdef DECODE_VIDEO_TEXTURE\n		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );\n	#endif\n	texColor.rgb *= backgroundIntensity;\n	gl_FragColor = texColor;\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n}",
	backgroundCube_vert: "varying vec3 vWorldDirection;\n#include <common>\nvoid main() {\n	vWorldDirection = transformDirection( position, modelMatrix );\n	#include <begin_vertex>\n	#include <project_vertex>\n	gl_Position.z = gl_Position.w;\n}",
	backgroundCube_frag: "uniform float backgroundBlurriness;\nuniform float backgroundIntensity;\nuniform mat3 backgroundRotation;\nvarying vec3 vWorldDirection;\n#include <envmap_common_pars_fragment>\nvoid main() {\n	#ifdef ENVMAP_TYPE_PMREM\n		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );\n	#else\n		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );\n	#endif\n	texColor.rgb *= backgroundIntensity;\n	gl_FragColor = texColor;\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n}",
	cube_vert: "varying vec3 vWorldDirection;\n#include <common>\nvoid main() {\n	vWorldDirection = transformDirection( position, modelMatrix );\n	#include <begin_vertex>\n	#include <project_vertex>\n	gl_Position.z = gl_Position.w;\n}",
	cube_frag: "uniform samplerCube tCube;\nuniform float tFlip;\nuniform float opacity;\nvarying vec3 vWorldDirection;\nvoid main() {\n	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );\n	gl_FragColor = texColor;\n	gl_FragColor.a *= opacity;\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n}",
	depth_vert: "#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvarying vec2 vHighPrecisionZW;\nvoid main() {\n	#include <uv_vertex>\n	#include <batching_vertex>\n	#include <skinbase_vertex>\n	#include <morphinstance_vertex>\n	#ifdef USE_DISPLACEMENTMAP\n		#include <beginnormal_vertex>\n		#include <morphnormal_vertex>\n		#include <skinnormal_vertex>\n	#endif\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	vHighPrecisionZW = gl_Position.zw;\n}",
	depth_frag: "#if DEPTH_PACKING == 3200\n	uniform float opacity;\n#endif\n#include <common>\n#include <packing>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvarying vec2 vHighPrecisionZW;\nvoid main() {\n	vec4 diffuseColor = vec4( 1.0 );\n	#include <clipping_planes_fragment>\n	#if DEPTH_PACKING == 3200\n		diffuseColor.a = opacity;\n	#endif\n	#include <map_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	#include <logdepthbuf_fragment>\n	#ifdef USE_REVERSED_DEPTH_BUFFER\n		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];\n	#else\n		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;\n	#endif\n	#if DEPTH_PACKING == 3200\n		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );\n	#elif DEPTH_PACKING == 3201\n		gl_FragColor = packDepthToRGBA( fragCoordZ );\n	#elif DEPTH_PACKING == 3202\n		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );\n	#elif DEPTH_PACKING == 3203\n		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );\n	#endif\n}",
	distance_vert: "#define DISTANCE\nvarying vec3 vWorldPosition;\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <batching_vertex>\n	#include <skinbase_vertex>\n	#include <morphinstance_vertex>\n	#ifdef USE_DISPLACEMENTMAP\n		#include <beginnormal_vertex>\n		#include <morphnormal_vertex>\n		#include <skinnormal_vertex>\n	#endif\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <worldpos_vertex>\n	#include <clipping_planes_vertex>\n	vWorldPosition = worldPosition.xyz;\n}",
	distance_frag: "#define DISTANCE\nuniform vec3 referencePosition;\nuniform float nearDistance;\nuniform float farDistance;\nvarying vec3 vWorldPosition;\n#include <common>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( 1.0 );\n	#include <clipping_planes_fragment>\n	#include <map_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	float dist = length( vWorldPosition - referencePosition );\n	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );\n	dist = saturate( dist );\n	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );\n}",
	equirect_vert: "varying vec3 vWorldDirection;\n#include <common>\nvoid main() {\n	vWorldDirection = transformDirection( position, modelMatrix );\n	#include <begin_vertex>\n	#include <project_vertex>\n}",
	equirect_frag: "uniform sampler2D tEquirect;\nvarying vec3 vWorldDirection;\n#include <common>\nvoid main() {\n	vec3 direction = normalize( vWorldDirection );\n	vec2 sampleUV = equirectUv( direction );\n	gl_FragColor = texture2D( tEquirect, sampleUV );\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n}",
	linedashed_vert: "uniform float scale;\nattribute float lineDistance;\nvarying float vLineDistance;\n#include <common>\n#include <uv_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	vLineDistance = scale * lineDistance;\n	#include <uv_vertex>\n	#include <color_vertex>\n	#include <morphinstance_vertex>\n	#include <morphcolor_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	#include <fog_vertex>\n}",
	linedashed_frag: "uniform vec3 diffuse;\nuniform float opacity;\nuniform float dashSize;\nuniform float totalSize;\nvarying float vLineDistance;\n#include <common>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <fog_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	if ( mod( vLineDistance, totalSize ) > dashSize ) {\n		discard;\n	}\n	vec3 outgoingLight = vec3( 0.0 );\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <color_fragment>\n	outgoingLight = diffuseColor.rgb;\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n}",
	meshbasic_vert: "#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <envmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <color_vertex>\n	#include <morphinstance_vertex>\n	#include <morphcolor_vertex>\n	#include <batching_vertex>\n	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )\n		#include <beginnormal_vertex>\n		#include <morphnormal_vertex>\n		#include <skinbase_vertex>\n		#include <skinnormal_vertex>\n		#include <defaultnormal_vertex>\n	#endif\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	#include <worldpos_vertex>\n	#include <envmap_vertex>\n	#include <fog_vertex>\n}",
	meshbasic_frag: "uniform vec3 diffuse;\nuniform float opacity;\n#ifndef FLAT_SHADED\n	varying vec3 vNormal;\n#endif\n#include <common>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <envmap_common_pars_fragment>\n#include <envmap_pars_fragment>\n#include <fog_pars_fragment>\n#include <specularmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <color_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	#include <specularmap_fragment>\n	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n	#ifdef USE_LIGHTMAP\n		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );\n		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;\n	#else\n		reflectedLight.indirectDiffuse += vec3( 1.0 );\n	#endif\n	#include <aomap_fragment>\n	reflectedLight.indirectDiffuse *= diffuseColor.rgb;\n	vec3 outgoingLight = reflectedLight.indirectDiffuse;\n	#include <envmap_fragment>\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n	#include <dithering_fragment>\n}",
	meshlambert_vert: "#define LAMBERT\nvarying vec3 vViewPosition;\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <envmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <shadowmap_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <color_vertex>\n	#include <morphinstance_vertex>\n	#include <morphcolor_vertex>\n	#include <batching_vertex>\n	#include <beginnormal_vertex>\n	#include <morphnormal_vertex>\n	#include <skinbase_vertex>\n	#include <skinnormal_vertex>\n	#include <defaultnormal_vertex>\n	#include <normal_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	vViewPosition = - mvPosition.xyz;\n	#include <worldpos_vertex>\n	#include <envmap_vertex>\n	#include <shadowmap_vertex>\n	#include <fog_vertex>\n}",
	meshlambert_frag: "#define LAMBERT\nuniform vec3 diffuse;\nuniform vec3 emissive;\nuniform float opacity;\n#include <common>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <emissivemap_pars_fragment>\n#include <envmap_common_pars_fragment>\n#include <envmap_pars_fragment>\n#include <envmap_physical_pars_fragment>\n#include <fog_pars_fragment>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <normal_pars_fragment>\n#include <lights_lambert_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <specularmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n	vec3 totalEmissiveRadiance = emissive;\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <color_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	#include <specularmap_fragment>\n	#include <normal_fragment_begin>\n	#include <normal_fragment_maps>\n	#include <emissivemap_fragment>\n	#include <lights_lambert_fragment>\n	#include <lights_fragment_begin>\n	#include <lights_fragment_maps>\n	#include <lights_fragment_end>\n	#include <aomap_fragment>\n	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;\n	#include <envmap_fragment>\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n	#include <dithering_fragment>\n}",
	meshmatcap_vert: "#define MATCAP\nvarying vec3 vViewPosition;\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <color_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <color_vertex>\n	#include <morphinstance_vertex>\n	#include <morphcolor_vertex>\n	#include <batching_vertex>\n	#include <beginnormal_vertex>\n	#include <morphnormal_vertex>\n	#include <skinbase_vertex>\n	#include <skinnormal_vertex>\n	#include <defaultnormal_vertex>\n	#include <normal_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	#include <fog_vertex>\n	vViewPosition = - mvPosition.xyz;\n}",
	meshmatcap_frag: "#define MATCAP\nuniform vec3 diffuse;\nuniform float opacity;\nuniform sampler2D matcap;\nvarying vec3 vViewPosition;\n#include <common>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <fog_pars_fragment>\n#include <normal_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <color_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	#include <normal_fragment_begin>\n	#include <normal_fragment_maps>\n	vec3 viewDir = normalize( vViewPosition );\n	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );\n	vec3 y = cross( viewDir, x );\n	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;\n	#ifdef USE_MATCAP\n		vec4 matcapColor = texture2D( matcap, uv );\n	#else\n		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );\n	#endif\n	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n	#include <dithering_fragment>\n}",
	meshnormal_vert: "#define NORMAL\n#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )\n	varying vec3 vViewPosition;\n#endif\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <batching_vertex>\n	#include <beginnormal_vertex>\n	#include <morphinstance_vertex>\n	#include <morphnormal_vertex>\n	#include <skinbase_vertex>\n	#include <skinnormal_vertex>\n	#include <defaultnormal_vertex>\n	#include <normal_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )\n	vViewPosition = - mvPosition.xyz;\n#endif\n}",
	meshnormal_frag: "#define NORMAL\nuniform float opacity;\n#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )\n	varying vec3 vViewPosition;\n#endif\n#include <uv_pars_fragment>\n#include <normal_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );\n	#include <clipping_planes_fragment>\n	#include <logdepthbuf_fragment>\n	#include <normal_fragment_begin>\n	#include <normal_fragment_maps>\n	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );\n	#ifdef OPAQUE\n		gl_FragColor.a = 1.0;\n	#endif\n}",
	meshphong_vert: "#define PHONG\nvarying vec3 vViewPosition;\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <envmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <shadowmap_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <color_vertex>\n	#include <morphcolor_vertex>\n	#include <batching_vertex>\n	#include <beginnormal_vertex>\n	#include <morphinstance_vertex>\n	#include <morphnormal_vertex>\n	#include <skinbase_vertex>\n	#include <skinnormal_vertex>\n	#include <defaultnormal_vertex>\n	#include <normal_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	vViewPosition = - mvPosition.xyz;\n	#include <worldpos_vertex>\n	#include <envmap_vertex>\n	#include <shadowmap_vertex>\n	#include <fog_vertex>\n}",
	meshphong_frag: "#define PHONG\nuniform vec3 diffuse;\nuniform vec3 emissive;\nuniform vec3 specular;\nuniform float shininess;\nuniform float opacity;\n#include <common>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <emissivemap_pars_fragment>\n#include <envmap_common_pars_fragment>\n#include <envmap_pars_fragment>\n#include <envmap_physical_pars_fragment>\n#include <fog_pars_fragment>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <normal_pars_fragment>\n#include <lights_phong_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <specularmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n	vec3 totalEmissiveRadiance = emissive;\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <color_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	#include <specularmap_fragment>\n	#include <normal_fragment_begin>\n	#include <normal_fragment_maps>\n	#include <emissivemap_fragment>\n	#include <lights_phong_fragment>\n	#include <lights_fragment_begin>\n	#include <lights_fragment_maps>\n	#include <lights_fragment_end>\n	#include <aomap_fragment>\n	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;\n	#include <envmap_fragment>\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n	#include <dithering_fragment>\n}",
	meshphysical_vert: "#define STANDARD\nvarying vec3 vViewPosition;\n#ifdef USE_TRANSMISSION\n	varying vec3 vWorldPosition;\n#endif\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <shadowmap_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <color_vertex>\n	#include <morphinstance_vertex>\n	#include <morphcolor_vertex>\n	#include <batching_vertex>\n	#include <beginnormal_vertex>\n	#include <morphnormal_vertex>\n	#include <skinbase_vertex>\n	#include <skinnormal_vertex>\n	#include <defaultnormal_vertex>\n	#include <normal_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	vViewPosition = - mvPosition.xyz;\n	#include <worldpos_vertex>\n	#include <shadowmap_vertex>\n	#include <fog_vertex>\n#ifdef USE_TRANSMISSION\n	vWorldPosition = worldPosition.xyz;\n#endif\n}",
	meshphysical_frag: "#define STANDARD\n#ifdef PHYSICAL\n	#define IOR\n	#define USE_SPECULAR\n#endif\nuniform vec3 diffuse;\nuniform vec3 emissive;\nuniform float roughness;\nuniform float metalness;\nuniform float opacity;\n#ifdef IOR\n	uniform float ior;\n#endif\n#ifdef USE_SPECULAR\n	uniform float specularIntensity;\n	uniform vec3 specularColor;\n	#ifdef USE_SPECULAR_COLORMAP\n		uniform sampler2D specularColorMap;\n	#endif\n	#ifdef USE_SPECULAR_INTENSITYMAP\n		uniform sampler2D specularIntensityMap;\n	#endif\n#endif\n#ifdef USE_CLEARCOAT\n	uniform float clearcoat;\n	uniform float clearcoatRoughness;\n#endif\n#ifdef USE_DIFFUSE_ROUGHNESS\n	uniform float diffuseRoughness;\n	#ifdef USE_DIFFUSE_ROUGHNESSMAP\n		uniform sampler2D diffuseRoughnessMap;\n	#endif\n#endif\n#ifdef USE_DISPERSION\n	uniform float dispersion;\n#endif\n#ifdef USE_RETROREFLECTION\n	uniform float retroreflectivity;\n#endif\n#ifdef USE_IRIDESCENCE\n	uniform float iridescence;\n	uniform float iridescenceIOR;\n	uniform float iridescenceThicknessMinimum;\n	uniform float iridescenceThicknessMaximum;\n#endif\n#ifdef USE_SHEEN\n	uniform vec3 sheenColor;\n	uniform float sheenRoughness;\n	#ifdef USE_SHEEN_COLORMAP\n		uniform sampler2D sheenColorMap;\n	#endif\n	#ifdef USE_SHEEN_ROUGHNESSMAP\n		uniform sampler2D sheenRoughnessMap;\n	#endif\n#endif\n#ifdef USE_ANISOTROPY\n	uniform vec2 anisotropyVector;\n	#ifdef USE_ANISOTROPYMAP\n		uniform sampler2D anisotropyMap;\n	#endif\n#endif\nvarying vec3 vViewPosition;\n#include <common>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <emissivemap_pars_fragment>\n#include <iridescence_fragment>\n#include <envmap_common_pars_fragment>\n#include <envmap_physical_pars_fragment>\n#include <fog_pars_fragment>\n#include <lights_pars_begin>\n#include <normal_pars_fragment>\n#include <lights_physical_pars_fragment>\n#include <transmission_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <clearcoat_pars_fragment>\n#include <iridescence_pars_fragment>\n#include <roughnessmap_pars_fragment>\n#include <metalnessmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n	vec3 totalEmissiveRadiance = emissive;\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <color_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	#include <roughnessmap_fragment>\n	#include <metalnessmap_fragment>\n	#include <normal_fragment_begin>\n	#include <normal_fragment_maps>\n	#include <clearcoat_normal_fragment_begin>\n	#include <clearcoat_normal_fragment_maps>\n	#include <emissivemap_fragment>\n	#include <lights_physical_fragment>\n	#include <lights_fragment_begin>\n	#include <lights_fragment_maps>\n	#include <lights_fragment_end>\n	#include <aomap_fragment>\n	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;\n	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;\n	#include <transmission_fragment>\n	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;\n	#ifdef USE_SHEEN\n \n		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;\n \n 	#endif\n	#ifdef USE_CLEARCOAT\n		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );\n		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );\n		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;\n	#endif\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n	#include <dithering_fragment>\n}",
	meshtoon_vert: "#define TOON\nvarying vec3 vViewPosition;\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <shadowmap_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	#include <color_vertex>\n	#include <morphinstance_vertex>\n	#include <morphcolor_vertex>\n	#include <batching_vertex>\n	#include <beginnormal_vertex>\n	#include <morphnormal_vertex>\n	#include <skinbase_vertex>\n	#include <skinnormal_vertex>\n	#include <defaultnormal_vertex>\n	#include <normal_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <displacementmap_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	vViewPosition = - mvPosition.xyz;\n	#include <worldpos_vertex>\n	#include <shadowmap_vertex>\n	#include <fog_vertex>\n}",
	meshtoon_frag: "#define TOON\nuniform vec3 diffuse;\nuniform vec3 emissive;\nuniform float opacity;\n#include <common>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <emissivemap_pars_fragment>\n#include <gradientmap_pars_fragment>\n#include <fog_pars_fragment>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <normal_pars_fragment>\n#include <lights_toon_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n	vec3 totalEmissiveRadiance = emissive;\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <color_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	#include <normal_fragment_begin>\n	#include <normal_fragment_maps>\n	#include <emissivemap_fragment>\n	#include <lights_toon_fragment>\n	#include <lights_fragment_begin>\n	#include <lights_fragment_maps>\n	#include <lights_fragment_end>\n	#include <aomap_fragment>\n	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n	#include <dithering_fragment>\n}",
	points_vert: "uniform float size;\nuniform float scale;\n#include <common>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\n#ifdef USE_POINTS_UV\n	varying vec2 vUv;\n	uniform mat3 uvTransform;\n#endif\nvoid main() {\n	#ifdef USE_POINTS_UV\n		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;\n	#endif\n	#include <color_vertex>\n	#include <morphinstance_vertex>\n	#include <morphcolor_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <project_vertex>\n	gl_PointSize = size;\n	#ifdef USE_SIZEATTENUATION\n		bool isPerspective = isPerspectiveMatrix( projectionMatrix );\n		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );\n	#endif\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	#include <worldpos_vertex>\n	#include <fog_vertex>\n}",
	points_frag: "uniform vec3 diffuse;\nuniform float opacity;\n#include <common>\n#include <color_pars_fragment>\n#include <map_particle_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <fog_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	vec3 outgoingLight = vec3( 0.0 );\n	#include <logdepthbuf_fragment>\n	#include <map_particle_fragment>\n	#include <color_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	outgoingLight = diffuseColor.rgb;\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n}",
	shadow_vert: "#include <common>\n#include <batching_pars_vertex>\n#include <fog_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <shadowmap_pars_vertex>\nvoid main() {\n	#include <batching_vertex>\n	#include <beginnormal_vertex>\n	#include <morphinstance_vertex>\n	#include <morphnormal_vertex>\n	#include <skinbase_vertex>\n	#include <skinnormal_vertex>\n	#include <defaultnormal_vertex>\n	#include <begin_vertex>\n	#include <morphtarget_vertex>\n	#include <skinning_vertex>\n	#include <project_vertex>\n	#include <logdepthbuf_vertex>\n	#include <worldpos_vertex>\n	#include <shadowmap_vertex>\n	#include <fog_vertex>\n}",
	shadow_frag: "uniform vec3 color;\nuniform float opacity;\n#include <common>\n#include <fog_pars_fragment>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <logdepthbuf_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\nvoid main() {\n	#include <logdepthbuf_fragment>\n	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n	#include <premultiplied_alpha_fragment>\n}",
	sprite_vert: "uniform float rotation;\nuniform vec2 center;\n#include <common>\n#include <uv_pars_vertex>\n#include <fog_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n	#include <uv_vertex>\n	vec4 mvPosition = modelViewMatrix[ 3 ];\n	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );\n	#ifndef USE_SIZEATTENUATION\n		bool isPerspective = isPerspectiveMatrix( projectionMatrix );\n		if ( isPerspective ) scale *= - mvPosition.z;\n	#endif\n	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;\n	vec2 rotatedPosition;\n	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;\n	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;\n	mvPosition.xy += rotatedPosition;\n	gl_Position = projectionMatrix * mvPosition;\n	#include <logdepthbuf_vertex>\n	#include <clipping_planes_vertex>\n	#include <fog_vertex>\n}",
	sprite_frag: "uniform vec3 diffuse;\nuniform float opacity;\n#include <common>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <fog_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n	vec4 diffuseColor = vec4( diffuse, opacity );\n	#include <clipping_planes_fragment>\n	vec3 outgoingLight = vec3( 0.0 );\n	#include <logdepthbuf_fragment>\n	#include <map_fragment>\n	#include <alphamap_fragment>\n	#include <alphatest_fragment>\n	#include <alphahash_fragment>\n	outgoingLight = diffuseColor.rgb;\n	#include <opaque_fragment>\n	#include <tonemapping_fragment>\n	#include <colorspace_fragment>\n	#include <fog_fragment>\n}"
}, $ = {
	common: {
		diffuse: { value: /*@__PURE__*/ new Z(16777215) },
		opacity: { value: 1 },
		map: { value: null },
		mapTransform: { value: /*@__PURE__*/ new Y() },
		alphaMap: { value: null },
		alphaMapTransform: { value: /*@__PURE__*/ new Y() },
		alphaTest: { value: 0 }
	},
	specularmap: {
		specularMap: { value: null },
		specularMapTransform: { value: /*@__PURE__*/ new Y() }
	},
	envmap: {
		envMap: { value: null },
		envMapRotation: { value: /*@__PURE__*/ new Y() },
		reflectivity: { value: 1 },
		ior: { value: 1.5 },
		refractionRatio: { value: .98 },
		dfgLUT: { value: null }
	},
	aomap: {
		aoMap: { value: null },
		aoMapIntensity: { value: 1 },
		aoMapTransform: { value: /*@__PURE__*/ new Y() }
	},
	lightmap: {
		lightMap: { value: null },
		lightMapIntensity: { value: 1 },
		lightMapTransform: { value: /*@__PURE__*/ new Y() }
	},
	bumpmap: {
		bumpMap: { value: null },
		bumpMapTransform: { value: /*@__PURE__*/ new Y() },
		bumpScale: { value: 1 }
	},
	normalmap: {
		normalMap: { value: null },
		normalMapTransform: { value: /*@__PURE__*/ new Y() },
		normalScale: { value: /*@__PURE__*/ new q(1, 1) }
	},
	displacementmap: {
		displacementMap: { value: null },
		displacementMapTransform: { value: /*@__PURE__*/ new Y() },
		displacementScale: { value: 1 },
		displacementBias: { value: 0 }
	},
	emissivemap: {
		emissiveMap: { value: null },
		emissiveMapTransform: { value: /*@__PURE__*/ new Y() }
	},
	metalnessmap: {
		metalnessMap: { value: null },
		metalnessMapTransform: { value: /*@__PURE__*/ new Y() }
	},
	roughnessmap: {
		roughnessMap: { value: null },
		roughnessMapTransform: { value: /*@__PURE__*/ new Y() }
	},
	gradientmap: { gradientMap: { value: null } },
	fog: {
		fogDensity: { value: 25e-5 },
		fogNear: { value: 1 },
		fogFar: { value: 2e3 },
		fogColor: { value: /*@__PURE__*/ new Z(16777215) }
	},
	lights: {
		ambientLightColor: { value: [] },
		lightProbe: { value: [] },
		sunLights: {
			value: [],
			properties: {
				direction: {},
				color: {}
			}
		},
		sunLightShadows: {
			value: [],
			properties: {
				shadowIntensity: 1,
				shadowBias: {},
				shadowNormalBias: {},
				shadowRadius: {},
				shadowMapSize: {}
			}
		},
		sunShadowMatrix: { value: [] },
		sunShadowCascade: { value: [] },
		directionalLights: {
			value: [],
			properties: {
				direction: {},
				color: {}
			}
		},
		directionalLightShadows: {
			value: [],
			properties: {
				shadowIntensity: 1,
				shadowBias: {},
				shadowNormalBias: {},
				shadowRadius: {},
				shadowMapSize: {}
			}
		},
		directionalShadowMatrix: { value: [] },
		spotLights: {
			value: [],
			properties: {
				color: {},
				position: {},
				direction: {},
				distance: {},
				coneCos: {},
				penumbraCos: {},
				decay: {}
			}
		},
		spotLightShadows: {
			value: [],
			properties: {
				shadowIntensity: 1,
				shadowBias: {},
				shadowNormalBias: {},
				shadowRadius: {},
				shadowMapSize: {}
			}
		},
		spotLightMap: { value: [] },
		spotLightMatrix: { value: [] },
		pointLights: {
			value: [],
			properties: {
				color: {},
				position: {},
				decay: {},
				distance: {}
			}
		},
		pointLightShadows: {
			value: [],
			properties: {
				shadowIntensity: 1,
				shadowBias: {},
				shadowNormalBias: {},
				shadowRadius: {},
				shadowMapSize: {},
				shadowCameraNear: {},
				shadowCameraFar: {}
			}
		},
		pointShadowMatrix: { value: [] },
		hemisphereLights: {
			value: [],
			properties: {
				direction: {},
				skyColor: {},
				groundColor: {}
			}
		},
		rectAreaLights: {
			value: [],
			properties: {
				color: {},
				position: {},
				width: {},
				height: {}
			}
		},
		ltc_1: { value: null },
		ltc_2: { value: null },
		probesSH: { value: [] },
		probesMin: { value: [] },
		probesMax: { value: [] },
		probesResolution: { value: [] }
	},
	points: {
		diffuse: { value: /*@__PURE__*/ new Z(16777215) },
		opacity: { value: 1 },
		size: { value: 1 },
		scale: { value: 1 },
		map: { value: null },
		alphaMap: { value: null },
		alphaMapTransform: { value: /*@__PURE__*/ new Y() },
		alphaTest: { value: 0 },
		uvTransform: { value: /*@__PURE__*/ new Y() }
	},
	sprite: {
		diffuse: { value: /*@__PURE__*/ new Z(16777215) },
		opacity: { value: 1 },
		center: { value: /*@__PURE__*/ new q(.5, .5) },
		rotation: { value: 0 },
		map: { value: null },
		mapTransform: { value: /*@__PURE__*/ new Y() },
		alphaMap: { value: null },
		alphaMapTransform: { value: /*@__PURE__*/ new Y() },
		alphaTest: { value: 0 }
	}
}, Eu = {
	basic: {
		uniforms: /*@__PURE__*/ ml([
			$.common,
			$.specularmap,
			$.envmap,
			$.aomap,
			$.lightmap,
			$.fog
		]),
		vertexShader: Q.meshbasic_vert,
		fragmentShader: Q.meshbasic_frag
	},
	lambert: {
		uniforms: /*@__PURE__*/ ml([
			$.common,
			$.specularmap,
			$.envmap,
			$.aomap,
			$.lightmap,
			$.emissivemap,
			$.bumpmap,
			$.normalmap,
			$.displacementmap,
			$.fog,
			$.lights,
			{
				emissive: { value: /*@__PURE__*/ new Z(0) },
				envMapIntensity: { value: 1 }
			}
		]),
		vertexShader: Q.meshlambert_vert,
		fragmentShader: Q.meshlambert_frag
	},
	phong: {
		uniforms: /*@__PURE__*/ ml([
			$.common,
			$.specularmap,
			$.envmap,
			$.aomap,
			$.lightmap,
			$.emissivemap,
			$.bumpmap,
			$.normalmap,
			$.displacementmap,
			$.fog,
			$.lights,
			{
				emissive: { value: /*@__PURE__*/ new Z(0) },
				specular: { value: /*@__PURE__*/ new Z(1118481) },
				shininess: { value: 30 },
				envMapIntensity: { value: 1 }
			}
		]),
		vertexShader: Q.meshphong_vert,
		fragmentShader: Q.meshphong_frag
	},
	standard: {
		uniforms: /*@__PURE__*/ ml([
			$.common,
			$.envmap,
			$.aomap,
			$.lightmap,
			$.emissivemap,
			$.bumpmap,
			$.normalmap,
			$.displacementmap,
			$.roughnessmap,
			$.metalnessmap,
			$.fog,
			$.lights,
			{
				emissive: { value: /*@__PURE__*/ new Z(0) },
				roughness: { value: 1 },
				metalness: { value: 0 },
				envMapIntensity: { value: 1 }
			}
		]),
		vertexShader: Q.meshphysical_vert,
		fragmentShader: Q.meshphysical_frag
	},
	toon: {
		uniforms: /*@__PURE__*/ ml([
			$.common,
			$.aomap,
			$.lightmap,
			$.emissivemap,
			$.bumpmap,
			$.normalmap,
			$.displacementmap,
			$.gradientmap,
			$.fog,
			$.lights,
			{ emissive: { value: /*@__PURE__*/ new Z(0) } }
		]),
		vertexShader: Q.meshtoon_vert,
		fragmentShader: Q.meshtoon_frag
	},
	matcap: {
		uniforms: /*@__PURE__*/ ml([
			$.common,
			$.bumpmap,
			$.normalmap,
			$.displacementmap,
			$.fog,
			{ matcap: { value: null } }
		]),
		vertexShader: Q.meshmatcap_vert,
		fragmentShader: Q.meshmatcap_frag
	},
	points: {
		uniforms: /*@__PURE__*/ ml([$.points, $.fog]),
		vertexShader: Q.points_vert,
		fragmentShader: Q.points_frag
	},
	dashed: {
		uniforms: /*@__PURE__*/ ml([
			$.common,
			$.fog,
			{
				scale: { value: 1 },
				dashSize: { value: 1 },
				totalSize: { value: 2 }
			}
		]),
		vertexShader: Q.linedashed_vert,
		fragmentShader: Q.linedashed_frag
	},
	depth: {
		uniforms: /*@__PURE__*/ ml([$.common, $.displacementmap]),
		vertexShader: Q.depth_vert,
		fragmentShader: Q.depth_frag
	},
	normal: {
		uniforms: /*@__PURE__*/ ml([
			$.common,
			$.bumpmap,
			$.normalmap,
			$.displacementmap,
			{ opacity: { value: 1 } }
		]),
		vertexShader: Q.meshnormal_vert,
		fragmentShader: Q.meshnormal_frag
	},
	sprite: {
		uniforms: /*@__PURE__*/ ml([$.sprite, $.fog]),
		vertexShader: Q.sprite_vert,
		fragmentShader: Q.sprite_frag
	},
	background: {
		uniforms: {
			uvTransform: { value: /*@__PURE__*/ new Y() },
			t2D: { value: null },
			backgroundIntensity: { value: 1 }
		},
		vertexShader: Q.background_vert,
		fragmentShader: Q.background_frag
	},
	backgroundCube: {
		uniforms: {
			envMap: { value: null },
			backgroundBlurriness: { value: 0 },
			backgroundIntensity: { value: 1 },
			backgroundRotation: { value: /*@__PURE__*/ new Y() }
		},
		vertexShader: Q.backgroundCube_vert,
		fragmentShader: Q.backgroundCube_frag
	},
	cube: {
		uniforms: {
			tCube: { value: null },
			tFlip: { value: -1 },
			opacity: { value: 1 }
		},
		vertexShader: Q.cube_vert,
		fragmentShader: Q.cube_frag
	},
	equirect: {
		uniforms: { tEquirect: { value: null } },
		vertexShader: Q.equirect_vert,
		fragmentShader: Q.equirect_frag
	},
	distance: {
		uniforms: /*@__PURE__*/ ml([
			$.common,
			$.displacementmap,
			{
				referencePosition: { value: /*@__PURE__*/ new J() },
				nearDistance: { value: 1 },
				farDistance: { value: 1e3 }
			}
		]),
		vertexShader: Q.distance_vert,
		fragmentShader: Q.distance_frag
	},
	shadow: {
		uniforms: /*@__PURE__*/ ml([
			$.lights,
			$.fog,
			{
				color: { value: /*@__PURE__*/ new Z(0) },
				opacity: { value: 1 }
			}
		]),
		vertexShader: Q.shadow_vert,
		fragmentShader: Q.shadow_frag
	}
};
Eu.physical = {
	uniforms: /*@__PURE__*/ ml([Eu.standard.uniforms, {
		clearcoat: { value: 0 },
		clearcoatMap: { value: null },
		clearcoatMapTransform: { value: /*@__PURE__*/ new Y() },
		clearcoatNormalMap: { value: null },
		clearcoatNormalMapTransform: { value: /*@__PURE__*/ new Y() },
		clearcoatNormalScale: { value: /*@__PURE__*/ new q(1, 1) },
		clearcoatRoughness: { value: 0 },
		clearcoatRoughnessMap: { value: null },
		clearcoatRoughnessMapTransform: { value: /*@__PURE__*/ new Y() },
		diffuseRoughness: { value: 0 },
		diffuseRoughnessMap: { value: null },
		diffuseRoughnessMapTransform: { value: /*@__PURE__*/ new Y() },
		dispersion: { value: 0 },
		retroreflectivity: { value: 0 },
		iridescence: { value: 0 },
		iridescenceMap: { value: null },
		iridescenceMapTransform: { value: /*@__PURE__*/ new Y() },
		iridescenceIOR: { value: 1.3 },
		iridescenceThicknessMinimum: { value: 100 },
		iridescenceThicknessMaximum: { value: 400 },
		iridescenceThicknessMap: { value: null },
		iridescenceThicknessMapTransform: { value: /*@__PURE__*/ new Y() },
		sheen: { value: 0 },
		sheenColor: { value: /*@__PURE__*/ new Z(0) },
		sheenColorMap: { value: null },
		sheenColorMapTransform: { value: /*@__PURE__*/ new Y() },
		sheenRoughness: { value: 1 },
		sheenRoughnessMap: { value: null },
		sheenRoughnessMapTransform: { value: /*@__PURE__*/ new Y() },
		transmission: { value: 0 },
		transmissionMap: { value: null },
		transmissionMapTransform: { value: /*@__PURE__*/ new Y() },
		transmissionSamplerSize: { value: /*@__PURE__*/ new q() },
		transmissionSamplerMap: { value: null },
		thickness: { value: 0 },
		thicknessMap: { value: null },
		thicknessMapTransform: { value: /*@__PURE__*/ new Y() },
		attenuationDistance: { value: 0 },
		attenuationColor: { value: /*@__PURE__*/ new Z(0) },
		specularColor: { value: /*@__PURE__*/ new Z(1, 1, 1) },
		specularColorMap: { value: null },
		specularColorMapTransform: { value: /*@__PURE__*/ new Y() },
		specularIntensity: { value: 1 },
		specularIntensityMap: { value: null },
		specularIntensityMapTransform: { value: /*@__PURE__*/ new Y() },
		anisotropyVector: { value: /*@__PURE__*/ new q() },
		anisotropyMap: { value: null },
		anisotropyMapTransform: { value: /*@__PURE__*/ new Y() }
	}]),
	vertexShader: Q.meshphysical_vert,
	fragmentShader: Q.meshphysical_frag
};
var Du = {
	r: 0,
	b: 0,
	g: 0
}, Ou = /*@__PURE__*/ new So(), ku = /*@__PURE__*/ new Y();
ku.set(-1, 0, 0, 0, 1, 0, 0, 0, 1);
function Au(e, t, n, r, i, a) {
	let o = new Z(0), s = i === !0 ? 0 : 1, c, l, u = null, d = 0, f = null;
	function p(e) {
		let n = e.isScene === !0 ? e.background : null;
		if (n && n.isTexture) {
			let r = e.backgroundBlurriness > 0;
			n = t.get(n, r);
		}
		return n;
	}
	function m(t) {
		let r = !1, i = p(t);
		i === null ? g(o, s) : i && i.isColor && (g(i, 1), r = !0);
		let c = e.xr.getEnvironmentBlendMode();
		c === "additive" ? n.buffers.color.setClear(0, 0, 0, 1, a) : c === "alpha-blend" && n.buffers.color.setClear(0, 0, 0, 0, a), (e.autoClear || r) && (n.buffers.depth.setTest(!0), n.buffers.depth.setMask(!0), n.buffers.color.setMask(!0), e.clear(e.autoClearColor, e.autoClearDepth, e.autoClearStencil));
	}
	function h(t, n) {
		let i = p(n);
		i && i.isCubeTexture ? (l === void 0 && (l = new Hc(new dl(1, 1, 1), new xl({
			name: "BackgroundCubeMaterial",
			uniforms: pl(Eu.backgroundCube.uniforms),
			vertexShader: Eu.backgroundCube.vertexShader,
			fragmentShader: Eu.backgroundCube.fragmentShader,
			side: 1,
			depthTest: !1,
			depthWrite: !1,
			fog: !1,
			allowOverride: !1
		})), l.geometry.deleteAttribute("normal"), l.geometry.deleteAttribute("uv"), l.onBeforeRender = function(e, t, n) {
			this.matrixWorld.copyPosition(n.matrixWorld);
		}, Object.defineProperty(l.material, "envMap", { get: function() {
			return this.uniforms.envMap.value;
		} }), r.update(l)), l.material.uniforms.envMap.value = i, l.material.uniforms.backgroundBlurriness.value = n.backgroundBlurriness, l.material.uniforms.backgroundIntensity.value = n.backgroundIntensity, l.material.uniforms.backgroundRotation.value.setFromMatrix4(Ou.makeRotationFromEuler(n.backgroundRotation)).transpose(), i.isRenderTargetTexture === !1 && l.material.uniforms.backgroundRotation.value.premultiply(ku), l.material.toneMapped = X.getTransfer(i.colorSpace) !== Ta, (u !== i || d !== i.version || f !== e.toneMapping) && (l.material.needsUpdate = !0, u = i, d = i.version, f = e.toneMapping), l.layers.enableAll(), t.unshift(l, l.geometry, l.material, 0, 0, null)) : i && i.isTexture && (c === void 0 && (c = new Hc(new fl(2, 2), new xl({
			name: "BackgroundMaterial",
			uniforms: pl(Eu.background.uniforms),
			vertexShader: Eu.background.vertexShader,
			fragmentShader: Eu.background.fragmentShader,
			side: 0,
			depthTest: !1,
			depthWrite: !1,
			fog: !1,
			allowOverride: !1
		})), c.geometry.deleteAttribute("normal"), Object.defineProperty(c.material, "map", { get: function() {
			return this.uniforms.t2D.value;
		} }), r.update(c)), c.material.uniforms.t2D.value = i, c.material.uniforms.backgroundIntensity.value = n.backgroundIntensity, c.material.toneMapped = X.getTransfer(i.colorSpace) !== Ta, i.matrixAutoUpdate === !0 && i.updateMatrix(), c.material.uniforms.uvTransform.value.copy(i.matrix), (u !== i || d !== i.version || f !== e.toneMapping) && (c.material.needsUpdate = !0, u = i, d = i.version, f = e.toneMapping), c.layers.enableAll(), t.unshift(c, c.geometry, c.material, 0, 0, null));
	}
	function g(t, r) {
		t.getRGB(Du, _l(e)), n.buffers.color.setClear(Du.r, Du.g, Du.b, r, a);
	}
	function _() {
		l !== void 0 && (l.geometry.dispose(), l.material.dispose(), l = void 0), c !== void 0 && (c.geometry.dispose(), c.material.dispose(), c = void 0);
	}
	return {
		getClearColor: function() {
			return o;
		},
		setClearColor: function(e, t = 1) {
			o.set(e), s = t, g(o, s);
		},
		getClearAlpha: function() {
			return s;
		},
		setClearAlpha: function(e) {
			s = e, g(o, s);
		},
		render: m,
		addToRenderList: h,
		dispose: _
	};
}
function ju(e, t) {
	let n = e.getParameter(e.MAX_VERTEX_ATTRIBS), r = {}, i = f(null), a = i, o = !1;
	function s(n, r, i, s, c) {
		let u = !1, f = d(n, s, i, r);
		a !== f && (a = f, l(a.object)), u = p(n, s, i, c), u && m(n, s, i, c), c !== null && t.update(c, e.ELEMENT_ARRAY_BUFFER), (u || o) && (o = !1, b(n, r, i, s), c !== null && e.bindBuffer(e.ELEMENT_ARRAY_BUFFER, t.get(c).buffer));
	}
	function c() {
		return e.createVertexArray();
	}
	function l(t) {
		return e.bindVertexArray(t);
	}
	function u(t) {
		return e.deleteVertexArray(t);
	}
	function d(e, t, n, i) {
		let a = i.wireframe === !0, o = r[t.id];
		o === void 0 && (o = {}, r[t.id] = o);
		let s = e.isInstancedMesh === !0 ? e.id : 0, l = o[s];
		l === void 0 && (l = {}, o[s] = l);
		let u = l[n.id];
		u === void 0 && (u = {}, l[n.id] = u);
		let d = u[a];
		return d === void 0 && (d = f(c()), u[a] = d), d;
	}
	function f(e) {
		let t = [], r = [], i = [];
		for (let e = 0; e < n; e++) t[e] = 0, r[e] = 0, i[e] = 0;
		return {
			geometry: null,
			program: null,
			wireframe: !1,
			newAttributes: t,
			enabledAttributes: r,
			attributeDivisors: i,
			object: e,
			attributes: {},
			index: null
		};
	}
	function p(e, t, n, r) {
		let i = a.attributes, o = t.attributes, s = 0, c = n.getAttributes();
		for (let t in c) if (c[t].location >= 0) {
			let n = i[t], r = o[t];
			if (r === void 0 && (t === "instanceMatrix" && e.instanceMatrix && (r = e.instanceMatrix), t === "instanceColor" && e.instanceColor && (r = e.instanceColor)), n === void 0 || n.attribute !== r || r && n.data !== r.data) return !0;
			s++;
		}
		return a.attributesNum !== s || a.index !== r;
	}
	function m(e, t, n, r) {
		let i = {}, o = t.attributes, s = 0, c = n.getAttributes();
		for (let t in c) if (c[t].location >= 0) {
			let n = o[t];
			n === void 0 && (t === "instanceMatrix" && e.instanceMatrix && (n = e.instanceMatrix), t === "instanceColor" && e.instanceColor && (n = e.instanceColor));
			let r = {};
			r.attribute = n, n && n.data && (r.data = n.data), i[t] = r, s++;
		}
		a.attributes = i, a.attributesNum = s, a.index = r;
	}
	function h() {
		let e = a.newAttributes;
		for (let t = 0, n = e.length; t < n; t++) e[t] = 0;
	}
	function g(e) {
		_(e, 0);
	}
	function _(t, n) {
		let r = a.newAttributes, i = a.enabledAttributes, o = a.attributeDivisors;
		r[t] = 1, i[t] === 0 && (e.enableVertexAttribArray(t), i[t] = 1), o[t] !== n && (e.vertexAttribDivisor(t, n), o[t] = n);
	}
	function v() {
		let t = a.newAttributes, n = a.enabledAttributes;
		for (let r = 0, i = n.length; r < i; r++) n[r] !== t[r] && (e.disableVertexAttribArray(r), n[r] = 0);
	}
	function y(t, n, r, i, a, o, s) {
		s === !0 ? e.vertexAttribIPointer(t, n, r, a, o) : e.vertexAttribPointer(t, n, r, i, a, o);
	}
	function b(n, r, i, a) {
		h();
		let o = a.attributes, s = i.getAttributes(), c = r.defaultAttributeValues;
		for (let r in s) {
			let i = s[r];
			if (i.location >= 0) {
				let s = o[r];
				if (s === void 0 && (r === "instanceMatrix" && n.instanceMatrix && (s = n.instanceMatrix), r === "instanceColor" && n.instanceColor && (s = n.instanceColor)), s !== void 0) {
					let r = s.normalized, o = s.itemSize, c = t.get(s);
					if (c === void 0) continue;
					let l = c.buffer, u = c.type, d = c.bytesPerElement, f = u === e.INT || u === e.UNSIGNED_INT || s.gpuType === 1013;
					if (s.isInterleavedBufferAttribute) {
						let t = s.data, c = t.isInterleavedBuffer === !0 ? t.stride : t.itemSize, p = s.offset;
						if (t.isInstancedInterleavedBuffer || t.isInstancedBufferAttribute) {
							for (let e = 0; e < i.locationSize; e++) _(i.location + e, t.meshPerAttribute);
							n.isInstancedMesh !== !0 && a._maxInstanceCount === void 0 && (a._maxInstanceCount = t.meshPerAttribute * t.count);
						} else for (let e = 0; e < i.locationSize; e++) g(i.location + e);
						e.bindBuffer(e.ARRAY_BUFFER, l);
						for (let e = 0; e < i.locationSize; e++) y(i.location + e, o / i.locationSize, u, r, c * d, (p + o / i.locationSize * e) * d, f);
					} else {
						if (s.isInstancedBufferAttribute) {
							for (let e = 0; e < i.locationSize; e++) _(i.location + e, s.meshPerAttribute);
							n.isInstancedMesh !== !0 && a._maxInstanceCount === void 0 && (a._maxInstanceCount = s.meshPerAttribute * s.count);
						} else for (let e = 0; e < i.locationSize; e++) g(i.location + e);
						e.bindBuffer(e.ARRAY_BUFFER, l);
						for (let e = 0; e < i.locationSize; e++) y(i.location + e, o / i.locationSize, u, r, o * d, o / i.locationSize * e * d, f);
					}
				} else if (c !== void 0) {
					let t = c[r];
					if (t !== void 0) switch (t.length) {
						case 2:
							e.vertexAttrib2fv(i.location, t);
							break;
						case 3:
							e.vertexAttrib3fv(i.location, t);
							break;
						case 4:
							e.vertexAttrib4fv(i.location, t);
							break;
						default: e.vertexAttrib1fv(i.location, t);
					}
				}
			}
		}
		v();
	}
	function x() {
		T();
		for (let e in r) {
			let t = r[e];
			for (let e in t) {
				let n = t[e];
				for (let e in n) {
					let t = n[e];
					for (let e in t) u(t[e].object), delete t[e];
					delete n[e];
				}
			}
			delete r[e];
		}
	}
	function S(e) {
		if (r[e.id] === void 0) return;
		let t = r[e.id];
		for (let e in t) {
			let n = t[e];
			for (let e in n) {
				let t = n[e];
				for (let e in t) u(t[e].object), delete t[e];
				delete n[e];
			}
		}
		delete r[e.id];
	}
	function C(e) {
		for (let t in r) {
			let n = r[t];
			for (let t in n) {
				let r = n[t];
				if (r[e.id] === void 0) continue;
				let i = r[e.id];
				for (let e in i) u(i[e].object), delete i[e];
				delete r[e.id];
			}
		}
	}
	function w(e) {
		for (let t in r) {
			let n = r[t], i = e.isInstancedMesh === !0 ? e.id : 0, a = n[i];
			if (a !== void 0) {
				for (let e in a) {
					let t = a[e];
					for (let e in t) u(t[e].object), delete t[e];
					delete a[e];
				}
				delete n[i], Object.keys(n).length === 0 && delete r[t];
			}
		}
	}
	function T() {
		E(), o = !0, a !== i && (a = i, l(a.object));
	}
	function E() {
		i.geometry = null, i.program = null, i.wireframe = !1;
	}
	return {
		setup: s,
		reset: T,
		resetDefaultState: E,
		dispose: x,
		releaseStatesOfGeometry: S,
		releaseStatesOfObject: w,
		releaseStatesOfProgram: C,
		initAttributes: h,
		enableAttribute: g,
		disableUnusedAttributes: v
	};
}
function Mu(e, t, n) {
	let r;
	function i(e) {
		r = e;
	}
	function a(t, i) {
		e.drawArrays(r, t, i), n.update(i, r, 1);
	}
	function o(t, i, a) {
		a !== 0 && (e.drawArraysInstanced(r, t, i, a), n.update(i, r, a));
	}
	function s(e, i, a) {
		if (a === 0) return;
		t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(r, e, 0, i, 0, a);
		let o = 0;
		for (let e = 0; e < a; e++) o += i[e];
		n.update(o, r, 1);
	}
	this.setMode = i, this.render = a, this.renderInstances = o, this.renderMultiDraw = s;
}
function Nu(e, t, n, r) {
	let i;
	function a() {
		if (i !== void 0) return i;
		if (t.has("EXT_texture_filter_anisotropic") === !0) {
			let n = t.get("EXT_texture_filter_anisotropic");
			i = e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
		} else i = 0;
		return i;
	}
	function o(t) {
		return !(t !== 1023 && r.convert(t) !== e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT));
	}
	function s(n) {
		let i = n === 1016 && (t.has("EXT_color_buffer_half_float") || t.has("EXT_color_buffer_float"));
		return !(n !== 1009 && n !== 1015 && !i && r.convert(n) !== e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE));
	}
	function c(t) {
		if (t === "highp") {
			if (e.getShaderPrecisionFormat(e.VERTEX_SHADER, e.HIGH_FLOAT).precision > 0 && e.getShaderPrecisionFormat(e.FRAGMENT_SHADER, e.HIGH_FLOAT).precision > 0) return "highp";
			t = "mediump";
		}
		return t === "mediump" && e.getShaderPrecisionFormat(e.VERTEX_SHADER, e.MEDIUM_FLOAT).precision > 0 && e.getShaderPrecisionFormat(e.FRAGMENT_SHADER, e.MEDIUM_FLOAT).precision > 0 ? "mediump" : "lowp";
	}
	let l = n.precision === void 0 ? "highp" : n.precision, u = c(l);
	u !== l && (W("WebGLRenderer:", l, "not supported, using", u, "instead."), l = u);
	let d = n.reversedDepthBuffer === !0 && t.has("EXT_clip_control"), f = n.logarithmicDepthBuffer === !0 && d === !1;
	n.reversedDepthBuffer === !0 && d === !1 && W("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."), n.logarithmicDepthBuffer === !0 && d === !0 && W("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");
	let p = e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS), m = e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS), h = e.getParameter(e.MAX_TEXTURE_SIZE), g = e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE), _ = e.getParameter(e.MAX_VERTEX_ATTRIBS), v = e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS), y = e.getParameter(e.MAX_VARYING_VECTORS), b = e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS), x = e.getParameter(e.MAX_SAMPLES), S = e.getParameter(e.SAMPLES);
	return {
		isWebGL2: !0,
		getMaxAnisotropy: a,
		getMaxPrecision: c,
		textureFormatReadable: o,
		textureTypeReadable: s,
		precision: l,
		logarithmicDepthBuffer: f,
		reversedDepthBuffer: d,
		maxTextures: p,
		maxVertexTextures: m,
		maxTextureSize: h,
		maxCubemapSize: g,
		maxAttributes: _,
		maxVertexUniforms: v,
		maxVaryings: y,
		maxFragmentUniforms: b,
		maxSamples: x,
		samples: S
	};
}
function Pu(e) {
	let t = this, n = null, r = 0, i = !1, a = !1, o = new oc(), s = new Y(), c = {
		value: null,
		needsUpdate: !1
	};
	this.uniform = c, this.numPlanes = 0, this.numIntersection = 0, this.init = function(e, t) {
		let n = e.length !== 0 || t || r !== 0 || i;
		return i = t, r = e.length, n;
	}, this.beginShadows = function() {
		a = !0, u(null);
	}, this.endShadows = function() {
		a = !1;
	}, this.setGlobalState = function(e, t) {
		n = u(e, t, 0);
	}, this.setState = function(t, o, s) {
		let d = t.clippingPlanes, f = t.clipIntersection, p = t.clipShadows, m = e.get(t);
		if (!i || d === null || d.length === 0 || a && !p) a ? u(null) : l();
		else {
			let e = a ? 0 : r, t = e * 4, i = m.clippingState || null;
			c.value = i, i = u(d, o, t, s);
			for (let e = 0; e !== t; ++e) i[e] = n[e];
			m.clippingState = i, this.numIntersection = f ? this.numPlanes : 0, this.numPlanes += e;
		}
	};
	function l() {
		c.value !== n && (c.value = n, c.needsUpdate = r > 0), t.numPlanes = r, t.numIntersection = 0;
	}
	function u(e, n, r, i) {
		let a = e === null ? 0 : e.length, l = null;
		if (a !== 0) {
			if (l = c.value, i !== !0 || l === null) {
				let t = r + a * 4, i = n.matrixWorldInverse;
				s.getNormalMatrix(i), (l === null || l.length < t) && (l = new Float32Array(t));
				for (let t = 0, n = r; t !== a; ++t, n += 4) o.copy(e[t]).applyMatrix4(i, s), o.normal.toArray(l, n), l[n + 3] = o.constant;
			}
			c.value = l, c.needsUpdate = !0;
		}
		return t.numPlanes = a, t.numIntersection = 0, l;
	}
}
var Fu = class extends yo {
	constructor(e = 1, t = {}) {
		super(e, e, t), this.isWebGLCubeRenderTarget = !0;
		let n = {
			width: e,
			height: e,
			depth: 1
		}, r = [
			n,
			n,
			n,
			n,
			n,
			n
		];
		this.texture = new sl(r), this._setTextureOptions(t), this.texture.isRenderTargetTexture = !0;
	}
	fromEquirectangularTexture(e, t) {
		this.texture.type = t.type, this.texture.colorSpace = t.colorSpace, this.texture.generateMipmaps = t.generateMipmaps, this.texture.minFilter = t.minFilter, this.texture.magFilter = t.magFilter;
		let n = {
			uniforms: { tEquirect: { value: null } },
			vertexShader: "\n\n				varying vec3 vWorldDirection;\n\n				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {\n\n					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );\n\n				}\n\n				void main() {\n\n					vWorldDirection = transformDirection( position, modelMatrix );\n\n					#include <begin_vertex>\n					#include <project_vertex>\n\n				}\n			",
			fragmentShader: "\n\n				uniform sampler2D tEquirect;\n\n				varying vec3 vWorldDirection;\n\n				#include <common>\n\n				void main() {\n\n					vec3 direction = normalize( vWorldDirection );\n\n					vec2 sampleUV = equirectUv( direction );\n\n					gl_FragColor = texture2D( tEquirect, sampleUV );\n\n				}\n			"
		}, r = new dl(5, 5, 5), i = new xl({
			name: "CubemapFromEquirect",
			uniforms: pl(n.uniforms),
			vertexShader: n.vertexShader,
			fragmentShader: n.fragmentShader,
			side: 1,
			blending: 0
		});
		i.uniforms.tEquirect.value = t;
		let a = new Hc(r, i), o = t.minFilter;
		return t.minFilter === 1008 && (t.minFilter = oi), new iu(1, 10, this).update(e, a), t.minFilter = o, a.geometry.dispose(), a.material.dispose(), this;
	}
	clear(e, t = !0, n = !0, r = !0) {
		let i = e.getRenderTarget();
		for (let i = 0; i < 6; i++) e.setRenderTarget(this, i), e.clear(t, n, r);
		e.setRenderTarget(i);
	}
}, Iu = 256, Lu = 3, Ru = 20, zu = 256, Bu = 16, Vu = 3, Hu = /*@__PURE__*/ new J(), Uu = /*@__PURE__*/ new Z(), Wu = class e {
	constructor(e) {
		this._renderer = e, this._cubeSize = 0, this._sourceTarget = null, this._cubeCamera = new iu(1, 10, null), this._boxMesh = new Hc(new dl(5, 5, 5), null), this._cubemapMaterial = null, this._equirectMaterial = null, this._blurMaterial = null, this._ggxMaterial = null, this._integrationMaterial = null;
	}
	fromScene(e, t = 0, n = .1, r = 100, i = {}) {
		let { size: a = 256, position: o = Hu } = i, s = this._renderer;
		this._setSize(a);
		let c = this._allocateTarget(), l = this._getSourceTarget(!0);
		t > 0 && (l.texture.mipmapsAutoUpdate = !1);
		let u = s.autoClear, d = s.autoClearColor, f = s.autoClearDepth, p = s.autoClearStencil, m = e.background;
		s.autoClear = !0, s.autoClearColor = !0, s.autoClearDepth = !0, s.autoClearStencil = !0, m === null && (e.background = s.getClearColor(Uu));
		let h = new iu(n, r, l);
		return h.position.copy(o), h.update(s, e), s.autoClear = u, s.autoClearColor = d, s.autoClearDepth = f, s.autoClearStencil = p, e.background = m, t > 0 && (l.texture.mipmapsAutoUpdate = !0, this._blur(c, t)), this._applyPMREM(c), c;
	}
	fromEquirectangular(e, t = null) {
		return this._fromTexture(e, t);
	}
	fromCubemap(e, t = null) {
		return this._fromTexture(e, t);
	}
	compileCubemapShader() {
		this._cubemapMaterial === null && (this._cubemapMaterial = Zu(), this._compileMaterial(this._cubemapMaterial));
	}
	compileEquirectangularShader() {
		this._equirectMaterial === null && (this._equirectMaterial = Xu(), this._compileMaterial(this._equirectMaterial));
	}
	dispose() {
		this._sourceTarget !== null && this._sourceTarget.dispose(), this._cubemapMaterial !== null && this._cubemapMaterial.dispose(), this._equirectMaterial !== null && this._equirectMaterial.dispose(), this._blurMaterial !== null && this._blurMaterial.dispose(), this._ggxMaterial !== null && this._ggxMaterial.dispose(), this._integrationMaterial !== null && this._integrationMaterial.dispose(), this._boxMesh.geometry.dispose();
	}
	static lodToRoughness(e, t) {
		return t > 0 ? 1 - Math.sqrt(1 - e / t) : 0;
	}
	_setSize(e) {
		this._cubeSize = Math.max(Iu, Ya(e));
	}
	_fromTexture(e, t) {
		e.mapping === 301 || e.mapping === 302 ? this._setSize(e.image.length === 0 ? Iu : e.image[0].width || e.image[0].image.width) : this._setSize(e.image.width / 4);
		let n = t || this._allocateTarget();
		return this._textureToCubemap(e), this._applyPMREM(n), n;
	}
	_allocateTarget() {
		let e = this._cubeSize, t = Gu(e, !1, !1), n = Math.log2(e) - Lu;
		for (let r = 0; r <= n; r++) t.texture.mipmaps.push({
			width: e >> r,
			height: e >> r
		});
		return t.texture.name = "PMREM", t.texture.isPMREMTexture = !0, t;
	}
	_getSourceTarget(e = !1) {
		let t = this._cubeSize, n = this._sourceTarget;
		return (n === null || n.width !== t || e && n.depthBuffer === !1) && (n !== null && n.dispose(), this._sourceTarget = Gu(t, !0, e)), this._sourceTarget;
	}
	_compileMaterial(e) {
		this._boxMesh.material = e, this._renderer.compile(this._boxMesh, this._cubeCamera.children[0]);
	}
	_renderCube(e, t, n) {
		let r = this._boxMesh, i = this._cubeCamera;
		r.material = n, i.renderTarget = e, i.activeMipmapLevel = t;
		let a = e.width >> t;
		e.viewport.set(0, 0, a, a), i.update(this._renderer, r), e.viewport.set(0, 0, e.width, e.height);
	}
	_textureToCubemap(e) {
		let t;
		e.mapping === 301 || e.mapping === 302 ? (this._cubemapMaterial === null && (this._cubemapMaterial = Zu()), t = this._cubemapMaterial, t.uniforms.flipEnvMap.value = e.isRenderTargetTexture === !1 ? -1 : 1) : (this._equirectMaterial === null && (this._equirectMaterial = Xu()), t = this._equirectMaterial), t.uniforms.envMap.value = e, this._renderCube(this._getSourceTarget(), 0, t);
	}
	_applyPMREM(t) {
		this._ggxMaterial === null && (this._ggxMaterial = qu(), this._integrationMaterial = Ju());
		let n = this._cubeSize, r = t.texture.mipmaps.length - 1, i = this._ggxMaterial.uniforms;
		i.envMap.value = this._sourceTarget.texture;
		let a = this._integrationMaterial.uniforms;
		a.envMap.value = this._sourceTarget.texture, a.sourceLod.value = Math.log2(n / Bu);
		for (let o = 0; o <= r; o++) {
			let s = e.lodToRoughness(o, r);
			if (o > r - Vu) a.roughness.value = s, this._renderCube(t, o, this._integrationMaterial);
			else {
				let e = s > 0 ? Math.log2(n) + .5 * Math.log2(6 / (zu * s ** 4)) + .5 : 0;
				i.roughness.value = s, i.lodBias.value = e, this._renderCube(t, o, this._ggxMaterial);
			}
		}
	}
	_blur(e, t) {
		this._blurMaterial === null && (this._blurMaterial = Yu());
		let n = this._blurMaterial, r = n.uniforms, i = this._sourceTarget;
		r.sigma.value = Math.min(t, Math.PI) / Math.SQRT2, r.envMap.value = i.texture, this._renderCube(e, 0, n), r.envMap.value = e.texture, this._renderCube(i, 0, n);
	}
};
function Gu(e, t, n) {
	return new Fu(e, {
		minFilter: ci,
		generateMipmaps: t,
		type: gi,
		colorSpace: Ca,
		depthBuffer: n
	});
}
function Ku(e, t, n) {
	return new xl({
		name: e,
		uniforms: t,
		vertexShader: Q.cube_vert,
		fragmentShader: n,
		side: 1,
		blending: 0,
		depthTest: !1,
		depthWrite: !1
	});
}
function qu() {
	return Ku("PMREMGGXConvolution", {
		envMap: { value: null },
		roughness: { value: 0 },
		lodBias: { value: 0 }
	}, `

		#define GGX_SAMPLES ${zu}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`);
}
function Ju() {
	return Ku("PMREMGGXIntegration", {
		envMap: { value: null },
		roughness: { value: 0 },
		sourceLod: { value: 0 },
		sourceSize: { value: Bu }
	}, "\n\n		varying vec3 vWorldDirection;\n\n		uniform samplerCube envMap;\n		uniform float roughness;\n		uniform float sourceLod;\n		uniform int sourceSize;\n\n		void main() {\n\n			vec3 N = normalize( vWorldDirection );\n\n			float alpha = roughness * roughness;\n			float alpha2 = alpha * alpha;\n\n			float texelSize = 2.0 / float( sourceSize );\n\n			vec3 prefilteredColor = vec3( 0.0 );\n			float totalWeight = 0.0;\n\n			// Pair opposite texels: only the one in N's hemisphere contributes.\n			for ( int face = 0; face < 3; face ++ ) {\n\n				for ( int y = 0; y < sourceSize; y ++ ) {\n\n					for ( int x = 0; x < sourceSize; x ++ ) {\n\n						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;\n						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );\n\n						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );\n						float NdotL = dot( N, texelDirection );\n						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;\n						NdotL = abs( NdotL ) * invDistance;\n\n						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors\n						// in the GGX distribution and texel solid angle cancel when normalized.\n						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;\n						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );\n\n						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;\n						totalWeight += weight;\n\n					}\n\n				}\n\n			}\n\n			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );\n\n		}\n	");
}
function Yu() {
	return Ku("PMREMSphericalGaussianBlur", {
		envMap: { value: null },
		sigma: { value: 0 }
	}, `

		#define SAMPLES ${Ru}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`);
}
function Xu() {
	return Ku("PMREMEquirectangularToCubemap", { envMap: { value: null } }, "\n\n		varying vec3 vWorldDirection;\n\n		uniform sampler2D envMap;\n\n		#include <common>\n\n		void main() {\n\n			// Average four subpixel samples to preserve small, bright features.\n			vec3 direction = normalize( vWorldDirection );\n			vec3 dx = dFdx( direction ) * 0.25;\n			vec3 dy = dFdy( direction ) * 0.25;\n\n			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;\n			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;\n			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;\n			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;\n			gl_FragColor = vec4( color * 0.25, 1.0 );\n\n		}\n	");
}
function Zu() {
	return Ku("PMREMCubemapToCubemap", {
		envMap: { value: null },
		flipEnvMap: { value: -1 }
	}, "\n\n		varying vec3 vWorldDirection;\n\n		uniform samplerCube envMap;\n		uniform float flipEnvMap;\n\n		void main() {\n\n			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );\n\n		}\n	");
}
function Qu(e) {
	let t = /* @__PURE__ */ new WeakMap(), n = /* @__PURE__ */ new WeakMap(), r = null;
	function i(e, t = !1) {
		return e == null ? null : t ? o(e) : a(e);
	}
	function a(n) {
		if (n && n.isTexture) {
			let r = n.mapping;
			if (r === 303 || r === 304) if (t.has(n)) {
				let e = t.get(n).texture;
				return s(e, n.mapping);
			} else {
				let r = n.image;
				if (r && r.height > 0) {
					let i = new Fu(r.height);
					return i.fromEquirectangularTexture(e, n), t.set(n, i), n.addEventListener("dispose", l), s(i.texture, n.mapping);
				} else return null;
			}
		}
		return n;
	}
	function o(t) {
		if (t && t.isTexture && t.isPMREMTexture !== !0) {
			let i = t.mapping, a = i === 303 || i === 304, o = i === 301 || i === 302;
			if (a || o) {
				let i = n.get(t), s = i === void 0 ? 0 : i.texture.pmremVersion;
				if (t.isRenderTargetTexture && t.pmremVersion !== s) return r === null && (r = new Wu(e)), i = a ? r.fromEquirectangular(t, i) : r.fromCubemap(t, i), i.texture.pmremVersion = t.pmremVersion, n.set(t, i), i.texture;
				if (i !== void 0) return i.texture;
				{
					let s = t.image;
					return a && s && s.height > 0 || o && s && c(s) ? (r === null && (r = new Wu(e)), i = a ? r.fromEquirectangular(t) : r.fromCubemap(t), i.texture.pmremVersion = t.pmremVersion, n.set(t, i), t.addEventListener("dispose", u), i.texture) : null;
				}
			}
		}
		return t;
	}
	function s(e, t) {
		return t === 303 ? e.mapping = 301 : t === 304 && (e.mapping = 302), e;
	}
	function c(e) {
		let t = 0;
		for (let n = 0; n < 6; n++) e[n] !== void 0 && t++;
		return t === 6;
	}
	function l(e) {
		let n = e.target;
		n.removeEventListener("dispose", l);
		let r = t.get(n);
		r !== void 0 && (t.delete(n), r.dispose());
	}
	function u(e) {
		let t = e.target;
		t.removeEventListener("dispose", u);
		let r = n.get(t);
		r !== void 0 && (n.delete(t), r.dispose());
	}
	function d() {
		t = /* @__PURE__ */ new WeakMap(), n = /* @__PURE__ */ new WeakMap(), r !== null && (r.dispose(), r = null);
	}
	return {
		get: i,
		dispose: d
	};
}
function $u(e) {
	let t = {};
	function n(n) {
		if (t[n] !== void 0) return t[n];
		let r = e.getExtension(n);
		return t[n] = r, r;
	}
	return {
		has: function(e) {
			return n(e) !== null;
		},
		init: function() {
			n("EXT_color_buffer_float"), n("WEBGL_clip_cull_distance"), n("OES_texture_float_linear"), n("EXT_color_buffer_half_float"), n("WEBGL_multisampled_render_to_texture"), n("WEBGL_render_shared_exponent");
		},
		get: function(e) {
			let t = n(e);
			return t === null && za("WebGLRenderer: " + e + " extension not supported."), t;
		}
	};
}
function ed(e, t, n, r) {
	let i = {}, a = /* @__PURE__ */ new WeakMap(), o = new FinalizationRegistry((e) => delete i[e]);
	function s(e) {
		c(e.target);
	}
	function c(e) {
		e.index !== null && t.remove(e.index);
		for (let n in e.attributes) t.remove(e.attributes[n]);
		e.removeEventListener("dispose", s), delete i[e.id], o.unregister(e);
		let c = a.get(e);
		c && (t.remove(c), a.delete(e)), r.releaseStatesOfGeometry(e), e.isInstancedBufferGeometry === !0 && delete e._maxInstanceCount, n.memory.geometries--;
	}
	function l(e, t) {
		return i[t.id] === void 0 ? (t.addEventListener("dispose", s), i[t.id] = new WeakRef(t), o.register(t, t.id, t), n.memory.geometries++, t) : t;
	}
	function u(n) {
		let r = n.attributes;
		for (let n in r) t.update(r[n], e.ARRAY_BUFFER);
	}
	function d(e) {
		let n = e.index, r = e.attributes.position, i = 0;
		if (r === void 0) return;
		let o = n === null ? r.array.length / 3 - 1 : n.array.length, s = new (r.count >= 65535 ? zs : Rs)(Math.ceil(o / 3) * 6, 1), c = s.array;
		if (n !== null) {
			let e = n.array;
			i = n.version;
			for (let t = 0, n = 0; t < o; t += 3) {
				let r = e[t + 0], i = e[t + 1], a = e[t + 2];
				c[n++] = r, c[n++] = i, c[n++] = i, c[n++] = a, c[n++] = a, c[n++] = r;
			}
		} else {
			i = r.version;
			for (let e = 0, t = 0; e < o; e += 3) {
				let n = e + 0, r = e + 1, i = e + 2;
				c[t++] = n, c[t++] = r, c[t++] = r, c[t++] = i, c[t++] = i, c[t++] = n;
			}
		}
		s.version = i;
		let l = a.get(e);
		l && t.remove(l), a.set(e, s);
	}
	function f(e) {
		let t = a.get(e);
		if (t) {
			let n = e.index;
			n !== null && t.version < n.version && d(e);
		} else d(e);
		return a.get(e);
	}
	function p() {
		for (let e in i) {
			let t = i[e].deref();
			t !== void 0 && c(t);
		}
	}
	return {
		get: l,
		update: u,
		getWireframeAttribute: f,
		dispose: p
	};
}
function td(e, t, n) {
	let r;
	function i(e) {
		r = e;
	}
	let a, o;
	function s(e) {
		a = e.type, o = e.bytesPerElement;
	}
	function c(t, i) {
		e.drawElements(r, i, a, t * o), n.update(i, r, 1);
	}
	function l(t, i, s) {
		s !== 0 && (e.drawElementsInstanced(r, i, a, t * o, s), n.update(i, r, s));
	}
	function u(e, i, o) {
		if (o === 0) return;
		t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(r, i, 0, a, e, 0, o);
		let s = 0;
		for (let e = 0; e < o; e++) s += i[e];
		n.update(s, r, 1);
	}
	this.setMode = i, this.setIndex = s, this.render = c, this.renderInstances = l, this.renderMultiDraw = u;
}
function nd(e) {
	let t = {
		geometries: 0,
		textures: 0
	}, n = {
		frame: 0,
		calls: 0,
		triangles: 0,
		points: 0,
		lines: 0
	};
	function r(t, r, i) {
		switch (n.calls++, r) {
			case e.TRIANGLES:
				n.triangles += t / 3 * i;
				break;
			case e.LINES:
				n.lines += t / 2 * i;
				break;
			case e.LINE_STRIP:
				n.lines += i * (t - 1);
				break;
			case e.LINE_LOOP:
				n.lines += i * t;
				break;
			case e.POINTS:
				n.points += i * t;
				break;
			default:
				G("WebGLInfo: Unknown draw mode:", r);
				break;
		}
	}
	function i() {
		n.calls = 0, n.triangles = 0, n.points = 0, n.lines = 0;
	}
	return {
		memory: t,
		render: n,
		programs: null,
		autoReset: !0,
		reset: i,
		update: r
	};
}
function rd(e, t, n) {
	let r = /* @__PURE__ */ new WeakMap(), i = new _o();
	function a(a, o, s) {
		let c = a.morphTargetInfluences, l = o.morphAttributes.position || o.morphAttributes.normal || o.morphAttributes.color, u = l === void 0 ? 0 : l.length, d = r.get(o);
		if (d === void 0 || d.count !== u) {
			d !== void 0 && d.texture.dispose();
			let e = o.morphAttributes.position !== void 0, n = o.morphAttributes.normal !== void 0, a = o.morphAttributes.color !== void 0, s = o.morphAttributes.position || [], c = o.morphAttributes.normal || [], l = o.morphAttributes.color || [], f = 0;
			e === !0 && (f = 1), n === !0 && (f = 2), a === !0 && (f = 3);
			let p = o.attributes.position.count * f, m = 1;
			p > t.maxTextureSize && (m = Math.ceil(p / t.maxTextureSize), p = t.maxTextureSize);
			let h = new Float32Array(p * m * 4 * u), g = new bo(h, p, m, u);
			g.type = hi, g.needsUpdate = !0;
			let _ = f * 4;
			for (let t = 0; t < u; t++) {
				let r = s[t], o = c[t], u = l[t], d = p * m * 4 * t;
				for (let t = 0; t < r.count; t++) {
					let s = t * _;
					e === !0 && (i.fromBufferAttribute(r, t), h[d + s + 0] = i.x, h[d + s + 1] = i.y, h[d + s + 2] = i.z, h[d + s + 3] = 0), n === !0 && (i.fromBufferAttribute(o, t), h[d + s + 4] = i.x, h[d + s + 5] = i.y, h[d + s + 6] = i.z, h[d + s + 7] = 0), a === !0 && (i.fromBufferAttribute(u, t), h[d + s + 8] = i.x, h[d + s + 9] = i.y, h[d + s + 10] = i.z, h[d + s + 11] = u.itemSize === 4 ? i.w : 1);
				}
			}
			d = {
				count: u,
				texture: g,
				size: new q(p, m)
			}, r.set(o, d);
			function v() {
				g.dispose(), r.delete(o), o.removeEventListener("dispose", v);
			}
			o.addEventListener("dispose", v);
		}
		if (a.isInstancedMesh === !0 && a.morphTexture !== null) s.getUniforms().setValue(e, "morphTexture", a.morphTexture, n);
		else {
			let t = 0;
			for (let e = 0; e < c.length; e++) t += c[e];
			let n = o.morphTargetsRelative ? 1 : 1 - t;
			s.getUniforms().setValue(e, "morphTargetBaseInfluence", n), s.getUniforms().setValue(e, "morphTargetInfluences", c);
		}
		s.getUniforms().setValue(e, "morphTargetsTexture", d.texture, n), s.getUniforms().setValue(e, "morphTargetsTextureSize", d.size);
	}
	return { update: a };
}
function id(e, t, n, r, i) {
	let a = /* @__PURE__ */ new WeakMap();
	function o(r) {
		let o = i.render.frame, s = r.geometry, l = t.get(r, s);
		if (a.get(l) !== o && (t.update(l), a.set(l, o)), r.isInstancedMesh && (r.hasEventListener("dispose", c) === !1 && r.addEventListener("dispose", c), a.get(r) !== o && (n.update(r.instanceMatrix, e.ARRAY_BUFFER), r.instanceColor !== null && n.update(r.instanceColor, e.ARRAY_BUFFER), a.set(r, o))), r.isSkinnedMesh) {
			let e = r.skeleton;
			a.get(e) !== o && (e.update(), a.set(e, o));
		}
		return l;
	}
	function s() {
		a = /* @__PURE__ */ new WeakMap();
	}
	function c(e) {
		let t = e.target;
		t.removeEventListener("dispose", c), r.releaseStatesOfObject(t), n.remove(t.instanceMatrix), t.instanceColor !== null && n.remove(t.instanceColor);
	}
	return {
		update: o,
		dispose: s
	};
}
var ad = {
	1: "LINEAR_TONE_MAPPING",
	2: "REINHARD_TONE_MAPPING",
	3: "CINEON_TONE_MAPPING",
	4: "ACES_FILMIC_TONE_MAPPING",
	6: "AGX_TONE_MAPPING",
	7: "NEUTRAL_TONE_MAPPING",
	5: "CUSTOM_TONE_MAPPING"
};
function od(e, t, n, r, i, a) {
	let o = new yo(t, n, {
		type: e,
		depthBuffer: i,
		stencilBuffer: a,
		samples: r ? 4 : 0,
		storeMultisampledDepthBuffer: !1,
		storeMultisampledStencilBuffer: !1,
		resolveDepthBuffer: !1,
		resolveStencilBuffer: !1
	}), s = null, c = null, l = null, u = new Qs();
	u.setAttribute("position", new Bs([
		-1,
		3,
		0,
		-1,
		-1,
		0,
		3,
		-1,
		0
	], 3)), u.setAttribute("uv", new Bs([
		0,
		2,
		0,
		0,
		2,
		0
	], 2));
	let d = new Sl({
		uniforms: { tDiffuse: { value: null } },
		vertexShader: "\n			precision highp float;\n\n			uniform mat4 modelViewMatrix;\n			uniform mat4 projectionMatrix;\n\n			attribute vec3 position;\n			attribute vec2 uv;\n\n			varying vec2 vUv;\n\n			void main() {\n				vUv = uv;\n				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );\n			}",
		fragmentShader: "\n			precision highp float;\n\n			uniform sampler2D tDiffuse;\n\n			varying vec2 vUv;\n\n			#include <tonemapping_pars_fragment>\n			#include <colorspace_pars_fragment>\n\n			void main() {\n				gl_FragColor = texture2D( tDiffuse, vUv );\n\n				#ifdef LINEAR_TONE_MAPPING\n					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );\n				#elif defined( REINHARD_TONE_MAPPING )\n					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );\n				#elif defined( CINEON_TONE_MAPPING )\n					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );\n				#elif defined( ACES_FILMIC_TONE_MAPPING )\n					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );\n				#elif defined( AGX_TONE_MAPPING )\n					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );\n				#elif defined( NEUTRAL_TONE_MAPPING )\n					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );\n				#elif defined( CUSTOM_TONE_MAPPING )\n					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );\n				#endif\n\n				#ifdef SRGB_TRANSFER\n					gl_FragColor = sRGBTransferOETF( gl_FragColor );\n				#endif\n			}",
		depthTest: !1,
		depthWrite: !1
	}), f = new Hc(u, d), p = new tu(-1, 1, 1, -1, 0, 1), m = null, h = null, g = !1, _, v = null, y = [], b = !1;
	this.setSize = function(e, t) {
		o.setSize(e, t), s !== null && s.setSize(e, t), c !== null && c.setSize(e, t);
		for (let n = 0; n < y.length; n++) {
			let r = y[n];
			r.setSize && r.setSize(e, t);
		}
	}, this.setEffects = function(e) {
		y = e, b = y.length > 0 && y[0].isRenderPass === !0;
		let t = o.width, n = o.height;
		y.length > 0 && s === null && (s = new yo(t, n, {
			type: gi,
			depthBuffer: !1,
			stencilBuffer: !1
		}), c = new yo(t, n, {
			type: gi,
			depthBuffer: !1,
			stencilBuffer: !1
		}));
		let r = i === !0 && y.some((e) => e.needsDepthTexture === !0);
		r !== (o.depthTexture !== null) && (r === !0 && l === null && (l = new cl(t, n), a === !0 && (l.format = Ei, l.type = yi)), o.dispose(), o.depthTexture = r ? l : null, o.resolveDepthBuffer = r, o.storeMultisampledDepthBuffer = r);
		for (let e = 0; e < y.length; e++) {
			let i = y[e];
			i.setSize && i.setSize(t, n), r && i.needsDepthTexture === !0 && i.setDepthTexture && i.setDepthTexture(l);
		}
	}, this.begin = function(e, t) {
		if (g || e.toneMapping === 0 && y.length === 0) return !1;
		if (v = t, t !== null) {
			let e = t.width, n = t.height;
			(o.width !== e || o.height !== n) && this.setSize(e, n);
		}
		return b === !1 && e.setRenderTarget(o), _ = e.toneMapping, e.toneMapping = 0, !0;
	}, this.hasRenderPass = function() {
		return b;
	}, this.end = function(e, t) {
		e.toneMapping = _, g = !0;
		let n = o, r = s;
		for (let i = 0; i < y.length; i++) {
			let a = y[i];
			a.enabled !== !1 && (a.render(e, r, n, t), a.needsSwap !== !1 && (n = r, r = r === s ? c : s));
		}
		if (m !== e.outputColorSpace || h !== e.toneMapping) {
			m = e.outputColorSpace, h = e.toneMapping, d.defines = {}, X.getTransfer(m) === "srgb" && (d.defines.SRGB_TRANSFER = "");
			let t = ad[h];
			t && (d.defines[t] = ""), d.needsUpdate = !0;
		}
		d.uniforms.tDiffuse.value = n.texture, e.setRenderTarget(v), e.render(f, p), v = null, g = !1;
	}, this.isCompositing = function() {
		return g;
	}, this.dispose = function() {
		o.dispose(), s !== null && s.dispose(), c !== null && c.dispose(), u.dispose(), d.dispose();
	};
}
var sd = /*@__PURE__*/ new go(), cd = /*@__PURE__*/ new cl(1, 1), ld = /*@__PURE__*/ new ll(1), ud = /*@__PURE__*/ new bo(), dd = /*@__PURE__*/ new xo(), fd = /*@__PURE__*/ new sl(), pd = [], md = [], hd = /* @__PURE__ */ new Float32Array(16), gd = /* @__PURE__ */ new Float32Array(9), _d = /* @__PURE__ */ new Float32Array(4);
function vd(e, t, n) {
	let r = e[0];
	if (r <= 0 || r > 0) return e;
	let i = t * n, a = pd[i];
	if (a === void 0 && (a = new Float32Array(i), pd[i] = a), t !== 0) {
		r.toArray(a, 0);
		for (let r = 1, i = 0; r !== t; ++r) i += n, e[r].toArray(a, i);
	}
	return a;
}
function yd(e, t) {
	if (e.length !== t.length) return !1;
	for (let n = 0, r = e.length; n < r; n++) if (e[n] !== t[n]) return !1;
	return !0;
}
function bd(e, t) {
	for (let n = 0, r = t.length; n < r; n++) e[n] = t[n];
}
function xd(e, t) {
	let n = md[t];
	n === void 0 && (n = new Int32Array(t), md[t] = n);
	for (let r = 0; r !== t; ++r) n[r] = e.allocateTextureUnit();
	return n;
}
function Sd(e, t) {
	let n = this.cache;
	n[0] !== t && (e.uniform1f(this.addr, t), n[0] = t);
}
function Cd(e, t) {
	let n = this.cache;
	if (t.x !== void 0) (n[0] !== t.x || n[1] !== t.y) && (e.uniform2f(this.addr, t.x, t.y), n[0] = t.x, n[1] = t.y);
	else {
		if (yd(n, t)) return;
		e.uniform2fv(this.addr, t), bd(n, t);
	}
}
function wd(e, t) {
	let n = this.cache;
	if (t.x !== void 0) (n[0] !== t.x || n[1] !== t.y || n[2] !== t.z) && (e.uniform3f(this.addr, t.x, t.y, t.z), n[0] = t.x, n[1] = t.y, n[2] = t.z);
	else if (t.r !== void 0) (n[0] !== t.r || n[1] !== t.g || n[2] !== t.b) && (e.uniform3f(this.addr, t.r, t.g, t.b), n[0] = t.r, n[1] = t.g, n[2] = t.b);
	else {
		if (yd(n, t)) return;
		e.uniform3fv(this.addr, t), bd(n, t);
	}
}
function Td(e, t) {
	let n = this.cache;
	if (t.x !== void 0) (n[0] !== t.x || n[1] !== t.y || n[2] !== t.z || n[3] !== t.w) && (e.uniform4f(this.addr, t.x, t.y, t.z, t.w), n[0] = t.x, n[1] = t.y, n[2] = t.z, n[3] = t.w);
	else {
		if (yd(n, t)) return;
		e.uniform4fv(this.addr, t), bd(n, t);
	}
}
function Ed(e, t) {
	let n = this.cache, r = t.elements;
	if (r === void 0) {
		if (yd(n, t)) return;
		e.uniformMatrix2fv(this.addr, !1, t), bd(n, t);
	} else {
		if (yd(n, r)) return;
		_d.set(r), e.uniformMatrix2fv(this.addr, !1, _d), bd(n, r);
	}
}
function Dd(e, t) {
	let n = this.cache, r = t.elements;
	if (r === void 0) {
		if (yd(n, t)) return;
		e.uniformMatrix3fv(this.addr, !1, t), bd(n, t);
	} else {
		if (yd(n, r)) return;
		gd.set(r), e.uniformMatrix3fv(this.addr, !1, gd), bd(n, r);
	}
}
function Od(e, t) {
	let n = this.cache, r = t.elements;
	if (r === void 0) {
		if (yd(n, t)) return;
		e.uniformMatrix4fv(this.addr, !1, t), bd(n, t);
	} else {
		if (yd(n, r)) return;
		hd.set(r), e.uniformMatrix4fv(this.addr, !1, hd), bd(n, r);
	}
}
function kd(e, t) {
	let n = this.cache;
	n[0] !== t && (e.uniform1i(this.addr, t), n[0] = t);
}
function Ad(e, t) {
	let n = this.cache;
	if (t.x !== void 0) (n[0] !== t.x || n[1] !== t.y) && (e.uniform2i(this.addr, t.x, t.y), n[0] = t.x, n[1] = t.y);
	else {
		if (yd(n, t)) return;
		e.uniform2iv(this.addr, t), bd(n, t);
	}
}
function jd(e, t) {
	let n = this.cache;
	if (t.x !== void 0) (n[0] !== t.x || n[1] !== t.y || n[2] !== t.z) && (e.uniform3i(this.addr, t.x, t.y, t.z), n[0] = t.x, n[1] = t.y, n[2] = t.z);
	else {
		if (yd(n, t)) return;
		e.uniform3iv(this.addr, t), bd(n, t);
	}
}
function Md(e, t) {
	let n = this.cache;
	if (t.x !== void 0) (n[0] !== t.x || n[1] !== t.y || n[2] !== t.z || n[3] !== t.w) && (e.uniform4i(this.addr, t.x, t.y, t.z, t.w), n[0] = t.x, n[1] = t.y, n[2] = t.z, n[3] = t.w);
	else {
		if (yd(n, t)) return;
		e.uniform4iv(this.addr, t), bd(n, t);
	}
}
function Nd(e, t) {
	let n = this.cache;
	n[0] !== t && (e.uniform1ui(this.addr, t), n[0] = t);
}
function Pd(e, t) {
	let n = this.cache;
	if (t.x !== void 0) (n[0] !== t.x || n[1] !== t.y) && (e.uniform2ui(this.addr, t.x, t.y), n[0] = t.x, n[1] = t.y);
	else {
		if (yd(n, t)) return;
		e.uniform2uiv(this.addr, t), bd(n, t);
	}
}
function Fd(e, t) {
	let n = this.cache;
	if (t.x !== void 0) (n[0] !== t.x || n[1] !== t.y || n[2] !== t.z) && (e.uniform3ui(this.addr, t.x, t.y, t.z), n[0] = t.x, n[1] = t.y, n[2] = t.z);
	else {
		if (yd(n, t)) return;
		e.uniform3uiv(this.addr, t), bd(n, t);
	}
}
function Id(e, t) {
	let n = this.cache;
	if (t.x !== void 0) (n[0] !== t.x || n[1] !== t.y || n[2] !== t.z || n[3] !== t.w) && (e.uniform4ui(this.addr, t.x, t.y, t.z, t.w), n[0] = t.x, n[1] = t.y, n[2] = t.z, n[3] = t.w);
	else {
		if (yd(n, t)) return;
		e.uniform4uiv(this.addr, t), bd(n, t);
	}
}
function Ld(e) {
	return e.version === 0 && (e.compareFunction = 519, e.needsUpdate = !0), e;
}
function Rd(e, t, n) {
	let r = this.cache, i = n.allocateTextureUnit();
	r[0] !== i && (e.uniform1i(this.addr, i), r[0] = i);
	let a;
	a = this.type === e.SAMPLER_2D_SHADOW ? Ld(cd) : sd, n.setTexture2D(t || a, i);
}
function zd(e, t, n) {
	let r = this.cache, i = n.allocateTextureUnit();
	r[0] !== i && (e.uniform1i(this.addr, i), r[0] = i), n.setTexture3D(t || dd, i);
}
function Bd(e, t, n) {
	let r = this.cache, i = n.allocateTextureUnit();
	r[0] !== i && (e.uniform1i(this.addr, i), r[0] = i);
	let a;
	a = this.type === e.SAMPLER_CUBE_SHADOW ? Ld(ld) : fd, n.setTextureCube(t || a, i);
}
function Vd(e, t, n) {
	let r = this.cache, i = n.allocateTextureUnit();
	r[0] !== i && (e.uniform1i(this.addr, i), r[0] = i), n.setTexture2DArray(t || ud, i);
}
function Hd(e) {
	switch (e) {
		case 5126: return Sd;
		case 35664: return Cd;
		case 35665: return wd;
		case 35666: return Td;
		case 35674: return Ed;
		case 35675: return Dd;
		case 35676: return Od;
		case 5124:
		case 35670: return kd;
		case 35667:
		case 35671: return Ad;
		case 35668:
		case 35672: return jd;
		case 35669:
		case 35673: return Md;
		case 5125: return Nd;
		case 36294: return Pd;
		case 36295: return Fd;
		case 36296: return Id;
		case 35678:
		case 36198:
		case 36298:
		case 36306:
		case 35682: return Rd;
		case 35679:
		case 36299:
		case 36307: return zd;
		case 35680:
		case 36300:
		case 36308:
		case 36293: return Bd;
		case 36289:
		case 36303:
		case 36311:
		case 36292: return Vd;
	}
}
function Ud(e, t) {
	e.uniform1fv(this.addr, t);
}
function Wd(e, t) {
	let n = vd(t, this.size, 2);
	e.uniform2fv(this.addr, n);
}
function Gd(e, t) {
	let n = vd(t, this.size, 3);
	e.uniform3fv(this.addr, n);
}
function Kd(e, t) {
	let n = vd(t, this.size, 4);
	e.uniform4fv(this.addr, n);
}
function qd(e, t) {
	let n = vd(t, this.size, 4);
	e.uniformMatrix2fv(this.addr, !1, n);
}
function Jd(e, t) {
	let n = vd(t, this.size, 9);
	e.uniformMatrix3fv(this.addr, !1, n);
}
function Yd(e, t) {
	let n = vd(t, this.size, 16);
	e.uniformMatrix4fv(this.addr, !1, n);
}
function Xd(e, t) {
	e.uniform1iv(this.addr, t);
}
function Zd(e, t) {
	e.uniform2iv(this.addr, t);
}
function Qd(e, t) {
	e.uniform3iv(this.addr, t);
}
function $d(e, t) {
	e.uniform4iv(this.addr, t);
}
function ef(e, t) {
	e.uniform1uiv(this.addr, t);
}
function tf(e, t) {
	e.uniform2uiv(this.addr, t);
}
function nf(e, t) {
	e.uniform3uiv(this.addr, t);
}
function rf(e, t) {
	e.uniform4uiv(this.addr, t);
}
function af(e, t, n) {
	let r = this.cache, i = t.length, a = xd(n, i);
	yd(r, a) || (e.uniform1iv(this.addr, a), bd(r, a));
	let o;
	o = this.type === e.SAMPLER_2D_SHADOW ? Ld(cd) : sd;
	for (let e = 0; e !== i; ++e) n.setTexture2D(t[e] || o, a[e]);
}
function of(e, t, n) {
	let r = this.cache, i = t.length, a = xd(n, i);
	yd(r, a) || (e.uniform1iv(this.addr, a), bd(r, a));
	for (let e = 0; e !== i; ++e) n.setTexture3D(t[e] || dd, a[e]);
}
function sf(e, t, n) {
	let r = this.cache, i = t.length, a = xd(n, i);
	yd(r, a) || (e.uniform1iv(this.addr, a), bd(r, a));
	let o;
	o = this.type === e.SAMPLER_CUBE_SHADOW ? Ld(ld) : fd;
	for (let e = 0; e !== i; ++e) n.setTextureCube(t[e] || o, a[e]);
}
function cf(e, t, n) {
	let r = this.cache, i = t.length, a = xd(n, i);
	yd(r, a) || (e.uniform1iv(this.addr, a), bd(r, a));
	for (let e = 0; e !== i; ++e) n.setTexture2DArray(t[e] || ud, a[e]);
}
function lf(e) {
	switch (e) {
		case 5126: return Ud;
		case 35664: return Wd;
		case 35665: return Gd;
		case 35666: return Kd;
		case 35674: return qd;
		case 35675: return Jd;
		case 35676: return Yd;
		case 5124:
		case 35670: return Xd;
		case 35667:
		case 35671: return Zd;
		case 35668:
		case 35672: return Qd;
		case 35669:
		case 35673: return $d;
		case 5125: return ef;
		case 36294: return tf;
		case 36295: return nf;
		case 36296: return rf;
		case 35678:
		case 36198:
		case 36298:
		case 36306:
		case 35682: return af;
		case 35679:
		case 36299:
		case 36307: return of;
		case 35680:
		case 36300:
		case 36308:
		case 36293: return sf;
		case 36289:
		case 36303:
		case 36311:
		case 36292: return cf;
	}
}
var uf = class {
	constructor(e, t, n) {
		this.id = e, this.addr = n, this.cache = [], this.type = t.type, this.setValue = Hd(t.type);
	}
}, df = class {
	constructor(e, t, n) {
		this.id = e, this.addr = n, this.cache = [], this.type = t.type, this.size = t.size, this.setValue = lf(t.type);
	}
}, ff = class {
	constructor(e) {
		this.id = e, this.seq = [], this.map = {};
	}
	setValue(e, t, n) {
		let r = this.seq;
		for (let i = 0, a = r.length; i !== a; ++i) {
			let a = r[i];
			a.setValue(e, t[a.id], n);
		}
	}
}, pf = /(\w+)(\])?(\[|\.)?/g;
function mf(e, t) {
	e.seq.push(t), e.map[t.id] = t;
}
function hf(e, t, n) {
	let r = e.name, i = r.length;
	for (pf.lastIndex = 0;;) {
		let a = pf.exec(r), o = pf.lastIndex, s = a[1], c = a[2] === "]", l = a[3];
		if (c && (s |= 0), l === void 0 || l === "[" && o + 2 === i) {
			mf(n, l === void 0 ? new uf(s, e, t) : new df(s, e, t));
			break;
		} else {
			let e = n.map[s];
			e === void 0 && (e = new ff(s), mf(n, e)), n = e;
		}
	}
}
var gf = class {
	constructor(e, t) {
		this.seq = [], this.map = {};
		let n = e.getProgramParameter(t, e.ACTIVE_UNIFORMS);
		for (let r = 0; r < n; ++r) {
			let n = e.getActiveUniform(t, r);
			hf(n, e.getUniformLocation(t, n.name), this);
		}
		let r = [], i = [];
		for (let t of this.seq) t.type === e.SAMPLER_2D_SHADOW || t.type === e.SAMPLER_CUBE_SHADOW || t.type === e.SAMPLER_2D_ARRAY_SHADOW ? r.push(t) : i.push(t);
		r.length > 0 && (this.seq = r.concat(i));
	}
	setValue(e, t, n, r) {
		let i = this.map[t];
		i !== void 0 && i.setValue(e, n, r);
	}
	setOptional(e, t, n) {
		let r = t[n];
		r !== void 0 && this.setValue(e, n, r);
	}
	static upload(e, t, n, r) {
		for (let i = 0, a = t.length; i !== a; ++i) {
			let a = t[i], o = n[a.id];
			o.needsUpdate !== !1 && a.setValue(e, o.value, r);
		}
	}
	static seqWithValue(e, t) {
		let n = [];
		for (let r = 0, i = e.length; r !== i; ++r) {
			let i = e[r];
			i.id in t && n.push(i);
		}
		return n;
	}
};
function _f(e, t, n) {
	let r = e.createShader(t);
	return e.shaderSource(r, n), e.compileShader(r), r;
}
var vf = 37297, yf = 0;
function bf(e, t) {
	let n = e.split("\n"), r = [], i = Math.max(t - 6, 0), a = Math.min(t + 6, n.length);
	for (let e = i; e < a; e++) {
		let i = e + 1;
		r.push(`${i === t ? ">" : " "} ${i}: ${n[e]}`);
	}
	return r.join("\n");
}
var xf = /*@__PURE__*/ new Y();
function Sf(e) {
	X._getMatrix(xf, X.workingColorSpace, e);
	let t = `mat3( ${xf.elements.map((e) => e.toFixed(4))} )`;
	switch (X.getTransfer(e)) {
		case wa: return [t, "LinearTransferOETF"];
		case Ta: return [t, "sRGBTransferOETF"];
		default: return W("WebGLProgram: Unsupported color space: ", e), [t, "LinearTransferOETF"];
	}
}
function Cf(e, t, n) {
	let r = e.getShaderParameter(t, e.COMPILE_STATUS), i = (e.getShaderInfoLog(t) || "").trim();
	if (r && i === "") return "";
	let a = /ERROR: 0:(\d+)/.exec(i);
	if (a) {
		let r = parseInt(a[1]);
		return n.toUpperCase() + "\n\n" + i + "\n\n" + bf(e.getShaderSource(t), r);
	} else return i;
}
function wf(e, t) {
	let n = Sf(t);
	return [
		`vec4 ${e}( vec4 value ) {`,
		`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,
		"}"
	].join("\n");
}
var Tf = {
	1: "Linear",
	2: "Reinhard",
	3: "Cineon",
	4: "ACESFilmic",
	6: "AgX",
	7: "Neutral",
	5: "Custom"
};
function Ef(e, t) {
	let n = Tf[t];
	return n === void 0 ? (W("WebGLProgram: Unsupported toneMapping:", t), "vec3 " + e + "( vec3 color ) { return LinearToneMapping( color ); }") : "vec3 " + e + "( vec3 color ) { return " + n + "ToneMapping( color ); }";
}
var Df = /*@__PURE__*/ new J();
function Of() {
	return X.getLuminanceCoefficients(Df), [
		"float luminance( const in vec3 rgb ) {",
		`	const vec3 weights = vec3( ${Df.x.toFixed(4)}, ${Df.y.toFixed(4)}, ${Df.z.toFixed(4)} );`,
		"	return dot( weights, rgb );",
		"}"
	].join("\n");
}
function kf(e) {
	return [e.extensionClipCullDistance ? "#extension GL_ANGLE_clip_cull_distance : require" : "", e.extensionMultiDraw ? "#extension GL_ANGLE_multi_draw : require" : ""].filter(Mf).join("\n");
}
function Af(e) {
	let t = [];
	for (let n in e) {
		let r = e[n];
		r !== !1 && t.push("#define " + n + " " + r);
	}
	return t.join("\n");
}
function jf(e, t) {
	let n = {}, r = e.getProgramParameter(t, e.ACTIVE_ATTRIBUTES);
	for (let i = 0; i < r; i++) {
		let r = e.getActiveAttrib(t, i), a = r.name, o = 1;
		r.type === e.FLOAT_MAT2 && (o = 2), r.type === e.FLOAT_MAT3 && (o = 3), r.type === e.FLOAT_MAT4 && (o = 4), n[a] = {
			type: r.type,
			location: e.getAttribLocation(t, a),
			locationSize: o
		};
	}
	return n;
}
function Mf(e) {
	return e !== "";
}
function Nf(e, t) {
	let n = t.numSpotLightShadows + t.numSpotLightMaps - t.numSpotLightShadowsWithMaps;
	return e.replace(/NUM_SUN_LIGHTS/g, t.numSunLights).replace(/NUM_DIR_LIGHTS/g, t.numDirLights).replace(/NUM_SPOT_LIGHTS/g, t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g, t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g, n).replace(/NUM_RECT_AREA_LIGHTS/g, t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g, t.numPointLights).replace(/NUM_HEMI_LIGHTS/g, t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g, t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g, t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g, t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g, t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g, t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g, t.numLightProbeGrids);
}
function Pf(e, t) {
	return e.replace(/NUM_CLIPPING_PLANES/g, t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g, t.numClippingPlanes - t.numClipIntersection);
}
var Ff = /^[ \t]*#include +<([\w\d./]+)>/gm;
function If(e) {
	return e.replace(Ff, Lf);
}
function Lf(e, t) {
	let n = Q[t];
	if (n === void 0) throw Error("THREE.WebGLProgram: Can not resolve #include <" + t + ">");
	return If(n);
}
var Rf = /#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;
function zf(e) {
	return e.replace(Rf, Bf);
}
function Bf(e, t, n, r) {
	let i = "";
	for (let e = parseInt(t); e < parseInt(n); e++) i += r.replace(/\[\s*i\s*\]/g, "[ " + e + " ]").replace(/UNROLLED_LOOP_INDEX/g, e);
	return i;
}
function Vf(e) {
	let t = `precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;
	return e.precision === "highp" ? t += "\n#define HIGH_PRECISION" : e.precision === "mediump" ? t += "\n#define MEDIUM_PRECISION" : e.precision === "lowp" && (t += "\n#define LOW_PRECISION"), t;
}
var Hf = {
	1: "SHADOWMAP_TYPE_PCF",
	3: "SHADOWMAP_TYPE_VSM"
};
function Uf(e) {
	return Hf[e.shadowMapType] || "SHADOWMAP_TYPE_BASIC";
}
var Wf = { 302: "ENVMAP_MODE_REFRACTION" };
function Gf(e) {
	return e.envMap === !1 ? "ENVMAP_MODE_REFLECTION" : Wf[e.envMapMode] || "ENVMAP_MODE_REFLECTION";
}
var Kf = {
	0: "ENVMAP_BLENDING_MULTIPLY",
	1: "ENVMAP_BLENDING_MIX",
	2: "ENVMAP_BLENDING_ADD"
};
function qf(e) {
	return e.envMap === !1 ? "ENVMAP_BLENDING_NONE" : Kf[e.combine] || "ENVMAP_BLENDING_NONE";
}
function Jf(e, t, n, r) {
	let i = e.getContext(), a = n.defines, o = n.vertexShader, s = n.fragmentShader, c = Uf(n), l = n.envMapPMREM === !0 ? "ENVMAP_TYPE_PMREM" : "ENVMAP_TYPE_CUBE", u = Gf(n), d = qf(n), f = kf(n), p = Af(a), m = i.createProgram(), h, g, _ = n.glslVersion ? "#version " + n.glslVersion + "\n" : "";
	n.isRawShaderMaterial ? (h = [
		"#define SHADER_TYPE " + n.shaderType,
		"#define SHADER_NAME " + n.shaderName,
		p
	].filter(Mf).join("\n"), h.length > 0 && (h += "\n"), g = [
		"#define SHADER_TYPE " + n.shaderType,
		"#define SHADER_NAME " + n.shaderName,
		p
	].filter(Mf).join("\n"), g.length > 0 && (g += "\n")) : (h = [
		Vf(n),
		"#define SHADER_TYPE " + n.shaderType,
		"#define SHADER_NAME " + n.shaderName,
		p,
		n.extensionClipCullDistance ? "#define USE_CLIP_DISTANCE" : "",
		n.batching ? "#define USE_BATCHING" : "",
		n.batchingColor ? "#define USE_BATCHING_COLOR" : "",
		n.instancing ? "#define USE_INSTANCING" : "",
		n.instancingColor ? "#define USE_INSTANCING_COLOR" : "",
		n.instancingMorph ? "#define USE_INSTANCING_MORPH" : "",
		n.useFog && n.fog ? "#define USE_FOG" : "",
		n.useFog && n.fogExp2 ? "#define FOG_EXP2" : "",
		n.map ? "#define USE_MAP" : "",
		n.envMap ? "#define USE_ENVMAP" : "",
		n.envMap ? "#define " + u : "",
		n.lightMap ? "#define USE_LIGHTMAP" : "",
		n.aoMap ? "#define USE_AOMAP" : "",
		n.bumpMap ? "#define USE_BUMPMAP" : "",
		n.normalMap ? "#define USE_NORMALMAP" : "",
		n.normalMapObjectSpace ? "#define USE_NORMALMAP_OBJECTSPACE" : "",
		n.normalMapTangentSpace ? "#define USE_NORMALMAP_TANGENTSPACE" : "",
		n.displacementMap ? "#define USE_DISPLACEMENTMAP" : "",
		n.emissiveMap ? "#define USE_EMISSIVEMAP" : "",
		n.anisotropy ? "#define USE_ANISOTROPY" : "",
		n.anisotropyMap ? "#define USE_ANISOTROPYMAP" : "",
		n.clearcoatMap ? "#define USE_CLEARCOATMAP" : "",
		n.clearcoatRoughnessMap ? "#define USE_CLEARCOAT_ROUGHNESSMAP" : "",
		n.clearcoatNormalMap ? "#define USE_CLEARCOAT_NORMALMAP" : "",
		n.diffuseRoughnessMap ? "#define USE_DIFFUSE_ROUGHNESSMAP" : "",
		n.iridescenceMap ? "#define USE_IRIDESCENCEMAP" : "",
		n.iridescenceThicknessMap ? "#define USE_IRIDESCENCE_THICKNESSMAP" : "",
		n.specularMap ? "#define USE_SPECULARMAP" : "",
		n.specularColorMap ? "#define USE_SPECULAR_COLORMAP" : "",
		n.specularIntensityMap ? "#define USE_SPECULAR_INTENSITYMAP" : "",
		n.roughnessMap ? "#define USE_ROUGHNESSMAP" : "",
		n.metalnessMap ? "#define USE_METALNESSMAP" : "",
		n.alphaMap ? "#define USE_ALPHAMAP" : "",
		n.alphaHash ? "#define USE_ALPHAHASH" : "",
		n.transmission ? "#define USE_TRANSMISSION" : "",
		n.transmissionMap ? "#define USE_TRANSMISSIONMAP" : "",
		n.thicknessMap ? "#define USE_THICKNESSMAP" : "",
		n.sheenColorMap ? "#define USE_SHEEN_COLORMAP" : "",
		n.sheenRoughnessMap ? "#define USE_SHEEN_ROUGHNESSMAP" : "",
		n.mapUv ? "#define MAP_UV " + n.mapUv : "",
		n.alphaMapUv ? "#define ALPHAMAP_UV " + n.alphaMapUv : "",
		n.lightMapUv ? "#define LIGHTMAP_UV " + n.lightMapUv : "",
		n.aoMapUv ? "#define AOMAP_UV " + n.aoMapUv : "",
		n.emissiveMapUv ? "#define EMISSIVEMAP_UV " + n.emissiveMapUv : "",
		n.bumpMapUv ? "#define BUMPMAP_UV " + n.bumpMapUv : "",
		n.normalMapUv ? "#define NORMALMAP_UV " + n.normalMapUv : "",
		n.displacementMapUv ? "#define DISPLACEMENTMAP_UV " + n.displacementMapUv : "",
		n.metalnessMapUv ? "#define METALNESSMAP_UV " + n.metalnessMapUv : "",
		n.roughnessMapUv ? "#define ROUGHNESSMAP_UV " + n.roughnessMapUv : "",
		n.anisotropyMapUv ? "#define ANISOTROPYMAP_UV " + n.anisotropyMapUv : "",
		n.clearcoatMapUv ? "#define CLEARCOATMAP_UV " + n.clearcoatMapUv : "",
		n.clearcoatNormalMapUv ? "#define CLEARCOAT_NORMALMAP_UV " + n.clearcoatNormalMapUv : "",
		n.clearcoatRoughnessMapUv ? "#define CLEARCOAT_ROUGHNESSMAP_UV " + n.clearcoatRoughnessMapUv : "",
		n.diffuseRoughnessMapUv ? "#define DIFFUSE_ROUGHNESSMAP_UV " + n.diffuseRoughnessMapUv : "",
		n.iridescenceMapUv ? "#define IRIDESCENCEMAP_UV " + n.iridescenceMapUv : "",
		n.iridescenceThicknessMapUv ? "#define IRIDESCENCE_THICKNESSMAP_UV " + n.iridescenceThicknessMapUv : "",
		n.sheenColorMapUv ? "#define SHEEN_COLORMAP_UV " + n.sheenColorMapUv : "",
		n.sheenRoughnessMapUv ? "#define SHEEN_ROUGHNESSMAP_UV " + n.sheenRoughnessMapUv : "",
		n.specularMapUv ? "#define SPECULARMAP_UV " + n.specularMapUv : "",
		n.specularColorMapUv ? "#define SPECULAR_COLORMAP_UV " + n.specularColorMapUv : "",
		n.specularIntensityMapUv ? "#define SPECULAR_INTENSITYMAP_UV " + n.specularIntensityMapUv : "",
		n.transmissionMapUv ? "#define TRANSMISSIONMAP_UV " + n.transmissionMapUv : "",
		n.thicknessMapUv ? "#define THICKNESSMAP_UV " + n.thicknessMapUv : "",
		n.vertexTangents && n.flatShading === !1 ? "#define USE_TANGENT" : "",
		n.vertexNormals ? "#define HAS_NORMAL" : "",
		n.vertexColors ? "#define USE_COLOR" : "",
		n.vertexAlphas ? "#define USE_COLOR_ALPHA" : "",
		n.vertexUv1s ? "#define USE_UV1" : "",
		n.vertexUv2s ? "#define USE_UV2" : "",
		n.vertexUv3s ? "#define USE_UV3" : "",
		n.pointsUvs ? "#define USE_POINTS_UV" : "",
		n.flatShading ? "#define FLAT_SHADED" : "",
		n.skinning ? "#define USE_SKINNING" : "",
		n.morphTargets ? "#define USE_MORPHTARGETS" : "",
		n.morphNormals && n.flatShading === !1 ? "#define USE_MORPHNORMALS" : "",
		n.morphColors ? "#define USE_MORPHCOLORS" : "",
		n.morphTargetsCount > 0 ? "#define MORPHTARGETS_TEXTURE_STRIDE " + n.morphTextureStride : "",
		n.morphTargetsCount > 0 ? "#define MORPHTARGETS_COUNT " + n.morphTargetsCount : "",
		n.doubleSided ? "#define DOUBLE_SIDED" : "",
		n.flipSided ? "#define FLIP_SIDED" : "",
		n.shadowMapEnabled ? "#define USE_SHADOWMAP" : "",
		n.shadowMapEnabled ? "#define " + c : "",
		n.sizeAttenuation ? "#define USE_SIZEATTENUATION" : "",
		n.numLightProbes > 0 ? "#define USE_LIGHT_PROBES" : "",
		n.logarithmicDepthBuffer ? "#define USE_LOGARITHMIC_DEPTH_BUFFER" : "",
		n.reversedDepthBuffer ? "#define USE_REVERSED_DEPTH_BUFFER" : "",
		"uniform mat4 modelMatrix;",
		"uniform mat4 modelViewMatrix;",
		"uniform mat4 projectionMatrix;",
		"uniform mat4 viewMatrix;",
		"uniform mat3 normalMatrix;",
		"uniform vec3 cameraPosition;",
		"uniform bool isOrthographic;",
		"#ifdef USE_INSTANCING",
		"	attribute mat4 instanceMatrix;",
		"#endif",
		"#ifdef USE_INSTANCING_COLOR",
		"	attribute vec3 instanceColor;",
		"#endif",
		"#ifdef USE_INSTANCING_MORPH",
		"	uniform sampler2D morphTexture;",
		"#endif",
		"attribute vec3 position;",
		"attribute vec3 normal;",
		"attribute vec2 uv;",
		"#ifdef USE_UV1",
		"	attribute vec2 uv1;",
		"#endif",
		"#ifdef USE_UV2",
		"	attribute vec2 uv2;",
		"#endif",
		"#ifdef USE_UV3",
		"	attribute vec2 uv3;",
		"#endif",
		"#ifdef USE_TANGENT",
		"	attribute vec4 tangent;",
		"#endif",
		"#if defined( USE_COLOR_ALPHA )",
		"	attribute vec4 color;",
		"#elif defined( USE_COLOR )",
		"	attribute vec3 color;",
		"#endif",
		"#ifdef USE_SKINNING",
		"	attribute vec4 skinIndex;",
		"	attribute vec4 skinWeight;",
		"#endif",
		"\n"
	].filter(Mf).join("\n"), g = [
		Vf(n),
		"#define SHADER_TYPE " + n.shaderType,
		"#define SHADER_NAME " + n.shaderName,
		p,
		n.useFog && n.fog ? "#define USE_FOG" : "",
		n.useFog && n.fogExp2 ? "#define FOG_EXP2" : "",
		n.alphaToCoverage ? "#define ALPHA_TO_COVERAGE" : "",
		n.map ? "#define USE_MAP" : "",
		n.matcap ? "#define USE_MATCAP" : "",
		n.envMap ? "#define USE_ENVMAP" : "",
		n.envMap ? "#define " + l : "",
		n.envMap ? "#define " + u : "",
		n.envMap ? "#define " + d : "",
		n.envMapPMREM ? "#define ENVMAP_MAX_LOD " + n.envMapMaxLod + ".0" : "",
		n.envMapPMREM ? "#define ENVMAP_SIZE " + n.envMapSize + ".0" : "",
		n.lightMap ? "#define USE_LIGHTMAP" : "",
		n.aoMap ? "#define USE_AOMAP" : "",
		n.bumpMap ? "#define USE_BUMPMAP" : "",
		n.normalMap ? "#define USE_NORMALMAP" : "",
		n.normalMapObjectSpace ? "#define USE_NORMALMAP_OBJECTSPACE" : "",
		n.normalMapTangentSpace ? "#define USE_NORMALMAP_TANGENTSPACE" : "",
		n.packedNormalMap ? "#define USE_PACKED_NORMALMAP" : "",
		n.emissiveMap ? "#define USE_EMISSIVEMAP" : "",
		n.anisotropy ? "#define USE_ANISOTROPY" : "",
		n.anisotropyMap ? "#define USE_ANISOTROPYMAP" : "",
		n.clearcoat ? "#define USE_CLEARCOAT" : "",
		n.clearcoatMap ? "#define USE_CLEARCOATMAP" : "",
		n.clearcoatRoughnessMap ? "#define USE_CLEARCOAT_ROUGHNESSMAP" : "",
		n.clearcoatNormalMap ? "#define USE_CLEARCOAT_NORMALMAP" : "",
		n.diffuseRoughness ? "#define USE_DIFFUSE_ROUGHNESS" : "",
		n.diffuseRoughnessMap ? "#define USE_DIFFUSE_ROUGHNESSMAP" : "",
		n.dispersion ? "#define USE_DISPERSION" : "",
		n.retroreflection ? "#define USE_RETROREFLECTION" : "",
		n.iridescence ? "#define USE_IRIDESCENCE" : "",
		n.iridescenceMap ? "#define USE_IRIDESCENCEMAP" : "",
		n.iridescenceThicknessMap ? "#define USE_IRIDESCENCE_THICKNESSMAP" : "",
		n.specularMap ? "#define USE_SPECULARMAP" : "",
		n.specularColorMap ? "#define USE_SPECULAR_COLORMAP" : "",
		n.specularIntensityMap ? "#define USE_SPECULAR_INTENSITYMAP" : "",
		n.roughnessMap ? "#define USE_ROUGHNESSMAP" : "",
		n.metalnessMap ? "#define USE_METALNESSMAP" : "",
		n.alphaMap ? "#define USE_ALPHAMAP" : "",
		n.alphaTest ? "#define USE_ALPHATEST" : "",
		n.alphaHash ? "#define USE_ALPHAHASH" : "",
		n.sheen ? "#define USE_SHEEN" : "",
		n.sheenColorMap ? "#define USE_SHEEN_COLORMAP" : "",
		n.sheenRoughnessMap ? "#define USE_SHEEN_ROUGHNESSMAP" : "",
		n.transmission ? "#define USE_TRANSMISSION" : "",
		n.transmissionMap ? "#define USE_TRANSMISSIONMAP" : "",
		n.thicknessMap ? "#define USE_THICKNESSMAP" : "",
		n.vertexTangents && n.flatShading === !1 ? "#define USE_TANGENT" : "",
		n.vertexColors || n.instancingColor ? "#define USE_COLOR" : "",
		n.vertexAlphas || n.batchingColor ? "#define USE_COLOR_ALPHA" : "",
		n.vertexUv1s ? "#define USE_UV1" : "",
		n.vertexUv2s ? "#define USE_UV2" : "",
		n.vertexUv3s ? "#define USE_UV3" : "",
		n.pointsUvs ? "#define USE_POINTS_UV" : "",
		n.gradientMap ? "#define USE_GRADIENTMAP" : "",
		n.flatShading ? "#define FLAT_SHADED" : "",
		n.doubleSided ? "#define DOUBLE_SIDED" : "",
		n.flipSided ? "#define FLIP_SIDED" : "",
		n.shadowMapEnabled ? "#define USE_SHADOWMAP" : "",
		n.shadowMapEnabled ? "#define " + c : "",
		n.premultipliedAlpha ? "#define PREMULTIPLIED_ALPHA" : "",
		n.numLightProbes > 0 ? "#define USE_LIGHT_PROBES" : "",
		n.decodeVideoTexture ? "#define DECODE_VIDEO_TEXTURE" : "",
		n.decodeVideoTextureEmissive ? "#define DECODE_VIDEO_TEXTURE_EMISSIVE" : "",
		n.logarithmicDepthBuffer ? "#define USE_LOGARITHMIC_DEPTH_BUFFER" : "",
		n.reversedDepthBuffer ? "#define USE_REVERSED_DEPTH_BUFFER" : "",
		"uniform mat4 viewMatrix;",
		"uniform vec3 cameraPosition;",
		"uniform bool isOrthographic;",
		n.toneMapping === 0 ? "" : "#define TONE_MAPPING",
		n.toneMapping === 0 ? "" : Q.tonemapping_pars_fragment,
		n.toneMapping === 0 ? "" : Ef("toneMapping", n.toneMapping),
		n.dithering ? "#define DITHERING" : "",
		n.opaque ? "#define OPAQUE" : "",
		Q.colorspace_pars_fragment,
		wf("linearToOutputTexel", n.outputColorSpace),
		Of(),
		n.useDepthPacking ? "#define DEPTH_PACKING " + n.depthPacking : "",
		"\n"
	].filter(Mf).join("\n")), o = If(o), o = Nf(o, n), o = Pf(o, n), s = If(s), s = Nf(s, n), s = Pf(s, n), o = zf(o), s = zf(s), n.isRawShaderMaterial !== !0 && (_ = "#version 300 es\n", h = [
		f,
		"#define attribute in",
		"#define varying out",
		"#define texture2D texture"
	].join("\n") + "\n" + h, g = [
		"#define varying in",
		n.glslVersion === "300 es" ? "" : "layout(location = 0) out highp vec4 pc_fragColor;",
		n.glslVersion === "300 es" ? "" : "#define gl_FragColor pc_fragColor",
		"#define gl_FragDepthEXT gl_FragDepth",
		"#define texture2D texture",
		"#define textureCube texture",
		"#define texture2DProj textureProj",
		"#define texture2DLodEXT textureLod",
		"#define texture2DProjLodEXT textureProjLod",
		"#define textureCubeLodEXT textureLod",
		"#define texture2DGradEXT textureGrad",
		"#define texture2DProjGradEXT textureProjGrad",
		"#define textureCubeGradEXT textureGrad"
	].join("\n") + "\n" + g);
	let v = _ + h + o, y = _ + g + s, b = _f(i, i.VERTEX_SHADER, v), x = _f(i, i.FRAGMENT_SHADER, y);
	i.attachShader(m, b), i.attachShader(m, x), n.index0AttributeName === void 0 ? n.hasPositionAttribute === !0 && i.bindAttribLocation(m, 0, "position") : i.bindAttribLocation(m, 0, n.index0AttributeName), i.linkProgram(m);
	function S(t) {
		if (e.debug.checkShaderErrors) {
			let n = i.getProgramInfoLog(m) || "", r = i.getShaderInfoLog(b) || "", a = i.getShaderInfoLog(x) || "", o = n.trim(), s = r.trim(), c = a.trim(), l = !0, u = !0;
			if (i.getProgramParameter(m, i.LINK_STATUS) === !1) if (l = !1, typeof e.debug.onShaderError == "function") e.debug.onShaderError(i, m, b, x);
			else {
				let e = Cf(i, b, "vertex"), n = Cf(i, x, "fragment");
				G("WebGLProgram: Shader Error " + i.getError() + " - VALIDATE_STATUS " + i.getProgramParameter(m, i.VALIDATE_STATUS) + "\n\nMaterial Name: " + t.name + "\nMaterial Type: " + t.type + "\n\nProgram Info Log: " + o + "\n" + e + "\n" + n);
			}
			else o === "" ? (s === "" || c === "") && (u = !1) : W("WebGLProgram: Program Info Log:", o);
			u && (t.diagnostics = {
				runnable: l,
				programLog: o,
				vertexShader: {
					log: s,
					prefix: h
				},
				fragmentShader: {
					log: c,
					prefix: g
				}
			});
		}
		i.deleteShader(b), i.deleteShader(x), C = new gf(i, m), w = jf(i, m);
	}
	let C;
	this.getUniforms = function() {
		return C === void 0 && S(this), C;
	};
	let w;
	this.getAttributes = function() {
		return w === void 0 && S(this), w;
	};
	let T = n.rendererExtensionParallelShaderCompile === !1;
	return this.isReady = function() {
		return T === !1 && (T = i.getProgramParameter(m, vf)), T;
	}, this.destroy = function() {
		r.releaseStatesOfProgram(this), i.deleteProgram(m), this.program = void 0;
	}, this.type = n.shaderType, this.name = n.shaderName, this.id = yf++, this.cacheKey = t, this.usedTimes = 1, this.program = m, this.vertexShader = b, this.fragmentShader = x, this;
}
var Yf = 0, Xf = class {
	constructor() {
		this.shaderCache = /* @__PURE__ */ new Map(), this.materialCache = /* @__PURE__ */ new Map();
	}
	update(e, t, n) {
		let r = this._getShaderCacheForMaterial(e);
		return r.has(t) === !1 && (r.add(t), t.usedTimes++), r.has(n) === !1 && (r.add(n), n.usedTimes++), this;
	}
	remove(e) {
		let t = this.materialCache.get(e);
		for (let e of t) e.usedTimes--, e.usedTimes === 0 && this.shaderCache.delete(e.code);
		return this.materialCache.delete(e), this;
	}
	getVertexShaderStage(e) {
		return this._getShaderStage(e.vertexShader);
	}
	getFragmentShaderStage(e) {
		return this._getShaderStage(e.fragmentShader);
	}
	dispose() {
		this.shaderCache.clear(), this.materialCache.clear();
	}
	_getShaderCacheForMaterial(e) {
		let t = this.materialCache, n = t.get(e);
		return n === void 0 && (n = /* @__PURE__ */ new Set(), t.set(e, n)), n;
	}
	_getShaderStage(e) {
		let t = this.shaderCache, n = t.get(e);
		return n === void 0 && (n = new Zf(e), t.set(e, n)), n;
	}
}, Zf = class {
	constructor(e) {
		this.id = Yf++, this.code = e, this.usedTimes = 0;
	}
};
function Qf(e) {
	return e === 1030 || e === 37490 || e === 36285;
}
function $f(e, t, n, r, i, a) {
	let o = new No(), s = new Xf(), c = /* @__PURE__ */ new Set(), l = [], u = /* @__PURE__ */ new Map(), d = r.logarithmicDepthBuffer, f = {
		MeshDepthMaterial: "depth",
		MeshDistanceMaterial: "distance",
		MeshNormalMaterial: "normal",
		MeshBasicMaterial: "basic",
		MeshLambertMaterial: "lambert",
		MeshPhongMaterial: "phong",
		MeshToonMaterial: "toon",
		MeshStandardMaterial: "physical",
		MeshPhysicalMaterial: "physical",
		MeshMatcapMaterial: "matcap",
		LineBasicMaterial: "basic",
		LineDashedMaterial: "dashed",
		PointsMaterial: "points",
		ShadowMaterial: "shadow",
		SpriteMaterial: "sprite"
	};
	function p(e) {
		return c.add(e), e === 0 ? "uv" : `uv${e}`;
	}
	function m(i, o, l, u, m, h) {
		let g = u.fog, _ = m.geometry, v = i.isMeshStandardMaterial || i.isMeshLambertMaterial || i.isMeshPhongMaterial ? u.environment : null, y = i.isMeshStandardMaterial || i.isMeshLambertMaterial && !i.envMap || i.isMeshPhongMaterial && !i.envMap, b = t.get(i.envMap || v, y), x = f[i.type], S = r.precision;
		i.precision !== null && (S = r.getMaxPrecision(i.precision), S !== i.precision && W("WebGLProgram.getParameters:", i.precision, "not supported, using", S, "instead."));
		let C = _.morphAttributes.position || _.morphAttributes.normal || _.morphAttributes.color, w = C === void 0 ? 0 : C.length, T = 0;
		_.morphAttributes.position !== void 0 && (T = 1), _.morphAttributes.normal !== void 0 && (T = 2), _.morphAttributes.color !== void 0 && (T = 3);
		let E, D, O, k;
		if (x) {
			let e = Eu[x];
			E = e.vertexShader, D = e.fragmentShader;
		} else {
			E = i.vertexShader, D = i.fragmentShader;
			let e = s.getVertexShaderStage(i), t = s.getFragmentShaderStage(i);
			s.update(i, e, t), O = e.id, k = t.id;
		}
		let A = e.getRenderTarget(), j = e.state.buffers.depth.getReversed(), M = m.isInstancedMesh === !0, N = m.isBatchedMesh === !0, ee = !!i.map, P = !!i.matcap, F = !!b, te = F && b.isPMREMTexture === !0, I = !!i.aoMap, ne = !!i.lightMap, re = !!i.bumpMap && i.wireframe === !1, L = !!i.normalMap, ie = !!i.displacementMap, ae = !!i.emissiveMap, oe = !!i.metalnessMap, R = !!i.roughnessMap, z = i.anisotropy > 0, se = i.clearcoat > 0, ce = i.diffuseRoughness > 0, le = i.dispersion > 0, ue = i.retroreflectivity > 0, de = i.iridescence > 0, fe = i.sheen > 0, pe = i.transmission > 0, me = z && !!i.anisotropyMap, he = se && !!i.clearcoatMap, ge = se && !!i.clearcoatNormalMap, _e = se && !!i.clearcoatRoughnessMap, ve = ce && !!i.diffuseRoughnessMap, B = de && !!i.iridescenceMap, ye = de && !!i.iridescenceThicknessMap, be = fe && !!i.sheenColorMap, xe = fe && !!i.sheenRoughnessMap, V = !!i.specularMap, Se = !!i.specularColorMap, H = !!i.specularIntensityMap, U = pe && !!i.transmissionMap, Ce = pe && !!i.thicknessMap, we = !!i.gradientMap, Te = !!i.alphaMap, Ee = i.alphaTest > 0, De = !!i.alphaHash, Oe = !!i.extensions, ke = 0;
		i.toneMapped && (A === null || A.isXRRenderTarget === !0) && (ke = e.toneMapping);
		let Ae = te ? b.isCompressedCubeTexture ? b.image[0].mipmaps : b.mipmaps : null, je = {
			shaderID: x,
			shaderType: i.type,
			shaderName: i.name,
			vertexShader: E,
			fragmentShader: D,
			defines: i.defines,
			customVertexShaderID: O,
			customFragmentShaderID: k,
			isRawShaderMaterial: i.isRawShaderMaterial === !0,
			glslVersion: i.glslVersion,
			precision: S,
			batching: N,
			batchingColor: N && m._colorsTexture !== null,
			instancing: M,
			instancingColor: M && m.instanceColor !== null,
			instancingMorph: M && m.morphTexture !== null,
			outputColorSpace: A === null ? e.outputColorSpace : A.isXRRenderTarget === !0 ? A.texture.colorSpace : X.workingColorSpace,
			alphaToCoverage: !!i.alphaToCoverage,
			map: ee,
			matcap: P,
			envMap: F,
			envMapMode: F && b.mapping,
			envMapPMREM: te,
			envMapMaxLod: te ? Ae.length - 1 : null,
			envMapSize: te ? Ae[0].width : null,
			aoMap: I,
			lightMap: ne,
			bumpMap: re,
			normalMap: L,
			displacementMap: ie,
			emissiveMap: ae,
			normalMapObjectSpace: L && i.normalMapType === 1,
			normalMapTangentSpace: L && i.normalMapType === 0,
			packedNormalMap: L && i.normalMapType === 0 && Qf(i.normalMap.format),
			metalnessMap: oe,
			roughnessMap: R,
			anisotropy: z,
			anisotropyMap: me,
			clearcoat: se,
			clearcoatMap: he,
			clearcoatNormalMap: ge,
			clearcoatRoughnessMap: _e,
			diffuseRoughness: ce,
			diffuseRoughnessMap: ve,
			dispersion: le,
			retroreflection: ue,
			iridescence: de,
			iridescenceMap: B,
			iridescenceThicknessMap: ye,
			sheen: fe,
			sheenColorMap: be,
			sheenRoughnessMap: xe,
			specularMap: V,
			specularColorMap: Se,
			specularIntensityMap: H,
			transmission: pe,
			transmissionMap: U,
			thicknessMap: Ce,
			gradientMap: we,
			opaque: i.transparent === !1 && i.blending === 1 && i.alphaToCoverage === !1,
			alphaMap: Te,
			alphaTest: Ee,
			alphaHash: De,
			combine: i.combine,
			mapUv: ee && p(i.map.channel),
			aoMapUv: I && p(i.aoMap.channel),
			lightMapUv: ne && p(i.lightMap.channel),
			bumpMapUv: re && p(i.bumpMap.channel),
			normalMapUv: L && p(i.normalMap.channel),
			displacementMapUv: ie && p(i.displacementMap.channel),
			emissiveMapUv: ae && p(i.emissiveMap.channel),
			metalnessMapUv: oe && p(i.metalnessMap.channel),
			roughnessMapUv: R && p(i.roughnessMap.channel),
			anisotropyMapUv: me && p(i.anisotropyMap.channel),
			clearcoatMapUv: he && p(i.clearcoatMap.channel),
			clearcoatNormalMapUv: ge && p(i.clearcoatNormalMap.channel),
			clearcoatRoughnessMapUv: _e && p(i.clearcoatRoughnessMap.channel),
			diffuseRoughnessMapUv: ve && p(i.diffuseRoughnessMap.channel),
			iridescenceMapUv: B && p(i.iridescenceMap.channel),
			iridescenceThicknessMapUv: ye && p(i.iridescenceThicknessMap.channel),
			sheenColorMapUv: be && p(i.sheenColorMap.channel),
			sheenRoughnessMapUv: xe && p(i.sheenRoughnessMap.channel),
			specularMapUv: V && p(i.specularMap.channel),
			specularColorMapUv: Se && p(i.specularColorMap.channel),
			specularIntensityMapUv: H && p(i.specularIntensityMap.channel),
			transmissionMapUv: U && p(i.transmissionMap.channel),
			thicknessMapUv: Ce && p(i.thicknessMap.channel),
			alphaMapUv: Te && p(i.alphaMap.channel),
			vertexTangents: !!_.attributes.tangent && (L || z),
			vertexNormals: !!_.attributes.normal,
			vertexColors: i.vertexColors,
			vertexAlphas: i.vertexColors === !0 && !!_.attributes.color && _.attributes.color.itemSize === 4,
			pointsUvs: m.isPoints === !0 && !!_.attributes.uv && (ee || Te),
			fog: !!g,
			useFog: i.fog === !0,
			fogExp2: !!g && g.isFogExp2,
			flatShading: i.wireframe === !1 && (i.flatShading === !0 || _.attributes.normal === void 0 && L === !1 && (i.isMeshLambertMaterial || i.isMeshPhongMaterial || i.isMeshStandardMaterial || i.isMeshPhysicalMaterial)),
			sizeAttenuation: i.sizeAttenuation === !0,
			logarithmicDepthBuffer: d,
			reversedDepthBuffer: j,
			skinning: m.isSkinnedMesh === !0,
			hasPositionAttribute: _.attributes.position !== void 0,
			morphTargets: _.morphAttributes.position !== void 0,
			morphNormals: _.morphAttributes.normal !== void 0,
			morphColors: _.morphAttributes.color !== void 0,
			morphTargetsCount: w,
			morphTextureStride: T,
			numSunLights: o.sun.length,
			numDirLights: o.directional.length,
			numPointLights: o.point.length,
			numSpotLights: o.spot.length,
			numSpotLightMaps: o.spotLightMap.length,
			numRectAreaLights: o.rectArea.length,
			numHemiLights: o.hemi.length,
			numSunLightShadows: o.sunShadowMap.length,
			numDirLightShadows: o.directionalShadowMap.length,
			numPointLightShadows: o.pointShadowMap.length,
			numSpotLightShadows: o.spotShadowMap.length,
			numSpotLightShadowsWithMaps: o.numSpotLightShadowsWithMaps,
			numLightProbes: o.numLightProbes,
			numLightProbeGrids: h.filter((e) => e.texture !== null).length,
			numClippingPlanes: a.numPlanes,
			numClipIntersection: a.numIntersection,
			dithering: i.dithering,
			shadowMapEnabled: e.shadowMap.enabled && l.length > 0,
			shadowMapType: e.shadowMap.type,
			toneMapping: ke,
			decodeVideoTexture: ee && i.map.isVideoTexture === !0 && X.getTransfer(i.map.colorSpace) === "srgb",
			decodeVideoTextureEmissive: ae && i.emissiveMap.isVideoTexture === !0 && X.getTransfer(i.emissiveMap.colorSpace) === "srgb",
			premultipliedAlpha: i.premultipliedAlpha,
			doubleSided: i.side === 2,
			flipSided: i.side === 1,
			useDepthPacking: i.depthPacking >= 0,
			depthPacking: i.depthPacking || 0,
			index0AttributeName: i.index0AttributeName,
			extensionClipCullDistance: Oe && i.extensions.clipCullDistance === !0 && n.has("WEBGL_clip_cull_distance"),
			extensionMultiDraw: (Oe && i.extensions.multiDraw === !0 || N) && n.has("WEBGL_multi_draw"),
			rendererExtensionParallelShaderCompile: n.has("KHR_parallel_shader_compile"),
			customProgramCacheKey: i.customProgramCacheKey()
		};
		return je.vertexUv1s = c.has(1), je.vertexUv2s = c.has(2), je.vertexUv3s = c.has(3), c.clear(), je;
	}
	function h(t) {
		let n = [];
		if (t.shaderID ? n.push(t.shaderID) : (n.push(t.customVertexShaderID), n.push(t.customFragmentShaderID)), t.defines !== void 0) for (let e in t.defines) n.push(e), n.push(t.defines[e]);
		return t.isRawShaderMaterial === !1 && (g(n, t), _(n, t), n.push(e.outputColorSpace)), n.push(t.customProgramCacheKey), n.join();
	}
	function g(e, t) {
		e.push(t.precision), e.push(t.outputColorSpace), e.push(t.envMapMode), e.push(t.envMapPMREM), e.push(t.envMapMaxLod), e.push(t.envMapSize), e.push(t.mapUv), e.push(t.alphaMapUv), e.push(t.lightMapUv), e.push(t.aoMapUv), e.push(t.bumpMapUv), e.push(t.normalMapUv), e.push(t.displacementMapUv), e.push(t.emissiveMapUv), e.push(t.metalnessMapUv), e.push(t.roughnessMapUv), e.push(t.anisotropyMapUv), e.push(t.clearcoatMapUv), e.push(t.clearcoatNormalMapUv), e.push(t.clearcoatRoughnessMapUv), e.push(t.diffuseRoughnessMapUv), e.push(t.iridescenceMapUv), e.push(t.iridescenceThicknessMapUv), e.push(t.sheenColorMapUv), e.push(t.sheenRoughnessMapUv), e.push(t.specularMapUv), e.push(t.specularColorMapUv), e.push(t.specularIntensityMapUv), e.push(t.transmissionMapUv), e.push(t.thicknessMapUv), e.push(t.combine), e.push(t.fogExp2), e.push(t.sizeAttenuation), e.push(t.morphTargetsCount), e.push(t.numSunLights), e.push(t.numDirLights), e.push(t.numPointLights), e.push(t.numSpotLights), e.push(t.numSpotLightMaps), e.push(t.numHemiLights), e.push(t.numRectAreaLights), e.push(t.numSunLightShadows), e.push(t.numDirLightShadows), e.push(t.numPointLightShadows), e.push(t.numSpotLightShadows), e.push(t.numSpotLightShadowsWithMaps), e.push(t.numLightProbes), e.push(t.numLightProbeGrids), e.push(t.shadowMapType), e.push(t.toneMapping), e.push(t.numClippingPlanes), e.push(t.numClipIntersection), e.push(t.depthPacking);
	}
	function _(e, t) {
		o.disableAll(), t.instancing && o.enable(0), t.instancingColor && o.enable(1), t.instancingMorph && o.enable(2), t.matcap && o.enable(3), t.envMap && o.enable(4), t.normalMapObjectSpace && o.enable(5), t.normalMapTangentSpace && o.enable(6), t.clearcoat && o.enable(7), t.iridescence && o.enable(8), t.alphaTest && o.enable(9), t.vertexColors && o.enable(10), t.vertexAlphas && o.enable(11), t.vertexUv1s && o.enable(12), t.vertexUv2s && o.enable(13), t.vertexUv3s && o.enable(14), t.vertexTangents && o.enable(15), t.anisotropy && o.enable(16), t.alphaHash && o.enable(17), t.batching && o.enable(18), t.dispersion && o.enable(19), t.retroreflection && o.enable(24), t.diffuseRoughness && o.enable(25), t.batchingColor && o.enable(20), t.gradientMap && o.enable(21), t.packedNormalMap && o.enable(22), t.vertexNormals && o.enable(23), e.push(o.mask), o.disableAll(), t.fog && o.enable(0), t.useFog && o.enable(1), t.flatShading && o.enable(2), t.logarithmicDepthBuffer && o.enable(3), t.reversedDepthBuffer && o.enable(4), t.skinning && o.enable(5), t.morphTargets && o.enable(6), t.morphNormals && o.enable(7), t.morphColors && o.enable(8), t.premultipliedAlpha && o.enable(9), t.shadowMapEnabled && o.enable(10), t.doubleSided && o.enable(11), t.flipSided && o.enable(12), t.useDepthPacking && o.enable(13), t.dithering && o.enable(14), t.transmission && o.enable(15), t.sheen && o.enable(16), t.opaque && o.enable(17), t.pointsUvs && o.enable(18), t.decodeVideoTexture && o.enable(19), t.decodeVideoTextureEmissive && o.enable(20), t.alphaToCoverage && o.enable(21), t.numLightProbeGrids > 0 && o.enable(22), t.hasPositionAttribute && o.enable(23), e.push(o.mask);
	}
	function v(e) {
		let t = f[e.type], n;
		if (t) {
			let e = Eu[t];
			n = vl.clone(e.uniforms);
		} else n = e.uniforms;
		return n;
	}
	function y(t, n) {
		let r = u.get(n);
		return r === void 0 ? (r = new Jf(e, n, t, i), l.push(r), u.set(n, r)) : ++r.usedTimes, r;
	}
	function b(e) {
		if (--e.usedTimes === 0) {
			let t = l.indexOf(e);
			l[t] = l[l.length - 1], l.pop(), u.delete(e.cacheKey), e.destroy();
		}
	}
	function x(e) {
		s.remove(e);
	}
	function S() {
		s.dispose();
	}
	return {
		getParameters: m,
		getProgramCacheKey: h,
		getUniforms: v,
		acquireProgram: y,
		releaseProgram: b,
		releaseShaderCache: x,
		programs: l,
		dispose: S
	};
}
function ep() {
	let e = /* @__PURE__ */ new WeakMap();
	function t(t) {
		return e.has(t);
	}
	function n(t) {
		let n = e.get(t);
		return n === void 0 && (n = {}, e.set(t, n)), n;
	}
	function r(t) {
		e.delete(t);
	}
	function i(t, n, r) {
		e.get(t)[n] = r;
	}
	function a() {
		e = /* @__PURE__ */ new WeakMap();
	}
	return {
		has: t,
		get: n,
		remove: r,
		update: i,
		dispose: a
	};
}
function tp(e, t) {
	return e.groupOrder === t.groupOrder ? e.renderOrder === t.renderOrder ? e.material.id === t.material.id ? e.materialVariant === t.materialVariant ? e.z === t.z ? e.id - t.id : e.z - t.z : e.materialVariant - t.materialVariant : e.material.id - t.material.id : e.renderOrder - t.renderOrder : e.groupOrder - t.groupOrder;
}
function np(e, t) {
	return e.groupOrder === t.groupOrder ? e.renderOrder === t.renderOrder ? e.z === t.z ? e.id - t.id : t.z - e.z : e.renderOrder - t.renderOrder : e.groupOrder - t.groupOrder;
}
function rp() {
	let e = [], t = 0, n = [], r = [], i = [];
	function a() {
		t = 0, n.length = 0, r.length = 0, i.length = 0;
	}
	function o(e) {
		let t = 0;
		return e.isInstancedMesh && (t += 2), e.isSkinnedMesh && (t += 1), t;
	}
	function s(n, r, i, a, s, c) {
		let l = e[t];
		return l === void 0 ? (l = {
			id: n.id,
			object: n,
			geometry: r,
			material: i,
			materialVariant: o(n),
			groupOrder: a,
			renderOrder: n.renderOrder,
			z: s,
			group: c
		}, e[t] = l) : (l.id = n.id, l.object = n, l.geometry = r, l.material = i, l.materialVariant = o(n), l.groupOrder = a, l.renderOrder = n.renderOrder, l.z = s, l.group = c), t++, l;
	}
	function c(e, t, a, o, c, l, u) {
		u.reversedDepth === !0 && (c = -c);
		let d = s(e, t, a, o, c, l);
		a.transmission > 0 ? r.push(d) : a.transparent === !0 ? i.push(d) : n.push(d);
	}
	function l(e, t, a, o, c, l) {
		let u = s(e, t, a, o, c, l);
		a.transmission > 0 ? r.unshift(u) : a.transparent === !0 ? i.unshift(u) : n.unshift(u);
	}
	function u(e, t) {
		n.length > 1 && n.sort(e || tp), r.length > 1 && r.sort(t || np), i.length > 1 && i.sort(t || np);
	}
	function d() {
		for (let n = t, r = e.length; n < r; n++) {
			let t = e[n];
			if (t.id === null) break;
			t.id = null, t.object = null, t.geometry = null, t.material = null, t.group = null;
		}
	}
	return {
		opaque: n,
		transmissive: r,
		transparent: i,
		init: a,
		push: c,
		unshift: l,
		finish: d,
		sort: u
	};
}
function ip() {
	let e = /* @__PURE__ */ new WeakMap();
	function t(t, n) {
		let r = e.get(t), i;
		return r === void 0 ? (i = new rp(), e.set(t, [i])) : n >= r.length ? (i = new rp(), r.push(i)) : i = r[n], i;
	}
	function n() {
		e = /* @__PURE__ */ new WeakMap();
	}
	return {
		get: t,
		dispose: n
	};
}
function ap() {
	let e = {};
	return { get: function(t) {
		if (e[t.id] !== void 0) return e[t.id];
		let n;
		switch (t.type) {
			case "SunLight":
			case "DirectionalLight":
				n = {
					direction: new J(),
					color: new Z()
				};
				break;
			case "SpotLight":
				n = {
					position: new J(),
					direction: new J(),
					color: new Z(),
					distance: 0,
					coneCos: 0,
					penumbraCos: 0,
					decay: 0
				};
				break;
			case "PointLight":
				n = {
					position: new J(),
					color: new Z(),
					distance: 0,
					decay: 0
				};
				break;
			case "HemisphereLight":
				n = {
					direction: new J(),
					skyColor: new Z(),
					groundColor: new Z()
				};
				break;
			case "RectAreaLight":
				n = {
					color: new Z(),
					position: new J(),
					halfWidth: new J(),
					halfHeight: new J()
				};
				break;
		}
		return e[t.id] = n, n;
	} };
}
function op() {
	let e = {};
	return { get: function(t) {
		if (e[t.id] !== void 0) return e[t.id];
		let n;
		switch (t.type) {
			case "SunLight":
			case "DirectionalLight":
				n = {
					shadowIntensity: 1,
					shadowBias: 0,
					shadowNormalBias: 0,
					shadowRadius: 1,
					shadowMapSize: new q()
				};
				break;
			case "SpotLight":
				n = {
					shadowIntensity: 1,
					shadowBias: 0,
					shadowNormalBias: 0,
					shadowRadius: 1,
					shadowMapSize: new q()
				};
				break;
			case "PointLight":
				n = {
					shadowIntensity: 1,
					shadowBias: 0,
					shadowNormalBias: 0,
					shadowRadius: 1,
					shadowMapSize: new q(),
					shadowCameraNear: 1,
					shadowCameraFar: 1e3
				};
				break;
		}
		return e[t.id] = n, n;
	} };
}
var sp = 0;
function cp(e, t) {
	return (t.castShadow ? 2 : 0) - (e.castShadow ? 2 : 0) + +!!t.map - !!e.map;
}
function lp(e) {
	let t = new ap(), n = op(), r = {
		version: 0,
		hash: {
			sunLength: -1,
			directionalLength: -1,
			pointLength: -1,
			spotLength: -1,
			rectAreaLength: -1,
			hemiLength: -1,
			numSunShadows: -1,
			numDirectionalShadows: -1,
			numPointShadows: -1,
			numSpotShadows: -1,
			numSpotMaps: -1,
			numLightProbes: -1
		},
		ambient: [
			0,
			0,
			0
		],
		probe: [],
		sun: [],
		sunShadow: [],
		sunShadowMap: [],
		sunShadowMatrix: [],
		sunShadowCascade: [],
		directional: [],
		directionalShadow: [],
		directionalShadowMap: [],
		directionalShadowMatrix: [],
		spot: [],
		spotLightMap: [],
		spotShadow: [],
		spotShadowMap: [],
		spotLightMatrix: [],
		rectArea: [],
		rectAreaLTC1: null,
		rectAreaLTC2: null,
		point: [],
		pointShadow: [],
		pointShadowMap: [],
		pointShadowMatrix: [],
		hemi: [],
		numSpotLightShadowsWithMaps: 0,
		numLightProbes: 0
	};
	for (let e = 0; e < 9; e++) r.probe.push(new J());
	let i = new J(), a = new So(), o = new So();
	function s(i) {
		let a = 0, o = 0, s = 0;
		for (let e = 0; e < 9; e++) r.probe[e].set(0, 0, 0);
		let c = 0, l = 0, u = 0, d = 0, f = 0, p = 0, m = 0, h = 0, g = 0, _ = 0, v = 0, y = 0, b = 0, x = 0;
		i.sort(cp);
		for (let e = 0, S = i.length; e < S; e++) {
			let S = i[e], C = S.color, w = S.intensity, T = S.distance, E = null;
			if (S.shadow && S.shadow.map && (E = S.shadow.map.texture.format === 1030 ? S.shadow.map.texture : S.shadow.map.depthTexture || S.shadow.map.texture), S.isAmbientLight) a += C.r * w, o += C.g * w, s += C.b * w;
			else if (S.isLightProbe) {
				for (let e = 0; e < 9; e++) r.probe[e].addScaledVector(S.sh.coefficients[e], w);
				x++;
			} else if (S.isSunLight) {
				let e = t.get(S);
				if (e.color.copy(S.color).multiplyScalar(S.intensity), S.castShadow) {
					let e = S.shadow, t = n.get(S);
					t.shadowIntensity = e.intensity, t.shadowBias = e.bias, t.shadowNormalBias = e.normalBias, t.shadowRadius = e.radius, t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()), r.sunShadow[l] = t, r.sunShadowMap[l] = E;
					let i = e.getViewportCount();
					for (let t = 0; t < i; t++) r.sunShadowMatrix[u + t] = e.getMatrix(t), r.sunShadowCascade[u + t] = e._cascadeData[t];
					u += i, l++;
				}
				r.sun[c] = e, c++;
			} else if (S.isDirectionalLight) {
				let e = t.get(S);
				if (e.color.copy(S.color).multiplyScalar(S.intensity), S.castShadow) {
					let e = S.shadow, t = n.get(S);
					t.shadowIntensity = e.intensity, t.shadowBias = e.bias, t.shadowNormalBias = e.normalBias, t.shadowRadius = e.radius, t.shadowMapSize = e.mapSize, r.directionalShadow[d] = t, r.directionalShadowMap[d] = E, r.directionalShadowMatrix[d] = S.shadow.matrix, g++;
				}
				r.directional[d] = e, d++;
			} else if (S.isSpotLight) {
				let e = t.get(S);
				e.position.setFromMatrixPosition(S.matrixWorld), e.color.copy(C).multiplyScalar(w), e.distance = T, e.coneCos = Math.cos(S.angle), e.penumbraCos = Math.cos(S.angle * (1 - S.penumbra)), e.decay = S.decay, r.spot[p] = e;
				let i = S.shadow;
				if (S.map && (r.spotLightMap[y] = S.map, y++, i.updateMatrices(S), S.castShadow && b++), r.spotLightMatrix[p] = i.matrix, S.castShadow) {
					let e = n.get(S);
					e.shadowIntensity = i.intensity, e.shadowBias = i.bias, e.shadowNormalBias = i.normalBias, e.shadowRadius = i.radius, e.shadowMapSize = i.mapSize, r.spotShadow[p] = e, r.spotShadowMap[p] = E, v++;
				}
				p++;
			} else if (S.isRectAreaLight) {
				let e = t.get(S);
				e.color.copy(C).multiplyScalar(w), e.halfWidth.set(S.width * .5, 0, 0), e.halfHeight.set(0, S.height * .5, 0), r.rectArea[m] = e, m++;
			} else if (S.isPointLight) {
				let e = t.get(S);
				if (e.color.copy(S.color).multiplyScalar(S.intensity), e.distance = S.distance, e.decay = S.decay, S.castShadow) {
					let e = S.shadow, t = n.get(S);
					t.shadowIntensity = e.intensity, t.shadowBias = e.bias, t.shadowNormalBias = e.normalBias, t.shadowRadius = e.radius, t.shadowMapSize = e.mapSize, t.shadowCameraNear = e.camera.near, t.shadowCameraFar = e.camera.far, r.pointShadow[f] = t, r.pointShadowMap[f] = E, r.pointShadowMatrix[f] = S.shadow.matrix, _++;
				}
				r.point[f] = e, f++;
			} else if (S.isHemisphereLight) {
				let e = t.get(S);
				e.skyColor.copy(S.color).multiplyScalar(w), e.groundColor.copy(S.groundColor).multiplyScalar(w), r.hemi[h] = e, h++;
			}
		}
		m > 0 && (e.has("OES_texture_float_linear") === !0 ? (r.rectAreaLTC1 = $.LTC_FLOAT_1, r.rectAreaLTC2 = $.LTC_FLOAT_2) : (r.rectAreaLTC1 = $.LTC_HALF_1, r.rectAreaLTC2 = $.LTC_HALF_2)), r.ambient[0] = a, r.ambient[1] = o, r.ambient[2] = s;
		let S = r.hash;
		(S.sunLength !== c || S.directionalLength !== d || S.pointLength !== f || S.spotLength !== p || S.rectAreaLength !== m || S.hemiLength !== h || S.numSunShadows !== l || S.numDirectionalShadows !== g || S.numPointShadows !== _ || S.numSpotShadows !== v || S.numSpotMaps !== y || S.numLightProbes !== x) && (r.sun.length = c, r.directional.length = d, r.spot.length = p, r.rectArea.length = m, r.point.length = f, r.hemi.length = h, r.sunShadow.length = l, r.sunShadowMap.length = l, r.sunShadowMatrix.length = u, r.sunShadowCascade.length = u, r.directionalShadow.length = g, r.directionalShadowMap.length = g, r.directionalShadowMatrix.length = g, r.pointShadow.length = _, r.pointShadowMap.length = _, r.pointShadowMatrix.length = _, r.spotShadow.length = v, r.spotShadowMap.length = v, r.spotLightMatrix.length = v + y - b, r.spotLightMap.length = y, r.numSpotLightShadowsWithMaps = b, r.numLightProbes = x, S.sunLength = c, S.directionalLength = d, S.pointLength = f, S.spotLength = p, S.rectAreaLength = m, S.hemiLength = h, S.numSunShadows = l, S.numDirectionalShadows = g, S.numPointShadows = _, S.numSpotShadows = v, S.numSpotMaps = y, S.numLightProbes = x, r.version = sp++);
	}
	function c(e, t) {
		let n = 0, s = 0, c = 0, l = 0, u = 0, d = 0, f = t.matrixWorldInverse;
		for (let t = 0, p = e.length; t < p; t++) {
			let p = e[t];
			if (p.isSunLight) {
				let e = r.sun[n];
				e.direction.setFromMatrixPosition(p.matrixWorld), e.direction.transformDirection(f), n++;
			} else if (p.isDirectionalLight) {
				let e = r.directional[s];
				e.direction.setFromMatrixPosition(p.matrixWorld), i.setFromMatrixPosition(p.target.matrixWorld), e.direction.sub(i), e.direction.transformDirection(f), s++;
			} else if (p.isSpotLight) {
				let e = r.spot[l];
				e.position.setFromMatrixPosition(p.matrixWorld), e.position.applyMatrix4(f), e.direction.setFromMatrixPosition(p.matrixWorld), i.setFromMatrixPosition(p.target.matrixWorld), e.direction.sub(i), e.direction.transformDirection(f), l++;
			} else if (p.isRectAreaLight) {
				let e = r.rectArea[u];
				e.position.setFromMatrixPosition(p.matrixWorld), e.position.applyMatrix4(f), o.identity(), a.copy(p.matrixWorld), a.premultiply(f), o.extractRotation(a), e.halfWidth.set(p.width * .5, 0, 0), e.halfHeight.set(0, p.height * .5, 0), e.halfWidth.applyMatrix4(o), e.halfHeight.applyMatrix4(o), u++;
			} else if (p.isPointLight) {
				let e = r.point[c];
				e.position.setFromMatrixPosition(p.matrixWorld), e.position.applyMatrix4(f), c++;
			} else if (p.isHemisphereLight) {
				let e = r.hemi[d];
				e.direction.setFromMatrixPosition(p.matrixWorld), e.direction.transformDirection(f), d++;
			}
		}
	}
	return {
		setup: s,
		setupView: c,
		state: r
	};
}
function up(e) {
	let t = new lp(e), n = [], r = [], i = [];
	function a(e) {
		u.camera = e, n.length = 0, r.length = 0, i.length = 0;
	}
	function o(e) {
		e.isLightProbeGrid ? i.push(e) : n.push(e);
	}
	function s(e) {
		r.push(e);
	}
	function c() {
		t.setup(n), i.sort((e, t) => e.priority - t.priority || e.id - t.id);
	}
	function l(e) {
		t.setupView(n, e);
	}
	let u = {
		lightsArray: n,
		shadowsArray: r,
		lightProbeGridArray: i,
		camera: null,
		lights: t,
		transmissionRenderTarget: {},
		textureUnits: 0
	};
	return {
		init: a,
		state: u,
		setupLights: c,
		setupLightsView: l,
		pushLight: o,
		pushShadow: s
	};
}
function dp(e) {
	let t = /* @__PURE__ */ new WeakMap();
	function n(n, r = 0) {
		let i = t.get(n), a;
		return i === void 0 ? (a = new up(e), t.set(n, [a])) : r >= i.length ? (a = new up(e), i.push(a)) : a = i[r], a;
	}
	function r() {
		t = /* @__PURE__ */ new WeakMap();
	}
	return {
		get: n,
		dispose: r
	};
}
var fp = "void main() {\n	gl_Position = vec4( position, 1.0 );\n}", pp = "uniform sampler2D shadow_pass;\nuniform vec2 resolution;\nuniform float radius;\nvoid main() {\n	const float samples = float( VSM_SAMPLES );\n	float mean = 0.0;\n	float squared_mean = 0.0;\n	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );\n	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;\n	for ( float i = 0.0; i < samples; i ++ ) {\n		float uvOffset = uvStart + i * uvStride;\n		#ifdef HORIZONTAL_PASS\n			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;\n			mean += distribution.x;\n			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;\n		#else\n			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;\n			mean += depth;\n			squared_mean += depth * depth;\n		#endif\n	}\n	mean = mean / samples;\n	squared_mean = squared_mean / samples;\n	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );\n	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );\n}", mp = [
	/*@__PURE__*/ new J(1, 0, 0),
	/*@__PURE__*/ new J(-1, 0, 0),
	/*@__PURE__*/ new J(0, 1, 0),
	/*@__PURE__*/ new J(0, -1, 0),
	/*@__PURE__*/ new J(0, 0, 1),
	/*@__PURE__*/ new J(0, 0, -1)
], hp = [
	/*@__PURE__*/ new J(0, -1, 0),
	/*@__PURE__*/ new J(0, -1, 0),
	/*@__PURE__*/ new J(0, 0, 1),
	/*@__PURE__*/ new J(0, 0, -1),
	/*@__PURE__*/ new J(0, -1, 0),
	/*@__PURE__*/ new J(0, -1, 0)
], gp = /*@__PURE__*/ new So(), _p = /*@__PURE__*/ new J(), vp = /*@__PURE__*/ new J();
function yp(e, t, n) {
	let r = new il(), i = new q(), a = new q(), o = new _o(), s = new Cl(), c = new wl(), l = {}, u = n.maxTextureSize, d = {
		0: 1,
		1: 0,
		2: 2
	}, f = new xl({
		defines: { VSM_SAMPLES: 8 },
		uniforms: {
			shadow_pass: { value: null },
			resolution: { value: new q() },
			radius: { value: 4 }
		},
		vertexShader: fp,
		fragmentShader: pp
	}), p = f.clone();
	p.defines.HORIZONTAL_PASS = 1;
	let m = new Qs();
	m.setAttribute("position", new Ls(new Float32Array([
		-1,
		-1,
		.5,
		3,
		-1,
		.5,
		-1,
		3,
		.5
	]), 3));
	let h = new Hc(m, f), g = this;
	this.enabled = !1, this.autoUpdate = !0, this.needsUpdate = !1, this.type = 1;
	let _ = this.type;
	this.render = function(t, n, s) {
		if (g.enabled === !1 || g.autoUpdate === !1 && g.needsUpdate === !1 || t.length === 0) return;
		this.type === 2 && (W("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."), this.type = 1);
		let c = e.getRenderTarget(), l = e.getActiveCubeFace(), d = e.getActiveMipmapLevel(), f = e.state;
		f.setBlending(0), f.buffers.depth.getReversed() === !0 ? f.buffers.color.setClear(0, 0, 0, 0) : f.buffers.color.setClear(1, 1, 1, 1), f.buffers.depth.setTest(!0), f.setScissorTest(!1);
		let p = _ !== this.type;
		p && n.traverse(function(e) {
			e.material && (Array.isArray(e.material) ? e.material.forEach((e) => e.needsUpdate = !0) : e.material.needsUpdate = !0);
		});
		for (let c = 0, l = t.length; c < l; c++) {
			let l = t[c], d = l.shadow;
			if (d === void 0) {
				W("WebGLShadowMap:", l, "has no shadow.");
				continue;
			}
			if (d.autoUpdate === !1 && d.needsUpdate === !1) continue;
			i.copy(d.mapSize);
			let m = d.getFrameExtents();
			i.multiply(m), a.copy(d.mapSize), (i.x > u || i.y > u) && (i.x > u && (a.x = Math.floor(u / m.x), i.x = a.x * m.x, d.mapSize.x = a.x), i.y > u && (a.y = Math.floor(u / m.y), i.y = a.y * m.y, d.mapSize.y = a.y));
			let h = e.state.buffers.depth.getReversed();
			if (d.camera._reversedDepth = h, d.map === null || p === !0) {
				if (d.map !== null && (d.map.depthTexture !== null && (d.map.depthTexture.dispose(), d.map.depthTexture = null), d.map.dispose()), this.type === 3) {
					if (l.isPointLight) {
						W("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");
						continue;
					}
					d.map = new yo(i.x, i.y, {
						format: ki,
						type: gi,
						minFilter: oi,
						magFilter: oi,
						generateMipmaps: !1
					}), d.map.texture.name = l.name + ".shadowMap", d.map.depthTexture = new cl(i.x, i.y, hi), d.map.depthTexture.name = l.name + ".shadowMapDepth", d.map.depthTexture.format = Ti, d.map.depthTexture.compareFunction = null, d.map.depthTexture.minFilter = ri, d.map.depthTexture.magFilter = ri;
				} else l.isPointLight ? (d.map = new Fu(i.x), d.map.depthTexture = new ll(i.x, mi)) : (d.map = new yo(i.x, i.y), d.map.depthTexture = new cl(i.x, i.y, mi)), d.map.depthTexture.name = l.name + ".shadowMap", d.map.depthTexture.format = Ti, this.type === 1 ? (d.map.depthTexture.compareFunction = h ? 518 : 515, d.map.depthTexture.minFilter = oi, d.map.depthTexture.magFilter = oi) : (d.map.depthTexture.compareFunction = null, d.map.depthTexture.minFilter = ri, d.map.depthTexture.magFilter = ri);
				d.camera.updateProjectionMatrix();
			}
			d.map.isWebGLCubeRenderTarget !== !0 && (d.map.width !== i.x || d.map.height !== i.y) && d.map.setSize(i.x, i.y);
			let g = d.map.isWebGLCubeRenderTarget ? 6 : d.getViewportCount();
			l.isPointLight !== !0 && d.updateMatrices(l, s);
			let _ = d.camera.layers.mask & 4294967294 ? d.camera.layers : s.layers;
			for (let t = 0; t < g; t++) {
				let i = d.getCamera(t);
				if (l.isPointLight) {
					let e = d.camera, n = d.matrix, r = l.distance || e.far;
					r !== e.far && (e.far = r, e.updateProjectionMatrix()), _p.setFromMatrixPosition(l.matrixWorld), e.position.copy(_p), vp.copy(e.position), vp.add(mp[t]), e.up.copy(hp[t]), e.lookAt(vp), e.updateMatrixWorld(), n.makeTranslation(-_p.x, -_p.y, -_p.z), gp.multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse), d._frustum.setFromProjectionMatrix(gp, e.coordinateSystem, e.reversedDepth);
				}
				if (d.map.isWebGLCubeRenderTarget) e.setRenderTarget(d.map, t), e.clear();
				else {
					t === 0 && (e.setRenderTarget(d.map), e.clear());
					let n = d.getViewport(t);
					o.set(a.x * n.x, a.y * n.y, a.x * n.z, a.y * n.w), f.viewport(o);
				}
				r = d.getFrustum(t), b(n, s, i, l, _, this.type);
			}
			d.isPointLightShadow !== !0 && this.type === 3 && v(d, s), d.needsUpdate = !1;
		}
		_ = this.type, g.needsUpdate = !1, e.setRenderTarget(c, l, d);
	};
	function v(n, r) {
		let a = t.update(h);
		f.defines.VSM_SAMPLES !== n.blurSamples && (f.defines.VSM_SAMPLES = n.blurSamples, p.defines.VSM_SAMPLES = n.blurSamples, f.needsUpdate = !0, p.needsUpdate = !0), n.mapPass === null ? n.mapPass = new yo(i.x, i.y, {
			format: ki,
			type: gi
		}) : (n.mapPass.width !== n.map.width || n.mapPass.height !== n.map.height) && n.mapPass.setSize(n.map.width, n.map.height), f.uniforms.shadow_pass.value = n.map.depthTexture, f.uniforms.resolution.value.set(n.map.width, n.map.height), f.uniforms.radius.value = n.radius, e.setRenderTarget(n.mapPass), e.clear(), e.renderBufferDirect(r, null, a, f, h, null), p.uniforms.shadow_pass.value = n.mapPass.texture, p.uniforms.resolution.value.set(n.map.width, n.map.height), p.uniforms.radius.value = n.radius, e.setRenderTarget(n.map), e.clear(), e.renderBufferDirect(r, null, a, p, h, null);
	}
	function y(t, n, r, i) {
		let a = null, o = r.isPointLight === !0 ? t.customDistanceMaterial : t.customDepthMaterial;
		if (o !== void 0) a = o;
		else if (a = r.isPointLight === !0 ? c : s, e.localClippingEnabled && n.clipShadows === !0 && Array.isArray(n.clippingPlanes) && n.clippingPlanes.length !== 0 || n.displacementMap && n.displacementScale !== 0 || n.alphaMap && n.alphaTest > 0 || n.map && n.alphaTest > 0 || n.alphaToCoverage === !0) {
			let e = a.uuid, t = n.uuid, r = l[e];
			r === void 0 && (r = {}, l[e] = r);
			let i = r[t];
			i === void 0 && (i = a.clone(), r[t] = i, n.addEventListener("dispose", x)), a = i;
		}
		if (a.visible = n.visible, a.wireframe = n.wireframe, i === 3 ? a.side = n.shadowSide === null ? n.side : n.shadowSide : a.side = n.shadowSide === null ? d[n.side] : n.shadowSide, a.alphaMap = n.alphaMap, a.alphaTest = n.alphaToCoverage === !0 ? .5 : n.alphaTest, a.map = n.map, a.clipShadows = n.clipShadows, a.clippingPlanes = n.clippingPlanes, a.clipIntersection = n.clipIntersection, a.displacementMap = n.displacementMap, a.displacementScale = n.displacementScale, a.displacementBias = n.displacementBias, a.wireframeLinewidth = n.wireframeLinewidth, a.linewidth = n.linewidth, r.isPointLight === !0 && a.isMeshDistanceMaterial === !0) {
			let t = e.properties.get(a);
			t.light = r;
		}
		return a;
	}
	function b(n, i, a, o, s, c) {
		if (n.visible === !1) return;
		if (n.layers.test(s) && (n.isMesh || n.isLine || n.isPoints) && (n.castShadow || n.receiveShadow && c === 3) && (!n.frustumCulled || n.intersectsFrustum(r))) {
			n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse, n.matrixWorld);
			let r = t.update(n), s = n.material;
			if (Array.isArray(s)) {
				let t = r.groups;
				for (let l = 0, u = t.length; l < u; l++) {
					let u = t[l], d = s[u.materialIndex];
					if (d && d.visible) {
						let t = y(n, d, o, c);
						n.onBeforeShadow(e, n, i, a, r, t, u), e.renderBufferDirect(a, null, r, t, n, u), n.onAfterShadow(e, n, i, a, r, t, u);
					}
				}
			} else if (s.visible) {
				let t = y(n, s, o, c);
				n.onBeforeShadow(e, n, i, a, r, t, null), e.renderBufferDirect(a, null, r, t, n, null), n.onAfterShadow(e, n, i, a, r, t, null);
			}
		}
		let l = n.children;
		for (let e = 0, t = l.length; e < t; e++) b(l[e], i, a, o, s, c);
	}
	function x(e) {
		e.target.removeEventListener("dispose", x);
		for (let t in l) {
			let n = l[t], r = e.target.uuid;
			r in n && (n[r].dispose(), delete n[r]);
		}
	}
}
function bp(e, t) {
	function n() {
		let t = !1, n = new _o(), r = null, i = new _o(0, 0, 0, 0);
		return {
			setMask: function(n) {
				r !== n && !t && (e.colorMask(n, n, n, n), r = n);
			},
			setLocked: function(e) {
				t = e;
			},
			setClear: function(t, r, a, o, s) {
				s === !0 && (t *= o, r *= o, a *= o), n.set(t, r, a, o), i.equals(n) === !1 && (e.clearColor(t, r, a, o), i.copy(n));
			},
			reset: function() {
				t = !1, r = null, i.set(-1, 0, 0, 0);
			}
		};
	}
	function r() {
		let n = !1, r = !1, i = null, a = null, o = null;
		return {
			setReversed: function(e) {
				if (r !== e) {
					let n = t.get("EXT_clip_control");
					e ? n.clipControlEXT(n.LOWER_LEFT_EXT, n.ZERO_TO_ONE_EXT) : n.clipControlEXT(n.LOWER_LEFT_EXT, n.NEGATIVE_ONE_TO_ONE_EXT), r = e;
					let i = o;
					o = null, this.setClear(i);
				}
			},
			getReversed: function() {
				return r;
			},
			setTest: function(t) {
				t ? oe(e.DEPTH_TEST) : R(e.DEPTH_TEST);
			},
			setMask: function(t) {
				i !== t && !n && (e.depthMask(t), i = t);
			},
			setFunc: function(t) {
				if (r && (t = Va[t]), a !== t) {
					switch (t) {
						case 0:
							e.depthFunc(e.NEVER);
							break;
						case 1:
							e.depthFunc(e.ALWAYS);
							break;
						case 2:
							e.depthFunc(e.LESS);
							break;
						case 3:
							e.depthFunc(e.LEQUAL);
							break;
						case 4:
							e.depthFunc(e.EQUAL);
							break;
						case 5:
							e.depthFunc(e.GEQUAL);
							break;
						case 6:
							e.depthFunc(e.GREATER);
							break;
						case 7:
							e.depthFunc(e.NOTEQUAL);
							break;
						default: e.depthFunc(e.LEQUAL);
					}
					a = t;
				}
			},
			setLocked: function(e) {
				n = e;
			},
			setClear: function(t) {
				o !== t && (o = t, r && (t = 1 - t), e.clearDepth(t));
			},
			reset: function() {
				n = !1, i = null, a = null, o = null, r = !1;
			}
		};
	}
	function i() {
		let t = !1, n = null, r = null, i = null, a = null, o = null, s = null, c = null, l = null;
		return {
			setTest: function(n) {
				t || (n ? oe(e.STENCIL_TEST) : R(e.STENCIL_TEST));
			},
			setMask: function(r) {
				n !== r && !t && (e.stencilMask(r), n = r);
			},
			setFunc: function(t, n, o) {
				(r !== t || i !== n || a !== o) && (e.stencilFunc(t, n, o), r = t, i = n, a = o);
			},
			setOp: function(t, n, r) {
				(o !== t || s !== n || c !== r) && (e.stencilOp(t, n, r), o = t, s = n, c = r);
			},
			setLocked: function(e) {
				t = e;
			},
			setClear: function(t) {
				l !== t && (e.clearStencil(t), l = t);
			},
			reset: function() {
				t = !1, n = null, r = null, i = null, a = null, o = null, s = null, c = null, l = null;
			}
		};
	}
	let a = new n(), o = new r(), s = new i(), c = {}, l = /* @__PURE__ */ new WeakMap(), u = {}, d = {}, f = {}, p = /* @__PURE__ */ new WeakMap(), m = [], h = null, g = !1, _ = null, v = null, y = null, b = null, x = null, S = null, C = null, w = new Z(0, 0, 0), T = 0, E = !1, D = null, O = null, k = null, A = null, j = null, M = e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS), N = !1, ee = 0, P = e.getParameter(e.VERSION);
	P.indexOf("WebGL") === -1 ? P.indexOf("OpenGL ES") !== -1 && (ee = parseFloat(/^OpenGL ES (\d)/.exec(P)[1]), N = ee >= 2) : (ee = parseFloat(/^WebGL (\d)/.exec(P)[1]), N = ee >= 1);
	let F = null, te = {}, I = e.getParameter(e.SCISSOR_BOX), ne = e.getParameter(e.VIEWPORT), re = new _o().fromArray(I), L = new _o().fromArray(ne);
	function ie(t, n, r, i) {
		let a = /* @__PURE__ */ new Uint8Array(4), o = e.createTexture();
		e.bindTexture(t, o), e.texParameteri(t, e.TEXTURE_MIN_FILTER, e.NEAREST), e.texParameteri(t, e.TEXTURE_MAG_FILTER, e.NEAREST);
		for (let o = 0; o < r; o++) t === e.TEXTURE_3D || t === e.TEXTURE_2D_ARRAY ? e.texImage3D(n, 0, e.RGBA, 1, 1, i, 0, e.RGBA, e.UNSIGNED_BYTE, a) : e.texImage2D(n + o, 0, e.RGBA, 1, 1, 0, e.RGBA, e.UNSIGNED_BYTE, a);
		return o;
	}
	let ae = {};
	ae[e.TEXTURE_2D] = ie(e.TEXTURE_2D, e.TEXTURE_2D, 1), ae[e.TEXTURE_CUBE_MAP] = ie(e.TEXTURE_CUBE_MAP, e.TEXTURE_CUBE_MAP_POSITIVE_X, 6), ae[e.TEXTURE_2D_ARRAY] = ie(e.TEXTURE_2D_ARRAY, e.TEXTURE_2D_ARRAY, 1, 1), ae[e.TEXTURE_3D] = ie(e.TEXTURE_3D, e.TEXTURE_3D, 1, 1), a.setClear(0, 0, 0, 1), o.setClear(1), s.setClear(0), oe(e.DEPTH_TEST), o.setFunc(3), pe(!1), me(1), oe(e.CULL_FACE), de(0);
	function oe(t) {
		u[t] !== !0 && (e.enable(t), u[t] = !0);
	}
	function R(t) {
		u[t] !== !1 && (e.disable(t), u[t] = !1);
	}
	function z(t, n) {
		return f[t] === n ? !1 : (e.bindFramebuffer(t, n), f[t] = n, t === e.DRAW_FRAMEBUFFER && (f[e.FRAMEBUFFER] = n), t === e.FRAMEBUFFER && (f[e.DRAW_FRAMEBUFFER] = n), !0);
	}
	function se(t, n) {
		let r = m, i = !1;
		if (t) {
			r = p.get(n), r === void 0 && (r = [], p.set(n, r));
			let a = t.textures;
			if (r.length !== a.length || r[0] !== e.COLOR_ATTACHMENT0) {
				for (let t = 0, n = a.length; t < n; t++) r[t] = e.COLOR_ATTACHMENT0 + t;
				r.length = a.length, i = !0;
			}
		} else r[0] !== e.BACK && (r[0] = e.BACK, i = !0);
		i && e.drawBuffers(r);
	}
	function ce(t) {
		return h === t ? !1 : (e.useProgram(t), h = t, !0);
	}
	let le = {
		100: e.FUNC_ADD,
		101: e.FUNC_SUBTRACT,
		102: e.FUNC_REVERSE_SUBTRACT
	};
	le[103] = e.MIN, le[104] = e.MAX;
	let ue = {
		200: e.ZERO,
		201: e.ONE,
		202: e.SRC_COLOR,
		204: e.SRC_ALPHA,
		210: e.SRC_ALPHA_SATURATE,
		208: e.DST_COLOR,
		206: e.DST_ALPHA,
		203: e.ONE_MINUS_SRC_COLOR,
		205: e.ONE_MINUS_SRC_ALPHA,
		209: e.ONE_MINUS_DST_COLOR,
		207: e.ONE_MINUS_DST_ALPHA,
		211: e.CONSTANT_COLOR,
		212: e.ONE_MINUS_CONSTANT_COLOR,
		213: e.CONSTANT_ALPHA,
		214: e.ONE_MINUS_CONSTANT_ALPHA
	};
	function de(t, n, r, i, a, o, s, c, l, u) {
		if (t === 0) {
			g === !0 && (R(e.BLEND), g = !1);
			return;
		}
		if (g === !1 && (oe(e.BLEND), g = !0), t !== 5) {
			if (t !== _ || u !== E) {
				if ((v !== 100 || x !== 100) && (e.blendEquation(e.FUNC_ADD), v = 100, x = 100), u) switch (t) {
					case 1:
						e.blendFuncSeparate(e.ONE, e.ONE_MINUS_SRC_ALPHA, e.ONE, e.ONE_MINUS_SRC_ALPHA);
						break;
					case 2:
						e.blendFunc(e.ONE, e.ONE);
						break;
					case 3:
						e.blendFuncSeparate(e.ZERO, e.ONE_MINUS_SRC_COLOR, e.ZERO, e.ONE);
						break;
					case 4:
						e.blendFuncSeparate(e.DST_COLOR, e.ONE_MINUS_SRC_ALPHA, e.ZERO, e.ONE);
						break;
					default:
						G("WebGLState: Invalid blending: ", t);
						break;
				}
				else switch (t) {
					case 1:
						e.blendFuncSeparate(e.SRC_ALPHA, e.ONE_MINUS_SRC_ALPHA, e.ONE, e.ONE_MINUS_SRC_ALPHA);
						break;
					case 2:
						e.blendFuncSeparate(e.SRC_ALPHA, e.ONE, e.ONE, e.ONE);
						break;
					case 3:
						G("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");
						break;
					case 4:
						G("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");
						break;
					default:
						G("WebGLState: Invalid blending: ", t);
						break;
				}
				y = null, b = null, S = null, C = null, w.set(0, 0, 0), T = 0, _ = t, E = u;
			}
			return;
		}
		a ||= n, o ||= r, s ||= i, (n !== v || a !== x) && (e.blendEquationSeparate(le[n], le[a]), v = n, x = a), (r !== y || i !== b || o !== S || s !== C) && (e.blendFuncSeparate(ue[r], ue[i], ue[o], ue[s]), y = r, b = i, S = o, C = s), (c.equals(w) === !1 || l !== T) && (e.blendColor(c.r, c.g, c.b, l), w.copy(c), T = l), _ = t, E = !1;
	}
	function fe(t, n) {
		t.side === 2 ? R(e.CULL_FACE) : oe(e.CULL_FACE);
		let r = t.side === 1;
		n && (r = !r), pe(r), t.blending === 1 && t.transparent === !1 ? de(0) : de(t.blending, t.blendEquation, t.blendSrc, t.blendDst, t.blendEquationAlpha, t.blendSrcAlpha, t.blendDstAlpha, t.blendColor, t.blendAlpha, t.premultipliedAlpha), o.setFunc(t.depthFunc), o.setTest(t.depthTest), o.setMask(t.depthWrite), a.setMask(t.colorWrite);
		let i = t.stencilWrite;
		s.setTest(i), i && (s.setMask(t.stencilWriteMask), s.setFunc(t.stencilFunc, t.stencilRef, t.stencilFuncMask), s.setOp(t.stencilFail, t.stencilZFail, t.stencilZPass)), ge(t.polygonOffset, t.polygonOffsetFactor, t.polygonOffsetUnits), t.alphaToCoverage === !0 ? oe(e.SAMPLE_ALPHA_TO_COVERAGE) : R(e.SAMPLE_ALPHA_TO_COVERAGE);
	}
	function pe(t) {
		D !== t && (t ? e.frontFace(e.CW) : e.frontFace(e.CCW), D = t);
	}
	function me(t) {
		t === 0 ? R(e.CULL_FACE) : (oe(e.CULL_FACE), t !== O && (t === 1 ? e.cullFace(e.BACK) : t === 2 ? e.cullFace(e.FRONT) : e.cullFace(e.FRONT_AND_BACK))), O = t;
	}
	function he(t) {
		t !== k && (N && e.lineWidth(t), k = t);
	}
	function ge(t, n, r) {
		t ? (oe(e.POLYGON_OFFSET_FILL), (A !== n || j !== r) && (A = n, j = r, o.getReversed() && (n = -n, r = -r), e.polygonOffset(n, r))) : R(e.POLYGON_OFFSET_FILL);
	}
	function _e(t) {
		t ? oe(e.SCISSOR_TEST) : R(e.SCISSOR_TEST);
	}
	function ve(t) {
		t === void 0 && (t = e.TEXTURE0 + M - 1), F !== t && (e.activeTexture(t), F = t);
	}
	function B(t, n, r) {
		r === void 0 && (r = F === null ? e.TEXTURE0 + M - 1 : F);
		let i = te[r];
		i === void 0 && (i = {
			type: void 0,
			texture: void 0
		}, te[r] = i), (i.type !== t || i.texture !== n) && (F !== r && (e.activeTexture(r), F = r), e.bindTexture(t, n || ae[t]), i.type = t, i.texture = n);
	}
	function ye() {
		let t = te[F];
		t !== void 0 && t.type !== void 0 && (e.bindTexture(t.type, null), t.type = void 0, t.texture = void 0);
	}
	function be() {
		try {
			e.compressedTexImage2D(...arguments);
		} catch (e) {
			G("WebGLState:", e);
		}
	}
	function xe() {
		try {
			e.compressedTexImage3D(...arguments);
		} catch (e) {
			G("WebGLState:", e);
		}
	}
	function V() {
		try {
			e.texSubImage2D(...arguments);
		} catch (e) {
			G("WebGLState:", e);
		}
	}
	function Se() {
		try {
			e.texSubImage3D(...arguments);
		} catch (e) {
			G("WebGLState:", e);
		}
	}
	function H() {
		try {
			e.compressedTexSubImage2D(...arguments);
		} catch (e) {
			G("WebGLState:", e);
		}
	}
	function U() {
		try {
			e.compressedTexSubImage3D(...arguments);
		} catch (e) {
			G("WebGLState:", e);
		}
	}
	function Ce() {
		try {
			e.texStorage2D(...arguments);
		} catch (e) {
			G("WebGLState:", e);
		}
	}
	function we() {
		try {
			e.texStorage3D(...arguments);
		} catch (e) {
			G("WebGLState:", e);
		}
	}
	function Te() {
		try {
			e.texImage2D(...arguments);
		} catch (e) {
			G("WebGLState:", e);
		}
	}
	function Ee() {
		try {
			e.texImage3D(...arguments);
		} catch (e) {
			G("WebGLState:", e);
		}
	}
	function De(t) {
		return d[t] === void 0 ? e.getParameter(t) : d[t];
	}
	function Oe(t, n) {
		d[t] !== n && (e.pixelStorei(t, n), d[t] = n);
	}
	function ke(t) {
		re.equals(t) === !1 && (e.scissor(t.x, t.y, t.z, t.w), re.copy(t));
	}
	function Ae(t) {
		L.equals(t) === !1 && (e.viewport(t.x, t.y, t.z, t.w), L.copy(t));
	}
	function je(t, n) {
		let r = l.get(n);
		r === void 0 && (r = /* @__PURE__ */ new WeakMap(), l.set(n, r));
		let i = r.get(t);
		i === void 0 && (i = e.getUniformBlockIndex(n, t.name), e.uniformBlockBinding(n, i, i), r.set(t, i));
	}
	function Me(t, n, r) {
		let i = l.get(n).get(t);
		c[i] !== r && (e.bindBufferBase(e.UNIFORM_BUFFER, i, r), c[i] = r);
	}
	function Ne() {
		e.disable(e.BLEND), e.disable(e.CULL_FACE), e.disable(e.DEPTH_TEST), e.disable(e.POLYGON_OFFSET_FILL), e.disable(e.SCISSOR_TEST), e.disable(e.STENCIL_TEST), e.disable(e.SAMPLE_ALPHA_TO_COVERAGE), e.blendEquation(e.FUNC_ADD), e.blendFunc(e.ONE, e.ZERO), e.blendFuncSeparate(e.ONE, e.ZERO, e.ONE, e.ZERO), e.blendColor(0, 0, 0, 0), e.colorMask(!0, !0, !0, !0), e.clearColor(0, 0, 0, 0), e.depthMask(!0), e.depthFunc(e.LESS), o.setReversed(!1), e.clearDepth(1), e.stencilMask(4294967295), e.stencilFunc(e.ALWAYS, 0, 4294967295), e.stencilOp(e.KEEP, e.KEEP, e.KEEP), e.clearStencil(0), e.cullFace(e.BACK), e.frontFace(e.CCW), e.polygonOffset(0, 0), e.activeTexture(e.TEXTURE0), e.bindFramebuffer(e.FRAMEBUFFER, null), e.bindFramebuffer(e.DRAW_FRAMEBUFFER, null), e.bindFramebuffer(e.READ_FRAMEBUFFER, null), e.useProgram(null), e.lineWidth(1), e.scissor(0, 0, e.canvas.width, e.canvas.height), e.viewport(0, 0, e.canvas.width, e.canvas.height), e.pixelStorei(e.PACK_ALIGNMENT, 4), e.pixelStorei(e.UNPACK_ALIGNMENT, 4), e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL, !1), e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL, e.BROWSER_DEFAULT_WEBGL), e.pixelStorei(e.PACK_ROW_LENGTH, 0), e.pixelStorei(e.PACK_SKIP_PIXELS, 0), e.pixelStorei(e.PACK_SKIP_ROWS, 0), e.pixelStorei(e.UNPACK_ROW_LENGTH, 0), e.pixelStorei(e.UNPACK_IMAGE_HEIGHT, 0), e.pixelStorei(e.UNPACK_SKIP_PIXELS, 0), e.pixelStorei(e.UNPACK_SKIP_ROWS, 0), e.pixelStorei(e.UNPACK_SKIP_IMAGES, 0), u = {}, d = {}, F = null, te = {}, f = {}, c = {}, p = /* @__PURE__ */ new WeakMap(), m = [], h = null, g = !1, _ = null, v = null, y = null, b = null, x = null, S = null, C = null, w = new Z(0, 0, 0), T = 0, E = !1, D = null, O = null, k = null, A = null, j = null, re.set(0, 0, e.canvas.width, e.canvas.height), L.set(0, 0, e.canvas.width, e.canvas.height), a.reset(), o.reset(), s.reset();
	}
	return {
		buffers: {
			color: a,
			depth: o,
			stencil: s
		},
		enable: oe,
		disable: R,
		bindFramebuffer: z,
		drawBuffers: se,
		useProgram: ce,
		setBlending: de,
		setMaterial: fe,
		setFlipSided: pe,
		setCullFace: me,
		setLineWidth: he,
		setPolygonOffset: ge,
		setScissorTest: _e,
		activeTexture: ve,
		bindTexture: B,
		unbindTexture: ye,
		compressedTexImage2D: be,
		compressedTexImage3D: xe,
		texImage2D: Te,
		texImage3D: Ee,
		pixelStorei: Oe,
		getParameter: De,
		updateUBOMapping: je,
		uniformBlockBinding: Me,
		texStorage2D: Ce,
		texStorage3D: we,
		texSubImage2D: V,
		texSubImage3D: Se,
		compressedTexSubImage2D: H,
		compressedTexSubImage3D: U,
		scissor: ke,
		viewport: Ae,
		reset: Ne
	};
}
function xp(e, t, n, r, i, a, o) {
	let s = t.has("WEBGL_multisampled_render_to_texture") ? t.get("WEBGL_multisampled_render_to_texture") : null, c = typeof navigator > "u" ? !1 : /OculusBrowser/g.test(navigator.userAgent), l = new q(), u = /* @__PURE__ */ new WeakMap(), d = /* @__PURE__ */ new Set(), f, p = /* @__PURE__ */ new WeakMap(), m = /* @__PURE__ */ new Set(), h = new FinalizationRegistry((e) => m.delete(e)), g = !1;
	try {
		g = typeof OffscreenCanvas < "u" && new OffscreenCanvas(1, 1).getContext("2d") !== null;
	} catch {}
	function _(e, t) {
		return g ? new OffscreenCanvas(e, t) : Na("canvas");
	}
	function v(e, t, n) {
		let r = 1, i = Ce(e);
		if ((i.width > n || i.height > n) && (r = n / Math.max(i.width, i.height)), r < 1) if (typeof HTMLImageElement < "u" && e instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && e instanceof ImageBitmap || typeof VideoFrame < "u" && e instanceof VideoFrame) {
			let n = Math.floor(r * i.width), a = Math.floor(r * i.height);
			f === void 0 && (f = _(n, a));
			let o = t ? _(n, a) : f;
			return o.width = n, o.height = a, o.getContext("2d").drawImage(e, 0, 0, n, a), W("WebGLRenderer: Texture has been resized from (" + i.width + "x" + i.height + ") to (" + n + "x" + a + ")."), o;
		} else return "data" in e && W("WebGLRenderer: Image in DataTexture is too big (" + i.width + "x" + i.height + ")."), e;
		return e;
	}
	function y(e) {
		return e.generateMipmaps;
	}
	function b(t) {
		e.generateMipmap(t);
	}
	function x(t) {
		return t.isWebGLCubeRenderTarget ? e.TEXTURE_CUBE_MAP : t.isWebGL3DRenderTarget ? e.TEXTURE_3D : t.isWebGLArrayRenderTarget || t.isCompressedArrayTexture ? e.TEXTURE_2D_ARRAY : e.TEXTURE_2D;
	}
	function S(n, r, i, a, o, s = !1) {
		if (n !== null) {
			if (e[n] !== void 0) return e[n];
			W("WebGLRenderer: Attempt to use non-existing WebGL internal format '" + n + "'");
		}
		let c;
		a && (c = t.get("EXT_texture_norm16"), c || W("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));
		let l = r;
		if (r === e.RED && (i === e.FLOAT && (l = e.R32F), i === e.HALF_FLOAT && (l = e.R16F), i === e.UNSIGNED_BYTE && (l = e.R8), i === e.UNSIGNED_SHORT && c && (l = c.R16_EXT), i === e.SHORT && c && (l = c.R16_SNORM_EXT)), r === e.RED_INTEGER && (i === e.UNSIGNED_BYTE && (l = e.R8UI), i === e.UNSIGNED_SHORT && (l = e.R16UI), i === e.UNSIGNED_INT && (l = e.R32UI), i === e.BYTE && (l = e.R8I), i === e.SHORT && (l = e.R16I), i === e.INT && (l = e.R32I)), r === e.RG && (i === e.FLOAT && (l = e.RG32F), i === e.HALF_FLOAT && (l = e.RG16F), i === e.UNSIGNED_BYTE && (l = e.RG8), i === e.UNSIGNED_SHORT && c && (l = c.RG16_EXT), i === e.SHORT && c && (l = c.RG16_SNORM_EXT)), r === e.RG_INTEGER && (i === e.UNSIGNED_BYTE && (l = e.RG8UI), i === e.UNSIGNED_SHORT && (l = e.RG16UI), i === e.UNSIGNED_INT && (l = e.RG32UI), i === e.BYTE && (l = e.RG8I), i === e.SHORT && (l = e.RG16I), i === e.INT && (l = e.RG32I)), r === e.RGB_INTEGER && (i === e.UNSIGNED_BYTE && (l = e.RGB8UI), i === e.UNSIGNED_SHORT && (l = e.RGB16UI), i === e.UNSIGNED_INT && (l = e.RGB32UI), i === e.BYTE && (l = e.RGB8I), i === e.SHORT && (l = e.RGB16I), i === e.INT && (l = e.RGB32I)), r === e.RGBA_INTEGER && (i === e.UNSIGNED_BYTE && (l = e.RGBA8UI), i === e.UNSIGNED_SHORT && (l = e.RGBA16UI), i === e.UNSIGNED_INT && (l = e.RGBA32UI), i === e.BYTE && (l = e.RGBA8I), i === e.SHORT && (l = e.RGBA16I), i === e.INT && (l = e.RGBA32I)), r === e.RGB && (i === e.UNSIGNED_SHORT && c && (l = c.RGB16_EXT), i === e.SHORT && c && (l = c.RGB16_SNORM_EXT), i === e.UNSIGNED_INT_5_9_9_9_REV && (l = e.RGB9_E5), i === e.UNSIGNED_INT_10F_11F_11F_REV && (l = e.R11F_G11F_B10F)), r === e.RGBA) {
			let t = s ? wa : X.getTransfer(o);
			i === e.FLOAT && (l = e.RGBA32F), i === e.HALF_FLOAT && (l = e.RGBA16F), i === e.UNSIGNED_BYTE && (l = t === "srgb" ? e.SRGB8_ALPHA8 : e.RGBA8), i === e.UNSIGNED_SHORT && c && (l = c.RGBA16_EXT), i === e.SHORT && c && (l = c.RGBA16_SNORM_EXT), i === e.UNSIGNED_SHORT_4_4_4_4 && (l = e.RGBA4), i === e.UNSIGNED_SHORT_5_5_5_1 && (l = e.RGB5_A1);
		}
		return (l === e.R16F || l === e.R32F || l === e.RG16F || l === e.RG32F || l === e.RGBA16F || l === e.RGBA32F) && t.get("EXT_color_buffer_float"), l;
	}
	function C(t, n) {
		let r;
		return t ? n === null || n === 1014 || n === 1020 ? r = e.DEPTH24_STENCIL8 : n === 1015 ? r = e.DEPTH32F_STENCIL8 : n === 1012 && (r = e.DEPTH24_STENCIL8, W("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")) : n === null || n === 1014 || n === 1020 ? r = e.DEPTH_COMPONENT24 : n === 1015 ? r = e.DEPTH_COMPONENT32F : n === 1012 && (r = e.DEPTH_COMPONENT16), r;
	}
	function w(e, t) {
		return y(e) === !0 || e.isFramebufferTexture && e.minFilter !== 1003 && e.minFilter !== 1006 ? Math.log2(Math.max(t.width, t.height)) + 1 : e.mipmaps.length > 0 ? e.mipmaps.length : e.isCompressedTexture && Array.isArray(e.image) ? t.mipmaps.length : 1;
	}
	function T(e) {
		let t = new WeakRef(e);
		r.get(e).__ref = t, m.add(t), h.register(e, t, t);
	}
	function E(e) {
		let t = r.get(e).__ref;
		t !== void 0 && (m.delete(t), h.unregister(t));
	}
	function D(e) {
		k(e.target);
	}
	function O(e) {
		A(e.target);
	}
	function k(e) {
		e.removeEventListener("dispose", D), E(e), M(e), e.isVideoTexture && u.delete(e), e.isHTMLTexture && d.delete(e);
	}
	function A(e) {
		e.removeEventListener("dispose", O), E(e), ee(e);
	}
	function j() {
		for (let e of m) {
			let t = e.deref();
			t !== void 0 && (t.isRenderTarget === !0 ? A(t) : k(t));
		}
		m.clear(), d.clear();
	}
	function M(e) {
		let t = r.get(e);
		if (t.__webglInit === void 0) return;
		let n = e.source, i = p.get(n);
		if (i) {
			let r = i[t.__cacheKey];
			r.usedTimes--, r.usedTimes === 0 && N(e), Object.keys(i).length === 0 && p.delete(n);
		}
		r.remove(e);
	}
	function N(t) {
		let n = r.get(t);
		e.deleteTexture(n.__webglTexture);
		let i = t.source, a = p.get(i);
		delete a[n.__cacheKey], o.memory.textures--;
	}
	function ee(t) {
		let n = r.get(t);
		n.__depthDisposeCallback && n.__depthDisposeCallback();
		let i = t.depthTexture;
		if (i && i.renderTarget === t && k(i), t.isWebGLCubeRenderTarget) for (let t = 0; t < 6; t++) {
			if (Array.isArray(n.__webglFramebuffer[t])) for (let r = 0; r < n.__webglFramebuffer[t].length; r++) e.deleteFramebuffer(n.__webglFramebuffer[t][r]);
			else e.deleteFramebuffer(n.__webglFramebuffer[t]);
			n.__webglDepthbuffer && e.deleteRenderbuffer(n.__webglDepthbuffer[t]);
		}
		else {
			if (Array.isArray(n.__webglFramebuffer)) for (let t = 0; t < n.__webglFramebuffer.length; t++) e.deleteFramebuffer(n.__webglFramebuffer[t]);
			else e.deleteFramebuffer(n.__webglFramebuffer);
			if (n.__webglDepthbuffer && e.deleteRenderbuffer(n.__webglDepthbuffer), n.__webglMultisampledFramebuffer && e.deleteFramebuffer(n.__webglMultisampledFramebuffer), n.__webglColorRenderbuffer) for (let t = 0; t < n.__webglColorRenderbuffer.length; t++) n.__webglColorRenderbuffer[t] && e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);
			n.__webglDepthRenderbuffer && e.deleteRenderbuffer(n.__webglDepthRenderbuffer);
		}
		let a = t.textures;
		for (let t = 0, n = a.length; t < n; t++) {
			let n = r.get(a[t]);
			n.__webglTexture && (e.deleteTexture(n.__webglTexture), o.memory.textures--), r.remove(a[t]);
		}
		r.remove(t);
	}
	let P = 0;
	function F() {
		P = 0;
	}
	function te() {
		return P;
	}
	function I(e) {
		P = e;
	}
	function ne() {
		let e = P;
		return e >= i.maxTextures && W("WebGLTextures: Trying to use " + (e + 1) + " texture units while this GPU supports only " + i.maxTextures), P += 1, e;
	}
	function re(e) {
		let t = [];
		return t.push(e.wrapS), t.push(e.wrapT), t.push(e.wrapR || 0), t.push(e.magFilter), t.push(e.minFilter), t.push(e.anisotropy), t.push(e.internalFormat), t.push(e.format), t.push(e.type), t.push(e.generateMipmaps), t.push(e.mipmapsAutoUpdate), t.push(e.premultiplyAlpha), t.push(e.flipY), t.push(e.unpackAlignment), t.push(e.colorSpace), t.join();
	}
	function L(t, i) {
		let a = r.get(t);
		if (t.isVideoTexture && H(t), t.isRenderTargetTexture === !1 && t.isExternalTexture !== !0 && t.version > 0 && a.__version !== t.version) {
			let e = t.image;
			if (e === null) W("WebGLRenderer: Texture marked for update but no image data found.");
			else if (e.complete === !1) W("WebGLRenderer: Texture marked for update but image is incomplete");
			else {
				fe(a, t, i);
				return;
			}
		} else t.isExternalTexture && (a.__webglTexture = t.sourceTexture ? t.sourceTexture : null);
		n.bindTexture(e.TEXTURE_2D, a.__webglTexture, e.TEXTURE0 + i);
	}
	function ie(t, i) {
		let a = r.get(t);
		if (t.isRenderTargetTexture === !1 && t.version > 0 && a.__version !== t.version) {
			fe(a, t, i);
			return;
		} else t.isExternalTexture && (a.__webglTexture = t.sourceTexture ? t.sourceTexture : null);
		n.bindTexture(e.TEXTURE_2D_ARRAY, a.__webglTexture, e.TEXTURE0 + i);
	}
	function ae(t, i) {
		let a = r.get(t);
		if (t.isRenderTargetTexture === !1 && t.version > 0 && a.__version !== t.version) {
			fe(a, t, i);
			return;
		}
		n.bindTexture(e.TEXTURE_3D, a.__webglTexture, e.TEXTURE0 + i);
	}
	function oe(t, i) {
		let a = r.get(t);
		if (t.version > 0 && a.__version !== t.version) {
			pe(a, t, i);
			return;
		}
		n.bindTexture(e.TEXTURE_CUBE_MAP, a.__webglTexture, e.TEXTURE0 + i);
	}
	let R = {
		[ei]: e.REPEAT,
		[ti]: e.CLAMP_TO_EDGE,
		[ni]: e.MIRRORED_REPEAT
	}, z = {
		[ri]: e.NEAREST,
		[ii]: e.NEAREST_MIPMAP_NEAREST,
		[ai]: e.NEAREST_MIPMAP_LINEAR,
		[oi]: e.LINEAR,
		[si]: e.LINEAR_MIPMAP_NEAREST,
		[ci]: e.LINEAR_MIPMAP_LINEAR
	}, se = {
		512: e.NEVER,
		519: e.ALWAYS,
		513: e.LESS,
		515: e.LEQUAL,
		514: e.EQUAL,
		518: e.GEQUAL,
		516: e.GREATER,
		517: e.NOTEQUAL
	};
	function ce(n, a) {
		if (a.type === 1015 && t.has("OES_texture_float_linear") === !1 && (a.magFilter === 1006 || a.magFilter === 1007 || a.magFilter === 1005 || a.magFilter === 1008 || a.minFilter === 1006 || a.minFilter === 1007 || a.minFilter === 1005 || a.minFilter === 1008) && W("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."), e.texParameteri(n, e.TEXTURE_WRAP_S, R[a.wrapS]), e.texParameteri(n, e.TEXTURE_WRAP_T, R[a.wrapT]), (n === e.TEXTURE_3D || n === e.TEXTURE_2D_ARRAY) && e.texParameteri(n, e.TEXTURE_WRAP_R, R[a.wrapR]), e.texParameteri(n, e.TEXTURE_MAG_FILTER, z[a.magFilter]), e.texParameteri(n, e.TEXTURE_MIN_FILTER, z[a.minFilter]), a.compareFunction && (e.texParameteri(n, e.TEXTURE_COMPARE_MODE, e.COMPARE_REF_TO_TEXTURE), e.texParameteri(n, e.TEXTURE_COMPARE_FUNC, se[a.compareFunction])), t.has("EXT_texture_filter_anisotropic") === !0) {
			if (a.magFilter === 1003 || a.minFilter !== 1005 && a.minFilter !== 1008 || a.type === 1015 && t.has("OES_texture_float_linear") === !1) return;
			if (a.anisotropy > 1 || r.get(a).__currentAnisotropy) {
				let o = t.get("EXT_texture_filter_anisotropic");
				e.texParameterf(n, o.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(a.anisotropy, i.getMaxAnisotropy())), r.get(a).__currentAnisotropy = a.anisotropy;
			}
		}
	}
	function le(t, n) {
		let r = !1;
		t.__webglInit === void 0 && (t.__webglInit = !0, n.addEventListener("dispose", D), T(n));
		let i = n.source, a = p.get(i);
		a === void 0 && (a = {}, p.set(i, a));
		let s = re(n);
		if (s !== t.__cacheKey) {
			a[s] === void 0 && (a[s] = {
				texture: e.createTexture(),
				usedTimes: 0
			}, o.memory.textures++, r = !0), a[s].usedTimes++;
			let i = a[t.__cacheKey];
			i !== void 0 && (a[t.__cacheKey].usedTimes--, i.usedTimes === 0 && N(n)), t.__cacheKey = s, t.__webglTexture = a[s].texture;
		}
		return r;
	}
	function ue(e, t, n) {
		return Math.floor(Math.floor(e / n) / t);
	}
	function de(t, r, i, a) {
		let o = t.updateRanges;
		if (o.length === 0) n.texSubImage2D(e.TEXTURE_2D, 0, 0, 0, r.width, r.height, i, a, r.data);
		else {
			o.sort((e, t) => e.start - t.start);
			let s = 0;
			for (let e = 1; e < o.length; e++) {
				let t = o[s], n = o[e], i = t.start + t.count, a = ue(n.start, r.width, 4), c = ue(t.start, r.width, 4);
				n.start <= i + 1 && a === c && ue(n.start + n.count - 1, r.width, 4) === a ? t.count = Math.max(t.count, n.start + n.count - t.start) : (++s, o[s] = n);
			}
			o.length = s + 1;
			let c = n.getParameter(e.UNPACK_ROW_LENGTH), l = n.getParameter(e.UNPACK_SKIP_PIXELS), u = n.getParameter(e.UNPACK_SKIP_ROWS);
			n.pixelStorei(e.UNPACK_ROW_LENGTH, r.width);
			for (let t = 0, s = o.length; t < s; t++) {
				let s = o[t], c = Math.floor(s.start / 4), l = Math.ceil(s.count / 4), u = c % r.width, d = Math.floor(c / r.width), f = l;
				n.pixelStorei(e.UNPACK_SKIP_PIXELS, u), n.pixelStorei(e.UNPACK_SKIP_ROWS, d), n.texSubImage2D(e.TEXTURE_2D, 0, u, d, f, 1, i, a, r.data);
			}
			t.clearUpdateRanges(), n.pixelStorei(e.UNPACK_ROW_LENGTH, c), n.pixelStorei(e.UNPACK_SKIP_PIXELS, l), n.pixelStorei(e.UNPACK_SKIP_ROWS, u);
		}
	}
	function fe(t, o, s) {
		let c = e.TEXTURE_2D;
		(o.isDataArrayTexture || o.isCompressedArrayTexture) && (c = e.TEXTURE_2D_ARRAY), o.isData3DTexture && (c = e.TEXTURE_3D);
		let l = le(t, o), u = o.source;
		n.bindTexture(c, t.__webglTexture, e.TEXTURE0 + s);
		let f = r.get(u);
		if (u.version !== f.__version || l === !0) {
			if (n.activeTexture(e.TEXTURE0 + s), !(typeof ImageBitmap < "u" && o.image instanceof ImageBitmap)) {
				let t = X.getPrimaries(X.workingColorSpace), r = o.colorSpace === "" ? null : X.getPrimaries(o.colorSpace), i = o.colorSpace === "" || t === r ? e.NONE : e.BROWSER_DEFAULT_WEBGL;
				n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL, o.flipY), n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL, o.premultiplyAlpha), n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL, i);
			}
			n.pixelStorei(e.UNPACK_ALIGNMENT, o.unpackAlignment);
			let t = v(o.image, !1, i.maxTextureSize);
			t = U(o, t);
			let r = a.convert(o.format, o.colorSpace), p = a.convert(o.type), m = S(o.internalFormat, r, p, o.normalized, o.colorSpace, o.isVideoTexture);
			ce(c, o);
			let h, g = o.mipmaps, _ = o.isVideoTexture !== !0, x = f.__version === void 0 || l === !0, T = u.dataReady, E = w(o, t);
			if (o.isDepthTexture) m = C(o.format === Ei, o.type), x && (_ ? n.texStorage2D(e.TEXTURE_2D, 1, m, t.width, t.height) : n.texImage2D(e.TEXTURE_2D, 0, m, t.width, t.height, 0, r, p, null));
			else if (o.isDataTexture) if (g.length > 0) {
				_ && x && n.texStorage2D(e.TEXTURE_2D, E, m, g[0].width, g[0].height);
				for (let t = 0, i = g.length; t < i; t++) h = g[t], _ ? T && n.texSubImage2D(e.TEXTURE_2D, t, 0, 0, h.width, h.height, r, p, h.data) : n.texImage2D(e.TEXTURE_2D, t, m, h.width, h.height, 0, r, p, h.data);
				o.generateMipmaps = !1;
			} else _ ? (x && n.texStorage2D(e.TEXTURE_2D, E, m, t.width, t.height), T && de(o, t, r, p)) : n.texImage2D(e.TEXTURE_2D, 0, m, t.width, t.height, 0, r, p, t.data);
			else if (o.isCompressedTexture) if (o.isCompressedArrayTexture) {
				_ && x && n.texStorage3D(e.TEXTURE_2D_ARRAY, E, m, g[0].width, g[0].height, t.depth);
				for (let i = 0, a = g.length; i < a; i++) if (h = g[i], o.format !== 1023) if (r !== null) if (_) {
					if (T) if (o.layerUpdates.size > 0) {
						let t = Su(h.width, h.height, o.format, o.type);
						for (let a of o.layerUpdates) {
							let o = h.data.subarray(a * t / h.data.BYTES_PER_ELEMENT, (a + 1) * t / h.data.BYTES_PER_ELEMENT);
							n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY, i, 0, 0, a, h.width, h.height, 1, r, o);
						}
					} else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY, i, 0, 0, 0, h.width, h.height, t.depth, r, h.data);
				} else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY, i, m, h.width, h.height, t.depth, 0, h.data, 0, 0);
				else W("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");
				else _ ? T && n.texSubImage3D(e.TEXTURE_2D_ARRAY, i, 0, 0, 0, h.width, h.height, t.depth, r, p, h.data) : n.texImage3D(e.TEXTURE_2D_ARRAY, i, m, h.width, h.height, t.depth, 0, r, p, h.data);
				o.layerUpdates.size > 0 && o.clearLayerUpdates();
			} else {
				_ && x && n.texStorage2D(e.TEXTURE_2D, E, m, g[0].width, g[0].height);
				for (let t = 0, i = g.length; t < i; t++) h = g[t], o.format === 1023 ? _ ? T && n.texSubImage2D(e.TEXTURE_2D, t, 0, 0, h.width, h.height, r, p, h.data) : n.texImage2D(e.TEXTURE_2D, t, m, h.width, h.height, 0, r, p, h.data) : r === null ? W("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()") : _ ? T && n.compressedTexSubImage2D(e.TEXTURE_2D, t, 0, 0, h.width, h.height, r, h.data) : n.compressedTexImage2D(e.TEXTURE_2D, t, m, h.width, h.height, 0, h.data);
			}
			else if (o.isDataArrayTexture) if (_) {
				if (x && n.texStorage3D(e.TEXTURE_2D_ARRAY, E, m, t.width, t.height, t.depth), T) if (o.layerUpdates.size > 0) {
					let i = Su(t.width, t.height, o.format, o.type);
					for (let a of o.layerUpdates) {
						let o = t.data.subarray(a * i / t.data.BYTES_PER_ELEMENT, (a + 1) * i / t.data.BYTES_PER_ELEMENT);
						n.texSubImage3D(e.TEXTURE_2D_ARRAY, 0, 0, 0, a, t.width, t.height, 1, r, p, o);
					}
					o.clearLayerUpdates();
				} else n.texSubImage3D(e.TEXTURE_2D_ARRAY, 0, 0, 0, 0, t.width, t.height, t.depth, r, p, t.data);
			} else n.texImage3D(e.TEXTURE_2D_ARRAY, 0, m, t.width, t.height, t.depth, 0, r, p, t.data);
			else if (o.isData3DTexture) _ ? (x && n.texStorage3D(e.TEXTURE_3D, E, m, t.width, t.height, t.depth), T && n.texSubImage3D(e.TEXTURE_3D, 0, 0, 0, 0, t.width, t.height, t.depth, r, p, t.data)) : n.texImage3D(e.TEXTURE_3D, 0, m, t.width, t.height, t.depth, 0, r, p, t.data);
			else if (o.isFramebufferTexture) {
				if (x) if (_) n.texStorage2D(e.TEXTURE_2D, E, m, t.width, t.height);
				else {
					let i = t.width, a = t.height;
					for (let t = 0; t < E; t++) n.texImage2D(e.TEXTURE_2D, t, m, i, a, 0, r, p, null), i >>= 1, a >>= 1;
				}
			} else if (o.isHTMLTexture) {
				if ("texElementImage2D" in e) {
					let n = e.canvas;
					if (n.hasAttribute("layoutsubtree") || n.setAttribute("layoutsubtree", "true"), t.parentNode !== n) {
						n.appendChild(t), d.add(o), n.onpaint = (e) => {
							let t = e.changedElements;
							for (let e of d) t.includes(e.image) && (e.needsUpdate = !0);
						}, n.requestPaint();
						return;
					}
					if (e.texElementImage2D.length === 3) e.texElementImage2D(e.TEXTURE_2D, e.RGBA8, t);
					else {
						let n = e.RGBA, r = e.RGBA, i = e.UNSIGNED_BYTE;
						e.texElementImage2D(e.TEXTURE_2D, 0, n, r, i, t);
					}
					e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MIN_FILTER, e.LINEAR), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_S, e.CLAMP_TO_EDGE), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_T, e.CLAMP_TO_EDGE);
				}
			} else if (g.length > 0) {
				if (_ && x) {
					let t = Ce(g[0]);
					n.texStorage2D(e.TEXTURE_2D, E, m, t.width, t.height);
				}
				for (let t = 0, i = g.length; t < i; t++) h = g[t], _ ? T && n.texSubImage2D(e.TEXTURE_2D, t, 0, 0, r, p, h) : n.texImage2D(e.TEXTURE_2D, t, m, r, p, h);
				o.generateMipmaps = !1;
			} else if (_) {
				if (x) {
					let r = Ce(t);
					n.texStorage2D(e.TEXTURE_2D, E, m, r.width, r.height);
				}
				T && n.texSubImage2D(e.TEXTURE_2D, 0, 0, 0, r, p, t);
			} else n.texImage2D(e.TEXTURE_2D, 0, m, r, p, t);
			y(o) && o.mipmapsAutoUpdate === !0 && b(c), f.__version = u.version, o.onUpdate && o.onUpdate(o);
		}
		t.__version = o.version;
	}
	function pe(t, o, s) {
		if (o.image.length !== 6) return;
		let c = le(t, o), l = o.source;
		n.bindTexture(e.TEXTURE_CUBE_MAP, t.__webglTexture, e.TEXTURE0 + s);
		let u = r.get(l);
		if (l.version !== u.__version || c === !0) {
			n.activeTexture(e.TEXTURE0 + s);
			let t = X.getPrimaries(X.workingColorSpace), r = o.colorSpace === "" ? null : X.getPrimaries(o.colorSpace), d = o.colorSpace === "" || t === r ? e.NONE : e.BROWSER_DEFAULT_WEBGL;
			n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL, o.flipY), n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL, o.premultiplyAlpha), n.pixelStorei(e.UNPACK_ALIGNMENT, o.unpackAlignment), n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL, d);
			let f = o.isCompressedTexture || o.image[0].isCompressedTexture, p = o.image[0] && o.image[0].isDataTexture, m = [];
			for (let e = 0; e < 6; e++) !f && !p ? m[e] = v(o.image[e], !0, i.maxCubemapSize) : m[e] = p ? o.image[e].image : o.image[e], m[e] = U(o, m[e]);
			let h = m[0], g = a.convert(o.format, o.colorSpace), _ = a.convert(o.type), x = S(o.internalFormat, g, _, o.normalized, o.colorSpace), T = o.isVideoTexture !== !0, E = u.__version === void 0 || c === !0, D = l.dataReady, O = w(o, h);
			ce(e.TEXTURE_CUBE_MAP, o);
			let k;
			if (o.isDepthTexture) {
				if (x = C(o.format === Ei, o.type), E) if (T) n.texStorage2D(e.TEXTURE_CUBE_MAP, 1, x, h.width, h.height);
				else for (let t = 0; t < 6; t++) n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X + t, 0, x, h.width, h.height, 0, g, _, null);
			} else if (f) {
				T && E && n.texStorage2D(e.TEXTURE_CUBE_MAP, O, x, h.width, h.height);
				for (let t = 0; t < 6; t++) {
					k = m[t].mipmaps;
					for (let r = 0; r < k.length; r++) {
						let i = k[r];
						o.format === 1023 ? T ? D && n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X + t, r, 0, 0, i.width, i.height, g, _, i.data) : n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X + t, r, x, i.width, i.height, 0, g, _, i.data) : g === null ? W("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()") : T ? D && n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X + t, r, 0, 0, i.width, i.height, g, i.data) : n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X + t, r, x, i.width, i.height, 0, i.data);
					}
				}
			} else {
				if (k = o.mipmaps, T && E) {
					k.length > 0 && O++;
					let t = Ce(m[0]);
					n.texStorage2D(e.TEXTURE_CUBE_MAP, O, x, t.width, t.height);
				}
				for (let t = 0; t < 6; t++) if (p) {
					T ? D && n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X + t, 0, 0, 0, m[t].width, m[t].height, g, _, m[t].data) : n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X + t, 0, x, m[t].width, m[t].height, 0, g, _, m[t].data);
					for (let r = 0; r < k.length; r++) {
						let i = k[r].image[t].image;
						T ? D && n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X + t, r + 1, 0, 0, i.width, i.height, g, _, i.data) : n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X + t, r + 1, x, i.width, i.height, 0, g, _, i.data);
					}
				} else {
					T ? D && n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X + t, 0, 0, 0, g, _, m[t]) : n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X + t, 0, x, g, _, m[t]);
					for (let r = 0; r < k.length; r++) {
						let i = k[r];
						T ? D && n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X + t, r + 1, 0, 0, g, _, i.image[t]) : n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X + t, r + 1, x, g, _, i.image[t]);
					}
				}
			}
			y(o) && o.mipmapsAutoUpdate === !0 && b(e.TEXTURE_CUBE_MAP), u.__version = l.version, o.onUpdate && o.onUpdate(o);
		}
		t.__version = o.version;
	}
	function me(t, i, o, c, l, u) {
		let d = a.convert(o.format, o.colorSpace), f = a.convert(o.type), p = S(o.internalFormat, d, f, o.normalized, o.colorSpace), m = r.get(i), h = r.get(o);
		if (h.__renderTarget = i, !m.__hasExternalTextures) {
			let t = Math.max(1, i.width >> u), r = Math.max(1, i.height >> u);
			l === e.TEXTURE_3D || l === e.TEXTURE_2D_ARRAY ? n.texImage3D(l, u, p, t, r, i.depth, 0, d, f, null) : n.texImage2D(l, u, p, t, r, 0, d, f, null);
		}
		n.bindFramebuffer(e.FRAMEBUFFER, t), Se(i) ? s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER, c, l, h.__webglTexture, 0, V(i)) : (l === e.TEXTURE_2D || l >= e.TEXTURE_CUBE_MAP_POSITIVE_X && l <= e.TEXTURE_CUBE_MAP_NEGATIVE_Z) && e.framebufferTexture2D(e.FRAMEBUFFER, c, l, h.__webglTexture, u), n.bindFramebuffer(e.FRAMEBUFFER, null);
	}
	function he(t, n, r) {
		if (e.bindRenderbuffer(e.RENDERBUFFER, t), n.depthBuffer) {
			let i = n.depthTexture, a = i && i.isDepthTexture ? i.type : null, o = C(n.stencilBuffer, a), c = n.stencilBuffer ? e.DEPTH_STENCIL_ATTACHMENT : e.DEPTH_ATTACHMENT;
			Se(n) ? s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER, V(n), o, n.width, n.height) : r ? e.renderbufferStorageMultisample(e.RENDERBUFFER, V(n), o, n.width, n.height) : e.renderbufferStorage(e.RENDERBUFFER, o, n.width, n.height), e.framebufferRenderbuffer(e.FRAMEBUFFER, c, e.RENDERBUFFER, t);
		} else {
			let t = n.textures;
			for (let i = 0; i < t.length; i++) {
				let o = t[i], c = a.convert(o.format, o.colorSpace), l = a.convert(o.type), u = S(o.internalFormat, c, l, o.normalized, o.colorSpace);
				Se(n) ? s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER, V(n), u, n.width, n.height) : r ? e.renderbufferStorageMultisample(e.RENDERBUFFER, V(n), u, n.width, n.height) : e.renderbufferStorage(e.RENDERBUFFER, u, n.width, n.height);
			}
		}
		e.bindRenderbuffer(e.RENDERBUFFER, null);
	}
	function ge(t, i, a) {
		let o = i.isWebGLCubeRenderTarget === !0;
		if (n.bindFramebuffer(e.FRAMEBUFFER, t), !(i.depthTexture && i.depthTexture.isDepthTexture)) throw Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");
		let c = r.get(i.depthTexture);
		c.__renderTarget = i;
		let l = o ? i.depthTexture.image[0] : i.depthTexture.image;
		(!c.__webglTexture || l.width !== i.width || l.height !== i.height) && (l.width = i.width, l.height = i.height, i.depthTexture.needsUpdate = !0), o ? oe(i.depthTexture, 0) : L(i.depthTexture, 0);
		let u = c.__webglTexture, d = V(i), f = o ? e.TEXTURE_CUBE_MAP_POSITIVE_X + a : e.TEXTURE_2D, p = i.depthTexture.format === 1027 ? e.DEPTH_STENCIL_ATTACHMENT : e.DEPTH_ATTACHMENT;
		if (i.depthTexture.format === 1026) Se(i) ? s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER, p, f, u, 0, d) : e.framebufferTexture2D(e.FRAMEBUFFER, p, f, u, 0);
		else if (i.depthTexture.format === 1027) Se(i) ? s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER, p, f, u, 0, d) : e.framebufferTexture2D(e.FRAMEBUFFER, p, f, u, 0);
		else throw Error("THREE.WebGLTextures: Unknown depthTexture format.");
	}
	function _e(t) {
		let i = r.get(t), a = t.isWebGLCubeRenderTarget === !0;
		if (i.__boundDepthTexture !== t.depthTexture) {
			let e = t.depthTexture;
			if (i.__depthDisposeCallback && i.__depthDisposeCallback(), e) {
				let t = () => {
					delete i.__boundDepthTexture, delete i.__depthDisposeCallback, e.removeEventListener("dispose", t);
				};
				e.addEventListener("dispose", t), i.__depthDisposeCallback = t;
			}
			i.__boundDepthTexture = e;
		}
		if (t.depthTexture && !i.__autoAllocateDepthBuffer) if (a) for (let e = 0; e < 6; e++) ge(i.__webglFramebuffer[e], t, e);
		else t.texture.mipmaps.length > 0 ? ge(i.__webglFramebuffer[0], t, 0) : ge(i.__webglFramebuffer, t, 0);
		else if (a) {
			i.__webglDepthbuffer = [];
			for (let r = 0; r < 6; r++) if (n.bindFramebuffer(e.FRAMEBUFFER, i.__webglFramebuffer[r]), i.__webglDepthbuffer[r] === void 0) i.__webglDepthbuffer[r] = e.createRenderbuffer(), he(i.__webglDepthbuffer[r], t, !1);
			else {
				let n = t.stencilBuffer ? e.DEPTH_STENCIL_ATTACHMENT : e.DEPTH_ATTACHMENT, a = i.__webglDepthbuffer[r];
				e.bindRenderbuffer(e.RENDERBUFFER, a), e.framebufferRenderbuffer(e.FRAMEBUFFER, n, e.RENDERBUFFER, a);
			}
		} else if (t.texture.mipmaps.length > 0 ? n.bindFramebuffer(e.FRAMEBUFFER, i.__webglFramebuffer[0]) : n.bindFramebuffer(e.FRAMEBUFFER, i.__webglFramebuffer), i.__webglDepthbuffer === void 0) i.__webglDepthbuffer = e.createRenderbuffer(), he(i.__webglDepthbuffer, t, !1);
		else {
			let n = t.stencilBuffer ? e.DEPTH_STENCIL_ATTACHMENT : e.DEPTH_ATTACHMENT, r = i.__webglDepthbuffer;
			e.bindRenderbuffer(e.RENDERBUFFER, r), e.framebufferRenderbuffer(e.FRAMEBUFFER, n, e.RENDERBUFFER, r);
		}
		n.bindFramebuffer(e.FRAMEBUFFER, null);
	}
	function ve(t, n, i) {
		let a = r.get(t);
		n !== void 0 && me(a.__webglFramebuffer, t, t.texture, e.COLOR_ATTACHMENT0, e.TEXTURE_2D, 0), i !== void 0 && _e(t);
	}
	function B(t) {
		let i = t.texture, s = r.get(t), c = r.get(i);
		t.addEventListener("dispose", O), T(t);
		let l = t.textures, u = t.isWebGLCubeRenderTarget === !0, d = l.length > 1;
		if (d || (c.__webglTexture === void 0 && (c.__webglTexture = e.createTexture()), c.__version = i.version, o.memory.textures++), u) {
			s.__webglFramebuffer = [];
			for (let t = 0; t < 6; t++) if (i.mipmaps.length > 0) {
				s.__webglFramebuffer[t] = [];
				for (let n = 0; n < i.mipmaps.length; n++) s.__webglFramebuffer[t][n] = e.createFramebuffer();
			} else s.__webglFramebuffer[t] = e.createFramebuffer();
		} else {
			if (i.mipmaps.length > 0) {
				s.__webglFramebuffer = [];
				for (let t = 0; t < i.mipmaps.length; t++) s.__webglFramebuffer[t] = e.createFramebuffer();
			} else s.__webglFramebuffer = e.createFramebuffer();
			if (d) for (let t = 0, n = l.length; t < n; t++) {
				let n = r.get(l[t]);
				n.__webglTexture === void 0 && (n.__webglTexture = e.createTexture(), o.memory.textures++);
			}
			if (t.samples > 0 && Se(t) === !1) {
				s.__webglMultisampledFramebuffer = e.createFramebuffer(), s.__webglColorRenderbuffer = [], n.bindFramebuffer(e.FRAMEBUFFER, s.__webglMultisampledFramebuffer);
				for (let n = 0; n < l.length; n++) {
					let r = l[n];
					s.__webglColorRenderbuffer[n] = e.createRenderbuffer(), e.bindRenderbuffer(e.RENDERBUFFER, s.__webglColorRenderbuffer[n]);
					let i = a.convert(r.format, r.colorSpace), o = a.convert(r.type), c = S(r.internalFormat, i, o, r.normalized, r.colorSpace, t.isXRRenderTarget === !0), u = V(t);
					e.renderbufferStorageMultisample(e.RENDERBUFFER, u, c, t.width, t.height), e.framebufferRenderbuffer(e.FRAMEBUFFER, e.COLOR_ATTACHMENT0 + n, e.RENDERBUFFER, s.__webglColorRenderbuffer[n]);
				}
				e.bindRenderbuffer(e.RENDERBUFFER, null), t.depthBuffer && (s.__webglDepthRenderbuffer = e.createRenderbuffer(), he(s.__webglDepthRenderbuffer, t, !0)), n.bindFramebuffer(e.FRAMEBUFFER, null);
			}
		}
		if (u) {
			n.bindTexture(e.TEXTURE_CUBE_MAP, c.__webglTexture), ce(e.TEXTURE_CUBE_MAP, i);
			for (let n = 0; n < 6; n++) if (i.mipmaps.length > 0) for (let r = 0; r < i.mipmaps.length; r++) me(s.__webglFramebuffer[n][r], t, i, e.COLOR_ATTACHMENT0, e.TEXTURE_CUBE_MAP_POSITIVE_X + n, r);
			else me(s.__webglFramebuffer[n], t, i, e.COLOR_ATTACHMENT0, e.TEXTURE_CUBE_MAP_POSITIVE_X + n, 0);
			y(i) ? b(e.TEXTURE_CUBE_MAP) : i.mipmaps.length > 0 && e.texParameteri(e.TEXTURE_CUBE_MAP, e.TEXTURE_MAX_LEVEL, i.mipmaps.length - 1), n.unbindTexture();
		} else if (d) {
			for (let i = 0, a = l.length; i < a; i++) {
				let a = l[i], o = r.get(a), c = e.TEXTURE_2D;
				(t.isWebGL3DRenderTarget || t.isWebGLArrayRenderTarget) && (c = t.isWebGL3DRenderTarget ? e.TEXTURE_3D : e.TEXTURE_2D_ARRAY), n.bindTexture(c, o.__webglTexture), ce(c, a), me(s.__webglFramebuffer, t, a, e.COLOR_ATTACHMENT0 + i, c, 0), y(a) && b(c);
			}
			n.unbindTexture();
		} else {
			let r = e.TEXTURE_2D;
			if ((t.isWebGL3DRenderTarget || t.isWebGLArrayRenderTarget) && (r = t.isWebGL3DRenderTarget ? e.TEXTURE_3D : e.TEXTURE_2D_ARRAY), n.bindTexture(r, c.__webglTexture), ce(r, i), i.mipmaps.length > 0) for (let n = 0; n < i.mipmaps.length; n++) me(s.__webglFramebuffer[n], t, i, e.COLOR_ATTACHMENT0, r, n);
			else me(s.__webglFramebuffer, t, i, e.COLOR_ATTACHMENT0, r, 0);
			y(i) ? b(r) : i.mipmaps.length > 0 && e.texParameteri(r, e.TEXTURE_MAX_LEVEL, i.mipmaps.length - 1), n.unbindTexture();
		}
		t.depthBuffer && _e(t);
	}
	function ye(e) {
		let t = e.textures;
		for (let i = 0, a = t.length; i < a; i++) {
			let a = t[i];
			if (y(a) && a.mipmapsAutoUpdate === !0) {
				let t = x(e), i = r.get(a).__webglTexture;
				n.bindTexture(t, i), b(t), n.unbindTexture();
			}
		}
	}
	let be = [];
	function xe(t) {
		if (t.samples > 0) {
			if (Se(t) === !1) {
				let i = t.textures, a = t.width, o = t.height, s = e.COLOR_BUFFER_BIT, l = t.stencilBuffer ? e.DEPTH_STENCIL_ATTACHMENT : e.DEPTH_ATTACHMENT, u = r.get(t), d = i.length > 1;
				if (d) for (let t = 0; t < i.length; t++) n.bindFramebuffer(e.FRAMEBUFFER, u.__webglMultisampledFramebuffer), e.framebufferRenderbuffer(e.FRAMEBUFFER, e.COLOR_ATTACHMENT0 + t, e.RENDERBUFFER, null), n.bindFramebuffer(e.FRAMEBUFFER, u.__webglFramebuffer), e.framebufferTexture2D(e.DRAW_FRAMEBUFFER, e.COLOR_ATTACHMENT0 + t, e.TEXTURE_2D, null, 0);
				n.bindFramebuffer(e.READ_FRAMEBUFFER, u.__webglMultisampledFramebuffer), t.texture.mipmaps.length > 0 ? n.bindFramebuffer(e.DRAW_FRAMEBUFFER, u.__webglFramebuffer[0]) : n.bindFramebuffer(e.DRAW_FRAMEBUFFER, u.__webglFramebuffer);
				for (let n = 0; n < i.length; n++) {
					if (t.resolveDepthBuffer && (t.depthBuffer && (s |= e.DEPTH_BUFFER_BIT), t.stencilBuffer && t.resolveStencilBuffer && (s |= e.STENCIL_BUFFER_BIT)), d) {
						e.framebufferRenderbuffer(e.READ_FRAMEBUFFER, e.COLOR_ATTACHMENT0, e.RENDERBUFFER, u.__webglColorRenderbuffer[n]);
						let t = r.get(i[n]).__webglTexture;
						e.framebufferTexture2D(e.DRAW_FRAMEBUFFER, e.COLOR_ATTACHMENT0, e.TEXTURE_2D, t, 0);
					}
					e.blitFramebuffer(0, 0, a, o, 0, 0, a, o, s, e.NEAREST), c === !0 && (be.length = 0, be.push(e.COLOR_ATTACHMENT0 + n), t.depthBuffer && t.storeMultisampledDepthBuffer === !1 && be.push(l), e.invalidateFramebuffer(e.READ_FRAMEBUFFER, be));
				}
				if (n.bindFramebuffer(e.READ_FRAMEBUFFER, null), n.bindFramebuffer(e.DRAW_FRAMEBUFFER, null), d) for (let t = 0; t < i.length; t++) {
					n.bindFramebuffer(e.FRAMEBUFFER, u.__webglMultisampledFramebuffer), e.framebufferRenderbuffer(e.FRAMEBUFFER, e.COLOR_ATTACHMENT0 + t, e.RENDERBUFFER, u.__webglColorRenderbuffer[t]);
					let a = r.get(i[t]).__webglTexture;
					n.bindFramebuffer(e.FRAMEBUFFER, u.__webglFramebuffer), e.framebufferTexture2D(e.DRAW_FRAMEBUFFER, e.COLOR_ATTACHMENT0 + t, e.TEXTURE_2D, a, 0);
				}
				n.bindFramebuffer(e.DRAW_FRAMEBUFFER, u.__webglMultisampledFramebuffer);
			} else if (t.depthBuffer && t.storeMultisampledDepthBuffer === !1 && c) {
				let n = t.stencilBuffer ? e.DEPTH_STENCIL_ATTACHMENT : e.DEPTH_ATTACHMENT;
				e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER, [n]);
			}
		}
	}
	function V(e) {
		return Math.min(i.maxSamples, e.samples);
	}
	function Se(e) {
		let n = r.get(e);
		return e.samples > 0 && t.has("WEBGL_multisampled_render_to_texture") === !0 && n.__useRenderToTexture !== !1;
	}
	function H(e) {
		let t = o.render.frame;
		u.get(e) !== t && (u.set(e, t), e.update());
	}
	function U(e, t) {
		let n = e.colorSpace, r = e.format, i = e.type;
		return e.isCompressedTexture === !0 || e.isVideoTexture === !0 || n !== "srgb-linear" && n !== "" && (X.getTransfer(n) === "srgb" ? (r !== 1023 || i !== 1009) && W("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.") : G("WebGLTextures: Unsupported texture color space:", n)), t;
	}
	function Ce(e) {
		return typeof HTMLImageElement < "u" && e instanceof HTMLImageElement ? (l.width = e.naturalWidth || e.width, l.height = e.naturalHeight || e.height) : typeof VideoFrame < "u" && e instanceof VideoFrame ? (l.width = e.displayWidth, l.height = e.displayHeight) : (l.width = e.width, l.height = e.height), l;
	}
	this.allocateTextureUnit = ne, this.resetTextureUnits = F, this.getTextureUnits = te, this.setTextureUnits = I, this.setTexture2D = L, this.setTexture2DArray = ie, this.setTexture3D = ae, this.setTextureCube = oe, this.rebindTextures = ve, this.setupRenderTarget = B, this.updateRenderTargetMipmap = ye, this.updateMultisampleRenderTarget = xe, this.setupDepthRenderbuffer = _e, this.setupFrameBufferTexture = me, this.useMultisampledRTT = Se, this.dispose = j;
}
function Sp(e, t) {
	function n(n, r = "") {
		let i, a = X.getTransfer(r);
		if (n === 1009) return e.UNSIGNED_BYTE;
		if (n === 1017) return e.UNSIGNED_SHORT_4_4_4_4;
		if (n === 1018) return e.UNSIGNED_SHORT_5_5_5_1;
		if (n === 35902) return e.UNSIGNED_INT_5_9_9_9_REV;
		if (n === 35899) return e.UNSIGNED_INT_10F_11F_11F_REV;
		if (n === 1010) return e.BYTE;
		if (n === 1011) return e.SHORT;
		if (n === 1012) return e.UNSIGNED_SHORT;
		if (n === 1013) return e.INT;
		if (n === 1014) return e.UNSIGNED_INT;
		if (n === 1015) return e.FLOAT;
		if (n === 1016) return e.HALF_FLOAT;
		if (n === 1021) return e.ALPHA;
		if (n === 1022) return e.RGB;
		if (n === 1023) return e.RGBA;
		if (n === 1026) return e.DEPTH_COMPONENT;
		if (n === 1027) return e.DEPTH_STENCIL;
		if (n === 1028) return e.RED;
		if (n === 1029) return e.RED_INTEGER;
		if (n === 1030) return e.RG;
		if (n === 1031) return e.RG_INTEGER;
		if (n === 1033) return e.RGBA_INTEGER;
		if (n === 33776 || n === 33777 || n === 33778 || n === 33779) if (a === "srgb") if (i = t.get("WEBGL_compressed_texture_s3tc_srgb"), i !== null) {
			if (n === 33776) return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;
			if (n === 33777) return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;
			if (n === 33778) return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;
			if (n === 33779) return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT;
		} else return null;
		else if (i = t.get("WEBGL_compressed_texture_s3tc"), i !== null) {
			if (n === 33776) return i.COMPRESSED_RGB_S3TC_DXT1_EXT;
			if (n === 33777) return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;
			if (n === 33778) return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;
			if (n === 33779) return i.COMPRESSED_RGBA_S3TC_DXT5_EXT;
		} else return null;
		if (n === 35840 || n === 35841 || n === 35842 || n === 35843) if (i = t.get("WEBGL_compressed_texture_pvrtc"), i !== null) {
			if (n === 35840) return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;
			if (n === 35841) return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;
			if (n === 35842) return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;
			if (n === 35843) return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG;
		} else return null;
		if (n === 36196 || n === 37492 || n === 37496 || n === 37488 || n === 37489 || n === 37490 || n === 37491) if (i = t.get("WEBGL_compressed_texture_etc"), i !== null) {
			if (n === 36196 || n === 37492) return a === "srgb" ? i.COMPRESSED_SRGB8_ETC2 : i.COMPRESSED_RGB8_ETC2;
			if (n === 37496) return a === "srgb" ? i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC : i.COMPRESSED_RGBA8_ETC2_EAC;
			if (n === 37488) return i.COMPRESSED_R11_EAC;
			if (n === 37489) return i.COMPRESSED_SIGNED_R11_EAC;
			if (n === 37490) return i.COMPRESSED_RG11_EAC;
			if (n === 37491) return i.COMPRESSED_SIGNED_RG11_EAC;
		} else return null;
		if (n === 37808 || n === 37809 || n === 37810 || n === 37811 || n === 37812 || n === 37813 || n === 37814 || n === 37815 || n === 37816 || n === 37817 || n === 37818 || n === 37819 || n === 37820 || n === 37821) if (i = t.get("WEBGL_compressed_texture_astc"), i !== null) {
			if (n === 37808) return a === "srgb" ? i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR : i.COMPRESSED_RGBA_ASTC_4x4_KHR;
			if (n === 37809) return a === "srgb" ? i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR : i.COMPRESSED_RGBA_ASTC_5x4_KHR;
			if (n === 37810) return a === "srgb" ? i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR : i.COMPRESSED_RGBA_ASTC_5x5_KHR;
			if (n === 37811) return a === "srgb" ? i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR : i.COMPRESSED_RGBA_ASTC_6x5_KHR;
			if (n === 37812) return a === "srgb" ? i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR : i.COMPRESSED_RGBA_ASTC_6x6_KHR;
			if (n === 37813) return a === "srgb" ? i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR : i.COMPRESSED_RGBA_ASTC_8x5_KHR;
			if (n === 37814) return a === "srgb" ? i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR : i.COMPRESSED_RGBA_ASTC_8x6_KHR;
			if (n === 37815) return a === "srgb" ? i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR : i.COMPRESSED_RGBA_ASTC_8x8_KHR;
			if (n === 37816) return a === "srgb" ? i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR : i.COMPRESSED_RGBA_ASTC_10x5_KHR;
			if (n === 37817) return a === "srgb" ? i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR : i.COMPRESSED_RGBA_ASTC_10x6_KHR;
			if (n === 37818) return a === "srgb" ? i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR : i.COMPRESSED_RGBA_ASTC_10x8_KHR;
			if (n === 37819) return a === "srgb" ? i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR : i.COMPRESSED_RGBA_ASTC_10x10_KHR;
			if (n === 37820) return a === "srgb" ? i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR : i.COMPRESSED_RGBA_ASTC_12x10_KHR;
			if (n === 37821) return a === "srgb" ? i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR : i.COMPRESSED_RGBA_ASTC_12x12_KHR;
		} else return null;
		if (n === 36492 || n === 36494 || n === 36495) if (i = t.get("EXT_texture_compression_bptc"), i !== null) {
			if (n === 36492) return a === "srgb" ? i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT : i.COMPRESSED_RGBA_BPTC_UNORM_EXT;
			if (n === 36494) return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;
			if (n === 36495) return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT;
		} else return null;
		if (n === 36283 || n === 36284 || n === 36285 || n === 36286) if (i = t.get("EXT_texture_compression_rgtc"), i !== null) {
			if (n === 36283) return i.COMPRESSED_RED_RGTC1_EXT;
			if (n === 36284) return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;
			if (n === 36285) return i.COMPRESSED_RED_GREEN_RGTC2_EXT;
			if (n === 36286) return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT;
		} else return null;
		return n === 1020 ? e.UNSIGNED_INT_24_8 : e[n] === void 0 ? null : e[n];
	}
	return { convert: n };
}
var Cp = "\nvoid main() {\n\n	gl_Position = vec4( position, 1.0 );\n\n}", wp = "\nuniform sampler2DArray depthColor;\nuniform float depthWidth;\nuniform float depthHeight;\n\nvoid main() {\n\n	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );\n\n	if ( coord.x >= 1.0 ) {\n\n		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;\n\n	} else {\n\n		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;\n\n	}\n\n}", Tp = class {
	constructor() {
		this.texture = null, this.mesh = null, this.depthNear = 0, this.depthFar = 0;
	}
	init(e, t) {
		if (this.texture === null) {
			let n = new ul(e.texture);
			(e.depthNear !== t.depthNear || e.depthFar !== t.depthFar) && (this.depthNear = e.depthNear, this.depthFar = e.depthFar), this.texture = n;
		}
	}
	getMesh(e) {
		if (this.texture !== null && this.mesh === null) {
			let t = e.cameras[0].viewport, n = new xl({
				vertexShader: Cp,
				fragmentShader: wp,
				uniforms: {
					depthColor: { value: this.texture },
					depthWidth: { value: t.z },
					depthHeight: { value: t.w }
				}
			});
			this.mesh = new Hc(new fl(20, 20), n);
		}
		return this.mesh;
	}
	reset() {
		this.texture = null, this.mesh = null;
	}
	getDepthTexture() {
		return this.texture;
	}
}, Ep = class extends Ha {
	constructor(e, t) {
		super();
		let n = this, r = null, i = 1, a = null, o = "local-floor", s = 1, c = null, l = null, u = null, d = null, f = null, p = null, m = typeof XRWebGLBinding < "u", h = new Tp(), g = {}, _ = t.getContextAttributes(), v = null, y = null, b = [], x = [], S = new q(), C = null, w = null, T = new eu();
		T.viewport = new _o();
		let E = new eu();
		E.viewport = new _o();
		let D = [T, E], O = new au(), k = null, A = null;
		this.cameraAutoUpdate = !0, this.enabled = !1, this.isPresenting = !1, this.getController = function(e) {
			let t = b[e];
			return t === void 0 && (t = new Qo(), b[e] = t), t.getTargetRaySpace();
		}, this.getControllerGrip = function(e) {
			let t = b[e];
			return t === void 0 && (t = new Qo(), b[e] = t), t.getGripSpace();
		}, this.getHand = function(e) {
			let t = b[e];
			return t === void 0 && (t = new Qo(), b[e] = t), t.getHandSpace();
		};
		function j(e) {
			let t = x.indexOf(e.inputSource);
			if (t === -1) return;
			let n = b[t];
			n !== void 0 && (n.update(e.inputSource, e.frame, c || a), n.dispatchEvent({
				type: e.type,
				data: e.inputSource
			}));
		}
		function M() {
			r.removeEventListener("select", j), r.removeEventListener("selectstart", j), r.removeEventListener("selectend", j), r.removeEventListener("squeeze", j), r.removeEventListener("squeezestart", j), r.removeEventListener("squeezeend", j), r.removeEventListener("end", M), r.removeEventListener("inputsourceschange", N);
			for (let e = 0; e < b.length; e++) {
				let t = x[e];
				t !== null && (x[e] = null, b[e].disconnect(t));
			}
			k = null, A = null, h.reset();
			for (let e in g) delete g[e];
			if (e.setRenderTarget(v), f = null, d = null, u = null, r = null, y = null, I.stop(), n.isPresenting = !1, e.setPixelRatio(C), e.setSize(S.width, S.height, !1), w !== null) {
				let e = w.camera;
				e.fov = w.fov, e.zoom = w.zoom, e.updateProjectionMatrix(), w = null;
			}
			n.dispatchEvent({ type: "sessionend" });
		}
		this.setFramebufferScaleFactor = function(e) {
			i = e, n.isPresenting === !0 && W("WebXRManager: Cannot change framebuffer scale while presenting.");
		}, this.setReferenceSpaceType = function(e) {
			o = e, n.isPresenting === !0 && W("WebXRManager: Cannot change reference space type while presenting.");
		}, this.getReferenceSpace = function() {
			return c || a;
		}, this.setReferenceSpace = function(e) {
			c = e;
		}, this.getBaseLayer = function() {
			return d === null ? f : d;
		}, this.getBinding = function() {
			return u === null && m && (u = new XRWebGLBinding(r, t)), u;
		}, this.getFrame = function() {
			return p;
		}, this.getSession = function() {
			return r;
		}, this.setSession = async function(l) {
			if (r = l, r !== null) {
				if (v = e.getRenderTarget(), r.addEventListener("select", j), r.addEventListener("selectstart", j), r.addEventListener("selectend", j), r.addEventListener("squeeze", j), r.addEventListener("squeezestart", j), r.addEventListener("squeezeend", j), r.addEventListener("end", M), r.addEventListener("inputsourceschange", N), _.xrCompatible !== !0 && await t.makeXRCompatible(), C = e.getPixelRatio(), e.getSize(S), m && "createProjectionLayer" in XRWebGLBinding.prototype) {
					let n = null, a = null, o = null;
					_.depth && (o = _.stencil ? t.DEPTH24_STENCIL8 : t.DEPTH_COMPONENT24, n = _.stencil ? Ei : Ti, a = _.stencil ? yi : mi);
					let s = {
						colorFormat: t.RGBA8,
						depthFormat: o,
						scaleFactor: i
					};
					u = this.getBinding(), d = u.createProjectionLayer(s), r.updateRenderState({ layers: [d] }), e.setPixelRatio(1), e.setSize(d.textureWidth, d.textureHeight, !1), y = new yo(d.textureWidth, d.textureHeight, {
						format: wi,
						type: li,
						depthTexture: new cl(d.textureWidth, d.textureHeight, a, void 0, void 0, void 0, void 0, void 0, void 0, n),
						stencilBuffer: _.stencil,
						colorSpace: e.outputColorSpace,
						samples: _.antialias ? 4 : 0,
						resolveDepthBuffer: d.ignoreDepthValues === !1,
						resolveStencilBuffer: d.ignoreDepthValues === !1,
						storeMultisampledDepthBuffer: d.ignoreDepthValues === !1,
						storeMultisampledStencilBuffer: d.ignoreDepthValues === !1
					});
				} else {
					let n = {
						antialias: _.antialias,
						alpha: !0,
						depth: _.depth,
						stencil: _.stencil,
						framebufferScaleFactor: i
					};
					f = new XRWebGLLayer(r, t, n), r.updateRenderState({ baseLayer: f }), e.setPixelRatio(1), e.setSize(f.framebufferWidth, f.framebufferHeight, !1), y = new yo(f.framebufferWidth, f.framebufferHeight, {
						format: wi,
						type: li,
						colorSpace: e.outputColorSpace,
						stencilBuffer: _.stencil,
						resolveDepthBuffer: f.ignoreDepthValues === !1,
						resolveStencilBuffer: f.ignoreDepthValues === !1,
						storeMultisampledDepthBuffer: f.ignoreDepthValues === !1,
						storeMultisampledStencilBuffer: f.ignoreDepthValues === !1
					});
				}
				y.isXRRenderTarget = !0, this.setFoveation(s), c = null, a = await r.requestReferenceSpace(o), I.setContext(r), I.start(), n.isPresenting = !0, n.dispatchEvent({ type: "sessionstart" });
			}
		}, this.getEnvironmentBlendMode = function() {
			if (r !== null) return r.environmentBlendMode;
		}, this.getDepthTexture = function() {
			return h.getDepthTexture();
		};
		function N(e) {
			for (let t = 0; t < e.removed.length; t++) {
				let n = e.removed[t], r = x.indexOf(n);
				r >= 0 && (x[r] = null, b[r].disconnect(n));
			}
			for (let t = 0; t < e.added.length; t++) {
				let n = e.added[t], r = x.indexOf(n);
				if (r === -1) {
					for (let e = 0; e < b.length; e++) if (e >= x.length) {
						x.push(n), r = e;
						break;
					} else if (x[e] === null) {
						x[e] = n, r = e;
						break;
					}
					if (r === -1) break;
				}
				let i = b[r];
				i && i.connect(n);
			}
		}
		function ee(e, t) {
			t === null ? e.matrixWorld.copy(e.matrix) : e.matrixWorld.multiplyMatrices(t.matrixWorld, e.matrix), e.matrixWorldInverse.copy(e.matrixWorld).invert();
		}
		this.updateCamera = function(e) {
			if (r === null) return;
			let t = e.near, n = e.far;
			h.texture !== null && (h.depthNear > 0 && (t = h.depthNear), h.depthFar > 0 && (n = h.depthFar)), O.near = E.near = T.near = t, O.far = E.far = T.far = n, (k !== O.near || A !== O.far) && (r.updateRenderState({
				depthNear: O.near,
				depthFar: O.far
			}), k = O.near, A = O.far), O.layers.mask = e.layers.mask | 6, T.layers.mask = O.layers.mask & -5, E.layers.mask = O.layers.mask & -3;
			let i = e.parent, a = O.cameras;
			ee(O, i);
			for (let e = 0; e < a.length; e++) ee(a[e], i);
			O.projectionMatrix.copy(T.projectionMatrix), O.projectionMatrixInverse.copy(T.projectionMatrixInverse), w === null && e.isPerspectiveCamera && (w = {
				camera: e,
				fov: e.fov,
				zoom: e.zoom
			}), P(e, O, i);
		};
		function P(e, t, n) {
			n === null ? e.matrix.copy(t.matrixWorld) : (e.matrix.copy(n.matrixWorld), e.matrix.invert(), e.matrix.multiply(t.matrixWorld)), e.matrix.decompose(e.position, e.quaternion, e.scale), e.updateMatrixWorld(!0), e.projectionMatrix.copy(t.projectionMatrix), e.projectionMatrixInverse.copy(t.projectionMatrixInverse), e.isPerspectiveCamera && (e.fov = Ga * 2 * Math.atan(1 / e.projectionMatrix.elements[5]), e.zoom = 1);
		}
		this.getCamera = function() {
			return O;
		}, this.getFoveation = function() {
			if (!(d === null && f === null)) return s;
		}, this.setFoveation = function(e) {
			s = e, d !== null && (d.fixedFoveation = e), f !== null && f.fixedFoveation !== void 0 && (f.fixedFoveation = e);
		}, this.hasDepthSensing = function() {
			return h.texture !== null;
		}, this.getDepthSensingMesh = function() {
			return h.getMesh(O);
		}, this.getCameraTexture = function(e) {
			return g[e];
		};
		let F = null;
		function te(t, i) {
			if (l = i.getViewerPose(c || a), p = i, l !== null) {
				let t = l.views;
				f !== null && (e.setRenderTargetFramebuffer(y, f.framebuffer), e.setRenderTarget(y));
				let i = !1;
				t.length !== O.cameras.length && (O.cameras.length = 0, i = !0);
				for (let n = 0; n < t.length; n++) {
					let r = t[n], a = null;
					if (f !== null) a = f.getViewport(r);
					else {
						let t = u.getViewSubImage(d, r);
						a = t.viewport, n === 0 && (e.setRenderTargetTextures(y, t.colorTexture, t.depthStencilTexture), e.setRenderTarget(y));
					}
					let o = D[n];
					o === void 0 && (o = new eu(), o.layers.enable(n), o.viewport = new _o(), D[n] = o), o.matrix.fromArray(r.transform.matrix), o.matrix.decompose(o.position, o.quaternion, o.scale), o.projectionMatrix.fromArray(r.projectionMatrix), o.projectionMatrixInverse.copy(o.projectionMatrix).invert(), o.viewport.set(a.x, a.y, a.width, a.height), n === 0 && (O.matrix.copy(o.matrix), O.matrix.decompose(O.position, O.quaternion, O.scale)), i === !0 && O.cameras.push(o);
				}
				let a = r.enabledFeatures;
				if (a && a.includes("depth-sensing") && r.depthUsage == "gpu-optimized" && m) {
					u = n.getBinding();
					let e = u.getDepthInformation(t[0]);
					e && e.isValid && e.texture && h.init(e, r.renderState);
				}
				if (a && a.includes("camera-access") && m) {
					e.state.unbindTexture(), u = n.getBinding();
					for (let e = 0; e < t.length; e++) {
						let n = t[e].camera;
						if (n) {
							let e = g[n];
							e || (e = new ul(), g[n] = e);
							let t = u.getCameraImage(n);
							e.sourceTexture = t;
						}
					}
				}
			}
			for (let e = 0; e < b.length; e++) {
				let t = x[e], n = b[e];
				t !== null && n !== void 0 && n.update(t, i, c || a);
			}
			F && F(t, i), i.detectedPlanes && n.dispatchEvent({
				type: "planesdetected",
				data: i
			}), p = null;
		}
		let I = new wu();
		I.setAnimationLoop(te), this.setAnimationLoop = function(e) {
			F = e;
		}, this.dispose = function() {};
	}
}, Dp = /*@__PURE__*/ new So(), Op = /*@__PURE__*/ new Y();
Op.set(-1, 0, 0, 0, 1, 0, 0, 0, 1);
function kp(e, t) {
	function n(e, t) {
		e.matrixAutoUpdate === !0 && e.updateMatrix(), t.value.copy(e.matrix);
	}
	function r(t, n) {
		n.color.getRGB(t.fogColor.value, _l(e)), n.isFog ? (t.fogNear.value = n.near, t.fogFar.value = n.far) : n.isFogExp2 && (t.fogDensity.value = n.density);
	}
	function i(e, t, n, r, i) {
		t.isNodeMaterial ? t.uniformsNeedUpdate = !1 : t.isMeshBasicMaterial ? a(e, t) : t.isMeshLambertMaterial ? (a(e, t), t.envMap && (e.envMapIntensity.value = t.envMapIntensity)) : t.isMeshToonMaterial ? (a(e, t), d(e, t)) : t.isMeshPhongMaterial ? (a(e, t), u(e, t), t.envMap && (e.envMapIntensity.value = t.envMapIntensity)) : t.isMeshStandardMaterial ? (a(e, t), f(e, t), t.isMeshPhysicalMaterial && p(e, t, i)) : t.isMeshMatcapMaterial ? (a(e, t), m(e, t)) : t.isMeshDepthMaterial ? a(e, t) : t.isMeshDistanceMaterial ? (a(e, t), h(e, t)) : t.isMeshNormalMaterial ? a(e, t) : t.isLineBasicMaterial ? (o(e, t), t.isLineDashedMaterial && s(e, t)) : t.isPointsMaterial ? c(e, t, n, r) : t.isSpriteMaterial ? l(e, t) : t.isShadowMaterial ? (e.color.value.copy(t.color), e.opacity.value = t.opacity) : t.isShaderMaterial && (t.uniformsNeedUpdate = !1);
	}
	function a(e, r) {
		e.opacity.value = r.opacity, r.color && e.diffuse.value.copy(r.color), r.emissive && e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity), r.map && (e.map.value = r.map, n(r.map, e.mapTransform)), r.alphaMap && (e.alphaMap.value = r.alphaMap, n(r.alphaMap, e.alphaMapTransform)), r.bumpMap && (e.bumpMap.value = r.bumpMap, n(r.bumpMap, e.bumpMapTransform), e.bumpScale.value = r.bumpScale, r.side === 1 && (e.bumpScale.value *= -1)), r.normalMap && (e.normalMap.value = r.normalMap, n(r.normalMap, e.normalMapTransform), e.normalScale.value.copy(r.normalScale), r.side === 1 && e.normalScale.value.negate()), r.displacementMap && (e.displacementMap.value = r.displacementMap, n(r.displacementMap, e.displacementMapTransform), e.displacementScale.value = r.displacementScale, e.displacementBias.value = r.displacementBias), r.emissiveMap && (e.emissiveMap.value = r.emissiveMap, n(r.emissiveMap, e.emissiveMapTransform)), r.specularMap && (e.specularMap.value = r.specularMap, n(r.specularMap, e.specularMapTransform)), r.alphaTest > 0 && (e.alphaTest.value = r.alphaTest);
		let i = t.get(r), a = i.envMap, o = i.envMapRotation;
		a && (e.envMap.value = a, e.envMapRotation.value.setFromMatrix4(Dp.makeRotationFromEuler(o)).transpose(), a.isCubeTexture && a.isRenderTargetTexture === !1 && e.envMapRotation.value.premultiply(Op), e.reflectivity.value = r.reflectivity, e.ior.value = r.ior, e.refractionRatio.value = r.refractionRatio), r.lightMap && (e.lightMap.value = r.lightMap, e.lightMapIntensity.value = r.lightMapIntensity, n(r.lightMap, e.lightMapTransform)), r.aoMap && (e.aoMap.value = r.aoMap, e.aoMapIntensity.value = r.aoMapIntensity, n(r.aoMap, e.aoMapTransform));
	}
	function o(e, t) {
		e.diffuse.value.copy(t.color), e.opacity.value = t.opacity, t.map && (e.map.value = t.map, n(t.map, e.mapTransform));
	}
	function s(e, t) {
		e.dashSize.value = t.dashSize, e.totalSize.value = t.dashSize + t.gapSize, e.scale.value = t.scale;
	}
	function c(e, t, r, i) {
		e.diffuse.value.copy(t.color), e.opacity.value = t.opacity, e.size.value = t.size * r, e.scale.value = i * .5, t.map && (e.map.value = t.map, n(t.map, e.uvTransform)), t.alphaMap && (e.alphaMap.value = t.alphaMap, n(t.alphaMap, e.alphaMapTransform)), t.alphaTest > 0 && (e.alphaTest.value = t.alphaTest);
	}
	function l(e, t) {
		e.diffuse.value.copy(t.color), e.opacity.value = t.opacity, e.rotation.value = t.rotation, t.map && (e.map.value = t.map, n(t.map, e.mapTransform)), t.alphaMap && (e.alphaMap.value = t.alphaMap, n(t.alphaMap, e.alphaMapTransform)), t.alphaTest > 0 && (e.alphaTest.value = t.alphaTest);
	}
	function u(e, t) {
		e.specular.value.copy(t.specular), e.shininess.value = Math.max(t.shininess, 1e-4);
	}
	function d(e, t) {
		t.gradientMap && (e.gradientMap.value = t.gradientMap);
	}
	function f(e, t) {
		e.metalness.value = t.metalness, t.metalnessMap && (e.metalnessMap.value = t.metalnessMap, n(t.metalnessMap, e.metalnessMapTransform)), e.roughness.value = t.roughness, t.roughnessMap && (e.roughnessMap.value = t.roughnessMap, n(t.roughnessMap, e.roughnessMapTransform)), t.envMap && (e.envMapIntensity.value = t.envMapIntensity);
	}
	function p(e, t, r) {
		e.ior.value = t.ior, t.diffuseRoughness > 0 && (e.diffuseRoughness.value = t.diffuseRoughness, t.diffuseRoughnessMap && (e.diffuseRoughnessMap.value = t.diffuseRoughnessMap, n(t.diffuseRoughnessMap, e.diffuseRoughnessMapTransform))), t.sheen > 0 && (e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen), e.sheenRoughness.value = t.sheenRoughness, t.sheenColorMap && (e.sheenColorMap.value = t.sheenColorMap, n(t.sheenColorMap, e.sheenColorMapTransform)), t.sheenRoughnessMap && (e.sheenRoughnessMap.value = t.sheenRoughnessMap, n(t.sheenRoughnessMap, e.sheenRoughnessMapTransform))), t.clearcoat > 0 && (e.clearcoat.value = t.clearcoat, e.clearcoatRoughness.value = t.clearcoatRoughness, t.clearcoatMap && (e.clearcoatMap.value = t.clearcoatMap, n(t.clearcoatMap, e.clearcoatMapTransform)), t.clearcoatRoughnessMap && (e.clearcoatRoughnessMap.value = t.clearcoatRoughnessMap, n(t.clearcoatRoughnessMap, e.clearcoatRoughnessMapTransform)), t.clearcoatNormalMap && (e.clearcoatNormalMap.value = t.clearcoatNormalMap, n(t.clearcoatNormalMap, e.clearcoatNormalMapTransform), e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale), t.side === 1 && e.clearcoatNormalScale.value.negate())), t.dispersion > 0 && (e.dispersion.value = t.dispersion), t.retroreflectivity > 0 && (e.retroreflectivity.value = t.retroreflectivity), t.iridescence > 0 && (e.iridescence.value = t.iridescence, e.iridescenceIOR.value = t.iridescenceIOR, e.iridescenceThicknessMinimum.value = t.iridescenceThicknessMinimum, e.iridescenceThicknessMaximum.value = t.iridescenceThicknessMaximum, t.iridescenceMap && (e.iridescenceMap.value = t.iridescenceMap, n(t.iridescenceMap, e.iridescenceMapTransform)), t.iridescenceThicknessMap && (e.iridescenceThicknessMap.value = t.iridescenceThicknessMap, n(t.iridescenceThicknessMap, e.iridescenceThicknessMapTransform))), t.transmission > 0 && (e.transmission.value = t.transmission, e.transmissionSamplerMap.value = r.texture, e.transmissionSamplerSize.value.set(r.width, r.height), t.transmissionMap && (e.transmissionMap.value = t.transmissionMap, n(t.transmissionMap, e.transmissionMapTransform)), e.thickness.value = t.thickness, t.thicknessMap && (e.thicknessMap.value = t.thicknessMap, n(t.thicknessMap, e.thicknessMapTransform)), e.attenuationDistance.value = t.attenuationDistance, e.attenuationColor.value.copy(t.attenuationColor)), t.anisotropy > 0 && (e.anisotropyVector.value.set(t.anisotropy * Math.cos(t.anisotropyRotation), t.anisotropy * Math.sin(t.anisotropyRotation)), t.anisotropyMap && (e.anisotropyMap.value = t.anisotropyMap, n(t.anisotropyMap, e.anisotropyMapTransform))), e.specularIntensity.value = t.specularIntensity, e.specularColor.value.copy(t.specularColor), t.specularColorMap && (e.specularColorMap.value = t.specularColorMap, n(t.specularColorMap, e.specularColorMapTransform)), t.specularIntensityMap && (e.specularIntensityMap.value = t.specularIntensityMap, n(t.specularIntensityMap, e.specularIntensityMapTransform));
	}
	function m(e, t) {
		t.matcap && (e.matcap.value = t.matcap);
	}
	function h(e, n) {
		let r = t.get(n).light;
		e.referencePosition.value.setFromMatrixPosition(r.matrixWorld), e.nearDistance.value = r.shadow.camera.near, e.farDistance.value = r.shadow.camera.far;
	}
	return {
		refreshFogUniforms: r,
		refreshMaterialUniforms: i
	};
}
function Ap(e, t, n, r) {
	let i = {}, a = {};
	function o(e, t) {
		let n = t.program;
		r.uniformBlockBinding(e, n, i[e.id]);
	}
	function s(e, n) {
		let o = i[e.id];
		o === void 0 && (m(e), o = c(e), i[e.id] = o, e.addEventListener("dispose", g));
		let s = n.program;
		r.updateUBOMapping(e, s);
		let u = t.render.frame;
		a[e.id] !== u && (l(e), a[e.id] = u);
	}
	function c(t) {
		let n = e.createBuffer(), r = t.__size, i = t.usage;
		return e.bindBuffer(e.UNIFORM_BUFFER, n), e.bufferData(e.UNIFORM_BUFFER, r, i), e.bindBuffer(e.UNIFORM_BUFFER, null), n;
	}
	function l(t) {
		let n = i[t.id], r = t.uniforms, a = t.__cache;
		e.bindBuffer(e.UNIFORM_BUFFER, n);
		for (let e = 0, t = r.length; e < t; e++) {
			let t = r[e];
			if (Array.isArray(t)) for (let n = 0, r = t.length; n < r; n++) u(t[n], e, n, a);
			else u(t, e, 0, a);
		}
		e.bindBuffer(e.UNIFORM_BUFFER, null);
	}
	function u(t, n, r, i) {
		if (f(t, n, r, i) === !0) {
			let n = t.__offset, r = t.value;
			if (Array.isArray(r)) {
				let e = 0;
				for (let n = 0; n < r.length; n++) {
					let i = r[n], a = h(i, !0);
					d(i, t.__data, e), e += a.storage / Float32Array.BYTES_PER_ELEMENT;
				}
			} else d(r, t.__data, 0);
			e.bufferSubData(e.UNIFORM_BUFFER, n, t.__data);
		}
	}
	function d(e, t, n) {
		typeof e == "number" || typeof e == "boolean" ? t[n] = e : e.isMatrix3 ? (t[n] = e.elements[0], t[n + 1] = e.elements[1], t[n + 2] = e.elements[2], t[n + 3] = 0, t[n + 4] = e.elements[3], t[n + 5] = e.elements[4], t[n + 6] = e.elements[5], t[n + 7] = 0, t[n + 8] = e.elements[6], t[n + 9] = e.elements[7], t[n + 10] = e.elements[8], t[n + 11] = 0) : ArrayBuffer.isView(e) ? t.set(e.subarray(0, t.length - n), n) : e.toArray(t, n);
	}
	function f(e, t, n, r) {
		let i = e.value, a = t + "_" + n;
		if (Array.isArray(i)) {
			r[a] === void 0 && (r[a] = []);
			let e = r[a], t = !1;
			for (let n = 0; n < i.length; n++) p(i[n], e, n) === !0 && (t = !0);
			return t;
		}
		return p(i, r, a);
	}
	function p(e, t, n) {
		if (t[n] === void 0) return typeof e == "number" || typeof e == "boolean" ? t[n] = e : ArrayBuffer.isView(e) ? t[n] = e.slice() : t[n] = e.clone(), !0;
		{
			let r = t[n];
			if (typeof e == "number" || typeof e == "boolean") {
				if (r !== e) return t[n] = e, !0;
			} else if (ArrayBuffer.isView(e)) return !0;
			else if (r.equals(e) === !1) return r.copy(e), !0;
		}
		return !1;
	}
	function m(e) {
		let t = e.uniforms, n = 0;
		for (let e = 0, r = t.length; e < r; e++) {
			let r = Array.isArray(t[e]) ? t[e] : [t[e]];
			for (let i = 0, a = r.length; i < a; i++) {
				let a = r[i], o = Array.isArray(a.value) ? a.value : [a.value], s = Array.isArray(t[e]) || Array.isArray(a.value), c = n;
				for (let e = 0, t = o.length; e < t; e++) {
					let t = o[e], r = h(t, s), i = n % 16, a = i % r.boundary, l = i + a;
					n += a, l !== 0 && 16 - l < r.storage && (n += 16 - l), e === 0 && (c = n), n += r.storage;
				}
				a.__data = new (a.type === "int" ? Int32Array : a.type === "uint" ? Uint32Array : Float32Array)((n - c) / Float32Array.BYTES_PER_ELEMENT), a.__offset = c;
			}
		}
		let r = n % 16;
		return r > 0 && (n += 16 - r), e.__size = n, e.__cache = {}, this;
	}
	function h(e, t) {
		let n = {
			boundary: 0,
			storage: 0
		};
		return typeof e == "number" || typeof e == "boolean" ? (n.boundary = 4, n.storage = 4) : e.isVector2 ? (n.boundary = 8, n.storage = 8) : e.isVector3 || e.isColor ? (n.boundary = 16, n.storage = 12) : e.isVector4 ? (n.boundary = 16, n.storage = 16) : e.isMatrix3 ? (n.boundary = 16, n.storage = 48) : e.isMatrix4 ? (n.boundary = 16, n.storage = 64) : e.isTexture ? W("WebGLRenderer: Texture samplers can not be part of an uniforms group.") : ArrayBuffer.isView(e) ? (n.boundary = 16, n.storage = e.byteLength) : W("WebGLRenderer: Unsupported uniform value type.", e), t === !0 && (n.boundary = 16, n.storage = Math.ceil(n.storage / 16) * 16), n;
	}
	function g(t) {
		let n = t.target;
		n.removeEventListener("dispose", g), e.deleteBuffer(i[n.id]), delete i[n.id], delete a[n.id];
	}
	function _() {
		for (let t in i) e.deleteBuffer(i[t]);
		i = {}, a = {};
	}
	return {
		bind: o,
		update: s,
		dispose: _
	};
}
var jp = new Uint16Array([
	12469,
	15057,
	12620,
	14925,
	13266,
	14620,
	13807,
	14376,
	14323,
	13990,
	14545,
	13625,
	14713,
	13328,
	14840,
	12882,
	14931,
	12528,
	14996,
	12233,
	15039,
	11829,
	15066,
	11525,
	15080,
	11295,
	15085,
	10976,
	15082,
	10705,
	15073,
	10495,
	13880,
	14564,
	13898,
	14542,
	13977,
	14430,
	14158,
	14124,
	14393,
	13732,
	14556,
	13410,
	14702,
	12996,
	14814,
	12596,
	14891,
	12291,
	14937,
	11834,
	14957,
	11489,
	14958,
	11194,
	14943,
	10803,
	14921,
	10506,
	14893,
	10278,
	14858,
	9960,
	14484,
	14039,
	14487,
	14025,
	14499,
	13941,
	14524,
	13740,
	14574,
	13468,
	14654,
	13106,
	14743,
	12678,
	14818,
	12344,
	14867,
	11893,
	14889,
	11509,
	14893,
	11180,
	14881,
	10751,
	14852,
	10428,
	14812,
	10128,
	14765,
	9754,
	14712,
	9466,
	14764,
	13480,
	14764,
	13475,
	14766,
	13440,
	14766,
	13347,
	14769,
	13070,
	14786,
	12713,
	14816,
	12387,
	14844,
	11957,
	14860,
	11549,
	14868,
	11215,
	14855,
	10751,
	14825,
	10403,
	14782,
	10044,
	14729,
	9651,
	14666,
	9352,
	14599,
	9029,
	14967,
	12835,
	14966,
	12831,
	14963,
	12804,
	14954,
	12723,
	14936,
	12564,
	14917,
	12347,
	14900,
	11958,
	14886,
	11569,
	14878,
	11247,
	14859,
	10765,
	14828,
	10401,
	14784,
	10011,
	14727,
	9600,
	14660,
	9289,
	14586,
	8893,
	14508,
	8533,
	15111,
	12234,
	15110,
	12234,
	15104,
	12216,
	15092,
	12156,
	15067,
	12010,
	15028,
	11776,
	14981,
	11500,
	14942,
	11205,
	14902,
	10752,
	14861,
	10393,
	14812,
	9991,
	14752,
	9570,
	14682,
	9252,
	14603,
	8808,
	14519,
	8445,
	14431,
	8145,
	15209,
	11449,
	15208,
	11451,
	15202,
	11451,
	15190,
	11438,
	15163,
	11384,
	15117,
	11274,
	15055,
	10979,
	14994,
	10648,
	14932,
	10343,
	14871,
	9936,
	14803,
	9532,
	14729,
	9218,
	14645,
	8742,
	14556,
	8381,
	14461,
	8020,
	14365,
	7603,
	15273,
	10603,
	15272,
	10607,
	15267,
	10619,
	15256,
	10631,
	15231,
	10614,
	15182,
	10535,
	15118,
	10389,
	15042,
	10167,
	14963,
	9787,
	14883,
	9447,
	14800,
	9115,
	14710,
	8665,
	14615,
	8318,
	14514,
	7911,
	14411,
	7507,
	14279,
	7198,
	15314,
	9675,
	15313,
	9683,
	15309,
	9712,
	15298,
	9759,
	15277,
	9797,
	15229,
	9773,
	15166,
	9668,
	15084,
	9487,
	14995,
	9274,
	14898,
	8910,
	14800,
	8539,
	14697,
	8234,
	14590,
	7790,
	14479,
	7409,
	14367,
	7067,
	14178,
	6621,
	15337,
	8619,
	15337,
	8631,
	15333,
	8677,
	15325,
	8769,
	15305,
	8871,
	15264,
	8940,
	15202,
	8909,
	15119,
	8775,
	15022,
	8565,
	14916,
	8328,
	14804,
	8009,
	14688,
	7614,
	14569,
	7287,
	14448,
	6888,
	14321,
	6483,
	14088,
	6171,
	15350,
	7402,
	15350,
	7419,
	15347,
	7480,
	15340,
	7613,
	15322,
	7804,
	15287,
	7973,
	15229,
	8057,
	15148,
	8012,
	15046,
	7846,
	14933,
	7611,
	14810,
	7357,
	14682,
	7069,
	14552,
	6656,
	14421,
	6316,
	14251,
	5948,
	14007,
	5528,
	15356,
	5942,
	15356,
	5977,
	15353,
	6119,
	15348,
	6294,
	15332,
	6551,
	15302,
	6824,
	15249,
	7044,
	15171,
	7122,
	15070,
	7050,
	14949,
	6861,
	14818,
	6611,
	14679,
	6349,
	14538,
	6067,
	14398,
	5651,
	14189,
	5311,
	13935,
	4958,
	15359,
	4123,
	15359,
	4153,
	15356,
	4296,
	15353,
	4646,
	15338,
	5160,
	15311,
	5508,
	15263,
	5829,
	15188,
	6042,
	15088,
	6094,
	14966,
	6001,
	14826,
	5796,
	14678,
	5543,
	14527,
	5287,
	14377,
	4985,
	14133,
	4586,
	13869,
	4257,
	15360,
	1563,
	15360,
	1642,
	15358,
	2076,
	15354,
	2636,
	15341,
	3350,
	15317,
	4019,
	15273,
	4429,
	15203,
	4732,
	15105,
	4911,
	14981,
	4932,
	14836,
	4818,
	14679,
	4621,
	14517,
	4386,
	14359,
	4156,
	14083,
	3795,
	13808,
	3437,
	15360,
	122,
	15360,
	137,
	15358,
	285,
	15355,
	636,
	15344,
	1274,
	15322,
	2177,
	15281,
	2765,
	15215,
	3223,
	15120,
	3451,
	14995,
	3569,
	14846,
	3567,
	14681,
	3466,
	14511,
	3305,
	14344,
	3121,
	14037,
	2800,
	13753,
	2467,
	15360,
	0,
	15360,
	1,
	15359,
	21,
	15355,
	89,
	15346,
	253,
	15325,
	479,
	15287,
	796,
	15225,
	1148,
	15133,
	1492,
	15008,
	1749,
	14856,
	1882,
	14685,
	1886,
	14506,
	1783,
	14324,
	1608,
	13996,
	1398,
	13702,
	1183
]), Mp = null;
function Np() {
	return Mp === null && (Mp = new Gc(jp, 16, 16, ki, gi), Mp.name = "DFG_LUT", Mp.minFilter = oi, Mp.magFilter = oi, Mp.wrapS = ti, Mp.wrapT = ti, Mp.generateMipmaps = !1, Mp.needsUpdate = !0), Mp;
}
var Pp = class {
	constructor(e = {}) {
		let { canvas: t = Pa(), context: n = null, depth: r = !0, stencil: i = !1, alpha: a = !1, antialias: o = !1, premultipliedAlpha: s = !0, preserveDrawingBuffer: c = !1, powerPreference: l = "default", failIfMajorPerformanceCaveat: u = !1, reversedDepthBuffer: d = !1, outputBufferType: f = li } = e;
		this.isWebGLRenderer = !0;
		let p;
		if (n !== null) {
			if (typeof WebGLRenderingContext < "u" && n instanceof WebGLRenderingContext) throw Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");
			p = n.getContextAttributes().alpha;
		} else p = a;
		let m = f, h = /* @__PURE__ */ new Set([
			ji,
			Ai,
			Oi
		]), g = /* @__PURE__ */ new Set([
			li,
			mi,
			fi,
			yi,
			_i,
			vi
		]), _ = /* @__PURE__ */ new Uint32Array(4), v = /* @__PURE__ */ new Int32Array(4), y = {
			textures: [],
			min: [],
			max: [],
			resolution: []
		}, b = null, x = null, S = [], C = [], w = null;
		this.domElement = t, this.debug = {
			checkShaderErrors: !0,
			diagnostics: { keywords: !1 },
			onShaderError: null
		}, this.autoClear = !0, this.autoClearColor = !0, this.autoClearDepth = !0, this.autoClearStencil = !0, this.sortObjects = !0, this.clippingPlanes = [], this.localClippingEnabled = !1, this.toneMapping = 0, this.toneMappingExposure = 1, this.transmissionResolutionScale = 1;
		let T = this, E = !1, D = null, O = null, k = null, A = null;
		this._outputColorSpace = Sa;
		let j = 0, M = 0, N = null, ee = -1, P = null, F = new _o(), te = new _o(), I = null, ne = new Z(0), re = 0, L = t.width, ie = t.height, ae = 1, oe = null, R = null, z = new _o(0, 0, L, ie), se = new _o(0, 0, L, ie), ce = !1, le = new il(), ue = new ol(), de = !1, fe = !1, pe = new So(), me = new J(), he = new _o(), ge = {
			background: null,
			fog: null,
			environment: null,
			overrideMaterial: null,
			isScene: !0
		}, _e = !1;
		function ve() {
			return N === null ? ae : 1;
		}
		let B = n;
		function ye(e, n) {
			return t.getContext(e, n);
		}
		let be, xe, V, Se, H, U, Ce, we, Te, Ee, De, Oe, ke, Ae, je, Me, Ne, Pe, Fe, Ie, Le, Re, ze;
		try {
			let e = {
				alpha: !0,
				depth: r,
				stencil: i,
				antialias: o,
				premultipliedAlpha: s,
				preserveDrawingBuffer: c,
				powerPreference: l,
				failIfMajorPerformanceCaveat: u
			};
			if ("setAttribute" in t && t.setAttribute("data-engine", "three.js r187"), t.addEventListener("webglcontextlost", He, !1), t.addEventListener("webglcontextrestored", Ue, !1), t.addEventListener("webglcontextcreationerror", We, !1), B === null) {
				let t = "webgl2";
				if (B = ye(t, e), B === null) throw ye(t) ? Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.") : Error("THREE.WebGLRenderer: Error creating WebGL context.");
			}
			Be();
		} catch (e) {
			throw t.removeEventListener("webglcontextlost", He, !1), t.removeEventListener("webglcontextrestored", Ue, !1), t.removeEventListener("webglcontextcreationerror", We, !1), G("WebGLRenderer: " + e.message), e;
		}
		function Be() {
			be = new $u(B), be.init(), Le = new Sp(B, be), xe = new Nu(B, be, e, Le), V = new bp(B, be), xe.reversedDepthBuffer && d && V.buffers.depth.setReversed(!0), O = B.createFramebuffer(), k = B.createFramebuffer(), A = B.createFramebuffer(), Se = new nd(B), H = new ep(), U = new xp(B, be, V, H, xe, Le, Se), Ce = new Qu(T), we = new Tu(B), Re = new ju(B, we), Te = new ed(B, we, Se, Re), Ee = new id(B, Te, we, Re, Se), Pe = new rd(B, xe, U), je = new Pu(H), De = new $f(T, Ce, be, xe, Re, je), Oe = new kp(T, H), ke = new ip(), Ae = new dp(be), Ne = new Au(T, Ce, V, Ee, p, s), Me = new yp(T, Ee, xe), ze = new Ap(B, Se, xe, V), Fe = new Mu(B, be, Se), Ie = new td(B, be, Se), Se.programs = De.programs, T.capabilities = xe, T.extensions = be, T.properties = H, T.renderLists = ke, T.shadowMap = Me, T.state = V, T.info = Se;
		}
		m !== 1009 && (w = new od(m, t.width, t.height, o, r, i));
		let Ve = new Ep(T, B);
		this.xr = Ve, this.getContext = function() {
			return B;
		}, this.getContextAttributes = function() {
			return B.getContextAttributes();
		}, this.forceContextLoss = function() {
			let e = be.get("WEBGL_lose_context");
			e && e.loseContext();
		}, this.forceContextRestore = function() {
			let e = be.get("WEBGL_lose_context");
			e && e.restoreContext();
		}, this.getPixelRatio = function() {
			return ae;
		}, this.setPixelRatio = function(e) {
			e !== void 0 && (ae = e, this.setSize(L, ie, !1));
		}, this.getSize = function(e) {
			return e.set(L, ie);
		}, this.setSize = function(e, n, r = !0) {
			if (Ve.isPresenting) {
				W("WebGLRenderer: Can't change size while VR device is presenting.");
				return;
			}
			L = e, ie = n, t.width = Math.floor(e * ae), t.height = Math.floor(n * ae), r === !0 && (t.style.width = e + "px", t.style.height = n + "px"), w !== null && w.setSize(t.width, t.height), this.setViewport(0, 0, e, n);
		}, this.getDrawingBufferSize = function(e) {
			return e.set(L * ae, ie * ae).floor();
		}, this.setDrawingBufferSize = function(e, n, r) {
			L = e, ie = n, ae = r, t.width = Math.floor(e * r), t.height = Math.floor(n * r), this.setViewport(0, 0, e, n);
		}, this.setEffects = function(e) {
			if (m === 1009) {
				G("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");
				return;
			}
			if (e) {
				for (let t = 0; t < e.length; t++) if (e[t].isOutputPass === !0) {
					W("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");
					break;
				}
			}
			w.setEffects(e || []);
		}, this.getCurrentViewport = function(e) {
			return e.copy(F);
		}, this.getViewport = function(e) {
			return e.copy(z);
		}, this.setViewport = function(e, t, n, r) {
			e.isVector4 ? z.set(e.x, e.y, e.z, e.w) : z.set(e, t, n, r), V.viewport(F.copy(z).multiplyScalar(ve()).round());
		}, this.getScissor = function(e) {
			return e.copy(se);
		}, this.setScissor = function(e, t, n, r) {
			e.isVector4 ? se.set(e.x, e.y, e.z, e.w) : se.set(e, t, n, r), V.scissor(te.copy(se).multiplyScalar(ve()).round());
		}, this.getScissorTest = function() {
			return ce;
		}, this.setScissorTest = function(e) {
			V.setScissorTest(ce = e);
		}, this.setOpaqueSort = function(e) {
			oe = e;
		}, this.setTransparentSort = function(e) {
			R = e;
		}, this.getClearColor = function(e) {
			return e.copy(Ne.getClearColor());
		}, this.setClearColor = function() {
			Ne.setClearColor(...arguments);
		}, this.getClearAlpha = function() {
			return Ne.getClearAlpha();
		}, this.setClearAlpha = function() {
			Ne.setClearAlpha(...arguments);
		}, this.clear = function(e = !0, t = !0, n = !0) {
			let r = 0;
			if (e) {
				let e = !1;
				if (N !== null) {
					let t = N.texture.format;
					e = h.has(t);
				}
				if (e) {
					let e = N.texture.type, t = g.has(e), n = Ne.getClearColor(), r = Ne.getClearAlpha(), i = n.r, a = n.g, o = n.b;
					t ? (_[0] = i, _[1] = a, _[2] = o, _[3] = r, B.clearBufferuiv(B.COLOR, 0, _)) : (v[0] = i, v[1] = a, v[2] = o, v[3] = r, B.clearBufferiv(B.COLOR, 0, v));
				} else r |= B.COLOR_BUFFER_BIT;
			}
			t && (r |= B.DEPTH_BUFFER_BIT, this.state.buffers.depth.setMask(!0)), n && (r |= B.STENCIL_BUFFER_BIT, this.state.buffers.stencil.setMask(4294967295)), r !== 0 && B.clear(r);
		}, this.clearColor = function() {
			this.clear(!0, !1, !1);
		}, this.clearDepth = function() {
			this.clear(!1, !0, !1);
		}, this.clearStencil = function() {
			this.clear(!1, !1, !0);
		}, this.setNodesHandler = function(e) {
			e.setRenderer(this), D = e;
		}, this.dispose = function() {
			t.removeEventListener("webglcontextlost", He, !1), t.removeEventListener("webglcontextrestored", Ue, !1), t.removeEventListener("webglcontextcreationerror", We, !1), Ne.dispose(), ke.dispose(), Ae.dispose(), U.dispose(), H.dispose(), Ce.dispose(), Ee.dispose(), Te.dispose(), Re.dispose(), ze.dispose(), De.dispose(), Ve.dispose(), Ve.removeEventListener("sessionstart", Ze), Ve.removeEventListener("sessionend", Qe), $e.stop();
		};
		function He(e) {
			e.preventDefault(), La("WebGLRenderer: Context Lost."), E = !0;
		}
		function Ue() {
			La("WebGLRenderer: Context Restored."), E = !1;
			let e = Se.autoReset, t = Me.enabled, n = Me.autoUpdate, r = Me.needsUpdate, i = Me.type;
			Be(), Se.autoReset = e, Me.enabled = t, Me.autoUpdate = n, Me.needsUpdate = r, Me.type = i;
		}
		function We(e) {
			G("WebGLRenderer: A WebGL context could not be created. Reason: ", e.statusMessage);
		}
		function Ge(e) {
			let t = e.target;
			t.removeEventListener("dispose", Ge), Ke(t);
		}
		function Ke(e) {
			qe(e), H.remove(e);
		}
		function qe(e) {
			let t = H.get(e).programs;
			t !== void 0 && (t.forEach(function(e) {
				De.releaseProgram(e);
			}), e.isShaderMaterial && De.releaseShaderCache(e));
		}
		this.renderBufferDirect = function(e, t, n, r, i, a) {
			t === null && (t = ge);
			let o = i.isMesh && i.matrixWorld.determinantAffine() < 0, s = ut(e, t, n, r, i);
			V.setMaterial(r, o);
			let c = n.index, l = 1;
			if (r.wireframe === !0) {
				if (c = Te.getWireframeAttribute(n), c === void 0) return;
				l = 2;
			}
			let u = n.drawRange, d = n.attributes.position, f = u.start * l, p = (u.start + u.count) * l;
			a !== null && (f = Math.max(f, a.start * l), p = Math.min(p, (a.start + a.count) * l)), c === null ? d != null && (f = Math.max(f, 0), p = Math.min(p, d.count)) : (f = Math.max(f, 0), p = Math.min(p, c.count));
			let m = p - f;
			if (m < 0 || m === Infinity) return;
			Re.setup(i, r, s, n, c);
			let h, g = Fe;
			if (c !== null && (h = we.get(c), g = Ie, g.setIndex(h)), i.isMesh) r.wireframe === !0 ? (V.setLineWidth(r.wireframeLinewidth * ve()), g.setMode(B.LINES)) : g.setMode(B.TRIANGLES);
			else if (i.isLine) {
				let e = r.linewidth;
				e === void 0 && (e = 1), V.setLineWidth(e * ve()), i.isLineSegments ? g.setMode(B.LINES) : i.isLineLoop ? g.setMode(B.LINE_LOOP) : g.setMode(B.LINE_STRIP);
			} else i.isPoints ? g.setMode(B.POINTS) : i.isSprite && g.setMode(B.TRIANGLES);
			if (i.isBatchedMesh) if (be.get("WEBGL_multi_draw")) g.renderMultiDraw(i._multiDrawStarts, i._multiDrawCounts, i._multiDrawCount);
			else {
				let e = i._multiDrawStarts, t = i._multiDrawCounts, n = i._multiDrawCount, a = c ? we.get(c).bytesPerElement : 1, o = H.get(r).currentProgram.getUniforms();
				for (let r = 0; r < n; r++) o.setValue(B, "_gl_DrawID", r), g.render(e[r] / a, t[r]);
			}
			else if (i.isInstancedMesh) g.renderInstances(f, m, i.count);
			else if (n.isInstancedBufferGeometry) {
				let e = n._maxInstanceCount === void 0 ? Infinity : n._maxInstanceCount, t = Math.min(n.instanceCount, e);
				g.renderInstances(f, m, t);
			} else g.render(f, m);
		};
		function Je(e, t, n, r) {
			D !== null && e.isNodeMaterial && D.setObject(r, e), de === !0 && je.setState(e, n, !1), e.transparent === !0 && e.side === 2 && e.forceSinglePass === !1 ? (e.side = 1, e.needsUpdate = !0, ot(e, t, r), e.side = 0, e.needsUpdate = !0, ot(e, t, r), e.side = 2) : ot(e, t, r);
		}
		this.compile = function(e, t, n = null) {
			n === null && (n = e), D !== null && D.renderStart(e, t, n), x = Ae.get(n), x.init(t), C.push(x), n.traverseVisible(function(e) {
				e.isLight && e.layers.test(t.layers) && (x.pushLight(e), e.castShadow && x.pushShadow(e));
			}), e !== n && e.traverseVisible(function(e) {
				e.isLight && e.layers.test(t.layers) && (x.pushLight(e), e.castShadow && x.pushShadow(e));
			}), x.setupLights(), D !== null && D.updateLights(x.state.lightsArray), fe = this.localClippingEnabled, de = je.init(this.clippingPlanes, fe), de === !0 && je.setGlobalState(this.clippingPlanes, t), D !== null && Me.render(x.state.shadowsArray, n, t);
			let r = /* @__PURE__ */ new Set();
			return e.traverse(function(e) {
				if (!(e.isMesh || e.isPoints || e.isLine || e.isSprite)) return;
				let i = e.material;
				if (i) if (Array.isArray(i)) for (let a = 0; a < i.length; a++) {
					let o = i[a];
					Je(o, n, t, e), r.add(o);
				}
				else Je(i, n, t, e), r.add(i);
			}), x = C.pop(), D !== null && D.renderEnd(), r;
		}, this.compileAsync = function(e, t, n = null) {
			let r = this.compile(e, t, n);
			return new Promise((t) => {
				function n() {
					if (r.forEach(function(e) {
						let t = H.get(e).currentProgram;
						(t === void 0 || t.isReady()) && r.delete(e);
					}), r.size === 0) {
						t(e);
						return;
					}
					setTimeout(n, 10);
				}
				be.get("KHR_parallel_shader_compile") === null ? setTimeout(n, 10) : n();
			});
		};
		let Ye = null;
		function Xe(e) {
			Ye && Ye(e);
		}
		function Ze() {
			$e.stop();
		}
		function Qe() {
			$e.start();
		}
		let $e = new wu();
		$e.setAnimationLoop(Xe), typeof self < "u" && $e.setContext(self), this.setAnimationLoop = function(e) {
			Ye = e, Ve.setAnimationLoop(e), e === null ? $e.stop() : $e.start();
		}, Ve.addEventListener("sessionstart", Ze), Ve.addEventListener("sessionend", Qe), this.render = function(e, t) {
			if (t !== void 0 && t.isCamera !== !0) {
				G("WebGLRenderer.render: camera is not an instance of THREE.Camera.");
				return;
			}
			if (E === !0) return;
			D !== null && D.renderStart(e, t);
			let n = Ve.enabled === !0 && Ve.isPresenting === !0, r = w !== null && (N === null || n) && w.begin(T, N);
			if (e.matrixWorldAutoUpdate === !0 && e.updateMatrixWorld(), t.parent === null && t.matrixWorldAutoUpdate === !0 && t.updateMatrixWorld(), Ve.enabled === !0 && Ve.isPresenting === !0 && (w === null || w.isCompositing() === !1) && (Ve.cameraAutoUpdate === !0 && Ve.updateCamera(t), t = Ve.getCamera()), e.isScene === !0 && e.onBeforeRender(T, e, t, N), x = Ae.get(e, C.length), x.init(t), x.state.textureUnits = U.getTextureUnits(), C.push(x), pe.multiplyMatrices(t.projectionMatrix, t.matrixWorldInverse), t.isArrayCamera ? ue.setFromArrayCamera(t) : le.setFromProjectionMatrix(pe, Aa, t.reversedDepth), fe = this.localClippingEnabled, de = je.init(this.clippingPlanes, fe), b = ke.get(e, S.length), b.init(), S.push(b), this.info.render.frame++, Ve.enabled === !0 && Ve.isPresenting === !0) {
				let e = T.xr.getDepthSensingMesh();
				e !== null && et(e, t, -Infinity, T.sortObjects);
			}
			et(e, t, 0, T.sortObjects), b.finish(), D !== null && D.updateLights(x.state.lightsArray), T.sortObjects === !0 && b.sort(oe, R), _e = Ve.enabled === !1 || Ve.isPresenting === !1 || Ve.hasDepthSensing() === !1, _e && Ne.addToRenderList(b, e), this.info.autoReset === !0 && this.info.reset(), de === !0 && je.beginShadows();
			let i = x.state.shadowsArray;
			if (Me.render(i, e, t), de === !0 && je.endShadows(), (r && w.hasRenderPass()) === !1) {
				let n = b.opaque, r = b.transmissive;
				if (x.setupLights(), t.isArrayCamera) {
					let i = t.cameras;
					if (r.length > 0) for (let t = 0, a = i.length; t < a; t++) {
						let a = i[t];
						nt(n, r, e, a);
					}
					_e && Ne.render(e);
					for (let t = 0, n = i.length; t < n; t++) {
						let n = i[t];
						tt(b, e, n, n.viewport);
					}
				} else r.length > 0 && nt(n, r, e, t), _e && Ne.render(e), tt(b, e, t);
			}
			N !== null && M === 0 && (U.updateMultisampleRenderTarget(N), U.updateRenderTargetMipmap(N)), r && w.end(T), e.isScene === !0 && e.onAfterRender(T, e, t), Re.resetDefaultState(), ee = -1, P = null, C.pop(), C.length > 0 ? (x = C[C.length - 1], U.setTextureUnits(x.state.textureUnits), de === !0 && je.setGlobalState(T.clippingPlanes, x.state.camera)) : x = null, S.pop(), b = S.length > 0 ? S[S.length - 1] : null, D !== null && D.renderEnd();
		};
		function et(e, t, n, r) {
			if (e.visible === !1) return;
			if (e.layers.test(t.layers)) {
				if (e.isGroup) n = e.renderOrder;
				else if (e.isLOD) e.autoUpdate === !0 && e.update(t);
				else if (e.isLight) x.pushLight(e), e.castShadow && x.pushShadow(e);
				else if (e.isSprite) {
					let i = t.isArrayCamera ? ue : le;
					if (!e.frustumCulled || e.intersectsFrustum(i)) {
						r && he.setFromMatrixPosition(e.matrixWorld).applyMatrix4(pe);
						let i = Ee.update(e), a = e.material;
						a.visible && b.push(e, i, a, n, he.z, null, t);
					}
				} else if (e.isMesh || e.isLine || e.isPoints) {
					let i = t.isArrayCamera ? ue : le;
					if (!e.frustumCulled || e.intersectsFrustum(i)) {
						let i = Ee.update(e), a = e.material;
						if (r && (e.boundingSphere === void 0 ? (i.boundingSphere === null && i.computeBoundingSphere(), he.copy(i.boundingSphere.center)) : (e.boundingSphere === null && e.computeBoundingSphere(), he.copy(e.boundingSphere.center)), he.applyMatrix4(e.matrixWorld).applyMatrix4(pe)), Array.isArray(a)) {
							let r = i.groups;
							for (let o = 0, s = r.length; o < s; o++) {
								let s = r[o], c = a[s.materialIndex];
								c && c.visible && b.push(e, i, c, n, he.z, s, t);
							}
						} else a.visible && b.push(e, i, a, n, he.z, null, t);
					}
				}
			}
			let i = e.children;
			for (let e = 0, a = i.length; e < a; e++) et(i[e], t, n, r);
		}
		function tt(e, t, n, r) {
			let { opaque: i, transmissive: a, transparent: o } = e;
			x.setupLightsView(n), de === !0 && je.setGlobalState(T.clippingPlanes, n), r && V.viewport(F.copy(r)), i.length > 0 && rt(i, t, n), a.length > 0 && rt(a, t, n), o.length > 0 && rt(o, t, n), V.buffers.depth.setTest(!0), V.buffers.depth.setMask(!0), V.buffers.color.setMask(!0), V.setPolygonOffset(!1);
		}
		function nt(e, t, n, r) {
			if ((n.isScene === !0 ? n.overrideMaterial : null) !== null) return;
			if (x.state.transmissionRenderTarget[r.id] === void 0) {
				let e = be.has("EXT_color_buffer_half_float") || be.has("EXT_color_buffer_float");
				x.state.transmissionRenderTarget[r.id] = new yo(1, 1, {
					generateMipmaps: !0,
					type: e ? gi : li,
					minFilter: ci,
					samples: Math.max(4, xe.samples),
					stencilBuffer: i,
					resolveDepthBuffer: !1,
					resolveStencilBuffer: !1,
					storeMultisampledDepthBuffer: !1,
					storeMultisampledStencilBuffer: !1,
					colorSpace: X.workingColorSpace
				});
			}
			let a = x.state.transmissionRenderTarget[r.id], o = r.viewport || F;
			a.setSize(o.z * T.transmissionResolutionScale, o.w * T.transmissionResolutionScale);
			let s = T.getRenderTarget(), c = T.getActiveCubeFace(), l = T.getActiveMipmapLevel();
			T.setRenderTarget(a), T.getClearColor(ne), re = T.getClearAlpha(), re < 1 && T.setClearColor(16777215, .5), T.clear(), _e && Ne.render(n);
			let u = T.toneMapping;
			T.toneMapping = 0;
			let d = r.viewport;
			if (r.viewport !== void 0 && (r.viewport = void 0), x.setupLightsView(r), de === !0 && je.setGlobalState(T.clippingPlanes, r), rt(e, n, r), U.updateMultisampleRenderTarget(a), U.updateRenderTargetMipmap(a), be.has("WEBGL_multisampled_render_to_texture") === !1) {
				let e = !1;
				for (let i = 0, a = t.length; i < a; i++) {
					let { object: a, geometry: o, material: s, group: c } = t[i];
					if (s.side === 2 && a.layers.test(r.layers)) {
						let t = s.side;
						s.side = 1, s.needsUpdate = !0, it(a, n, r, o, s, c), s.side = t, s.needsUpdate = !0, e = !0;
					}
				}
				e === !0 && (U.updateMultisampleRenderTarget(a), U.updateRenderTargetMipmap(a));
			}
			T.setRenderTarget(s, c, l), T.setClearColor(ne, re), d !== void 0 && (r.viewport = d), T.toneMapping = u;
		}
		function rt(e, t, n) {
			let r = t.isScene === !0 ? t.overrideMaterial : null;
			for (let i = 0, a = e.length; i < a; i++) {
				let a = e[i], { object: o, geometry: s, group: c } = a, l = a.material;
				l.allowOverride === !0 && r !== null && (l = r), o.layers.test(n.layers) && it(o, t, n, s, l, c);
			}
		}
		function it(e, t, n, r, i, a) {
			D !== null && i.isNodeMaterial && D.setObject(e, i), e.onBeforeRender(T, t, n, r, i, a), e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse, e.matrixWorld), e.normalMatrix.getNormalMatrix(e.modelViewMatrix), i.onBeforeRender(T, t, n, r, e, a), i.transparent === !0 && i.side === 2 && i.forceSinglePass === !1 ? (i.side = 1, i.needsUpdate = !0, T.renderBufferDirect(n, t, r, i, e, a), i.side = 0, i.needsUpdate = !0, T.renderBufferDirect(n, t, r, i, e, a), i.side = 2) : T.renderBufferDirect(n, t, r, i, e, a), e.onAfterRender(T, t, n, r, i, a);
		}
		function at(e) {
			let t = 0;
			for (let n of e) n.texture !== null && t++;
			return t;
		}
		function ot(e, t, n) {
			t.isScene !== !0 && (t = ge);
			let r = H.get(e), i = x.state.lights, a = x.state.shadowsArray, o = i.state.version, s = De.getParameters(e, i.state, a, t, n, x.state.lightProbeGridArray), c = De.getProgramCacheKey(s), l = r.programs;
			r.environment = e.isMeshStandardMaterial || e.isMeshLambertMaterial || e.isMeshPhongMaterial ? t.environment : null, r.fog = t.fog;
			let u = e.isMeshStandardMaterial || e.isMeshLambertMaterial && !e.envMap || e.isMeshPhongMaterial && !e.envMap;
			r.envMap = Ce.get(e.envMap || r.environment, u), r.envMapRotation = r.environment !== null && e.envMap === null ? t.environmentRotation : e.envMapRotation, l === void 0 && (e.addEventListener("dispose", Ge), l = /* @__PURE__ */ new Map(), r.programs = l, r.programVariants = /* @__PURE__ */ new Map());
			let d = l.get(c);
			if (d !== void 0) {
				if (r.currentProgram === d && r.lightsStateVersion === o) return lt(e, s), d;
			} else s.uniforms = De.getUniforms(e), D !== null && e.isNodeMaterial && D.build(e, n, s), e.onBeforeCompile(s, T), d = De.acquireProgram(s, c), l.set(c, d), r.uniforms = s.uniforms;
			let f = r.uniforms;
			return (!e.isShaderMaterial && !e.isRawShaderMaterial || e.clipping === !0) && (f.clippingPlanes = je.uniform), lt(e, s), r.needsLights = ft(e), r.lightsStateVersion = o, r.needsLights && (f.ambientLightColor.value = i.state.ambient, f.lightProbe.value = i.state.probe, f.sunLights.value = i.state.sun, f.sunLightShadows.value = i.state.sunShadow, f.directionalLights.value = i.state.directional, f.directionalLightShadows.value = i.state.directionalShadow, f.spotLights.value = i.state.spot, f.spotLightShadows.value = i.state.spotShadow, f.rectAreaLights.value = i.state.rectArea, f.ltc_1.value = i.state.rectAreaLTC1, f.ltc_2.value = i.state.rectAreaLTC2, f.pointLights.value = i.state.point, f.pointLightShadows.value = i.state.pointShadow, f.hemisphereLights.value = i.state.hemi, f.sunShadowMatrix.value = i.state.sunShadowMatrix, f.sunShadowCascade.value = i.state.sunShadowCascade, f.directionalShadowMatrix.value = i.state.directionalShadowMatrix, f.spotLightMatrix.value = i.state.spotLightMatrix, f.spotLightMap.value = i.state.spotLightMap, f.pointShadowMatrix.value = i.state.pointShadowMatrix), r.numLightProbeGrids = at(x.state.lightProbeGridArray), r.currentProgram = d, r.uniformsList = null, d;
		}
		function st(e, t, n, r, i) {
			let a = H.get(e), o = a.currentProgram.id + "," + r + "," + i, s = a.programVariants.get(o);
			return s === void 0 ? (s = ot(e, t, n), a.programVariants.set(o, s)) : (a.currentProgram = s, a.uniformsList = null, a.outputColorSpace = r, a.toneMapping = i), s;
		}
		function ct(e) {
			if (e.uniformsList === null) {
				let t = e.currentProgram.getUniforms();
				e.uniformsList = gf.seqWithValue(t.seq, e.uniforms);
			}
			return e.uniformsList;
		}
		function lt(e, t) {
			let n = H.get(e);
			n.outputColorSpace = t.outputColorSpace, n.batching = t.batching, n.batchingColor = t.batchingColor, n.instancing = t.instancing, n.instancingColor = t.instancingColor, n.instancingMorph = t.instancingMorph, n.skinning = t.skinning, n.morphTargets = t.morphTargets, n.morphNormals = t.morphNormals, n.morphColors = t.morphColors, n.morphTargetsCount = t.morphTargetsCount, n.numClippingPlanes = t.numClippingPlanes, n.numIntersection = t.numClipIntersection, n.vertexAlphas = t.vertexAlphas, n.vertexTangents = t.vertexTangents, n.toneMapping = t.toneMapping;
		}
		function ut(e, t, n, r, i) {
			t.isScene !== !0 && (t = ge), U.resetTextureUnits();
			let a = t.fog, o = r.isMeshStandardMaterial || r.isMeshLambertMaterial || r.isMeshPhongMaterial ? t.environment : null, s = N === null ? T.outputColorSpace : N.isXRRenderTarget === !0 ? N.texture.colorSpace : X.workingColorSpace, c = r.isMeshStandardMaterial || r.isMeshLambertMaterial && !r.envMap || r.isMeshPhongMaterial && !r.envMap, l = Ce.get(r.envMap || o, c), u = r.vertexColors === !0 && !!n.attributes.color && n.attributes.color.itemSize === 4, d = !!n.attributes.tangent && (!!r.normalMap || r.anisotropy > 0), f = !!n.morphAttributes.position, p = !!n.morphAttributes.normal, m = !!n.morphAttributes.color, h = 0;
			r.toneMapped && (N === null || N.isXRRenderTarget === !0) && (h = T.toneMapping);
			let g = n.morphAttributes.position || n.morphAttributes.normal || n.morphAttributes.color, _ = g === void 0 ? 0 : g.length, v = H.get(r), b = x.state.lights;
			if (de === !0 && (fe === !0 || e !== P)) {
				let t = e === P && r.id === ee;
				je.setState(r, e, t);
			}
			let S = !1, C = !1;
			r.version === v.__version ? v.needsLights && v.lightsStateVersion !== b.state.version || i.isBatchedMesh && v.batching === !1 || !i.isBatchedMesh && v.batching === !0 || i.isBatchedMesh && v.batchingColor === !0 && i._colorsTexture === null || i.isBatchedMesh && v.batchingColor === !1 && i._colorsTexture !== null || i.isInstancedMesh && v.instancing === !1 || !i.isInstancedMesh && v.instancing === !0 || i.isSkinnedMesh && v.skinning === !1 || !i.isSkinnedMesh && v.skinning === !0 || i.isInstancedMesh && v.instancingColor === !0 && i.instanceColor === null || i.isInstancedMesh && v.instancingColor === !1 && i.instanceColor !== null || i.isInstancedMesh && v.instancingMorph === !0 && i.morphTexture === null || i.isInstancedMesh && v.instancingMorph === !1 && i.morphTexture !== null ? S = !0 : v.envMap === l ? r.fog === !0 && v.fog !== a || v.numClippingPlanes !== void 0 && (v.numClippingPlanes !== je.numPlanes || v.numIntersection !== je.numIntersection) ? S = !0 : v.vertexAlphas === u && v.vertexTangents === d && v.morphTargets === f && v.morphNormals === p && v.morphColors === m && v.morphTargetsCount === _ && v.numLightProbeGrids === at(x.state.lightProbeGridArray) ? (v.outputColorSpace !== s || v.toneMapping !== h) && (C = !0) : S = !0 : S = !0 : (S = !0, v.__version = r.version);
			let w = v.currentProgram;
			(S === !0 || C === !0) && (w = C === !0 ? st(r, t, i, s, h) : ot(r, t, i), D && r.isNodeMaterial && D.onUpdateProgram(r, w, v));
			let E = !1, O = !1, k = !1, A = w.getUniforms(), j = v.uniforms;
			if (V.useProgram(w.program) && (E = !0, O = !0, k = !0), r.id !== ee && (ee = r.id, O = !0), E || P !== e) {
				V.buffers.depth.getReversed() && e.reversedDepth !== !0 && (e._reversedDepth = !0, e.updateProjectionMatrix()), A.setValue(B, "projectionMatrix", e.projectionMatrix), A.setValue(B, "viewMatrix", e.matrixWorldInverse);
				let t = A.map.cameraPosition;
				t !== void 0 && t.setValue(B, me.setFromMatrixPosition(e.matrixWorld)), xe.logarithmicDepthBuffer && A.setValue(B, "logDepthBufFC", 2 / (Math.log(e.far + 1) / Math.LN2)), (r.isMeshPhongMaterial || r.isMeshToonMaterial || r.isMeshLambertMaterial || r.isMeshBasicMaterial || r.isMeshStandardMaterial || r.isShaderMaterial) && A.setValue(B, "isOrthographic", e.isOrthographicCamera === !0), P !== e && (P = e, O = !0, k = !0);
			}
			if (v.needsLights && (b.state.sunShadowMap.length > 0 && A.setValue(B, "sunShadowMap", b.state.sunShadowMap, U), b.state.directionalShadowMap.length > 0 && A.setValue(B, "directionalShadowMap", b.state.directionalShadowMap, U), b.state.spotShadowMap.length > 0 && A.setValue(B, "spotShadowMap", b.state.spotShadowMap, U), b.state.pointShadowMap.length > 0 && A.setValue(B, "pointShadowMap", b.state.pointShadowMap, U)), i.isSkinnedMesh) {
				A.setOptional(B, i, "bindMatrix"), A.setOptional(B, i, "bindMatrixInverse");
				let e = i.skeleton;
				e && (e.boneTexture === null && e.computeBoneTexture(), A.setValue(B, "boneTexture", e.boneTexture, U));
			}
			i.isBatchedMesh && (A.setOptional(B, i, "batchingTexture"), A.setValue(B, "batchingTexture", i._matricesTexture, U), A.setOptional(B, i, "batchingIdTexture"), A.setValue(B, "batchingIdTexture", i._indirectTexture, U), A.setOptional(B, i, "batchingColorTexture"), i._colorsTexture !== null && A.setValue(B, "batchingColorTexture", i._colorsTexture, U));
			let M = n.morphAttributes;
			if ((M.position !== void 0 || M.normal !== void 0 || M.color !== void 0) && Pe.update(i, n, w), (O || v.receiveShadow !== i.receiveShadow) && (v.receiveShadow = i.receiveShadow, A.setValue(B, "receiveShadow", i.receiveShadow)), (r.isMeshStandardMaterial || r.isMeshLambertMaterial || r.isMeshPhongMaterial) && r.envMap === null && t.environment !== null && (j.envMapIntensity.value = t.environmentIntensity), j.dfgLUT !== void 0 && (j.dfgLUT.value = Np()), O) {
				if (A.setValue(B, "toneMappingExposure", T.toneMappingExposure), v.needsLights && dt(j, k), a && r.fog === !0 && Oe.refreshFogUniforms(j, a), Oe.refreshMaterialUniforms(j, r, ae, ie, x.state.transmissionRenderTarget[e.id]), v.needsLights && v.numLightProbeGrids > 0) {
					let e = y, t = 0;
					for (let n of x.state.lightProbeGridArray) n.texture !== null && (e.textures[t] = n.texture, e.min[t] = n.boundingBox.min, e.max[t] = n.boundingBox.max, e.resolution[t] = n.resolution, t++);
					for (let n in e) e[n].length = t;
					j.probesSH.value = e.textures, j.probesMin.value = e.min, j.probesMax.value = e.max, j.probesResolution.value = e.resolution;
				}
				gf.upload(B, ct(v), j, U);
			}
			if (r.isShaderMaterial && r.uniformsNeedUpdate === !0 && (gf.upload(B, ct(v), j, U), r.uniformsNeedUpdate = !1), r.isSpriteMaterial && A.setValue(B, "center", i.center), A.setValue(B, "modelViewMatrix", i.modelViewMatrix), A.setValue(B, "normalMatrix", i.normalMatrix), A.setValue(B, "modelMatrix", i.matrixWorld), r.uniformsGroups !== void 0) {
				let e = r.uniformsGroups;
				for (let t = 0, n = e.length; t < n; t++) {
					let n = e[t];
					ze.update(n, w), ze.bind(n, w);
				}
			}
			return w;
		}
		function dt(e, t) {
			e.ambientLightColor.needsUpdate = t, e.lightProbe.needsUpdate = t, e.sunLights.needsUpdate = t, e.sunLightShadows.needsUpdate = t, e.directionalLights.needsUpdate = t, e.directionalLightShadows.needsUpdate = t, e.pointLights.needsUpdate = t, e.pointLightShadows.needsUpdate = t, e.spotLights.needsUpdate = t, e.spotLightShadows.needsUpdate = t, e.rectAreaLights.needsUpdate = t, e.hemisphereLights.needsUpdate = t;
		}
		function ft(e) {
			return e.isMeshLambertMaterial || e.isMeshToonMaterial || e.isMeshPhongMaterial || e.isMeshStandardMaterial || e.isShadowMaterial || e.isShaderMaterial && e.lights === !0;
		}
		this.getActiveCubeFace = function() {
			return j;
		}, this.getActiveMipmapLevel = function() {
			return M;
		}, this.getRenderTarget = function() {
			return N;
		}, this.setRenderTargetTextures = function(e, t, n) {
			let r = H.get(e);
			r.__autoAllocateDepthBuffer = e.resolveDepthBuffer === !1, r.__autoAllocateDepthBuffer === !1 && (r.__useRenderToTexture = !1), H.get(e.texture).__webglTexture = t, H.get(e.depthTexture).__webglTexture = r.__autoAllocateDepthBuffer ? void 0 : n, r.__hasExternalTextures = !0;
		}, this.setRenderTargetFramebuffer = function(e, t) {
			let n = H.get(e);
			n.__webglFramebuffer = t, n.__useDefaultFramebuffer = t === void 0;
		}, this.setRenderTarget = function(e, t = 0, n = 0) {
			N = e, j = t, M = n;
			let r = null, i = !1, a = !1;
			if (e) {
				let o = H.get(e);
				if (o.__useDefaultFramebuffer !== void 0) {
					V.bindFramebuffer(B.FRAMEBUFFER, o.__webglFramebuffer), F.copy(e.viewport), te.copy(e.scissor), I = e.scissorTest, V.viewport(F), V.scissor(te), V.setScissorTest(I), ee = -1;
					return;
				} else if (o.__webglFramebuffer === void 0) U.setupRenderTarget(e);
				else if (o.__hasExternalTextures) U.rebindTextures(e, H.get(e.texture).__webglTexture, H.get(e.depthTexture).__webglTexture);
				else if (e.depthBuffer) {
					let t = e.depthTexture;
					if (o.__boundDepthTexture !== t) {
						if (t !== null && H.has(t) && (e.width !== t.image.width || e.height !== t.image.height)) throw Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");
						U.setupDepthRenderbuffer(e);
					}
				}
				let s = e.texture;
				(s.isData3DTexture || s.isDataArrayTexture || s.isCompressedArrayTexture) && (a = !0);
				let c = H.get(e).__webglFramebuffer;
				e.isWebGLCubeRenderTarget ? (r = Array.isArray(c[t]) ? c[t][n] : c[t], i = !0) : r = e.samples > 0 && U.useMultisampledRTT(e) === !1 ? H.get(e).__webglMultisampledFramebuffer : Array.isArray(c) ? c[n] : c, F.copy(e.viewport), te.copy(e.scissor), I = e.scissorTest;
			} else F.copy(z).multiplyScalar(ae).floor(), te.copy(se).multiplyScalar(ae).floor(), I = ce;
			if (n !== 0 && (r = O), V.bindFramebuffer(B.FRAMEBUFFER, r) && V.drawBuffers(e, r), V.viewport(F), V.scissor(te), V.setScissorTest(I), i) {
				let r = H.get(e.texture);
				B.framebufferTexture2D(B.FRAMEBUFFER, B.COLOR_ATTACHMENT0, B.TEXTURE_CUBE_MAP_POSITIVE_X + t, r.__webglTexture, n);
			} else if (a) {
				let r = t;
				for (let t = 0; t < e.textures.length; t++) {
					let i = H.get(e.textures[t]);
					B.framebufferTextureLayer(B.FRAMEBUFFER, B.COLOR_ATTACHMENT0 + t, i.__webglTexture, n, r);
				}
			} else if (e !== null && n !== 0) {
				let t = H.get(e.texture);
				B.framebufferTexture2D(B.FRAMEBUFFER, B.COLOR_ATTACHMENT0, B.TEXTURE_2D, t.__webglTexture, n);
			}
			ee = -1;
		};
		function pt(e) {
			let t = H.get(e);
			return (t.__readFormat !== e.format || t.__readType !== e.type) && (t.__readFormat = e.format, t.__readType = e.type, t.__formatReadable = xe.textureFormatReadable(e.format), t.__typeReadable = xe.textureTypeReadable(e.type)), t;
		}
		this.readRenderTargetPixels = function(e, t, n, r, i, a, o, s = 0) {
			if (!(e && e.isWebGLRenderTarget)) {
				G("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");
				return;
			}
			let c = H.get(e).__webglFramebuffer;
			if (e.isWebGLCubeRenderTarget && o !== void 0 && (c = c[o], Array.isArray(c) && (c = c[0])), c) {
				V.bindFramebuffer(B.FRAMEBUFFER, c);
				try {
					let o = e.textures[s], c = o.format, l = o.type;
					e.textures.length > 1 && B.readBuffer(B.COLOR_ATTACHMENT0 + s);
					let u = pt(o);
					if (u.__formatReadable === !1) {
						G("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");
						return;
					}
					if (u.__typeReadable === !1) {
						G("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");
						return;
					}
					t >= 0 && t <= e.width - r && n >= 0 && n <= e.height - i && B.readPixels(t, n, r, i, Le.convert(c), Le.convert(l), a);
				} finally {
					let e = N === null ? null : H.get(N).__webglFramebuffer;
					V.bindFramebuffer(B.FRAMEBUFFER, e);
				}
			}
		}, this.readRenderTargetPixelsAsync = async function(e, t, n, r, i, a, o, s = 0) {
			if (!(e && e.isWebGLRenderTarget)) throw Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");
			let c = H.get(e).__webglFramebuffer;
			if (e.isWebGLCubeRenderTarget && o !== void 0 && (c = c[o], Array.isArray(c) && (c = c[0])), c) if (t >= 0 && t <= e.width - r && n >= 0 && n <= e.height - i) {
				V.bindFramebuffer(B.FRAMEBUFFER, c);
				let o = e.textures[s], l = o.format, u = o.type;
				e.textures.length > 1 && B.readBuffer(B.COLOR_ATTACHMENT0 + s);
				let d = pt(o);
				if (d.__formatReadable === !1) throw Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");
				if (d.__typeReadable === !1) throw Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");
				let f = B.createBuffer();
				B.bindBuffer(B.PIXEL_PACK_BUFFER, f), B.bufferData(B.PIXEL_PACK_BUFFER, a.byteLength, B.STREAM_READ), B.readPixels(t, n, r, i, Le.convert(l), Le.convert(u), 0), B.bindBuffer(B.PIXEL_PACK_BUFFER, null);
				let p = N === null ? null : H.get(N).__webglFramebuffer;
				V.bindFramebuffer(B.FRAMEBUFFER, p);
				let m = B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE, 0);
				return B.flush(), await Ba(B, m, 4), B.bindBuffer(B.PIXEL_PACK_BUFFER, f), B.getBufferSubData(B.PIXEL_PACK_BUFFER, 0, a), B.bindBuffer(B.PIXEL_PACK_BUFFER, null), B.deleteBuffer(f), B.deleteSync(m), a;
			} else throw Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.");
		}, this.copyFramebufferToTexture = function(e, t = null, n = 0) {
			let r = 2 ** -n, i = Math.floor(e.image.width * r), a = Math.floor(e.image.height * r), o = t === null ? 0 : t.x, s = t === null ? 0 : t.y;
			U.setTexture2D(e, 0), B.copyTexSubImage2D(B.TEXTURE_2D, n, 0, 0, o, s, i, a), V.unbindTexture();
		}, this.copyTextureToTexture = function(e, t, n = null, r = null, i = 0, a = 0) {
			let o, s, c, l, u, d, f, p, m, h = e.isCompressedTexture ? e.mipmaps[a] : e.image;
			if (n !== null) o = n.max.x - n.min.x, s = n.max.y - n.min.y, c = n.isBox3 ? n.max.z - n.min.z : 1, l = n.min.x, u = n.min.y, d = n.isBox3 ? n.min.z : 0;
			else {
				let t = 2 ** -i;
				o = Math.floor(h.width * t), s = Math.floor(h.height * t), c = e.isDataArrayTexture ? h.depth : e.isData3DTexture ? Math.floor(h.depth * t) : 1, l = 0, u = 0, d = 0;
			}
			r === null ? (f = 0, p = 0, m = 0) : (f = r.x, p = r.y, m = r.z);
			let g = Le.convert(t.format), _ = Le.convert(t.type), v;
			t.isData3DTexture ? (U.setTexture3D(t, 0), v = B.TEXTURE_3D) : t.isDataArrayTexture || t.isCompressedArrayTexture ? (U.setTexture2DArray(t, 0), v = B.TEXTURE_2D_ARRAY) : (U.setTexture2D(t, 0), v = B.TEXTURE_2D), V.activeTexture(B.TEXTURE0), V.pixelStorei(B.UNPACK_FLIP_Y_WEBGL, t.flipY), V.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL, t.premultiplyAlpha), V.pixelStorei(B.UNPACK_ALIGNMENT, t.unpackAlignment);
			let y = V.getParameter(B.UNPACK_ROW_LENGTH), b = V.getParameter(B.UNPACK_IMAGE_HEIGHT), x = V.getParameter(B.UNPACK_SKIP_PIXELS), S = V.getParameter(B.UNPACK_SKIP_ROWS), C = V.getParameter(B.UNPACK_SKIP_IMAGES);
			V.pixelStorei(B.UNPACK_ROW_LENGTH, h.width), V.pixelStorei(B.UNPACK_IMAGE_HEIGHT, h.height), V.pixelStorei(B.UNPACK_SKIP_PIXELS, l), V.pixelStorei(B.UNPACK_SKIP_ROWS, u), V.pixelStorei(B.UNPACK_SKIP_IMAGES, d);
			let w = e.isDataArrayTexture || e.isData3DTexture, T = t.isDataArrayTexture || t.isData3DTexture;
			if (e.isDepthTexture) {
				let n = H.get(e), r = H.get(t), h = H.get(n.__renderTarget), g = H.get(r.__renderTarget);
				V.bindFramebuffer(B.READ_FRAMEBUFFER, h.__webglFramebuffer), V.bindFramebuffer(B.DRAW_FRAMEBUFFER, g.__webglFramebuffer);
				for (let n = 0; n < c; n++) w && (B.framebufferTextureLayer(B.READ_FRAMEBUFFER, B.COLOR_ATTACHMENT0, H.get(e).__webglTexture, i, d + n), B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER, B.COLOR_ATTACHMENT0, H.get(t).__webglTexture, a, m + n)), B.blitFramebuffer(l, u, l + o, u + s, f, p, f + o, p + s, B.DEPTH_BUFFER_BIT, B.NEAREST);
				V.bindFramebuffer(B.READ_FRAMEBUFFER, null), V.bindFramebuffer(B.DRAW_FRAMEBUFFER, null);
			} else if (i !== 0 || e.isRenderTargetTexture || H.has(e)) {
				let n = H.get(e), r = H.get(t);
				V.bindFramebuffer(B.READ_FRAMEBUFFER, k), V.bindFramebuffer(B.DRAW_FRAMEBUFFER, A);
				for (let e = 0; e < c; e++) w ? B.framebufferTextureLayer(B.READ_FRAMEBUFFER, B.COLOR_ATTACHMENT0, n.__webglTexture, i, d + e) : B.framebufferTexture2D(B.READ_FRAMEBUFFER, B.COLOR_ATTACHMENT0, B.TEXTURE_2D, n.__webglTexture, i), T ? B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER, B.COLOR_ATTACHMENT0, r.__webglTexture, a, m + e) : B.framebufferTexture2D(B.DRAW_FRAMEBUFFER, B.COLOR_ATTACHMENT0, B.TEXTURE_2D, r.__webglTexture, a), i === 0 ? T ? B.copyTexSubImage3D(v, a, f, p, m + e, l, u, o, s) : B.copyTexSubImage2D(v, a, f, p, l, u, o, s) : B.blitFramebuffer(l, u, l + o, u + s, f, p, f + o, p + s, B.COLOR_BUFFER_BIT, B.NEAREST);
				V.bindFramebuffer(B.READ_FRAMEBUFFER, null), V.bindFramebuffer(B.DRAW_FRAMEBUFFER, null);
			} else T ? e.isDataTexture || e.isData3DTexture ? B.texSubImage3D(v, a, f, p, m, o, s, c, g, _, h.data) : t.isCompressedArrayTexture ? B.compressedTexSubImage3D(v, a, f, p, m, o, s, c, g, h.data) : B.texSubImage3D(v, a, f, p, m, o, s, c, g, _, h) : e.isDataTexture ? B.texSubImage2D(B.TEXTURE_2D, a, f, p, o, s, g, _, h.data) : e.isCompressedTexture ? B.compressedTexSubImage2D(B.TEXTURE_2D, a, f, p, h.width, h.height, g, h.data) : B.texSubImage2D(B.TEXTURE_2D, a, f, p, o, s, g, _, h);
			V.pixelStorei(B.UNPACK_ROW_LENGTH, y), V.pixelStorei(B.UNPACK_IMAGE_HEIGHT, b), V.pixelStorei(B.UNPACK_SKIP_PIXELS, x), V.pixelStorei(B.UNPACK_SKIP_ROWS, S), V.pixelStorei(B.UNPACK_SKIP_IMAGES, C), a === 0 && t.generateMipmaps === !0 && t.mipmapsAutoUpdate === !0 && B.generateMipmap(v), V.unbindTexture();
		}, this.initRenderTarget = function(e) {
			H.get(e).__webglFramebuffer === void 0 && U.setupRenderTarget(e);
		}, this.initTexture = function(e) {
			e.isCubeTexture ? U.setTextureCube(e, 0) : e.isData3DTexture ? U.setTexture3D(e, 0) : e.isDataArrayTexture || e.isCompressedArrayTexture ? U.setTexture2DArray(e, 0) : U.setTexture2D(e, 0), V.unbindTexture();
		}, this.resetState = function() {
			j = 0, M = 0, N = null, V.reset(), Re.reset();
		}, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
	}
	get coordinateSystem() {
		return Aa;
	}
	get outputColorSpace() {
		return this._outputColorSpace;
	}
	set outputColorSpace(e) {
		this._outputColorSpace = e;
		let t = this.getContext();
		t.drawingBufferColorSpace = X._getDrawingBufferColorSpace(e), t.unpackColorSpace = X._getUnpackColorSpace();
	}
};
//#endregion
//#region src/Parsers/Vdf.ts
function Fp(e) {
	let t = 0, n = "", r = "", i = [];
	for (let a = 0; a < e.length; ++a) {
		let o = e[a];
		switch (t) {
			case 0:
				if (/\s/.test(o)) continue;
				if (o === "{") i.push({}), t = 1;
				else return [];
				break;
			case 1:
				if (/\s/.test(o)) continue;
				if (o === "}") t = 0;
				else if (o === "\"") n = "", t = 2;
				else return [];
				break;
			case 2:
				o === "\"" ? t = 3 : n += o;
				break;
			case 3:
				if (/\s/.test(o)) continue;
				o === "\"" && (r = "", t = 4);
				break;
			case 4:
				o === "\"" ? (i[i.length - 1][n] = r, t = 1) : r += o;
				break;
		}
	}
	return i;
}
//#endregion
//#region src/Bsp.ts
var Ip = class {
	name;
	entities;
	textures;
	models;
	lightmap;
	skies = [];
	sprites = {};
	constructor(e, t, n, r, i) {
		this.name = e, this.entities = t, this.textures = n, this.models = r, this.lightmap = i;
	}
}, Lp = class e {
	static TEXTURE_SIZE = 1024;
	static init(t) {
		return new e(t);
	}
	lightmap;
	texture;
	block = new Uint16Array(e.TEXTURE_SIZE);
	constructor(t) {
		this.lightmap = t, this.texture = new Uint8Array(e.TEXTURE_SIZE * e.TEXTURE_SIZE * 4), this.texture[this.texture.length - 4] = 255, this.texture[this.texture.length - 3] = 255, this.texture[this.texture.length - 2] = 255, this.texture[this.texture.length - 1] = 255;
	}
	getTexture() {
		return this.texture;
	}
	processFace(t, n, r) {
		let i = this.getDimensions(t), a = this.readLightmap(r, i.width, i.height);
		if (a) for (let r = 0; r < t.length / 7; ++r) {
			let o = t[r * 7] * n.s[0] + t[r * 7 + 1] * n.s[1] + t[r * 7 + 2] * n.s[2] + n.sShift - i.minU;
			o += a.x * 16 + 8, o /= e.TEXTURE_SIZE * 16;
			let s = t[r * 7] * n.t[0] + t[r * 7 + 1] * n.t[1] + t[r * 7 + 2] * n.t[2] + n.tShift - i.minV;
			s += a.y * 16 + 8, s /= e.TEXTURE_SIZE * 16, t[r * 7 + 5] = o, t[r * 7 + 6] = s;
		}
	}
	getDimensions(e) {
		let t = Math.floor(e[3]), n = Math.floor(e[4]), r = Math.floor(e[3]), i = Math.floor(e[4]);
		for (let a = 1; a < e.length / 7; ++a) Math.floor(e[a * 7 + 3]) < t && (t = Math.floor(e[a * 7 + 3])), Math.floor(e[a * 7 + 4]) < n && (n = Math.floor(e[a * 7 + 4])), Math.floor(e[a * 7 + 3]) > r && (r = Math.floor(e[a * 7 + 3])), Math.floor(e[a * 7 + 4]) > i && (i = Math.floor(e[a * 7 + 4]));
		return {
			width: Math.ceil(r / 16) - Math.floor(t / 16) + 1,
			height: Math.ceil(i / 16) - Math.floor(n / 16) + 1,
			minU: Math.floor(t),
			minV: Math.floor(n)
		};
	}
	readLightmap(t, n, r) {
		if (r <= 0 || n <= 0) return null;
		let i = this.findFreeSpace(n, r);
		if (i) {
			let a = [i.x, i.y], o = [n, r], s = [e.TEXTURE_SIZE, e.TEXTURE_SIZE], c = n * r;
			for (let e = 0; e < c; ++e) {
				let n = a[1] * s[0] + a[0] + s[0] * Math.floor(e / o[0]) + e % o[0];
				this.texture[n * 4] = Math.min(255, this.lightmap[t + e * 3] * 2), this.texture[n * 4 + 1] = Math.min(255, this.lightmap[t + e * 3 + 1] * 2), this.texture[n * 4 + 2] = Math.min(255, this.lightmap[t + e * 3 + 2] * 2), this.texture[n * 4 + 3] = 255;
			}
		}
		return i;
	}
	findFreeSpace(t, n) {
		let r = 0, i = 0, a = e.TEXTURE_SIZE;
		for (let e = 0; e < this.block.length - t; ++e) {
			let n = 0, o = 0;
			for (; o < t && !(this.block[e + o] >= a); ++o) this.block[e + o] > n && (n = this.block[e + o]);
			o === t && (r = e, i = a = n);
		}
		if (a + n > e.TEXTURE_SIZE) return null;
		for (let e = 0; e < t; ++e) this.block[r + e] = a + n;
		return {
			x: r,
			y: i
		};
	}
};
//#endregion
//#region src/Parsers/Util.ts
function Rp(e, t) {
	let n = new Uint8Array(e.length * 4), r = e.length;
	for (let i = 0; i < r; ++i) n[i * 4] = t[e[i] * 3], n[i * 4 + 1] = t[e[i] * 3 + 1], n[i * 4 + 2] = t[e[i] * 3 + 2], n[i * 4 + 3] = 255;
	return n;
}
function zp(e, t) {
	let n = new Uint8Array(e.length * 4), r = e.length;
	for (let i = 0; i < r; ++i) e[i] === 255 ? n[i * 4 + 3] = 0 : (n[i * 4] = t[e[i] * 3], n[i * 4 + 1] = t[e[i] * 3 + 1], n[i * 4 + 2] = t[e[i] * 3 + 2], n[i * 4 + 3] = 255);
	return n;
}
function Bp(e, t) {
	let n = new Uint8Array(e.length * 4), r = t[765], i = t[766], a = t[767];
	for (let t = 0; t < e.length; ++t) n[t * 4] = r, n[t * 4 + 1] = i, n[t * 4 + 2] = a, n[t * 4 + 3] = e[t];
	return n;
}
//#endregion
//#region src/Parsers/BspParser.ts
function Vp(e, t, n, r, i, a, o, s) {
	let c = [];
	for (let l = 0; l < e.length; ++l) {
		let u = e[l], d = [], f = /* @__PURE__ */ new Float32Array(3), p = /* @__PURE__ */ new Float32Array(3), m = /* @__PURE__ */ new Float32Array(3), h = /* @__PURE__ */ new Float32Array(2), g = /* @__PURE__ */ new Float32Array(2), _ = /* @__PURE__ */ new Float32Array(2), v = /* @__PURE__ */ new Float32Array(2), y = /* @__PURE__ */ new Float32Array(2), b = /* @__PURE__ */ new Float32Array(2), x = l === 0 ? [
			0,
			0,
			0
		] : [
			0,
			0,
			0
		].map((e, t) => (u.maxs[t] - u.mins[t]) / 2 + u.mins[t]), S = Gt(x[0], x[1], x[2]);
		for (let e = u.firstFace; e < u.firstFace + u.faceCount; ++e) {
			let c = {
				buffer: new Float32Array((t[e].edgeCount - 2) * 21),
				textureIndex: -1,
				hasLightmap: !1
			}, l = a[t[e].textureInfo], u = o[l.textureIndex], x = r.slice(t[e].firstEdge, t[e].firstEdge + t[e].edgeCount), C = n[Math.abs(x[0])][x[0] > 0 ? 0 : 1];
			f[0] = i[C][0], f[1] = i[C][1], f[2] = i[C][2], h[0] = f[0] * l.s[0] + f[1] * l.s[1] + f[2] * l.s[2] + l.sShift, h[1] = f[0] * l.t[0] + f[1] * l.t[1] + f[2] * l.t[2] + l.tShift, v[0] = 0, v[1] = 0;
			let w = n[Math.abs(x[1])][x[1] > 0 ? 0 : 1];
			p[0] = i[w][0], p[1] = i[w][1], p[2] = i[w][2], g[0] = p[0] * l.s[0] + p[1] * l.s[1] + p[2] * l.s[2] + l.sShift, g[1] = p[0] * l.t[0] + p[1] * l.t[1] + p[2] * l.t[2] + l.tShift, y[0] = 0, y[1] = .999;
			let T = 0;
			for (let r = 2; r < t[e].edgeCount; ++r) {
				let e = n[Math.abs(x[r])][x[r] > 0 ? 0 : 1];
				m[0] = i[e][0], m[1] = i[e][1], m[2] = i[e][2], _[0] = m[0] * l.s[0] + m[1] * l.s[1] + m[2] * l.s[2] + l.sShift, _[1] = m[0] * l.t[0] + m[1] * l.t[1] + m[2] * l.t[2] + l.tShift, b[0] = .999, b[1] = .999, c.buffer[T++] = f[0], c.buffer[T++] = f[1], c.buffer[T++] = f[2], c.buffer[T++] = h[0], c.buffer[T++] = h[1], c.buffer[T++] = v[0], c.buffer[T++] = v[1], c.buffer[T++] = p[0], c.buffer[T++] = p[1], c.buffer[T++] = p[2], c.buffer[T++] = g[0], c.buffer[T++] = g[1], c.buffer[T++] = y[0], c.buffer[T++] = y[1], c.buffer[T++] = m[0], c.buffer[T++] = m[1], c.buffer[T++] = m[2], c.buffer[T++] = _[0], c.buffer[T++] = _[1], c.buffer[T++] = b[0], c.buffer[T++] = b[1], p[0] = m[0], p[1] = m[1], p[2] = m[2], g[0] = _[0], g[1] = _[1], y[0] = b[0], y[1] = b[1];
			}
			(l.flags === 0 || l.flags === -65536) && (s.processFace(c.buffer, l, t[e].lightmapOffset), c.hasLightmap = !0), c.textureIndex = l.textureIndex;
			for (let e = 0; e < c.buffer.length / 7; ++e) c.buffer[e * 7] -= S[0], c.buffer[e * 7 + 1] -= S[1], c.buffer[e * 7 + 2] -= S[2], c.buffer[e * 7 + 3] /= u.width, c.buffer[e * 7 + 4] /= u.height;
			d.push(c);
		}
		c.push({
			origin: S,
			faces: d
		});
	}
	return c;
}
var Hp = {
	parse(e, t) {
		let n = new T(t);
		if (n.ui() !== 30) throw Error("Invalid map version");
		let r = [];
		for (let e = 0; e < 15; ++e) r.push({
			offset: n.ui(),
			length: n.ui()
		});
		let i = this.loadEntities(n, r[0].offset, r[0].length), a = this.loadTextures(n, r[2].offset), o = this.loadModels(n, r[14].offset, r[14].length), s = this.loadFaces(n, r[7].offset, r[7].length), c = this.loadEdges(n, r[12].offset, r[12].length), l = this.loadSurfEdges(n, r[13].offset, r[13].length), u = this.loadVertices(n, r[3].offset, r[3].length), d = this.loadTexInfo(n, r[6].offset, r[6].length), f = this.loadLightmap(n, r[8].offset, r[8].length), p = Lp.init(f);
		return new Ip(e, i, a, Vp(o, s, c, l, u, d, a, p), {
			width: Lp.TEXTURE_SIZE,
			height: Lp.TEXTURE_SIZE,
			data: p.getTexture()
		});
	},
	loadFaces(e, t, n) {
		e.seek(t);
		let r = [];
		for (let t = 0; t < n / 20; ++t) r.push({
			plane: e.us(),
			planeSide: e.us(),
			firstEdge: e.ui(),
			edgeCount: e.us(),
			textureInfo: e.us(),
			styles: [
				e.ub(),
				e.ub(),
				e.ub(),
				e.ub()
			],
			lightmapOffset: e.ui()
		});
		return r;
	},
	loadModels(e, t, n) {
		e.seek(t);
		let r = [];
		for (let t = 0; t < n / 64; ++t) r.push({
			mins: [
				e.f(),
				e.f(),
				e.f()
			],
			maxs: [
				e.f(),
				e.f(),
				e.f()
			],
			origin: Gt(e.f(), e.f(), e.f()),
			headNodes: [
				e.i(),
				e.i(),
				e.i(),
				e.i()
			],
			visLeaves: e.i(),
			firstFace: e.i(),
			faceCount: e.i()
		});
		return r;
	},
	loadEdges(e, t, n) {
		e.seek(t);
		let r = [];
		for (let t = 0; t < n / 4; ++t) r.push([e.us(), e.us()]);
		return r;
	},
	loadSurfEdges(e, t, n) {
		e.seek(t);
		let r = [];
		for (let t = 0; t < n / 4; ++t) r.push(e.i());
		return r;
	},
	loadVertices(e, t, n) {
		e.seek(t);
		let r = [];
		for (let t = 0; t < n / 12; ++t) r.push([
			e.f(),
			e.f(),
			e.f()
		]);
		return r;
	},
	loadTexInfo(e, t, n) {
		e.seek(t);
		let r = [];
		for (let t = 0; t < n / 40; ++t) r.push({
			s: [
				e.f(),
				e.f(),
				e.f()
			],
			sShift: e.f(),
			t: [
				e.f(),
				e.f(),
				e.f()
			],
			tShift: e.f(),
			textureIndex: e.i(),
			flags: e.i()
		});
		return r;
	},
	loadLightmap(e, t, n) {
		return e.seek(t), e.arrx(n, w.UByte);
	},
	loadTextureData(e) {
		let t = e.nstr(16), n = e.ui(), r = e.ui(), i = !e.ui();
		if (i) {
			let e = /* @__PURE__ */ new Uint8Array(4);
			return e[0] = e[1] = e[2] = e[3] = 255, {
				name: t,
				width: n,
				height: r,
				data: e,
				isExternal: i
			};
		}
		e.skip(12);
		let a = n * r, o = e.arrx(a, w.UByte);
		e.skip(a / 64 * 21), e.skip(2);
		let s = e.arrx(768, w.UByte);
		return {
			name: t,
			width: n,
			height: r,
			data: t[0] === "{" ? zp(o, s) : Rp(o, s),
			isExternal: i
		};
	},
	loadTextures(e, t) {
		e.seek(t);
		let n = e.ui(), r = [];
		for (let t = 0; t < n; ++t) r.push(e.ui());
		let i = [];
		for (let a = 0; a < n; ++a) r[a] === 4294967295 ? i.push({
			name: "ERROR404",
			width: 1,
			height: 1,
			data: new Uint8Array([
				0,
				255,
				0,
				255
			]),
			isExternal: !1
		}) : (e.seek(t + r[a]), i.push(this.loadTextureData(e)));
		return i;
	},
	loadEntities(e, t, n) {
		e.seek(t);
		let r = Fp(e.nstr(n)), i = [
			"origin",
			"angles",
			"_diffuse_light",
			"_light",
			"rendercolor",
			"avelocity"
		], a = [
			"renderamt",
			"rendermode",
			"scale"
		], o = r[0];
		o.classname === "worldspawn" && (o.model = "*0", o.wad = o.wad || "", o.wad = o.wad.split(";").filter((e) => e.length).map((e) => e.replace(/\\/g, "/")).map((e) => E(e)));
		for (let e of r) {
			e.model && (e.renderamt === void 0 && (e.renderamt = 0), e.rendermode === void 0 && (e.rendermode = 0), e.renderfx === void 0 && (e.renderfx = 0), e.rendercolor === void 0 && (e.rendercolor = "0 0 0"));
			for (let t of i) e[t] && (e[t] = e[t].split(" ").map((e) => Number.parseFloat(e)));
			for (let t of a) e[t] && (e[t] = Number.parseFloat(e[t]));
		}
		return r;
	}
};
//#endregion
//#region src/Parsers/Wad.ts
function Up(e) {
	let t = e.nstr(16), n = e.ui(), r = e.ui();
	e.skip(16);
	let i = n * r, a = e.arrx(i, w.UByte);
	e.skip(i / 64 * 21), e.skip(2);
	let o = e.arrx(768, w.UByte), s = o[765] === 0 && o[766] === 0 && o[767] === 255;
	return {
		type: "decal",
		name: t,
		width: n,
		height: r,
		data: t[0] === "{" ? s ? zp(a, o) : Bp(a, o) : Rp(a, o)
	};
}
var Wp = (e, t) => ({
	type: "cache",
	name: t.name
});
function Gp(e, t = !1) {
	let n = e.nstr(16), r = e.ui(), i = e.ui();
	e.skip(16);
	let a = r * i, o = e.arrx(a, w.UByte);
	e.skip(a / 64 * 21), e.skip(2);
	let s = e.arrx(768, w.UByte), c = s[765] === 0 && s[766] === 0 && s[767] === 255;
	return {
		type: "texture",
		name: n,
		width: r,
		height: i,
		data: n[0] === "{" ? t && !c ? Bp(o, s) : zp(o, s) : Rp(o, s)
	};
}
function Kp(e, t) {
	let n = e.ui() && 256, r = e.ui(), i = e.ui(), a = e.ui(), o = [];
	for (let t = 0; t < 256; ++t) {
		let t = e.us(), r = e.us();
		o.push({
			x: t % n,
			y: Math.floor(t / n) / a * a,
			width: r,
			height: a
		});
	}
	let s = n * r, c = e.arrx(s, w.UByte);
	e.skip(2);
	let l = e.arrx(256 * 3, w.UByte);
	return {
		type: "font",
		name: t.name,
		width: n,
		height: r,
		rowCount: i,
		rowHeight: a,
		glyphs: o,
		data: zp(c, l)
	};
}
var qp = (e, t) => ({
	type: "unknown",
	name: t.name,
	data: e.arrx(t.length, w.UByte)
});
function Jp(e, t, n) {
	switch (e.seek(t.offset), t.type) {
		case 64: return Up(e);
		case 66: return Wp(e, t);
		case 67: return Gp(e, n);
		case 70: return Kp(e, t);
		default: return qp(e, t);
	}
}
var Yp = class e {
	entries;
	constructor(e) {
		this.entries = e;
	}
	static parse(t, n = "") {
		let r = new T(t);
		if (r.nstr(4) !== "WAD3") throw Error("Invalid WAD file format");
		let i = r.ui(), a = r.ui();
		r.seek(a);
		let o = [];
		for (let e = 0; e < i; ++e) {
			let e = {
				offset: r.ui(),
				diskLength: r.ui(),
				length: r.ui(),
				type: r.b(),
				isCompressed: r.b(),
				name: ""
			};
			r.skip(2), e.name = r.nstr(16), o.push(e);
		}
		let s = /(?:^|[\\/])decals\.wad$/i.test(n);
		return new e(o.map((e) => Jp(r, e, s)));
	}
}, Xp = /* @__PURE__ */ new Set([
	"aaatrigger",
	"clip",
	"null",
	"hint",
	"nodraw",
	"invisible",
	"skip",
	"trigger",
	"sky",
	"fog",
	"origin",
	"bevel"
]), Zp = "\nattribute vec2 lightUv;\nvarying vec2 vUv;\nvarying vec2 vLightUv;\nvoid main() {\n  vUv = uv;\n  vLightUv = lightUv;\n  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);\n}", Qp = "\nuniform sampler2D diffuse;\nuniform sampler2D lightmap;\nuniform float opacity;\nuniform bool alphaTest;\nuniform float brightness;\nvarying vec2 vUv;\nvarying vec2 vLightUv;\nvoid main() {\n  vec4 color = texture2D(diffuse, vUv);\n  if (alphaTest && color.a < 0.5) discard;\n  vec3 light = texture2D(lightmap, vLightUv).rgb * brightness;\n  gl_FragColor = vec4(color.rgb * light, color.a * opacity);\n}", $p = 1.6, em = (e) => {
	let t = new Gc(e.data, e.width, e.height, wi);
	return t.wrapS = ei, t.wrapT = ei, t.magFilter = oi, t.minFilter = ci, t.generateMipmaps = !0, t.needsUpdate = !0, t;
}, tm = (e, t) => {
	let n = /* @__PURE__ */ new Map();
	for (let e of t) {
		let t;
		try {
			t = Yp.parse(e).entries;
		} catch (e) {
			console.warn("[reel] skipping unreadable WAD", e);
			continue;
		}
		for (let e of t) e.type === "texture" && n.set(String(e.name).toLowerCase(), e);
	}
	let r = [];
	for (let t of e.textures) {
		if (!t.isExternal) continue;
		let e = n.get(t.name.toLowerCase());
		e ? (t.width = e.width, t.height = e.height, t.data = e.data) : r.push(t.name);
	}
	return r;
}, nm = (e) => /^(?:trigger_|func_buyzone|func_bomb_target|func_hostage_rescue|func_escapezone|func_vip_safetyzone|func_ladder|env_bubbles|func_mortar_field)/.test(String(e.classname ?? "")) || Number(e.rendermode) > 0 && Number(e.renderamt) === 0, rm = (e) => {
	let t = Number(e?.rendermode ?? 0);
	return t === 2 || t === 5 ? Math.max(0, Math.min(1, Number(e.renderamt) / 255)) : 1;
}, im = (e, t) => {
	let n = tm(e, t), r = new Gc(e.lightmap.data, e.lightmap.width, e.lightmap.height, wi);
	r.magFilter = oi, r.minFilter = oi, r.generateMipmaps = !1, r.needsUpdate = !0;
	let i = /* @__PURE__ */ new Map(), a = (t) => {
		let n = e.textures[t];
		if (!n?.data?.length || n.data.length !== n.width * n.height * 4) return null;
		let r = i.get(t);
		return r || (r = em(n), i.set(t, r)), r;
	}, o = /* @__PURE__ */ new Map();
	for (let t of e.entities) {
		let e = /^\*(\d+)$/.exec(String(t.model ?? ""));
		e && o.set(Number(e[1]), t);
	}
	let s = new Xo();
	return e.models.forEach((t, n) => {
		let i = o.get(n);
		if (n > 0 && (!i || nm(i))) return;
		let c = n === 0 ? 1 : rm(i), l = /* @__PURE__ */ new Map();
		for (let n of t.faces) {
			let t = e.textures[n.textureIndex];
			if (!t || Xp.has(t.name.toLowerCase()) || t.name.toLowerCase().startsWith("sky")) continue;
			let r = l.get(n.textureIndex) ?? [];
			r.push(n.buffer), l.set(n.textureIndex, r);
		}
		let u = new Xo();
		for (let [t, n] of l) {
			let i = a(t);
			if (!i) continue;
			let o = n.reduce((e, t) => e + t.length, 0), s = new Float32Array(o), l = 0;
			for (let e of n) s.set(e, l), l += e.length;
			let d = new $s(s, 7), f = new Qs();
			f.setAttribute("position", new nc(d, 3, 0)), f.setAttribute("uv", new nc(d, 2, 3)), f.setAttribute("lightUv", new nc(d, 2, 5));
			let p = e.textures[t].name, m = new xl({
				vertexShader: Zp,
				fragmentShader: Qp,
				uniforms: {
					diffuse: { value: i },
					lightmap: { value: r },
					opacity: { value: c },
					alphaTest: { value: p.startsWith("{") },
					brightness: { value: $p }
				},
				transparent: c < 1,
				depthWrite: c >= 1,
				side: 2
			});
			u.add(new Hc(f, m));
		}
		let d = i?.origin ?? [
			0,
			0,
			0
		];
		u.position.set(t.origin[0] + Number(d[0] ?? 0), t.origin[1] + Number(d[1] ?? 0), t.origin[2] + Number(d[2] ?? 0)), s.add(u);
	}), {
		group: s,
		bsp: e,
		missingTextures: n
	};
}, am = (e, t) => Hp.parse(e, t), om = (e) => e.entities[0]?.wad ?? [], sm = class e {
	name;
	width;
	height;
	data;
	constructor(e, t, n, r) {
		this.name = e, this.width = t, this.height = n, this.data = r;
	}
	static parse(t, n) {
		let r = new T(t), i = {
			idLength: r.ub(),
			colorMapType: r.ub(),
			imageType: r.ub(),
			colorMap: {
				firstEntryIndex: r.us(),
				length: r.us(),
				size: r.ub()
			},
			image: {
				xOrigin: r.us(),
				yOrigin: r.us(),
				width: r.us(),
				height: r.us(),
				depth: r.ub(),
				descriptor: r.ub()
			}
		};
		if (i.idLength && r.arrx(i.idLength, w.UByte), i.colorMapType) throw Error("Not implemented");
		let a = i.image.width, o = i.image.height, s = a * o, c = /* @__PURE__ */ new Uint8Array();
		if (i.imageType === 2) {
			let e = s * i.image.depth / 8;
			if (c = r.arrx(e, w.UByte), i.image.depth === 24) {
				let e = new Uint8Array(s * 4);
				for (let t = 0; t < o; ++t) for (let n = 0; n < a; ++n) {
					let r = (o - 1 - t) * a + n;
					e[r * 4] = c[(t * a + n) * 3 + 2], e[r * 4 + 1] = c[(t * a + n) * 3 + 1], e[r * 4 + 2] = c[(t * a + n) * 3], e[r * 4 + 3] = 255;
				}
				c = e;
			} else if (i.image.depth === 32) {
				let e = new Uint8Array(s * 4);
				for (let t = 0; t < o; ++t) for (let n = 0; n < a; ++n) {
					let r = (o - 1 - t) * a + n;
					e[r * 4] = c[(t * a + n) * 4 + 2], e[r * 4 + 1] = c[(t * a + n) * 4 + 1], e[r * 4 + 2] = c[(t * a + n) * 4], e[r * 4 + 3] = 255;
				}
				c = e;
			}
		} else if (i.imageType === 10 && (c = new Uint8Array(s * 4), i.image.depth === 24)) for (let e = 0; e < o; ++e) for (let t = 0; t < a;) {
			let n = r.ub();
			if (n & 128) {
				n = (n & 127) + 1;
				let i = r.ub(), s = r.ub(), l = r.ub();
				for (; t < a && n;) {
					let r = (o - 1 - e) * a + t;
					c[r * 4] = l, c[r * 4 + 1] = s, c[r * 4 + 2] = i, c[r * 4 + 3] = 255, ++t, --n;
				}
			} else for (n = (n & 127) + 1; t < a && n;) {
				let i = (o - 1 - e) * a + t;
				c[i * 4 + 2] = r.ub(), c[i * 4 + 1] = r.ub(), c[i * 4] = r.ub(), c[i * 4 + 3] = 255, ++t, --n;
			}
		}
		return new e(n, i.image.width, i.image.height, c);
	}
}, cm = [
	"up",
	"dn",
	"ft",
	"bk",
	"lf",
	"rt"
], lm = {
	up: [
		[
			-1,
			-1,
			1,
			1,
			0
		],
		[
			1,
			-1,
			1,
			1,
			1
		],
		[
			1,
			1,
			1,
			0,
			1
		],
		[
			-1,
			1,
			1,
			0,
			0
		]
	],
	dn: [
		[
			-1,
			-1,
			-1,
			1,
			1
		],
		[
			-1,
			1,
			-1,
			0,
			1
		],
		[
			1,
			1,
			-1,
			0,
			0
		],
		[
			1,
			-1,
			-1,
			1,
			0
		]
	],
	bk: [
		[
			-1,
			1,
			-1,
			0,
			1
		],
		[
			-1,
			1,
			1,
			0,
			0
		],
		[
			1,
			1,
			1,
			1,
			0
		],
		[
			1,
			1,
			-1,
			1,
			1
		]
	],
	ft: [
		[
			-1,
			-1,
			-1,
			1,
			1
		],
		[
			1,
			-1,
			-1,
			0,
			1
		],
		[
			1,
			-1,
			1,
			0,
			0
		],
		[
			-1,
			-1,
			1,
			1,
			0
		]
	],
	rt: [
		[
			1,
			-1,
			-1,
			1,
			1
		],
		[
			1,
			1,
			-1,
			0,
			1
		],
		[
			1,
			1,
			1,
			0,
			0
		],
		[
			1,
			-1,
			1,
			1,
			0
		]
	],
	lf: [
		[
			-1,
			-1,
			-1,
			0,
			1
		],
		[
			-1,
			-1,
			1,
			0,
			0
		],
		[
			-1,
			1,
			1,
			1,
			0
		],
		[
			-1,
			1,
			-1,
			1,
			1
		]
	]
}, um = "\nvarying vec2 vUv;\nvoid main() {\n  vUv = uv;\n  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);\n}", dm = "\nuniform sampler2D map;\nvarying vec2 vUv;\nvoid main() {\n  gl_FragColor = vec4(texture2D(map, vUv).rgb, 1.0);\n}", fm = (e) => Object.fromEntries(cm.map((t) => [t, `gfx/env/${e}${t}.tga`])), pm = (e) => {
	let t = new Xo();
	for (let n of cm) {
		let r = e[n];
		if (!r) continue;
		let i;
		try {
			i = sm.parse(r, n);
		} catch (e) {
			console.warn("[reel] unreadable sky image", n, e);
			continue;
		}
		let a = new Gc(i.data, i.width, i.height, wi);
		a.magFilter = oi, a.minFilter = oi, a.wrapS = a.wrapT = ti, a.needsUpdate = !0;
		let o = lm[n], s = new Qs();
		s.setAttribute("position", new Bs(o.flatMap(([e, t, n]) => [
			e * 10,
			t * 10,
			n * 10
		]), 3));
		let c = (e, t) => .5 / t + e * (1 - 1 / t);
		s.setAttribute("uv", new Bs(o.flatMap(([, , , e, t]) => [c(e, i.width), c(t, i.height)]), 2)), s.setIndex([
			0,
			1,
			2,
			0,
			2,
			3
		]);
		let l = new xl({
			vertexShader: um,
			fragmentShader: dm,
			uniforms: { map: { value: a } },
			side: 2,
			depthTest: !1,
			depthWrite: !1
		});
		t.add(new Hc(s, l));
	}
	return t.children.length ? t : null;
}, mm = /* @__PURE__ */ e({ Sprite: () => hm }), hm = class e {
	header;
	frames;
	constructor(e, t) {
		this.header = e, this.frames = t;
	}
	static parse(t) {
		let n = new T(t);
		if (n.nstr(4) !== "IDSP") throw Error("Invalid sprite file format");
		let r = {
			version: n.i(),
			type: n.i(),
			alphaType: n.i(),
			radius: n.f(),
			width: n.i(),
			height: n.i(),
			frameCount: n.i(),
			beamLength: n.f(),
			syncType: n.i()
		}, i = n.s(), a = n.arrx(i * 3, w.UByte), o = [], s = (e) => {
			let t = {
				group: e,
				position: [n.i(), n.i()],
				width: n.i(),
				height: n.i(),
				data: /* @__PURE__ */ new Uint8Array()
			}, i = n.arrx(t.width * t.height, w.UByte);
			r.alphaType === 2 ? t.data = Bp(i, a) : r.alphaType === 3 ? t.data = zp(i, a) : t.data = Rp(i, a), o.push(t);
		};
		for (let e = 0; e < r.frameCount; ++e) {
			let e = n.i();
			if (e === 0) s(e);
			else if (e === 1) {
				let t = n.i();
				n.skip(t * 4);
				for (let n = 0; n < t; n++) s(e);
			} else throw Error(`Unsupported sprite frame type: ${e}`);
		}
		return new e(r, o);
	}
}, gm = [
	255,
	160,
	0
], _m = (e, t) => {
	if (typeof OffscreenCanvas < "u") return new OffscreenCanvas(e, t);
	let n = document.createElement("canvas");
	return n.width = e, n.height = t, n;
}, vm = /^(?:d_.+|number_\d|cross|suit_full|suit_empty|suithelmet_full|suithelmet_empty|dollar|stopwatch|divider|c4|minus|plus)$/, ym = async (e, t = []) => {
	let n = /* @__PURE__ */ new Map(), r = await e("sprites/hud.txt"), i = r ? Fn(new TextDecoder().decode(r)).filter((e) => vm.test(e.name)) : [];
	if ((await Promise.all(t.map((t) => e(`sprites/weapon_${t}.txt`)))).forEach((e, n) => {
		let r = e ? Fn(new TextDecoder().decode(e)).find((e) => e.name === "ammo") : void 0;
		r && i.push({
			...r,
			name: `ammo_${t[n]}`
		});
	}), !i.length) return n;
	let a = /* @__PURE__ */ new Map(), o = (t) => {
		let n = a.get(t);
		return n || (n = e(`sprites/${t}.spr`).then((e) => {
			if (!e) return null;
			try {
				let t = hm.parse(e).frames[0];
				return t ? {
					width: t.width,
					height: t.height,
					data: t.data
				} : null;
			} catch (e) {
				return console.warn("[reel] unreadable HUD sprite", t, e), null;
			}
		}), a.set(t, n)), n;
	};
	await Promise.all(i.map(async (e) => {
		let t = await o(e.sheet);
		if (!t) return;
		let r = _m(e.width, e.height), i = r.getContext("2d");
		if (!i) return;
		let a = i.createImageData(e.width, e.height);
		for (let n = 0; n < e.height; n++) for (let r = 0; r < e.width; r++) {
			let i = e.x + r, o = e.y + n;
			if (i >= t.width || o >= t.height) continue;
			let s = (o * t.width + i) * 4, c = (n * e.width + r) * 4, l = Math.max(t.data[s], t.data[s + 1], t.data[s + 2]) / 255;
			a.data[c] = gm[0] * l, a.data[c + 1] = gm[1] * l, a.data[c + 2] = gm[2] * l, a.data[c + 3] = 255;
		}
		i.putImageData(a, 0, 0), n.set(e.name, {
			image: r,
			width: e.width,
			height: e.height
		});
	}));
	let s = await e("sprites/640_pain.spr");
	if (s) try {
		hm.parse(s).frames.slice(0, 4).forEach((e, t) => {
			let r = _m(e.width, e.height), i = r.getContext("2d");
			if (!i) return;
			let a = i.createImageData(e.width, e.height);
			for (let t = 0; t < e.width * e.height * 4; t += 4) {
				let n = Math.max(e.data[t], e.data[t + 1], e.data[t + 2]) / 255;
				a.data[t] = gm[0] * n, a.data[t + 1] = gm[1] * n, a.data[t + 2] = gm[2] * n, a.data[t + 3] = 255;
			}
			i.putImageData(a, 0, 0), n.set(`pain_${t}`, {
				image: r,
				width: e.width,
				height: e.height
			});
		});
	} catch (e) {
		console.warn("[reel] unreadable damage sprite", e);
	}
	return n;
}, bm = class {
	aliveAt = -Infinity;
	standIn = null;
	teamAt;
	constructor(e) {
		this.teamAt = e;
	}
	at(e, t, n) {
		let r = (t) => e.some((e) => e.entityIndex === t && e.alive);
		if (r(t)) return this.aliveAt = n, this.standIn = null, t;
		let i = n - this.aliveAt;
		if (i >= 0 && i < 3) return t;
		if (this.standIn !== null && r(this.standIn)) return this.standIn;
		let a = this.teamAt(n), o = e.filter((e) => e.alive && e.entityIndex !== t), s = o.find((e) => a !== null && En(e.model) === a) ?? o[0];
		return this.standIn = s?.entityIndex ?? null, this.standIn ?? t;
	}
}, xm = [
	/^reload$/i,
	/^reload/i,
	/^start_reload$/i
], Sm = (e) => /(^|_)reload/i.test(e ?? ""), Cm = 5004, wm = 512, Tm = "weapons/generic_reload.wav", Em = .45, Dm = .55, Om = class {
	holds = [];
	open = /* @__PURE__ */ new Map();
	sequences = /* @__PURE__ */ new Map();
	add(e, t, n, r) {
		let i = t.find((e) => e.entityIndex === r)?.origin, a = /* @__PURE__ */ new Set();
		for (let o of t) {
			let { entityIndex: t, sequence: s } = o;
			if (!o.alive || !o.modelPath) continue;
			a.add(t);
			let c = t === r, l = this.open.get(t), u = o.weaponModel ?? l?.weaponModel;
			if (!u) continue;
			let d = this.sequences.get(t);
			this.sequences.set(t, s);
			let f = !l || l.weaponModel !== u || l.own !== c || l.modelPath !== o.modelPath;
			if ((!l || f) && (l = {
				entityIndex: t,
				modelPath: o.modelPath,
				weaponModel: u,
				own: c,
				shots: [],
				bodies: [],
				until: e
			}, this.open.set(t, l), this.holds.push(l)), l.until = e, n.includes(t) && l.shots.push(e), !f && d === s) continue;
			let p = i ? Math.hypot(...o.origin.map((e, t) => e - i[t])) : Infinity;
			l.bodies.push({
				time: e,
				sequence: s,
				started: d !== void 0 && d !== s,
				volume: Math.max(0, 1 - p / wm)
			});
		}
		for (let e of [...this.sequences.keys()]) a.has(e) || (this.sequences.delete(e), this.open.delete(e));
	}
}, km = (e, t) => (e?.events ?? []).filter((e) => e.event === Cm && e.options).map((n) => ({
	time: t + n.frame / Math.max(e.fps, 1),
	name: n.options.replace(/\\/g, "/").replace(/^[*/]+/, "").toLowerCase(),
	volume: 1
})), Am = (e, t, n) => {
	let r = (t) => e.find((e) => t.test(e.label)), i = xm.map(r).find(Boolean), a = km(i, t);
	if (i?.label.toLowerCase() !== "start_reload") return a;
	let o = t + Dm;
	for (; o < n; o += Em) a.push(...km(r(/^insert/i), o));
	return a.push(...km(r(/^after_reload/i), o)), a;
}, jm = (e, t, n) => {
	let r = [], i = !1;
	return e.bodies.forEach((a, o) => {
		let s = t(a.sequence), c = i;
		if (i = Sm(s), !i || c || !a.started) return;
		if (!e.own) {
			a.volume > 0 && !/shotgun/i.test(s ?? "") && r.push({
				time: a.time,
				name: Tm,
				volume: a.volume
			});
			return;
		}
		if (!n) return;
		let l = e.bodies.slice(o + 1).find((e) => !Sm(t(e.sequence))), u = Math.min(e.until, e.shots.find((e) => e > a.time) ?? Infinity);
		r.push(...Am(n, a.time, l?.time ?? e.until).filter((e) => e.time <= u));
	}), r;
}, Mm = 1, Nm = (e) => e === 0 || e === 6, Pm = 1, Fm = .12, Im = 1 / 60, Lm = 1 / 30, Rm = (e, t, n, r, i) => {
	let a = [], o = [];
	return t.forEach((t, i) => {
		let s = Math.max(0, t.startTime - Pm), c = Math.max(0, s - 5), l = new Om();
		o.push({
			holds: l.holds,
			from: s,
			clip: i
		});
		let u = (e, t, n) => l.add(e, t.players.map((e) => ({
			...e,
			sequence: Number(e.entity.sequence),
			origin: e.transform.origin
		})), t.shooters, n);
		e.seek(c);
		for (let t = c; t < s; t += Lm) {
			let r = e.sample(t);
			u(t, r, n(t, r));
		}
		let d = e.recordSounds();
		e.seek(s);
		let f = 0, p = s - 1e-6, m = null, h = (e) => t.reelStart + e - t.startTime;
		for (let o = s; o <= t.endTime + 1e-6; o += Im) {
			let t = e.sample(o), s = n(o, t);
			u(o, t, s);
			let c = t.players.find((e) => e.entityIndex === s);
			if (c) {
				let [e, t, n] = c.transform.origin;
				m = {
					origin: [
						e,
						t,
						n + Rn(c.entity)
					],
					yaw: c.transform.angles[1],
					entityIndex: s
				};
			}
			let l = m, g = c ? En(c.model) : null, _ = (e) => t.players.find((t) => t.entityIndex === e)?.transform.origin;
			for (let e of l ? t.shots : []) {
				let t = wn(e, o * 1e3 + e.entityIndex);
				if (!t) continue;
				let n = e.entityIndex === s, r = _(e.entityIndex);
				if (!n && !r) continue;
				let [c, u] = n ? [1, 1] : Tn(l, r, 1, xn);
				c + u <= .01 || a.push({
					reelTime: h(o),
					name: t,
					left: c,
					right: u,
					pitch: 94 + Math.floor(Cn(o * 7 + e.entityIndex) * 16),
					channelKey: `${e.entityIndex}:${Mm}`,
					stopOnly: !1,
					clip: i
				});
			}
			let v = [];
			for (; f < d.messages.length && d.messages[f].time <= o;) {
				let e = d.messages[f++];
				e.time > p && v.push(e);
			}
			for (let e of v) if (e.kind === "sound") {
				if (!l) continue;
				let t = Nm(e.channel) ? null : `${e.entityIndex}:${e.channel}`, n = e.entityIndex === s, r = n ? l.origin : e.origin, [o, c] = n ? [e.volume, e.volume] : Tn(l, r, e.volume, e.attenuation);
				if (!e.stop && o + c <= .01) continue;
				a.push({
					reelTime: h(e.time),
					name: e.name,
					left: o,
					right: c,
					pitch: e.pitch,
					channelKey: t,
					stopOnly: e.stop,
					clip: i
				});
			} else if (e.kind === "local") a.push({
				reelTime: h(e.time),
				name: e.name,
				left: e.volume,
				right: e.volume,
				pitch: 100,
				channelKey: null,
				stopOnly: !1,
				clip: i
			});
			else {
				let n = t.players.find((t) => t.entityIndex === e.entityIndex);
				if (e.entityIndex !== 0 && n && g && En(n.model) !== g) continue;
				let o = r.get(e.sentence.replace(/^%?!/, "").toUpperCase());
				if (!o) continue;
				a.push({
					reelTime: h(e.time),
					name: o,
					left: .8,
					right: .8,
					pitch: e.pitch,
					channelKey: null,
					stopOnly: !1,
					clip: i
				});
			}
			p = o;
		}
		d.stop();
	}), zm(a, t, o, i);
}, zm = async (e, t, n, r) => (await Promise.all(n.flatMap(({ holds: n, from: i, clip: a }) => n.map(async (n) => {
	let o = await r.body(n.modelPath);
	if (!o || !n.bodies.some((e) => e.started && Sm(o(e.sequence)))) return;
	let s = n.own ? await r.view(n.weaponModel) : null;
	for (let { time: r, name: c, volume: l } of jm(n, o, s)) r < i || r > t[a].endTime || e.push({
		reelTime: t[a].reelStart + r - t[a].startTime,
		name: c,
		left: l,
		right: l,
		pitch: 100,
		channelKey: null,
		stopOnly: !1,
		clip: a
	});
}))), e), Bm = 48e3, Vm = .95, Hm = async (e, t, n, r) => {
	let i = new OfflineAudioContext(2, Math.max(1, Math.ceil(n * Bm)), Bm), a = i.createDynamicsCompressor();
	a.threshold.value = -18, a.knee.value = 6, a.ratio.value = 12, a.attack.value = .003, a.release.value = .15;
	let o = i.createGain();
	o.gain.value = .7, o.connect(a).connect(i.destination);
	let s = t.map((e) => {
		let t = i.createGain(), n = e.reelStart, r = e.reelStart + e.endTime - e.startTime;
		return t.gain.setValueAtTime(0, 0), t.gain.setValueAtTime(1, n), t.gain.setValueAtTime(1, Math.max(n, r - Fm)), t.gain.linearRampToValueAtTime(0, r), t.connect(o), t;
	}), c = /* @__PURE__ */ new Map(), l = (e) => {
		let t = e.toLowerCase(), n = c.get(t);
		return n || (n = r(`sound/${t}`).then(async (e) => {
			if (!e) return null;
			try {
				return await i.decodeAudioData(e.slice(0));
			} catch (e) {
				return console.warn("[reel] undecodable sound", t, e), null;
			}
		}), c.set(t, n)), n;
	}, u = await Promise.all(e.map((e) => e.stopOnly ? null : l(e.name)));
	if (e.some((e) => !e.stopOnly) && !u.some(Boolean)) throw Error("No sound file could be loaded.");
	let d = /* @__PURE__ */ new Map(), f = e.map((e, t) => ({
		cue: e,
		data: u[t]
	})).sort((e, t) => e.cue.reelTime - t.cue.reelTime);
	for (let { cue: e, data: n } of f) {
		let r = t[e.clip].reelStart, a = Math.max(e.reelTime, r);
		if (e.channelKey) {
			let t = `${e.clip}:${e.channelKey}`;
			if (d.get(t)?.stop(a), d.delete(t), e.stopOnly || !n) continue;
		}
		if (!n || e.stopOnly) continue;
		let o = Math.max(e.pitch, 1) / 100, c = (a - e.reelTime) * o;
		if (c >= n.duration) continue;
		let l = i.createBufferSource();
		l.buffer = n, l.playbackRate.value = o;
		let u = i.createChannelMerger(2);
		for (let [t, n] of [[0, e.left], [1, e.right]]) {
			let e = i.createGain();
			e.channelCount = 1, e.channelCountMode = "explicit", e.channelInterpretation = "speakers", e.gain.value = n, l.connect(e).connect(u, 0, t);
		}
		u.connect(s[e.clip]), l.start(a, c), e.channelKey && d.set(`${e.clip}:${e.channelKey}`, l);
	}
	let p = await i.startRendering(), m = 0;
	for (let e = 0; e < p.numberOfChannels; e++) {
		let t = p.getChannelData(e);
		for (let e = 0; e < t.length; e++) m = Math.max(m, Math.abs(t[e]));
	}
	if (m > Vm) {
		let e = Vm / m;
		for (let t = 0; t < p.numberOfChannels; t++) {
			let n = p.getChannelData(t);
			for (let t = 0; t < n.length; t++) n[t] *= e;
		}
	}
	return p;
}, Um = {
	ak47: [30, 90],
	m4a1: [30, 90],
	aug: [30, 90],
	sg552: [30, 90],
	famas: [25, 90],
	galil: [35, 90],
	awp: [10, 30],
	scout: [10, 90],
	g3sg1: [20, 90],
	sg550: [30, 90],
	m249: [100, 200],
	mp5navy: [30, 120],
	tmp: [30, 120],
	p90: [50, 100],
	ump45: [25, 100],
	mac10: [30, 100],
	m3: [8, 32],
	xm1014: [7, 32],
	deagle: [7, 35],
	usp: [12, 100],
	glock18: [20, 120],
	p228: [13, 52],
	fiveseven: [20, 100],
	elite: [30, 120]
}, Wm = (e) => {
	let t = e?.replace(/\\/g, "/"), n = (t?.match(/\/p_(?:shield_)?([a-z0-9]+)\.mdl$/i)?.[1] ?? t?.match(/\/([a-z0-9]+)\/[a-f0-9]{8,}\/p\.mdl$/i)?.[1])?.toLowerCase();
	return n ? n === "mp5" ? "mp5navy" : n : null;
}, Gm = /* @__PURE__ */ new Set([
	"hegrenade",
	"flashbang",
	"smokegrenade",
	"c4"
]), Km = (e) => e && Gm.has(e) ? {
	clip: -1,
	reserve: 1
} : null, qm = class {
	weapons = /* @__PURE__ */ new Map();
	reloading = !1;
	update(e, t, n) {
		let r = e ? this.ensure(e) : null;
		if (r && e) for (let n = 0; n < t; n++) r.clip === 0 && this.refill(e, r), r.clip = Math.max(0, r.clip - 1);
		this.reloading && !n && r && e && this.refill(e, r), this.reloading = n;
	}
	refill(e, t) {
		let [n] = Um[e], r = Math.min(n - t.clip, t.reserve);
		t.clip += r, t.reserve -= r;
	}
	get(e) {
		return e && Um[e] ? { ...this.ensure(e) } : null;
	}
	ensure(e) {
		let t = Um[e];
		if (!t) return null;
		let n = this.weapons.get(e);
		return n || (n = {
			clip: t[0],
			reserve: t[1]
		}, this.weapons.set(e, n)), n;
	}
}, Jm = 2, Ym = .3, Xm = (e, t, n) => {
	if (!n) return [
		1,
		1,
		1,
		1
	];
	let r = n[0] - e[0], i = n[1] - e[1], a = Math.hypot(r, i);
	if (a < 1) return [
		1,
		1,
		1,
		1
	];
	let o = t * Math.PI / 180, s = (r * Math.cos(o) + i * Math.sin(o)) / a, c = (r * Math.sin(o) - i * Math.cos(o)) / a, l = [
		0,
		0,
		0,
		0
	];
	return s > Ym && (l[0] = s), c > Ym && (l[1] = c), -s > Ym && (l[2] = -s), -c > Ym && (l[3] = -c), l;
}, Zm = (e, t) => {
	let n = [
		0,
		0,
		0,
		0
	];
	for (let r of e) {
		let e = t - r.time;
		if (!(e < 0 || e > 1 / Jm)) for (let t = 0; t < 4; t++) r.sides[t] <= .4 || (n[t] = Math.max(n[t], r.sides[t] - e * Jm));
	}
	return n;
}, Qm = 25, $m = 15, eh = (e, t) => {
	let n = null, r = Infinity;
	for (let i of t) {
		let t = e[0] - i.eye[0], a = e[1] - i.eye[1], o = e[2] - i.eye[2], s = Math.hypot(t, a, o);
		if (s < 1) continue;
		let c = (t * i.forward[0] + a * i.forward[1] + o * i.forward[2]) / s, l = Math.acos(Math.min(1, Math.max(-1, c))) * 180 / Math.PI;
		if (l > Qm) continue;
		let u = l - (i.sinceShot < .3 ? $m : 0);
		u < r && (r = u, n = i);
	}
	return n;
}, th = class {
	value = null;
	owner = void 0;
	changedAt = -Infinity;
	lastTime = -Infinity;
	delta = 0;
	since(e, t, n = void 0) {
		return t < this.lastTime || n !== this.owner || e === null || this.value === null ? (this.changedAt = -Infinity, this.delta = 0) : e !== this.value && (this.changedAt = t, this.delta = e - this.value), this.value = e, this.owner = n, this.lastTime = t, t - this.changedAt;
	}
}, nh = 20, rh = (e) => e === void 0 ? lh : Math.trunc(100 + 128 * Math.max(0, 100 - nh * e) / 100) / 255, ih = 5, ah = [
	0,
	160,
	0
], oh = [
	250,
	0,
	0
], sh = [
	255,
	160,
	0
], ch = [
	255,
	16,
	16
], lh = 100 / 255, uh = 20, dh = /* @__PURE__ */ new WeakMap(), fh = (e, t) => {
	let n = t.join(","), r = dh.get(e);
	r || dh.set(e, r = /* @__PURE__ */ new Map());
	let i = r.get(n);
	if (i) return i;
	let a = typeof OffscreenCanvas < "u" ? new OffscreenCanvas(e.width, e.height) : Object.assign(document.createElement("canvas"), {
		width: e.width,
		height: e.height
	}), o = a.getContext("2d");
	o.drawImage(e.image, 0, 0);
	let s = o.getImageData(0, 0, e.width, e.height);
	for (let e = 0; e < s.data.length; e += 4) {
		let n = s.data[e] / 255;
		s.data[e] = t[0] * n, s.data[e + 1] = t[1] * n, s.data[e + 2] = t[2] * n;
	}
	return o.putImageData(s, 0, 0), r.set(n, a), a;
}, ph = (e, t, n, r, i) => {
	let a = r.get("number_0");
	if (!a) return;
	let o = c(n), s = Math.round(t / o), l = Math.round(n / o), u = a.width, d = a.height, f = l - d - Math.trunc(d / 2);
	e.save(), e.globalCompositeOperation = "lighter", e.imageSmoothingEnabled = !Number.isInteger(o);
	let p = (t, n, i, a = sh, s = lh, c = 0, l) => {
		let u = r.get(t);
		if (!u) return 0;
		let d = l ?? u.height - c;
		return d <= 0 ? u.width : (e.globalAlpha = s, e.drawImage(a === sh ? u.image : fh(u, a), 0, c, u.width, d, n * o, (i + c) * o, u.width * o, d * o), u.width);
	}, m = (t, n, r, i, a, s) => {
		e.globalAlpha = s, e.fillStyle = `rgb(${a[0]}, ${a[1]}, ${a[2]})`, e.fillRect(t * o, n * o, r * o, i * o);
	}, h = (e, t, n, r = sh, i = lh) => {
		let a = String(Math.max(0, Math.min(999, Math.floor(e)))).padStart(3, " ");
		for (let e = 0; e < 3; e++) a[e] !== " " && p(`number_${a[e]}`, t + e * u, n, r, i);
		return t + 3 * u;
	}, g = (e, t, n, r, i, a = sh, o = lh) => {
		let s = String(Math.max(0, Math.floor(e))), c = i ? s.padStart(r, "0") : s, l = t + r * u;
		for (let e = 0; e < c.length; e++) p(`number_${c[c.length - 1 - e]}`, l - (e + 1) * u, n, a, o);
		return l;
	};
	if (i.health !== null) {
		let e = i.health > 25 ? sh : oh, t = i.health <= 15 ? 1 : rh(i.since?.health), n = r.get("cross")?.width ?? 0;
		p("cross", Math.trunc(n / 2), f, e, t), h(i.health, n + Math.trunc(u / 2), f, e, t);
	}
	if (i.armor !== null) {
		let e = Math.trunc(s / 5), t = i.helmet ? "suithelmet_full" : "suit_full", n = i.helmet ? "suithelmet_empty" : "suit_empty", a = r.get(t)?.height ?? 0, o = rh(i.since?.armor);
		p(t, e, f, sh, o);
		let c = Math.trunc(a * (100 - Math.min(100, i.armor)) * .01), l = p(r.has(n) ? n : "suit_empty", e, f, sh, o, c);
		h(i.armor, e + l, f, sh, o);
	}
	if (i.roundTimeLeft !== null && !i.bombPlanted) {
		let e = Math.max(0, Math.trunc(i.roundTimeLeft)), t = Math.trunc(e / 60), n = e - t * 60, a = sh;
		if (e <= uh && i.time !== void 0) {
			let e = n / 40 + .1;
			Math.floor(i.time / e) % 2 == 0 && (a = ch);
		}
		let o = r.get("stopwatch")?.width ?? 0, c = Math.trunc(u / 2), f = Math.trunc((s - (o + 4 * u + c)) / 2), h = Math.trunc(l - 1.5 * d);
		p("stopwatch", f, h, a), f = g(t, f + o, h, 2, t >= 10, a);
		let _ = f + Math.trunc(c / 2);
		m(_, h + Math.trunc(d / 4), 2, 2, a, lh * lh), m(_, h + d - Math.trunc(d / 4), 2, 2, a, lh * lh), g(n, f + c, h, 2, !0, a);
	}
	if (i.ammo && i.weapon) {
		let e = `ammo_${i.weapon}`, t = r.get(e), n = t?.width ?? 0, a = i.since?.ammo, o = a === void 0 ? lh : Math.trunc(Math.max(100, 200 - nh * a)) / 255, c;
		if (i.ammo.clip < 0) c = s - 4 * u - n;
		else {
			c = s - 8 * u - n, c = h(i.ammo.clip, c, f, sh, o);
			let e = Math.trunc(u / 10);
			c += Math.trunc(u / 2), m(c, f, e, d, sh, o), c += e + Math.trunc(u / 2);
		}
		c = h(i.ammo.reserve, c, f, sh, o), p(e, c, f - Math.trunc((t?.height ?? 0) / 8), sh, o);
	}
	if (i.money !== null) {
		let e = r.get("dollar"), t = e?.width ?? 0, n = (e) => Math.max(5, String(Math.max(0, Math.floor(e))).length), a = s - t * 7, o = l - 3 * d, c = i.since?.money, f = i.moneyDelta ?? 0, h = c === void 0 ? 1 : Math.min(1, Math.max(0, c / ih)), _ = sh;
		if (h < 1 && f !== 0) {
			_ = f > 0 ? [
				Math.trunc(h * sh[0]),
				ah[1],
				ah[2]
			] : [
				ch[0],
				Math.trunc(ch[1] + h * (sh[1] - ch[1])),
				Math.trunc(ch[2] - h * ch[2])
			];
			let r = Math.abs(f), i = n(r), s = a - (i - 5) * u, c = Math.trunc(o - (e?.height ?? 0) * 1.5), l = f > 0 ? ah : ch, v = Math.trunc(255 - h * 255) / 255;
			p(f > 0 ? "plus" : "minus", s, c, l, v), g(r, s + t, c, i, !1, l, v), m(s + Math.trunc(t / 4), c + Math.trunc(d / 4), 2, 2, l, v * v);
		}
		let v = Math.trunc(255 - h * 155) / 255, y = n(i.money), b = a - (y - 5) * u;
		p("dollar", b, o, _, v), g(i.money, b + t, o, y, !1, _, v), m(b + Math.trunc(t / 4), o + Math.trunc(d / 4), 2, 2, _, v * v);
	}
	let _ = oh;
	i.damage.forEach((i, a) => {
		if (i <= .4) return;
		let s = r.get(`pain_${a}`);
		if (!s) return;
		let c = s.width * o, l = s.height * o, u = t / 2, d = n / 2, [f, p] = [
			[u - c / 2, d - l * 3],
			[u + c * 2, d - l / 2],
			[u - c / 2, d + l * 2],
			[u - c * 3, d - l / 2]
		][a];
		e.globalAlpha = Math.max(i, .5), e.drawImage(fh(s, _), f, p, c, l);
	}), e.restore();
}, mh = new Uint8Array([
	0,
	97,
	115,
	109,
	1,
	0,
	0,
	0
]), hh = () => {
	try {
		return new WebAssembly.Module(mh) instanceof WebAssembly.Module;
	} catch {
		return !1;
	}
}, gh = null, _h = () => (gh ??= (async () => {
	if (!hh() || typeof Worker > "u") return !1;
	let { registerAacEncoder: e } = await import("./mediabunny-aac-encoder.js");
	return e(), !0;
})().catch((e) => (console.warn("[reel] could not load the AAC encoder", e), gh = null, !1)), gh), vh = async (e, t) => {
	let r = {
		numberOfChannels: 2,
		sampleRate: e,
		bitrate: t
	};
	return await n("aac", r) || await _h() ? "aac" : await n("opus", r) ? "opus" : null;
}, yh = 5, bh = 5, xh = 15, Sh = .1, Ch = (e, t, n) => {
	let r = e[t], i = e[t + 1];
	if (r.winner === null && (!i || i.startTime <= r.endTime)) return r.endTime;
	let a = i ? Math.min(i.startTime - Sh, r.endTime + xh) : r.endTime + bh;
	return Math.max(r.endTime, Math.min(a, n));
}, wh = (e, t) => e[t].played === 0 && e[t + 1]?.played !== 0, Th = (e, t) => {
	let n = Eh(e), r = 0;
	return n.forEach((e, i) => {
		e.startTime <= t && wh(n, i) && (r = e.startTime);
	}), r;
}, Eh = (e) => {
	let t = new Set(e.kills.map((e) => e.round));
	return e.rounds.filter((e) => e.winner !== null || t.has(e.round) || e.endTime - e.startTime >= yh);
}, Dh = (e, t = Infinity) => {
	let n = Eh(e), r = 0;
	return n.map((i, a) => (r = i.played || wh(n, a) ? (i.played ?? 0) + 1 : r + 1, {
		round: i.round,
		label: r,
		start: i.startTime,
		end: Ch(e.rounds, e.rounds.indexOf(i), t),
		winner: i.winner
	}));
}, Oh = (e) => {
	let t = e.text ?? Ir, n = Dh(e.input, e.length), r = new Map(n.map((e) => [e.round, e.label])), i = (e) => r.has(e) ? t.roundPrefix(r.get(e)) : "", a = [];
	for (let n of e.input.kills) {
		if (!e.player) break;
		let r = t.weaponDetail(n.weapon, n.headshot);
		if (n.killer === e.player && n.victim !== e.player && !n.teamKill) a.push({
			time: n.time,
			kind: "kill",
			text: `${i(n.round)}${t.killed(e.nameOf(n.victim), r)}`,
			weapon: n.weapon,
			headshot: n.headshot
		});
		else if (n.victim === e.player) {
			let o = n.killer && n.killer !== e.player ? t.killedBy(e.nameOf(n.killer), r) : t.died;
			a.push({
				time: n.time,
				kind: "death",
				text: `${i(n.round)}${o}`,
				weapon: n.weapon,
				headshot: n.headshot
			});
		}
	}
	for (let n of e.objectives) a.push({
		time: n.time,
		kind: n.objective,
		text: `${i(n.round)}${n.objective === "bomb-planted" ? t.bombPlanted : n.objective === "bomb-defused" ? t.bombDefused : t.bombExploded}`
	});
	return a.sort((e, t) => e.time - t.time), {
		length: e.length,
		rounds: n,
		markers: a,
		highlights: e.highlights ?? []
	};
}, kh = {
	ak47: [
		1,
		.375,
		.175,
		.0375,
		5.75,
		1.75
	],
	aug: [
		.625,
		.375,
		.25,
		.0125,
		3.5,
		2.25
	],
	famas: [
		.625,
		.375,
		.25,
		.0125,
		3.5,
		2.25
	],
	galil: [
		.65,
		.35,
		.25,
		.015,
		3.5,
		2.25
	],
	m249: [
		.8,
		.35,
		.3,
		.03,
		3.75,
		3
	],
	m4a1: [
		.65,
		.35,
		.25,
		.015,
		3.5,
		2.25
	],
	mac10: [
		.775,
		.425,
		.2,
		.03,
		3,
		2.75
	],
	mp5n: [
		.25,
		.175,
		.125,
		.02,
		2.25,
		1.25
	],
	p90: [
		.3,
		.225,
		.125,
		.02,
		3.25,
		1.25
	],
	sg552: [
		.625,
		.375,
		.25,
		.0125,
		4,
		2.25
	],
	tmp: [
		.725,
		.375,
		.15,
		.025,
		2.75,
		2.25
	],
	ump45: [
		.275,
		.2,
		.15,
		.0225,
		2.5,
		1.5
	]
}, Ah = 2, jh = .4, Mh = 1200, Nh = /* @__PURE__ */ new Set([
	"awp",
	"scout",
	"g3sg1",
	"sg550",
	"usp"
]), Ph = {
	m3: {
		count: 9,
		cone: .0675
	},
	xm1014: {
		count: 6,
		cone: .0725
	}
}, Fh = (e) => e * Math.PI / 180, Ih = (e) => typeof e == "number" && Number.isFinite(e) ? e : 0, Lh = class {
	recoil = /* @__PURE__ */ new Map();
	random;
	constructor(e = Math.random) {
		this.random = e;
	}
	clear() {
		this.recoil.clear();
	}
	of(e) {
		let t = [];
		for (let n of e.shots) {
			let r = e.players.find((e) => e.entityIndex === n.entityIndex);
			if (!r) continue;
			let i = n.args, a = n.weapon.replace(/^elite_(?:left|right)$/, "elite"), o = this.kick(n.entityIndex, a, e.time), s = (e, t) => {
				let n = Ih(e);
				return Math.abs(n) <= Mh ? n / 100 : Math.sign(n) * t;
			}, c = a === "elite" ? 0 : s(i.iparam1, o.up), l = a === "elite" || Nh.has(a) ? 0 : s(i.iparam2, o.side), u = Fh(Ln(r.transform.angles[0]) + c), d = Fh(r.transform.angles[1] + l), f = [
				Math.cos(u) * Math.cos(d),
				Math.cos(u) * Math.sin(d),
				-Math.sin(u)
			], p = [
				Math.sin(d),
				-Math.cos(d),
				0
			], m = [
				Math.sin(u) * Math.cos(d),
				Math.sin(u) * Math.sin(d),
				Math.cos(u)
			], [h, g, _] = r.transform.origin, v = [
				h,
				g,
				_ + Rn(r.entity)
			];
			for (let [e, r] of this.spreads(a, i)) {
				let i = f.map((t, n) => t + e * p[n] + r * m[n]), a = Math.hypot(...i);
				t.push({
					from: v,
					direction: i.map((e) => e / a),
					shooter: n.entityIndex
				});
			}
		}
		return t;
	}
	spreads(e, t) {
		let n = Ph[e];
		if (n) {
			let e = () => (this.random() + this.random() - 1) * n.cone;
			return Array.from({ length: n.count }, () => [e(), e()]);
		}
		if (e === "elite") {
			let e = Ih(t.iparam1);
			return [[Ih(t.fparam2), Math.abs(e) <= 100 ? e / 100 : 0]];
		}
		let r = e === "scout" ? .001 : 1;
		return [[Ih(t.fparam1) * r, Ih(t.fparam2) * r]];
	}
	kick(e, t, n) {
		let r = this.recoil.get(e), i = r && n >= r.at ? r : {
			up: 0,
			side: 0,
			shots: 0,
			at: n
		}, a = Math.hypot(i.up, i.side), o = a;
		for (let e = n - i.at; e > 0 && a > 0; e -= .01) a = Math.max(0, a - (10 + a * .5) * Math.min(e, .01));
		let s = o > 0 ? a / o : 0, c = {
			up: i.up * s,
			side: i.side * s
		}, l = n - i.at > jh ? 1 : i.shots + 1, u = kh[t];
		if (u) {
			let [t, r, i, a, o, s] = u, d = l === 1 ? 0 : l;
			this.recoil.set(e, {
				up: Math.min(c.up + t + d * i, o),
				side: Math.min(c.side + r + d * a, s),
				shots: l,
				at: n
			});
		} else this.recoil.set(e, {
			up: c.up + (t === "glock18" ? 0 : Ah),
			side: 0,
			shots: l,
			at: n
		});
		return c;
	}
}, Rh = "decals.wad", zh = [
	"{shot1",
	"{shot2",
	"{shot3",
	"{shot4",
	"{shot5"
], Bh = 300, Vh = 8192, Hh = .15, Uh = 12, Wh = class {
	paths = new Lh();
	raycaster = new yu();
	pending = [];
	group = new Xo();
	meshes = [];
	placed = [];
	next = 0;
	map;
	constructor(e, t, n) {
		this.map = t, this.raycaster.far = Vh, e.add(this.group), n(Rh).then((e) => {
			e && this.load(e);
		}).catch((e) => console.warn("[reel] no bullet holes", e));
	}
	add(e) {
		let t = e.shots.filter((e) => me(e.weapon));
		if (!t.length) return;
		let n = /* @__PURE__ */ new Map();
		for (let t of e.players) {
			if (!t.alive) continue;
			let [e, r, i] = t.transform.origin, a = Number(t.entity.usehull) === 1 ? 18 : 36;
			n.set(t.entityIndex, new ys(new J(e - 16, r - 16, i - a), new J(e + 16, r + 16, i + a)));
		}
		for (let r of this.paths.of({
			...e,
			shots: t
		})) this.pending.push({
			...r,
			bodies: [...n].filter(([e]) => e !== r.shooter).map(([, e]) => e)
		});
		this.pending.length > Bh && this.pending.splice(0, this.pending.length - Bh);
	}
	update(e = !1) {
		if (this.meshes.length) for (let t of this.pending.splice(0, e ? this.pending.length : Uh)) this.trace(t);
	}
	clear() {
		this.pending.length = 0, this.placed = [], this.next = 0, this.paths.clear();
		for (let e of this.meshes) e.count = 0;
	}
	dispose() {
		this.clear(), this.group.removeFromParent();
		for (let e of this.meshes) {
			let t = e.material;
			t.map?.dispose(), t.dispose(), e.geometry.dispose(), e.dispose();
		}
		this.meshes = [];
	}
	load(e) {
		for (let t of Yp.parse(e, Rh).entries) {
			if (t.type !== "decal" && t.type !== "texture" || !zh.includes(t.name.toLowerCase())) continue;
			let e = new Gc(t.data, t.width, t.height, wi);
			e.magFilter = oi, e.minFilter = ci, e.generateMipmaps = !0, e.needsUpdate = !0;
			let n = new Ac({
				map: e,
				transparent: !0,
				depthWrite: !1,
				polygonOffset: !0,
				polygonOffsetFactor: -1,
				polygonOffsetUnits: -1
			}), r = new el(new fl(t.width, t.height), n, Bh);
			r.count = 0, r.frustumCulled = !1, this.group.add(r), this.meshes.push(r);
		}
	}
	trace(e) {
		let { ray: t } = this.raycaster;
		t.origin.fromArray(e.from), t.direction.fromArray(e.direction);
		let n = this.raycaster.intersectObject(this.map, !0).find(({ object: e }) => !e.material.uniforms.alphaTest.value);
		if (!n?.face) return;
		let r = n.face.normal.clone().negate();
		if (r.dot(t.direction) >= 0) return;
		let i = n.distance * n.distance, a = new J();
		e.bodies.some((e) => t.intersectBox(e, a) && a.distanceToSquared(t.origin) < i) || this.place(n.point, r);
	}
	place(e, t) {
		let n = this.meshes[Math.abs(Math.floor(e.x) * 7 + Math.floor(e.y) * 13 + Math.floor(e.z) * 17) % this.meshes.length], r = Math.abs(t.z) > .9 ? new J(0, 1, 0) : new J(0, 0, 1), i = new J().crossVectors(r, t).normalize();
		r.crossVectors(t, i);
		let a = new So().makeBasis(i, r, t).setPosition(e.clone().addScaledVector(t, Hh)), o;
		this.placed.length < Bh ? (o = {
			mesh: n,
			index: n.count++
		}, this.placed.push(o)) : (o = this.placed[this.next], this.next = (this.next + 1) % Bh), o.mesh.setMatrixAt(o.index, a), o.mesh.instanceMatrix.needsUpdate = !0;
	}
}, Gh = 128, Kh = 2048, qh = (e) => {
	let t = e.models[0], { data: n, width: r, height: i } = e.lightmap, a = /* @__PURE__ */ new Map(), o = (e, t) => (e + 32768) * 65536 + (t + 32768);
	for (let e of t?.faces ?? []) {
		if (!e.hasLightmap) continue;
		let t = e.buffer;
		for (let e = 0; e + 21 <= t.length; e += 21) {
			let n = t.subarray(e, e + 21), r = (n[7] - n[0]) * (n[15] - n[1]) - (n[14] - n[0]) * (n[8] - n[1]);
			if (Math.abs(r) < .001) continue;
			let i = { points: n }, s = Math.floor(Math.min(n[0], n[7], n[14]) / Gh), c = Math.floor(Math.max(n[0], n[7], n[14]) / Gh), l = Math.floor(Math.min(n[1], n[8], n[15]) / Gh), u = Math.floor(Math.max(n[1], n[8], n[15]) / Gh);
			for (let e = s; e <= c; e++) for (let t = l; t <= u; t++) {
				let n = o(e, t), r = a.get(n);
				r ? r.push(i) : a.set(n, [i]);
			}
		}
	}
	let s = (e, t) => {
		let a = Math.min(r - 1, Math.max(0, Math.round(e * r - .5))), o = (Math.min(i - 1, Math.max(0, Math.round(t * i - .5))) * r + a) * 4;
		return (n[o] + n[o + 1] + n[o + 2]) / 765;
	};
	return (e, t, n) => {
		let r = a.get(o(Math.floor(e / Gh), Math.floor(t / Gh)));
		if (!r) return null;
		let i = Infinity, c = null;
		for (let { points: a } of r) {
			let r = (a[7] - a[0]) * (a[15] - a[1]) - (a[14] - a[0]) * (a[8] - a[1]), o = ((e - a[0]) * (a[15] - a[1]) - (a[14] - a[0]) * (t - a[1])) / r, l = ((a[7] - a[0]) * (t - a[1]) - (e - a[0]) * (a[8] - a[1])) / r, u = 1 - o - l;
			if (u < 0 || o < 0 || l < 0) continue;
			let d = n - (u * a[2] + o * a[9] + l * a[16]);
			d < 0 || d > Kh || d >= i || (i = d, c = s(u * a[5] + o * a[12] + l * a[19], u * a[6] + o * a[13] + l * a[20]));
		}
		return c;
	};
}, Jh = .035, Yh = class {
	sprites;
	loaded = [
		null,
		null,
		null
	];
	active = [];
	serial = 0;
	constructor(e) {
		this.sprites = [
			1,
			2,
			3
		].map((t, n) => e(`sprites/muzzleflash${t}.spr`).then((e) => {
			if (!e) return null;
			try {
				let t = hm.parse(e).frames.map((e) => {
					let t = new Gc(e.data, e.width, e.height, wi);
					return t.colorSpace = Sa, t.magFilter = t.minFilter = oi, t.needsUpdate = !0, t.userData.size = Math.max(e.width, e.height), t;
				});
				return this.loaded[n] = t, t;
			} catch (e) {
				return console.warn("[reel] unreadable muzzle flash sprite", t, e), null;
			}
		}));
	}
	ready() {
		return Promise.all(this.sprites);
	}
	add(e, t, n, r, i = 1) {
		let { sprite: a, scale: o } = An(n), s = this.loaded[a] ?? this.loaded.find((e) => e);
		if (!s?.length) return;
		let c = ++this.serial, l = s[c % s.length], u = new Cc(new lc({
			map: l,
			blending: 2,
			depthWrite: !1,
			transparent: !0,
			side: 2,
			rotation: c * 137 % 360 * (Math.PI / 180)
		})), d = l.userData.size * o * i;
		u.scale.set(d, d, 1), u.position.copy(t), u.renderOrder = 10, e.add(u), this.active.push({
			sprite: u,
			until: r + Jh
		});
	}
	update(e) {
		for (let t = this.active.length - 1; t >= 0; t--) {
			let n = this.active[t];
			e <= n.until && e >= n.until - Jh - .5 || (n.sprite.removeFromParent(), n.sprite.material.dispose(), this.active.splice(t, 1));
		}
	}
}, Xh = 1500, Zh = (e, t) => {
	if (!t) return null;
	let n = Math.max(0, 1 - t.distance / Xh) * (t.facing > .3 ? 1 : .35);
	return n <= .05 ? null : {
		start: e,
		hold: 2.2 * n,
		fade: .6 + 2.6 * n
	};
}, Qh = (e, t) => {
	let n = 0;
	for (let r of e) {
		let e = t - r.start;
		if (e < 0) continue;
		let i = e <= r.hold ? 1 : 1 - (e - r.hold) / r.fade;
		n = Math.max(n, Math.min(1, Math.max(0, i)));
	}
	return n;
}, $h = (e, t) => {
	let n = null;
	for (let r of e) {
		let e = r.hold + r.fade, i = r.start + e - t;
		t < r.start || i <= 0 || (!n || i > n.remaining) && (n = {
			remaining: i,
			total: e
		});
	}
	return n;
}, eg = ["sprites/gas_puff_01.spr", "sprites/steam1.spr"], tg = 60, ng = 1.5, rg = 16, ig = 2.5, ag = 150, og = 120, sg = 190, cg = .25, lg = .9, ug = 800, dg = .3, fg = 12, pg = (e) => new Z(e === 195 ? 11839804 : 10489101), mg = .45, hg = 420, gg = (e) => `${e.kind}:${e.time}:${e.position.join(",")}`, _g = (e) => () => {
	e = e + 1831565813 | 0;
	let t = Math.imul(e ^ e >>> 15, 1 | e);
	return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
}, vg = (() => {
	let e = null;
	return () => {
		if (e) return e;
		let t = new Uint8Array(16384 * 4);
		for (let e = 0; e < 128; e++) for (let n = 0; n < 128; n++) {
			let r = Math.hypot(n - 128 / 2 + .5, e - 128 / 2 + .5) / (128 / 2), i = Math.round(255 * Math.max(0, 1 - r) ** 2);
			t.set([
				i,
				i,
				i,
				255
			], (e * 128 + n) * 4);
		}
		return e = new Gc(t, 128, 128, wi), e.magFilter = e.minFilter = oi, e.needsUpdate = !0, e;
	};
})(), yg = class {
	sprites = /* @__PURE__ */ new Map();
	loaded = /* @__PURE__ */ new Map();
	active = [];
	blindings = [];
	fieldMaterials = /* @__PURE__ */ new Map();
	lastTime = -Infinity;
	file;
	constructor(e) {
		this.file = e;
	}
	prepare(e) {
		let t = /* @__PURE__ */ new Set();
		for (let n of e) if (n.kind === "sprite" || n.kind === "field" || n.kind === "glow") t.add(n.sprite);
		else if (n.kind === "blood") t.add(n.spray), n.drop && t.add(n.drop);
		else if (n.kind === "smoke-grenade") for (let e of eg) t.add(e);
		return Promise.all([...t].map((e) => this.sprite(e)));
	}
	add(e, t, n, r = -Infinity) {
		for (let i of t) {
			if (i.kind === "field" && r - i.time > i.life || i.kind === "glow" && r - i.time > Nn(i.life) || i.kind === "blood" && r - i.time > lg) continue;
			let t = gg(i);
			this.active.some((e) => e.key === t) || this.blindings.some((e) => e.key === t) || (i.kind === "sprite" ? this.addSprite(e, i) : i.kind === "blood" ? this.addBlood(e, i) : i.kind === "glow" ? this.addGlow(e, i) : i.kind === "field" ? this.addField(e, i) : i.kind === "smoke-grenade" ? this.addSmoke(e, i) : this.addFlash(e, i, n));
		}
	}
	update(e) {
		e < this.lastTime && this.clear(), this.lastTime = e;
		for (let t = this.active.length - 1; t >= 0; t--) {
			let n = this.active[t], r = e - n.effect.time;
			r < 0 || r > n.lifetime ? (this.remove(n), this.active.splice(t, 1)) : n.update(r);
		}
	}
	whiteout(e) {
		return Qh(this.blindings, e);
	}
	blindness(e) {
		return $h(this.blindings, e);
	}
	clear() {
		for (let e of this.active) this.remove(e);
		this.active.length = 0, this.blindings.length = 0;
	}
	dispose() {
		this.clear();
		for (let e of this.fieldMaterials.values()) e.dispose();
		this.fieldMaterials.clear();
		for (let e of this.loaded.values()) e?.textures.forEach((e) => e.dispose());
	}
	sprite(e) {
		let t = this.sprites.get(e);
		return t || (t = this.file(e).then((t) => {
			let n = null;
			if (t) try {
				let e = hm.parse(t);
				n = {
					textures: e.frames.map((e) => {
						let t = new Gc(e.data, e.width, e.height, wi);
						return t.colorSpace = Sa, t.magFilter = t.minFilter = oi, t.flipY = !1, t.needsUpdate = !0, t;
					}),
					size: Math.max(...e.frames.map((e) => Math.max(e.width, e.height)), 1)
				};
			} catch (t) {
				console.warn("[reel] unreadable effect sprite", e, t);
			}
			return this.loaded.set(e, n), n;
		}), this.sprites.set(e, t)), t;
	}
	billboard(e, t) {
		let n = new Cc(new lc({
			map: e,
			blending: t ? 2 : 1,
			transparent: !0,
			depthWrite: !1
		}));
		return n.renderOrder = 9, n;
	}
	addBlood(e, t) {
		let n = this.loaded.get(t.spray);
		if (!n?.textures.length) return;
		let r = t.drop ? this.loaded.get(t.drop) : null, [i, a, o] = t.position, s = _g(Math.round(t.time * 1e3) ^ Math.round(i * 7 + a * 13 + o * 17)), c = pg(t.color), l = [], u = this.billboard(n.textures[0], !1);
		u.material.color.copy(c), u.material.rotation = s() * Math.PI * 2;
		let d = n.size * Math.max(t.amount / 30, dg);
		u.scale.set(d, d, 1), u.position.set(i, a, o), e.add(u), l.push(u);
		let f = r?.textures.length ? Array.from({ length: Math.min(4 + t.amount, fg) }, () => {
			let t = this.billboard(r.textures[Math.floor(s() * r.textures.length)], !1);
			t.material.color.copy(c);
			let n = r.size * (.1 + s() * .12);
			return t.scale.set(n, n, 1), e.add(t), l.push(t), {
				drop: t,
				velocity: [
					(s() - .5) * 220,
					(s() - .5) * 220,
					s() * 160
				]
			};
		}) : [];
		this.active.push({
			key: gg(t),
			effect: t,
			objects: l,
			lifetime: f.length ? lg : cg,
			update: (e) => {
				if (u.visible = e < cg, u.visible) {
					let t = Math.min(Math.floor(e / cg * n.textures.length), n.textures.length - 1);
					u.material.map = n.textures[t];
				}
				for (let { drop: t, velocity: n } of f) t.position.set(i + n[0] * e, a + n[1] * e, o + n[2] * e - .5 * ug * e * e), t.material.opacity = Math.max(0, 1 - e / lg);
			}
		});
	}
	addSprite(e, t) {
		let n = this.loaded.get(t.sprite);
		if (!n?.textures.length) return;
		let r = this.billboard(n.textures[0], t.additive);
		t.additive || r.material.color.setScalar(.3);
		let i = n.size * t.scale;
		r.scale.set(i, i, 1);
		let [a, o, s] = t.position;
		r.position.set(a, o, s), e.add(r);
		let c = n.textures.length / Math.max(t.frameRate, 1), l = t.additive ? 0 : 30;
		this.active.push({
			key: gg(t),
			effect: t,
			objects: [r],
			lifetime: c,
			update: (e) => {
				let i = Math.min(n.textures.length - 1, Math.floor(e * t.frameRate));
				r.material.map = n.textures[i], r.position.z = s + l * e, t.additive || (r.material.opacity = Math.min(1, 2 * (1 - e / c)));
			}
		});
	}
	addGlow(e, t) {
		let n = this.loaded.get(t.sprite);
		if (!n?.textures.length) return;
		let r = this.billboard(n.textures[0], !0), i = n.size * t.scale;
		r.scale.set(i, i, 1);
		let [a, o, s] = t.position;
		r.position.set(a, o, s), r.material.onBeforeCompile = (e) => {
			e.uniforms.nearer = { value: i }, e.vertexShader = e.vertexShader.replace("void main() {", "uniform float nearer;\nvoid main() {").replace("gl_Position = projectionMatrix * mvPosition;", "gl_Position = projectionMatrix * mvPosition;\n          vec4 front = projectionMatrix * (mvPosition + vec4(0.0, 0.0, min(nearer, -mvPosition.z * 0.5), 0.0));\n          gl_Position.z = front.z / front.w * gl_Position.w;");
		}, e.add(r), this.active.push({
			key: gg(t),
			effect: t,
			objects: [r],
			lifetime: Nn(t.life),
			update: (e) => {
				r.material.opacity = t.brightness * Pn(e, t.life);
			}
		});
	}
	addField(e, t) {
		let n = this.loaded.get(t.sprite);
		if (!n?.textures.length) return;
		let [r, i, a] = t.position, o = _g(Math.round(r * 73856093) ^ Math.round(i * 19349663) ^ Math.round(t.time * 1e3)), s = (t.flags & 8) != 0, c = (t.flags & 16) != 0, l = (t.flags & 4) != 0, u = (e) => {
			let r = `${t.sprite}|${e}|${s}`, i = this.fieldMaterials.get(r);
			return i || (i = new lc({
				map: n.textures[e],
				transparent: !0,
				opacity: s ? .5 : 1,
				alphaTest: s ? 0 : .5,
				depthWrite: !1
			}), this.fieldMaterials.set(r, i)), i;
		}, d = () => (o() * 2 - 1) * t.radius, f = Array.from({ length: Math.max(1, Math.min(t.count, 64)) }, () => {
			let t = new Cc(u(0));
			return t.renderOrder = 9, t.scale.set(n.size, n.size, 1), t.position.set(r + d(), i + d(), c ? a : a + d()), e.add(t), t;
		}), p = n.textures.length;
		this.active.push({
			key: gg(t),
			effect: t,
			objects: f,
			shared: !0,
			lifetime: t.life,
			update: (e) => {
				let n = u(l ? Math.floor(e * 15) % p : Math.min(p - 1, Math.floor(e / t.life * p)));
				for (let e of f) e.material = n;
			}
		});
	}
	addFlash(e, t, n) {
		let [r, i, a] = t.position, o = new J(r, i, a), s = this.billboard(vg(), !0);
		s.position.copy(o), e.add(s), this.active.push({
			key: gg(t),
			effect: t,
			objects: [s],
			lifetime: mg,
			update: (e) => {
				let t = e / mg, n = hg * (.6 + .4 * t);
				s.scale.set(n, n, 1), s.material.opacity = 1 - t;
			}
		});
		let c = n ? Zh(t.time, n(o)) : null;
		c && this.blindings.push({
			...c,
			key: gg(t)
		});
	}
	addSmoke(e, t) {
		let n = eg.map((e) => this.loaded.get(e)).find((e) => e?.textures.length);
		if (!n) return;
		let [r, i, a] = t.position, o = _g(Math.round(r * 73856093) ^ Math.round(i * 19349663) ^ Math.round(a * 83492791)), s = Array.from({ length: tg }, () => {
			let t = o() * Math.PI * 2, s = ag * Math.sqrt(o()), c = this.billboard(n.textures[Math.floor(o() * n.textures.length)], !1);
			return c.material.color.setScalar(.62 + o() * .12), c.material.rotation = o() * Math.PI * 2, c.position.set(r + Math.cos(t) * s, i + Math.sin(t) * s, a + 30 + o() * og), e.add(c), {
				sprite: c,
				delay: o() * .8,
				size: sg * (.8 + o() * .5)
			};
		});
		this.active.push({
			key: gg(t),
			effect: t,
			objects: s.map((e) => e.sprite),
			lifetime: 18.5,
			update: (e) => {
				let t = e > rg ? 1 - (e - rg) / ig : 1;
				for (let n of s) {
					let r = Math.min(1, Math.max(0, (e - n.delay) / ng)), i = n.size * (.25 + .75 * r);
					n.sprite.scale.set(i, i, 1), n.sprite.material.opacity = r * t;
				}
			}
		});
	}
	remove(e) {
		for (let t of e.objects) t.removeFromParent(), e.shared || t.material.dispose();
	}
}, bg = 32, xg = 64, Sg = "\nvarying vec2 vUv;\nvoid main() {\n  vUv = uv;\n  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);\n}", Cg = "\nuniform sampler2D diffuse;\nuniform float light;\nuniform bool alphaTest;\nuniform float opacity;\nvarying vec2 vUv;\nvoid main() {\n  vec4 color = texture2D(diffuse, vUv);\n  if (alphaTest && color.a < 0.5) discard;\n  gl_FragColor = vec4(color.rgb * light, color.a * opacity);\n}", wg = (e) => {
	let t = new Gc(e.data, e.width, e.height, wi);
	return t.magFilter = oi, t.minFilter = ci, t.generateMipmaps = !0, t.wrapS = ei, t.wrapT = ei, t.needsUpdate = !0, t;
}, Tg = class {
	group = new Xo();
	model;
	buffers = [];
	materials = [];
	constructor(e, t = e.textures) {
		this.model = e;
		let n = t.map(wg);
		for (let r of e.meshes) {
			let e = t[r.textureIndex], i = n[r.textureIndex];
			if (!e || !i) continue;
			let a = new $s(r.vertices, 5);
			a.setUsage(ka);
			let o = new Qs();
			o.setAttribute("position", new nc(a, 3, 0)), o.setAttribute("uv", new nc(a, 2, 3));
			let s = (e.flags & bg) !== 0, c = new xl({
				vertexShader: Sg,
				fragmentShader: Cg,
				uniforms: {
					diffuse: { value: i },
					light: { value: 1 },
					alphaTest: { value: (e.flags & xg) !== 0 },
					opacity: { value: 1 }
				},
				side: 2,
				transparent: s,
				depthWrite: !s,
				blending: s ? 2 : 1
			}), l = new Hc(o, c);
			l.frustumCulled = !1, this.group.add(l), this.buffers.push(a), this.materials.push(c);
		}
	}
	commit() {
		for (let e of this.buffers) e.needsUpdate = !0;
	}
	setLight(e) {
		for (let t of this.materials) t.uniforms.light.value = e;
	}
	dispose() {
		for (let e of this.materials) e.uniforms.diffuse.value.dispose(), e.dispose();
		this.group.traverse((e) => e.geometry?.dispose());
	}
}, Eg = new Z(.02, .035, .07), Dg = new Z(.86, .1, .13), Og = new Z(.33, .62, 1), kg = [
	{
		radius: 1.5,
		opacity: .95
	},
	{
		radius: 3.5,
		opacity: .45
	},
	{
		radius: 6,
		opacity: .18
	}
], Ag = Array.from({ length: 8 }, (e, t) => {
	let n = t * Math.PI / 4;
	return [Math.cos(n), Math.sin(n)];
}), jg = (e, t) => ({
	stencilWrite: !0,
	stencilFunc: e,
	stencilRef: 0,
	stencilFail: Ea,
	stencilZFail: Ea,
	stencilZPass: t
}), Mg = () => new xl({
	vertexShader: "\nvarying float vHeight;\nvoid main() {\n  vec4 world = modelMatrix * vec4(position, 1.0);\n  vHeight = world.z;\n  gl_Position = projectionMatrix * viewMatrix * world;\n}",
	fragmentShader: "\nuniform vec3 fill;\nuniform vec3 hurt;\nuniform float redBelow;\nuniform float floorHeight;\nvarying float vHeight;\nvoid main() {\n  if (vHeight < floorHeight) discard;\n  gl_FragColor = vHeight < redBelow ? vec4(hurt, 0.8) : vec4(fill, 0.78);\n}",
	uniforms: {
		fill: { value: Eg },
		hurt: { value: Dg },
		redBelow: { value: -1e9 },
		floorHeight: { value: -1e9 }
	},
	side: 2,
	transparent: !0,
	depthTest: !1,
	depthWrite: !1,
	...jg(514, Da)
}), Ng = class {
	scene = new is();
	proxies = /* @__PURE__ */ new WeakMap();
	fills = /* @__PURE__ */ new WeakMap();
	made = [];
	resolution = new q(1, 1);
	mask = new Ac({
		colorWrite: !1,
		depthWrite: !1,
		side: 2,
		polygonOffset: !0,
		polygonOffsetFactor: -1,
		polygonOffsetUnits: -4,
		...jg(519, Da)
	});
	rim = new xl({
		vertexShader: "\nuniform vec2 shift;\nuniform vec2 resolution;\nvarying float vHeight;\nvoid main() {\n  vHeight = (modelMatrix * vec4(position, 1.0)).z;\n  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);\n  gl_Position.xy += shift * 2.0 / resolution * gl_Position.w;\n}",
		fragmentShader: "\nuniform vec3 color;\nuniform float opacity;\nuniform float floorHeight;\nvarying float vHeight;\nvoid main() {\n  if (vHeight < floorHeight) discard;\n  gl_FragColor = vec4(color, opacity);\n}",
		uniforms: {
			shift: { value: new q() },
			resolution: { value: this.resolution },
			color: { value: Og },
			opacity: { value: 1 },
			floorHeight: { value: -1e9 }
		},
		side: 2,
		transparent: !0,
		depthWrite: !1,
		depthFunc: 6,
		...jg(514, Da)
	});
	render(e, t, n, r, i) {
		this.scene.clear();
		let a = [];
		for (let e of n) for (let t of e.groups) t.traverse((t) => {
			let n = t;
			if (!n.isMesh) return;
			let r = this.proxy(n);
			r.matrix.copy(n.matrixWorld);
			let i = this.fills.get(n);
			i.uniforms.redBelow.value = e.redBelow ?? -1e9, i.uniforms.floorHeight.value = e.floor, r.onBeforeRender = (t, n, r, i, a) => {
				let o = a.uniforms?.floorHeight;
				!o || a !== this.rim || (o.value = e.floor, a.uniformsNeedUpdate = !0);
			}, this.scene.add(r), a.push({
				proxy: r,
				fill: i
			});
		});
		if (a.length) {
			this.resolution.set(r, i);
			for (let { proxy: e } of a) e.material = this.mask;
			e.render(this.scene, t);
			for (let { proxy: e, fill: t } of a) e.material = t;
			e.render(this.scene, t);
			for (let { proxy: e } of a) e.material = this.rim;
			for (let n of kg) {
				this.rim.uniforms.opacity.value = n.opacity;
				for (let [r, i] of Ag) this.rim.uniforms.shift.value.set(r * n.radius, i * n.radius), e.render(this.scene, t);
			}
		}
	}
	proxy(e) {
		let t = this.proxies.get(e);
		if (!t) {
			let n = Mg();
			this.made.push(n), t = new Hc(e.geometry, n), t.frustumCulled = !1, t.matrixAutoUpdate = !1, this.proxies.set(e, t), this.fills.set(e, n);
		}
		return t;
	}
	dispose() {
		this.scene.clear(), this.mask.dispose(), this.rim.dispose();
		for (let e of this.made) e.dispose();
	}
}, Pg = 512, Fg = 12, Ig = (e) => {
	e.updateMatrixWorld(!0);
	let t = [], n = new J(), r = new J(), i = new J(), a = new J();
	if (e.traverse((e) => {
		let o = e, s = o.isMesh ? o.geometry.getAttribute("position") : null;
		if (!(!s || o.geometry.index)) for (let e = 0; e + 2 < s.count; e += 3) {
			n.fromBufferAttribute(s, e).applyMatrix4(o.matrixWorld), r.fromBufferAttribute(s, e + 1).applyMatrix4(o.matrixWorld), i.fromBufferAttribute(s, e + 2).applyMatrix4(o.matrixWorld), a.subVectors(r, n).cross(i.clone().sub(n));
			let c = a.length();
			c < .001 || Math.abs(a.z) / c < .7 || t.push(n.x, n.y, r.x, r.y, i.x, i.y);
		}
	}), !t.length) return null;
	let o = Infinity, s = -Infinity, c = Infinity, l = -Infinity;
	for (let e = 0; e < t.length; e += 2) o = Math.min(o, t[e]), s = Math.max(s, t[e]), c = Math.min(c, t[e + 1]), l = Math.max(l, t[e + 1]);
	let u = Math.max(s - o, l - c, 1), d = (Pg - Fg * 2) / u, f = (o + s) / 2 - Pg / 2 / d, p = (c + l) / 2 + Pg / 2 / d, m = typeof OffscreenCanvas < "u" ? new OffscreenCanvas(Pg, Pg) : Object.assign(document.createElement("canvas"), {
		width: Pg,
		height: Pg
	}), h = m.getContext("2d");
	h.fillStyle = "rgba(214, 219, 228, 0.34)";
	for (let e = 0; e < t.length; e += 6) h.beginPath(), h.moveTo((t[e] - f) * d, (p - t[e + 1]) * d), h.lineTo((t[e + 2] - f) * d, (p - t[e + 3]) * d), h.lineTo((t[e + 4] - f) * d, (p - t[e + 5]) * d), h.fill();
	return {
		image: m,
		left: f,
		top: p,
		scale: d,
		size: Pg
	};
}, Lg = (e, t, n, r, i, a, o) => {
	if (e.save(), e.fillStyle = "rgba(12, 14, 18, 0.72)", e.fillRect(t, n, r, r), i) {
		e.drawImage(i.image, t, n, r, r);
		let s = r / i.size;
		e.beginPath(), e.rect(t, n, r, r), e.clip();
		for (let r of [...a].sort((e, t) => Number(e.followed) - Number(t.followed))) {
			let a = t + (r.x - i.left) * i.scale * s, c = n + (i.top - r.y) * i.scale * s, l = (r.followed ? 5.5 : 4.5) * o, u = r.yaw * Math.PI / 180;
			e.strokeStyle = r.color, e.lineWidth = 2 * o, e.beginPath(), e.moveTo(a, c), e.lineTo(a + Math.cos(u) * l * 2.2, c - Math.sin(u) * l * 2.2), e.stroke(), e.fillStyle = r.color, e.beginPath(), e.arc(a, c, l, 0, Math.PI * 2), e.fill(), e.strokeStyle = r.followed ? "#ffffff" : "rgba(0, 0, 0, 0.7)", e.lineWidth = (r.followed ? 2 : 1) * o, e.stroke();
		}
	}
	e.restore();
}, Rg = (e) => {
	let t = e % 360;
	return t > 180 && (t -= 360), t < -180 && (t += 360), t;
}, zg = (e, t) => ({
	sequence: 0,
	frame: 0,
	yaw: t,
	hasYaw: !1,
	lastOrigin: [e[0], e[1]],
	secondsSinceMovement: 0,
	velocity: [0, 0]
}), Bg = (e) => Number.isFinite(e), Vg = 83, Hg = (e, t, n) => {
	if (!n || !(e >= Vg)) return e;
	let r = t.indexOf("gut_flinch");
	return r > Vg ? e + r - Vg : e;
}, Ug = (e, t, n, r, i, a, o, s) => {
	let c = Bg(t.sequence) ? t.sequence : 1, l = Bg(t.frame) ? t.frame / 256 * Math.max(o - 1, 0) : 0, u = Bg(t.gaitsequence) ? t.gaitsequence : 0;
	e.secondsSinceMovement += a;
	let d = n[0] - e.lastOrigin[0], f = n[1] - e.lastOrigin[1], p = Math.hypot(d, f);
	if (p > 64) e.lastOrigin = [n[0], n[1]], e.velocity = [0, 0], e.secondsSinceMovement = 0;
	else if (p > .001) {
		let t = Math.max(e.secondsSinceMovement, a, .001);
		e.lastOrigin = [n[0], n[1]], e.velocity = [d / t, f / t], e.secondsSinceMovement = 0;
	} else e.secondsSinceMovement > .12 && (e.velocity = [0, 0]);
	let m = Bg(t["velocity[0]"]) && Bg(t["velocity[1]"]), h = m ? t["velocity[0]"] : e.velocity[0], g = m ? t["velocity[1]"] : e.velocity[1], _ = Math.hypot(h, g);
	_ >= 5 ? (e.yaw = Math.atan2(g, h) * 180 / Math.PI, e.hasYaw = !0) : e.hasYaw ? a > 0 && (e.yaw += Rg(r - e.yaw) * (a < .25 ? a * 4 : Math.min(a, 1))) : (e.yaw = r, e.hasYaw = !0);
	let v = _, y = Rg(r - e.yaw);
	if (_ >= 5 && y > 120 ? (e.yaw -= 180, v = -v, y -= 180) : _ >= 5 && y < -120 && (e.yaw += 180, v = -v, y += 180), e.yaw = Rg(e.yaw), e.sequence !== u) e.sequence = u, e.frame = 0;
	else if (s && a > 0) {
		let t = Math.abs(s.linearMovementX);
		e.frame += t > .001 ? v * a / t * s.frameCount : s.fps * a;
		let n = Math.max(s.frameCount, 1);
		e.frame = (e.frame % n + n) % n;
	}
	let b = Bg(t["blending[0]"]) ? t["blending[0]"] : 255 - Math.min(Math.max(y / 90 * 128 + 127, 0), 255), x = i * 3, S = Bg(t["blending[1]"]) ? t["blending[1]"] : Math.min(Math.max((45 - x) * (255 / 90), 0), 255);
	return {
		sequence: c,
		frame: l,
		gaitSequence: u,
		gaitFrame: e.frame,
		blend: [b, S],
		bodyYaw: e.yaw
	};
}, Wg = 2 * Math.atan(Math.tan(Math.PI / 4) * .75) * 180 / Math.PI, Gg = (e) => e === 90 ? Wg : 2 * Math.atan(Math.tan(e * Math.PI / 360) * .75) * 180 / Math.PI, Kg = (e) => e?.alive && e.fov > 0 && e.fov < 90 ? e.fov : 90, qg = .85, Jg = .3, Yg = 1, Xg = 128, Zg = (e) => e * Math.PI / 180, Qg = 6, $g = (e) => {
	let t = Number(e.entity.usehull) === 1;
	return {
		feet: e.transform.origin[2] - (t ? 18 : 36),
		height: t ? 36 : 72
	};
}, e_ = (e, t) => {
	for (let n of t) {
		let t = e.sequences.findIndex((e) => n.test(e.label));
		if (t >= 0) return t;
	}
	return 0;
}, t_ = [
	/^draw/i,
	/^deploy/i,
	/^select/i
], n_ = [/^idle1?$/i, /^idle/i], r_ = (e) => [
	RegExp(`^shoot${e}$`, "i"),
	/^shoot/i,
	/^fire/i,
	/^throw/i,
	/^attack/i,
	/^pressbutton/i
], i_ = /^throw/i, a_ = /^pullpin/i, o_ = /(?:^|_)shoot_grenade$/i, s_ = .5, c_ = /^pressbutton/i, l_ = [/^drop/i], u_ = /(?:^|_)shoot_c4$/i, d_ = 2.25, f_ = class {
	renderer;
	assets;
	world = new is();
	camera;
	skyScene = new is();
	skyCamera;
	viewScene = new is();
	viewCamera;
	players = /* @__PURE__ */ new Map();
	objects = /* @__PURE__ */ new Map();
	pendingObjects = /* @__PURE__ */ new Set();
	effects = null;
	mapGroup = null;
	holes = null;
	raycaster = new yu();
	pending = /* @__PURE__ */ new Set();
	viewModel = null;
	lightPoint = null;
	xray = new Ng();
	mode = "first";
	free = {
		position: new J(),
		yaw: 0,
		pitch: 0
	};
	freePlaced = !1;
	freeJump = !1;
	rendered = !1;
	radarMap;
	allies = !0;
	lastShot = -Infinity;
	lastFollowedSequence = null;
	flashes;
	viewModelMap;
	precachedModels;
	viewModelPaths = /* @__PURE__ */ new Map();
	resolvedViewModels = /* @__PURE__ */ new Map();
	viewAttachments = /* @__PURE__ */ new Map();
	readyViewAttachments = /* @__PURE__ */ new Map();
	constructor(e, t, n, r, i = /* @__PURE__ */ new Map(), a = []) {
		this.assets = r, this.viewModelMap = i, this.precachedModels = a, this.flashes = new Yh((e) => r.file(e)), this.renderer = new Pp({
			canvas: e,
			antialias: !0,
			preserveDrawingBuffer: !0,
			stencil: !0
		}), this.renderer.setPixelRatio(1), this.renderer.setSize(t, n, !1), this.renderer.autoClear = !1, this.renderer.setClearColor(0), this.camera = new eu(Wg, t / n, 4, 8192), this.camera.up.set(0, 0, 1), this.viewCamera = new eu(Wg, t / n, 1, 256), this.skyCamera = new eu(Wg, t / n, .1, 100), this.viewCamera.up.set(0, 0, 1), this.viewCamera.lookAt(1, 0, 0), this.projectViewModel();
	}
	resize(e, t) {
		this.renderer.setSize(e, t, !1), this.camera.aspect = this.viewCamera.aspect = this.skyCamera.aspect = e / t, this.camera.updateProjectionMatrix(), this.skyCamera.updateProjectionMatrix(), this.projectViewModel();
	}
	get rightHanded() {
		return this.viewRightHanded;
	}
	set rightHanded(e) {
		this.viewRightHanded = e, this.projectViewModel();
	}
	viewRightHanded = !0;
	projectViewModel() {
		this.viewCamera.updateProjectionMatrix(), this.viewRightHanded && (this.viewCamera.projectionMatrix.elements[0] *= -1, this.viewCamera.projectionMatrixInverse.copy(this.viewCamera.projectionMatrix).invert());
	}
	legacySequences = !1;
	sequenceLabels = /* @__PURE__ */ new WeakMap();
	bodySequence(e, t) {
		if (!this.legacySequences) return t;
		let n = this.sequenceLabels.get(e);
		return n || (n = e.sequences.map((e) => e.label), this.sequenceLabels.set(e, n)), Hg(t, n, !0);
	}
	sequenceLabel(e, t) {
		let n = this.players.get(e)?.model;
		return n?.sequences[this.bodySequence(n, t)]?.label ?? "";
	}
	modelSequences = /* @__PURE__ */ new Map();
	sequencesOf(e) {
		let t = this.modelSequences.get(e);
		return t || (t = this.assets.instance(e).then((e) => e?.model.sequences ?? null), this.modelSequences.set(e, t)), t;
	}
	animations = {
		body: async (e) => {
			let t = await this.sequencesOf(e);
			if (!t) return null;
			let n = t.map((e) => e.label);
			return (e) => n[Hg(e, n, this.legacySequences)];
		},
		view: async (e) => {
			let t = await this.resolveViewModel(e);
			return t ? this.sequencesOf(t) : null;
		}
	};
	setSky(e) {
		this.skyScene.clear(), e && this.skyScene.add(e);
	}
	setMap(e, t) {
		let { group: n, missingTextures: r } = im(e, t);
		return this.lightPoint = qh(e), this.world.add(n), this.mapGroup = n, this.holes?.dispose(), this.holes = new Wh(this.world, n, (e) => this.assets.file(e)), r;
	}
	addShots(e) {
		this.holes?.add(e);
	}
	clearHoles() {
		this.holes?.clear();
	}
	placeHoles() {
		this.holes?.update(!0);
	}
	async prepare(e, t) {
		let n = [];
		for (let r of e.players) r.modelPath && n.push(this.ensurePlayer(r)), r.weaponModel && n.push(this.assets.model(r.weaponModel)), r.entityIndex === t && r.weaponModel && n.push(this.resolveViewModel(r.weaponModel).then((e) => e ? this.viewAttachment(e) : null));
		for (let t of e.objects) n.push(this.ensureObject(t.entityIndex, t.model));
		n.push(this.flashes.ready()), n.push(this.worldEffects().prepare(e.effects)), await Promise.all(n);
	}
	resolveViewModel(e) {
		let t = e.toLowerCase(), n = this.viewModelPaths.get(t);
		return n || (n = (async () => {
			let e = _n(t, this.viewModelMap, this.precachedModels);
			for (let n of e) if (await this.assets.model(n)) return this.resolvedViewModels.set(t, n), n;
			return console.warn("[reel] no first-person model for", t, "tried", e), this.resolvedViewModels.set(t, null), null;
		})(), this.viewModelPaths.set(t, n)), n;
	}
	async ensureObject(e, t) {
		let n = `${e}:${t}`;
		if (!(this.objects.get(e)?.path === t || this.pendingObjects.has(n))) {
			this.pendingObjects.add(n);
			try {
				let n = await this.assets.instance(t);
				if (!n) return;
				let r = this.objects.get(e);
				r?.studio.group.removeFromParent(), r?.studio.dispose();
				let i = new Tg(n.model, n.textures);
				i.setLight(qg), n.model.updateVerticesAtFrame(0, 0), i.commit(), i.group.visible = !1, this.world.add(i.group), this.objects.set(e, {
					path: t,
					studio: i
				});
			} finally {
				this.pendingObjects.delete(n);
			}
		}
	}
	drawObjects(e) {
		let t = /* @__PURE__ */ new Set();
		for (let n of e.objects) {
			let e = this.objects.get(n.entityIndex);
			if (!e || e.path !== n.model) continue;
			t.add(n.entityIndex);
			let [r, i, a] = n.transform.origin, [o, s, c] = n.transform.angles;
			e.studio.group.position.set(r, i, a), e.studio.group.rotation.set(Zg(c), Zg(o), Zg(s), "ZYX"), e.studio.group.visible = !0;
		}
		for (let [e, n] of this.objects) t.has(e) || (n.studio.group.visible = !1);
	}
	async ensurePlayer(e) {
		let t = e.modelPath;
		if (!t) return;
		let n = `${e.entityIndex}:${t}`, r = this.players.get(e.entityIndex);
		if (!(r && r.path === t || this.pending.has(n))) {
			this.pending.add(n);
			try {
				let n = await this.assets.instance(t);
				if (!n) return;
				r?.studio.group.removeFromParent(), r?.weapon?.studio.group.removeFromParent();
				let i = new Tg(n.model, n.textures);
				i.setLight(qg), this.world.add(i.group), this.players.set(e.entityIndex, {
					path: t,
					model: n.model,
					studio: i,
					gait: zg(e.transform.origin, e.transform.angles[1]),
					weapon: null
				});
			} finally {
				this.pending.delete(n);
			}
		}
	}
	viewAttachment(e) {
		let t = this.viewAttachments.get(e);
		return t || (t = this.attach(e).then((t) => (t && this.readyViewAttachments.set(e, t), t)), this.viewAttachments.set(e, t)), t;
	}
	async attach(e) {
		let t = await this.assets.instance(e);
		return t ? {
			path: e,
			studio: new Tg(t.model, t.textures),
			model: t.model
		} : null;
	}
	updateWeapon(e, t) {
		let n = t.weaponModel?.toLowerCase() ?? null;
		e.weapon?.path !== n && (e.weapon?.studio.group.removeFromParent(), e.weapon = null, n && this.attach(n).then((t) => {
			!t || e.weapon || (t.studio.setLight(qg), e.weapon = t, this.world.add(t.studio.group));
		}));
	}
	drawPlayers(e, t, n) {
		let r = /* @__PURE__ */ new Set(), i = new Set(e.shots.filter((e) => me(e.weapon)).map((e) => e.entityIndex));
		for (let a of e.players) {
			let o = this.players.get(a.entityIndex);
			if (!o) continue;
			r.add(a.entityIndex);
			let s = this.mode === "first" && a.entityIndex === t || (Number(a.entity.effects) & Xg) !== 0;
			if (o.studio.group.visible = !s, this.updateWeapon(o, a), o.weapon && (o.weapon.studio.group.visible = !s && a.alive), s) continue;
			let c = this.bodySequence(o.model, Number(a.entity.sequence)), l = o.model.sequences[c], u = Number(a.entity.gaitsequence), d = o.model.sequences[u], f = Ug(o.gait, a.entity, a.transform.origin, a.transform.angles[1], a.transform.angles[0], n, l?.frameCount ?? 1, d ? {
				frameCount: d.frameCount,
				fps: d.fps,
				linearMovementX: d.linearMovement[0]
			} : void 0);
			o.model.updateVerticesAtFrame(l ? c : f.sequence, f.frame, f.gaitSequence, f.gaitFrame, f.blend), o.studio.commit();
			let [p, m, h] = a.transform.origin;
			if (o.studio.group.position.set(p, m, h), o.studio.group.rotation.set(0, 0, Zg(f.bodyYaw)), o.weapon && (o.weapon.model.updateVerticesMerged(o.model), o.weapon.studio.commit(), o.weapon.studio.group.position.copy(o.studio.group.position), o.weapon.studio.group.rotation.copy(o.studio.group.rotation)), i.has(a.entityIndex) && a.alive) {
				let t = jn(l) ?? {
					attachment: 0,
					options: "30"
				}, n = o.weapon ?? null, r = n ? n.model.getAttachmentPosition(0) : o.model.getAttachmentPosition(t.attachment);
				if (r) {
					let i = n?.studio.group ?? o.studio.group;
					i.updateMatrixWorld();
					let a = i.localToWorld(new J(r[0], r[1], r[2]));
					this.flashes.add(this.world, a, t.options, e.time);
				}
			}
		}
		for (let [e, t] of this.players) r.has(e) || (t.studio.group.visible = !1, t.weapon && (t.weapon.studio.group.visible = !1));
	}
	updateViewModel(e, t, n, r, i, a, o, s) {
		let c = e?.alive ? e.weaponModel?.toLowerCase() : void 0;
		c && !this.resolvedViewModels.has(c) && this.resolveViewModel(c);
		let l = c ? this.resolvedViewModels.get(c) ?? null : null;
		if (e?.alive && this.viewModel && this.viewModel.path !== l) {
			let e = this.viewModel.model.sequences[this.viewModel.sequence], n = t - this.viewModel.startedAt;
			e && i_.test(e.label) && n >= 0 && n < Math.min(s_, e.frameCount / Math.max(e.fps, 1)) && (l = this.viewModel.path);
		}
		if (!c && e?.alive && this.viewModel && (l = this.viewModel.path), this.viewModel?.path !== l) {
			let r = l ? this.readyViewAttachments.get(l) : void 0;
			if (l && !r) {
				if (this.viewAttachment(l), !this.viewModel) return;
			} else {
				if (this.viewModel?.studio.group.removeFromParent(), this.viewModel = null, !r) return;
				this.viewModel = {
					...r,
					sequence: e_(r.model, t_),
					startedAt: Wn(e?.weaponSince ?? null, t, n),
					shotVariant: 0,
					knife: Wm(c) === "knife"
				}, this.viewScene.add(r.studio.group);
			}
		}
		let u = this.viewModel;
		if (!u) return;
		let d = this.camera.position, f = this.lightPoint?.(d.x, d.y, d.z) ?? null;
		u.studio.setLight(f === null ? qg : Math.min(Yg, Math.max(Jg, f * $p)));
		let p = u.model;
		t < u.startedAt && (u.sequence = e_(p, n_), u.startedAt = t);
		let m = null;
		if (i && !r) {
			let e = e_(p, xm);
			xm.some((t) => t.test(p.sequences[e]?.label ?? "")) && (u.sequence = e, u.startedAt = t);
		}
		let h = u.knife;
		if (h && a) {
			u.shotVariant = u.shotVariant % 2 + 1;
			let e = Xn(p.sequences.map((e) => e.label), a.action, u.shotVariant);
			e !== null && (u.sequence = e, u.startedAt = a.time);
		}
		if (r && !h && (u.shotVariant = u.shotVariant % 2 + 1, u.sequence = e_(p, r_(u.shotVariant)), u.startedAt = t, m = jn(p.sequences[u.sequence])), s !== null && !r) {
			let e = p.sequences.findIndex((e) => a_.test(e.label)), n = p.sequences[u.sequence]?.label ?? "";
			if (e >= 0 && !a_.test(n) && !i_.test(n)) {
				let n = s - p.sequences[e].frameCount / Math.max(p.sequences[e].fps, 1);
				t >= n && (u.sequence = e, u.startedAt = n);
			}
		}
		c_.test(p.sequences[u.sequence]?.label ?? "") && (!u_.test(o) && t - u.startedAt < d_ ? (u.sequence = e_(p, n_), u.startedAt = t) : t - u.startedAt >= d_ && (u.sequence = e_(p, l_), u.startedAt += d_));
		let g = p.sequences[u.sequence], _ = t - u.startedAt, v = g ? g.frameCount / Math.max(g.fps, 1) : 0;
		g && !(g.flags & 1) && _ >= v && !(a_.test(g.label) && _ < v + 1) && (u.sequence = e_(p, n_), u.startedAt += v, g = p.sequences[u.sequence], _ = t - u.startedAt);
		let y = Math.max((g?.frameCount ?? 1) - 1, 0), b = g ? Math.max(0, _) * g.fps : 0;
		if (p.updateVerticesAtFrame(u.sequence, g && g.flags & 1 ? b % Math.max(y, 1) : Math.min(b, y)), u.studio.commit(), m) {
			let e = p.getAttachmentPosition(m.attachment);
			if (e) {
				u.studio.group.updateMatrixWorld();
				let n = u.studio.group.localToWorld(new J(e[0], e[1], e[2]));
				this.flashes.add(this.viewScene, n, m.options, t);
			}
		}
	}
	whiteout(e) {
		return this.effects?.whiteout(e) ?? 0;
	}
	blindness(e) {
		return this.effects?.blindness(e) ?? null;
	}
	worldEffects() {
		return this.effects ??= new yg((e) => this.assets.file(e)), this.effects;
	}
	view(e) {
		let t = this.camera.position, n = e.clone().sub(t), r = n.length();
		if (r < 1) return {
			distance: 0,
			facing: 1
		};
		if (n.divideScalar(r), this.mapGroup && (this.raycaster.set(t, n), this.raycaster.far = r, this.raycaster.intersectObject(this.mapGroup, !0).some((e) => e.distance < r - 12))) return null;
		let i = new J();
		return this.camera.getWorldDirection(i), {
			distance: r,
			facing: i.dot(n)
		};
	}
	render(e, t, n) {
		let r = e.players.find((e) => e.entityIndex === t);
		if (r) {
			let [e, t, n] = r.transform.origin, i = new J(e, t, n + Rn(r.entity)), a = Zg(Ln(r.transform.angles[0])), o = Zg(r.transform.angles[1]), s = new J(Math.cos(a) * Math.cos(o), Math.cos(a) * Math.sin(o), -Math.sin(a));
			if (this.cameraMode === "third") {
				let e = s.clone().multiplyScalar(-120).add(new J(0, 0, 14)), t = e.length(), n = e.clone().normalize(), r = t;
				if (this.mapGroup) {
					this.raycaster.set(i, n), this.raycaster.far = t + 8;
					let e = this.raycaster.intersectObject(this.mapGroup, !0)[0];
					e && (r = Math.max(12, Math.min(t, e.distance - 8))), this.raycaster.far = Infinity;
				}
				this.camera.position.copy(i).addScaledVector(n, r), this.camera.lookAt(i.clone().addScaledVector(s, 96));
			} else (this.cameraMode === "first" || !this.freePlaced || this.freeJump) && (this.camera.position.copy(i), this.camera.lookAt(i.clone().add(s)), this.cameraMode === "free" && (this.free.position.copy(i), this.freeJump && this.free.position.addScaledVector(s, -120).add(new J(0, 0, 14)), this.free.yaw = r.transform.angles[1], this.free.pitch = Ln(r.transform.angles[0]), this.freePlaced = !0, this.freeJump = !1));
		}
		if (this.cameraMode === "free" && this.freePlaced) {
			let e = Zg(this.free.pitch), t = Zg(this.free.yaw);
			this.camera.position.copy(this.free.position), this.camera.lookAt(this.free.position.clone().add(new J(Math.cos(e) * Math.cos(t), Math.cos(e) * Math.sin(t), -Math.sin(e))));
		}
		let i = r ? Number(r.entity.sequence) : null, a = i === null ? "" : this.sequenceLabel(t, i), o = i !== null && i !== this.lastFollowedSequence, s = o && /(^|_)shoot/i.test(a), c = this.lastFollowedSequence === null ? "" : this.sequenceLabel(t, this.lastFollowedSequence), l = o && Sm(a) && !Sm(c);
		this.lastFollowedSequence = i, e.time < this.lastShot && (this.lastShot = -Infinity);
		let u = (e.shooters.includes(t) || s) && e.time - this.lastShot > .05;
		u && (this.lastShot = e.time), this.flashes.update(e.time), this.drawPlayers(e, t, n), this.drawObjects(e), this.worldEffects().add(this.world, e.effects, r?.alive ? (e) => this.view(e) : null, e.time), this.worldEffects().update(e.time);
		let d = e.knifeAttacks?.filter((e) => e.entityIndex === t).pop(), f = e.comingBodies?.find((e) => e.entityIndex === t && o_.test(this.sequenceLabel(t, e.sequence)));
		this.updateViewModel(r, e.time, n, u, l, d, a, f?.time ?? null);
		let p = this.cameraMode === "first" ? Kg(r) : 90, m = Gg(p);
		if (this.camera.fov !== m && (this.camera.fov = this.skyCamera.fov = m, this.camera.updateProjectionMatrix(), this.skyCamera.updateProjectionMatrix()), this.holes?.update(), this.renderer.clear(), this.skyScene.children.length && (this.camera.updateMatrixWorld(), this.skyCamera.quaternion.copy(this.camera.quaternion), this.renderer.render(this.skyScene, this.skyCamera), this.renderer.clearDepth()), this.renderer.render(this.world, this.camera), this.rendered = !0, this.allies) {
			let n = this.renderer.getSize(new q());
			this.xray.render(this.renderer, this.camera, this.xrayAllies(e, t), n.x, n.y);
		}
		this.renderer.clearDepth(), this.cameraMode === "first" && p > 40 && this.renderer.render(this.viewScene, this.viewCamera);
	}
	renderEyes(e, t) {
		let { mode: n, allies: r } = this;
		this.mode = "first", this.allies = !1;
		try {
			this.render({
				...e,
				shots: [],
				shooters: [],
				effects: []
			}, t, 0);
		} finally {
			this.mode = n, this.allies = r;
		}
	}
	get cameraMode() {
		return this.mode;
	}
	set cameraMode(e) {
		if (e === "free" && this.mode !== "free" && this.rendered) {
			let e = this.camera.getWorldDirection(new J());
			this.free.position.copy(this.camera.position), this.free.yaw = Math.atan2(e.y, e.x) * 180 / Math.PI, this.free.pitch = -Math.asin(Math.min(1, Math.max(-1, e.z))) * 180 / Math.PI, this.freePlaced = !0;
		}
		this.mode = e;
	}
	moveFree(e) {
		this.free.yaw -= e.yaw ?? 0, this.free.pitch = Math.min(89, Math.max(-89, this.free.pitch + (e.pitch ?? 0)));
		let t = Zg(this.free.pitch), n = Zg(this.free.yaw), r = new J(Math.cos(t) * Math.cos(n), Math.cos(t) * Math.sin(n), -Math.sin(t)), i = new J(Math.sin(n), -Math.cos(n), 0);
		this.free.position.addScaledVector(r, e.forward ?? 0).addScaledVector(i, e.right ?? 0).add(new J(0, 0, e.up ?? 0));
	}
	placeFreeBehindFollowed() {
		this.mode === "free" && (this.freeJump = !0);
	}
	radar() {
		return this.radarMap === void 0 && (this.radarMap = this.mapGroup ? Ig(this.mapGroup) : null), this.radarMap;
	}
	teammates(e, t) {
		let n = En(e.players.find((e) => e.entityIndex === t)?.model ?? "");
		return n ? e.players.filter((e) => e.alive && e.entityIndex !== t && En(e.model) === n && (Number(e.entity.effects) & Xg) === 0) : [];
	}
	xrayAllies(e, t) {
		let n = [];
		for (let r of this.teammates(e, t)) {
			let t = this.players.get(r.entityIndex);
			if (!t) continue;
			let i = e.hud.health[r.entityIndex], { feet: a, height: o } = $g(r);
			n.push({
				groups: t.weapon ? [t.studio.group, t.weapon.studio.group] : [t.studio.group],
				redBelow: i === void 0 || i >= 100 ? null : a + o * (1 - Math.max(i, 0) / 100),
				floor: a + Qg
			});
		}
		return n;
	}
	allyTags(e, t, n, r) {
		if (!this.allies) return [];
		let i = [], a = new J(), o = this.camera.position;
		for (let s of this.teammates(e, t)) {
			let [t, c, l] = s.transform.origin;
			a.set(t, c, l + 34);
			let u = a.clone().sub(o).dot(this.camera.getWorldDirection(new J()));
			if (u <= 8 || (a.project(this.camera), Math.abs(a.x) > 1.33 || Math.abs(a.y) > 1.33)) continue;
			let d = e.hud.health[s.entityIndex], f = Wm(s.weaponModel);
			i.push({
				x: (a.x + 1) / 2 * n,
				y: (1 - a.y) / 2 * r,
				depth: u,
				name: s.name,
				health: d === void 0 ? null : Math.min(Math.max(Math.round(d), 0), 100),
				icon: f ? In(f) : null
			});
		}
		return i;
	}
	dispose() {
		this.xray.dispose(), this.holes?.dispose();
		for (let e of this.players.values()) e.studio.dispose(), e.weapon?.studio.dispose();
		for (let e of this.objects.values()) e.studio.dispose();
		this.effects?.dispose();
		for (let e of this.readyViewAttachments.values()) e.studio.dispose();
		this.renderer.dispose();
	}
}, p_ = {
	p228: 1,
	scout: 3,
	hegrenade: 4,
	xm1014: 5,
	c4: 6,
	mac10: 7,
	aug: 8,
	smokegrenade: 9,
	elite: 10,
	fiveseven: 11,
	ump45: 12,
	sg550: 13,
	galil: 14,
	famas: 15,
	usp: 16,
	glock18: 17,
	awp: 18,
	mp5navy: 19,
	m249: 20,
	m3: 21,
	m4a1: 22,
	tmp: 23,
	g3sg1: 24,
	flashbang: 25,
	deagle: 26,
	sg552: 27,
	ak47: 28,
	knife: 29,
	p90: 30
}, m_ = [
	[8, 3],
	[4, 3],
	[5, 3],
	[8, 3],
	[9, 4],
	[6, 3],
	[9, 3],
	[3, 3],
	[8, 3],
	[4, 3],
	[8, 3],
	[6, 3],
	[5, 3],
	[4, 3],
	[4, 3],
	[8, 3],
	[8, 3],
	[8, 3],
	[6, 3],
	[6, 3],
	[8, 6],
	[4, 3],
	[7, 3],
	[6, 4],
	[8, 3],
	[8, 3],
	[5, 3],
	[4, 4],
	[7, 3],
	[7, 3]
], h_ = [4, 3], g_ = 15, __ = 5, v_ = [
	50,
	250,
	50
], y_ = 200, b_ = 40, x_ = 120, S_ = 255, C_ = 1, w_ = 1, T_ = 2, E_ = 4, D_ = (e) => {
	switch (e) {
		case "p228":
		case "fiveseven":
		case "deagle":
		case "usp":
		case "glock18": return 7;
		case "mac10":
		case "ump45":
		case "mp5navy":
		case "tmp": return w_;
		case "aug":
		case "galil":
		case "m249":
		case "sg552":
		case "ak47":
		case "p90":
		case "famas":
		case "m4a1": return 3;
		default: return 0;
	}
}, O_ = (e) => {
	switch (e) {
		case "p90": return 170;
		case "aug":
		case "galil":
		case "famas":
		case "m249":
		case "m4a1":
		case "sg552":
		case "ak47": return 140;
		default: return 0;
	}
}, k_ = /* @__PURE__ */ new Set([
	"awp",
	"scout",
	"g3sg1",
	"sg550"
]), A_ = (e) => !e || !k_.has(e), j_ = {
	onGround: !0,
	ducking: !1,
	speed: 0
}, M_ = (e) => {
	let t = e ? p_[e] : void 0;
	return t ? m_[t - 1] : h_;
}, N_ = (e, t = j_) => {
	let n = M_(e)[0], r = D_(e);
	return r && (t.onGround || !(r & w_) ? t.ducking && r & E_ ? n = Math.trunc(n * .5) : r & T_ && t.speed >= O_(e) && (n = Math.trunc(n * 1.5)) : n *= 2), n;
}, P_ = (e = null, t = j_) => ({
	distance: N_(e, t),
	length: __,
	alpha: S_
}), F_ = class {
	distance = 0;
	alpha = y_;
	time = null;
	carry = 0;
	pendingShots = 0;
	update(e, t, n, r = j_) {
		let i = N_(t, r), a = this.time === null ? -1 : e - this.time;
		if (a < 0 || a > C_) this.distance = i, this.alpha = S_, this.carry = 0, this.pendingShots = 0;
		else {
			this.pendingShots += n;
			let e = a * 100 + this.carry, r = Math.floor(e + 1e-9);
			this.carry = e - r;
			let o = M_(t)[1];
			for (let e = 0; e < r; e++) this.pendingShots > 0 ? (this.pendingShots = e === r - 1 ? 0 : this.pendingShots - 1, this.distance = Math.min(this.distance + o, g_), this.alpha = Math.max(this.alpha - b_, x_)) : (this.distance -= this.distance * .013 + .1, this.alpha += 2), this.distance = Math.max(this.distance, i), this.alpha = Math.min(this.alpha, S_);
			this.distance = Math.max(this.distance, i);
		}
		return this.time = e, {
			distance: this.distance,
			length: Math.trunc((this.distance - i) * .5 + __),
			alpha: this.alpha
		};
	}
}, I_ = 180, L_ = class {
	players = /* @__PURE__ */ new Map();
	time = null;
	track(e, t) {
		let n = this.time === null ? -1 : e.time - this.time;
		(n < 0 || n > C_) && this.players.clear(), this.time = e.time;
		for (let r of e.players) {
			if (!r.alive) {
				this.players.delete(r.entityIndex);
				continue;
			}
			let i = Wm(r.weaponModel), a = e.shots.filter((e) => e.entityIndex === r.entityIndex && me(e.weapon)).length, o = r.transform.origin, s = this.players.get(r.entityIndex), c = {
				...j_,
				ducking: Number(r.entity?.usehull) === 1
			};
			if (s && n > 0) {
				let e = [
					0,
					1,
					2
				].map((e) => (o[e] - s.origin[e]) / n);
				c = {
					...c,
					speed: Math.hypot(e[0], e[1], e[2]),
					onGround: !(t?.(r) || Math.abs(e[2]) > I_)
				};
			} else if (s && n === 0) continue;
			s || this.players.set(r.entityIndex, s = {
				state: new F_(),
				origin: [...o],
				look: P_(i)
			}), s.look = s.state.update(e.time, i, a, c), s.origin = [...o];
		}
	}
	look(e) {
		return this.players.get(e)?.look ?? null;
	}
}, R_ = (e, t, n, r, i = {}) => {
	let a = c(n), o = Math.round(t / a), s = Math.round(n / a), l = Math.trunc(o / 2), u = Math.trunc(s / 2), { distance: d, length: f } = r, [p, m, h] = i.color ?? v_;
	e.save(), e.globalCompositeOperation = i.translucent === !1 ? "source-over" : "lighter", e.globalAlpha = Math.min(1, Math.max(0, r.alpha / 255)), e.fillStyle = `rgb(${p}, ${m}, ${h})`;
	let g = (t, n, r, i) => e.fillRect(Math.trunc(t) * a, Math.trunc(n) * a, r * a, i * a);
	g(l - d - f + 1, u, f, 1), g(l + d, u, f, 1), g(l, u - d - f + 1, 1, f), g(l, u + d, 1, f), e.restore();
}, z_ = (e) => {
	let t = new Uint8Array(e);
	if (t.length < 18) return null;
	let n = t[2], r = t[12] | t[13] << 8, i = t[14] | t[15] << 8, a = t[16], o = (t[17] & 32) != 0;
	if (t[1] !== 0 || a !== 32 || n !== 2 && n !== 10 || !r || !i) return null;
	let s = new Uint8Array(r * i * 4), c = 18 + t[0], l = 0, u = (e) => {
		let t = Math.trunc(l / r), n = l - t * r;
		s[((o ? t : i - 1 - t) * r + n) * 4 + 3] = e, l++;
	}, d = r * i;
	for (; l < d && c < t.length;) {
		if (n === 2) {
			u(t[c + 3]), c += 4;
			continue;
		}
		let e = (t[c] & 127) + 1, r = (t[c] & 128) != 0;
		c++;
		for (let n = 0; n < e && l < d; n++) u(t[c + 3]), r || (c += 4);
		r && (c += 4);
	}
	return {
		width: r,
		height: i,
		data: s
	};
}, B_ = [
	"top_left",
	"top",
	"top_right",
	"left",
	"right",
	"bottom_left",
	"bottom",
	"bottom_right"
], V_ = 640, H_ = {
	top_left: [0, 0],
	top: [192, 0],
	top_right: [448, 0],
	left: [0, 112],
	right: [448, 112],
	bottom_left: [0, 368],
	bottom: [192, 368],
	bottom_right: [448, 368]
}, U_ = (e, t, n) => {
	let r = t / 2, i = n / 2, a = Math.min(t, n) / 2;
	e.fillStyle = "#000", e.beginPath(), e.rect(0, 0, t, n), e.arc(r, i, a, 0, Math.PI * 2, !0), e.fill("evenodd");
	let o = Math.max(1, Math.round(c(n)));
	e.fillRect(0, Math.round(i - o / 2), t, o), e.fillRect(Math.round(r - o / 2), 0, o, n);
}, W_ = (e, t, n, r = null, i = null) => {
	if (e.save(), !r || !r.pieces && !r.arcs) {
		U_(e, t, n), e.restore();
		return;
	}
	let a = c(n), o = Math.round(t / a), s = Math.round(n / a);
	e.fillStyle = "#000", e.imageSmoothingEnabled = !Number.isInteger(a);
	let l = (t, n, r, i = t.width, o = t.height) => e.drawImage(t.image, n * a, r * a, i * a, o * a), u = (t, n, r, i) => {
		r > 0 && i > 0 && e.fillRect(t * a, n * a, r * a, i * a);
	}, d = r.zoom.get(i ?? "") ?? r.zoom.get("awp") ?? r.zoom.values().next().value, f = () => {
		d && l(d, Math.trunc((o - d.width) / 2), Math.trunc((s - d.height) / 2));
	};
	if (r.pieces) {
		let t = Math.trunc((o - V_) / 2);
		for (let e of B_) {
			let n = r.pieces.get(e);
			n && l(n, t + H_[e][0], H_[e][1]);
		}
		u(0, 0, t, s), u(t + V_, 0, o - t - V_, s), f(), e.restore();
		return;
	}
	let p = r.arcs, m = (o - s) / 2, h = m + s, g = o / 2, _ = s / 2;
	e.imageSmoothingEnabled = !0, l(p[0], m, 0, g - m, _), l(p[1], g, 0, h - g, _), l(p[2], g, _, h - g, s - _), l(p[3], m, _, g - m, s - _), u(0, 0, m + 2, s), u(h, 0, o - h, s), u(m, _ + 1, h - m, 1), u(g - 1, 0, 1, s), e.imageSmoothingEnabled = !Number.isInteger(a), f(), e.restore();
}, G_ = {
	ct: "#9acdff",
	terrorist: "#ff3f3f"
}, K_ = {
	ct: [
		153,
		204,
		255
	],
	terrorist: [
		255,
		63,
		63
	]
}, q_ = [
	204,
	204,
	204
], J_ = [
	255,
	160,
	0
], Y_ = [
	255,
	80,
	0
], X_ = [
	10,
	240,
	10
], Z_ = 32, Q_ = 20, $_ = 10, ev = (e, t, n, r, i, a) => {
	let o = c(n), s = Math.round(t / o), l = (t, n, r, i) => a.face.draw(e, t, n * o, r * o, {
		color: i,
		scale: o,
		blend: a.blend,
		shadow: a.shadow
	}) / o;
	r.slice(-4).forEach((t, n) => {
		let r = (a.legacy ? Q_ : Z_) + 2 + 20 * n, c = t.headshot ? i.get("d_headshot") : void 0, u = a.legacy && c ? void 0 : i.get(In(t.weapon)) ?? i.get("d_skull"), d = t.killerIndex === t.victimIndex || t.killerIndex === 0 || !t.killerName, f = s - a.face.width(t.victimName) - (u?.width ?? 0) - (c?.width ?? 0);
		d || (f -= 5 + a.face.width(t.killerName), f += 5 + l(t.killerName, f, r, t.killerTeam ? K_[t.killerTeam] : q_));
		let p = t.teamKill ? X_ : Y_;
		e.save(), e.globalCompositeOperation = "lighter", e.globalAlpha = 1, e.imageSmoothingEnabled = !Number.isInteger(o);
		for (let t of [u, c]) t && (e.drawImage(fh(t, p), f * o, r * o, t.width * o, t.height * o), f += t.width);
		e.restore(), l(t.victimName, f, r, t.victimTeam ? K_[t.victimTeam] : q_);
	});
}, tv = (e, t, n, r) => {
	let i = c(t), a = Math.round(t / i), o = (t, n, a, o) => r.face.draw(e, t, n * i, a * i, {
		color: o,
		scale: i,
		blend: r.blend,
		shadow: r.shadow
	}) / i, s = r.face.height, l = a - 60 - s * 6;
	for (let e of n.slice(-5)) {
		let t = $_, n = e.senderName ? e.text.indexOf(e.senderName) : -1;
		n >= 0 ? (n > 0 && (t += o(e.text.slice(0, n), t, l, J_)), t += o(e.senderName, t, l, e.senderTeam ? K_[e.senderTeam] : q_), o(e.text.slice(n + e.senderName.length), t, l, J_)) : o(e.text, t, l, J_), l += s;
	}
}, nv = {
	ace: "ACE",
	"4k": "4K",
	"3k": "3K",
	"2k": "DOUBLE KILL",
	clutch: "CLUTCH",
	knife: "KNIFE",
	headshots: "ALL HEADSHOTS",
	opening: "OPENING KILL"
}, rv = (e) => e.tags.map((t) => t === "clutch" ? `1v${e.clutchAgainst} CLUTCH` : nv[t]).slice(0, 2).join(" · ") || `${e.killTimes.length} KILL${e.killTimes.length > 1 ? "S" : ""}`, iv = (e, t, n, r, i, a, o = /* @__PURE__ */ new Map(), s = !0, c = !0, l = null, u = null) => {
	let d = Math.min(t, n) / 720;
	e.save(), e.textBaseline = "middle", c && R_(e, t, n, u ?? P_()), e.font = `600 ${15 * d}px "Segoe UI", Arial, sans-serif`;
	let f = 28 * d, p = 1.5 * d, m = 6 * d;
	l && ev(e, t, n, r.deathNotices, o, l);
	for (let n of l ? [] : r.deathNotices.slice(-5)) {
		let r = [];
		n.killerName && r.push({
			text: n.killerName,
			color: G_[n.killerTeam ?? "ct"]
		});
		let a = o.get(In(n.weapon)), s = n.headshot ? o.get("d_headshot") : void 0;
		a ? r.push({ icon: a }) : r.push({
			text: `[${n.weapon}]`,
			color: "#ffffff"
		}), s ? r.push({ icon: s }) : n.headshot && r.push({
			text: "[HS]",
			color: "#ffffff"
		}), r.push({
			text: n.victimName,
			color: G_[n.victimTeam ?? "terrorist"]
		});
		let c = r.map((t) => "icon" in t ? t.icon.width * p : e.measureText(t.text).width), l = c.reduce((e, t) => e + t, 0) + m * (r.length - 1), u = t - 20 * d - l;
		e.fillStyle = n.killerName === i.playerName ? "rgba(160, 20, 20, 0.55)" : "rgba(0, 0, 0, 0.45)", e.fillRect(u - 8 * d, f - 14 * d, l + 16 * d, 28 * d), r.forEach((t, n) => {
			if ("icon" in t) {
				let r = t.icon.height * p;
				e.globalCompositeOperation = "lighter", e.drawImage(t.icon.image, u, f - r / 2, c[n], r), e.globalCompositeOperation = "source-over";
			} else e.fillStyle = t.color, e.fillText(t.text, u, f);
			u += c[n] + m;
		}), f += 34 * d;
	}
	if (!s) {
		e.restore();
		return;
	}
	let h = i.clip ? r.time - i.clip.startTime : Infinity, g = i.clip ? rv(i.clip) : `Round ${i.roundLabel}`, _ = h < 2.5 ? 1 : Math.max(0, 1 - (h - 2.5) / .5);
	_ > 0 && (e.globalAlpha = _, e.textAlign = "center", e.fillStyle = "rgba(0, 0, 0, 0.55)", e.fillRect(0, n * .72 - 42 * d, t, 84 * d), e.fillStyle = "#ffffff", e.font = `800 ${34 * d}px "Segoe UI", Arial, sans-serif`, e.fillText(g, t / 2, n * .72 - 12 * d), e.font = `500 ${17 * d}px "Segoe UI", Arial, sans-serif`, e.fillStyle = "rgba(255, 255, 255, 0.85)", e.fillText(`${i.playerName} · Round ${i.roundLabel}`, t / 2, n * .72 + 22 * d), e.globalAlpha = 1), e.textAlign = "left", e.font = `700 ${15 * d}px "Segoe UI", Arial, sans-serif`, e.fillStyle = "rgba(255, 255, 255, 0.9)", e.fillText(`${i.playerName}`, 20 * d, 26 * d), e.font = `500 ${13 * d}px "Segoe UI", Arial, sans-serif`, e.fillStyle = "rgba(255, 255, 255, 0.7)", e.fillText(i.clip ? `${g} · ${i.index}/${i.total}` : g, 20 * d, 46 * d), e.font = `700 ${12 * d}px "Segoe UI", Arial, sans-serif`, e.fillStyle = "rgba(255, 255, 255, 0.5)", e.fillText(a, 20 * d, 66 * d), e.restore();
}, av = (e, t) => typeof OffscreenCanvas < "u" ? new OffscreenCanvas(e, t) : Object.assign(document.createElement("canvas"), {
	width: e,
	height: t
}), ov = (e, t, n) => {
	let r = av(t, n), i = r.getContext("2d");
	if (!i) return null;
	let a = i.createImageData(t, n);
	return a.data.set(e), i.putImageData(a, 0, 0), {
		image: r,
		width: t,
		height: n
	};
}, sv = [
	"scope_arc_nw",
	"scope_arc_ne",
	"scope_arc",
	"scope_arc_sw"
], cv = async (e, t) => {
	let n = async (t, n) => {
		let r = await e(`sprites/${t}.spr`);
		if (!r) return null;
		try {
			let e = hm.parse(r).frames[0];
			if (!e) return null;
			if (!n || n.x === 0 && n.y === 0 && n.width === e.width && n.height === e.height) return ov(e.data, e.width, e.height);
			let t = new Uint8Array(n.width * n.height * 4);
			for (let r = 0; r < n.height && n.y + r < e.height; r++) {
				let i = ((n.y + r) * e.width + n.x) * 4;
				t.set(e.data.subarray(i, i + Math.min(n.width, e.width - n.x) * 4), r * n.width * 4);
			}
			return ov(t, n.width, n.height);
		} catch (e) {
			return console.warn("[reel] unreadable scope sprite", t, e), null;
		}
	}, r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
	await Promise.all([...k_].map(async (t) => {
		let a = await e(`sprites/weapon_${t}.txt`), o = a ? Fn(new TextDecoder().decode(a)).find((e) => e.name === "zoom") : void 0;
		if (!o) return;
		let s = `${o.sheet} ${o.x} ${o.y} ${o.width} ${o.height}`, c = i.get(s);
		c || i.set(s, c = n(o.sheet, o));
		let l = await c;
		l && r.set(t, l);
	}));
	let a = null, o = null;
	if (t) {
		let e = await Promise.all(B_.map((e) => n(e)));
		e.every(Boolean) && (a = new Map(B_.map((t, n) => [t, e[n]])));
	} else {
		let t = await Promise.all(sv.map(async (t) => {
			let n = await e(`sprites/${t}.tga`), r = n ? z_(n) : null;
			return r ? ov(r.data, r.width, r.height) : null;
		}));
		t.every(Boolean) && (o = t);
	}
	return {
		zoom: r,
		pieces: a,
		arcs: o
	};
}, lv = 256, uv = 256, dv = 1040, fv = 48, pv = (e, t) => {
	if (typeof OffscreenCanvas < "u") return new OffscreenCanvas(e, t);
	let n = document.createElement("canvas");
	return n.width = e, n.height = t, n;
}, mv = (e, t) => {
	let n = new DataView(e);
	if (e.byteLength < 12 || n.getUint32(0, !0) !== 860111191) return null;
	let r = n.getInt32(4, !0), i = n.getInt32(8, !0);
	for (let a = 0; a < r; a++) {
		let r = i + a * 32;
		if (r + 32 > e.byteLength) return null;
		let o = "";
		for (let e = 0; e < 16; e++) {
			let t = n.getUint8(r + 16 + e);
			if (!t) break;
			o += String.fromCharCode(t);
		}
		if (o.toLowerCase() === t) return {
			offset: n.getInt32(r, !0),
			length: n.getInt32(r + 8, !0)
		};
	}
	return null;
}, hv = (e, t) => {
	let n = mv(e, t);
	if (!n) return null;
	let r = new DataView(e), i = r.getInt32(n.offset + 4, !0), a = r.getInt32(n.offset + 12, !0), o = n.offset + dv, s = o + lv * i + 2;
	if (a <= 0 || i <= 0 || s + 768 > e.byteLength) return null;
	let c = new Uint8Array(uv), l = new Uint16Array(uv * 2);
	for (let e = 0; e < uv; e++) {
		let t = r.getUint16(n.offset + 16 + e * 4, !0), o = r.getUint16(n.offset + 18 + e * 4, !0), s = Math.floor(t / lv);
		s + a > i || (c[e] = Math.min(255, o), l[e * 2] = t % lv, l[e * 2 + 1] = s);
	}
	let u = new Uint8Array(e), d = new Uint8Array(lv * i), f = new Uint8Array(lv * i);
	for (let e = 0; e < d.length; e++) {
		let t = u[o + e];
		if (t === 255) continue;
		let n = s + t * 3;
		d[e] = Math.max(u[n], u[n + 1], u[n + 2]), f[e] = 1;
	}
	return {
		height: a,
		widths: c,
		origins: l,
		pictureWidth: lv,
		pictureHeight: i,
		levels: d,
		solid: f,
		tinted: /* @__PURE__ */ new Map()
	};
}, gv = async (e) => {
	let [t, n] = await Promise.all([e("gfx.wad"), e("fonts.wad")]), r = (e, t) => {
		try {
			return e ? hv(e, t) : null;
		} catch (e) {
			return console.warn("[reel] unreadable font", t, e), null;
		}
	};
	return {
		credits: r(t, "creditsfont"),
		console: [
			r(n, "font0"),
			r(n, "font1"),
			r(n, "font2")
		]
	};
}, _v = (e, t) => {
	let n = t <= 640 ? 0 : t >= 1280 ? 2 : 1;
	return e.console[n] ?? e.console.find(Boolean) ?? null;
}, vv = (e, t) => {
	let n = [];
	for (let r of t) {
		let t = r.codePointAt(0) ?? 0;
		(t === 32 || t > 32 && t < uv && e.widths[t]) && n.push(t);
	}
	return n;
}, yv = (e, t) => vv(e, t).reduce((t, n) => t + e.widths[n], 0), bv = (e, t, n) => {
	let r = `${t[0]},${t[1]},${t[2]},${n}`, i = e.tinted.get(r);
	if (i) return i;
	let a = pv(e.pictureWidth, e.pictureHeight), o = a.getContext("2d"), s = o.createImageData(e.pictureWidth, e.pictureHeight), c = 1;
	if (n === "solid") for (let t of e.levels) t > c && (c = t);
	for (let r = 0; r < e.levels.length; r++) {
		let i = n === "solid" ? e.levels[r] * 255 / c : e.levels[r], a = r * 4;
		n === "additive" ? (s.data[a] = t[0], s.data[a + 1] = t[1], s.data[a + 2] = t[2], s.data[a + 3] = i) : e.solid[r] && (s.data[a] = t[0] * i / 255, s.data[a + 1] = t[1] * i / 255, s.data[a + 2] = t[2] * i / 255, s.data[a + 3] = 255);
	}
	return o.putImageData(s, 0, 0), e.tinted.size >= fv && e.tinted.delete(e.tinted.keys().next().value), e.tinted.set(r, a), a;
}, xv = (e, t, n, r, i, a) => {
	let o = a.blend ?? "additive", s = Math.min(1, Math.max(0, a.alpha ?? 1)), c = vv(t, n), l = 0;
	if (s > 0) {
		let n = bv(t, a.color, o);
		e.save(), e.globalCompositeOperation = o === "additive" ? "lighter" : "source-over", e.globalAlpha = s, e.imageSmoothingEnabled = !Number.isInteger(a.scale);
		for (let o of c) {
			let s = t.widths[o];
			o !== 32 && e.drawImage(n, t.origins[o * 2], t.origins[o * 2 + 1], s, t.height, r + l * a.scale, i, s * a.scale, t.height * a.scale), l += s;
		}
		e.restore();
	} else for (let e of c) l += t.widths[e];
	return l * a.scale;
}, Sv = (e) => ({
	height: e.height,
	width: (t) => yv(e, t),
	draw: (t, n, r, i, a) => xv(t, e, n, r, i, a)
}), Cv = null, wv = (e, t, n) => {
	let r = t * 6 / 7, i = (t) => `${n} ${r * t}px ${e}`, a = (e) => {
		Cv ??= pv(1, 1).getContext("2d"), Cv.font = i(1);
		let t = 0;
		for (let n of e) t += Math.round(Cv.measureText(n).width);
		return t;
	};
	return {
		height: t,
		width: a,
		draw: (e, n, o, s, c) => {
			let l = Math.min(1, Math.max(0, c.alpha ?? 1));
			if (l > 0) {
				e.save(), e.globalCompositeOperation = (c.blend ?? "additive") === "additive" ? "lighter" : "source-over", e.globalAlpha = l, e.font = i(c.scale), e.textAlign = "left", e.textBaseline = "top";
				let u = s + (t - r) * .5 * c.scale, d = c.shadow && c.blend === "solid" ? ["#000", ""] : [""];
				for (let t of d) {
					e.fillStyle = t || `rgb(${c.color[0]}, ${c.color[1]}, ${c.color[2]})`;
					let r = t ? c.scale : 0, i = 0;
					for (let t of n) e.fillText(t, o + i * c.scale + r, u + r), i += a(t);
				}
				e.restore();
			}
			return a(n) * c.scale;
		}
	};
}, Tv = (e, t) => t && e.credits ? Sv(e.credits) : wv("\"Trebuchet MS\", \"Fira Sans\", sans-serif", 20, 700), Ev = (e, t, n) => {
	if (!t) return {
		face: wv("Verdana, \"DejaVu Sans\", sans-serif", 12, 600),
		blend: "solid",
		shadow: !0,
		legacy: !1
	};
	let r = _v(e, n);
	return r && {
		face: Sv(r),
		blend: "solid",
		shadow: !1,
		legacy: !0
	};
}, Dv = 32, Ov = 128, kv = .5, Av = 99999, jv = [
	25,
	75,
	25
], Mv = (e, t, n, r) => {
	let i = n.x - e.x || 1e-5, a = n.y - e.y || 1e-5, o = t * Math.PI / 180 - Math.atan2(a, i), s = Math.min(Math.hypot(i, a) / Dv, r);
	return {
		x: s * Math.sin(o),
		y: -s * Math.cos(o),
		z: e.z - n.z
	};
}, Nv = (e) => e <= -128 ? "above" : e >= Ov ? "below" : "dot", Pv = async (e) => {
	let t = await e("sprites/hud.txt"), n = t && Fn(new TextDecoder().decode(t)).find(({ name: e }) => e === "radar"), r = n ? n.sheet : "radar640", i = await e(`sprites/${r}.spr`);
	if (!i) return null;
	let { Sprite: a } = await Promise.resolve().then(() => mm), o;
	try {
		o = a.parse(i).frames[0];
	} catch (e) {
		return console.warn("[reel] unreadable radar sprite", r, e), null;
	}
	if (!o) return null;
	let { x: s, y: c, width: l, height: u } = n || {
		x: 0,
		y: 0,
		width: o.width,
		height: o.height
	};
	if (![
		s,
		c,
		l,
		u
	].every(Number.isInteger) || s < 0 || c < 0 || l <= 0 || u <= 0 || s + l > o.width || c + u > o.height) return null;
	let d = typeof OffscreenCanvas < "u" ? new OffscreenCanvas(l, u) : Object.assign(document.createElement("canvas"), {
		width: l,
		height: u
	}), f = d.getContext("2d");
	if (!f) return null;
	let p = f.createImageData(l, u);
	for (let e = 0; e < u; e++) for (let t = 0; t < l; t++) {
		let n = ((c + e) * o.width + s + t) * 4, r = (e * l + t) * 4;
		p.data[r] = o.data[n] * jv[0] / 255, p.data[r + 1] = o.data[n + 1] * jv[1] / 255, p.data[r + 2] = o.data[n + 2] * jv[2] / 255, p.data[r + 3] = 255;
	}
	return f.putImageData(p, 0, 0), {
		width: l,
		height: u,
		image: d
	};
}, Fv = {
	dot: [[
		-2,
		-2,
		4,
		4
	]],
	above: [[
		-2,
		-2,
		6,
		2
	], [
		0,
		0,
		2,
		4
	]],
	below: [[
		0,
		-2,
		2,
		4
	], [
		-2,
		2,
		6,
		2
	]],
	cross: [
		[
			0,
			0,
			2,
			2
		],
		[
			-2,
			-2,
			2,
			2
		],
		[
			-2,
			2,
			2,
			2
		],
		[
			2,
			-2,
			2,
			2
		],
		[
			2,
			2,
			2,
			2
		]
	]
}, Iv = (e, t, n, r) => {
	if (!(t > 0) || !Number.isFinite(t)) return;
	let i = n.width / 2;
	e.save();
	try {
		e.globalAlpha = 1, e.globalCompositeOperation = "lighter", e.imageSmoothingEnabled = !Number.isInteger(t), e.drawImage(n.image, 0, 0, Math.round(n.width * t), Math.round(n.height * t));
		let a = (n, a, o = !1) => {
			let s = Mv(r.viewer, r.viewYaw, n, i), c = i + Math.trunc(s.x), l = i + Math.trunc(s.y);
			e.fillStyle = a;
			for (let [n, r, i, a] of Fv[o ? "cross" : Nv(s.z)]) {
				let o = Math.round((c + n) * t), s = Math.round((l + r) * t), u = Math.round((c + n + i) * t), d = Math.round((l + r + a) * t);
				u > o && d > s && e.fillRect(o, s, u - o, d - s);
			}
		};
		for (let e of r.teammates) e.alive && a(e, e.carriesBomb || e.vip ? "rgb(255, 16, 16)" : "#fff");
		if (r.viewerTeam === "terrorist" && r.bomb && r.time >= 0) {
			let e = Math.ceil(r.time / kv);
			e < Av && e % 2 == 0 && a(r.bomb, "#f00", r.bomb.planted);
		}
	} finally {
		e.restore();
	}
}, Lv = (e, t, n, r, i) => {
	let a = n / 1080, o = Math.max(0, Math.min(1, r.remaining / r.total));
	e.save(), e.fillStyle = `rgba(255, 255, 255, ${(.22 * i).toFixed(3)})`, e.fillRect(0, 0, t, n);
	let s = t / 2, c = n / 2, l = 64 * a, u = 9 * a, d = r.total - r.remaining;
	e.globalAlpha = Math.min(1, d / .1, r.remaining / .25), e.fillStyle = "rgba(0, 0, 0, 0.45)", e.beginPath(), e.arc(s, c, l + u, 0, Math.PI * 2), e.fill(), e.lineWidth = u, e.strokeStyle = "rgba(255, 255, 255, 0.18)", e.beginPath(), e.arc(s, c, l, 0, Math.PI * 2), e.stroke(), e.strokeStyle = "#ffffff", e.lineCap = "butt", e.beginPath(), e.arc(s, c, l, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * o), e.stroke();
	let f = 30 * a;
	e.lineWidth = 5 * a, e.lineCap = "round", e.beginPath(), e.moveTo(s - f, c), e.quadraticCurveTo(s, c - f * 1.15, s + f, c), e.quadraticCurveTo(s, c + f * 1.15, s - f, c), e.stroke(), e.beginPath(), e.arc(s, c, f * .34, 0, Math.PI * 2), e.fillStyle = "#ffffff", e.fill(), e.strokeStyle = "rgba(0, 0, 0, 0.6)", e.lineWidth = 11 * a, e.beginPath(), e.moveTo(s - f * .8, c - f * .8), e.lineTo(s + f * .8, c + f * .8), e.stroke(), e.strokeStyle = "#ffffff", e.lineWidth = 5 * a, e.stroke(), e.restore();
}, Rv = 960, zv = 540, Bv = (e) => {
	if (!Number.isFinite(e) || e <= 0) return 35;
	let t = 35 + 45 / (1 + Math.max(e - 120, 0) / 250);
	return Math.min(80, Math.max(30, Math.round(80 - (80 - t) * 1.3)));
}, Vv = (e) => {
	if (!Number.isFinite(e)) return 0;
	let t = Math.min(1, Math.max(0, (e - 1950) / 3450));
	return 1 - t * t * (3 - 2 * t);
}, Hv = (e) => e > 60 ? "rgb(84, 227, 117)" : e > 30 ? "rgb(242, 196, 64)" : "rgb(250, 84, 74)", Uv = "Rajdhani, \"Segoe UI\", Arial, sans-serif", Wv = (e, t, n, r, i) => {
	if (!r.length) return;
	let a = Math.min(t / Rv, n / zv);
	e.save(), e.textBaseline = "alphabetic", e.textAlign = "center";
	for (let t of [...r].sort((e, t) => t.depth - e.depth)) {
		let n = Vv(t.depth);
		if (n <= .01) continue;
		let r = Math.max(Bv(t.depth) / 100 * a * 2, .55), o = r * .8, { x: s, y: c } = t, l = c - 19 * r, u = c - 14 * r + 4 * o, d = t.health === null ? "" : `${t.health}%`;
		e.globalCompositeOperation = "source-over", e.globalAlpha = n * .9, e.fillStyle = "#000000", e.font = `600 ${8 * r}px ${Uv}`, e.fillText(t.name, s + r, l + r), e.font = `600 ${8 * o}px ${Uv}`, d && e.fillText(d, s + o, u + o), e.globalCompositeOperation = "lighter", e.globalAlpha = n, e.font = `600 ${8 * r}px ${Uv}`, e.fillStyle = "rgb(166, 232, 209)", e.fillText(t.name, s, l), d && t.health !== null && (e.font = `600 ${8 * o}px ${Uv}`, e.fillStyle = Hv(t.health), e.fillText(d, s, u)), e.fillStyle = "rgb(242, 252, 247)", e.beginPath(), e.moveTo(s - 3 * r, c - 8.375 * r), e.lineTo(s + 3 * r, c - 8.375 * r), e.lineTo(s, c - 4.625 * r), e.fill();
		let f = t.icon ? i.get(t.icon) : void 0;
		if (f) {
			let t = 10 * r, n = Math.min(f.width / f.height * t, 45 * r);
			e.drawImage(f.image, s - n / 2, c - 28 * r - t, n, t);
		}
	}
	e.restore();
}, Gv = {
	ct: { solid: "rgb(42, 104, 232)" },
	terrorist: { solid: "rgb(226, 52, 40)" }
}, Kv = "rgba(18, 20, 24, 0.86)", qv = "Rajdhani, \"Segoe UI\", Arial, sans-serif", Jv = 7, Yv = 3, Xv = 1, Zv = 39, Qv = "rgb(196, 211, 228)", $v = (e, t) => e > 0 && e <= 25 ? .3 + .7 * (.5 + .5 * Math.cos(t * Math.PI * 2)) : 1, ey = (e) => {
	let t = Math.max(0, Math.ceil(e));
	return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}, ty = (e, t, n) => {
	if (e.measureText(t).width <= n) return t;
	let r = t;
	for (; r.length > 1 && e.measureText(`${r}…`).width > n;) r = r.slice(0, -1);
	return `${r}…`;
}, ny = (e, t, n, r, i, a, o, s, c) => {
	let l = 28 * a, u = Jv * a, d = Gv[t.team];
	e.globalAlpha = t.alive ? 1 : .5, e.fillStyle = Kv, e.fillRect(n, r, i, Zv * a);
	let f = t.alive ? t.health ?? 100 : 0, p = i * Math.min(Math.max(f, 0), 100) / 100;
	e.globalAlpha *= $v(f, c), e.fillStyle = d.solid, e.fillRect(o ? n + i - p : n, r + l, p, u), e.globalAlpha = t.alive ? 1 : .5;
	let m = t.alive ? t.armor ?? 0 : 0, h = i * Math.min(Math.max(m, 0), 100) / 100;
	e.fillStyle = Qv, e.fillRect(o ? n + i - h : n, r + l + u + Xv * a, h, Yv * a), t.followed && (e.strokeStyle = "#ffffff", e.lineWidth = Math.max(1, a), e.strokeRect(n + .5, r + .5, i - 1, Zv * a - 1));
	let g = 8 * a, _ = 40 * a;
	e.textBaseline = "middle", e.fillStyle = "#ffffff", e.font = `700 ${16 * a}px ${qv}`, e.textAlign = o ? "left" : "right", e.fillText(String(Math.round(f)), o ? n + g : n + i - g, r + 10 * a), e.font = `700 ${13 * a}px ${qv}`, e.textAlign = "center";
	let v = o ? n + _ + (i - _) / 2 : n + (i - _) / 2;
	e.fillText(ty(e, t.name.toUpperCase(), i - _ - g * 2), v, r + 9 * a), e.font = `600 ${10 * a}px ${qv}`, e.fillStyle = "rgba(255, 255, 255, 0.72)";
	let y = t.assists === null ? `K ${t.kills}   D ${t.deaths}` : `K ${t.kills}   A ${t.assists}   D ${t.deaths}`;
	e.fillText(y, v, r + 21 * a);
	let b = t.alive && t.icon ? s.get(t.icon) : void 0;
	if (b) {
		let t = 9 * a, s = Math.min(b.width / b.height * t, _ - g), c = o ? n + g : n + i - g - s;
		e.globalCompositeOperation = "lighter", e.drawImage(b.image, c, r + l - t - a, s, t), e.globalCompositeOperation = "source-over";
	}
	e.globalAlpha = 1;
}, ry = (e, t, n, r, i, a) => {
	let o = [], s = Math.min(t, n) / 720;
	e.save();
	let c = 520 * s, l = 34 * s, u = (t - c) / 2, d = 6 * s, f = 120 * s, p = (c - f) / 2, m = e.createLinearGradient(u, 0, u + p, 0);
	m.addColorStop(0, Gv.ct.solid), m.addColorStop(1, "rgba(18, 20, 24, 0.9)"), e.fillStyle = m, e.fillRect(u, d, p, l);
	let h = e.createLinearGradient(u + p + f, 0, u + c, 0);
	h.addColorStop(0, "rgba(18, 20, 24, 0.9)"), h.addColorStop(1, Gv.terrorist.solid), e.fillStyle = h, e.fillRect(u + p + f, d, p, l), e.fillStyle = "rgba(10, 11, 14, 0.94)", e.fillRect(u + p, d, f, l), e.textBaseline = "middle", e.textAlign = "center", e.fillStyle = "#ffffff", e.font = `700 ${13 * s}px ${qv}`, e.fillText("COUNTER-TERRORISTS", u + p * .42, d + l / 2, p * .72), e.fillText("TERRORISTS", u + p + f + p * .58, d + l / 2, p * .72), e.font = `700 ${24 * s}px ${qv}`, e.fillStyle = "rgb(96, 150, 255)", e.fillText(String(r.score.ct), u + p - 22 * s, d + l / 2 + s), e.fillStyle = "rgb(255, 96, 84)", e.fillText(String(r.score.terrorist), u + p + f + 22 * s, d + l / 2 + s), e.fillStyle = "rgba(255, 255, 255, 0.8)", e.font = `700 ${9 * s}px ${qv}`, e.fillText(r.roundText.toUpperCase(), t / 2, d + 9 * s), e.fillStyle = r.bombPlanted ? "rgb(255, 96, 84)" : "#ffffff", e.font = `700 ${16 * s}px ${qv}`, e.fillText(r.timeLeft === null ? "–:––" : ey(r.timeLeft), t / 2, d + 23 * s), Lg(e, 8 * s, 8 * s, 200 * s, a, r.players.flatMap((e) => e.alive && e.position ? [{
		...e.position,
		color: Gv[e.team].solid,
		followed: e.followed
	}] : []), s);
	let g = 205 * s, _ = Zv * s, v = 5 * s;
	for (let a of ["ct", "terrorist"]) {
		let c = r.players.filter((e) => e.team === a), l = a === "terrorist", u = n - 44 * s - c.length * (_ + v);
		c.forEach((n, a) => {
			let c = l ? t - g : 0, d = u + a * (_ + v);
			ny(e, n, c, d, g, s, l, i, r.time ?? 0), n.ref && o.push({
				ref: n.ref,
				x: c,
				y: d,
				width: g,
				height: _
			});
		});
	}
	let y = r.showFollowed ? r.players.find((e) => e.followed) : void 0;
	if (y) {
		let i = 290 * s, a = 24 * s, o = (t - i) / 2, c = n - 150 * s, l = y.alive ? y.health ?? 100 : 0;
		e.fillStyle = Kv, e.fillRect(o, c, i, a + 4 * s), e.globalAlpha = $v(l, r.time ?? 0), e.fillStyle = Gv[y.team].solid, e.fillRect(o, c + a, i * Math.min(Math.max(l, 0), 100) / 100, 2 * s), e.globalAlpha = 1, e.fillStyle = Qv;
		let u = y.alive ? y.armor ?? 0 : 0;
		e.fillRect(o, c + a + 3 * s, i * Math.min(Math.max(u, 0), 100) / 100, s), e.fillStyle = "#ffffff", e.textAlign = "left", e.font = `700 ${16 * s}px ${qv}`, e.fillText(String(Math.round(l)), o + 8 * s, c + a / 2 + s), e.textAlign = "center", e.font = `700 ${14 * s}px ${qv}`, e.fillText(ty(e, y.name.toUpperCase(), i - 100 * s), t / 2, c + a / 2 + s);
	}
	return e.restore(), o;
}, iy = 16e4, ay = 1, oy = .05, sy = 1 / 30;
async function cy(e, t, n, r) {
	if (typeof VideoEncoder > "u") return "no-preference";
	try {
		return (await VideoEncoder.isConfigSupported({
			codec: "avc1.640028",
			width: e,
			height: t,
			bitrate: r,
			framerate: n,
			hardwareAcceleration: "prefer-hardware"
		})).supported ? "prefer-hardware" : "no-preference";
	} catch {
		return "no-preference";
	}
}
var ly = class e {
	canvas;
	clips;
	duration;
	clipsLength;
	endCard = null;
	endCardAsked = null;
	endBackground = null;
	player;
	playerName;
	missingTextures;
	missingMap;
	killIcons;
	radarSprite;
	scopeArt;
	crosshairs = new L_();
	legacyGame;
	messageFace;
	consoleText;
	assets;
	roundStarts;
	roundLabels;
	text;
	highlightInput;
	hudOverrides;
	assistRows = null;
	assistLookup = null;
	armorLookup = null;
	healthLookup = null;
	refollow = null;
	rows = [];
	ammo = new qm();
	damageHits = [];
	lastHealth = null;
	lastShotAt = /* @__PURE__ */ new Map();
	audioBuffer = null;
	session;
	scene;
	glCanvas;
	context;
	followed;
	seats = [];
	watermark;
	currentClip = -1;
	cameraView = "first";
	planting = new h();
	lastDemoTime = 0;
	get roster() {
		return xr(this.session.matchEvents, this.lastDemoTime);
	}
	slotAt(e) {
		return cr(this.seats, e) ?? this.followed;
	}
	takeSeat(e) {
		let t = this.slotAt(e);
		t !== this.followed && (this.followed = t, this.lastHealth = null, this.bindServerHud());
	}
	bindServerHud() {
		this.refollow && (this.hudOverrides = this.refollow.serverHud ? Yr(this.refollow.serverHud, this.session.matchEvents.clock ?? [], this.followed) : null);
	}
	constructor(e) {
		this.session = e.session, this.scene = e.scene, this.glCanvas = e.glCanvas, this.canvas = e.canvas, this.context = e.canvas.getContext("2d"), this.clips = e.clips, this.clipsLength = e.clips.reduce((e, t) => e + t.endTime - t.startTime, 0), this.duration = this.clipsLength, this.player = e.player, this.playerName = e.playerName, this.followed = e.followed, this.seats = sr(e.session.matchEvents, e.player), this.missingTextures = e.missingTextures, this.missingMap = e.missingMap, this.killIcons = e.killIcons, this.radarSprite = e.radarSprite, this.scopeArt = e.scopeArt ?? null, this.legacyGame = e.session.netProtocol > 0 && e.session.netProtocol < 47, this.messageFace = Tv(e.hudFonts, this.legacyGame), this.consoleText = Ev(e.hudFonts, this.legacyGame, 640), this.assets = e.assets, this.roundStarts = e.roundStarts, this.roundLabels = e.roundLabels, this.text = e.text, this.highlightInput = e.highlightInput, this.hudOverrides = e.hudOverrides, this.watermark = e.watermark;
	}
	static async create(t) {
		let n = t.live ?? or.fromBuffer(t.demo), r = fr(n.matchEvents, n.length), i = jr(r), a = new Map(r.rounds.map((e) => [e.round, e.startTime])), o = new Map(Dh(r).map((e) => [e.round, e.label])), s = xr(n.matchEvents), c = (t.player ? vr(n.matchEvents, t.player) : void 0) ?? t.pickPlayer?.(s) ?? Nr(i) ?? Sr(s);
		if (!c) throw Error("The demo has no players to follow.");
		let l = 0, u = (t.live ? [] : Pr(i, c, t.maxClips ?? 3)).map((e) => {
			let t = {
				...e,
				reelStart: l
			};
			return l += e.endTime - e.startTime, t;
		}), { name: d, slot: f } = yr(n.matchEvents, c);
		if (f === null) throw Error("The player is missing from the demo roster.");
		let p = new pn(t.files), m = `maps/${n.mapName}.bsp`, h = await p.file(m), g = h ? am(n.mapName, h) : null, _ = g ? (await Promise.all(om(g).map((e) => p.file(e)))).filter((e) => e !== null) : [], v = document.createElement("canvas");
		v.width = t.width, v.height = t.height;
		let y = document.createElement("canvas");
		y.width = t.width, y.height = t.height;
		let b = new f_(v, t.width, t.height, p, vn(t.viewModels), n.modelNames);
		b.legacySequences = n.netProtocol > 0 && n.netProtocol < 47, b.rightHanded = t.rightHanded ?? !0;
		let x = g ? b.setMap(g, _) : [], S = fm(String(g?.entities[0]?.skyname ?? "").trim() || "desert"), C = Object.fromEntries(await Promise.all(cm.map(async (e) => [e, await p.file(S[e])])));
		b.setSky(pm(C)), g || console.warn("[reel] map not found:", m);
		let w = new e({
			session: n,
			scene: b,
			glCanvas: v,
			canvas: y,
			clips: u,
			player: c,
			playerName: d,
			followed: f,
			missingTextures: x,
			missingMap: g ? null : m,
			killIcons: await ym((e) => p.file(e), Object.keys(Um)),
			hudFonts: await gv((e) => p.file(e)),
			radarSprite: await Pv((e) => p.file(e)),
			scopeArt: await cv((e) => p.file(e), n.netProtocol > 0 && n.netProtocol < 47),
			roundStarts: a,
			roundLabels: o,
			text: t.text ?? Ir,
			highlightInput: r,
			hudOverrides: t.hudOverrides ?? (t.serverHud ? Yr(t.serverHud, n.matchEvents.clock ?? [], f) : null),
			assets: p,
			watermark: t.watermark ?? "1.6 Competitive"
		});
		return t.hudOverrides || (w.refollow = {
			candidates: i,
			maxClips: t.maxClips ?? 3,
			serverHud: t.serverHud ?? null
		}), t.endCard && w.setEndCard(t.endCard), w;
	}
	sentencesFile = null;
	sentences() {
		return this.sentencesFile ??= this.assets.file("sound/sentences.txt").then((e) => On(e ? new TextDecoder().decode(e) : "")), this.sentencesFile;
	}
	async audioRange(e, t) {
		let n = await this.sentences(), r = {
			reelStart: 0,
			startTime: e,
			endTime: t + 1
		}, i = this.lastDemoTime, a = Rm(this.session, [r], this.listeners(), n, this.scene.animations);
		this.session.seek(i);
		let o = await a;
		return o.length ? Hm(o, [r], t - e, (e) => this.assets.file(e)).catch((e) => this.audioFailed(e)) : null;
	}
	labels = !0;
	get camera() {
		return this.cameraView;
	}
	set camera(e) {
		this.cameraView = e, this.scene.cameraMode = e;
	}
	spectator = !1;
	get canFollow() {
		return this.refollow !== null;
	}
	follow(e) {
		if (!this.refollow) throw Error("This reel cannot switch players.");
		e = vr(this.session.matchEvents, e);
		let { name: t, slot: n } = yr(this.session.matchEvents, e);
		if (n === null) throw Error("The player is missing from the demo roster.");
		let r = 0;
		this.clips = Pr(this.refollow.candidates, e, this.refollow.maxClips).map((e) => {
			let t = {
				...e,
				reelStart: r
			};
			return r += e.endTime - e.startTime, t;
		}), this.clipsLength = r, this.player = e, this.playerName = t, this.seats = sr(this.session.matchEvents, e), this.followed = cr(this.seats, this.lastDemoTime) ?? n, this.bindServerHud(), this.ammo = new qm(), this.damageHits = [], this.lastHealth = null, this.lastShotAt.clear(), this.audioBuffer = null, this.endBackground = null, this.currentClip = NaN, this.pictureSeat = this.newSeat(), this.setEndCard(this.endCardAsked), this.scene.placeFreeBehindFollowed();
	}
	get live() {
		return !this.session.complete;
	}
	refresh(e) {
		this.highlightInput = fr(this.session.matchEvents, this.session.length), this.roundStarts = new Map(this.highlightInput.rounds.map((e) => [e.round, e.startTime])), this.roundLabels = new Map(Dh(this.highlightInput).map((e) => [e.round, e.label])), this.player = vr(this.session.matchEvents, this.player), this.seats = sr(this.session.matchEvents, this.player), this.refollow && (e !== void 0 && (this.refollow.serverHud = e), this.bindServerHud());
	}
	serverStatsAt(e) {
		let t = this.refollow?.serverHud ?? null;
		return t !== this.assistRows && (this.assistRows = t, this.assistLookup = t ? $r(t, this.session.matchEvents.clock ?? []) : null, this.armorLookup = t ? Zr(t, this.session.matchEvents.clock ?? []) : null, this.healthLookup = t ? Qr(t, this.session.matchEvents.clock ?? []) : null), {
			assists: this.assistLookup?.(e) ?? null,
			armor: this.armorLookup?.(e) ?? null,
			health: this.healthLookup?.(e) ?? null
		};
	}
	playerAt(e, t) {
		return this.rows.find((n) => e >= n.x && e < n.x + n.width && t >= n.y && t < n.y + n.height)?.ref ?? null;
	}
	moveFreeCamera(e) {
		this.scene.moveFree(e);
	}
	get allies() {
		return this.scene.allies;
	}
	set allies(e) {
		this.scene.allies = e;
	}
	get rightHanded() {
		return this.scene.rightHanded;
	}
	set rightHanded(e) {
		this.scene.rightHanded = e;
	}
	setEndCard(e) {
		this.endCardAsked = e, this.endCard = e && this.clips.length ? e : null, this.duration = this.clipsLength + (this.endCard ? Math.max(2.5, this.endCard.seconds ?? 4.5) : 0);
	}
	get matchLength() {
		return this.session.length;
	}
	audio() {
		return this.audioBuffer ||= (async () => {
			let e = await this.sentences(), t = Rm(this.session, this.clips, this.listeners(), e, this.scene.animations);
			this.currentClip = -1;
			let n = await t;
			return n.length ? Hm(n, this.clips, this.duration, (e) => this.assets.file(e)) : null;
		})().catch((e) => (this.audioBuffer = null, this.audioFailed(e))), this.audioBuffer;
	}
	audioFailures = 0;
	async audioFailed(e) {
		return console.warn("[reel] audio failed", e), this.audioFailures++, await this.assets.retryMissing("sound/"), null;
	}
	exportedSound = null;
	track(e) {
		this.scene.addShots(e), this.crosshairs.track(e, (e) => /jump|leap/i.test(this.scene.sequenceLabel(e.entityIndex, Number(e.entity.gaitsequence))));
		for (let t of e.shooters) this.lastShotAt.set(t, e.time);
		let t = e.players.find((e) => e.entityIndex === this.followed);
		if (this.planting.update(e.time, t?.entityIndex ?? null, t?.alive ?? !1, t ? this.scene.sequenceLabel(this.followed, Number(t.entity.sequence)) : "", e.hud.bombPlanted), !t) return;
		let n = this.hudOverrides?.(e.time)?.health ?? e.hud.health[this.followed] ?? null;
		n !== null && this.lastHealth !== null && n < this.lastHealth && this.recordHit(e, t), this.lastHealth = n;
		let r = e.shots.filter((e) => e.entityIndex === this.followed && me(e.weapon)).length, i = this.scene.sequenceLabel(this.followed, Number(t.entity.sequence));
		this.ammo.update(Wm(t.weaponModel), r, /reload/i.test(i));
	}
	recordHit(e, t) {
		let n = En(t.model), r = e.players.filter((e) => e.alive && e.entityIndex !== this.followed && (!n || En(e.model) !== n)).map((t) => {
			let [n, r, i] = t.transform.origin, a = Ln(t.transform.angles[0]) * Math.PI / 180, o = t.transform.angles[1] * Math.PI / 180;
			return {
				origin: t.transform.origin,
				eye: [
					n,
					r,
					i + 17
				],
				forward: [
					Math.cos(a) * Math.cos(o),
					Math.cos(a) * Math.sin(o),
					-Math.sin(a)
				],
				sinceShot: e.time - (this.lastShotAt.get(t.entityIndex) ?? -Infinity)
			};
		}), i = t.transform.origin, a = eh([
			i[0],
			i[1],
			i[2] + 10
		], r);
		this.damageHits.push({
			time: e.time,
			sides: Xm(i, t.transform.angles[1], a?.origin ?? null)
		}), this.damageHits.length > 32 && this.damageHits.shift();
	}
	locate(e) {
		if (!this.clips.length) return {
			index: -1,
			demoTime: e
		};
		let t = this.clips.findIndex((t) => e < t.reelStart + t.endTime - t.startTime);
		t < 0 && (t = this.clips.length - 1);
		let n = this.clips[t], r = Math.min(Math.max(e - n.reelStart, 0), n.endTime - n.startTime);
		return {
			index: t,
			demoTime: n.startTime + r
		};
	}
	async drawAt(e) {
		if (!this.clips.length) return this.drawDemoTime(e);
		if (this.endCard && e >= this.clipsLength) {
			if (!this.endBackground) {
				let e = this.clips[this.clips.length - 1];
				await this.render(e.endTime, this.clips.length - 1, e.startTime, e.round);
				let t = document.createElement("canvas");
				t.width = this.canvas.width, t.height = this.canvas.height, t.getContext("2d").drawImage(this.canvas, 0, 0), this.endBackground = t;
			}
			let { width: t, height: n } = this.canvas;
			Gr(this.context, t, n, this.endCard, e - this.clipsLength, this.endBackground);
			return;
		}
		let { index: t, demoTime: n } = this.locate(e);
		await this.render(n, t, this.clips[t].startTime, this.clips[t].round);
	}
	roundAt(e) {
		let t = this.highlightInput.rounds;
		return t.find((t) => e >= t.startTime && e <= t.endTime) ?? [...t].reverse().find((t) => t.startTime <= e);
	}
	async drawDemoTime(e) {
		let t = this.clips.findIndex((t) => e >= t.startTime && e <= t.endTime);
		if (t >= 0) return this.render(e, t, this.clips[t].startTime, this.clips[t].round);
		let n = this.roundAt(e);
		await this.render(e, -2 - (n?.round ?? 0), e, n?.round ?? 0);
	}
	timeline() {
		return Oh({
			input: this.highlightInput,
			objectives: this.session.matchEvents.events.flatMap((e) => e.type === "objective" ? [{
				time: e.time,
				round: e.round,
				objective: e.objective
			}] : []),
			length: this.session.length,
			player: this.player,
			nameOf: (e) => yr(this.session.matchEvents, e).name,
			text: this.text,
			highlights: this.clips.map((e, t) => ({
				index: t + 1,
				start: e.startTime,
				end: e.endTime,
				title: this.text.clipTitle(e.tags.map((e) => this.text.tag(e)), this.roundLabels.get(e.round) ?? e.round)
			}))
		});
	}
	async render(e, t, n, r) {
		let i = t;
		this.takeSeat(e);
		let a = t >= 0 ? this.clips[t] : null;
		if (t !== this.currentClip || e < this.lastDemoTime) {
			let t = Math.max(0, Math.min(n, e) - ay), a = Math.min(this.roundStarts.get(r) ?? t, t);
			this.planting = new h(), this.ammo = new qm(), this.damageHits = [], this.lastHealth = null, this.lastShotAt.clear(), this.scene.clearHoles(), this.session.seek(a), await this.scene.prepare(this.session.sample(a), this.followed);
			for (let e = a; e < t; e += oy) this.track(this.session.sample(e));
			this.scene.placeHoles();
			for (let n = t; n < e; n += sy) {
				let e = this.session.sample(n);
				this.track(e), await this.scene.prepare(e, this.followed), this.scene.render(e, this.followed, sy);
			}
			this.currentClip = i, this.lastDemoTime = e;
		}
		let o = this.session.sample(e);
		this.track(o);
		let s = this.pictureSeat.at(o.players, this.followed, e), l = s !== this.followed;
		await this.scene.prepare(o, s), this.scene.render(o, s, Math.max(e - this.lastDemoTime, 0)), this.lastDemoTime = e, this.lastDrawn = {
			sample: o,
			eyes: s
		};
		let { width: u, height: d } = this.canvas;
		this.context.drawImage(this.glCanvas, 0, 0, u, d);
		let f = o.players.find((e) => e.entityIndex === s), p = f?.alive ? Wm(f.weaponModel) : null, _ = l ? null : this.hudOverrides?.(e) ?? null, v = l ? null : this.ammo.get(p), y = this.cameraView === "first", x = !this.spectator && this.cameraView !== "free", S = y && Kg(f) <= 40;
		S && W_(this.context, u, d, this.scopeArt, p), this.rows = this.spectator ? ry(this.context, u, d, this.spectatorData(o, e, r, s), this.killIcons, this.scene.radar()) : [];
		let w = _?.health ?? (f ? f.alive ? o.hud.health[s] ?? 100 : 0 : null), T = v ? {
			clip: _?.clip ?? v.clip,
			reserve: _?.reserve ?? v.reserve
		} : l ? null : Km(p), E = this.hudFlashes, D = {
			health: E.health.since(w, e, s),
			armor: E.armor.since(_?.armor ?? null, e, s),
			ammo: E.ammo.since(T ? T.clip : null, e, `${s}:${p}`),
			money: E.money.since(_?.money ?? null, e, s)
		};
		x && ph(this.context, u, d, this.killIcons, {
			health: w,
			armor: _?.armor ?? null,
			helmet: _?.helmet ?? !1,
			money: _?.money ?? null,
			ammo: T,
			since: D,
			moneyDelta: E.money.delta,
			weapon: p,
			roundTimeLeft: o.hud.roundTimeLeft,
			bombPlanted: o.hud.bombPlanted,
			damage: f?.alive && !l ? Zm(this.damageHits, e) : [
				0,
				0,
				0,
				0
			],
			time: e
		});
		let O = f ? En(f.model) : null;
		if (x && this.radarSprite && f?.alive && O) {
			let t = (e) => ({
				x: e.origin[0],
				y: e.origin[1],
				z: e.origin[2]
			}), n = o.objects.find((e) => /\/w_(?:backpack|c4)\.mdl$/.test(e.model));
			Iv(this.context, c(d), this.radarSprite, {
				viewer: t(f.transform),
				viewYaw: f.transform.angles[1],
				viewerTeam: O,
				teammates: o.players.filter((e) => e.entityIndex !== s && En(e.model) === O).map((e) => ({
					...t(e.transform),
					alive: e.alive,
					carriesBomb: /p_c4\.mdl$/.test(e.weaponModel ?? "")
				})),
				bomb: n ? {
					...t(n.transform),
					planted: /w_c4\.mdl$/.test(n.model)
				} : null,
				time: e
			});
		}
		x && y && f?.alive && !l && g(this.context, u, d, this.planting.at(e));
		let k = x && y && f?.alive ? this.scene.blindness(e) : null;
		Wv(this.context, u, d, this.scene.allyTags(o, s, u, d), this.killIcons), k && Lv(this.context, u, d, k, this.scene.whiteout(e));
		let A = o.roundMvp;
		for (let t of o.hudTexts) m(this.context, u, d, this.messageFace, t, e, A && t.channel === A.channel ? this.text.roundMvp?.(A) ?? C(A) : void 0);
		let j = o.announcement;
		if (j) {
			let t = this.text.announcement?.(j.token) ?? j.text;
			b(this.context, u, d, t, j.expiresAt - e, this.legacyGame ? this.consoleText : null);
		}
		iv(this.context, u, d, o, {
			clip: a,
			roundLabel: this.roundLabels.get(r) ?? r,
			playerName: l && f?.name ? f.name : this.playerName,
			index: i + 1,
			total: this.clips.length
		}, this.watermark, this.killIcons, this.labels && !this.spectator, y && !S && A_(p), this.consoleText, this.crosshairs.look(s) ?? P_(p)), x && this.consoleText && tv(this.context, d, o.chatMessages, this.consoleText);
	}
	lastDrawn = null;
	hudFlashes = {
		health: new th(),
		armor: new th(),
		ammo: new th(),
		money: new th()
	};
	picture(e, t) {
		let n = this.lastDrawn;
		if (!n?.sample.players.some((e) => e.entityIndex === n.eyes && e.alive)) return null;
		let r = document.createElement("canvas");
		r.width = e, r.height = t, this.scene.renderEyes(n.sample, n.eyes);
		let i = Math.max(e / this.glCanvas.width, t / this.glCanvas.height), [a, o] = [this.glCanvas.width * i, this.glCanvas.height * i];
		return r.getContext("2d").drawImage(this.glCanvas, (e - a) / 2, (t - o) / 2, a, o), r;
	}
	pictureSeat = this.newSeat();
	newSeat() {
		return new bm((e) => xr(this.session.matchEvents, e).find((e) => e.ref === this.player)?.team ?? null);
	}
	listeners() {
		let e = this.newSeat();
		return (t, n) => e.at(n.players, this.slotAt(t), t);
	}
	spectatorData(e, t, n, r) {
		let i = /* @__PURE__ */ new Map();
		for (let e of this.session.matchEvents.events) {
			if (e.time > t) break;
			e.type === "player-update" && (e.team && e.name ? i.set(e.slot, {
				name: e.name,
				team: e.team,
				ref: e.player
			}) : i.delete(e.slot));
		}
		for (let t of e.players) {
			let e = En(t.model);
			e && t.name && i.set(t.entityIndex, {
				name: t.name,
				team: e,
				ref: i.get(t.entityIndex)?.ref ?? null
			});
		}
		let a = new Map(e.players.map((e) => [e.entityIndex, e])), o = this.highlightInput.rounds, s = Th(this.highlightInput, t), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
		for (let e of this.session.matchEvents.events) e.type !== "kill" || e.time > t || e.time < s || o.some((t) => e.time >= t.startTime && e.time <= t.endTime) && (l.set(e.victimSlot, (l.get(e.victimSlot) ?? 0) + 1), !e.suicide && !e.world && !e.teamKill && c.set(e.killerSlot, (c.get(e.killerSlot) ?? 0) + 1));
		let { assists: u, armor: d, health: f } = this.serverStatsAt(t), p = [...i].sort(([e], [t]) => e - t).map(([t, n]) => {
			let i = a.get(t), o = i?.alive ? Wm(i.weaponModel) : null, s = f?.get(t) ?? e.hud.health[t];
			return {
				ref: n.ref,
				name: n.name,
				team: n.team,
				alive: !!i?.alive,
				health: s === void 0 ? null : s,
				armor: d?.get(t) ?? null,
				kills: c.get(t) ?? 0,
				deaths: l.get(t) ?? 0,
				assists: u ? u.get(t) ?? 0 : null,
				icon: o ? In(o) : null,
				followed: t === r,
				position: i ? {
					x: i.transform.origin[0],
					y: i.transform.origin[1],
					yaw: i.transform.angles[1]
				} : null
			};
		}), m = this.roundLabels.get(n);
		return {
			time: t,
			players: p,
			score: { ...e.hud.scores },
			round: m ?? null,
			timeLeft: e.hud.roundTimeLeft,
			bombPlanted: e.hud.bombPlanted,
			roundText: m === void 0 ? "" : this.text.roundPrefix(m).replace(/[\s·:.-]+$/, ""),
			showFollowed: this.cameraView !== "free"
		};
	}
	async exportMp4(e = 60, n, c, l) {
		let u = l ? {
			start: Math.max(0, l.start),
			end: Math.min(this.session.length, l.end)
		} : null;
		if (u && u.end - u.start < .1) throw Error("The marked section is too short to export.");
		let d = u ? this.endCardAsked : null, f = u ? u.end - u.start : 0, p = d ? Math.max(2.5, d.seconds ?? 4.5) : 0, m = u ? f + p : this.duration;
		if (m <= 0) throw Error("There are no highlights to export.");
		let { width: h, height: g } = this.canvas, _ = null, v = async (e) => {
			if (!u) return this.drawAt(e);
			if (!d || e < f) return this.drawDemoTime(u.start + e);
			_ || (await this.drawDemoTime(u.end), _ = document.createElement("canvas"), _.width = h, _.height = g, _.getContext("2d").drawImage(this.canvas, 0, 0)), Gr(this.context, h, g, d, e - f, _);
		};
		if (!await i("avc", {
			width: h,
			height: g
		})) throw Error("This browser cannot encode H.264 video with WebCodecs.");
		let y = new s({
			format: new a({ fastStart: "in-memory" }),
			target: new o()
		}), b = Math.round(this.canvas.width * this.canvas.height * e * .12), x = await cy(h, g, e, b), S = new t(this.canvas, {
			codec: "avc",
			bitrate: b,
			keyFrameInterval: 2,
			hardwareAcceleration: x
		});
		y.addVideoTrack(S, { frameRate: e });
		let C = this.audioFailures, w = u ? await this.audioRange(u.start, u.end) : await this.audio(), T = w ? await vh(w.sampleRate, iy) : null;
		w && !T && console.warn("[reel] this browser cannot encode AAC or Opus; exporting without sound"), this.exportedSound = T ?? (w || this.audioFailures > C ? "failed" : "silent");
		let E = T ? new r({
			codec: T,
			bitrate: iy
		}) : null;
		E && y.addAudioTrack(E), await y.start(), E && w && (await E.add(w), E.close());
		let D = Math.ceil(m * e);
		this.currentClip = -1;
		for (let t = 0; t < D; t++) {
			if (c?.aborted) throw await y.cancel(), new DOMException("Export cancelled", "AbortError");
			await v(t / e), await S.add(t / e, 1 / e), n?.((t + 1) / D);
		}
		await y.finalize();
		let O = y.target.buffer;
		if (!O) throw Error("The video encoder produced no data.");
		return new Blob([O], { type: "video/mp4" });
	}
	dispose() {
		this.scene.dispose();
	}
}, uy = 15, dy = class {
	reel;
	onChange;
	playingNow = !1;
	waitingNow = !1;
	position = {
		mode: "reel",
		time: 0
	};
	volumeLevel = 1;
	marked = null;
	audioContext = null;
	masterGain = null;
	audioSources = [];
	run = 0;
	disposed = !1;
	constructor(e, t = () => {}) {
		this.reel = e, this.onChange = t, e.clips.length || (this.position.mode = "match");
	}
	get state() {
		let e = this.position.mode === "reel" ? this.reel.locate(this.position.time).demoTime : this.position.time;
		return {
			playing: this.playingNow,
			waiting: this.waitingNow,
			position: { ...this.position },
			length: this.length(),
			demoTime: e,
			volume: this.volumeLevel,
			section: this.marked
		};
	}
	length() {
		return this.position.mode === "reel" ? this.reel.duration : this.reel.matchLength;
	}
	emit() {
		this.disposed || this.onChange(this.state);
	}
	async draw() {
		this.position.mode === "reel" ? await this.reel.drawAt(this.position.time) : await this.reel.drawDemoTime(this.position.time), this.emit();
	}
	stopAudio() {
		for (let e of this.audioSources) e.stop();
		this.audioSources = [];
	}
	pause() {
		this.waitingNow = !1, this.run++, this.stopAudio(), this.playingNow = !1, this.emit();
	}
	schedule(e, t, n, r = 0) {
		if (!t || !this.masterGain) return;
		let i = Math.max(0, e.currentTime - n);
		if (r + i >= t.duration) return;
		let a = e.createBufferSource();
		a.buffer = t, a.connect(this.masterGain), a.start(Math.max(n, e.currentTime), r + i), this.audioSources.push(a);
	}
	async play() {
		if (this.disposed) return;
		let e = this.reel, t = ++this.run;
		this.playingNow = !0, this.emit(), this.audioContext ??= new AudioContext(), this.masterGain || (this.masterGain = this.audioContext.createGain(), this.masterGain.connect(this.audioContext.destination)), this.masterGain.gain.value = this.volumeLevel;
		let n = this.audioContext;
		await n.resume();
		let r = this.position;
		if (this.waitingNow = !1, r.time >= this.length() - .05) {
			if (r.mode === "match" && e.live) return this.waitAtEnd(t);
			r.time = 0;
		}
		let i = this.marked;
		r.mode === "match" && i && Math.abs(r.time - i.end) < .05 && (r.time = i.start);
		let a = r.time, o = r.mode === "match" && i && a < i.end ? i.end : Infinity;
		if (r.mode === "reel") {
			let i = await e.audio();
			if (t !== this.run) return;
			let o = n.currentTime + .05;
			this.schedule(n, i, o, a);
			let s = async () => {
				if (t !== this.run) return;
				let i = a + Math.max(0, n.currentTime - o);
				if (i >= e.duration) return r.time = e.duration, this.pause();
				r.time = i, await e.drawAt(i), this.emit(), requestAnimationFrame(() => void s());
			};
			s();
			return;
		}
		let s = () => e.matchLength, c = s(), l = await e.audioRange(a, Math.min(c, a + uy));
		if (t !== this.run) return;
		let u = n.currentTime + .05;
		this.schedule(n, l, u);
		let d = 1, f = !1, p = async () => {
			if (t !== this.run) return;
			let i = a + Math.max(0, n.currentTime - u), c = s();
			if (i >= c && o > c && e.live) return this.waitAtEnd(t);
			if (i >= Math.min(c, o)) return r.time = Math.min(c, o), this.pause(), await e.drawDemoTime(r.time), this.emit();
			r.time = i;
			let l = a + d * uy;
			if (!f && l < c && i > l - uy / 2) {
				f = !0;
				let r = d++;
				e.audioRange(l, Math.min(c, l + uy)).then((e) => {
					f = !1, t === this.run && this.schedule(n, e, u + r * uy);
				});
			}
			await e.drawDemoTime(i), this.emit(), requestAnimationFrame(() => void p());
		};
		p();
	}
	async waitAtEnd(e) {
		e === this.run && (this.run++, this.stopAudio(), this.position.time = this.reel.matchLength, this.waitingNow = !0, await this.reel.drawDemoTime(this.position.time), this.emit());
	}
	grew() {
		this.waitingNow ? this.play() : this.emit();
	}
	toggle() {
		this.playingNow ? this.pause() : this.play();
	}
	seek(e) {
		let t = this.playingNow;
		this.pause(), this.position.time = Math.min(Math.max(e, 0), this.length()), t ? this.play() : this.draw();
	}
	seekMatch(e) {
		this.position.mode = "match", this.seek(e);
	}
	playHighlights() {
		this.reel.clips.length && (this.pause(), this.position = {
			mode: "reel",
			time: 0
		}, this.play());
	}
	setVolume(e) {
		this.volumeLevel = Math.round(Math.min(1, Math.max(0, e)) * 10) / 10, this.masterGain && (this.masterGain.gain.value = this.volumeLevel), this.emit();
	}
	setSection(e) {
		this.marked = e, e ? this.seekMatch(e.start) : this.emit();
	}
	exportMp4(e, t) {
		return this.pause(), this.reel.exportMp4(60, e, t, this.marked ?? void 0);
	}
	dispose() {
		this.pause(), this.disposed = !0, this.audioContext?.close(), this.audioContext = null, this.masterGain = null;
	}
}, fy = {
	ct: "#3d7fd9",
	terrorist: "#d9822b"
}, py = "#4a4f57", my = {
	kill: "#7be07b",
	death: "#e65a5a",
	"bomb-planted": "#ffcc33",
	"bomb-defused": "#5ab4ff",
	"bomb-exploded": "#ff7a3d",
	report: "#ff4fd8"
}, hy = 4, gy = 18, _y = 12, vy = 46, yy = 2, by = "#15171a", xy = 11, Sy = [
	235,
	70,
	70
], Cy = 10, wy = .002, Ty = (e) => e < 60 ? `${e.toFixed(1)} s` : `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, "0")}`, Ey = 4, Dy = 4, Oy = .06, ky = class {
	data;
	onSeek;
	onSection;
	icons;
	text;
	element;
	canvas;
	tooltip;
	position = null;
	width = 0;
	section = null;
	drag = null;
	fingers = /* @__PURE__ */ new Map();
	pinch = null;
	view;
	pending = 0;
	hoveredRound = -1;
	markerBoxes = [];
	growth = [];
	animating = !1;
	constructor(e, t, n = () => {}, r = /* @__PURE__ */ new Map(), i = Ir) {
		this.data = e, this.onSeek = t, this.onSection = n, this.icons = r, this.text = i, this.view = {
			start: 0,
			end: e.length
		}, this.element = document.createElement("div"), this.element.style.cssText = "position: relative; user-select: none;", this.canvas = document.createElement("canvas"), this.canvas.style.cssText = `display: block; width: 100%; height: ${vy}px; cursor: pointer; touch-action: none;`, this.tooltip = document.createElement("div"), this.tooltip.style.cssText = "position: absolute; bottom: 100%; transform: translateX(-50%); margin-bottom: 4px; padding: 3px 7px; background: rgba(0,0,0,0.85); color: #eee; font: 12px system-ui, sans-serif; white-space: nowrap; pointer-events: none; display: none;", this.element.append(this.canvas, this.tooltip), this.canvas.addEventListener("wheel", (e) => this.wheel(e), { passive: !1 }), this.canvas.addEventListener("pointerdown", (e) => {
			if (e.button === 0) {
				if (this.canvas.setPointerCapture(e.pointerId), e.pointerType === "touch") {
					if (this.fingers.set(e.pointerId, this.canvasX(e)), this.fingers.size === 2) return this.startPinch();
					if (this.fingers.size > 2) return;
				}
				this.drag = {
					anchor: this.timeAt(e.offsetX),
					x: e.offsetX,
					moved: !1
				};
			}
		}), this.canvas.addEventListener("pointermove", (e) => {
			if (this.fingers.has(e.pointerId) && this.fingers.set(e.pointerId, this.canvasX(e)), this.pinch) return this.movePinch();
			if (!this.drag) return this.hover(e.offsetX, e.offsetY);
			if (!this.drag.moved && Math.abs(e.offsetX - this.drag.x) < hy) return;
			this.drag.moved = !0, this.tooltip.style.display = "none";
			let t = this.drag.anchor, n = this.timeAt(e.offsetX), r = Math.min(Math.max(n, t - 300), t + 300);
			this.section = {
				start: Math.min(t, r),
				end: Math.max(t, r)
			}, this.draw(), this.hover(e.offsetX, e.offsetY);
		}), this.canvas.addEventListener("pointerup", (e) => {
			this.liftFinger(e.pointerId);
			let t = this.drag;
			this.drag = null, t && (t.moved && this.section && this.section.end - this.section.start >= .5 ? this.onSection({ ...this.section }) : t.moved ? this.clearSection() : this.select(this.timeAt(e.offsetX), e.shiftKey, e.offsetX));
		}), this.canvas.addEventListener("pointercancel", (e) => {
			this.liftFinger(e.pointerId), this.drag = null;
		}), this.canvas.addEventListener("mouseleave", () => {
			this.tooltip.style.display = "none", this.setHoveredRound(-1);
		}), new ResizeObserver(() => this.draw()).observe(this.canvas);
	}
	select(e, t = !1, n = 0) {
		let r = Ey / Math.max(this.width, 1) * this.span(), i = this.data.highlights.find((t) => e >= t.start - r && e <= t.end + r) ?? this.data.rounds.find((t) => e >= t.start && e <= t.end);
		if (!i) return this.onSeek(e);
		let a = this.section;
		if (!t && a && (e >= a.start && e <= a.end || Math.abs(a.start - i.start) < .05)) return this.onSeek(e);
		if (t && this.section) {
			let t = this.data.rounds, r = t.findIndex((t) => e >= t.start && e <= t.end);
			if (r < 0) return;
			let i = t.findIndex((e) => e.end > this.section.start + .05), a = t.length - 1 - [...t].reverse().findIndex((e) => e.start < this.section.end - .05);
			if (r >= i && r <= a) return;
			if (r !== i - 1 && r !== a + 1) {
				this.flash(this.text.shiftClickAdjacent, n);
				return;
			}
			let o = Math.min(this.section.start, t[r].start), s = Math.max(this.section.end, t[r].end);
			if (s - o > 300.05) {
				this.flash(this.text.sectionTooLong(Ty(s - o)), n);
				return;
			}
			this.section = {
				start: o,
				end: s
			}, this.draw(), this.onSection({ ...this.section });
			return;
		}
		this.section = {
			start: i.start,
			end: Math.min(i.end, i.start + 300)
		}, this.draw(), this.onSection({ ...this.section });
	}
	flashTimer = 0;
	flash(e, t) {
		this.tooltip.textContent = e, this.tooltip.style.left = `${Math.min(Math.max(t, 160), this.width - 160)}px`, this.tooltip.style.display = "block", clearTimeout(this.flashTimer), this.flashTimer = window.setTimeout(() => this.tooltip.style.display = "none", 2e3);
	}
	markerIcons(e) {
		return [In(e.weapon ?? "")].flatMap((t) => {
			let n = this.icons.get(t);
			return n ? [{
				image: e.kind === "death" ? fh(n, Sy) : n.image,
				width: n.width,
				height: n.height
			}] : [];
		});
	}
	setData(e) {
		let t = this.span() >= this.total() - .01;
		this.data = e, t && (this.view = {
			start: 0,
			end: this.total()
		}), this.draw();
	}
	setPending(e) {
		let t = Math.max(0, Number.isFinite(e) ? e : 0);
		if (Math.abs(t - this.pending) < .5) return;
		let n = this.span() >= this.total() - .01;
		this.pending = t, n ? this.view = {
			start: 0,
			end: this.total()
		} : this.setView(this.view.start, this.view.end), this.draw();
	}
	total() {
		return this.data.length + this.pending;
	}
	clearSection() {
		this.section && (this.section = null, this.draw(), this.onSection(null));
	}
	setPosition(e) {
		if (e !== this.position) {
			if (this.position = e, e !== null && !this.drag && (e < this.view.start || e > this.view.end)) {
				let t = this.span(), n = e > this.view.end ? e - t * .1 : e - t * .9;
				return this.setView(n, n + t);
			}
			this.draw();
		}
	}
	x(e) {
		return (e - this.view.start) / this.span() * this.width;
	}
	timeAt(e) {
		return this.view.start + Math.min(Math.max(e, 0), this.width) / this.width * this.span();
	}
	span() {
		return this.view.end - this.view.start;
	}
	setView(e, t) {
		let n = this.total(), r = Math.min(n, Math.max(Cy, t - e)), i = Math.min(Math.max(e, 0), n - r);
		this.view = {
			start: i,
			end: i + r
		}, this.draw();
	}
	canvasX(e) {
		return e.clientX - this.canvas.getBoundingClientRect().left;
	}
	startPinch() {
		let [e, t] = [...this.fingers.values()];
		this.drag?.moved && this.clearSection(), this.drag = null, this.tooltip.style.display = "none", this.pinch = {
			distance: Math.max(Math.abs(e - t), 1),
			span: this.span(),
			anchor: this.timeAt((e + t) / 2)
		};
	}
	movePinch() {
		if (!this.pinch || this.fingers.size < 2) return;
		let [e, t] = [...this.fingers.values()], n = Math.min(this.total(), Math.max(Cy, this.pinch.span * this.pinch.distance / Math.max(Math.abs(e - t), 1))), r = Math.min(Math.max((e + t) / 2 / Math.max(this.width, 1), 0), 1);
		this.setView(this.pinch.anchor - r * n, this.pinch.anchor - r * n + n);
	}
	liftFinger(e) {
		this.fingers.delete(e) && this.fingers.size < 2 && (this.pinch = null);
	}
	wheel(e) {
		let t = this.span() < this.total() - .01;
		if (!e.ctrlKey && !t) return;
		e.preventDefault();
		let n = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? this.width : 1;
		if (e.ctrlKey) {
			let t = this.timeAt(e.offsetX), r = e.offsetX / Math.max(this.width, 1), i = this.span() * Math.exp(e.deltaY * n * wy), a = Math.min(this.total(), Math.max(Cy, i));
			this.setView(t - r * a, t - r * a + a);
		} else {
			let t = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * n / Math.max(this.width, 1) * this.span();
			this.setView(this.view.start + t, this.view.end + t);
		}
		this.hover(e.offsetX, e.offsetY);
	}
	setHoveredRound(e) {
		if (e === this.hoveredRound || (this.hoveredRound = e, this.animating)) return;
		this.animating = !0;
		let t = performance.now(), n = (e) => {
			let r = 1 - Math.exp(-Math.max(0, e - t) / 1e3 / Oy);
			t = e;
			let i = !1;
			this.data.rounds.forEach((e, t) => {
				let n = +(t === this.hoveredRound), a = this.growth[t] ?? 0, o = a + (n - a) * r;
				Math.abs(n - o) < .01 ? o = n : i = !0, this.growth[t] = o;
			}), this.draw(), i ? requestAnimationFrame(n) : this.animating = !1;
		};
		requestAnimationFrame(n);
	}
	hover(e, t) {
		let n = this.timeAt(e);
		this.setHoveredRound(this.data.rounds.findIndex((e) => n >= e.start && n <= e.end));
		let r = "";
		if (this.drag?.moved && this.section) {
			let t = this.section.end - this.section.start;
			r = this.text.sectionTooltip(`${t.toFixed(1)} s`, t >= 299.95), this.tooltip.textContent = r, this.tooltip.style.left = `${Math.min(Math.max(e, 60), this.width - 60)}px`, this.tooltip.style.display = "block";
			return;
		}
		if (t < gy) {
			let t = 4;
			for (let n of this.markerBoxes) {
				let i = e < n.left ? n.left - e : e > n.right ? e - n.right : 0;
				(i < t || i === 0 && t === 0 && !r) && (t = i, r = n.marker.text);
			}
		}
		if (!r) {
			let e = this.data.rounds.find((e) => n >= e.start && n <= e.end), t = Ey / Math.max(this.width, 1) * this.span(), i = this.data.highlights.find((e) => n >= e.start - t && n <= e.end + t);
			if (e) {
				let t = e.winner === "ct" ? this.text.ctWin : e.winner === "terrorist" ? this.text.tWin : this.text.noWinner;
				r = this.text.roundTooltip(e.label, t);
			}
			i && (r = `${r ? `${r} · ` : ""}${this.text.highlightTooltip(i.index, i.title)}`), r && (r += ` · ${i ? this.text.clickClip : this.text.clickRound}`);
		}
		if (!r) {
			this.tooltip.style.display = "none";
			return;
		}
		this.tooltip.textContent = r, this.tooltip.style.left = `${Math.min(Math.max(e, 60), this.width - 60)}px`, this.tooltip.style.display = "block";
	}
	draw() {
		let e = window.devicePixelRatio || 1;
		if (this.width = this.canvas.clientWidth, !this.width) return;
		this.canvas.width = Math.round(this.width * e), this.canvas.height = Math.round(vy * e);
		let t = this.canvas.getContext("2d");
		if (t.setTransform(e, 0, 0, e, 0, 0), t.clearRect(0, 0, this.width, vy), t.fillStyle = by, t.fillRect(0, 0, this.width, vy), t.fillStyle = "#23262b", t.fillRect(0, gy, this.width, _y), this.data.rounds.forEach((e, n) => {
			let r = this.x(e.start), i = this.x(e.end), a = (this.growth[n] ?? 0) * Dy;
			t.fillStyle = e.winner ? fy[e.winner] : py, t.fillRect(r, gy - a, Math.max(1, i - r - yy), _y + a * 2);
		}), this.pending > 0) {
			let e = Math.max(0, this.x(this.data.length)), n = Math.min(this.width, this.x(this.total()));
			if (n > e) {
				t.save(), t.beginPath(), t.rect(e, gy, n - e, _y), t.clip(), t.fillStyle = "#15171a", t.fillRect(e, gy, n - e, _y), t.strokeStyle = "rgba(255, 255, 255, 0.16)", t.lineWidth = 1, t.beginPath();
				for (let r = e - _y; r < n; r += 6) t.moveTo(r, 30), t.lineTo(r + _y, gy);
				t.stroke(), t.restore();
			}
		}
		t.strokeStyle = "#fff", t.lineWidth = 2, t.font = "600 10px system-ui, sans-serif", t.textAlign = "center", t.textBaseline = "top";
		for (let e of this.data.highlights) {
			let n = this.x(e.start), r = Math.max(3, this.x(e.end) - n);
			t.strokeRect(n, gy - 1, r, 14), t.fillStyle = "#fff", t.fillText(String(e.index), n + r / 2, 33);
		}
		this.markerBoxes = [];
		let n = -Infinity;
		for (let e of this.data.markers) {
			let r = Math.round(this.x(e.time)) + .5;
			if (r < -40 || r > this.width + 40) continue;
			if (t.strokeStyle = my[e.kind], e.kind === "kill" || e.kind === "death") {
				let i = this.markerIcons(e), a = i.map((e) => e.width * xy / e.height), o = a.reduce((e, t) => e + t, 0) + Math.max(0, i.length - 1), s = r - o / 2;
				if (i.length && s >= n + 2) {
					let r = s, c = gy - Dy - 1 - xy;
					t.globalCompositeOperation = "lighter", i.forEach((e, n) => {
						t.drawImage(e.image, r, c, a[n], xy), r += a[n] + 1;
					}), t.globalCompositeOperation = "source-over", n = s + o, this.markerBoxes.push({
						left: s,
						right: s + o,
						marker: e
					});
					continue;
				}
				t.lineWidth = 2, t.beginPath(), t.moveTo(r, gy - 2), t.lineTo(r, 6), t.stroke(), this.markerBoxes.push({
					left: r - 3,
					right: r + 3,
					marker: e
				});
				continue;
			}
			if (e.kind === "report") {
				t.fillStyle = my.report, t.lineWidth = 2, t.beginPath(), t.moveTo(r, 1), t.lineTo(r, 30), t.stroke(), t.beginPath(), t.moveTo(r, 1), t.lineTo(r + 9, 5), t.lineTo(r, 9), t.closePath(), t.fill(), this.markerBoxes.push({
					left: r - 3,
					right: r + 10,
					marker: e
				});
				continue;
			}
			t.lineWidth = 1.5, t.beginPath();
			let i = gy - 8;
			t.moveTo(r, i - 4), t.lineTo(r + 4, i), t.lineTo(r, 14), t.lineTo(r - 4, i), t.closePath(), t.stroke(), this.markerBoxes.push({
				left: r - 5,
				right: r + 5,
				marker: e
			});
		}
		if (this.section) {
			let e = this.x(this.section.start), n = this.x(this.section.end);
			t.fillStyle = "rgba(255, 255, 255, 0.22)", t.fillRect(e, 0, Math.max(2, n - e), 32), t.fillStyle = "#ffe14d", t.fillRect(e - 1, 0, 2, 32), t.fillRect(n - 1, 0, 2, 32);
		}
		if (this.span() < this.total() - .01) {
			let e = vy - 3;
			t.fillStyle = "rgba(255, 255, 255, 0.15)", t.fillRect(0, e, this.width, 2), t.fillStyle = "rgba(255, 255, 255, 0.7)";
			let n = this.view.start / this.total() * this.width;
			t.fillRect(n, e, Math.max(3, this.span() / this.total() * this.width), 2);
		}
		if (this.position !== null) {
			let e = Math.round(this.x(this.position)) + .5;
			t.strokeStyle = "#fff", t.lineWidth = 2, t.beginPath(), t.moveTo(e, 0), t.lineTo(e, 32), t.stroke();
		}
	}
};
//#endregion
export { Lr as END_CARD_SECONDS, wr as HIGHLIGHT_WEIGHTS, ly as HighlightReel, dy as ReelPlayer, or as ReplaySession, ky as TimelineView, yn as chainGameFiles, Sr as defaultReelPlayer, Jr as demoTimeOfServerTime, Gr as drawEndCard, Ir as englishReelText, jr as findHighlightCandidates, Cr as findReelPlayer, fn as httpGameFiles, qr as parseServerHudLog, Nr as pickMatchMvp, Pr as pickPlayerHighlights, xr as reelRoster, Yr as serverHudOverrides, fr as toHighlightInput };
