// node_modules/planck/dist/planck.mjs
/**
* Planck.js v1.4.2
* @license The MIT license
* @copyright Copyright (c) 2025 Erin Catto, Ali Shakiba
*
* Permission is hereby granted, free of charge, to any person obtaining a copy
* of this software and associated documentation files (the "Software"), to deal
* in the Software without restriction, including without limitation the rights
* to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
* copies of the Software, and to permit persons to whom the Software is
* furnished to do so, subject to the following conditions:
*
* The above copyright notice and this permission notice shall be included in all
* copies or substantial portions of the Software.
*
* THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
* IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
* FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
* AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
* LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
* OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
* SOFTWARE.
*/
/*! *****************************************************************************
Copyright (c) Microsoft Corporation.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.
***************************************************************************** */
var extendStatics = function(d2, b2) {
	extendStatics = Object.setPrototypeOf || { __proto__: [] } instanceof Array && function(d3, b3) {
		d3.__proto__ = b3;
	} || function(d3, b3) {
		for (var p in b3) if (Object.prototype.hasOwnProperty.call(b3, p)) d3[p] = b3[p];
	};
	return extendStatics(d2, b2);
};
function __extends(d2, b2) {
	if (typeof b2 !== "function" && b2 !== null) throw new TypeError("Class extends value " + String(b2) + " is not a constructor or null");
	extendStatics(d2, b2);
	function __() {
		this.constructor = d2;
	}
	d2.prototype = b2 === null ? Object.create(b2) : (__.prototype = b2.prototype, new __());
}
var __assign = function() {
	__assign = Object.assign || function __assign2(t) {
		for (var s2, i = 1, n2 = arguments.length; i < n2; i++) {
			s2 = arguments[i];
			for (var p in s2) if (Object.prototype.hasOwnProperty.call(s2, p)) t[p] = s2[p];
		}
		return t;
	};
	return __assign.apply(this, arguments);
};
var options = function(input2, defaults) {
	if (input2 === null || typeof input2 === "undefined") input2 = {};
	var output2 = __assign({}, input2);
	for (var key in defaults) if (defaults.hasOwnProperty(key) && typeof input2[key] === "undefined") output2[key] = defaults[key];
	if (typeof Object.getOwnPropertySymbols === "function") {
		var symbols = Object.getOwnPropertySymbols(defaults);
		for (var i = 0; i < symbols.length; i++) {
			var symbol = symbols[i];
			if (defaults.propertyIsEnumerable(symbol) && typeof input2[symbol] === "undefined") output2[symbol] = defaults[symbol];
		}
	}
	return output2;
};
var math_random = Math.random;
var EPSILON = 1e-9;
var isFinite = Number.isFinite;
function nextPowerOfTwo(x2) {
	x2 |= x2 >> 1;
	x2 |= x2 >> 2;
	x2 |= x2 >> 4;
	x2 |= x2 >> 8;
	x2 |= x2 >> 16;
	return x2 + 1;
}
function isPowerOfTwo(x2) {
	return x2 > 0 && (x2 & x2 - 1) === 0;
}
function mod(num, min, max) {
	if (typeof min === "undefined") {
		max = 1;
		min = 0;
	} else if (typeof max === "undefined") {
		max = min;
		min = 0;
	}
	if (max > min) {
		num = (num - min) % (max - min);
		return num + (num < 0 ? max : min);
	} else {
		num = (num - max) % (min - max);
		return num + (num <= 0 ? min : max);
	}
}
function clamp(num, min, max) {
	if (num < min) return min;
	else if (num > max) return max;
	else return num;
}
function random(min, max) {
	if (typeof min === "undefined") {
		max = 1;
		min = 0;
	} else if (typeof max === "undefined") {
		max = min;
		min = 0;
	}
	return min === max ? min : math_random() * (max - min) + min;
}
var math = Object.create(Math);
math.EPSILON = EPSILON;
math.isFinite = isFinite;
math.nextPowerOfTwo = nextPowerOfTwo;
math.isPowerOfTwo = isPowerOfTwo;
math.mod = mod;
math.clamp = clamp;
math.random = random;
var math_abs$9 = Math.abs;
var math_sqrt$5 = Math.sqrt;
var math_max$8 = Math.max;
var math_min$8 = Math.min;
var Vec2 = function() {
	function Vec22(x2, y) {
		if (!(this instanceof Vec22)) return new Vec22(x2, y);
		if (typeof x2 === "undefined") {
			this.x = 0;
			this.y = 0;
		} else if (typeof x2 === "object") {
			this.x = x2.x;
			this.y = x2.y;
		} else {
			this.x = x2;
			this.y = y;
		}
	}
	Vec22.prototype._serialize = function() {
		return {
			x: this.x,
			y: this.y
		};
	};
	Vec22._deserialize = function(data) {
		var obj = Object.create(Vec22.prototype);
		obj.x = data.x;
		obj.y = data.y;
		return obj;
	};
	Vec22.zero = function() {
		var obj = Object.create(Vec22.prototype);
		obj.x = 0;
		obj.y = 0;
		return obj;
	};
	Vec22.neo = function(x2, y) {
		var obj = Object.create(Vec22.prototype);
		obj.x = x2;
		obj.y = y;
		return obj;
	};
	Vec22.clone = function(v3) {
		return Vec22.neo(v3.x, v3.y);
	};
	Vec22.prototype.toString = function() {
		return JSON.stringify(this);
	};
	Vec22.isValid = function(obj) {
		if (obj === null || typeof obj === "undefined") return false;
		return Number.isFinite(obj.x) && Number.isFinite(obj.y);
	};
	Vec22.assert = function(o) {};
	Vec22.prototype.clone = function() {
		return Vec22.clone(this);
	};
	Vec22.prototype.setZero = function() {
		this.x = 0;
		this.y = 0;
		return this;
	};
	Vec22.prototype.set = function(x2, y) {
		if (typeof x2 === "object") {
			this.x = x2.x;
			this.y = x2.y;
		} else {
			this.x = x2;
			this.y = y;
		}
		return this;
	};
	Vec22.prototype.setNum = function(x2, y) {
		this.x = x2;
		this.y = y;
		return this;
	};
	Vec22.prototype.setVec2 = function(value) {
		this.x = value.x;
		this.y = value.y;
		return this;
	};
	Vec22.prototype.wSet = function(a2, v3, b2, w) {
		if (typeof b2 !== "undefined" || typeof w !== "undefined") return this.setCombine(a2, v3, b2, w);
		else return this.setMul(a2, v3);
	};
	Vec22.prototype.setCombine = function(a2, v3, b2, w) {
		var x2 = a2 * v3.x + b2 * w.x;
		var y = a2 * v3.y + b2 * w.y;
		this.x = x2;
		this.y = y;
		return this;
	};
	Vec22.prototype.setMul = function(a2, v3) {
		var x2 = a2 * v3.x;
		var y = a2 * v3.y;
		this.x = x2;
		this.y = y;
		return this;
	};
	Vec22.prototype.add = function(w) {
		this.x += w.x;
		this.y += w.y;
		return this;
	};
	Vec22.prototype.wAdd = function(a2, v3, b2, w) {
		if (typeof b2 !== "undefined" || typeof w !== "undefined") return this.addCombine(a2, v3, b2, w);
		else return this.addMul(a2, v3);
	};
	Vec22.prototype.addCombine = function(a2, v3, b2, w) {
		var x2 = a2 * v3.x + b2 * w.x;
		var y = a2 * v3.y + b2 * w.y;
		this.x += x2;
		this.y += y;
		return this;
	};
	Vec22.prototype.addMul = function(a2, v3) {
		var x2 = a2 * v3.x;
		var y = a2 * v3.y;
		this.x += x2;
		this.y += y;
		return this;
	};
	Vec22.prototype.wSub = function(a2, v3, b2, w) {
		if (typeof b2 !== "undefined" || typeof w !== "undefined") return this.subCombine(a2, v3, b2, w);
		else return this.subMul(a2, v3);
	};
	Vec22.prototype.subCombine = function(a2, v3, b2, w) {
		var x2 = a2 * v3.x + b2 * w.x;
		var y = a2 * v3.y + b2 * w.y;
		this.x -= x2;
		this.y -= y;
		return this;
	};
	Vec22.prototype.subMul = function(a2, v3) {
		var x2 = a2 * v3.x;
		var y = a2 * v3.y;
		this.x -= x2;
		this.y -= y;
		return this;
	};
	Vec22.prototype.sub = function(w) {
		this.x -= w.x;
		this.y -= w.y;
		return this;
	};
	Vec22.prototype.mul = function(m) {
		this.x *= m;
		this.y *= m;
		return this;
	};
	Vec22.prototype.length = function() {
		return Vec22.lengthOf(this);
	};
	Vec22.prototype.lengthSquared = function() {
		return Vec22.lengthSquared(this);
	};
	Vec22.prototype.normalize = function() {
		var length = this.length();
		if (length < EPSILON) return 0;
		var invLength = 1 / length;
		this.x *= invLength;
		this.y *= invLength;
		return length;
	};
	Vec22.normalize = function(v3) {
		var length = Vec22.lengthOf(v3);
		if (length < EPSILON) return Vec22.zero();
		var invLength = 1 / length;
		return Vec22.neo(v3.x * invLength, v3.y * invLength);
	};
	Vec22.lengthOf = function(v3) {
		return math_sqrt$5(v3.x * v3.x + v3.y * v3.y);
	};
	Vec22.lengthSquared = function(v3) {
		return v3.x * v3.x + v3.y * v3.y;
	};
	Vec22.distance = function(v3, w) {
		var dx = v3.x - w.x;
		var dy = v3.y - w.y;
		return math_sqrt$5(dx * dx + dy * dy);
	};
	Vec22.distanceSquared = function(v3, w) {
		var dx = v3.x - w.x;
		var dy = v3.y - w.y;
		return dx * dx + dy * dy;
	};
	Vec22.areEqual = function(v3, w) {
		return v3 === w || typeof w === "object" && w !== null && v3.x === w.x && v3.y === w.y;
	};
	Vec22.skew = function(v3) {
		return Vec22.neo(-v3.y, v3.x);
	};
	Vec22.dot = function(v3, w) {
		return v3.x * w.x + v3.y * w.y;
	};
	Vec22.cross = function(v3, w) {
		if (typeof w === "number") return Vec22.neo(w * v3.y, -w * v3.x);
		else if (typeof v3 === "number") return Vec22.neo(-v3 * w.y, v3 * w.x);
		else return v3.x * w.y - v3.y * w.x;
	};
	Vec22.crossVec2Vec2 = function(v3, w) {
		return v3.x * w.y - v3.y * w.x;
	};
	Vec22.crossVec2Num = function(v3, w) {
		return Vec22.neo(w * v3.y, -w * v3.x);
	};
	Vec22.crossNumVec2 = function(v3, w) {
		return Vec22.neo(-v3 * w.y, v3 * w.x);
	};
	Vec22.addCross = function(a2, v3, w) {
		if (typeof w === "number") return Vec22.neo(w * v3.y + a2.x, -w * v3.x + a2.y);
		else if (typeof v3 === "number") return Vec22.neo(-v3 * w.y + a2.x, v3 * w.x + a2.y);
	};
	Vec22.addCrossVec2Num = function(a2, v3, w) {
		return Vec22.neo(w * v3.y + a2.x, -w * v3.x + a2.y);
	};
	Vec22.addCrossNumVec2 = function(a2, v3, w) {
		return Vec22.neo(-v3 * w.y + a2.x, v3 * w.x + a2.y);
	};
	Vec22.add = function(v3, w) {
		return Vec22.neo(v3.x + w.x, v3.y + w.y);
	};
	Vec22.wAdd = function(a2, v3, b2, w) {
		if (typeof b2 !== "undefined" || typeof w !== "undefined") return Vec22.combine(a2, v3, b2, w);
		else return Vec22.mulNumVec2(a2, v3);
	};
	Vec22.combine = function(a2, v3, b2, w) {
		return Vec22.zero().setCombine(a2, v3, b2, w);
	};
	Vec22.sub = function(v3, w) {
		return Vec22.neo(v3.x - w.x, v3.y - w.y);
	};
	Vec22.mul = function(a2, b2) {
		if (typeof a2 === "object") return Vec22.neo(a2.x * b2, a2.y * b2);
		else if (typeof b2 === "object") return Vec22.neo(a2 * b2.x, a2 * b2.y);
	};
	Vec22.mulVec2Num = function(a2, b2) {
		return Vec22.neo(a2.x * b2, a2.y * b2);
	};
	Vec22.mulNumVec2 = function(a2, b2) {
		return Vec22.neo(a2 * b2.x, a2 * b2.y);
	};
	Vec22.prototype.neg = function() {
		this.x = -this.x;
		this.y = -this.y;
		return this;
	};
	Vec22.neg = function(v3) {
		return Vec22.neo(-v3.x, -v3.y);
	};
	Vec22.abs = function(v3) {
		return Vec22.neo(math_abs$9(v3.x), math_abs$9(v3.y));
	};
	Vec22.mid = function(v3, w) {
		return Vec22.neo((v3.x + w.x) * .5, (v3.y + w.y) * .5);
	};
	Vec22.upper = function(v3, w) {
		return Vec22.neo(math_max$8(v3.x, w.x), math_max$8(v3.y, w.y));
	};
	Vec22.lower = function(v3, w) {
		return Vec22.neo(math_min$8(v3.x, w.x), math_min$8(v3.y, w.y));
	};
	Vec22.prototype.clamp = function(max) {
		var lengthSqr = this.x * this.x + this.y * this.y;
		if (lengthSqr > max * max) {
			var scale = max / math_sqrt$5(lengthSqr);
			this.x *= scale;
			this.y *= scale;
		}
		return this;
	};
	Vec22.clamp = function(v3, max) {
		var r = Vec22.neo(v3.x, v3.y);
		r.clamp(max);
		return r;
	};
	Vec22.clampVec2 = function(v3, min, max) {
		return {
			x: clamp(v3.x, min === null || min === void 0 ? void 0 : min.x, max === null || max === void 0 ? void 0 : max.x),
			y: clamp(v3.y, min === null || min === void 0 ? void 0 : min.y, max === null || max === void 0 ? void 0 : max.y)
		};
	};
	Vec22.scaleFn = function(x2, y) {
		return function(v3) {
			return Vec22.neo(v3.x * x2, v3.y * y);
		};
	};
	Vec22.translateFn = function(x2, y) {
		return function(v3) {
			return Vec22.neo(v3.x + x2, v3.y + y);
		};
	};
	return Vec22;
}();
var math_max$7 = Math.max;
var math_min$7 = Math.min;
var AABB = function() {
	function AABB2(lower, upper) {
		if (!(this instanceof AABB2)) return new AABB2(lower, upper);
		this.lowerBound = Vec2.zero();
		this.upperBound = Vec2.zero();
		if (typeof lower === "object") this.lowerBound.setVec2(lower);
		if (typeof upper === "object") this.upperBound.setVec2(upper);
		else if (typeof lower === "object") this.upperBound.setVec2(lower);
	}
	AABB2.prototype.isValid = function() {
		return AABB2.isValid(this);
	};
	AABB2.isValid = function(obj) {
		if (obj === null || typeof obj === "undefined") return false;
		return Vec2.isValid(obj.lowerBound) && Vec2.isValid(obj.upperBound) && Vec2.sub(obj.upperBound, obj.lowerBound).lengthSquared() >= 0;
	};
	AABB2.assert = function(o) {};
	AABB2.prototype.getCenter = function() {
		return Vec2.neo((this.lowerBound.x + this.upperBound.x) * .5, (this.lowerBound.y + this.upperBound.y) * .5);
	};
	AABB2.prototype.getExtents = function() {
		return Vec2.neo((this.upperBound.x - this.lowerBound.x) * .5, (this.upperBound.y - this.lowerBound.y) * .5);
	};
	AABB2.prototype.getPerimeter = function() {
		return 2 * (this.upperBound.x - this.lowerBound.x + this.upperBound.y - this.lowerBound.y);
	};
	AABB2.prototype.combine = function(a2, b2) {
		b2 = b2 || this;
		var lowerA = a2.lowerBound;
		var upperA = a2.upperBound;
		var lowerB = b2.lowerBound;
		var upperB = b2.upperBound;
		var lowerX = math_min$7(lowerA.x, lowerB.x);
		var lowerY = math_min$7(lowerA.y, lowerB.y);
		var upperX = math_max$7(upperB.x, upperA.x);
		var upperY = math_max$7(upperB.y, upperA.y);
		this.lowerBound.setNum(lowerX, lowerY);
		this.upperBound.setNum(upperX, upperY);
	};
	AABB2.prototype.combinePoints = function(a2, b2) {
		this.lowerBound.setNum(math_min$7(a2.x, b2.x), math_min$7(a2.y, b2.y));
		this.upperBound.setNum(math_max$7(a2.x, b2.x), math_max$7(a2.y, b2.y));
	};
	AABB2.prototype.set = function(aabb) {
		this.lowerBound.setNum(aabb.lowerBound.x, aabb.lowerBound.y);
		this.upperBound.setNum(aabb.upperBound.x, aabb.upperBound.y);
	};
	AABB2.prototype.contains = function(aabb) {
		var result = true;
		result = result && this.lowerBound.x <= aabb.lowerBound.x;
		result = result && this.lowerBound.y <= aabb.lowerBound.y;
		result = result && aabb.upperBound.x <= this.upperBound.x;
		result = result && aabb.upperBound.y <= this.upperBound.y;
		return result;
	};
	AABB2.prototype.extend = function(value) {
		AABB2.extend(this, value);
		return this;
	};
	AABB2.extend = function(out, value) {
		out.lowerBound.x -= value;
		out.lowerBound.y -= value;
		out.upperBound.x += value;
		out.upperBound.y += value;
		return out;
	};
	AABB2.testOverlap = function(a2, b2) {
		var d1x = b2.lowerBound.x - a2.upperBound.x;
		var d2x = a2.lowerBound.x - b2.upperBound.x;
		var d1y = b2.lowerBound.y - a2.upperBound.y;
		var d2y = a2.lowerBound.y - b2.upperBound.y;
		if (d1x > 0 || d1y > 0 || d2x > 0 || d2y > 0) return false;
		return true;
	};
	AABB2.areEqual = function(a2, b2) {
		return Vec2.areEqual(a2.lowerBound, b2.lowerBound) && Vec2.areEqual(a2.upperBound, b2.upperBound);
	};
	AABB2.diff = function(a2, b2) {
		var wD = math_max$7(0, math_min$7(a2.upperBound.x, b2.upperBound.x) - math_max$7(b2.lowerBound.x, a2.lowerBound.x));
		var hD = math_max$7(0, math_min$7(a2.upperBound.y, b2.upperBound.y) - math_max$7(b2.lowerBound.y, a2.lowerBound.y));
		var wA = a2.upperBound.x - a2.lowerBound.x;
		var hA = a2.upperBound.y - a2.lowerBound.y;
		var wB = b2.upperBound.x - b2.lowerBound.x;
		var hB = b2.upperBound.y - b2.lowerBound.y;
		return wA * hA + wB * hB - wD * hD;
	};
	AABB2.prototype.rayCast = function(output2, input2) {
		var tmin = -1e400;
		var tmax = 1e400;
		var p = input2.p1;
		var d2 = Vec2.sub(input2.p2, input2.p1);
		var absD = Vec2.abs(d2);
		var normal3 = Vec2.zero();
		if (absD.x < EPSILON) {
			if (p.x < this.lowerBound.x || this.upperBound.x < p.x) return false;
		} else {
			var inv_d = 1 / d2.x;
			var t1 = (this.lowerBound.x - p.x) * inv_d;
			var t2 = (this.upperBound.x - p.x) * inv_d;
			var s2 = -1;
			if (t1 > t2) {
				var temp3 = t1;
				t1 = t2;
				t2 = temp3;
				s2 = 1;
			}
			if (t1 > tmin) {
				normal3.setZero();
				normal3.x = s2;
				tmin = t1;
			}
			tmax = math_min$7(tmax, t2);
			if (tmin > tmax) return false;
		}
		if (absD.y < EPSILON) {
			if (p.y < this.lowerBound.y || this.upperBound.y < p.y) return false;
		} else {
			var inv_d = 1 / d2.y;
			var t1 = (this.lowerBound.y - p.y) * inv_d;
			var t2 = (this.upperBound.y - p.y) * inv_d;
			var s2 = -1;
			if (t1 > t2) {
				var temp3 = t1;
				t1 = t2;
				t2 = temp3;
				s2 = 1;
			}
			if (t1 > tmin) {
				normal3.setZero();
				normal3.y = s2;
				tmin = t1;
			}
			tmax = math_min$7(tmax, t2);
			if (tmin > tmax) return false;
		}
		if (tmin < 0 || input2.maxFraction < tmin) return false;
		output2.fraction = tmin;
		output2.normal = normal3;
		return true;
	};
	AABB2.prototype.toString = function() {
		return JSON.stringify(this);
	};
	AABB2.combinePoints = function(out, a2, b2) {
		out.lowerBound.x = math_min$7(a2.x, b2.x);
		out.lowerBound.y = math_min$7(a2.y, b2.y);
		out.upperBound.x = math_max$7(a2.x, b2.x);
		out.upperBound.y = math_max$7(a2.y, b2.y);
		return out;
	};
	AABB2.combinedPerimeter = function(a2, b2) {
		var lx = math_min$7(a2.lowerBound.x, b2.lowerBound.x);
		var ly = math_min$7(a2.lowerBound.y, b2.lowerBound.y);
		var ux = math_max$7(a2.upperBound.x, b2.upperBound.x);
		var uy = math_max$7(a2.upperBound.y, b2.upperBound.y);
		return 2 * (ux - lx + uy - ly);
	};
	return AABB2;
}();
var math_PI$6 = Math.PI;
var Settings = function() {
	function Settings2() {}
	Object.defineProperty(Settings2, "polygonRadius", {
		/**
		* The radius of the polygon/edge shape skin. This should not be modified.
		* Making this smaller means polygons will have an insufficient buffer for
		* continuous collision. Making it larger may create artifacts for vertex
		* collision.
		*/
		get: function() {
			return 2 * Settings2.linearSlop;
		},
		enumerable: false,
		configurable: true
	});
	Settings2.lengthUnitsPerMeter = 1;
	Settings2.maxManifoldPoints = 2;
	Settings2.maxPolygonVertices = 12;
	Settings2.aabbExtension = .1;
	Settings2.aabbMultiplier = 2;
	Settings2.linearSlop = .005;
	Settings2.angularSlop = 2 / 180 * math_PI$6;
	Settings2.maxSubSteps = 8;
	Settings2.maxTOIContacts = 32;
	Settings2.maxTOIIterations = 20;
	Settings2.maxDistanceIterations = 20;
	Settings2.velocityThreshold = 1;
	Settings2.maxLinearCorrection = .2;
	Settings2.maxAngularCorrection = 8 / 180 * math_PI$6;
	Settings2.maxTranslation = 2;
	Settings2.maxRotation = .5 * math_PI$6;
	Settings2.baumgarte = .2;
	Settings2.toiBaugarte = .75;
	Settings2.timeToSleep = .5;
	Settings2.linearSleepTolerance = .01;
	Settings2.angularSleepTolerance = 2 / 180 * math_PI$6;
	return Settings2;
}();
var SettingsInternal = function() {
	function SettingsInternal2() {}
	Object.defineProperty(SettingsInternal2, "maxManifoldPoints", {
		get: function() {
			return Settings.maxManifoldPoints;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "maxPolygonVertices", {
		get: function() {
			return Settings.maxPolygonVertices;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "aabbExtension", {
		get: function() {
			return Settings.aabbExtension * Settings.lengthUnitsPerMeter;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "aabbMultiplier", {
		get: function() {
			return Settings.aabbMultiplier;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "linearSlop", {
		get: function() {
			return Settings.linearSlop * Settings.lengthUnitsPerMeter;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "linearSlopSquared", {
		get: function() {
			return Settings.linearSlop * Settings.lengthUnitsPerMeter * Settings.linearSlop * Settings.lengthUnitsPerMeter;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "angularSlop", {
		get: function() {
			return Settings.angularSlop;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "polygonRadius", {
		get: function() {
			return 2 * Settings.linearSlop;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "maxSubSteps", {
		get: function() {
			return Settings.maxSubSteps;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "maxTOIContacts", {
		get: function() {
			return Settings.maxTOIContacts;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "maxTOIIterations", {
		get: function() {
			return Settings.maxTOIIterations;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "maxDistanceIterations", {
		get: function() {
			return Settings.maxDistanceIterations;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "velocityThreshold", {
		get: function() {
			return Settings.velocityThreshold * Settings.lengthUnitsPerMeter;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "maxLinearCorrection", {
		get: function() {
			return Settings.maxLinearCorrection * Settings.lengthUnitsPerMeter;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "maxAngularCorrection", {
		get: function() {
			return Settings.maxAngularCorrection;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "maxTranslation", {
		get: function() {
			return Settings.maxTranslation * Settings.lengthUnitsPerMeter;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "maxTranslationSquared", {
		get: function() {
			return Settings.maxTranslation * Settings.lengthUnitsPerMeter * Settings.maxTranslation * Settings.lengthUnitsPerMeter;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "maxRotation", {
		get: function() {
			return Settings.maxRotation;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "maxRotationSquared", {
		get: function() {
			return Settings.maxRotation * Settings.maxRotation;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "baumgarte", {
		get: function() {
			return Settings.baumgarte;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "toiBaugarte", {
		get: function() {
			return Settings.toiBaugarte;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "timeToSleep", {
		get: function() {
			return Settings.timeToSleep;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "linearSleepTolerance", {
		get: function() {
			return Settings.linearSleepTolerance * Settings.lengthUnitsPerMeter;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "linearSleepToleranceSqr", {
		get: function() {
			return Settings.linearSleepTolerance * Settings.lengthUnitsPerMeter * Settings.linearSleepTolerance * Settings.lengthUnitsPerMeter;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "angularSleepTolerance", {
		get: function() {
			return Settings.angularSleepTolerance;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(SettingsInternal2, "angularSleepToleranceSqr", {
		get: function() {
			return Settings.angularSleepTolerance * Settings.angularSleepTolerance;
		},
		enumerable: false,
		configurable: true
	});
	return SettingsInternal2;
}();
var Pool = function() {
	function Pool2(opts) {
		this._list = [];
		this._max = 1e400;
		this._hasCreateFn = false;
		this._createCount = 0;
		this._hasAllocateFn = false;
		this._allocateCount = 0;
		this._hasReleaseFn = false;
		this._releaseCount = 0;
		this._hasDisposeFn = false;
		this._disposeCount = 0;
		this._list = [];
		this._max = opts.max || this._max;
		this._createFn = opts.create;
		this._hasCreateFn = typeof this._createFn === "function";
		this._allocateFn = opts.allocate;
		this._hasAllocateFn = typeof this._allocateFn === "function";
		this._releaseFn = opts.release;
		this._hasReleaseFn = typeof this._releaseFn === "function";
		this._disposeFn = opts.dispose;
		this._hasDisposeFn = typeof this._disposeFn === "function";
	}
	Pool2.prototype.max = function(n2) {
		if (typeof n2 === "number") {
			this._max = n2;
			return this;
		}
		return this._max;
	};
	Pool2.prototype.size = function() {
		return this._list.length;
	};
	Pool2.prototype.allocate = function() {
		var item;
		if (this._list.length > 0) item = this._list.shift();
		else {
			this._createCount++;
			if (this._hasCreateFn) item = this._createFn();
			else item = {};
		}
		this._allocateCount++;
		if (this._hasAllocateFn) this._allocateFn(item);
		return item;
	};
	Pool2.prototype.release = function(item) {
		if (this._list.length < this._max) {
			this._releaseCount++;
			if (this._hasReleaseFn) this._releaseFn(item);
			this._list.push(item);
		} else {
			this._disposeCount++;
			if (this._hasDisposeFn) item = this._disposeFn(item);
		}
	};
	Pool2.prototype.toString = function() {
		return " +" + this._createCount + " >" + this._allocateCount + " <" + this._releaseCount + " -" + this._disposeCount + " =" + this._list.length + "/" + this._max;
	};
	return Pool2;
}();
var math_abs$8 = Math.abs;
var math_max$6 = Math.max;
var TreeNode = function() {
	function TreeNode2(id) {
		this.aabb = new AABB();
		this.userData = null;
		this.parent = null;
		this.child1 = null;
		this.child2 = null;
		this.height = -1;
		this.id = id;
	}
	TreeNode2.prototype.toString = function() {
		return this.id + ": " + this.userData;
	};
	TreeNode2.prototype.isLeaf = function() {
		return this.child1 == null;
	};
	return TreeNode2;
}();
var poolTreeNode = new Pool({
	create: function() {
		return new TreeNode();
	},
	release: function(node) {
		node.userData = null;
		node.parent = null;
		node.child1 = null;
		node.child2 = null;
		node.height = -1;
		node.id = void 0;
	}
});
var DynamicTree = function() {
	function DynamicTree2() {
		this.inputPool = new Pool({
			create: function() {
				return {};
			},
			release: function(stack) {}
		});
		this.stackPool = new Pool({
			create: function() {
				return [];
			},
			release: function(stack) {
				stack.length = 0;
			}
		});
		this.iteratorPool = new Pool({
			create: function() {
				return new Iterator();
			},
			release: function(iterator) {
				iterator.close();
			}
		});
		this.m_root = null;
		this.m_nodes = {};
		this.m_lastProxyId = 0;
	}
	DynamicTree2.prototype.getUserData = function(id) {
		return this.m_nodes[id].userData;
	};
	DynamicTree2.prototype.getFatAABB = function(id) {
		return this.m_nodes[id].aabb;
	};
	DynamicTree2.prototype.allocateNode = function() {
		var node = poolTreeNode.allocate();
		node.id = ++this.m_lastProxyId;
		this.m_nodes[node.id] = node;
		return node;
	};
	DynamicTree2.prototype.freeNode = function(node) {
		delete this.m_nodes[node.id];
		poolTreeNode.release(node);
	};
	DynamicTree2.prototype.createProxy = function(aabb, userData) {
		var node = this.allocateNode();
		node.aabb.set(aabb);
		AABB.extend(node.aabb, SettingsInternal.aabbExtension);
		node.userData = userData;
		node.height = 0;
		this.insertLeaf(node);
		return node.id;
	};
	DynamicTree2.prototype.destroyProxy = function(id) {
		var node = this.m_nodes[id];
		this.removeLeaf(node);
		this.freeNode(node);
	};
	DynamicTree2.prototype.moveProxy = function(id, aabb, d2) {
		var node = this.m_nodes[id];
		if (node.aabb.contains(aabb)) return false;
		this.removeLeaf(node);
		node.aabb.set(aabb);
		aabb = node.aabb;
		AABB.extend(aabb, SettingsInternal.aabbExtension);
		if (d2.x < 0) aabb.lowerBound.x += d2.x * SettingsInternal.aabbMultiplier;
		else aabb.upperBound.x += d2.x * SettingsInternal.aabbMultiplier;
		if (d2.y < 0) aabb.lowerBound.y += d2.y * SettingsInternal.aabbMultiplier;
		else aabb.upperBound.y += d2.y * SettingsInternal.aabbMultiplier;
		this.insertLeaf(node);
		return true;
	};
	DynamicTree2.prototype.insertLeaf = function(leaf) {
		if (this.m_root == null) {
			this.m_root = leaf;
			this.m_root.parent = null;
			return;
		}
		var leafAABB = leaf.aabb;
		var index = this.m_root;
		while (!index.isLeaf()) {
			var child1 = index.child1;
			var child2 = index.child2;
			var area = index.aabb.getPerimeter();
			var combinedArea = AABB.combinedPerimeter(index.aabb, leafAABB);
			var cost = 2 * combinedArea;
			var inheritanceCost = 2 * (combinedArea - area);
			var cost1 = AABB.combinedPerimeter(leafAABB, child1.aabb) + inheritanceCost;
			if (!child1.isLeaf()) {
				var oldArea = child1.aabb.getPerimeter();
				cost1 -= oldArea;
			}
			var cost2 = AABB.combinedPerimeter(leafAABB, child2.aabb) + inheritanceCost;
			if (!child2.isLeaf()) {
				var oldArea = child2.aabb.getPerimeter();
				cost2 -= oldArea;
			}
			if (cost < cost1 && cost < cost2) break;
			if (cost1 < cost2) index = child1;
			else index = child2;
		}
		var sibling = index;
		var oldParent = sibling.parent;
		var newParent = this.allocateNode();
		newParent.parent = oldParent;
		newParent.userData = null;
		newParent.aabb.combine(leafAABB, sibling.aabb);
		newParent.height = sibling.height + 1;
		if (oldParent != null) {
			if (oldParent.child1 === sibling) oldParent.child1 = newParent;
			else oldParent.child2 = newParent;
			newParent.child1 = sibling;
			newParent.child2 = leaf;
			sibling.parent = newParent;
			leaf.parent = newParent;
		} else {
			newParent.child1 = sibling;
			newParent.child2 = leaf;
			sibling.parent = newParent;
			leaf.parent = newParent;
			this.m_root = newParent;
		}
		index = leaf.parent;
		while (index != null) {
			index = this.balance(index);
			var child1 = index.child1;
			var child2 = index.child2;
			index.height = 1 + math_max$6(child1.height, child2.height);
			index.aabb.combine(child1.aabb, child2.aabb);
			index = index.parent;
		}
	};
	DynamicTree2.prototype.removeLeaf = function(leaf) {
		if (leaf === this.m_root) {
			this.m_root = null;
			return;
		}
		var parent = leaf.parent;
		var grandParent = parent.parent;
		var sibling;
		if (parent.child1 === leaf) sibling = parent.child2;
		else sibling = parent.child1;
		if (grandParent != null) {
			if (grandParent.child1 === parent) grandParent.child1 = sibling;
			else grandParent.child2 = sibling;
			sibling.parent = grandParent;
			this.freeNode(parent);
			var index = grandParent;
			while (index != null) {
				index = this.balance(index);
				var child1 = index.child1;
				var child2 = index.child2;
				index.aabb.combine(child1.aabb, child2.aabb);
				index.height = 1 + math_max$6(child1.height, child2.height);
				index = index.parent;
			}
		} else {
			this.m_root = sibling;
			sibling.parent = null;
			this.freeNode(parent);
		}
	};
	DynamicTree2.prototype.balance = function(iA) {
		var A = iA;
		if (A.isLeaf() || A.height < 2) return iA;
		var B = A.child1;
		var C = A.child2;
		var balance = C.height - B.height;
		if (balance > 1) {
			var F = C.child1;
			var G = C.child2;
			C.child1 = A;
			C.parent = A.parent;
			A.parent = C;
			if (C.parent != null) {
				if (C.parent.child1 === iA) C.parent.child1 = C;
				else C.parent.child2 = C;
			} else this.m_root = C;
			if (F.height > G.height) {
				C.child2 = F;
				A.child2 = G;
				G.parent = A;
				A.aabb.combine(B.aabb, G.aabb);
				C.aabb.combine(A.aabb, F.aabb);
				A.height = 1 + math_max$6(B.height, G.height);
				C.height = 1 + math_max$6(A.height, F.height);
			} else {
				C.child2 = G;
				A.child2 = F;
				F.parent = A;
				A.aabb.combine(B.aabb, F.aabb);
				C.aabb.combine(A.aabb, G.aabb);
				A.height = 1 + math_max$6(B.height, F.height);
				C.height = 1 + math_max$6(A.height, G.height);
			}
			return C;
		}
		if (balance < -1) {
			var D = B.child1;
			var E = B.child2;
			B.child1 = A;
			B.parent = A.parent;
			A.parent = B;
			if (B.parent != null) {
				if (B.parent.child1 === A) B.parent.child1 = B;
				else B.parent.child2 = B;
			} else this.m_root = B;
			if (D.height > E.height) {
				B.child2 = D;
				A.child1 = E;
				E.parent = A;
				A.aabb.combine(C.aabb, E.aabb);
				B.aabb.combine(A.aabb, D.aabb);
				A.height = 1 + math_max$6(C.height, E.height);
				B.height = 1 + math_max$6(A.height, D.height);
			} else {
				B.child2 = E;
				A.child1 = D;
				D.parent = A;
				A.aabb.combine(C.aabb, D.aabb);
				B.aabb.combine(A.aabb, E.aabb);
				A.height = 1 + math_max$6(C.height, D.height);
				B.height = 1 + math_max$6(A.height, E.height);
			}
			return B;
		}
		return A;
	};
	DynamicTree2.prototype.getHeight = function() {
		if (this.m_root == null) return 0;
		return this.m_root.height;
	};
	DynamicTree2.prototype.getAreaRatio = function() {
		if (this.m_root == null) return 0;
		var rootArea = this.m_root.aabb.getPerimeter();
		var totalArea = 0;
		var node;
		var it = this.iteratorPool.allocate().preorder(this.m_root);
		while (node = it.next()) {
			if (node.height < 0) continue;
			totalArea += node.aabb.getPerimeter();
		}
		this.iteratorPool.release(it);
		return totalArea / rootArea;
	};
	DynamicTree2.prototype.computeHeight = function(id) {
		var node;
		if (typeof id !== "undefined") node = this.m_nodes[id];
		else node = this.m_root;
		if (node.isLeaf()) return 0;
		return 1 + math_max$6(this.computeHeight(node.child1.id), this.computeHeight(node.child2.id));
	};
	DynamicTree2.prototype.validateStructure = function(node) {
		if (node == null) return;
		this.m_root;
		var child1 = node.child1;
		var child2 = node.child2;
		if (node.isLeaf()) return;
		this.validateStructure(child1);
		this.validateStructure(child2);
	};
	DynamicTree2.prototype.validateMetrics = function(node) {
		if (node == null) return;
		var child1 = node.child1;
		var child2 = node.child2;
		if (node.isLeaf()) return;
		this.validateMetrics(child1);
		this.validateMetrics(child2);
	};
	DynamicTree2.prototype.validate = function() {};
	DynamicTree2.prototype.getMaxBalance = function() {
		var maxBalance = 0;
		var node;
		var it = this.iteratorPool.allocate().preorder(this.m_root);
		while (node = it.next()) {
			if (node.height <= 1) continue;
			var balance = math_abs$8(node.child2.height - node.child1.height);
			maxBalance = math_max$6(maxBalance, balance);
		}
		this.iteratorPool.release(it);
		return maxBalance;
	};
	DynamicTree2.prototype.rebuildBottomUp = function() {
		var nodes = [];
		var count = 0;
		var node;
		var it = this.iteratorPool.allocate().preorder(this.m_root);
		while (node = it.next()) {
			if (node.height < 0) continue;
			if (node.isLeaf()) {
				node.parent = null;
				nodes[count] = node;
				++count;
			} else this.freeNode(node);
		}
		this.iteratorPool.release(it);
		while (count > 1) {
			var minCost = 1e400;
			var iMin = -1;
			var jMin = -1;
			for (var i = 0; i < count; ++i) {
				var aabbi = nodes[i].aabb;
				for (var j = i + 1; j < count; ++j) {
					var aabbj = nodes[j].aabb;
					var cost = AABB.combinedPerimeter(aabbi, aabbj);
					if (cost < minCost) {
						iMin = i;
						jMin = j;
						minCost = cost;
					}
				}
			}
			var child1 = nodes[iMin];
			var child2 = nodes[jMin];
			var parent_1 = this.allocateNode();
			parent_1.child1 = child1;
			parent_1.child2 = child2;
			parent_1.height = 1 + math_max$6(child1.height, child2.height);
			parent_1.aabb.combine(child1.aabb, child2.aabb);
			parent_1.parent = null;
			child1.parent = parent_1;
			child2.parent = parent_1;
			nodes[jMin] = nodes[count - 1];
			nodes[iMin] = parent_1;
			--count;
		}
		this.m_root = nodes[0];
	};
	DynamicTree2.prototype.shiftOrigin = function(newOrigin) {
		var node;
		var it = this.iteratorPool.allocate().preorder(this.m_root);
		while (node = it.next()) {
			var aabb = node.aabb;
			aabb.lowerBound.x -= newOrigin.x;
			aabb.lowerBound.y -= newOrigin.y;
			aabb.upperBound.x -= newOrigin.x;
			aabb.upperBound.y -= newOrigin.y;
		}
		this.iteratorPool.release(it);
	};
	DynamicTree2.prototype.query = function(aabb, queryCallback) {
		var stack = this.stackPool.allocate();
		stack.push(this.m_root);
		while (stack.length > 0) {
			var node = stack.pop();
			if (node == null) continue;
			if (AABB.testOverlap(node.aabb, aabb)) {
				if (node.isLeaf()) {
					if (queryCallback(node.id) === false) return;
				} else {
					stack.push(node.child1);
					stack.push(node.child2);
				}
			}
		}
		this.stackPool.release(stack);
	};
	DynamicTree2.prototype.rayCast = function(input2, rayCastCallback) {
		var p1 = input2.p1;
		var p2 = input2.p2;
		var r = Vec2.sub(p2, p1);
		r.normalize();
		var v3 = Vec2.crossNumVec2(1, r);
		var abs_v = Vec2.abs(v3);
		var maxFraction = input2.maxFraction;
		var segmentAABB = new AABB();
		var t = Vec2.combine(1 - maxFraction, p1, maxFraction, p2);
		segmentAABB.combinePoints(p1, t);
		var stack = this.stackPool.allocate();
		var subInput = this.inputPool.allocate();
		stack.push(this.m_root);
		while (stack.length > 0) {
			var node = stack.pop();
			if (node == null) continue;
			if (AABB.testOverlap(node.aabb, segmentAABB) === false) continue;
			var c2 = node.aabb.getCenter();
			var h = node.aabb.getExtents();
			if (math_abs$8(Vec2.dot(v3, Vec2.sub(p1, c2))) - Vec2.dot(abs_v, h) > 0) continue;
			if (node.isLeaf()) {
				subInput.p1 = Vec2.clone(input2.p1);
				subInput.p2 = Vec2.clone(input2.p2);
				subInput.maxFraction = maxFraction;
				var value = rayCastCallback(subInput, node.id);
				if (value === 0) break;
				else if (value > 0) {
					maxFraction = value;
					t = Vec2.combine(1 - maxFraction, p1, maxFraction, p2);
					segmentAABB.combinePoints(p1, t);
				}
			} else {
				stack.push(node.child1);
				stack.push(node.child2);
			}
		}
		this.stackPool.release(stack);
		this.inputPool.release(subInput);
	};
	return DynamicTree2;
}();
var Iterator = function() {
	function Iterator2() {
		this.parents = [];
		this.states = [];
	}
	Iterator2.prototype.preorder = function(root) {
		this.parents.length = 0;
		this.parents.push(root);
		this.states.length = 0;
		this.states.push(0);
		return this;
	};
	Iterator2.prototype.next = function() {
		while (this.parents.length > 0) {
			var i = this.parents.length - 1;
			var node = this.parents[i];
			if (this.states[i] === 0) {
				this.states[i] = 1;
				return node;
			}
			if (this.states[i] === 1) {
				this.states[i] = 2;
				if (node.child1) {
					this.parents.push(node.child1);
					this.states.push(1);
					return node.child1;
				}
			}
			if (this.states[i] === 2) {
				this.states[i] = 3;
				if (node.child2) {
					this.parents.push(node.child2);
					this.states.push(1);
					return node.child2;
				}
			}
			this.parents.pop();
			this.states.pop();
		}
	};
	Iterator2.prototype.close = function() {
		this.parents.length = 0;
	};
	return Iterator2;
}();
var math_max$5 = Math.max;
var math_min$6 = Math.min;
var BroadPhase = function() {
	function BroadPhase2() {
		var _this = this;
		this.m_tree = new DynamicTree();
		this.m_moveBuffer = [];
		this.query = function(aabb, queryCallback) {
			_this.m_tree.query(aabb, queryCallback);
		};
		this.queryCallback = function(proxyId) {
			if (proxyId === _this.m_queryProxyId) return true;
			var proxyIdA = math_min$6(proxyId, _this.m_queryProxyId);
			var proxyIdB = math_max$5(proxyId, _this.m_queryProxyId);
			var userDataA = _this.m_tree.getUserData(proxyIdA);
			var userDataB = _this.m_tree.getUserData(proxyIdB);
			_this.m_callback(userDataA, userDataB);
			return true;
		};
	}
	BroadPhase2.prototype.getUserData = function(proxyId) {
		return this.m_tree.getUserData(proxyId);
	};
	BroadPhase2.prototype.testOverlap = function(proxyIdA, proxyIdB) {
		var aabbA = this.m_tree.getFatAABB(proxyIdA);
		var aabbB = this.m_tree.getFatAABB(proxyIdB);
		return AABB.testOverlap(aabbA, aabbB);
	};
	BroadPhase2.prototype.getFatAABB = function(proxyId) {
		return this.m_tree.getFatAABB(proxyId);
	};
	BroadPhase2.prototype.getProxyCount = function() {
		return this.m_moveBuffer.length;
	};
	BroadPhase2.prototype.getTreeHeight = function() {
		return this.m_tree.getHeight();
	};
	BroadPhase2.prototype.getTreeBalance = function() {
		return this.m_tree.getMaxBalance();
	};
	BroadPhase2.prototype.getTreeQuality = function() {
		return this.m_tree.getAreaRatio();
	};
	BroadPhase2.prototype.rayCast = function(input2, rayCastCallback) {
		this.m_tree.rayCast(input2, rayCastCallback);
	};
	BroadPhase2.prototype.shiftOrigin = function(newOrigin) {
		this.m_tree.shiftOrigin(newOrigin);
	};
	BroadPhase2.prototype.createProxy = function(aabb, userData) {
		var proxyId = this.m_tree.createProxy(aabb, userData);
		this.bufferMove(proxyId);
		return proxyId;
	};
	BroadPhase2.prototype.destroyProxy = function(proxyId) {
		this.unbufferMove(proxyId);
		this.m_tree.destroyProxy(proxyId);
	};
	BroadPhase2.prototype.moveProxy = function(proxyId, aabb, displacement2) {
		if (this.m_tree.moveProxy(proxyId, aabb, displacement2)) this.bufferMove(proxyId);
	};
	BroadPhase2.prototype.touchProxy = function(proxyId) {
		this.bufferMove(proxyId);
	};
	BroadPhase2.prototype.bufferMove = function(proxyId) {
		this.m_moveBuffer.push(proxyId);
	};
	BroadPhase2.prototype.unbufferMove = function(proxyId) {
		for (var i = 0; i < this.m_moveBuffer.length; ++i) if (this.m_moveBuffer[i] === proxyId) this.m_moveBuffer[i] = null;
	};
	BroadPhase2.prototype.updatePairs = function(addPairCallback) {
		this.m_callback = addPairCallback;
		while (this.m_moveBuffer.length > 0) {
			this.m_queryProxyId = this.m_moveBuffer.pop();
			if (this.m_queryProxyId === null) continue;
			var fatAABB = this.m_tree.getFatAABB(this.m_queryProxyId);
			this.m_tree.query(fatAABB, this.queryCallback);
		}
	};
	return BroadPhase2;
}();
var math_sin$2 = Math.sin;
var math_cos$2 = Math.cos;
var math_sqrt$4 = Math.sqrt;
function vec2(x2, y) {
	return {
		x: x2,
		y
	};
}
function rotation(angle) {
	return {
		s: math_sin$2(angle),
		c: math_cos$2(angle)
	};
}
function setVec2(out, x2, y) {
	out.x = x2;
	out.y = y;
	return out;
}
function copyVec2(out, w) {
	out.x = w.x;
	out.y = w.y;
	return out;
}
function zeroVec2(out) {
	out.x = 0;
	out.y = 0;
	return out;
}
function negVec2(out) {
	out.x = -out.x;
	out.y = -out.y;
	return out;
}
function plusVec2(out, w) {
	out.x += w.x;
	out.y += w.y;
	return out;
}
function addVec2(out, v3, w) {
	out.x = v3.x + w.x;
	out.y = v3.x + w.y;
	return out;
}
function minusVec2(out, w) {
	out.x -= w.x;
	out.y -= w.y;
	return out;
}
function subVec2(out, v3, w) {
	out.x = v3.x - w.x;
	out.y = v3.y - w.y;
	return out;
}
function mulVec2(out, m) {
	out.x *= m;
	out.y *= m;
	return out;
}
function scaleVec2(out, m, w) {
	out.x = m * w.x;
	out.y = m * w.y;
	return out;
}
function plusScaleVec2(out, m, w) {
	out.x += m * w.x;
	out.y += m * w.y;
	return out;
}
function minusScaleVec2(out, m, w) {
	out.x -= m * w.x;
	out.y -= m * w.y;
	return out;
}
function combine2Vec2(out, am, a2, bm, b2) {
	out.x = am * a2.x + bm * b2.x;
	out.y = am * a2.y + bm * b2.y;
	return out;
}
function combine3Vec2(out, am, a2, bm, b2, cm, c2) {
	out.x = am * a2.x + bm * b2.x + cm * c2.x;
	out.y = am * a2.y + bm * b2.y + cm * c2.y;
	return out;
}
function normalizeVec2Length(out) {
	var length = math_sqrt$4(out.x * out.x + out.y * out.y);
	if (length !== 0) {
		var invLength = 1 / length;
		out.x *= invLength;
		out.y *= invLength;
	}
	return length;
}
function normalizeVec2(out) {
	var length = math_sqrt$4(out.x * out.x + out.y * out.y);
	if (length > 0) {
		var invLength = 1 / length;
		out.x *= invLength;
		out.y *= invLength;
	}
	return out;
}
function crossVec2Num(out, v3, w) {
	var x2 = w * v3.y;
	var y = -w * v3.x;
	out.x = x2;
	out.y = y;
	return out;
}
function crossNumVec2(out, w, v3) {
	var x2 = -w * v3.y;
	var y = w * v3.x;
	out.x = x2;
	out.y = y;
	return out;
}
function crossVec2Vec2(a2, b2) {
	return a2.x * b2.y - a2.y * b2.x;
}
function dotVec2(a2, b2) {
	return a2.x * b2.x + a2.y * b2.y;
}
function lengthSqrVec2(a2) {
	return a2.x * a2.x + a2.y * a2.y;
}
function distVec2(a2, b2) {
	var dx = a2.x - b2.x;
	var dy = a2.y - b2.y;
	return math_sqrt$4(dx * dx + dy * dy);
}
function distSqrVec2(a2, b2) {
	var dx = a2.x - b2.x;
	var dy = a2.y - b2.y;
	return dx * dx + dy * dy;
}
function setRotAngle(out, a2) {
	out.c = math_cos$2(a2);
	out.s = math_sin$2(a2);
	return out;
}
function rotVec2(out, q, v3) {
	out.x = q.c * v3.x - q.s * v3.y;
	out.y = q.s * v3.x + q.c * v3.y;
	return out;
}
function derotVec2(out, q, v3) {
	var x2 = q.c * v3.x + q.s * v3.y;
	var y = -q.s * v3.x + q.c * v3.y;
	out.x = x2;
	out.y = y;
	return out;
}
function rerotVec2(out, before, after, v3) {
	var x0 = before.c * v3.x + before.s * v3.y;
	var y0 = -before.s * v3.x + before.c * v3.y;
	var x2 = after.c * x0 - after.s * y0;
	var y = after.s * x0 + after.c * y0;
	out.x = x2;
	out.y = y;
	return out;
}
function transform(x2, y, a2) {
	return {
		p: vec2(x2, y),
		q: rotation(a2)
	};
}
function copyTransform(out, transform2) {
	out.p.x = transform2.p.x;
	out.p.y = transform2.p.y;
	out.q.s = transform2.q.s;
	out.q.c = transform2.q.c;
	return out;
}
function transformVec2(out, xf2, v3) {
	var x2 = xf2.q.c * v3.x - xf2.q.s * v3.y + xf2.p.x;
	var y = xf2.q.s * v3.x + xf2.q.c * v3.y + xf2.p.y;
	out.x = x2;
	out.y = y;
	return out;
}
function detransformVec2(out, xf2, v3) {
	var px = v3.x - xf2.p.x;
	var py = v3.y - xf2.p.y;
	var x2 = xf2.q.c * px + xf2.q.s * py;
	var y = -xf2.q.s * px + xf2.q.c * py;
	out.x = x2;
	out.y = y;
	return out;
}
function retransformVec2(out, from, to, v3) {
	var x0 = from.q.c * v3.x - from.q.s * v3.y + from.p.x;
	var y0 = from.q.s * v3.x + from.q.c * v3.y + from.p.y;
	var px = x0 - to.p.x;
	var py = y0 - to.p.y;
	var x2 = to.q.c * px + to.q.s * py;
	var y = -to.q.s * px + to.q.c * py;
	out.x = x2;
	out.y = y;
	return out;
}
function detransformTransform(out, a2, b2) {
	var c2 = a2.q.c * b2.q.c + a2.q.s * b2.q.s;
	var s2 = a2.q.c * b2.q.s - a2.q.s * b2.q.c;
	var x2 = a2.q.c * (b2.p.x - a2.p.x) + a2.q.s * (b2.p.y - a2.p.y);
	var y = -a2.q.s * (b2.p.x - a2.p.x) + a2.q.c * (b2.p.y - a2.p.y);
	out.q.c = c2;
	out.q.s = s2;
	out.p.x = x2;
	out.p.y = y;
	return out;
}
var math_sin$1 = Math.sin;
var math_cos$1 = Math.cos;
var math_atan2$1 = Math.atan2;
var Rot = function() {
	function Rot2(angle) {
		if (!(this instanceof Rot2)) return new Rot2(angle);
		if (typeof angle === "number") this.setAngle(angle);
		else if (typeof angle === "object") this.setRot(angle);
		else this.setIdentity();
	}
	Rot2.neo = function(angle) {
		var obj = Object.create(Rot2.prototype);
		obj.setAngle(angle);
		return obj;
	};
	Rot2.clone = function(rot) {
		var obj = Object.create(Rot2.prototype);
		obj.s = rot.s;
		obj.c = rot.c;
		return obj;
	};
	Rot2.identity = function() {
		var obj = Object.create(Rot2.prototype);
		obj.s = 0;
		obj.c = 1;
		return obj;
	};
	Rot2.isValid = function(obj) {
		if (obj === null || typeof obj === "undefined") return false;
		return Number.isFinite(obj.s) && Number.isFinite(obj.c);
	};
	Rot2.assert = function(o) {};
	Rot2.prototype.setIdentity = function() {
		this.s = 0;
		this.c = 1;
	};
	Rot2.prototype.set = function(angle) {
		if (typeof angle === "object") {
			this.s = angle.s;
			this.c = angle.c;
		} else {
			this.s = math_sin$1(angle);
			this.c = math_cos$1(angle);
		}
	};
	Rot2.prototype.setRot = function(angle) {
		this.s = angle.s;
		this.c = angle.c;
	};
	Rot2.prototype.setAngle = function(angle) {
		this.s = math_sin$1(angle);
		this.c = math_cos$1(angle);
	};
	Rot2.prototype.getAngle = function() {
		return math_atan2$1(this.s, this.c);
	};
	Rot2.prototype.getXAxis = function() {
		return Vec2.neo(this.c, this.s);
	};
	Rot2.prototype.getYAxis = function() {
		return Vec2.neo(-this.s, this.c);
	};
	Rot2.mul = function(rot, m) {
		if ("c" in m && "s" in m) {
			var qr = Rot2.identity();
			qr.s = rot.s * m.c + rot.c * m.s;
			qr.c = rot.c * m.c - rot.s * m.s;
			return qr;
		} else if ("x" in m && "y" in m) return Vec2.neo(rot.c * m.x - rot.s * m.y, rot.s * m.x + rot.c * m.y);
	};
	Rot2.mulRot = function(rot, m) {
		var qr = Rot2.identity();
		qr.s = rot.s * m.c + rot.c * m.s;
		qr.c = rot.c * m.c - rot.s * m.s;
		return qr;
	};
	Rot2.mulVec2 = function(rot, m) {
		return Vec2.neo(rot.c * m.x - rot.s * m.y, rot.s * m.x + rot.c * m.y);
	};
	Rot2.mulSub = function(rot, v3, w) {
		var x2 = rot.c * (v3.x - w.x) - rot.s * (v3.y - w.y);
		var y = rot.s * (v3.x - w.x) + rot.c * (v3.y - w.y);
		return Vec2.neo(x2, y);
	};
	Rot2.mulT = function(rot, m) {
		if ("c" in m && "s" in m) {
			var qr = Rot2.identity();
			qr.s = rot.c * m.s - rot.s * m.c;
			qr.c = rot.c * m.c + rot.s * m.s;
			return qr;
		} else if ("x" in m && "y" in m) return Vec2.neo(rot.c * m.x + rot.s * m.y, -rot.s * m.x + rot.c * m.y);
	};
	Rot2.mulTRot = function(rot, m) {
		var qr = Rot2.identity();
		qr.s = rot.c * m.s - rot.s * m.c;
		qr.c = rot.c * m.c + rot.s * m.s;
		return qr;
	};
	Rot2.mulTVec2 = function(rot, m) {
		return Vec2.neo(rot.c * m.x + rot.s * m.y, -rot.s * m.x + rot.c * m.y);
	};
	return Rot2;
}();
var math_atan2 = Math.atan2;
var math_PI$5 = Math.PI;
var temp$7 = vec2(0, 0);
var Sweep = function() {
	function Sweep2() {
		this.localCenter = Vec2.zero();
		this.c = Vec2.zero();
		this.a = 0;
		this.alpha0 = 0;
		this.c0 = Vec2.zero();
		this.a0 = 0;
	}
	Sweep2.prototype.recycle = function() {
		zeroVec2(this.localCenter);
		zeroVec2(this.c);
		this.a = 0;
		this.alpha0 = 0;
		zeroVec2(this.c0);
		this.a0 = 0;
	};
	Sweep2.prototype.setTransform = function(xf2) {
		transformVec2(temp$7, xf2, this.localCenter);
		copyVec2(this.c, temp$7);
		copyVec2(this.c0, temp$7);
		this.a = this.a0 = math_atan2(xf2.q.s, xf2.q.c);
	};
	Sweep2.prototype.setLocalCenter = function(localCenter2, xf2) {
		copyVec2(this.localCenter, localCenter2);
		transformVec2(temp$7, xf2, this.localCenter);
		copyVec2(this.c, temp$7);
		copyVec2(this.c0, temp$7);
	};
	Sweep2.prototype.getTransform = function(xf2, beta) {
		if (beta === void 0) beta = 0;
		setRotAngle(xf2.q, (1 - beta) * this.a0 + beta * this.a);
		combine2Vec2(xf2.p, 1 - beta, this.c0, beta, this.c);
		minusVec2(xf2.p, rotVec2(temp$7, xf2.q, this.localCenter));
	};
	Sweep2.prototype.advance = function(alpha) {
		var beta = (alpha - this.alpha0) / (1 - this.alpha0);
		combine2Vec2(this.c0, beta, this.c, 1 - beta, this.c0);
		this.a0 = beta * this.a + (1 - beta) * this.a0;
		this.alpha0 = alpha;
	};
	Sweep2.prototype.forward = function() {
		this.a0 = this.a;
		copyVec2(this.c0, this.c);
	};
	Sweep2.prototype.normalize = function() {
		var a0 = mod(this.a0, -math_PI$5, +math_PI$5);
		this.a -= this.a0 - a0;
		this.a0 = a0;
	};
	Sweep2.prototype.set = function(that) {
		copyVec2(this.localCenter, that.localCenter);
		copyVec2(this.c, that.c);
		this.a = that.a;
		this.alpha0 = that.alpha0;
		copyVec2(this.c0, that.c0);
		this.a0 = that.a0;
	};
	return Sweep2;
}();
var Transform = function() {
	function Transform2(position, rotation2) {
		if (!(this instanceof Transform2)) return new Transform2(position, rotation2);
		this.p = Vec2.zero();
		this.q = Rot.identity();
		if (typeof position !== "undefined") this.p.setVec2(position);
		if (typeof rotation2 !== "undefined") this.q.setAngle(rotation2);
	}
	Transform2.clone = function(xf2) {
		var obj = Object.create(Transform2.prototype);
		obj.p = Vec2.clone(xf2.p);
		obj.q = Rot.clone(xf2.q);
		return obj;
	};
	Transform2.neo = function(position, rotation2) {
		var obj = Object.create(Transform2.prototype);
		obj.p = Vec2.clone(position);
		obj.q = Rot.clone(rotation2);
		return obj;
	};
	Transform2.identity = function() {
		var obj = Object.create(Transform2.prototype);
		obj.p = Vec2.zero();
		obj.q = Rot.identity();
		return obj;
	};
	Transform2.prototype.setIdentity = function() {
		this.p.setZero();
		this.q.setIdentity();
	};
	Transform2.prototype.set = function(a2, b2) {
		if (typeof b2 === "undefined") {
			this.p.set(a2.p);
			this.q.set(a2.q);
		} else {
			this.p.set(a2);
			this.q.set(b2);
		}
	};
	Transform2.prototype.setNum = function(position, rotation2) {
		this.p.setVec2(position);
		this.q.setAngle(rotation2);
	};
	Transform2.prototype.setTransform = function(xf2) {
		this.p.setVec2(xf2.p);
		this.q.setRot(xf2.q);
	};
	Transform2.isValid = function(obj) {
		if (obj === null || typeof obj === "undefined") return false;
		return Vec2.isValid(obj.p) && Rot.isValid(obj.q);
	};
	Transform2.assert = function(o) {};
	Transform2.mul = function(a2, b2) {
		if (Array.isArray(b2)) {
			var arr = [];
			for (var i = 0; i < b2.length; i++) arr[i] = Transform2.mul(a2, b2[i]);
			return arr;
		} else if ("x" in b2 && "y" in b2) return Transform2.mulVec2(a2, b2);
		else if ("p" in b2 && "q" in b2) return Transform2.mulXf(a2, b2);
	};
	Transform2.mulAll = function(a2, b2) {
		var arr = [];
		for (var i = 0; i < b2.length; i++) arr[i] = Transform2.mul(a2, b2[i]);
		return arr;
	};
	Transform2.mulFn = function(a2) {
		return function(b2) {
			return Transform2.mul(a2, b2);
		};
	};
	Transform2.mulVec2 = function(a2, b2) {
		var x2 = a2.q.c * b2.x - a2.q.s * b2.y + a2.p.x;
		var y = a2.q.s * b2.x + a2.q.c * b2.y + a2.p.y;
		return Vec2.neo(x2, y);
	};
	Transform2.mulXf = function(a2, b2) {
		var xf2 = Transform2.identity();
		xf2.q = Rot.mulRot(a2.q, b2.q);
		xf2.p = Vec2.add(Rot.mulVec2(a2.q, b2.p), a2.p);
		return xf2;
	};
	Transform2.mulT = function(a2, b2) {
		if ("x" in b2 && "y" in b2) return Transform2.mulTVec2(a2, b2);
		else if ("p" in b2 && "q" in b2) return Transform2.mulTXf(a2, b2);
	};
	Transform2.mulTVec2 = function(a2, b2) {
		var px = b2.x - a2.p.x;
		var py = b2.y - a2.p.y;
		var x2 = a2.q.c * px + a2.q.s * py;
		var y = -a2.q.s * px + a2.q.c * py;
		return Vec2.neo(x2, y);
	};
	Transform2.mulTXf = function(a2, b2) {
		var xf2 = Transform2.identity();
		xf2.q.setRot(Rot.mulTRot(a2.q, b2.q));
		xf2.p.setVec2(Rot.mulTVec2(a2.q, Vec2.sub(b2.p, a2.p)));
		return xf2;
	};
	return Transform2;
}();
var Velocity = /* @__PURE__ */ function() {
	function Velocity2() {
		this.v = Vec2.zero();
		this.w = 0;
	}
	return Velocity2;
}();
var math_sin = Math.sin;
var math_cos = Math.cos;
var Position = function() {
	function Position2() {
		this.c = Vec2.zero();
		this.a = 0;
	}
	Position2.prototype.getTransform = function(xf2, p) {
		xf2.q.c = math_cos(this.a);
		xf2.q.s = math_sin(this.a);
		xf2.p.x = this.c.x - (xf2.q.c * p.x - xf2.q.s * p.y);
		xf2.p.y = this.c.y - (xf2.q.s * p.x + xf2.q.c * p.y);
		return xf2;
	};
	return Position2;
}();
function getTransform(xf2, p, c2, a2) {
	xf2.q.c = math_cos(a2);
	xf2.q.s = math_sin(a2);
	xf2.p.x = c2.x - (xf2.q.c * p.x - xf2.q.s * p.y);
	xf2.p.y = c2.y - (xf2.q.s * p.x + xf2.q.c * p.y);
	return xf2;
}
var Shape = function() {
	function Shape2() {
		this.style = {};
		this.appData = {};
	}
	Shape2.isValid = function(obj) {
		if (obj === null || typeof obj === "undefined") return false;
		return typeof obj.m_type === "string" && typeof obj.m_radius === "number";
	};
	return Shape2;
}();
var synchronize_aabb1 = new AABB();
var synchronize_aabb2 = new AABB();
var displacement = vec2(0, 0);
var FixtureDefDefault = {
	userData: null,
	friction: .2,
	restitution: 0,
	density: 0,
	isSensor: false,
	filterGroupIndex: 0,
	filterCategoryBits: 1,
	filterMaskBits: 65535
};
var FixtureProxy = /* @__PURE__ */ function() {
	function FixtureProxy2(fixture, childIndex) {
		this.aabb = new AABB();
		this.fixture = fixture;
		this.childIndex = childIndex;
	}
	return FixtureProxy2;
}();
var Fixture = function() {
	function Fixture2(body, shape, def) {
		this.style = {};
		this.appData = {};
		if (shape.shape) {
			def = shape;
			shape = shape.shape;
		} else if (typeof def === "number") def = { density: def };
		def = options(def, FixtureDefDefault);
		this.m_body = body;
		this.m_friction = def.friction;
		this.m_restitution = def.restitution;
		this.m_density = def.density;
		this.m_isSensor = def.isSensor;
		this.m_filterGroupIndex = def.filterGroupIndex;
		this.m_filterCategoryBits = def.filterCategoryBits;
		this.m_filterMaskBits = def.filterMaskBits;
		this.m_shape = shape;
		this.m_next = null;
		this.m_proxies = [];
		this.m_proxyCount = 0;
		var childCount = this.m_shape.getChildCount();
		for (var i = 0; i < childCount; ++i) this.m_proxies[i] = new FixtureProxy(this, i);
		this.m_userData = def.userData;
		if (typeof def.style === "object" && def.style !== null) this.style = def.style;
	}
	Fixture2.prototype._reset = function() {
		var body = this.getBody();
		var broadPhase = body.m_world.m_broadPhase;
		this.destroyProxies(broadPhase);
		if (this.m_shape._reset) this.m_shape._reset();
		var childCount = this.m_shape.getChildCount();
		for (var i = 0; i < childCount; ++i) this.m_proxies[i] = new FixtureProxy(this, i);
		this.createProxies(broadPhase, body.m_xf);
		body.resetMassData();
	};
	Fixture2.prototype._serialize = function() {
		return {
			friction: this.m_friction,
			restitution: this.m_restitution,
			density: this.m_density,
			isSensor: this.m_isSensor,
			filterGroupIndex: this.m_filterGroupIndex,
			filterCategoryBits: this.m_filterCategoryBits,
			filterMaskBits: this.m_filterMaskBits,
			shape: this.m_shape
		};
	};
	Fixture2._deserialize = function(data, body, restore) {
		var shape = restore(Shape, data.shape);
		return shape && new Fixture2(body, shape, data);
	};
	Fixture2.prototype.getType = function() {
		return this.m_shape.m_type;
	};
	Fixture2.prototype.getShape = function() {
		return this.m_shape;
	};
	Fixture2.prototype.isSensor = function() {
		return this.m_isSensor;
	};
	Fixture2.prototype.setSensor = function(sensor) {
		if (sensor != this.m_isSensor) {
			this.m_body.setAwake(true);
			this.m_isSensor = sensor;
		}
	};
	Fixture2.prototype.getUserData = function() {
		return this.m_userData;
	};
	Fixture2.prototype.setUserData = function(data) {
		this.m_userData = data;
	};
	Fixture2.prototype.getBody = function() {
		return this.m_body;
	};
	Fixture2.prototype.getNext = function() {
		return this.m_next;
	};
	Fixture2.prototype.getDensity = function() {
		return this.m_density;
	};
	Fixture2.prototype.setDensity = function(density) {
		this.m_density = density;
	};
	Fixture2.prototype.getFriction = function() {
		return this.m_friction;
	};
	Fixture2.prototype.setFriction = function(friction) {
		this.m_friction = friction;
	};
	Fixture2.prototype.getRestitution = function() {
		return this.m_restitution;
	};
	Fixture2.prototype.setRestitution = function(restitution) {
		this.m_restitution = restitution;
	};
	Fixture2.prototype.testPoint = function(p) {
		return this.m_shape.testPoint(this.m_body.getTransform(), p);
	};
	Fixture2.prototype.rayCast = function(output2, input2, childIndex) {
		return this.m_shape.rayCast(output2, input2, this.m_body.getTransform(), childIndex);
	};
	Fixture2.prototype.getMassData = function(massData) {
		this.m_shape.computeMass(massData, this.m_density);
	};
	Fixture2.prototype.getAABB = function(childIndex) {
		return this.m_proxies[childIndex].aabb;
	};
	Fixture2.prototype.createProxies = function(broadPhase, xf2) {
		this.m_proxyCount = this.m_shape.getChildCount();
		for (var i = 0; i < this.m_proxyCount; ++i) {
			var proxy = this.m_proxies[i];
			this.m_shape.computeAABB(proxy.aabb, xf2, i);
			proxy.proxyId = broadPhase.createProxy(proxy.aabb, proxy);
		}
	};
	Fixture2.prototype.destroyProxies = function(broadPhase) {
		for (var i = 0; i < this.m_proxyCount; ++i) {
			var proxy = this.m_proxies[i];
			broadPhase.destroyProxy(proxy.proxyId);
			proxy.proxyId = null;
		}
		this.m_proxyCount = 0;
	};
	Fixture2.prototype.synchronize = function(broadPhase, xf1, xf2) {
		for (var i = 0; i < this.m_proxyCount; ++i) {
			var proxy = this.m_proxies[i];
			this.m_shape.computeAABB(synchronize_aabb1, xf1, proxy.childIndex);
			this.m_shape.computeAABB(synchronize_aabb2, xf2, proxy.childIndex);
			proxy.aabb.combine(synchronize_aabb1, synchronize_aabb2);
			subVec2(displacement, xf2.p, xf1.p);
			broadPhase.moveProxy(proxy.proxyId, proxy.aabb, displacement);
		}
	};
	Fixture2.prototype.setFilterData = function(filter) {
		this.m_filterGroupIndex = filter.groupIndex;
		this.m_filterCategoryBits = filter.categoryBits;
		this.m_filterMaskBits = filter.maskBits;
		this.refilter();
	};
	Fixture2.prototype.getFilterGroupIndex = function() {
		return this.m_filterGroupIndex;
	};
	Fixture2.prototype.setFilterGroupIndex = function(groupIndex) {
		this.m_filterGroupIndex = groupIndex;
		this.refilter();
	};
	Fixture2.prototype.getFilterCategoryBits = function() {
		return this.m_filterCategoryBits;
	};
	Fixture2.prototype.setFilterCategoryBits = function(categoryBits) {
		this.m_filterCategoryBits = categoryBits;
		this.refilter();
	};
	Fixture2.prototype.getFilterMaskBits = function() {
		return this.m_filterMaskBits;
	};
	Fixture2.prototype.setFilterMaskBits = function(maskBits) {
		this.m_filterMaskBits = maskBits;
		this.refilter();
	};
	Fixture2.prototype.refilter = function() {
		if (this.m_body == null) return;
		var edge = this.m_body.getContactList();
		while (edge) {
			var contact = edge.contact;
			var fixtureA = contact.getFixtureA();
			var fixtureB = contact.getFixtureB();
			if (fixtureA == this || fixtureB == this) contact.flagForFiltering();
			edge = edge.next;
		}
		var world = this.m_body.getWorld();
		if (world == null) return;
		var broadPhase = world.m_broadPhase;
		for (var i = 0; i < this.m_proxyCount; ++i) broadPhase.touchProxy(this.m_proxies[i].proxyId);
	};
	Fixture2.prototype.shouldCollide = function(that) {
		if (that.m_filterGroupIndex === this.m_filterGroupIndex && that.m_filterGroupIndex !== 0) return that.m_filterGroupIndex > 0;
		var collideA = (that.m_filterMaskBits & this.m_filterCategoryBits) !== 0;
		var collideB = (that.m_filterCategoryBits & this.m_filterMaskBits) !== 0;
		return collideA && collideB;
	};
	return Fixture2;
}();
var STATIC = "static";
var KINEMATIC = "kinematic";
var DYNAMIC = "dynamic";
var oldCenter = vec2(0, 0);
var localCenter = vec2(0, 0);
var shift = vec2(0, 0);
var temp$6 = vec2(0, 0);
var xf$2 = transform(0, 0, 0);
var BodyDefDefault = {
	type: STATIC,
	position: Vec2.zero(),
	angle: 0,
	linearVelocity: Vec2.zero(),
	angularVelocity: 0,
	linearDamping: 0,
	angularDamping: 0,
	fixedRotation: false,
	bullet: false,
	gravityScale: 1,
	allowSleep: true,
	awake: true,
	active: true,
	userData: null
};
var Body = function() {
	function Body2(world, def) {
		this.style = {};
		this.appData = {};
		def = options(def, BodyDefDefault);
		this.m_world = world;
		this.m_awakeFlag = def.awake;
		this.m_autoSleepFlag = def.allowSleep;
		this.m_bulletFlag = def.bullet;
		this.m_fixedRotationFlag = def.fixedRotation;
		this.m_activeFlag = def.active;
		this.m_islandFlag = false;
		this.m_toiFlag = false;
		this.m_userData = def.userData;
		this.m_type = def.type;
		if (this.m_type == DYNAMIC) {
			this.m_mass = 1;
			this.m_invMass = 1;
		} else {
			this.m_mass = 0;
			this.m_invMass = 0;
		}
		this.m_I = 0;
		this.m_invI = 0;
		this.m_xf = Transform.identity();
		this.m_xf.p.setVec2(def.position);
		this.m_xf.q.setAngle(def.angle);
		this.m_sweep = new Sweep();
		this.m_sweep.setTransform(this.m_xf);
		this.c_velocity = new Velocity();
		this.c_position = new Position();
		this.m_force = Vec2.zero();
		this.m_torque = 0;
		this.m_linearVelocity = Vec2.clone(def.linearVelocity);
		this.m_angularVelocity = def.angularVelocity;
		this.m_linearDamping = def.linearDamping;
		this.m_angularDamping = def.angularDamping;
		this.m_gravityScale = def.gravityScale;
		this.m_sleepTime = 0;
		this.m_jointList = null;
		this.m_contactList = null;
		this.m_fixtureList = null;
		this.m_prev = null;
		this.m_next = null;
		this.m_destroyed = false;
		if (typeof def.style === "object" && def.style !== null) this.style = def.style;
	}
	Body2.prototype._serialize = function() {
		var fixtures = [];
		for (var f = this.m_fixtureList; f; f = f.m_next) fixtures.push(f);
		return {
			type: this.m_type,
			bullet: this.m_bulletFlag,
			position: this.m_xf.p,
			angle: this.m_xf.q.getAngle(),
			linearVelocity: this.m_linearVelocity,
			angularVelocity: this.m_angularVelocity,
			fixtures
		};
	};
	Body2._deserialize = function(data, world, restore) {
		var body = new Body2(world, data);
		if (data.fixtures) for (var i = data.fixtures.length - 1; i >= 0; i--) {
			var fixture = restore(Fixture, data.fixtures[i], body);
			body._addFixture(fixture);
		}
		return body;
	};
	Body2.prototype.isWorldLocked = function() {
		return this.m_world && this.m_world.isLocked() ? true : false;
	};
	Body2.prototype.getWorld = function() {
		return this.m_world;
	};
	Body2.prototype.getNext = function() {
		return this.m_next;
	};
	Body2.prototype.setUserData = function(data) {
		this.m_userData = data;
	};
	Body2.prototype.getUserData = function() {
		return this.m_userData;
	};
	Body2.prototype.getFixtureList = function() {
		return this.m_fixtureList;
	};
	Body2.prototype.getJointList = function() {
		return this.m_jointList;
	};
	Body2.prototype.getContactList = function() {
		return this.m_contactList;
	};
	Body2.prototype.isStatic = function() {
		return this.m_type == STATIC;
	};
	Body2.prototype.isDynamic = function() {
		return this.m_type == DYNAMIC;
	};
	Body2.prototype.isKinematic = function() {
		return this.m_type == KINEMATIC;
	};
	Body2.prototype.setStatic = function() {
		this.setType(STATIC);
		return this;
	};
	Body2.prototype.setDynamic = function() {
		this.setType(DYNAMIC);
		return this;
	};
	Body2.prototype.setKinematic = function() {
		this.setType(KINEMATIC);
		return this;
	};
	Body2.prototype.getType = function() {
		return this.m_type;
	};
	Body2.prototype.setType = function(type) {
		if (this.isWorldLocked() == true) return;
		if (this.m_type == type) return;
		this.m_type = type;
		this.resetMassData();
		if (this.m_type == STATIC) {
			this.m_linearVelocity.setZero();
			this.m_angularVelocity = 0;
			this.m_sweep.forward();
			this.synchronizeFixtures();
		}
		this.setAwake(true);
		this.m_force.setZero();
		this.m_torque = 0;
		var ce = this.m_contactList;
		while (ce) {
			var ce0 = ce;
			ce = ce.next;
			this.m_world.destroyContact(ce0.contact);
		}
		this.m_contactList = null;
		var broadPhase = this.m_world.m_broadPhase;
		for (var f = this.m_fixtureList; f; f = f.m_next) for (var i = 0; i < f.m_proxyCount; ++i) broadPhase.touchProxy(f.m_proxies[i].proxyId);
	};
	Body2.prototype.isBullet = function() {
		return this.m_bulletFlag;
	};
	Body2.prototype.setBullet = function(flag) {
		this.m_bulletFlag = !!flag;
	};
	Body2.prototype.isSleepingAllowed = function() {
		return this.m_autoSleepFlag;
	};
	Body2.prototype.setSleepingAllowed = function(flag) {
		this.m_autoSleepFlag = !!flag;
		if (this.m_autoSleepFlag == false) this.setAwake(true);
	};
	Body2.prototype.isAwake = function() {
		return this.m_awakeFlag;
	};
	Body2.prototype.setAwake = function(flag) {
		if (flag) {
			this.m_awakeFlag = true;
			this.m_sleepTime = 0;
		} else {
			this.m_awakeFlag = false;
			this.m_sleepTime = 0;
			this.m_linearVelocity.setZero();
			this.m_angularVelocity = 0;
			this.m_force.setZero();
			this.m_torque = 0;
		}
	};
	Body2.prototype.isActive = function() {
		return this.m_activeFlag;
	};
	Body2.prototype.setActive = function(flag) {
		if (flag == this.m_activeFlag) return;
		this.m_activeFlag = !!flag;
		if (this.m_activeFlag) {
			var broadPhase = this.m_world.m_broadPhase;
			for (var f = this.m_fixtureList; f; f = f.m_next) f.createProxies(broadPhase, this.m_xf);
			this.m_world.m_newFixture = true;
		} else {
			var broadPhase = this.m_world.m_broadPhase;
			for (var f = this.m_fixtureList; f; f = f.m_next) f.destroyProxies(broadPhase);
			var ce = this.m_contactList;
			while (ce) {
				var ce0 = ce;
				ce = ce.next;
				this.m_world.destroyContact(ce0.contact);
			}
			this.m_contactList = null;
		}
	};
	Body2.prototype.isFixedRotation = function() {
		return this.m_fixedRotationFlag;
	};
	Body2.prototype.setFixedRotation = function(flag) {
		if (this.m_fixedRotationFlag == flag) return;
		this.m_fixedRotationFlag = !!flag;
		this.m_angularVelocity = 0;
		this.resetMassData();
	};
	Body2.prototype.getTransform = function() {
		return this.m_xf;
	};
	Body2.prototype.setTransform = function(a2, b2) {
		if (this.isWorldLocked() == true) return;
		if (typeof b2 === "number") this.m_xf.setNum(a2, b2);
		else this.m_xf.setTransform(a2);
		this.m_sweep.setTransform(this.m_xf);
		var broadPhase = this.m_world.m_broadPhase;
		for (var f = this.m_fixtureList; f; f = f.m_next) f.synchronize(broadPhase, this.m_xf, this.m_xf);
		this.setAwake(true);
	};
	Body2.prototype.synchronizeTransform = function() {
		this.m_sweep.getTransform(this.m_xf, 1);
	};
	Body2.prototype.synchronizeFixtures = function() {
		this.m_sweep.getTransform(xf$2, 0);
		var broadPhase = this.m_world.m_broadPhase;
		for (var f = this.m_fixtureList; f; f = f.m_next) f.synchronize(broadPhase, xf$2, this.m_xf);
	};
	Body2.prototype.advance = function(alpha) {
		this.m_sweep.advance(alpha);
		copyVec2(this.m_sweep.c, this.m_sweep.c0);
		this.m_sweep.a = this.m_sweep.a0;
		this.m_sweep.getTransform(this.m_xf, 1);
	};
	Body2.prototype.getPosition = function() {
		return this.m_xf.p;
	};
	Body2.prototype.setPosition = function(p) {
		this.setTransform(p, this.m_sweep.a);
	};
	Body2.prototype.getAngle = function() {
		return this.m_sweep.a;
	};
	Body2.prototype.setAngle = function(angle) {
		this.setTransform(this.m_xf.p, angle);
	};
	Body2.prototype.getWorldCenter = function() {
		return this.m_sweep.c;
	};
	Body2.prototype.getLocalCenter = function() {
		return this.m_sweep.localCenter;
	};
	Body2.prototype.getLinearVelocity = function() {
		return this.m_linearVelocity;
	};
	Body2.prototype.getLinearVelocityFromWorldPoint = function(worldPoint) {
		var localCenter2 = Vec2.sub(worldPoint, this.m_sweep.c);
		return Vec2.add(this.m_linearVelocity, Vec2.crossNumVec2(this.m_angularVelocity, localCenter2));
	};
	Body2.prototype.getLinearVelocityFromLocalPoint = function(localPoint) {
		return this.getLinearVelocityFromWorldPoint(this.getWorldPoint(localPoint));
	};
	Body2.prototype.setLinearVelocity = function(v3) {
		if (this.m_type == STATIC) return;
		if (Vec2.dot(v3, v3) > 0) this.setAwake(true);
		this.m_linearVelocity.setVec2(v3);
	};
	Body2.prototype.getAngularVelocity = function() {
		return this.m_angularVelocity;
	};
	Body2.prototype.setAngularVelocity = function(w) {
		if (this.m_type == STATIC) return;
		if (w * w > 0) this.setAwake(true);
		this.m_angularVelocity = w;
	};
	Body2.prototype.getLinearDamping = function() {
		return this.m_linearDamping;
	};
	Body2.prototype.setLinearDamping = function(linearDamping) {
		this.m_linearDamping = linearDamping;
	};
	Body2.prototype.getAngularDamping = function() {
		return this.m_angularDamping;
	};
	Body2.prototype.setAngularDamping = function(angularDamping) {
		this.m_angularDamping = angularDamping;
	};
	Body2.prototype.getGravityScale = function() {
		return this.m_gravityScale;
	};
	Body2.prototype.setGravityScale = function(scale) {
		this.m_gravityScale = scale;
	};
	Body2.prototype.getMass = function() {
		return this.m_mass;
	};
	Body2.prototype.getInertia = function() {
		return this.m_I + this.m_mass * Vec2.dot(this.m_sweep.localCenter, this.m_sweep.localCenter);
	};
	Body2.prototype.getMassData = function(data) {
		data.mass = this.m_mass;
		data.I = this.getInertia();
		copyVec2(data.center, this.m_sweep.localCenter);
	};
	Body2.prototype.resetMassData = function() {
		this.m_mass = 0;
		this.m_invMass = 0;
		this.m_I = 0;
		this.m_invI = 0;
		zeroVec2(this.m_sweep.localCenter);
		if (this.isStatic() || this.isKinematic()) {
			copyVec2(this.m_sweep.c0, this.m_xf.p);
			copyVec2(this.m_sweep.c, this.m_xf.p);
			this.m_sweep.a0 = this.m_sweep.a;
			return;
		}
		zeroVec2(localCenter);
		for (var f = this.m_fixtureList; f; f = f.m_next) {
			if (f.m_density == 0) continue;
			var massData = {
				mass: 0,
				center: vec2(0, 0),
				I: 0
			};
			f.getMassData(massData);
			this.m_mass += massData.mass;
			plusScaleVec2(localCenter, massData.mass, massData.center);
			this.m_I += massData.I;
		}
		if (this.m_mass > 0) {
			this.m_invMass = 1 / this.m_mass;
			scaleVec2(localCenter, this.m_invMass, localCenter);
		} else {
			this.m_mass = 1;
			this.m_invMass = 1;
		}
		if (this.m_I > 0 && this.m_fixedRotationFlag == false) {
			this.m_I -= this.m_mass * dotVec2(localCenter, localCenter);
			this.m_invI = 1 / this.m_I;
		} else {
			this.m_I = 0;
			this.m_invI = 0;
		}
		copyVec2(oldCenter, this.m_sweep.c);
		this.m_sweep.setLocalCenter(localCenter, this.m_xf);
		subVec2(shift, this.m_sweep.c, oldCenter);
		crossNumVec2(temp$6, this.m_angularVelocity, shift);
		plusVec2(this.m_linearVelocity, temp$6);
	};
	Body2.prototype.setMassData = function(massData) {
		if (this.isWorldLocked() == true) return;
		if (this.m_type != DYNAMIC) return;
		this.m_invMass = 0;
		this.m_I = 0;
		this.m_invI = 0;
		this.m_mass = massData.mass;
		if (this.m_mass <= 0) this.m_mass = 1;
		this.m_invMass = 1 / this.m_mass;
		if (massData.I > 0 && this.m_fixedRotationFlag == false) {
			this.m_I = massData.I - this.m_mass * dotVec2(massData.center, massData.center);
			this.m_invI = 1 / this.m_I;
		}
		copyVec2(oldCenter, this.m_sweep.c);
		this.m_sweep.setLocalCenter(massData.center, this.m_xf);
		subVec2(shift, this.m_sweep.c, oldCenter);
		crossNumVec2(temp$6, this.m_angularVelocity, shift);
		plusVec2(this.m_linearVelocity, temp$6);
	};
	Body2.prototype.applyForce = function(force, point2, wake) {
		if (wake === void 0) wake = true;
		if (this.m_type != DYNAMIC) return;
		if (wake && this.m_awakeFlag == false) this.setAwake(true);
		if (this.m_awakeFlag) {
			this.m_force.add(force);
			this.m_torque += Vec2.crossVec2Vec2(Vec2.sub(point2, this.m_sweep.c), force);
		}
	};
	Body2.prototype.applyForceToCenter = function(force, wake) {
		if (wake === void 0) wake = true;
		if (this.m_type != DYNAMIC) return;
		if (wake && this.m_awakeFlag == false) this.setAwake(true);
		if (this.m_awakeFlag) this.m_force.add(force);
	};
	Body2.prototype.applyTorque = function(torque, wake) {
		if (wake === void 0) wake = true;
		if (this.m_type != DYNAMIC) return;
		if (wake && this.m_awakeFlag == false) this.setAwake(true);
		if (this.m_awakeFlag) this.m_torque += torque;
	};
	Body2.prototype.applyLinearImpulse = function(impulse, point2, wake) {
		if (wake === void 0) wake = true;
		if (this.m_type != DYNAMIC) return;
		if (wake && this.m_awakeFlag == false) this.setAwake(true);
		if (this.m_awakeFlag) {
			this.m_linearVelocity.addMul(this.m_invMass, impulse);
			this.m_angularVelocity += this.m_invI * Vec2.crossVec2Vec2(Vec2.sub(point2, this.m_sweep.c), impulse);
		}
	};
	Body2.prototype.applyAngularImpulse = function(impulse, wake) {
		if (wake === void 0) wake = true;
		if (this.m_type != DYNAMIC) return;
		if (wake && this.m_awakeFlag == false) this.setAwake(true);
		if (this.m_awakeFlag) this.m_angularVelocity += this.m_invI * impulse;
	};
	Body2.prototype.shouldCollide = function(that) {
		if (this.m_type != DYNAMIC && that.m_type != DYNAMIC) return false;
		for (var jn = this.m_jointList; jn; jn = jn.next) if (jn.other == that) {
			if (jn.joint.m_collideConnected == false) return false;
		}
		return true;
	};
	Body2.prototype._addFixture = function(fixture) {
		if (this.isWorldLocked() == true) return null;
		if (this.m_activeFlag) {
			var broadPhase = this.m_world.m_broadPhase;
			fixture.createProxies(broadPhase, this.m_xf);
		}
		fixture.m_next = this.m_fixtureList;
		this.m_fixtureList = fixture;
		if (fixture.m_density > 0) this.resetMassData();
		this.m_world.m_newFixture = true;
		return fixture;
	};
	Body2.prototype.createFixture = function(shape, fixdef) {
		if (this.isWorldLocked() == true) return null;
		var fixture = new Fixture(this, shape, fixdef);
		this._addFixture(fixture);
		return fixture;
	};
	Body2.prototype.destroyFixture = function(fixture) {
		if (this.isWorldLocked() == true) return;
		if (this.m_fixtureList === fixture) this.m_fixtureList = fixture.m_next;
		else {
			var node = this.m_fixtureList;
			while (node != null) {
				if (node.m_next === fixture) {
					node.m_next = fixture.m_next;
					break;
				}
				node = node.m_next;
			}
		}
		var edge = this.m_contactList;
		while (edge) {
			var c2 = edge.contact;
			edge = edge.next;
			var fixtureA = c2.getFixtureA();
			var fixtureB = c2.getFixtureB();
			if (fixture == fixtureA || fixture == fixtureB) this.m_world.destroyContact(c2);
		}
		if (this.m_activeFlag) {
			var broadPhase = this.m_world.m_broadPhase;
			fixture.destroyProxies(broadPhase);
		}
		fixture.m_body = null;
		fixture.m_next = null;
		this.m_world.publish("remove-fixture", fixture);
		this.resetMassData();
	};
	Body2.prototype.getWorldPoint = function(localPoint) {
		return Transform.mulVec2(this.m_xf, localPoint);
	};
	Body2.prototype.getWorldVector = function(localVector) {
		return Rot.mulVec2(this.m_xf.q, localVector);
	};
	Body2.prototype.getLocalPoint = function(worldPoint) {
		return Transform.mulTVec2(this.m_xf, worldPoint);
	};
	Body2.prototype.getLocalVector = function(worldVector) {
		return Rot.mulTVec2(this.m_xf.q, worldVector);
	};
	Body2.STATIC = "static";
	Body2.KINEMATIC = "kinematic";
	Body2.DYNAMIC = "dynamic";
	return Body2;
}();
var JointEdge = /* @__PURE__ */ function() {
	function JointEdge2() {
		this.other = null;
		this.joint = null;
		this.prev = null;
		this.next = null;
	}
	return JointEdge2;
}();
var Joint = function() {
	function Joint2(def, bodyA, bodyB) {
		this.m_type = "unknown-joint";
		this.m_prev = null;
		this.m_next = null;
		this.m_edgeA = new JointEdge();
		this.m_edgeB = new JointEdge();
		this.m_islandFlag = false;
		this.style = {};
		this.appData = {};
		bodyA = "bodyA" in def ? def.bodyA : bodyA;
		bodyB = "bodyB" in def ? def.bodyB : bodyB;
		this.m_bodyA = bodyA;
		this.m_bodyB = bodyB;
		this.m_collideConnected = !!def.collideConnected;
		this.m_userData = def.userData;
		if (typeof def.style === "object" && def.style !== null) this.style = def.style;
	}
	Joint2.prototype.isActive = function() {
		return this.m_bodyA.isActive() && this.m_bodyB.isActive();
	};
	Joint2.prototype.getType = function() {
		return this.m_type;
	};
	Joint2.prototype.getBodyA = function() {
		return this.m_bodyA;
	};
	Joint2.prototype.getBodyB = function() {
		return this.m_bodyB;
	};
	Joint2.prototype.getNext = function() {
		return this.m_next;
	};
	Joint2.prototype.getUserData = function() {
		return this.m_userData;
	};
	Joint2.prototype.setUserData = function(data) {
		this.m_userData = data;
	};
	Joint2.prototype.getCollideConnected = function() {
		return this.m_collideConnected;
	};
	Joint2.prototype.shiftOrigin = function(newOrigin) {};
	Joint2.prototype._resetAnchors = function(def) {
		return this._reset(def);
	};
	return Joint2;
}();
var stats = {
	gjkCalls: 0,
	gjkIters: 0,
	gjkMaxIters: 0,
	toiTime: 0,
	toiMaxTime: 0,
	toiCalls: 0,
	toiIters: 0,
	toiMaxIters: 0,
	toiRootIters: 0,
	toiMaxRootIters: 0,
	toString: function(newline) {
		newline = typeof newline === "string" ? newline : "\n";
		var string = "";
		for (var name_1 in this) if (typeof this[name_1] !== "function" && typeof this[name_1] !== "object") string += name_1 + ": " + this[name_1] + newline;
		return string;
	}
};
var now = function() {
	return Date.now();
};
var diff = function(time) {
	return Date.now() - time;
};
const Timer = {
	now,
	diff
};
var math_max$4 = Math.max;
var temp$5 = vec2(0, 0);
var normal$4 = vec2(0, 0);
var e12 = vec2(0, 0);
var e13 = vec2(0, 0);
var e23 = vec2(0, 0);
var temp1 = vec2(0, 0);
var temp2 = vec2(0, 0);
stats.gjkCalls = 0;
stats.gjkIters = 0;
stats.gjkMaxIters = 0;
var DistanceInput = function() {
	function DistanceInput2() {
		this.proxyA = new DistanceProxy();
		this.proxyB = new DistanceProxy();
		this.transformA = Transform.identity();
		this.transformB = Transform.identity();
		this.useRadii = false;
	}
	DistanceInput2.prototype.recycle = function() {
		this.proxyA.recycle();
		this.proxyB.recycle();
		this.transformA.setIdentity();
		this.transformB.setIdentity();
		this.useRadii = false;
	};
	return DistanceInput2;
}();
var DistanceOutput = function() {
	function DistanceOutput2() {
		this.pointA = vec2(0, 0);
		this.pointB = vec2(0, 0);
		this.distance = 0;
		this.iterations = 0;
	}
	DistanceOutput2.prototype.recycle = function() {
		zeroVec2(this.pointA);
		zeroVec2(this.pointB);
		this.distance = 0;
		this.iterations = 0;
	};
	return DistanceOutput2;
}();
var SimplexCache = function() {
	function SimplexCache2() {
		this.metric = 0;
		this.indexA = [];
		this.indexB = [];
		this.count = 0;
	}
	SimplexCache2.prototype.recycle = function() {
		this.metric = 0;
		this.indexA.length = 0;
		this.indexB.length = 0;
		this.count = 0;
	};
	return SimplexCache2;
}();
var Distance = function(output2, cache2, input2) {
	++stats.gjkCalls;
	var proxyA = input2.proxyA;
	var proxyB = input2.proxyB;
	var xfA2 = input2.transformA;
	var xfB2 = input2.transformB;
	simplex.recycle();
	simplex.readCache(cache2, proxyA, xfA2, proxyB, xfB2);
	var vertices = simplex.m_v;
	var k_maxIters = SettingsInternal.maxDistanceIterations;
	var saveA = [];
	var saveB = [];
	var saveCount = 0;
	var iter = 0;
	while (iter < k_maxIters) {
		saveCount = simplex.m_count;
		for (var i = 0; i < saveCount; ++i) {
			saveA[i] = vertices[i].indexA;
			saveB[i] = vertices[i].indexB;
		}
		simplex.solve();
		if (simplex.m_count === 3) break;
		var d2 = simplex.getSearchDirection();
		if (lengthSqrVec2(d2) < EPSILON * EPSILON) break;
		var vertex = vertices[simplex.m_count];
		vertex.indexA = proxyA.getSupport(derotVec2(temp$5, xfA2.q, scaleVec2(temp$5, -1, d2)));
		transformVec2(vertex.wA, xfA2, proxyA.getVertex(vertex.indexA));
		vertex.indexB = proxyB.getSupport(derotVec2(temp$5, xfB2.q, d2));
		transformVec2(vertex.wB, xfB2, proxyB.getVertex(vertex.indexB));
		subVec2(vertex.w, vertex.wB, vertex.wA);
		++iter;
		++stats.gjkIters;
		var duplicate = false;
		for (var i = 0; i < saveCount; ++i) if (vertex.indexA === saveA[i] && vertex.indexB === saveB[i]) {
			duplicate = true;
			break;
		}
		if (duplicate) break;
		++simplex.m_count;
	}
	stats.gjkMaxIters = math_max$4(stats.gjkMaxIters, iter);
	simplex.getWitnessPoints(output2.pointA, output2.pointB);
	output2.distance = distVec2(output2.pointA, output2.pointB);
	output2.iterations = iter;
	simplex.writeCache(cache2);
	if (input2.useRadii) {
		var rA2 = proxyA.m_radius;
		var rB2 = proxyB.m_radius;
		if (output2.distance > rA2 + rB2 && output2.distance > EPSILON) {
			output2.distance -= rA2 + rB2;
			subVec2(normal$4, output2.pointB, output2.pointA);
			normalizeVec2(normal$4);
			plusScaleVec2(output2.pointA, rA2, normal$4);
			minusScaleVec2(output2.pointB, rB2, normal$4);
		} else {
			var p = subVec2(temp$5, output2.pointA, output2.pointB);
			copyVec2(output2.pointA, p);
			copyVec2(output2.pointB, p);
			output2.distance = 0;
		}
	}
};
var DistanceProxy = function() {
	function DistanceProxy2() {
		this.m_vertices = [];
		this.m_count = 0;
		this.m_radius = 0;
	}
	DistanceProxy2.prototype.recycle = function() {
		this.m_vertices.length = 0;
		this.m_count = 0;
		this.m_radius = 0;
	};
	DistanceProxy2.prototype.getVertexCount = function() {
		return this.m_count;
	};
	DistanceProxy2.prototype.getVertex = function(index) {
		return this.m_vertices[index];
	};
	DistanceProxy2.prototype.getSupport = function(d2) {
		var bestIndex = -1;
		var bestValue = -1e400;
		for (var i = 0; i < this.m_count; ++i) {
			var value = dotVec2(this.m_vertices[i], d2);
			if (value > bestValue) {
				bestIndex = i;
				bestValue = value;
			}
		}
		return bestIndex;
	};
	DistanceProxy2.prototype.getSupportVertex = function(d2) {
		return this.m_vertices[this.getSupport(d2)];
	};
	DistanceProxy2.prototype.set = function(shape, index) {
		shape.computeDistanceProxy(this, index);
	};
	DistanceProxy2.prototype.setVertices = function(vertices, count, radius) {
		this.m_vertices = vertices;
		this.m_count = count;
		this.m_radius = radius;
	};
	return DistanceProxy2;
}();
var SimplexVertex = function() {
	function SimplexVertex2() {
		this.wA = vec2(0, 0);
		this.indexA = 0;
		this.wB = vec2(0, 0);
		this.indexB = 0;
		this.w = vec2(0, 0);
		this.a = 0;
	}
	SimplexVertex2.prototype.recycle = function() {
		this.indexA = 0;
		this.indexB = 0;
		zeroVec2(this.wA);
		zeroVec2(this.wB);
		zeroVec2(this.w);
		this.a = 0;
	};
	SimplexVertex2.prototype.set = function(v3) {
		this.indexA = v3.indexA;
		this.indexB = v3.indexB;
		copyVec2(this.wA, v3.wA);
		copyVec2(this.wB, v3.wB);
		copyVec2(this.w, v3.w);
		this.a = v3.a;
	};
	return SimplexVertex2;
}();
var searchDirection_reuse = vec2(0, 0);
var closestPoint_reuse = vec2(0, 0);
var simplex = new (function() {
	function Simplex2() {
		this.m_v1 = new SimplexVertex();
		this.m_v2 = new SimplexVertex();
		this.m_v3 = new SimplexVertex();
		this.m_v = [
			this.m_v1,
			this.m_v2,
			this.m_v3
		];
	}
	Simplex2.prototype.recycle = function() {
		this.m_v1.recycle();
		this.m_v2.recycle();
		this.m_v3.recycle();
		this.m_count = 0;
	};
	Simplex2.prototype.toString = function() {
		if (this.m_count === 3) return [
			"+" + this.m_count,
			this.m_v1.a,
			this.m_v1.wA.x,
			this.m_v1.wA.y,
			this.m_v1.wB.x,
			this.m_v1.wB.y,
			this.m_v2.a,
			this.m_v2.wA.x,
			this.m_v2.wA.y,
			this.m_v2.wB.x,
			this.m_v2.wB.y,
			this.m_v3.a,
			this.m_v3.wA.x,
			this.m_v3.wA.y,
			this.m_v3.wB.x,
			this.m_v3.wB.y
		].toString();
		else if (this.m_count === 2) return [
			"+" + this.m_count,
			this.m_v1.a,
			this.m_v1.wA.x,
			this.m_v1.wA.y,
			this.m_v1.wB.x,
			this.m_v1.wB.y,
			this.m_v2.a,
			this.m_v2.wA.x,
			this.m_v2.wA.y,
			this.m_v2.wB.x,
			this.m_v2.wB.y
		].toString();
		else if (this.m_count === 1) return [
			"+" + this.m_count,
			this.m_v1.a,
			this.m_v1.wA.x,
			this.m_v1.wA.y,
			this.m_v1.wB.x,
			this.m_v1.wB.y
		].toString();
		else return "+" + this.m_count;
	};
	Simplex2.prototype.readCache = function(cache2, proxyA, transformA, proxyB, transformB) {
		this.m_count = cache2.count;
		for (var i = 0; i < this.m_count; ++i) {
			var v3 = this.m_v[i];
			v3.indexA = cache2.indexA[i];
			v3.indexB = cache2.indexB[i];
			var wALocal = proxyA.getVertex(v3.indexA);
			var wBLocal = proxyB.getVertex(v3.indexB);
			transformVec2(v3.wA, transformA, wALocal);
			transformVec2(v3.wB, transformB, wBLocal);
			subVec2(v3.w, v3.wB, v3.wA);
			v3.a = 0;
		}
		if (this.m_count > 1) {
			var metric1 = cache2.metric;
			var metric2 = this.getMetric();
			if (metric2 < .5 * metric1 || 2 * metric1 < metric2 || metric2 < EPSILON) this.m_count = 0;
		}
		if (this.m_count === 0) {
			var v3 = this.m_v[0];
			v3.indexA = 0;
			v3.indexB = 0;
			var wALocal = proxyA.getVertex(0);
			var wBLocal = proxyB.getVertex(0);
			transformVec2(v3.wA, transformA, wALocal);
			transformVec2(v3.wB, transformB, wBLocal);
			subVec2(v3.w, v3.wB, v3.wA);
			v3.a = 1;
			this.m_count = 1;
		}
	};
	Simplex2.prototype.writeCache = function(cache2) {
		cache2.metric = this.getMetric();
		cache2.count = this.m_count;
		for (var i = 0; i < this.m_count; ++i) {
			cache2.indexA[i] = this.m_v[i].indexA;
			cache2.indexB[i] = this.m_v[i].indexB;
		}
	};
	Simplex2.prototype.getSearchDirection = function() {
		var v13 = this.m_v1;
		var v22 = this.m_v2;
		switch (this.m_count) {
			case 1: return setVec2(searchDirection_reuse, -v13.w.x, -v13.w.y);
			case 2:
				subVec2(e12, v22.w, v13.w);
				if (-crossVec2Vec2(e12, v13.w) > 0) return setVec2(searchDirection_reuse, -e12.y, e12.x);
				else return setVec2(searchDirection_reuse, e12.y, -e12.x);
			default: return zeroVec2(searchDirection_reuse);
		}
	};
	Simplex2.prototype.getClosestPoint = function() {
		var v13 = this.m_v1;
		var v22 = this.m_v2;
		switch (this.m_count) {
			case 0: return zeroVec2(closestPoint_reuse);
			case 1: return copyVec2(closestPoint_reuse, v13.w);
			case 2: return combine2Vec2(closestPoint_reuse, v13.a, v13.w, v22.a, v22.w);
			case 3: return zeroVec2(closestPoint_reuse);
			default: return zeroVec2(closestPoint_reuse);
		}
	};
	Simplex2.prototype.getWitnessPoints = function(pA2, pB2) {
		var v13 = this.m_v1;
		var v22 = this.m_v2;
		var v3 = this.m_v3;
		switch (this.m_count) {
			case 0: break;
			case 1:
				copyVec2(pA2, v13.wA);
				copyVec2(pB2, v13.wB);
				break;
			case 2:
				combine2Vec2(pA2, v13.a, v13.wA, v22.a, v22.wA);
				combine2Vec2(pB2, v13.a, v13.wB, v22.a, v22.wB);
				break;
			case 3:
				combine3Vec2(pA2, v13.a, v13.wA, v22.a, v22.wA, v3.a, v3.wA);
				copyVec2(pB2, pA2);
		}
	};
	Simplex2.prototype.getMetric = function() {
		switch (this.m_count) {
			case 0: return 0;
			case 1: return 0;
			case 2: return distVec2(this.m_v1.w, this.m_v2.w);
			case 3: return crossVec2Vec2(subVec2(temp1, this.m_v2.w, this.m_v1.w), subVec2(temp2, this.m_v3.w, this.m_v1.w));
			default: return 0;
		}
	};
	Simplex2.prototype.solve = function() {
		switch (this.m_count) {
			case 1: break;
			case 2:
				this.solve2();
				break;
			case 3: this.solve3();
		}
	};
	Simplex2.prototype.solve2 = function() {
		var w1 = this.m_v1.w;
		var w2 = this.m_v2.w;
		subVec2(e12, w2, w1);
		var d12_2 = -dotVec2(w1, e12);
		if (d12_2 <= 0) {
			this.m_v1.a = 1;
			this.m_count = 1;
			return;
		}
		var d12_1 = dotVec2(w2, e12);
		if (d12_1 <= 0) {
			this.m_v2.a = 1;
			this.m_count = 1;
			this.m_v1.set(this.m_v2);
			return;
		}
		var inv_d12 = 1 / (d12_1 + d12_2);
		this.m_v1.a = d12_1 * inv_d12;
		this.m_v2.a = d12_2 * inv_d12;
		this.m_count = 2;
	};
	Simplex2.prototype.solve3 = function() {
		var w1 = this.m_v1.w;
		var w2 = this.m_v2.w;
		var w3 = this.m_v3.w;
		subVec2(e12, w2, w1);
		var w1e12 = dotVec2(w1, e12);
		var d12_1 = dotVec2(w2, e12);
		var d12_2 = -w1e12;
		subVec2(e13, w3, w1);
		var w1e13 = dotVec2(w1, e13);
		var d13_1 = dotVec2(w3, e13);
		var d13_2 = -w1e13;
		subVec2(e23, w3, w2);
		var w2e23 = dotVec2(w2, e23);
		var d23_1 = dotVec2(w3, e23);
		var d23_2 = -w2e23;
		var n123 = crossVec2Vec2(e12, e13);
		var d123_1 = n123 * crossVec2Vec2(w2, w3);
		var d123_2 = n123 * crossVec2Vec2(w3, w1);
		var d123_3 = n123 * crossVec2Vec2(w1, w2);
		if (d12_2 <= 0 && d13_2 <= 0) {
			this.m_v1.a = 1;
			this.m_count = 1;
			return;
		}
		if (d12_1 > 0 && d12_2 > 0 && d123_3 <= 0) {
			var inv_d12 = 1 / (d12_1 + d12_2);
			this.m_v1.a = d12_1 * inv_d12;
			this.m_v2.a = d12_2 * inv_d12;
			this.m_count = 2;
			return;
		}
		if (d13_1 > 0 && d13_2 > 0 && d123_2 <= 0) {
			var inv_d13 = 1 / (d13_1 + d13_2);
			this.m_v1.a = d13_1 * inv_d13;
			this.m_v3.a = d13_2 * inv_d13;
			this.m_count = 2;
			this.m_v2.set(this.m_v3);
			return;
		}
		if (d12_1 <= 0 && d23_2 <= 0) {
			this.m_v2.a = 1;
			this.m_count = 1;
			this.m_v1.set(this.m_v2);
			return;
		}
		if (d13_1 <= 0 && d23_1 <= 0) {
			this.m_v3.a = 1;
			this.m_count = 1;
			this.m_v1.set(this.m_v3);
			return;
		}
		if (d23_1 > 0 && d23_2 > 0 && d123_1 <= 0) {
			var inv_d23 = 1 / (d23_1 + d23_2);
			this.m_v2.a = d23_1 * inv_d23;
			this.m_v3.a = d23_2 * inv_d23;
			this.m_count = 2;
			this.m_v1.set(this.m_v3);
			return;
		}
		var inv_d123 = 1 / (d123_1 + d123_2 + d123_3);
		this.m_v1.a = d123_1 * inv_d123;
		this.m_v2.a = d123_2 * inv_d123;
		this.m_v3.a = d123_3 * inv_d123;
		this.m_count = 3;
	};
	return Simplex2;
}())();
var input$1 = new DistanceInput();
var cache$1 = new SimplexCache();
var output$1 = new DistanceOutput();
var testOverlap = function(shapeA, indexA, shapeB, indexB, xfA2, xfB2) {
	input$1.recycle();
	input$1.proxyA.set(shapeA, indexA);
	input$1.proxyB.set(shapeB, indexB);
	copyTransform(input$1.transformA, xfA2);
	copyTransform(input$1.transformB, xfB2);
	input$1.useRadii = true;
	output$1.recycle();
	cache$1.recycle();
	Distance(output$1, cache$1, input$1);
	return output$1.distance < 10 * EPSILON;
};
Distance.testOverlap = testOverlap;
Distance.Input = DistanceInput;
Distance.Output = DistanceOutput;
Distance.Proxy = DistanceProxy;
Distance.Cache = SimplexCache;
(function() {
	function ShapeCastInput2() {
		this.proxyA = new DistanceProxy();
		this.proxyB = new DistanceProxy();
		this.transformA = Transform.identity();
		this.transformB = Transform.identity();
		this.translationB = Vec2.zero();
	}
	ShapeCastInput2.prototype.recycle = function() {
		this.proxyA.recycle();
		this.proxyB.recycle();
		this.transformA.setIdentity();
		this.transformB.setIdentity();
		zeroVec2(this.translationB);
	};
	return ShapeCastInput2;
})();
var math_abs$7 = Math.abs;
var math_max$3 = Math.max;
var TOIInput = function() {
	function TOIInput2() {
		this.proxyA = new DistanceProxy();
		this.proxyB = new DistanceProxy();
		this.sweepA = new Sweep();
		this.sweepB = new Sweep();
	}
	TOIInput2.prototype.recycle = function() {
		this.proxyA.recycle();
		this.proxyB.recycle();
		this.sweepA.recycle();
		this.sweepB.recycle();
		this.tMax = -1;
	};
	return TOIInput2;
}();
var TOIOutputState;
(function(TOIOutputState2) {
	TOIOutputState2[TOIOutputState2["e_unset"] = -1] = "e_unset";
	TOIOutputState2[TOIOutputState2["e_unknown"] = 0] = "e_unknown";
	TOIOutputState2[TOIOutputState2["e_failed"] = 1] = "e_failed";
	TOIOutputState2[TOIOutputState2["e_overlapped"] = 2] = "e_overlapped";
	TOIOutputState2[TOIOutputState2["e_touching"] = 3] = "e_touching";
	TOIOutputState2[TOIOutputState2["e_separated"] = 4] = "e_separated";
})(TOIOutputState || (TOIOutputState = {}));
var TOIOutput = function() {
	function TOIOutput2() {
		this.state = TOIOutputState.e_unset;
		this.t = -1;
	}
	TOIOutput2.prototype.recycle = function() {
		this.state = TOIOutputState.e_unset;
		this.t = -1;
	};
	return TOIOutput2;
}();
stats.toiTime = 0;
stats.toiMaxTime = 0;
stats.toiCalls = 0;
stats.toiIters = 0;
stats.toiMaxIters = 0;
stats.toiRootIters = 0;
stats.toiMaxRootIters = 0;
var distanceInput = new DistanceInput();
var distanceOutput = new DistanceOutput();
var cache$2 = new SimplexCache();
var xfA$1 = transform(0, 0, 0);
var xfB$1 = transform(0, 0, 0);
var temp$4 = vec2(0, 0);
var pointA$2 = vec2(0, 0);
var pointB$2 = vec2(0, 0);
var normal$3 = vec2(0, 0);
var axisA = vec2(0, 0);
var axisB = vec2(0, 0);
var localPointA = vec2(0, 0);
var localPointB = vec2(0, 0);
var TimeOfImpact = function(output2, input2) {
	var timer = Timer.now();
	++stats.toiCalls;
	output2.state = TOIOutputState.e_unknown;
	output2.t = input2.tMax;
	var proxyA = input2.proxyA;
	var proxyB = input2.proxyB;
	var sweepA = input2.sweepA;
	var sweepB = input2.sweepB;
	sweepA.normalize();
	sweepB.normalize();
	var tMax = input2.tMax;
	var totalRadius = proxyA.m_radius + proxyB.m_radius;
	var target = math_max$3(SettingsInternal.linearSlop, totalRadius - 3 * SettingsInternal.linearSlop);
	var tolerance = .25 * SettingsInternal.linearSlop;
	var t1 = 0;
	var k_maxIterations = SettingsInternal.maxTOIIterations;
	var iter = 0;
	cache$2.recycle();
	distanceInput.proxyA.setVertices(proxyA.m_vertices, proxyA.m_count, proxyA.m_radius);
	distanceInput.proxyB.setVertices(proxyB.m_vertices, proxyB.m_count, proxyB.m_radius);
	distanceInput.useRadii = false;
	while (true) {
		sweepA.getTransform(xfA$1, t1);
		sweepB.getTransform(xfB$1, t1);
		copyTransform(distanceInput.transformA, xfA$1);
		copyTransform(distanceInput.transformB, xfB$1);
		Distance(distanceOutput, cache$2, distanceInput);
		if (distanceOutput.distance <= 0) {
			output2.state = TOIOutputState.e_overlapped;
			output2.t = 0;
			break;
		}
		if (distanceOutput.distance < target + tolerance) {
			output2.state = TOIOutputState.e_touching;
			output2.t = t1;
			break;
		}
		separationFunction.initialize(cache$2, proxyA, sweepA, proxyB, sweepB, t1);
		var done = false;
		var t2 = tMax;
		var pushBackIter = 0;
		while (true) {
			var s2 = separationFunction.findMinSeparation(t2);
			if (s2 > target + tolerance) {
				output2.state = TOIOutputState.e_separated;
				output2.t = tMax;
				done = true;
				break;
			}
			if (s2 > target - tolerance) {
				t1 = t2;
				break;
			}
			var s1 = separationFunction.evaluate(t1);
			if (s1 < target - tolerance) {
				output2.state = TOIOutputState.e_failed;
				output2.t = t1;
				done = true;
				break;
			}
			if (s1 <= target + tolerance) {
				output2.state = TOIOutputState.e_touching;
				output2.t = t1;
				done = true;
				break;
			}
			var rootIterCount = 0;
			var a1 = t1;
			var a2 = t2;
			while (true) {
				var t = void 0;
				if (rootIterCount & 1) t = a1 + (target - s1) * (a2 - a1) / (s2 - s1);
				else t = .5 * (a1 + a2);
				++rootIterCount;
				++stats.toiRootIters;
				var s3 = separationFunction.evaluate(t);
				if (math_abs$7(s3 - target) < tolerance) {
					t2 = t;
					break;
				}
				if (s3 > target) {
					a1 = t;
					s1 = s3;
				} else {
					a2 = t;
					s2 = s3;
				}
				if (rootIterCount === 50) break;
			}
			stats.toiMaxRootIters = math_max$3(stats.toiMaxRootIters, rootIterCount);
			++pushBackIter;
			if (pushBackIter === SettingsInternal.maxPolygonVertices) break;
		}
		++iter;
		++stats.toiIters;
		if (done) break;
		if (iter === k_maxIterations) {
			output2.state = TOIOutputState.e_failed;
			output2.t = t1;
			break;
		}
	}
	stats.toiMaxIters = math_max$3(stats.toiMaxIters, iter);
	var time = Timer.diff(timer);
	stats.toiMaxTime = math_max$3(stats.toiMaxTime, time);
	stats.toiTime += time;
	separationFunction.recycle();
};
var SeparationFunctionType;
(function(SeparationFunctionType2) {
	SeparationFunctionType2[SeparationFunctionType2["e_unset"] = -1] = "e_unset";
	SeparationFunctionType2[SeparationFunctionType2["e_points"] = 1] = "e_points";
	SeparationFunctionType2[SeparationFunctionType2["e_faceA"] = 2] = "e_faceA";
	SeparationFunctionType2[SeparationFunctionType2["e_faceB"] = 3] = "e_faceB";
})(SeparationFunctionType || (SeparationFunctionType = {}));
var separationFunction = new (function() {
	function SeparationFunction2() {
		this.m_proxyA = null;
		this.m_proxyB = null;
		this.m_sweepA = null;
		this.m_sweepB = null;
		this.m_type = SeparationFunctionType.e_unset;
		this.m_localPoint = vec2(0, 0);
		this.m_axis = vec2(0, 0);
		this.indexA = -1;
		this.indexB = -1;
	}
	SeparationFunction2.prototype.recycle = function() {
		this.m_proxyA = null;
		this.m_proxyB = null;
		this.m_sweepA = null;
		this.m_sweepB = null;
		this.m_type = SeparationFunctionType.e_unset;
		zeroVec2(this.m_localPoint);
		zeroVec2(this.m_axis);
		this.indexA = -1;
		this.indexB = -1;
	};
	SeparationFunction2.prototype.initialize = function(cache2, proxyA, sweepA, proxyB, sweepB, t1) {
		var count = cache2.count;
		this.m_proxyA = proxyA;
		this.m_proxyB = proxyB;
		this.m_sweepA = sweepA;
		this.m_sweepB = sweepB;
		this.m_sweepA.getTransform(xfA$1, t1);
		this.m_sweepB.getTransform(xfB$1, t1);
		if (count === 1) {
			this.m_type = SeparationFunctionType.e_points;
			var localPointA_1 = this.m_proxyA.getVertex(cache2.indexA[0]);
			var localPointB_1 = this.m_proxyB.getVertex(cache2.indexB[0]);
			transformVec2(pointA$2, xfA$1, localPointA_1);
			transformVec2(pointB$2, xfB$1, localPointB_1);
			subVec2(this.m_axis, pointB$2, pointA$2);
			var s2 = normalizeVec2Length(this.m_axis);
			return s2;
		} else if (cache2.indexA[0] === cache2.indexA[1]) {
			this.m_type = SeparationFunctionType.e_faceB;
			var localPointB1 = proxyB.getVertex(cache2.indexB[0]);
			var localPointB2 = proxyB.getVertex(cache2.indexB[1]);
			crossVec2Num(this.m_axis, subVec2(temp$4, localPointB2, localPointB1), 1);
			normalizeVec2(this.m_axis);
			rotVec2(normal$3, xfB$1.q, this.m_axis);
			combine2Vec2(this.m_localPoint, .5, localPointB1, .5, localPointB2);
			transformVec2(pointB$2, xfB$1, this.m_localPoint);
			var localPointA_2 = proxyA.getVertex(cache2.indexA[0]);
			var s2 = dotVec2(Transform.mulVec2(xfA$1, localPointA_2), normal$3) - dotVec2(pointB$2, normal$3);
			if (s2 < 0) {
				negVec2(this.m_axis);
				s2 = -s2;
			}
			return s2;
		} else {
			this.m_type = SeparationFunctionType.e_faceA;
			var localPointA1 = this.m_proxyA.getVertex(cache2.indexA[0]);
			var localPointA2 = this.m_proxyA.getVertex(cache2.indexA[1]);
			crossVec2Num(this.m_axis, subVec2(temp$4, localPointA2, localPointA1), 1);
			normalizeVec2(this.m_axis);
			rotVec2(normal$3, xfA$1.q, this.m_axis);
			combine2Vec2(this.m_localPoint, .5, localPointA1, .5, localPointA2);
			transformVec2(pointA$2, xfA$1, this.m_localPoint);
			transformVec2(pointB$2, xfB$1, this.m_proxyB.getVertex(cache2.indexB[0]));
			var s2 = dotVec2(pointB$2, normal$3) - dotVec2(pointA$2, normal$3);
			if (s2 < 0) {
				negVec2(this.m_axis);
				s2 = -s2;
			}
			return s2;
		}
	};
	SeparationFunction2.prototype.compute = function(find, t) {
		this.m_sweepA.getTransform(xfA$1, t);
		this.m_sweepB.getTransform(xfB$1, t);
		switch (this.m_type) {
			case SeparationFunctionType.e_points:
				if (find) {
					derotVec2(axisA, xfA$1.q, this.m_axis);
					derotVec2(axisB, xfB$1.q, scaleVec2(temp$4, -1, this.m_axis));
					this.indexA = this.m_proxyA.getSupport(axisA);
					this.indexB = this.m_proxyB.getSupport(axisB);
				}
				copyVec2(localPointA, this.m_proxyA.getVertex(this.indexA));
				copyVec2(localPointB, this.m_proxyB.getVertex(this.indexB));
				transformVec2(pointA$2, xfA$1, localPointA);
				transformVec2(pointB$2, xfB$1, localPointB);
				var sep = dotVec2(pointB$2, this.m_axis) - dotVec2(pointA$2, this.m_axis);
				return sep;
			case SeparationFunctionType.e_faceA:
				rotVec2(normal$3, xfA$1.q, this.m_axis);
				transformVec2(pointA$2, xfA$1, this.m_localPoint);
				if (find) {
					derotVec2(axisB, xfB$1.q, scaleVec2(temp$4, -1, normal$3));
					this.indexA = -1;
					this.indexB = this.m_proxyB.getSupport(axisB);
				}
				copyVec2(localPointB, this.m_proxyB.getVertex(this.indexB));
				transformVec2(pointB$2, xfB$1, localPointB);
				var sep = dotVec2(pointB$2, normal$3) - dotVec2(pointA$2, normal$3);
				return sep;
			case SeparationFunctionType.e_faceB:
				rotVec2(normal$3, xfB$1.q, this.m_axis);
				transformVec2(pointB$2, xfB$1, this.m_localPoint);
				if (find) {
					derotVec2(axisA, xfA$1.q, scaleVec2(temp$4, -1, normal$3));
					this.indexB = -1;
					this.indexA = this.m_proxyA.getSupport(axisA);
				}
				copyVec2(localPointA, this.m_proxyA.getVertex(this.indexA));
				transformVec2(pointA$2, xfA$1, localPointA);
				var sep = dotVec2(pointA$2, normal$3) - dotVec2(pointB$2, normal$3);
				return sep;
			default:
				if (find) {
					this.indexA = -1;
					this.indexB = -1;
				}
				return 0;
		}
	};
	SeparationFunction2.prototype.findMinSeparation = function(t) {
		return this.compute(true, t);
	};
	SeparationFunction2.prototype.evaluate = function(t) {
		return this.compute(false, t);
	};
	return SeparationFunction2;
}())();
TimeOfImpact.Input = TOIInput;
TimeOfImpact.Output = TOIOutput;
var math_abs$6 = Math.abs;
var math_sqrt$3 = Math.sqrt;
var math_min$5 = Math.min;
var TimeStep = function() {
	function TimeStep2() {
		this.dt = 0;
		this.inv_dt = 0;
		this.velocityIterations = 0;
		this.positionIterations = 0;
		this.warmStarting = false;
		this.blockSolve = true;
		this.inv_dt0 = 0;
		this.dtRatio = 1;
	}
	TimeStep2.prototype.reset = function(dt) {
		if (this.dt > 0) this.inv_dt0 = this.inv_dt;
		this.dt = dt;
		this.inv_dt = dt == 0 ? 0 : 1 / dt;
		this.dtRatio = dt * this.inv_dt0;
	};
	return TimeStep2;
}();
var s_subStep = new TimeStep();
var c = vec2(0, 0);
var v = vec2(0, 0);
var translation = vec2(0, 0);
var input = new TOIInput();
var output = new TOIOutput();
var backup = new Sweep();
var backup1 = new Sweep();
var backup2 = new Sweep();
var ContactImpulse = function() {
	function ContactImpulse2(contact) {
		this.contact = contact;
		this.normals = [];
		this.tangents = [];
	}
	ContactImpulse2.prototype.recycle = function() {
		this.normals.length = 0;
		this.tangents.length = 0;
	};
	Object.defineProperty(ContactImpulse2.prototype, "normalImpulses", {
		get: function() {
			var contact = this.contact;
			var normals = this.normals;
			normals.length = 0;
			for (var p = 0; p < contact.v_points.length; ++p) normals.push(contact.v_points[p].normalImpulse);
			return normals;
		},
		enumerable: false,
		configurable: true
	});
	Object.defineProperty(ContactImpulse2.prototype, "tangentImpulses", {
		get: function() {
			var contact = this.contact;
			var tangents = this.tangents;
			tangents.length = 0;
			for (var p = 0; p < contact.v_points.length; ++p) tangents.push(contact.v_points[p].tangentImpulse);
			return tangents;
		},
		enumerable: false,
		configurable: true
	});
	return ContactImpulse2;
}();
var Solver = function() {
	function Solver2(world) {
		this.m_world = world;
		this.m_stack = [];
		this.m_bodies = [];
		this.m_contacts = [];
		this.m_joints = [];
	}
	Solver2.prototype.clear = function() {
		this.m_stack.length = 0;
		this.m_bodies.length = 0;
		this.m_contacts.length = 0;
		this.m_joints.length = 0;
	};
	Solver2.prototype.addBody = function(body) {
		this.m_bodies.push(body);
	};
	Solver2.prototype.addContact = function(contact) {
		this.m_contacts.push(contact);
	};
	Solver2.prototype.addJoint = function(joint) {
		this.m_joints.push(joint);
	};
	Solver2.prototype.solveWorld = function(step) {
		var world = this.m_world;
		for (var b2 = world.m_bodyList; b2; b2 = b2.m_next) b2.m_islandFlag = false;
		for (var c_1 = world.m_contactList; c_1; c_1 = c_1.m_next) c_1.m_islandFlag = false;
		for (var j = world.m_jointList; j; j = j.m_next) j.m_islandFlag = false;
		var stack = this.m_stack;
		for (var seed = world.m_bodyList; seed; seed = seed.m_next) {
			if (seed.m_islandFlag) continue;
			if (seed.isAwake() == false || seed.isActive() == false) continue;
			if (seed.isStatic()) continue;
			this.clear();
			stack.push(seed);
			seed.m_islandFlag = true;
			while (stack.length > 0) {
				var b2 = stack.pop();
				this.addBody(b2);
				b2.m_awakeFlag = true;
				if (b2.isStatic()) continue;
				for (var ce = b2.m_contactList; ce; ce = ce.next) {
					var contact = ce.contact;
					if (contact.m_islandFlag) continue;
					if (contact.isEnabled() == false || contact.isTouching() == false) continue;
					var sensorA = contact.m_fixtureA.m_isSensor;
					var sensorB = contact.m_fixtureB.m_isSensor;
					if (sensorA || sensorB) continue;
					this.addContact(contact);
					contact.m_islandFlag = true;
					var other = ce.other;
					if (other.m_islandFlag) continue;
					stack.push(other);
					other.m_islandFlag = true;
				}
				for (var je = b2.m_jointList; je; je = je.next) {
					if (je.joint.m_islandFlag == true) continue;
					var other = je.other;
					if (other.isActive() == false) continue;
					this.addJoint(je.joint);
					je.joint.m_islandFlag = true;
					if (other.m_islandFlag) continue;
					stack.push(other);
					other.m_islandFlag = true;
				}
			}
			this.solveIsland(step);
			for (var i = 0; i < this.m_bodies.length; ++i) {
				var b2 = this.m_bodies[i];
				if (b2.isStatic()) b2.m_islandFlag = false;
			}
		}
	};
	Solver2.prototype.solveIsland = function(step) {
		var world = this.m_world;
		var gravity = world.m_gravity;
		var allowSleep = world.m_allowSleep;
		var h = step.dt;
		for (var i = 0; i < this.m_bodies.length; ++i) {
			var body = this.m_bodies[i];
			copyVec2(c, body.m_sweep.c);
			var a2 = body.m_sweep.a;
			copyVec2(v, body.m_linearVelocity);
			var w = body.m_angularVelocity;
			copyVec2(body.m_sweep.c0, body.m_sweep.c);
			body.m_sweep.a0 = body.m_sweep.a;
			if (body.isDynamic()) {
				plusScaleVec2(v, h * body.m_gravityScale, gravity);
				plusScaleVec2(v, h * body.m_invMass, body.m_force);
				w += h * body.m_invI * body.m_torque;
				scaleVec2(v, 1 / (1 + h * body.m_linearDamping), v);
				w *= 1 / (1 + h * body.m_angularDamping);
			}
			copyVec2(body.c_position.c, c);
			body.c_position.a = a2;
			copyVec2(body.c_velocity.v, v);
			body.c_velocity.w = w;
		}
		for (var i = 0; i < this.m_contacts.length; ++i) {
			var contact = this.m_contacts[i];
			contact.initConstraint(step);
		}
		for (var i = 0; i < this.m_contacts.length; ++i) {
			var contact = this.m_contacts[i];
			contact.initVelocityConstraint(step);
		}
		if (step.warmStarting) for (var i = 0; i < this.m_contacts.length; ++i) {
			var contact = this.m_contacts[i];
			contact.warmStartConstraint(step);
		}
		for (var i = 0; i < this.m_joints.length; ++i) {
			var joint = this.m_joints[i];
			joint.initVelocityConstraints(step);
		}
		for (var i = 0; i < step.velocityIterations; ++i) {
			for (var j = 0; j < this.m_joints.length; ++j) {
				var joint = this.m_joints[j];
				joint.solveVelocityConstraints(step);
			}
			for (var j = 0; j < this.m_contacts.length; ++j) {
				var contact = this.m_contacts[j];
				contact.solveVelocityConstraint(step);
			}
		}
		for (var i = 0; i < this.m_contacts.length; ++i) {
			var contact = this.m_contacts[i];
			contact.storeConstraintImpulses(step);
		}
		for (var i = 0; i < this.m_bodies.length; ++i) {
			var body = this.m_bodies[i];
			copyVec2(c, body.c_position.c);
			var a2 = body.c_position.a;
			copyVec2(v, body.c_velocity.v);
			var w = body.c_velocity.w;
			scaleVec2(translation, h, v);
			var translationLengthSqr = lengthSqrVec2(translation);
			if (translationLengthSqr > SettingsInternal.maxTranslationSquared) {
				var ratio = SettingsInternal.maxTranslation / math_sqrt$3(translationLengthSqr);
				mulVec2(v, ratio);
			}
			var rotation2 = h * w;
			if (rotation2 * rotation2 > SettingsInternal.maxRotationSquared) {
				var ratio = SettingsInternal.maxRotation / math_abs$6(rotation2);
				w *= ratio;
			}
			plusScaleVec2(c, h, v);
			a2 += h * w;
			copyVec2(body.c_position.c, c);
			body.c_position.a = a2;
			copyVec2(body.c_velocity.v, v);
			body.c_velocity.w = w;
		}
		var positionSolved = false;
		for (var i = 0; i < step.positionIterations; ++i) {
			var minSeparation = 0;
			for (var j = 0; j < this.m_contacts.length; ++j) {
				var contact = this.m_contacts[j];
				var separation = contact.solvePositionConstraint(step);
				minSeparation = math_min$5(minSeparation, separation);
			}
			var contactsOkay = minSeparation >= -3 * SettingsInternal.linearSlop;
			var jointsOkay = true;
			for (var j = 0; j < this.m_joints.length; ++j) {
				var joint = this.m_joints[j];
				var jointOkay = joint.solvePositionConstraints(step);
				jointsOkay = jointsOkay && jointOkay;
			}
			if (contactsOkay && jointsOkay) {
				positionSolved = true;
				break;
			}
		}
		for (var i = 0; i < this.m_bodies.length; ++i) {
			var body = this.m_bodies[i];
			copyVec2(body.m_sweep.c, body.c_position.c);
			body.m_sweep.a = body.c_position.a;
			copyVec2(body.m_linearVelocity, body.c_velocity.v);
			body.m_angularVelocity = body.c_velocity.w;
			body.synchronizeTransform();
		}
		this.postSolveIsland();
		if (allowSleep) {
			var minSleepTime = 1e400;
			var linTolSqr = SettingsInternal.linearSleepToleranceSqr;
			var angTolSqr = SettingsInternal.angularSleepToleranceSqr;
			for (var i = 0; i < this.m_bodies.length; ++i) {
				var body = this.m_bodies[i];
				if (body.isStatic()) continue;
				if (body.m_autoSleepFlag == false || body.m_angularVelocity * body.m_angularVelocity > angTolSqr || lengthSqrVec2(body.m_linearVelocity) > linTolSqr) {
					body.m_sleepTime = 0;
					minSleepTime = 0;
				} else {
					body.m_sleepTime += h;
					minSleepTime = math_min$5(minSleepTime, body.m_sleepTime);
				}
			}
			if (minSleepTime >= SettingsInternal.timeToSleep && positionSolved) for (var i = 0; i < this.m_bodies.length; ++i) {
				var body = this.m_bodies[i];
				body.setAwake(false);
			}
		}
	};
	Solver2.prototype.solveWorldTOI = function(step) {
		var world = this.m_world;
		if (world.m_stepComplete) {
			for (var b2 = world.m_bodyList; b2; b2 = b2.m_next) {
				b2.m_islandFlag = false;
				b2.m_sweep.alpha0 = 0;
			}
			for (var c_2 = world.m_contactList; c_2; c_2 = c_2.m_next) {
				c_2.m_toiFlag = false;
				c_2.m_islandFlag = false;
				c_2.m_toiCount = 0;
				c_2.m_toi = 1;
			}
		}
		while (true) {
			var minContact = null;
			var minAlpha = 1;
			for (var c_3 = world.m_contactList; c_3; c_3 = c_3.m_next) {
				if (c_3.isEnabled() == false) continue;
				if (c_3.m_toiCount > SettingsInternal.maxSubSteps) continue;
				var alpha = 1;
				if (c_3.m_toiFlag) alpha = c_3.m_toi;
				else {
					var fA_1 = c_3.getFixtureA();
					var fB_1 = c_3.getFixtureB();
					if (fA_1.isSensor() || fB_1.isSensor()) continue;
					var bA_1 = fA_1.getBody();
					var bB_1 = fB_1.getBody();
					var activeA = bA_1.isAwake() && !bA_1.isStatic();
					var activeB = bB_1.isAwake() && !bB_1.isStatic();
					if (activeA == false && activeB == false) continue;
					var collideA = bA_1.isBullet() || !bA_1.isDynamic();
					var collideB = bB_1.isBullet() || !bB_1.isDynamic();
					if (collideA == false && collideB == false) continue;
					var alpha0 = bA_1.m_sweep.alpha0;
					if (bA_1.m_sweep.alpha0 < bB_1.m_sweep.alpha0) {
						alpha0 = bB_1.m_sweep.alpha0;
						bA_1.m_sweep.advance(alpha0);
					} else if (bB_1.m_sweep.alpha0 < bA_1.m_sweep.alpha0) {
						alpha0 = bA_1.m_sweep.alpha0;
						bB_1.m_sweep.advance(alpha0);
					}
					var indexA = c_3.getChildIndexA();
					var indexB = c_3.getChildIndexB();
					input.proxyA.set(fA_1.getShape(), indexA);
					input.proxyB.set(fB_1.getShape(), indexB);
					input.sweepA.set(bA_1.m_sweep);
					input.sweepB.set(bB_1.m_sweep);
					input.tMax = 1;
					TimeOfImpact(output, input);
					var beta = output.t;
					if (output.state == TOIOutputState.e_touching) alpha = math_min$5(alpha0 + (1 - alpha0) * beta, 1);
					else alpha = 1;
					c_3.m_toi = alpha;
					c_3.m_toiFlag = true;
				}
				if (alpha < minAlpha) {
					minContact = c_3;
					minAlpha = alpha;
				}
			}
			if (minContact == null || 1 - 10 * EPSILON < minAlpha) {
				world.m_stepComplete = true;
				break;
			}
			var fA = minContact.getFixtureA();
			var fB = minContact.getFixtureB();
			var bA = fA.getBody();
			var bB = fB.getBody();
			backup1.set(bA.m_sweep);
			backup2.set(bB.m_sweep);
			bA.advance(minAlpha);
			bB.advance(minAlpha);
			minContact.update(world);
			minContact.m_toiFlag = false;
			++minContact.m_toiCount;
			if (minContact.isEnabled() == false || minContact.isTouching() == false) {
				minContact.setEnabled(false);
				bA.m_sweep.set(backup1);
				bB.m_sweep.set(backup2);
				bA.synchronizeTransform();
				bB.synchronizeTransform();
				continue;
			}
			bA.setAwake(true);
			bB.setAwake(true);
			this.clear();
			this.addBody(bA);
			this.addBody(bB);
			this.addContact(minContact);
			bA.m_islandFlag = true;
			bB.m_islandFlag = true;
			minContact.m_islandFlag = true;
			var bodies = [bA, bB];
			for (var i = 0; i < bodies.length; ++i) {
				var body = bodies[i];
				if (body.isDynamic()) for (var ce = body.m_contactList; ce; ce = ce.next) {
					var contact = ce.contact;
					if (contact.m_islandFlag) continue;
					var other = ce.other;
					if (other.isDynamic() && !body.isBullet() && !other.isBullet()) continue;
					var sensorA = contact.m_fixtureA.m_isSensor;
					var sensorB = contact.m_fixtureB.m_isSensor;
					if (sensorA || sensorB) continue;
					backup.set(other.m_sweep);
					if (other.m_islandFlag == false) other.advance(minAlpha);
					contact.update(world);
					if (contact.isEnabled() == false || contact.isTouching() == false) {
						other.m_sweep.set(backup);
						other.synchronizeTransform();
						continue;
					}
					contact.m_islandFlag = true;
					this.addContact(contact);
					if (other.m_islandFlag) continue;
					other.m_islandFlag = true;
					if (!other.isStatic()) other.setAwake(true);
					this.addBody(other);
				}
			}
			s_subStep.reset((1 - minAlpha) * step.dt);
			s_subStep.dtRatio = 1;
			s_subStep.positionIterations = 20;
			s_subStep.velocityIterations = step.velocityIterations;
			s_subStep.warmStarting = false;
			this.solveIslandTOI(s_subStep, bA, bB);
			for (var i = 0; i < this.m_bodies.length; ++i) {
				var body = this.m_bodies[i];
				body.m_islandFlag = false;
				if (!body.isDynamic()) continue;
				body.synchronizeFixtures();
				for (var ce = body.m_contactList; ce; ce = ce.next) {
					ce.contact.m_toiFlag = false;
					ce.contact.m_islandFlag = false;
				}
			}
			world.findNewContacts();
			if (world.m_subStepping) {
				world.m_stepComplete = false;
				break;
			}
		}
	};
	Solver2.prototype.solveIslandTOI = function(subStep, toiA, toiB) {
		for (var i = 0; i < this.m_bodies.length; ++i) {
			var body = this.m_bodies[i];
			copyVec2(body.c_position.c, body.m_sweep.c);
			body.c_position.a = body.m_sweep.a;
			copyVec2(body.c_velocity.v, body.m_linearVelocity);
			body.c_velocity.w = body.m_angularVelocity;
		}
		for (var i = 0; i < this.m_contacts.length; ++i) {
			var contact = this.m_contacts[i];
			contact.initConstraint(subStep);
		}
		for (var i = 0; i < subStep.positionIterations; ++i) {
			var minSeparation = 0;
			for (var j = 0; j < this.m_contacts.length; ++j) {
				var contact = this.m_contacts[j];
				var separation = contact.solvePositionConstraintTOI(subStep, toiA, toiB);
				minSeparation = math_min$5(minSeparation, separation);
			}
			if (minSeparation >= -1.5 * SettingsInternal.linearSlop) break;
		}
		var i;
		copyVec2(toiA.m_sweep.c0, toiA.c_position.c);
		toiA.m_sweep.a0 = toiA.c_position.a;
		copyVec2(toiB.m_sweep.c0, toiB.c_position.c);
		toiB.m_sweep.a0 = toiB.c_position.a;
		for (var i = 0; i < this.m_contacts.length; ++i) {
			var contact = this.m_contacts[i];
			contact.initVelocityConstraint(subStep);
		}
		for (var i = 0; i < subStep.velocityIterations; ++i) for (var j = 0; j < this.m_contacts.length; ++j) {
			var contact = this.m_contacts[j];
			contact.solveVelocityConstraint(subStep);
		}
		var h = subStep.dt;
		for (var i = 0; i < this.m_bodies.length; ++i) {
			var body = this.m_bodies[i];
			copyVec2(c, body.c_position.c);
			var a2 = body.c_position.a;
			copyVec2(v, body.c_velocity.v);
			var w = body.c_velocity.w;
			scaleVec2(translation, h, v);
			var translationLengthSqr = lengthSqrVec2(translation);
			if (translationLengthSqr > SettingsInternal.maxTranslationSquared) {
				var ratio = SettingsInternal.maxTranslation / math_sqrt$3(translationLengthSqr);
				mulVec2(v, ratio);
			}
			var rotation2 = h * w;
			if (rotation2 * rotation2 > SettingsInternal.maxRotationSquared) {
				var ratio = SettingsInternal.maxRotation / math_abs$6(rotation2);
				w *= ratio;
			}
			plusScaleVec2(c, h, v);
			a2 += h * w;
			copyVec2(body.c_position.c, c);
			body.c_position.a = a2;
			copyVec2(body.c_velocity.v, v);
			body.c_velocity.w = w;
			copyVec2(body.m_sweep.c, c);
			body.m_sweep.a = a2;
			copyVec2(body.m_linearVelocity, v);
			body.m_angularVelocity = w;
			body.synchronizeTransform();
		}
		this.postSolveIsland();
	};
	Solver2.prototype.postSolveIsland = function() {
		for (var c_5 = 0; c_5 < this.m_contacts.length; ++c_5) {
			var contact = this.m_contacts[c_5];
			this.m_world.postSolve(contact, contact.m_impulse);
		}
	};
	return Solver2;
}();
Solver.TimeStep = TimeStep;
var Mat22 = function() {
	function Mat222(a2, b2, c2, d2) {
		if (typeof a2 === "object" && a2 !== null) {
			this.ex = Vec2.clone(a2);
			this.ey = Vec2.clone(b2);
		} else if (typeof a2 === "number") {
			this.ex = Vec2.neo(a2, c2);
			this.ey = Vec2.neo(b2, d2);
		} else {
			this.ex = Vec2.zero();
			this.ey = Vec2.zero();
		}
	}
	Mat222.prototype.toString = function() {
		return JSON.stringify(this);
	};
	Mat222.isValid = function(obj) {
		if (obj === null || typeof obj === "undefined") return false;
		return Vec2.isValid(obj.ex) && Vec2.isValid(obj.ey);
	};
	Mat222.assert = function(o) {};
	Mat222.prototype.set = function(a2, b2, c2, d2) {
		if (typeof a2 === "number" && typeof b2 === "number" && typeof c2 === "number" && typeof d2 === "number") {
			this.ex.setNum(a2, c2);
			this.ey.setNum(b2, d2);
		} else if (typeof a2 === "object" && typeof b2 === "object") {
			this.ex.setVec2(a2);
			this.ey.setVec2(b2);
		} else if (typeof a2 === "object") {
			this.ex.setVec2(a2.ex);
			this.ey.setVec2(a2.ey);
		}
	};
	Mat222.prototype.setIdentity = function() {
		this.ex.x = 1;
		this.ey.x = 0;
		this.ex.y = 0;
		this.ey.y = 1;
	};
	Mat222.prototype.setZero = function() {
		this.ex.x = 0;
		this.ey.x = 0;
		this.ex.y = 0;
		this.ey.y = 0;
	};
	Mat222.prototype.getInverse = function() {
		var a2 = this.ex.x;
		var b2 = this.ey.x;
		var c2 = this.ex.y;
		var d2 = this.ey.y;
		var det = a2 * d2 - b2 * c2;
		if (det !== 0) det = 1 / det;
		var imx = new Mat222();
		imx.ex.x = det * d2;
		imx.ey.x = -det * b2;
		imx.ex.y = -det * c2;
		imx.ey.y = det * a2;
		return imx;
	};
	Mat222.prototype.solve = function(v3) {
		var a2 = this.ex.x;
		var b2 = this.ey.x;
		var c2 = this.ex.y;
		var d2 = this.ey.y;
		var det = a2 * d2 - b2 * c2;
		if (det !== 0) det = 1 / det;
		var w = Vec2.zero();
		w.x = det * (d2 * v3.x - b2 * v3.y);
		w.y = det * (a2 * v3.y - c2 * v3.x);
		return w;
	};
	Mat222.mul = function(mx, v3) {
		if (v3 && "x" in v3 && "y" in v3) {
			var x2 = mx.ex.x * v3.x + mx.ey.x * v3.y;
			var y = mx.ex.y * v3.x + mx.ey.y * v3.y;
			return Vec2.neo(x2, y);
		} else if (v3 && "ex" in v3 && "ey" in v3) return new Mat222(mx.ex.x * v3.ex.x + mx.ey.x * v3.ex.y, mx.ex.x * v3.ey.x + mx.ey.x * v3.ey.y, mx.ex.y * v3.ex.x + mx.ey.y * v3.ex.y, mx.ex.y * v3.ey.x + mx.ey.y * v3.ey.y);
	};
	Mat222.mulVec2 = function(mx, v3) {
		var x2 = mx.ex.x * v3.x + mx.ey.x * v3.y;
		var y = mx.ex.y * v3.x + mx.ey.y * v3.y;
		return Vec2.neo(x2, y);
	};
	Mat222.mulMat22 = function(mx, v3) {
		return new Mat222(mx.ex.x * v3.ex.x + mx.ey.x * v3.ex.y, mx.ex.x * v3.ey.x + mx.ey.x * v3.ey.y, mx.ex.y * v3.ex.x + mx.ey.y * v3.ex.y, mx.ex.y * v3.ey.x + mx.ey.y * v3.ey.y);
	};
	Mat222.mulT = function(mx, v3) {
		if (v3 && "x" in v3 && "y" in v3) return Vec2.neo(Vec2.dot(v3, mx.ex), Vec2.dot(v3, mx.ey));
		else if (v3 && "ex" in v3 && "ey" in v3) return new Mat222(Vec2.neo(Vec2.dot(mx.ex, v3.ex), Vec2.dot(mx.ey, v3.ex)), Vec2.neo(Vec2.dot(mx.ex, v3.ey), Vec2.dot(mx.ey, v3.ey)));
	};
	Mat222.mulTVec2 = function(mx, v3) {
		return Vec2.neo(Vec2.dot(v3, mx.ex), Vec2.dot(v3, mx.ey));
	};
	Mat222.mulTMat22 = function(mx, v3) {
		return new Mat222(Vec2.neo(Vec2.dot(mx.ex, v3.ex), Vec2.dot(mx.ey, v3.ex)), Vec2.neo(Vec2.dot(mx.ex, v3.ey), Vec2.dot(mx.ey, v3.ey)));
	};
	Mat222.abs = function(mx) {
		return new Mat222(Vec2.abs(mx.ex), Vec2.abs(mx.ey));
	};
	Mat222.add = function(mx1, mx2) {
		return new Mat222(Vec2.add(mx1.ex, mx2.ex), Vec2.add(mx1.ey, mx2.ey));
	};
	return Mat222;
}();
var math_sqrt$2 = Math.sqrt;
var pointA$1 = vec2(0, 0);
var pointB$1 = vec2(0, 0);
var temp$3 = vec2(0, 0);
var cA$1 = vec2(0, 0);
var cB$1 = vec2(0, 0);
var dist$1 = vec2(0, 0);
var planePoint$2 = vec2(0, 0);
var clipPoint$1 = vec2(0, 0);
var ManifoldType;
(function(ManifoldType2) {
	ManifoldType2[ManifoldType2["e_unset"] = -1] = "e_unset";
	ManifoldType2[ManifoldType2["e_circles"] = 0] = "e_circles";
	ManifoldType2[ManifoldType2["e_faceA"] = 1] = "e_faceA";
	ManifoldType2[ManifoldType2["e_faceB"] = 2] = "e_faceB";
})(ManifoldType || (ManifoldType = {}));
var ContactFeatureType;
(function(ContactFeatureType2) {
	ContactFeatureType2[ContactFeatureType2["e_unset"] = -1] = "e_unset";
	ContactFeatureType2[ContactFeatureType2["e_vertex"] = 0] = "e_vertex";
	ContactFeatureType2[ContactFeatureType2["e_face"] = 1] = "e_face";
})(ContactFeatureType || (ContactFeatureType = {}));
var PointState;
(function(PointState2) {
	PointState2[PointState2["nullState"] = 0] = "nullState";
	PointState2[PointState2["addState"] = 1] = "addState";
	PointState2[PointState2["persistState"] = 2] = "persistState";
	PointState2[PointState2["removeState"] = 3] = "removeState";
})(PointState || (PointState = {}));
var ClipVertex = function() {
	function ClipVertex2() {
		this.v = vec2(0, 0);
		this.id = new ContactID();
	}
	ClipVertex2.prototype.set = function(o) {
		copyVec2(this.v, o.v);
		this.id.set(o.id);
	};
	ClipVertex2.prototype.recycle = function() {
		zeroVec2(this.v);
		this.id.recycle();
	};
	return ClipVertex2;
}();
var Manifold = function() {
	function Manifold2() {
		this.localNormal = vec2(0, 0);
		this.localPoint = vec2(0, 0);
		this.points = [new ManifoldPoint(), new ManifoldPoint()];
		this.pointCount = 0;
	}
	Manifold2.prototype.set = function(that) {
		this.type = that.type;
		copyVec2(this.localNormal, that.localNormal);
		copyVec2(this.localPoint, that.localPoint);
		this.pointCount = that.pointCount;
		this.points[0].set(that.points[0]);
		this.points[1].set(that.points[1]);
	};
	Manifold2.prototype.recycle = function() {
		this.type = ManifoldType.e_unset;
		zeroVec2(this.localNormal);
		zeroVec2(this.localPoint);
		this.pointCount = 0;
		this.points[0].recycle();
		this.points[1].recycle();
	};
	Manifold2.prototype.getWorldManifold = function(wm, xfA2, radiusA, xfB2, radiusB) {
		if (this.pointCount == 0) return wm;
		wm = wm || new WorldManifold();
		wm.pointCount = this.pointCount;
		var normal3 = wm.normal;
		var points = wm.points;
		var separations = wm.separations;
		switch (this.type) {
			case ManifoldType.e_circles:
				setVec2(normal3, 1, 0);
				var manifoldPoint = this.points[0];
				transformVec2(pointA$1, xfA2, this.localPoint);
				transformVec2(pointB$1, xfB2, manifoldPoint.localPoint);
				subVec2(dist$1, pointB$1, pointA$1);
				var lengthSqr = lengthSqrVec2(dist$1);
				if (lengthSqr > EPSILON * EPSILON) scaleVec2(normal3, 1 / math_sqrt$2(lengthSqr), dist$1);
				combine2Vec2(cA$1, 1, pointA$1, radiusA, normal3);
				combine2Vec2(cB$1, 1, pointB$1, -radiusB, normal3);
				combine2Vec2(points[0], .5, cA$1, .5, cB$1);
				separations[0] = dotVec2(subVec2(temp$3, cB$1, cA$1), normal3);
				break;
			case ManifoldType.e_faceA:
				rotVec2(normal3, xfA2.q, this.localNormal);
				transformVec2(planePoint$2, xfA2, this.localPoint);
				for (var i = 0; i < this.pointCount; ++i) {
					var manifoldPoint = this.points[i];
					transformVec2(clipPoint$1, xfB2, manifoldPoint.localPoint);
					combine2Vec2(cA$1, 1, clipPoint$1, radiusA - dotVec2(subVec2(temp$3, clipPoint$1, planePoint$2), normal3), normal3);
					combine2Vec2(cB$1, 1, clipPoint$1, -radiusB, normal3);
					combine2Vec2(points[i], .5, cA$1, .5, cB$1);
					separations[i] = dotVec2(subVec2(temp$3, cB$1, cA$1), normal3);
				}
				break;
			case ManifoldType.e_faceB:
				rotVec2(normal3, xfB2.q, this.localNormal);
				transformVec2(planePoint$2, xfB2, this.localPoint);
				for (var i = 0; i < this.pointCount; ++i) {
					var manifoldPoint = this.points[i];
					transformVec2(clipPoint$1, xfA2, manifoldPoint.localPoint);
					combine2Vec2(cB$1, 1, clipPoint$1, radiusB - dotVec2(subVec2(temp$3, clipPoint$1, planePoint$2), normal3), normal3);
					combine2Vec2(cA$1, 1, clipPoint$1, -radiusA, normal3);
					combine2Vec2(points[i], .5, cA$1, .5, cB$1);
					separations[i] = dotVec2(subVec2(temp$3, cA$1, cB$1), normal3);
				}
				negVec2(normal3);
		}
		return wm;
	};
	Manifold2.clipSegmentToLine = clipSegmentToLine;
	Manifold2.ClipVertex = ClipVertex;
	Manifold2.getPointStates = getPointStates;
	Manifold2.PointState = PointState;
	return Manifold2;
}();
var ManifoldPoint = function() {
	function ManifoldPoint2() {
		this.localPoint = vec2(0, 0);
		this.normalImpulse = 0;
		this.tangentImpulse = 0;
		this.id = new ContactID();
	}
	ManifoldPoint2.prototype.set = function(that) {
		copyVec2(this.localPoint, that.localPoint);
		this.normalImpulse = that.normalImpulse;
		this.tangentImpulse = that.tangentImpulse;
		this.id.set(that.id);
	};
	ManifoldPoint2.prototype.recycle = function() {
		zeroVec2(this.localPoint);
		this.normalImpulse = 0;
		this.tangentImpulse = 0;
		this.id.recycle();
	};
	return ManifoldPoint2;
}();
var ContactID = function() {
	function ContactID2() {
		this.key = -1;
		this.indexA = -1;
		this.indexB = -1;
		this.typeA = ContactFeatureType.e_unset;
		this.typeB = ContactFeatureType.e_unset;
	}
	ContactID2.prototype.setFeatures = function(indexA, typeA, indexB, typeB) {
		this.indexA = indexA;
		this.indexB = indexB;
		this.typeA = typeA;
		this.typeB = typeB;
		this.key = this.indexA + this.indexB * 4 + this.typeA * 16 + this.typeB * 64;
	};
	ContactID2.prototype.set = function(that) {
		this.indexA = that.indexA;
		this.indexB = that.indexB;
		this.typeA = that.typeA;
		this.typeB = that.typeB;
		this.key = this.indexA + this.indexB * 4 + this.typeA * 16 + this.typeB * 64;
	};
	ContactID2.prototype.swapFeatures = function() {
		var indexA = this.indexA;
		var indexB = this.indexB;
		var typeA = this.typeA;
		var typeB = this.typeB;
		this.indexA = indexB;
		this.indexB = indexA;
		this.typeA = typeB;
		this.typeB = typeA;
		this.key = this.indexA + this.indexB * 4 + this.typeA * 16 + this.typeB * 64;
	};
	ContactID2.prototype.recycle = function() {
		this.indexA = 0;
		this.indexB = 0;
		this.typeA = ContactFeatureType.e_unset;
		this.typeB = ContactFeatureType.e_unset;
		this.key = -1;
	};
	return ContactID2;
}();
var WorldManifold = function() {
	function WorldManifold2() {
		this.normal = vec2(0, 0);
		this.points = [vec2(0, 0), vec2(0, 0)];
		this.separations = [0, 0];
		this.pointCount = 0;
	}
	WorldManifold2.prototype.recycle = function() {
		zeroVec2(this.normal);
		zeroVec2(this.points[0]);
		zeroVec2(this.points[1]);
		this.separations[0] = 0;
		this.separations[1] = 0;
		this.pointCount = 0;
	};
	return WorldManifold2;
}();
function getPointStates(state1, state2, manifold1, manifold2) {
	for (var i = 0; i < manifold1.pointCount; ++i) {
		var id = manifold1.points[i].id;
		state1[i] = PointState.removeState;
		for (var j = 0; j < manifold2.pointCount; ++j) if (manifold2.points[j].id.key === id.key) {
			state1[i] = PointState.persistState;
			break;
		}
	}
	for (var i = 0; i < manifold2.pointCount; ++i) {
		var id = manifold2.points[i].id;
		state2[i] = PointState.addState;
		for (var j = 0; j < manifold1.pointCount; ++j) if (manifold1.points[j].id.key === id.key) {
			state2[i] = PointState.persistState;
			break;
		}
	}
}
function clipSegmentToLine(vOut, vIn, normal3, offset, vertexIndexA) {
	var numOut = 0;
	var distance0 = dotVec2(normal3, vIn[0].v) - offset;
	var distance1 = dotVec2(normal3, vIn[1].v) - offset;
	if (distance0 <= 0) vOut[numOut++].set(vIn[0]);
	if (distance1 <= 0) vOut[numOut++].set(vIn[1]);
	if (distance0 * distance1 < 0) {
		var interp = distance0 / (distance0 - distance1);
		combine2Vec2(vOut[numOut].v, 1 - interp, vIn[0].v, interp, vIn[1].v);
		vOut[numOut].id.setFeatures(vertexIndexA, ContactFeatureType.e_vertex, vIn[0].id.indexB, ContactFeatureType.e_face);
		++numOut;
	}
	return numOut;
}
var math_sqrt$1 = Math.sqrt;
var math_max$2 = Math.max;
var math_min$4 = Math.min;
var contactPool = new Pool({
	create: function() {
		return new Contact();
	},
	release: function(contact) {
		contact.recycle();
	}
});
var oldManifold = new Manifold();
var worldManifold = new WorldManifold();
var ContactEdge = function() {
	function ContactEdge2(contact) {
		this.prev = null;
		this.next = null;
		this.other = null;
		this.contact = contact;
	}
	ContactEdge2.prototype.recycle = function() {
		this.prev = null;
		this.next = null;
		this.other = null;
	};
	return ContactEdge2;
}();
function mixFriction(friction1, friction2) {
	return math_sqrt$1(friction1 * friction2);
}
function mixRestitution(restitution1, restitution2) {
	return restitution1 > restitution2 ? restitution1 : restitution2;
}
var s_registers = [];
var VelocityConstraintPoint = function() {
	function VelocityConstraintPoint2() {
		this.rA = vec2(0, 0);
		this.rB = vec2(0, 0);
		this.normalImpulse = 0;
		this.tangentImpulse = 0;
		this.normalMass = 0;
		this.tangentMass = 0;
		this.velocityBias = 0;
	}
	VelocityConstraintPoint2.prototype.recycle = function() {
		zeroVec2(this.rA);
		zeroVec2(this.rB);
		this.normalImpulse = 0;
		this.tangentImpulse = 0;
		this.normalMass = 0;
		this.tangentMass = 0;
		this.velocityBias = 0;
	};
	return VelocityConstraintPoint2;
}();
var cA = vec2(0, 0);
var vA = vec2(0, 0);
var cB = vec2(0, 0);
var vB = vec2(0, 0);
var tangent$1 = vec2(0, 0);
var xfA = transform(0, 0, 0);
var xfB = transform(0, 0, 0);
var pointA = vec2(0, 0);
var pointB = vec2(0, 0);
var clipPoint = vec2(0, 0);
var planePoint$1 = vec2(0, 0);
var rA = vec2(0, 0);
var rB = vec2(0, 0);
var P$1 = vec2(0, 0);
var normal$2 = vec2(0, 0);
var point = vec2(0, 0);
var dv = vec2(0, 0);
var dv1 = vec2(0, 0);
var dv2 = vec2(0, 0);
var b = vec2(0, 0);
var a = vec2(0, 0);
var x = vec2(0, 0);
var d = vec2(0, 0);
var P1 = vec2(0, 0);
var P2 = vec2(0, 0);
var temp$2 = vec2(0, 0);
var Contact = function() {
	function Contact2() {
		this.m_nodeA = new ContactEdge(this);
		this.m_nodeB = new ContactEdge(this);
		this.m_fixtureA = null;
		this.m_fixtureB = null;
		this.m_indexA = -1;
		this.m_indexB = -1;
		this.m_evaluateFcn = null;
		this.m_manifold = new Manifold();
		this.m_prev = null;
		this.m_next = null;
		this.m_toi = 1;
		this.m_toiCount = 0;
		this.m_toiFlag = false;
		this.m_friction = 0;
		this.m_restitution = 0;
		this.m_tangentSpeed = 0;
		this.m_enabledFlag = true;
		this.m_islandFlag = false;
		this.m_touchingFlag = false;
		this.m_filterFlag = false;
		this.m_bulletHitFlag = false;
		this.m_impulse = new ContactImpulse(this);
		this.v_points = [new VelocityConstraintPoint(), new VelocityConstraintPoint()];
		this.v_normal = vec2(0, 0);
		this.v_normalMass = new Mat22();
		this.v_K = new Mat22();
		this.v_pointCount = 0;
		this.v_tangentSpeed = 0;
		this.v_friction = 0;
		this.v_restitution = 0;
		this.v_invMassA = 0;
		this.v_invMassB = 0;
		this.v_invIA = 0;
		this.v_invIB = 0;
		this.p_localPoints = [vec2(0, 0), vec2(0, 0)];
		this.p_localNormal = vec2(0, 0);
		this.p_localPoint = vec2(0, 0);
		this.p_localCenterA = vec2(0, 0);
		this.p_localCenterB = vec2(0, 0);
		this.p_type = ManifoldType.e_unset;
		this.p_radiusA = 0;
		this.p_radiusB = 0;
		this.p_pointCount = 0;
		this.p_invMassA = 0;
		this.p_invMassB = 0;
		this.p_invIA = 0;
		this.p_invIB = 0;
	}
	Contact2.prototype.initialize = function(fA, indexA, fB, indexB, evaluateFcn) {
		this.m_fixtureA = fA;
		this.m_fixtureB = fB;
		this.m_indexA = indexA;
		this.m_indexB = indexB;
		this.m_evaluateFcn = evaluateFcn;
		this.m_friction = mixFriction(this.m_fixtureA.m_friction, this.m_fixtureB.m_friction);
		this.m_restitution = mixRestitution(this.m_fixtureA.m_restitution, this.m_fixtureB.m_restitution);
	};
	Contact2.prototype.recycle = function() {
		this.m_nodeA.recycle();
		this.m_nodeB.recycle();
		this.m_fixtureA = null;
		this.m_fixtureB = null;
		this.m_indexA = -1;
		this.m_indexB = -1;
		this.m_evaluateFcn = null;
		this.m_manifold.recycle();
		this.m_prev = null;
		this.m_next = null;
		this.m_toi = 1;
		this.m_toiCount = 0;
		this.m_toiFlag = false;
		this.m_friction = 0;
		this.m_restitution = 0;
		this.m_tangentSpeed = 0;
		this.m_enabledFlag = true;
		this.m_islandFlag = false;
		this.m_touchingFlag = false;
		this.m_filterFlag = false;
		this.m_bulletHitFlag = false;
		this.m_impulse.recycle();
		for (var _i = 0, _a2 = this.v_points; _i < _a2.length; _i++) _a2[_i].recycle();
		zeroVec2(this.v_normal);
		this.v_normalMass.setZero();
		this.v_K.setZero();
		this.v_pointCount = 0;
		this.v_tangentSpeed = 0;
		this.v_friction = 0;
		this.v_restitution = 0;
		this.v_invMassA = 0;
		this.v_invMassB = 0;
		this.v_invIA = 0;
		this.v_invIB = 0;
		for (var _b = 0, _c = this.p_localPoints; _b < _c.length; _b++) zeroVec2(_c[_b]);
		zeroVec2(this.p_localNormal);
		zeroVec2(this.p_localPoint);
		zeroVec2(this.p_localCenterA);
		zeroVec2(this.p_localCenterB);
		this.p_type = ManifoldType.e_unset;
		this.p_radiusA = 0;
		this.p_radiusB = 0;
		this.p_pointCount = 0;
		this.p_invMassA = 0;
		this.p_invMassB = 0;
		this.p_invIA = 0;
		this.p_invIB = 0;
	};
	Contact2.prototype.initConstraint = function(step) {
		var fixtureA = this.m_fixtureA;
		var fixtureB = this.m_fixtureB;
		if (fixtureA === null || fixtureB === null) return;
		var bodyA = fixtureA.m_body;
		var bodyB = fixtureB.m_body;
		if (bodyA === null || bodyB === null) return;
		var shapeA = fixtureA.m_shape;
		var shapeB = fixtureB.m_shape;
		if (shapeA === null || shapeB === null) return;
		var manifold = this.m_manifold;
		var pointCount = manifold.pointCount;
		this.v_invMassA = bodyA.m_invMass;
		this.v_invMassB = bodyB.m_invMass;
		this.v_invIA = bodyA.m_invI;
		this.v_invIB = bodyB.m_invI;
		this.v_friction = this.m_friction;
		this.v_restitution = this.m_restitution;
		this.v_tangentSpeed = this.m_tangentSpeed;
		this.v_pointCount = pointCount;
		this.v_K.setZero();
		this.v_normalMass.setZero();
		this.p_invMassA = bodyA.m_invMass;
		this.p_invMassB = bodyB.m_invMass;
		this.p_invIA = bodyA.m_invI;
		this.p_invIB = bodyB.m_invI;
		copyVec2(this.p_localCenterA, bodyA.m_sweep.localCenter);
		copyVec2(this.p_localCenterB, bodyB.m_sweep.localCenter);
		this.p_radiusA = shapeA.m_radius;
		this.p_radiusB = shapeB.m_radius;
		this.p_type = manifold.type;
		copyVec2(this.p_localNormal, manifold.localNormal);
		copyVec2(this.p_localPoint, manifold.localPoint);
		this.p_pointCount = pointCount;
		for (var j = 0; j < SettingsInternal.maxManifoldPoints; ++j) {
			this.v_points[j].recycle();
			zeroVec2(this.p_localPoints[j]);
		}
		for (var j = 0; j < pointCount; ++j) {
			var cp = manifold.points[j];
			var vcp = this.v_points[j];
			if (step.warmStarting) {
				vcp.normalImpulse = step.dtRatio * cp.normalImpulse;
				vcp.tangentImpulse = step.dtRatio * cp.tangentImpulse;
			}
			copyVec2(this.p_localPoints[j], cp.localPoint);
		}
	};
	Contact2.prototype.getManifold = function() {
		return this.m_manifold;
	};
	Contact2.prototype.getWorldManifold = function(worldManifold2) {
		var fixtureA = this.m_fixtureA;
		var fixtureB = this.m_fixtureB;
		if (fixtureA === null || fixtureB === null) return;
		var bodyA = fixtureA.m_body;
		var bodyB = fixtureB.m_body;
		if (bodyA === null || bodyB === null) return;
		var shapeA = fixtureA.m_shape;
		var shapeB = fixtureB.m_shape;
		if (shapeA === null || shapeB === null) return;
		return this.m_manifold.getWorldManifold(worldManifold2, bodyA.getTransform(), shapeA.m_radius, bodyB.getTransform(), shapeB.m_radius);
	};
	Contact2.prototype.setEnabled = function(flag) {
		this.m_enabledFlag = !!flag;
	};
	Contact2.prototype.isEnabled = function() {
		return this.m_enabledFlag;
	};
	Contact2.prototype.isTouching = function() {
		return this.m_touchingFlag;
	};
	Contact2.prototype.getNext = function() {
		return this.m_next;
	};
	Contact2.prototype.getFixtureA = function() {
		return this.m_fixtureA;
	};
	Contact2.prototype.getFixtureB = function() {
		return this.m_fixtureB;
	};
	Contact2.prototype.getChildIndexA = function() {
		return this.m_indexA;
	};
	Contact2.prototype.getChildIndexB = function() {
		return this.m_indexB;
	};
	Contact2.prototype.flagForFiltering = function() {
		this.m_filterFlag = true;
	};
	Contact2.prototype.setFriction = function(friction) {
		this.m_friction = friction;
	};
	Contact2.prototype.getFriction = function() {
		return this.m_friction;
	};
	Contact2.prototype.resetFriction = function() {
		var fixtureA = this.m_fixtureA;
		var fixtureB = this.m_fixtureB;
		if (fixtureA === null || fixtureB === null) return;
		this.m_friction = mixFriction(fixtureA.m_friction, fixtureB.m_friction);
	};
	Contact2.prototype.setRestitution = function(restitution) {
		this.m_restitution = restitution;
	};
	Contact2.prototype.getRestitution = function() {
		return this.m_restitution;
	};
	Contact2.prototype.resetRestitution = function() {
		var fixtureA = this.m_fixtureA;
		var fixtureB = this.m_fixtureB;
		if (fixtureA === null || fixtureB === null) return;
		this.m_restitution = mixRestitution(fixtureA.m_restitution, fixtureB.m_restitution);
	};
	Contact2.prototype.setTangentSpeed = function(speed) {
		this.m_tangentSpeed = speed;
	};
	Contact2.prototype.getTangentSpeed = function() {
		return this.m_tangentSpeed;
	};
	Contact2.prototype.evaluate = function(manifold, xfA2, xfB2) {
		var fixtureA = this.m_fixtureA;
		var fixtureB = this.m_fixtureB;
		if (fixtureA === null || fixtureB === null) return;
		this.m_evaluateFcn(manifold, xfA2, fixtureA, this.m_indexA, xfB2, fixtureB, this.m_indexB);
	};
	Contact2.prototype.update = function(listener) {
		var fixtureA = this.m_fixtureA;
		var fixtureB = this.m_fixtureB;
		if (fixtureA === null || fixtureB === null) return;
		var bodyA = fixtureA.m_body;
		var bodyB = fixtureB.m_body;
		if (bodyA === null || bodyB === null) return;
		var shapeA = fixtureA.m_shape;
		var shapeB = fixtureB.m_shape;
		if (shapeA === null || shapeB === null) return;
		this.m_enabledFlag = true;
		var touching = false;
		var wasTouching = this.m_touchingFlag;
		var sensorA = fixtureA.m_isSensor;
		var sensorB = fixtureB.m_isSensor;
		var sensor = sensorA || sensorB;
		var xfA2 = bodyA.m_xf;
		var xfB2 = bodyB.m_xf;
		if (sensor) {
			touching = testOverlap(shapeA, this.m_indexA, shapeB, this.m_indexB, xfA2, xfB2);
			this.m_manifold.pointCount = 0;
		} else {
			oldManifold.recycle();
			oldManifold.set(this.m_manifold);
			this.m_manifold.recycle();
			this.evaluate(this.m_manifold, xfA2, xfB2);
			touching = this.m_manifold.pointCount > 0;
			for (var i = 0; i < this.m_manifold.pointCount; ++i) {
				var nmp = this.m_manifold.points[i];
				nmp.normalImpulse = 0;
				nmp.tangentImpulse = 0;
				for (var j = 0; j < oldManifold.pointCount; ++j) {
					var omp = oldManifold.points[j];
					if (omp.id.key === nmp.id.key) {
						nmp.normalImpulse = omp.normalImpulse;
						nmp.tangentImpulse = omp.tangentImpulse;
						break;
					}
				}
			}
			if (touching !== wasTouching) {
				bodyA.setAwake(true);
				bodyB.setAwake(true);
			}
		}
		this.m_touchingFlag = touching;
		var hasListener = typeof listener === "object" && listener !== null;
		if (!wasTouching && touching && hasListener) listener.beginContact(this);
		if (wasTouching && !touching && hasListener) listener.endContact(this);
		if (!sensor && touching && hasListener && oldManifold) listener.preSolve(this, oldManifold);
	};
	Contact2.prototype.solvePositionConstraint = function(step) {
		return this._solvePositionConstraint(step, null, null);
	};
	Contact2.prototype.solvePositionConstraintTOI = function(step, toiA, toiB) {
		return this._solvePositionConstraint(step, toiA, toiB);
	};
	Contact2.prototype._solvePositionConstraint = function(step, toiA, toiB) {
		var toi = toiA !== null && toiB !== null ? true : false;
		var minSeparation = 0;
		var fixtureA = this.m_fixtureA;
		var fixtureB = this.m_fixtureB;
		if (fixtureA === null || fixtureB === null) return minSeparation;
		var bodyA = fixtureA.m_body;
		var bodyB = fixtureB.m_body;
		if (bodyA === null || bodyB === null) return minSeparation;
		var positionA = bodyA.c_position;
		var positionB = bodyB.c_position;
		var localCenterA = this.p_localCenterA;
		var localCenterB = this.p_localCenterB;
		var mA = 0;
		var iA = 0;
		if (!toi || bodyA === toiA || bodyA === toiB) {
			mA = this.p_invMassA;
			iA = this.p_invIA;
		}
		var mB = 0;
		var iB = 0;
		if (!toi || bodyB === toiA || bodyB === toiB) {
			mB = this.p_invMassB;
			iB = this.p_invIB;
		}
		copyVec2(cA, positionA.c);
		var aA = positionA.a;
		copyVec2(cB, positionB.c);
		var aB = positionB.a;
		for (var j = 0; j < this.p_pointCount; ++j) {
			getTransform(xfA, localCenterA, cA, aA);
			getTransform(xfB, localCenterB, cB, aB);
			var separation = void 0;
			switch (this.p_type) {
				case ManifoldType.e_circles:
					transformVec2(pointA, xfA, this.p_localPoint);
					transformVec2(pointB, xfB, this.p_localPoints[0]);
					subVec2(normal$2, pointB, pointA);
					normalizeVec2(normal$2);
					combine2Vec2(point, .5, pointA, .5, pointB);
					separation = dotVec2(pointB, normal$2) - dotVec2(pointA, normal$2) - this.p_radiusA - this.p_radiusB;
					break;
				case ManifoldType.e_faceA:
					rotVec2(normal$2, xfA.q, this.p_localNormal);
					transformVec2(planePoint$1, xfA, this.p_localPoint);
					transformVec2(clipPoint, xfB, this.p_localPoints[j]);
					separation = dotVec2(clipPoint, normal$2) - dotVec2(planePoint$1, normal$2) - this.p_radiusA - this.p_radiusB;
					copyVec2(point, clipPoint);
					break;
				case ManifoldType.e_faceB:
					rotVec2(normal$2, xfB.q, this.p_localNormal);
					transformVec2(planePoint$1, xfB, this.p_localPoint);
					transformVec2(clipPoint, xfA, this.p_localPoints[j]);
					separation = dotVec2(clipPoint, normal$2) - dotVec2(planePoint$1, normal$2) - this.p_radiusA - this.p_radiusB;
					copyVec2(point, clipPoint);
					negVec2(normal$2);
					break;
				default: return minSeparation;
			}
			subVec2(rA, point, cA);
			subVec2(rB, point, cB);
			minSeparation = math_min$4(minSeparation, separation);
			var baumgarte = toi ? SettingsInternal.toiBaugarte : SettingsInternal.baumgarte;
			var linearSlop = SettingsInternal.linearSlop;
			var maxLinearCorrection = SettingsInternal.maxLinearCorrection;
			var C = clamp(baumgarte * (separation + linearSlop), -maxLinearCorrection, 0);
			var rnA = crossVec2Vec2(rA, normal$2);
			var rnB = crossVec2Vec2(rB, normal$2);
			var K = mA + mB + iA * rnA * rnA + iB * rnB * rnB;
			scaleVec2(P$1, K > 0 ? -C / K : 0, normal$2);
			minusScaleVec2(cA, mA, P$1);
			aA -= iA * crossVec2Vec2(rA, P$1);
			plusScaleVec2(cB, mB, P$1);
			aB += iB * crossVec2Vec2(rB, P$1);
		}
		copyVec2(positionA.c, cA);
		positionA.a = aA;
		copyVec2(positionB.c, cB);
		positionB.a = aB;
		return minSeparation;
	};
	Contact2.prototype.initVelocityConstraint = function(step) {
		var fixtureA = this.m_fixtureA;
		var fixtureB = this.m_fixtureB;
		if (fixtureA === null || fixtureB === null) return;
		var bodyA = fixtureA.m_body;
		var bodyB = fixtureB.m_body;
		if (bodyA === null || bodyB === null) return;
		var velocityA = bodyA.c_velocity;
		var velocityB = bodyB.c_velocity;
		var positionA = bodyA.c_position;
		var positionB = bodyB.c_position;
		var radiusA = this.p_radiusA;
		var radiusB = this.p_radiusB;
		var manifold = this.m_manifold;
		var mA = this.v_invMassA;
		var mB = this.v_invMassB;
		var iA = this.v_invIA;
		var iB = this.v_invIB;
		var localCenterA = this.p_localCenterA;
		var localCenterB = this.p_localCenterB;
		copyVec2(cA, positionA.c);
		var aA = positionA.a;
		copyVec2(vA, velocityA.v);
		var wA = velocityA.w;
		copyVec2(cB, positionB.c);
		var aB = positionB.a;
		copyVec2(vB, velocityB.v);
		var wB = velocityB.w;
		getTransform(xfA, localCenterA, cA, aA);
		getTransform(xfB, localCenterB, cB, aB);
		worldManifold.recycle();
		manifold.getWorldManifold(worldManifold, xfA, radiusA, xfB, radiusB);
		copyVec2(this.v_normal, worldManifold.normal);
		for (var j = 0; j < this.v_pointCount; ++j) {
			var vcp = this.v_points[j];
			var wmp = worldManifold.points[j];
			subVec2(vcp.rA, wmp, cA);
			subVec2(vcp.rB, wmp, cB);
			var rnA = crossVec2Vec2(vcp.rA, this.v_normal);
			var rnB = crossVec2Vec2(vcp.rB, this.v_normal);
			var kNormal = mA + mB + iA * rnA * rnA + iB * rnB * rnB;
			vcp.normalMass = kNormal > 0 ? 1 / kNormal : 0;
			crossVec2Num(tangent$1, this.v_normal, 1);
			var rtA = crossVec2Vec2(vcp.rA, tangent$1);
			var rtB = crossVec2Vec2(vcp.rB, tangent$1);
			var kTangent = mA + mB + iA * rtA * rtA + iB * rtB * rtB;
			vcp.tangentMass = kTangent > 0 ? 1 / kTangent : 0;
			vcp.velocityBias = 0;
			var vRel = 0;
			vRel += dotVec2(this.v_normal, vB);
			vRel += dotVec2(this.v_normal, crossNumVec2(temp$2, wB, vcp.rB));
			vRel -= dotVec2(this.v_normal, vA);
			vRel -= dotVec2(this.v_normal, crossNumVec2(temp$2, wA, vcp.rA));
			if (vRel < -SettingsInternal.velocityThreshold) vcp.velocityBias = -this.v_restitution * vRel;
		}
		if (this.v_pointCount == 2 && step.blockSolve) {
			var vcp1 = this.v_points[0];
			var vcp2 = this.v_points[1];
			var rn1A = crossVec2Vec2(vcp1.rA, this.v_normal);
			var rn1B = crossVec2Vec2(vcp1.rB, this.v_normal);
			var rn2A = crossVec2Vec2(vcp2.rA, this.v_normal);
			var rn2B = crossVec2Vec2(vcp2.rB, this.v_normal);
			var k11 = mA + mB + iA * rn1A * rn1A + iB * rn1B * rn1B;
			var k22 = mA + mB + iA * rn2A * rn2A + iB * rn2B * rn2B;
			var k12 = mA + mB + iA * rn1A * rn2A + iB * rn1B * rn2B;
			if (k11 * k11 < 1e3 * (k11 * k22 - k12 * k12)) {
				this.v_K.ex.setNum(k11, k12);
				this.v_K.ey.setNum(k12, k22);
				var a_1 = this.v_K.ex.x;
				var b_1 = this.v_K.ey.x;
				var c2 = this.v_K.ex.y;
				var d_1 = this.v_K.ey.y;
				var det = a_1 * d_1 - b_1 * c2;
				if (det !== 0) det = 1 / det;
				this.v_normalMass.ex.x = det * d_1;
				this.v_normalMass.ey.x = -det * b_1;
				this.v_normalMass.ex.y = -det * c2;
				this.v_normalMass.ey.y = det * a_1;
			} else this.v_pointCount = 1;
		}
		copyVec2(positionA.c, cA);
		positionA.a = aA;
		copyVec2(velocityA.v, vA);
		velocityA.w = wA;
		copyVec2(positionB.c, cB);
		positionB.a = aB;
		copyVec2(velocityB.v, vB);
		velocityB.w = wB;
	};
	Contact2.prototype.warmStartConstraint = function(step) {
		var fixtureA = this.m_fixtureA;
		var fixtureB = this.m_fixtureB;
		if (fixtureA === null || fixtureB === null) return;
		var bodyA = fixtureA.m_body;
		var bodyB = fixtureB.m_body;
		if (bodyA === null || bodyB === null) return;
		var velocityA = bodyA.c_velocity;
		var velocityB = bodyB.c_velocity;
		var mA = this.v_invMassA;
		var iA = this.v_invIA;
		var mB = this.v_invMassB;
		var iB = this.v_invIB;
		copyVec2(vA, velocityA.v);
		var wA = velocityA.w;
		copyVec2(vB, velocityB.v);
		var wB = velocityB.w;
		copyVec2(normal$2, this.v_normal);
		crossVec2Num(tangent$1, normal$2, 1);
		for (var j = 0; j < this.v_pointCount; ++j) {
			var vcp = this.v_points[j];
			combine2Vec2(P$1, vcp.normalImpulse, normal$2, vcp.tangentImpulse, tangent$1);
			wA -= iA * crossVec2Vec2(vcp.rA, P$1);
			minusScaleVec2(vA, mA, P$1);
			wB += iB * crossVec2Vec2(vcp.rB, P$1);
			plusScaleVec2(vB, mB, P$1);
		}
		copyVec2(velocityA.v, vA);
		velocityA.w = wA;
		copyVec2(velocityB.v, vB);
		velocityB.w = wB;
	};
	Contact2.prototype.storeConstraintImpulses = function(step) {
		var manifold = this.m_manifold;
		for (var j = 0; j < this.v_pointCount; ++j) {
			manifold.points[j].normalImpulse = this.v_points[j].normalImpulse;
			manifold.points[j].tangentImpulse = this.v_points[j].tangentImpulse;
		}
	};
	Contact2.prototype.solveVelocityConstraint = function(step) {
		var fixtureA = this.m_fixtureA;
		var fixtureB = this.m_fixtureB;
		if (fixtureA === null || fixtureB === null) return;
		var bodyA = fixtureA.m_body;
		var bodyB = fixtureB.m_body;
		if (bodyA === null || bodyB === null) return;
		var velocityA = bodyA.c_velocity;
		var velocityB = bodyB.c_velocity;
		var mA = this.v_invMassA;
		var iA = this.v_invIA;
		var mB = this.v_invMassB;
		var iB = this.v_invIB;
		copyVec2(vA, velocityA.v);
		var wA = velocityA.w;
		copyVec2(vB, velocityB.v);
		var wB = velocityB.w;
		copyVec2(normal$2, this.v_normal);
		crossVec2Num(tangent$1, normal$2, 1);
		var friction = this.v_friction;
		for (var j = 0; j < this.v_pointCount; ++j) {
			var vcp = this.v_points[j];
			zeroVec2(dv);
			plusVec2(dv, vB);
			plusVec2(dv, crossNumVec2(temp$2, wB, vcp.rB));
			minusVec2(dv, vA);
			minusVec2(dv, crossNumVec2(temp$2, wA, vcp.rA));
			var vt = dotVec2(dv, tangent$1) - this.v_tangentSpeed;
			var lambda = vcp.tangentMass * -vt;
			var maxFriction = friction * vcp.normalImpulse;
			var newImpulse = clamp(vcp.tangentImpulse + lambda, -maxFriction, maxFriction);
			lambda = newImpulse - vcp.tangentImpulse;
			vcp.tangentImpulse = newImpulse;
			scaleVec2(P$1, lambda, tangent$1);
			minusScaleVec2(vA, mA, P$1);
			wA -= iA * crossVec2Vec2(vcp.rA, P$1);
			plusScaleVec2(vB, mB, P$1);
			wB += iB * crossVec2Vec2(vcp.rB, P$1);
		}
		if (this.v_pointCount == 1 || step.blockSolve == false) for (var i = 0; i < this.v_pointCount; ++i) {
			var vcp = this.v_points[i];
			zeroVec2(dv);
			plusVec2(dv, vB);
			plusVec2(dv, crossNumVec2(temp$2, wB, vcp.rB));
			minusVec2(dv, vA);
			minusVec2(dv, crossNumVec2(temp$2, wA, vcp.rA));
			var vn = dotVec2(dv, normal$2);
			var lambda = -vcp.normalMass * (vn - vcp.velocityBias);
			var newImpulse = math_max$2(vcp.normalImpulse + lambda, 0);
			lambda = newImpulse - vcp.normalImpulse;
			vcp.normalImpulse = newImpulse;
			scaleVec2(P$1, lambda, normal$2);
			minusScaleVec2(vA, mA, P$1);
			wA -= iA * crossVec2Vec2(vcp.rA, P$1);
			plusScaleVec2(vB, mB, P$1);
			wB += iB * crossVec2Vec2(vcp.rB, P$1);
		}
		else {
			var vcp1 = this.v_points[0];
			var vcp2 = this.v_points[1];
			setVec2(a, vcp1.normalImpulse, vcp2.normalImpulse);
			zeroVec2(dv1);
			plusVec2(dv1, vB);
			plusVec2(dv1, crossNumVec2(temp$2, wB, vcp1.rB));
			minusVec2(dv1, vA);
			minusVec2(dv1, crossNumVec2(temp$2, wA, vcp1.rA));
			zeroVec2(dv2);
			plusVec2(dv2, vB);
			plusVec2(dv2, crossNumVec2(temp$2, wB, vcp2.rB));
			minusVec2(dv2, vA);
			minusVec2(dv2, crossNumVec2(temp$2, wA, vcp2.rA));
			var vn1 = dotVec2(dv1, normal$2);
			var vn2 = dotVec2(dv2, normal$2);
			setVec2(b, vn1 - vcp1.velocityBias, vn2 - vcp2.velocityBias);
			b.x -= this.v_K.ex.x * a.x + this.v_K.ey.x * a.y;
			b.y -= this.v_K.ex.y * a.x + this.v_K.ey.y * a.y;
			while (true) {
				zeroVec2(x);
				x.x = -(this.v_normalMass.ex.x * b.x + this.v_normalMass.ey.x * b.y);
				x.y = -(this.v_normalMass.ex.y * b.x + this.v_normalMass.ey.y * b.y);
				if (x.x >= 0 && x.y >= 0) {
					subVec2(d, x, a);
					scaleVec2(P1, d.x, normal$2);
					scaleVec2(P2, d.y, normal$2);
					combine3Vec2(vA, -mA, P1, -mA, P2, 1, vA);
					wA -= iA * (crossVec2Vec2(vcp1.rA, P1) + crossVec2Vec2(vcp2.rA, P2));
					combine3Vec2(vB, mB, P1, mB, P2, 1, vB);
					wB += iB * (crossVec2Vec2(vcp1.rB, P1) + crossVec2Vec2(vcp2.rB, P2));
					vcp1.normalImpulse = x.x;
					vcp2.normalImpulse = x.y;
					break;
				}
				x.x = -vcp1.normalMass * b.x;
				x.y = 0;
				vn1 = 0;
				vn2 = this.v_K.ex.y * x.x + b.y;
				if (x.x >= 0 && vn2 >= 0) {
					subVec2(d, x, a);
					scaleVec2(P1, d.x, normal$2);
					scaleVec2(P2, d.y, normal$2);
					combine3Vec2(vA, -mA, P1, -mA, P2, 1, vA);
					wA -= iA * (crossVec2Vec2(vcp1.rA, P1) + crossVec2Vec2(vcp2.rA, P2));
					combine3Vec2(vB, mB, P1, mB, P2, 1, vB);
					wB += iB * (crossVec2Vec2(vcp1.rB, P1) + crossVec2Vec2(vcp2.rB, P2));
					vcp1.normalImpulse = x.x;
					vcp2.normalImpulse = x.y;
					break;
				}
				x.x = 0;
				x.y = -vcp2.normalMass * b.y;
				vn1 = this.v_K.ey.x * x.y + b.x;
				vn2 = 0;
				if (x.y >= 0 && vn1 >= 0) {
					subVec2(d, x, a);
					scaleVec2(P1, d.x, normal$2);
					scaleVec2(P2, d.y, normal$2);
					combine3Vec2(vA, -mA, P1, -mA, P2, 1, vA);
					wA -= iA * (crossVec2Vec2(vcp1.rA, P1) + crossVec2Vec2(vcp2.rA, P2));
					combine3Vec2(vB, mB, P1, mB, P2, 1, vB);
					wB += iB * (crossVec2Vec2(vcp1.rB, P1) + crossVec2Vec2(vcp2.rB, P2));
					vcp1.normalImpulse = x.x;
					vcp2.normalImpulse = x.y;
					break;
				}
				x.x = 0;
				x.y = 0;
				vn1 = b.x;
				vn2 = b.y;
				if (vn1 >= 0 && vn2 >= 0) {
					subVec2(d, x, a);
					scaleVec2(P1, d.x, normal$2);
					scaleVec2(P2, d.y, normal$2);
					combine3Vec2(vA, -mA, P1, -mA, P2, 1, vA);
					wA -= iA * (crossVec2Vec2(vcp1.rA, P1) + crossVec2Vec2(vcp2.rA, P2));
					combine3Vec2(vB, mB, P1, mB, P2, 1, vB);
					wB += iB * (crossVec2Vec2(vcp1.rB, P1) + crossVec2Vec2(vcp2.rB, P2));
					vcp1.normalImpulse = x.x;
					vcp2.normalImpulse = x.y;
					break;
				}
				break;
			}
		}
		copyVec2(velocityA.v, vA);
		velocityA.w = wA;
		copyVec2(velocityB.v, vB);
		velocityB.w = wB;
	};
	Contact2.addType = function(type1, type2, callback) {
		s_registers[type1] = s_registers[type1] || {};
		s_registers[type1][type2] = callback;
	};
	Contact2.create = function(fixtureA, indexA, fixtureB, indexB) {
		var typeA = fixtureA.m_shape.m_type;
		var typeB = fixtureB.m_shape.m_type;
		var contact = contactPool.allocate();
		var evaluateFcn;
		if (evaluateFcn = s_registers[typeA] && s_registers[typeA][typeB]) contact.initialize(fixtureA, indexA, fixtureB, indexB, evaluateFcn);
		else if (evaluateFcn = s_registers[typeB] && s_registers[typeB][typeA]) contact.initialize(fixtureB, indexB, fixtureA, indexA, evaluateFcn);
		else return null;
		fixtureA = contact.m_fixtureA;
		fixtureB = contact.m_fixtureB;
		indexA = contact.getChildIndexA();
		indexB = contact.getChildIndexB();
		var bodyA = fixtureA.m_body;
		var bodyB = fixtureB.m_body;
		contact.m_nodeA.contact = contact;
		contact.m_nodeA.other = bodyB;
		contact.m_nodeA.prev = null;
		contact.m_nodeA.next = bodyA.m_contactList;
		if (bodyA.m_contactList != null) bodyA.m_contactList.prev = contact.m_nodeA;
		bodyA.m_contactList = contact.m_nodeA;
		contact.m_nodeB.contact = contact;
		contact.m_nodeB.other = bodyA;
		contact.m_nodeB.prev = null;
		contact.m_nodeB.next = bodyB.m_contactList;
		if (bodyB.m_contactList != null) bodyB.m_contactList.prev = contact.m_nodeB;
		bodyB.m_contactList = contact.m_nodeB;
		if (fixtureA.isSensor() == false && fixtureB.isSensor() == false) {
			bodyA.setAwake(true);
			bodyB.setAwake(true);
		}
		return contact;
	};
	Contact2.destroy = function(contact, listener) {
		var fixtureA = contact.m_fixtureA;
		var fixtureB = contact.m_fixtureB;
		if (fixtureA === null || fixtureB === null) return;
		var bodyA = fixtureA.m_body;
		var bodyB = fixtureB.m_body;
		if (bodyA === null || bodyB === null) return;
		if (contact.isTouching()) listener.endContact(contact);
		if (contact.m_nodeA.prev) contact.m_nodeA.prev.next = contact.m_nodeA.next;
		if (contact.m_nodeA.next) contact.m_nodeA.next.prev = contact.m_nodeA.prev;
		if (contact.m_nodeA == bodyA.m_contactList) bodyA.m_contactList = contact.m_nodeA.next;
		if (contact.m_nodeB.prev) contact.m_nodeB.prev.next = contact.m_nodeB.next;
		if (contact.m_nodeB.next) contact.m_nodeB.next.prev = contact.m_nodeB.prev;
		if (contact.m_nodeB == bodyB.m_contactList) bodyB.m_contactList = contact.m_nodeB.next;
		if (contact.m_manifold.pointCount > 0 && !fixtureA.m_isSensor && !fixtureB.m_isSensor) {
			bodyA.setAwake(true);
			bodyB.setAwake(true);
		}
		contactPool.release(contact);
	};
	return Contact2;
}();
var DEFAULTS$b = {
	gravity: Vec2.zero(),
	allowSleep: true,
	warmStarting: true,
	continuousPhysics: true,
	subStepping: false,
	blockSolve: true,
	velocityIterations: 8,
	positionIterations: 3
};
var World = function() {
	function World2(def) {
		if (!(this instanceof World2)) return new World2(def);
		this.s_step = new TimeStep();
		if (!def) def = {};
		else if (Vec2.isValid(def)) def = { gravity: def };
		def = options(def, DEFAULTS$b);
		this.m_solver = new Solver(this);
		this.m_broadPhase = new BroadPhase();
		this.m_contactList = null;
		this.m_contactCount = 0;
		this.m_bodyList = null;
		this.m_bodyCount = 0;
		this.m_jointList = null;
		this.m_jointCount = 0;
		this.m_stepComplete = true;
		this.m_allowSleep = def.allowSleep;
		this.m_gravity = Vec2.clone(def.gravity);
		this.m_clearForces = true;
		this.m_newFixture = false;
		this.m_locked = false;
		this.m_warmStarting = def.warmStarting;
		this.m_continuousPhysics = def.continuousPhysics;
		this.m_subStepping = def.subStepping;
		this.m_blockSolve = def.blockSolve;
		this.m_velocityIterations = def.velocityIterations;
		this.m_positionIterations = def.positionIterations;
		this.m_t = 0;
		this.m_step_callback = [];
	}
	World2.prototype._serialize = function() {
		var bodies = [];
		var joints = [];
		for (var b2 = this.getBodyList(); b2; b2 = b2.getNext()) bodies.push(b2);
		for (var j = this.getJointList(); j; j = j.getNext()) if (typeof j._serialize === "function") joints.push(j);
		return {
			gravity: this.m_gravity,
			bodies,
			joints
		};
	};
	World2._deserialize = function(data, context, restore) {
		if (!data) return new World2();
		var world = new World2(data.gravity);
		if (data.bodies) for (var i = data.bodies.length - 1; i >= 0; i -= 1) world._addBody(restore(Body, data.bodies[i], world));
		if (data.joints) for (var i = data.joints.length - 1; i >= 0; i--) world.createJoint(restore(Joint, data.joints[i], world));
		return world;
	};
	World2.prototype.getBodyList = function() {
		return this.m_bodyList;
	};
	World2.prototype.getJointList = function() {
		return this.m_jointList;
	};
	World2.prototype.getContactList = function() {
		return this.m_contactList;
	};
	World2.prototype.getBodyCount = function() {
		return this.m_bodyCount;
	};
	World2.prototype.getJointCount = function() {
		return this.m_jointCount;
	};
	World2.prototype.getContactCount = function() {
		return this.m_contactCount;
	};
	World2.prototype.setGravity = function(gravity) {
		this.m_gravity.set(gravity);
	};
	World2.prototype.getGravity = function() {
		return this.m_gravity;
	};
	World2.prototype.isLocked = function() {
		return this.m_locked;
	};
	World2.prototype.setAllowSleeping = function(flag) {
		if (flag == this.m_allowSleep) return;
		this.m_allowSleep = flag;
		if (this.m_allowSleep == false) for (var b2 = this.m_bodyList; b2; b2 = b2.m_next) b2.setAwake(true);
	};
	World2.prototype.getAllowSleeping = function() {
		return this.m_allowSleep;
	};
	World2.prototype.setWarmStarting = function(flag) {
		this.m_warmStarting = flag;
	};
	World2.prototype.getWarmStarting = function() {
		return this.m_warmStarting;
	};
	World2.prototype.setContinuousPhysics = function(flag) {
		this.m_continuousPhysics = flag;
	};
	World2.prototype.getContinuousPhysics = function() {
		return this.m_continuousPhysics;
	};
	World2.prototype.setSubStepping = function(flag) {
		this.m_subStepping = flag;
	};
	World2.prototype.getSubStepping = function() {
		return this.m_subStepping;
	};
	World2.prototype.setAutoClearForces = function(flag) {
		this.m_clearForces = flag;
	};
	World2.prototype.getAutoClearForces = function() {
		return this.m_clearForces;
	};
	World2.prototype.clearForces = function() {
		for (var body = this.m_bodyList; body; body = body.getNext()) {
			body.m_force.setZero();
			body.m_torque = 0;
		}
	};
	World2.prototype.queryAABB = function(aabb, callback) {
		var broadPhase = this.m_broadPhase;
		this.m_broadPhase.query(aabb, function(proxyId) {
			return callback(broadPhase.getUserData(proxyId).fixture);
		});
	};
	World2.prototype.rayCast = function(point1, point2, callback) {
		var broadPhase = this.m_broadPhase;
		this.m_broadPhase.rayCast({
			maxFraction: 1,
			p1: point1,
			p2: point2
		}, function(input2, proxyId) {
			var proxy = broadPhase.getUserData(proxyId);
			var fixture = proxy.fixture;
			var index = proxy.childIndex;
			var output2 = {};
			if (fixture.rayCast(output2, input2, index)) {
				var fraction = output2.fraction;
				return callback(fixture, Vec2.add(Vec2.mulNumVec2(1 - fraction, input2.p1), Vec2.mulNumVec2(fraction, input2.p2)), output2.normal, fraction);
			}
			return input2.maxFraction;
		});
	};
	World2.prototype.getProxyCount = function() {
		return this.m_broadPhase.getProxyCount();
	};
	World2.prototype.getTreeHeight = function() {
		return this.m_broadPhase.getTreeHeight();
	};
	World2.prototype.getTreeBalance = function() {
		return this.m_broadPhase.getTreeBalance();
	};
	World2.prototype.getTreeQuality = function() {
		return this.m_broadPhase.getTreeQuality();
	};
	World2.prototype.shiftOrigin = function(newOrigin) {
		if (this.isLocked()) return;
		for (var b2 = this.m_bodyList; b2; b2 = b2.m_next) {
			b2.m_xf.p.sub(newOrigin);
			b2.m_sweep.c0.sub(newOrigin);
			b2.m_sweep.c.sub(newOrigin);
		}
		for (var j = this.m_jointList; j; j = j.m_next) j.shiftOrigin(newOrigin);
		this.m_broadPhase.shiftOrigin(newOrigin);
	};
	World2.prototype._addBody = function(body) {
		if (this.isLocked()) return;
		body.m_prev = null;
		body.m_next = this.m_bodyList;
		if (this.m_bodyList) this.m_bodyList.m_prev = body;
		this.m_bodyList = body;
		++this.m_bodyCount;
	};
	World2.prototype.createBody = function(arg1, arg2) {
		if (this.isLocked()) return null;
		var def = {};
		if (!arg1);
		else if (Vec2.isValid(arg1)) def = {
			position: arg1,
			angle: arg2
		};
		else if (typeof arg1 === "object") def = arg1;
		var body = new Body(this, def);
		this._addBody(body);
		return body;
	};
	World2.prototype.createDynamicBody = function(arg1, arg2) {
		var def = {};
		if (!arg1);
		else if (Vec2.isValid(arg1)) def = {
			position: arg1,
			angle: arg2
		};
		else if (typeof arg1 === "object") def = arg1;
		def.type = "dynamic";
		return this.createBody(def);
	};
	World2.prototype.createKinematicBody = function(arg1, arg2) {
		var def = {};
		if (!arg1);
		else if (Vec2.isValid(arg1)) def = {
			position: arg1,
			angle: arg2
		};
		else if (typeof arg1 === "object") def = arg1;
		def.type = "kinematic";
		return this.createBody(def);
	};
	World2.prototype.destroyBody = function(b2) {
		if (this.isLocked()) return;
		if (b2.m_destroyed) return false;
		var je = b2.m_jointList;
		while (je) {
			var je0 = je;
			je = je.next;
			this.publish("remove-joint", je0.joint);
			this.destroyJoint(je0.joint);
			b2.m_jointList = je;
		}
		b2.m_jointList = null;
		var ce = b2.m_contactList;
		while (ce) {
			var ce0 = ce;
			ce = ce.next;
			this.destroyContact(ce0.contact);
			b2.m_contactList = ce;
		}
		b2.m_contactList = null;
		var f = b2.m_fixtureList;
		while (f) {
			var f0 = f;
			f = f.m_next;
			this.publish("remove-fixture", f0);
			f0.destroyProxies(this.m_broadPhase);
			b2.m_fixtureList = f;
		}
		b2.m_fixtureList = null;
		if (b2.m_prev) b2.m_prev.m_next = b2.m_next;
		if (b2.m_next) b2.m_next.m_prev = b2.m_prev;
		if (b2 == this.m_bodyList) this.m_bodyList = b2.m_next;
		b2.m_destroyed = true;
		--this.m_bodyCount;
		this.publish("remove-body", b2);
		return true;
	};
	World2.prototype.createJoint = function(joint) {
		if (this.isLocked()) return null;
		joint.m_prev = null;
		joint.m_next = this.m_jointList;
		if (this.m_jointList) this.m_jointList.m_prev = joint;
		this.m_jointList = joint;
		++this.m_jointCount;
		joint.m_edgeA.joint = joint;
		joint.m_edgeA.other = joint.m_bodyB;
		joint.m_edgeA.prev = null;
		joint.m_edgeA.next = joint.m_bodyA.m_jointList;
		if (joint.m_bodyA.m_jointList) joint.m_bodyA.m_jointList.prev = joint.m_edgeA;
		joint.m_bodyA.m_jointList = joint.m_edgeA;
		joint.m_edgeB.joint = joint;
		joint.m_edgeB.other = joint.m_bodyA;
		joint.m_edgeB.prev = null;
		joint.m_edgeB.next = joint.m_bodyB.m_jointList;
		if (joint.m_bodyB.m_jointList) joint.m_bodyB.m_jointList.prev = joint.m_edgeB;
		joint.m_bodyB.m_jointList = joint.m_edgeB;
		if (joint.m_collideConnected == false) {
			for (var edge = joint.m_bodyB.getContactList(); edge; edge = edge.next) if (edge.other == joint.m_bodyA) edge.contact.flagForFiltering();
		}
		return joint;
	};
	World2.prototype.destroyJoint = function(joint) {
		if (this.isLocked()) return;
		if (joint.m_prev) joint.m_prev.m_next = joint.m_next;
		if (joint.m_next) joint.m_next.m_prev = joint.m_prev;
		if (joint == this.m_jointList) this.m_jointList = joint.m_next;
		var bodyA = joint.m_bodyA;
		var bodyB = joint.m_bodyB;
		bodyA.setAwake(true);
		bodyB.setAwake(true);
		if (joint.m_edgeA.prev) joint.m_edgeA.prev.next = joint.m_edgeA.next;
		if (joint.m_edgeA.next) joint.m_edgeA.next.prev = joint.m_edgeA.prev;
		if (joint.m_edgeA == bodyA.m_jointList) bodyA.m_jointList = joint.m_edgeA.next;
		joint.m_edgeA.prev = null;
		joint.m_edgeA.next = null;
		if (joint.m_edgeB.prev) joint.m_edgeB.prev.next = joint.m_edgeB.next;
		if (joint.m_edgeB.next) joint.m_edgeB.next.prev = joint.m_edgeB.prev;
		if (joint.m_edgeB == bodyB.m_jointList) bodyB.m_jointList = joint.m_edgeB.next;
		joint.m_edgeB.prev = null;
		joint.m_edgeB.next = null;
		--this.m_jointCount;
		if (joint.m_collideConnected == false) {
			var edge = bodyB.getContactList();
			while (edge) {
				if (edge.other == bodyA) edge.contact.flagForFiltering();
				edge = edge.next;
			}
		}
		this.publish("remove-joint", joint);
	};
	World2.prototype.step = function(timeStep, velocityIterations, positionIterations) {
		this.publish("pre-step", timeStep);
		if ((velocityIterations | 0) !== velocityIterations) velocityIterations = 0;
		velocityIterations = velocityIterations || this.m_velocityIterations;
		positionIterations = positionIterations || this.m_positionIterations;
		if (this.m_newFixture) {
			this.findNewContacts();
			this.m_newFixture = false;
		}
		this.m_locked = true;
		this.s_step.reset(timeStep);
		this.s_step.velocityIterations = velocityIterations;
		this.s_step.positionIterations = positionIterations;
		this.s_step.warmStarting = this.m_warmStarting;
		this.s_step.blockSolve = this.m_blockSolve;
		this.updateContacts();
		if (this.m_stepComplete && timeStep > 0) {
			this.m_solver.solveWorld(this.s_step);
			for (var b2 = this.m_bodyList; b2; b2 = b2.getNext()) {
				if (b2.m_islandFlag == false) continue;
				if (b2.isStatic()) continue;
				b2.synchronizeFixtures();
			}
			this.findNewContacts();
		}
		if (this.m_continuousPhysics && timeStep > 0) this.m_solver.solveWorldTOI(this.s_step);
		if (this.m_clearForces) this.clearForces();
		this.m_locked = false;
		var callback;
		while (callback = this.m_step_callback.shift()) callback(this);
		this.publish("post-step", timeStep);
	};
	World2.prototype.queueUpdate = function(callback) {
		if (!this.isLocked()) callback(this);
		else this.m_step_callback.push(callback);
	};
	World2.prototype.findNewContacts = function() {
		var _this = this;
		this.m_broadPhase.updatePairs(function(proxyA, proxyB) {
			return _this.createContact(proxyA, proxyB);
		});
	};
	World2.prototype.createContact = function(proxyA, proxyB) {
		var fixtureA = proxyA.fixture;
		var fixtureB = proxyB.fixture;
		var indexA = proxyA.childIndex;
		var indexB = proxyB.childIndex;
		var bodyA = fixtureA.getBody();
		var bodyB = fixtureB.getBody();
		if (bodyA == bodyB) return;
		var edge = bodyB.getContactList();
		while (edge) {
			if (edge.other == bodyA) {
				var fA = edge.contact.getFixtureA();
				var fB = edge.contact.getFixtureB();
				var iA = edge.contact.getChildIndexA();
				var iB = edge.contact.getChildIndexB();
				if (fA == fixtureA && fB == fixtureB && iA == indexA && iB == indexB) return;
				if (fA == fixtureB && fB == fixtureA && iA == indexB && iB == indexA) return;
			}
			edge = edge.next;
		}
		if (bodyB.shouldCollide(bodyA) == false) return;
		if (fixtureB.shouldCollide(fixtureA) == false) return;
		var contact = Contact.create(fixtureA, indexA, fixtureB, indexB);
		if (contact == null) return;
		contact.m_prev = null;
		if (this.m_contactList != null) {
			contact.m_next = this.m_contactList;
			this.m_contactList.m_prev = contact;
		}
		this.m_contactList = contact;
		++this.m_contactCount;
	};
	World2.prototype.updateContacts = function() {
		var c2;
		var next_c = this.m_contactList;
		while (c2 = next_c) {
			next_c = c2.getNext();
			var fixtureA = c2.getFixtureA();
			var fixtureB = c2.getFixtureB();
			var indexA = c2.getChildIndexA();
			var indexB = c2.getChildIndexB();
			var bodyA = fixtureA.getBody();
			var bodyB = fixtureB.getBody();
			if (c2.m_filterFlag) {
				if (bodyB.shouldCollide(bodyA) == false) {
					this.destroyContact(c2);
					continue;
				}
				if (fixtureB.shouldCollide(fixtureA) == false) {
					this.destroyContact(c2);
					continue;
				}
				c2.m_filterFlag = false;
			}
			var activeA = bodyA.isAwake() && !bodyA.isStatic();
			var activeB = bodyB.isAwake() && !bodyB.isStatic();
			if (activeA == false && activeB == false) continue;
			var proxyIdA = fixtureA.m_proxies[indexA].proxyId;
			var proxyIdB = fixtureB.m_proxies[indexB].proxyId;
			if (this.m_broadPhase.testOverlap(proxyIdA, proxyIdB) == false) {
				this.destroyContact(c2);
				continue;
			}
			c2.update(this);
		}
	};
	World2.prototype.destroyContact = function(contact) {
		if (contact.m_prev) contact.m_prev.m_next = contact.m_next;
		if (contact.m_next) contact.m_next.m_prev = contact.m_prev;
		if (contact == this.m_contactList) this.m_contactList = contact.m_next;
		Contact.destroy(contact, this);
		--this.m_contactCount;
	};
	World2.prototype.on = function(name, listener) {
		if (typeof name !== "string" || typeof listener !== "function") return this;
		if (!this._listeners) this._listeners = {};
		if (!this._listeners[name]) this._listeners[name] = [];
		this._listeners[name].push(listener);
		return this;
	};
	World2.prototype.off = function(name, listener) {
		if (typeof name !== "string" || typeof listener !== "function") return this;
		var listeners = this._listeners && this._listeners[name];
		if (!listeners || !listeners.length) return this;
		var index = listeners.indexOf(listener);
		if (index >= 0) listeners.splice(index, 1);
		return this;
	};
	World2.prototype.publish = function(name, arg1, arg2, arg3) {
		var listeners = this._listeners && this._listeners[name];
		if (!listeners || !listeners.length) return 0;
		for (var l = 0; l < listeners.length; l++) listeners[l].call(this, arg1, arg2, arg3);
		return listeners.length;
	};
	World2.prototype.beginContact = function(contact) {
		this.publish("begin-contact", contact);
	};
	World2.prototype.endContact = function(contact) {
		this.publish("end-contact", contact);
	};
	World2.prototype.preSolve = function(contact, oldManifold2) {
		this.publish("pre-solve", contact, oldManifold2);
	};
	World2.prototype.postSolve = function(contact, impulse) {
		this.publish("post-solve", contact, impulse);
	};
	return World2;
}();
var Vec3 = function() {
	function Vec32(x2, y, z) {
		if (!(this instanceof Vec32)) return new Vec32(x2, y, z);
		if (typeof x2 === "undefined") {
			this.x = 0;
			this.y = 0;
			this.z = 0;
		} else if (typeof x2 === "object") {
			this.x = x2.x;
			this.y = x2.y;
			this.z = x2.z;
		} else {
			this.x = x2;
			this.y = y;
			this.z = z;
		}
	}
	Vec32.prototype._serialize = function() {
		return {
			x: this.x,
			y: this.y,
			z: this.z
		};
	};
	Vec32._deserialize = function(data) {
		var obj = Object.create(Vec32.prototype);
		obj.x = data.x;
		obj.y = data.y;
		obj.z = data.z;
		return obj;
	};
	Vec32.neo = function(x2, y, z) {
		var obj = Object.create(Vec32.prototype);
		obj.x = x2;
		obj.y = y;
		obj.z = z;
		return obj;
	};
	Vec32.zero = function() {
		var obj = Object.create(Vec32.prototype);
		obj.x = 0;
		obj.y = 0;
		obj.z = 0;
		return obj;
	};
	Vec32.clone = function(v3) {
		return Vec32.neo(v3.x, v3.y, v3.z);
	};
	Vec32.prototype.toString = function() {
		return JSON.stringify(this);
	};
	Vec32.isValid = function(obj) {
		if (obj === null || typeof obj === "undefined") return false;
		return Number.isFinite(obj.x) && Number.isFinite(obj.y) && Number.isFinite(obj.z);
	};
	Vec32.assert = function(o) {};
	Vec32.prototype.setZero = function() {
		this.x = 0;
		this.y = 0;
		this.z = 0;
		return this;
	};
	Vec32.prototype.set = function(x2, y, z) {
		this.x = x2;
		this.y = y;
		this.z = z;
		return this;
	};
	Vec32.prototype.add = function(w) {
		this.x += w.x;
		this.y += w.y;
		this.z += w.z;
		return this;
	};
	Vec32.prototype.sub = function(w) {
		this.x -= w.x;
		this.y -= w.y;
		this.z -= w.z;
		return this;
	};
	Vec32.prototype.mul = function(m) {
		this.x *= m;
		this.y *= m;
		this.z *= m;
		return this;
	};
	Vec32.areEqual = function(v3, w) {
		return v3 === w || typeof v3 === "object" && v3 !== null && typeof w === "object" && w !== null && v3.x === w.x && v3.y === w.y && v3.z === w.z;
	};
	Vec32.dot = function(v3, w) {
		return v3.x * w.x + v3.y * w.y + v3.z * w.z;
	};
	Vec32.cross = function(v3, w) {
		return new Vec32(v3.y * w.z - v3.z * w.y, v3.z * w.x - v3.x * w.z, v3.x * w.y - v3.y * w.x);
	};
	Vec32.add = function(v3, w) {
		return new Vec32(v3.x + w.x, v3.y + w.y, v3.z + w.z);
	};
	Vec32.sub = function(v3, w) {
		return new Vec32(v3.x - w.x, v3.y - w.y, v3.z - w.z);
	};
	Vec32.mul = function(v3, m) {
		return new Vec32(m * v3.x, m * v3.y, m * v3.z);
	};
	Vec32.prototype.neg = function() {
		this.x = -this.x;
		this.y = -this.y;
		this.z = -this.z;
		return this;
	};
	Vec32.neg = function(v3) {
		return new Vec32(-v3.x, -v3.y, -v3.z);
	};
	return Vec32;
}();
var v1$2 = vec2(0, 0);
var v2$1 = vec2(0, 0);
var EdgeShape = function(_super) {
	__extends(EdgeShape2, _super);
	function EdgeShape2(v122, v22) {
		var _this = this;
		if (!(_this instanceof EdgeShape2)) return new EdgeShape2(v122, v22);
		_this = _super.call(this) || this;
		_this.m_type = EdgeShape2.TYPE;
		_this.m_radius = SettingsInternal.polygonRadius;
		_this.m_vertex1 = v122 ? Vec2.clone(v122) : Vec2.zero();
		_this.m_vertex2 = v22 ? Vec2.clone(v22) : Vec2.zero();
		_this.m_vertex0 = Vec2.zero();
		_this.m_vertex3 = Vec2.zero();
		_this.m_hasVertex0 = false;
		_this.m_hasVertex3 = false;
		return _this;
	}
	EdgeShape2.prototype._serialize = function() {
		return {
			type: this.m_type,
			vertex1: this.m_vertex1,
			vertex2: this.m_vertex2,
			vertex0: this.m_vertex0,
			vertex3: this.m_vertex3,
			hasVertex0: this.m_hasVertex0,
			hasVertex3: this.m_hasVertex3
		};
	};
	EdgeShape2._deserialize = function(data) {
		var shape = new EdgeShape2(data.vertex1, data.vertex2);
		if (shape.m_hasVertex0) shape.setPrevVertex(data.vertex0);
		if (shape.m_hasVertex3) shape.setNextVertex(data.vertex3);
		return shape;
	};
	EdgeShape2.prototype._reset = function() {};
	EdgeShape2.prototype.getRadius = function() {
		return this.m_radius;
	};
	EdgeShape2.prototype.getType = function() {
		return this.m_type;
	};
	EdgeShape2.prototype.setNext = function(v3) {
		return this.setNextVertex(v3);
	};
	EdgeShape2.prototype.setNextVertex = function(v3) {
		if (v3) {
			this.m_vertex3.setVec2(v3);
			this.m_hasVertex3 = true;
		} else {
			this.m_vertex3.setZero();
			this.m_hasVertex3 = false;
		}
		return this;
	};
	EdgeShape2.prototype.getNextVertex = function() {
		return this.m_vertex3;
	};
	EdgeShape2.prototype.setPrev = function(v3) {
		return this.setPrevVertex(v3);
	};
	EdgeShape2.prototype.setPrevVertex = function(v3) {
		if (v3) {
			this.m_vertex0.setVec2(v3);
			this.m_hasVertex0 = true;
		} else {
			this.m_vertex0.setZero();
			this.m_hasVertex0 = false;
		}
		return this;
	};
	EdgeShape2.prototype.getPrevVertex = function() {
		return this.m_vertex0;
	};
	EdgeShape2.prototype._set = function(v122, v22) {
		this.m_vertex1.setVec2(v122);
		this.m_vertex2.setVec2(v22);
		this.m_hasVertex0 = false;
		this.m_hasVertex3 = false;
		return this;
	};
	EdgeShape2.prototype._clone = function() {
		var clone = new EdgeShape2();
		clone.m_type = this.m_type;
		clone.m_radius = this.m_radius;
		clone.m_vertex1.setVec2(this.m_vertex1);
		clone.m_vertex2.setVec2(this.m_vertex2);
		clone.m_vertex0.setVec2(this.m_vertex0);
		clone.m_vertex3.setVec2(this.m_vertex3);
		clone.m_hasVertex0 = this.m_hasVertex0;
		clone.m_hasVertex3 = this.m_hasVertex3;
		return clone;
	};
	EdgeShape2.prototype.getChildCount = function() {
		return 1;
	};
	EdgeShape2.prototype.testPoint = function(xf2, p) {
		return false;
	};
	EdgeShape2.prototype.rayCast = function(output2, input2, xf2, childIndex) {
		var p1 = Rot.mulTVec2(xf2.q, Vec2.sub(input2.p1, xf2.p));
		var p2 = Rot.mulTVec2(xf2.q, Vec2.sub(input2.p2, xf2.p));
		var d2 = Vec2.sub(p2, p1);
		var v122 = this.m_vertex1;
		var v22 = this.m_vertex2;
		var e3 = Vec2.sub(v22, v122);
		var normal3 = Vec2.neo(e3.y, -e3.x);
		normal3.normalize();
		var numerator = Vec2.dot(normal3, Vec2.sub(v122, p1));
		var denominator = Vec2.dot(normal3, d2);
		if (denominator == 0) return false;
		var t = numerator / denominator;
		if (t < 0 || input2.maxFraction < t) return false;
		var q = Vec2.add(p1, Vec2.mulNumVec2(t, d2));
		var r = Vec2.sub(v22, v122);
		var rr = Vec2.dot(r, r);
		if (rr == 0) return false;
		var s2 = Vec2.dot(Vec2.sub(q, v122), r) / rr;
		if (s2 < 0 || 1 < s2) return false;
		output2.fraction = t;
		if (numerator > 0) output2.normal = Rot.mulVec2(xf2.q, normal3).neg();
		else output2.normal = Rot.mulVec2(xf2.q, normal3);
		return true;
	};
	EdgeShape2.prototype.computeAABB = function(aabb, xf2, childIndex) {
		transformVec2(v1$2, xf2, this.m_vertex1);
		transformVec2(v2$1, xf2, this.m_vertex2);
		AABB.combinePoints(aabb, v1$2, v2$1);
		AABB.extend(aabb, this.m_radius);
	};
	EdgeShape2.prototype.computeMass = function(massData, density) {
		massData.mass = 0;
		combine2Vec2(massData.center, .5, this.m_vertex1, .5, this.m_vertex2);
		massData.I = 0;
	};
	EdgeShape2.prototype.computeDistanceProxy = function(proxy) {
		proxy.m_vertices[0] = this.m_vertex1;
		proxy.m_vertices[1] = this.m_vertex2;
		proxy.m_vertices.length = 2;
		proxy.m_count = 2;
		proxy.m_radius = this.m_radius;
	};
	EdgeShape2.TYPE = "edge";
	return EdgeShape2;
}(Shape);
var v1$1 = vec2(0, 0);
var v2 = vec2(0, 0);
var ChainShape = function(_super) {
	__extends(ChainShape2, _super);
	function ChainShape2(vertices, loop) {
		var _this = this;
		if (!(_this instanceof ChainShape2)) return new ChainShape2(vertices, loop);
		_this = _super.call(this) || this;
		_this.m_type = ChainShape2.TYPE;
		_this.m_radius = SettingsInternal.polygonRadius;
		_this.m_vertices = [];
		_this.m_count = 0;
		_this.m_prevVertex = null;
		_this.m_nextVertex = null;
		_this.m_hasPrevVertex = false;
		_this.m_hasNextVertex = false;
		_this.m_isLoop = !!loop;
		if (vertices && vertices.length) {
			if (loop) _this._createLoop(vertices);
			else _this._createChain(vertices);
		}
		return _this;
	}
	ChainShape2.prototype._serialize = function() {
		var data = {
			type: this.m_type,
			vertices: this.m_isLoop ? this.m_vertices.slice(0, this.m_vertices.length - 1) : this.m_vertices,
			isLoop: this.m_isLoop,
			hasPrevVertex: this.m_hasPrevVertex,
			hasNextVertex: this.m_hasNextVertex,
			prevVertex: null,
			nextVertex: null
		};
		if (this.m_prevVertex) data.prevVertex = this.m_prevVertex;
		if (this.m_nextVertex) data.nextVertex = this.m_nextVertex;
		return data;
	};
	ChainShape2._deserialize = function(data, fixture, restore) {
		var vertices = [];
		if (data.vertices) for (var i = 0; i < data.vertices.length; i++) vertices.push(restore(Vec2, data.vertices[i]));
		var shape = new ChainShape2(vertices, data.isLoop);
		if (data.prevVertex) shape.setPrevVertex(data.prevVertex);
		if (data.nextVertex) shape.setNextVertex(data.nextVertex);
		return shape;
	};
	ChainShape2.prototype.getType = function() {
		return this.m_type;
	};
	ChainShape2.prototype.getRadius = function() {
		return this.m_radius;
	};
	ChainShape2.prototype._createLoop = function(vertices) {
		if (vertices.length < 3) return;
		var i;
		this.m_vertices = [];
		this.m_count = vertices.length + 1;
		for (var i = 0; i < vertices.length; ++i) this.m_vertices[i] = Vec2.clone(vertices[i]);
		this.m_vertices[vertices.length] = Vec2.clone(vertices[0]);
		this.m_prevVertex = this.m_vertices[this.m_count - 2];
		this.m_nextVertex = this.m_vertices[1];
		this.m_hasPrevVertex = true;
		this.m_hasNextVertex = true;
		return this;
	};
	ChainShape2.prototype._createChain = function(vertices) {
		var i;
		this.m_vertices = [];
		this.m_count = vertices.length;
		for (var i = 0; i < vertices.length; ++i) this.m_vertices[i] = Vec2.clone(vertices[i]);
		this.m_prevVertex = null;
		this.m_nextVertex = null;
		this.m_hasPrevVertex = false;
		this.m_hasNextVertex = false;
		return this;
	};
	ChainShape2.prototype._reset = function() {
		if (this.m_isLoop) this._createLoop(this.m_vertices.slice(0, this.m_vertices.length - 1));
		else this._createChain(this.m_vertices);
	};
	ChainShape2.prototype.setPrevVertex = function(prevVertex) {
		this.m_prevVertex = prevVertex;
		this.m_hasPrevVertex = true;
	};
	ChainShape2.prototype.getPrevVertex = function() {
		return this.m_prevVertex;
	};
	ChainShape2.prototype.setNextVertex = function(nextVertex) {
		this.m_nextVertex = nextVertex;
		this.m_hasNextVertex = true;
	};
	ChainShape2.prototype.getNextVertex = function() {
		return this.m_nextVertex;
	};
	ChainShape2.prototype._clone = function() {
		var clone = new ChainShape2();
		clone._createChain(this.m_vertices);
		clone.m_type = this.m_type;
		clone.m_radius = this.m_radius;
		clone.m_prevVertex = this.m_prevVertex;
		clone.m_nextVertex = this.m_nextVertex;
		clone.m_hasPrevVertex = this.m_hasPrevVertex;
		clone.m_hasNextVertex = this.m_hasNextVertex;
		return clone;
	};
	ChainShape2.prototype.getChildCount = function() {
		return this.m_count - 1;
	};
	ChainShape2.prototype.getChildEdge = function(edge, childIndex) {
		edge.m_type = EdgeShape.TYPE;
		edge.m_radius = this.m_radius;
		edge.m_vertex1 = this.m_vertices[childIndex];
		edge.m_vertex2 = this.m_vertices[childIndex + 1];
		if (childIndex > 0) {
			edge.m_vertex0 = this.m_vertices[childIndex - 1];
			edge.m_hasVertex0 = true;
		} else {
			edge.m_vertex0 = this.m_prevVertex;
			edge.m_hasVertex0 = this.m_hasPrevVertex;
		}
		if (childIndex < this.m_count - 2) {
			edge.m_vertex3 = this.m_vertices[childIndex + 2];
			edge.m_hasVertex3 = true;
		} else {
			edge.m_vertex3 = this.m_nextVertex;
			edge.m_hasVertex3 = this.m_hasNextVertex;
		}
	};
	ChainShape2.prototype.getVertex = function(index) {
		if (index < this.m_count) return this.m_vertices[index];
		else return this.m_vertices[0];
	};
	ChainShape2.prototype.isLoop = function() {
		return this.m_isLoop;
	};
	ChainShape2.prototype.testPoint = function(xf2, p) {
		return false;
	};
	ChainShape2.prototype.rayCast = function(output2, input2, xf2, childIndex) {
		return new EdgeShape(this.getVertex(childIndex), this.getVertex(childIndex + 1)).rayCast(output2, input2, xf2, 0);
	};
	ChainShape2.prototype.computeAABB = function(aabb, xf2, childIndex) {
		transformVec2(v1$1, xf2, this.getVertex(childIndex));
		transformVec2(v2, xf2, this.getVertex(childIndex + 1));
		AABB.combinePoints(aabb, v1$1, v2);
	};
	ChainShape2.prototype.computeMass = function(massData, density) {
		massData.mass = 0;
		zeroVec2(massData.center);
		massData.I = 0;
	};
	ChainShape2.prototype.computeDistanceProxy = function(proxy, childIndex) {
		proxy.m_vertices[0] = this.getVertex(childIndex);
		proxy.m_vertices[1] = this.getVertex(childIndex + 1);
		proxy.m_count = 2;
		proxy.m_radius = this.m_radius;
	};
	ChainShape2.TYPE = "chain";
	return ChainShape2;
}(Shape);
var math_max$1 = Math.max;
var math_min$3 = Math.min;
var temp$1 = vec2(0, 0);
var e$1 = vec2(0, 0);
var e1$1 = vec2(0, 0);
var e2$1 = vec2(0, 0);
var center = vec2(0, 0);
var s = vec2(0, 0);
var PolygonShape = function(_super) {
	__extends(PolygonShape2, _super);
	function PolygonShape2(vertices) {
		var _this = this;
		if (!(_this instanceof PolygonShape2)) return new PolygonShape2(vertices);
		_this = _super.call(this) || this;
		_this.m_type = PolygonShape2.TYPE;
		_this.m_radius = SettingsInternal.polygonRadius;
		_this.m_centroid = Vec2.zero();
		_this.m_vertices = [];
		_this.m_normals = [];
		_this.m_count = 0;
		if (vertices && vertices.length) _this._set(vertices);
		return _this;
	}
	PolygonShape2.prototype._serialize = function() {
		return {
			type: this.m_type,
			vertices: this.m_vertices
		};
	};
	PolygonShape2._deserialize = function(data, fixture, restore) {
		var vertices = [];
		if (data.vertices) for (var i = 0; i < data.vertices.length; i++) vertices.push(restore(Vec2, data.vertices[i]));
		return new PolygonShape2(vertices);
	};
	PolygonShape2.prototype.getType = function() {
		return this.m_type;
	};
	PolygonShape2.prototype.getRadius = function() {
		return this.m_radius;
	};
	PolygonShape2.prototype._clone = function() {
		var clone = new PolygonShape2();
		clone.m_type = this.m_type;
		clone.m_radius = this.m_radius;
		clone.m_count = this.m_count;
		clone.m_centroid.setVec2(this.m_centroid);
		for (var i = 0; i < this.m_count; i++) clone.m_vertices.push(this.m_vertices[i].clone());
		for (var i = 0; i < this.m_normals.length; i++) clone.m_normals.push(this.m_normals[i].clone());
		return clone;
	};
	PolygonShape2.prototype.getChildCount = function() {
		return 1;
	};
	PolygonShape2.prototype._reset = function() {
		this._set(this.m_vertices);
	};
	PolygonShape2.prototype._set = function(vertices) {
		if (vertices.length < 3) {
			this._setAsBox(1, 1);
			return;
		}
		var n2 = math_min$3(vertices.length, SettingsInternal.maxPolygonVertices);
		var ps = [];
		for (var i = 0; i < n2; ++i) {
			var v3 = vertices[i];
			var unique = true;
			for (var j = 0; j < ps.length; ++j) if (Vec2.distanceSquared(v3, ps[j]) < .25 * SettingsInternal.linearSlopSquared) {
				unique = false;
				break;
			}
			if (unique) ps.push(Vec2.clone(v3));
		}
		n2 = ps.length;
		if (n2 < 3) {
			this._setAsBox(1, 1);
			return;
		}
		var i0 = 0;
		var x0 = ps[0].x;
		for (var i = 1; i < n2; ++i) {
			var x2 = ps[i].x;
			if (x2 > x0 || x2 === x0 && ps[i].y < ps[i0].y) {
				i0 = i;
				x0 = x2;
			}
		}
		var hull = [];
		var m = 0;
		var ih = i0;
		while (true) {
			hull[m] = ih;
			var ie2 = 0;
			for (var j = 1; j < n2; ++j) {
				if (ie2 === ih) {
					ie2 = j;
					continue;
				}
				var r = Vec2.sub(ps[ie2], ps[hull[m]]);
				var v3 = Vec2.sub(ps[j], ps[hull[m]]);
				var c2 = Vec2.crossVec2Vec2(r, v3);
				if (c2 < 0) ie2 = j;
				if (c2 === 0 && v3.lengthSquared() > r.lengthSquared()) ie2 = j;
			}
			++m;
			ih = ie2;
			if (ie2 === i0) break;
		}
		if (m < 3) {
			this._setAsBox(1, 1);
			return;
		}
		this.m_count = m;
		this.m_vertices = [];
		for (var i = 0; i < m; ++i) this.m_vertices[i] = ps[hull[i]];
		for (var i = 0; i < m; ++i) {
			var i1 = i;
			var i2 = i + 1 < m ? i + 1 : 0;
			var edge = Vec2.sub(this.m_vertices[i2], this.m_vertices[i1]);
			this.m_normals[i] = Vec2.crossVec2Num(edge, 1);
			this.m_normals[i].normalize();
		}
		this.m_centroid = computeCentroid(this.m_vertices, m);
	};
	PolygonShape2.prototype._setAsBox = function(hx, hy, center2, angle) {
		this.m_vertices[0] = Vec2.neo(hx, -hy);
		this.m_vertices[1] = Vec2.neo(hx, hy);
		this.m_vertices[2] = Vec2.neo(-hx, hy);
		this.m_vertices[3] = Vec2.neo(-hx, -hy);
		this.m_normals[0] = Vec2.neo(1, 0);
		this.m_normals[1] = Vec2.neo(0, 1);
		this.m_normals[2] = Vec2.neo(-1, 0);
		this.m_normals[3] = Vec2.neo(0, -1);
		this.m_count = 4;
		if (center2 && Vec2.isValid(center2)) {
			angle = angle || 0;
			copyVec2(this.m_centroid, center2);
			var xf2 = Transform.identity();
			xf2.p.setVec2(center2);
			xf2.q.setAngle(angle);
			for (var i = 0; i < this.m_count; ++i) {
				this.m_vertices[i] = Transform.mulVec2(xf2, this.m_vertices[i]);
				this.m_normals[i] = Rot.mulVec2(xf2.q, this.m_normals[i]);
			}
		}
	};
	PolygonShape2.prototype.testPoint = function(xf2, p) {
		var pLocal = detransformVec2(temp$1, xf2, p);
		for (var i = 0; i < this.m_count; ++i) if (dotVec2(this.m_normals[i], pLocal) - dotVec2(this.m_normals[i], this.m_vertices[i]) > 0) return false;
		return true;
	};
	PolygonShape2.prototype.rayCast = function(output2, input2, xf2, childIndex) {
		var p1 = Rot.mulTVec2(xf2.q, Vec2.sub(input2.p1, xf2.p));
		var p2 = Rot.mulTVec2(xf2.q, Vec2.sub(input2.p2, xf2.p));
		var d2 = Vec2.sub(p2, p1);
		var lower = 0;
		var upper = input2.maxFraction;
		var index = -1;
		for (var i = 0; i < this.m_count; ++i) {
			var numerator = Vec2.dot(this.m_normals[i], Vec2.sub(this.m_vertices[i], p1));
			var denominator = Vec2.dot(this.m_normals[i], d2);
			if (denominator == 0) {
				if (numerator < 0) return false;
			} else if (denominator < 0 && numerator < lower * denominator) {
				lower = numerator / denominator;
				index = i;
			} else if (denominator > 0 && numerator < upper * denominator) upper = numerator / denominator;
			if (upper < lower) return false;
		}
		if (index >= 0) {
			output2.fraction = lower;
			output2.normal = Rot.mulVec2(xf2.q, this.m_normals[index]);
			return true;
		}
		return false;
	};
	PolygonShape2.prototype.computeAABB = function(aabb, xf2, childIndex) {
		var minX = 1e400;
		var minY = 1e400;
		var maxX = -1e400;
		var maxY = -1e400;
		for (var i = 0; i < this.m_count; ++i) {
			var v3 = transformVec2(temp$1, xf2, this.m_vertices[i]);
			minX = math_min$3(minX, v3.x);
			maxX = math_max$1(maxX, v3.x);
			minY = math_min$3(minY, v3.y);
			maxY = math_max$1(maxY, v3.y);
		}
		setVec2(aabb.lowerBound, minX - this.m_radius, minY - this.m_radius);
		setVec2(aabb.upperBound, maxX + this.m_radius, maxY + this.m_radius);
	};
	PolygonShape2.prototype.computeMass = function(massData, density) {
		zeroVec2(center);
		var area = 0;
		var I = 0;
		zeroVec2(s);
		for (var i = 0; i < this.m_count; ++i) plusVec2(s, this.m_vertices[i]);
		scaleVec2(s, 1 / this.m_count, s);
		var k_inv3 = 1 / 3;
		for (var i = 0; i < this.m_count; ++i) {
			subVec2(e1$1, this.m_vertices[i], s);
			if (i + 1 < this.m_count) subVec2(e2$1, this.m_vertices[i + 1], s);
			else subVec2(e2$1, this.m_vertices[0], s);
			var D = crossVec2Vec2(e1$1, e2$1);
			var triangleArea = .5 * D;
			area += triangleArea;
			combine2Vec2(temp$1, triangleArea * k_inv3, e1$1, triangleArea * k_inv3, e2$1);
			plusVec2(center, temp$1);
			var ex1 = e1$1.x;
			var ey1 = e1$1.y;
			var ex2 = e2$1.x;
			var ey2 = e2$1.y;
			var intx2 = ex1 * ex1 + ex2 * ex1 + ex2 * ex2;
			var inty2 = ey1 * ey1 + ey2 * ey1 + ey2 * ey2;
			I += .25 * k_inv3 * D * (intx2 + inty2);
		}
		massData.mass = density * area;
		scaleVec2(center, 1 / area, center);
		addVec2(massData.center, center, s);
		massData.I = density * I;
		massData.I += massData.mass * (dotVec2(massData.center, massData.center) - dotVec2(center, center));
	};
	PolygonShape2.prototype.validate = function() {
		for (var i = 0; i < this.m_count; ++i) {
			var i1 = i;
			var i2 = i < this.m_count - 1 ? i1 + 1 : 0;
			var p = this.m_vertices[i1];
			subVec2(e$1, this.m_vertices[i2], p);
			for (var j = 0; j < this.m_count; ++j) {
				if (j == i1 || j == i2) continue;
				if (crossVec2Vec2(e$1, subVec2(temp$1, this.m_vertices[j], p)) < 0) return false;
			}
		}
		return true;
	};
	PolygonShape2.prototype.computeDistanceProxy = function(proxy) {
		for (var i = 0; i < this.m_count; ++i) proxy.m_vertices[i] = this.m_vertices[i];
		proxy.m_vertices.length = this.m_count;
		proxy.m_count = this.m_count;
		proxy.m_radius = this.m_radius;
	};
	PolygonShape2.TYPE = "polygon";
	return PolygonShape2;
}(Shape);
function computeCentroid(vs, count) {
	var c2 = Vec2.zero();
	var area = 0;
	var pRef = Vec2.zero();
	var i;
	var inv3 = 1 / 3;
	for (var i = 0; i < count; ++i) {
		var p1 = pRef;
		var p2 = vs[i];
		var p3 = i + 1 < count ? vs[i + 1] : vs[0];
		var e1_1 = Vec2.sub(p2, p1);
		var e2_1 = Vec2.sub(p3, p1);
		var triangleArea = .5 * Vec2.crossVec2Vec2(e1_1, e2_1);
		area += triangleArea;
		combine3Vec2(temp$1, 1, p1, 1, p2, 1, p3);
		plusScaleVec2(c2, triangleArea * inv3, temp$1);
	}
	c2.mul(1 / area);
	return c2;
}
var math_sqrt = Math.sqrt;
var math_PI$4 = Math.PI;
var temp = vec2(0, 0);
var CircleShape = function(_super) {
	__extends(CircleShape2, _super);
	function CircleShape2(a2, b2) {
		var _this = this;
		if (!(_this instanceof CircleShape2)) return new CircleShape2(a2, b2);
		_this = _super.call(this) || this;
		_this.m_type = CircleShape2.TYPE;
		_this.m_p = Vec2.zero();
		_this.m_radius = 1;
		if (typeof a2 === "object" && Vec2.isValid(a2)) {
			_this.m_p.setVec2(a2);
			if (typeof b2 === "number") _this.m_radius = b2;
		} else if (typeof a2 === "number") _this.m_radius = a2;
		return _this;
	}
	CircleShape2.prototype._serialize = function() {
		return {
			type: this.m_type,
			p: this.m_p,
			radius: this.m_radius
		};
	};
	CircleShape2._deserialize = function(data) {
		return new CircleShape2(data.p, data.radius);
	};
	CircleShape2.prototype._reset = function() {};
	CircleShape2.prototype.getType = function() {
		return this.m_type;
	};
	CircleShape2.prototype.getRadius = function() {
		return this.m_radius;
	};
	CircleShape2.prototype.getCenter = function() {
		return this.m_p;
	};
	CircleShape2.prototype._clone = function() {
		var clone = new CircleShape2();
		clone.m_type = this.m_type;
		clone.m_radius = this.m_radius;
		clone.m_p = this.m_p.clone();
		return clone;
	};
	CircleShape2.prototype.getChildCount = function() {
		return 1;
	};
	CircleShape2.prototype.testPoint = function(xf2, p) {
		return distSqrVec2(p, transformVec2(temp, xf2, this.m_p)) <= this.m_radius * this.m_radius;
	};
	CircleShape2.prototype.rayCast = function(output2, input2, xf2, childIndex) {
		var position = Vec2.add(xf2.p, Rot.mulVec2(xf2.q, this.m_p));
		var s2 = Vec2.sub(input2.p1, position);
		var b2 = Vec2.dot(s2, s2) - this.m_radius * this.m_radius;
		var r = Vec2.sub(input2.p2, input2.p1);
		var c2 = Vec2.dot(s2, r);
		var rr = Vec2.dot(r, r);
		var sigma = c2 * c2 - rr * b2;
		if (sigma < 0 || rr < EPSILON) return false;
		var a2 = -(c2 + math_sqrt(sigma));
		if (0 <= a2 && a2 <= input2.maxFraction * rr) {
			a2 /= rr;
			output2.fraction = a2;
			output2.normal = Vec2.add(s2, Vec2.mulNumVec2(a2, r));
			output2.normal.normalize();
			return true;
		}
		return false;
	};
	CircleShape2.prototype.computeAABB = function(aabb, xf2, childIndex) {
		var p = transformVec2(temp, xf2, this.m_p);
		setVec2(aabb.lowerBound, p.x - this.m_radius, p.y - this.m_radius);
		setVec2(aabb.upperBound, p.x + this.m_radius, p.y + this.m_radius);
	};
	CircleShape2.prototype.computeMass = function(massData, density) {
		massData.mass = density * math_PI$4 * this.m_radius * this.m_radius;
		copyVec2(massData.center, this.m_p);
		massData.I = massData.mass * (.5 * this.m_radius * this.m_radius + lengthSqrVec2(this.m_p));
	};
	CircleShape2.prototype.computeDistanceProxy = function(proxy) {
		proxy.m_vertices[0] = this.m_p;
		proxy.m_vertices.length = 1;
		proxy.m_count = 1;
		proxy.m_radius = this.m_radius;
	};
	CircleShape2.TYPE = "circle";
	return CircleShape2;
}(Shape);
var math_abs$5 = Math.abs;
var math_PI$3 = Math.PI;
var DEFAULTS$a = {
	frequencyHz: 0,
	dampingRatio: 0
};
var DistanceJoint = function(_super) {
	__extends(DistanceJoint2, _super);
	function DistanceJoint2(def, bodyA, bodyB, anchorA, anchorB) {
		var _this = this;
		if (!(_this instanceof DistanceJoint2)) return new DistanceJoint2(def, bodyA, bodyB, anchorA, anchorB);
		if (bodyB && anchorA && "m_type" in anchorA && "x" in bodyB && "y" in bodyB) {
			var temp3 = bodyB;
			bodyB = anchorA;
			anchorA = temp3;
		}
		def = options(def, DEFAULTS$a);
		_this = _super.call(this, def, bodyA, bodyB) || this;
		bodyA = _this.m_bodyA;
		bodyB = _this.m_bodyB;
		_this.m_type = DistanceJoint2.TYPE;
		_this.m_localAnchorA = Vec2.clone(anchorA ? bodyA.getLocalPoint(anchorA) : def.localAnchorA || Vec2.zero());
		_this.m_localAnchorB = Vec2.clone(anchorB ? bodyB.getLocalPoint(anchorB) : def.localAnchorB || Vec2.zero());
		_this.m_length = Number.isFinite(def.length) ? def.length : Vec2.distance(bodyA.getWorldPoint(_this.m_localAnchorA), bodyB.getWorldPoint(_this.m_localAnchorB));
		_this.m_frequencyHz = def.frequencyHz;
		_this.m_dampingRatio = def.dampingRatio;
		_this.m_impulse = 0;
		_this.m_gamma = 0;
		_this.m_bias = 0;
		return _this;
	}
	DistanceJoint2.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			frequencyHz: this.m_frequencyHz,
			dampingRatio: this.m_dampingRatio,
			localAnchorA: this.m_localAnchorA,
			localAnchorB: this.m_localAnchorB,
			length: this.m_length,
			impulse: this.m_impulse,
			gamma: this.m_gamma,
			bias: this.m_bias
		};
	};
	DistanceJoint2._deserialize = function(data, world, restore) {
		data = __assign({}, data);
		data.bodyA = restore(Body, data.bodyA, world);
		data.bodyB = restore(Body, data.bodyB, world);
		return new DistanceJoint2(data);
	};
	DistanceJoint2.prototype._reset = function(def) {
		if (def.anchorA) this.m_localAnchorA.setVec2(this.m_bodyA.getLocalPoint(def.anchorA));
		else if (def.localAnchorA) this.m_localAnchorA.setVec2(def.localAnchorA);
		if (def.anchorB) this.m_localAnchorB.setVec2(this.m_bodyB.getLocalPoint(def.anchorB));
		else if (def.localAnchorB) this.m_localAnchorB.setVec2(def.localAnchorB);
		if (def.length > 0) this.m_length = +def.length;
		else if (def.length < 0);
		else if (def.anchorA || def.anchorA || def.anchorA || def.anchorA) this.m_length = Vec2.distance(this.m_bodyA.getWorldPoint(this.m_localAnchorA), this.m_bodyB.getWorldPoint(this.m_localAnchorB));
		if (Number.isFinite(def.frequencyHz)) this.m_frequencyHz = def.frequencyHz;
		if (Number.isFinite(def.dampingRatio)) this.m_dampingRatio = def.dampingRatio;
	};
	DistanceJoint2.prototype.getLocalAnchorA = function() {
		return this.m_localAnchorA;
	};
	DistanceJoint2.prototype.getLocalAnchorB = function() {
		return this.m_localAnchorB;
	};
	DistanceJoint2.prototype.setLength = function(length) {
		this.m_length = length;
	};
	DistanceJoint2.prototype.getLength = function() {
		return this.m_length;
	};
	DistanceJoint2.prototype.setFrequency = function(hz) {
		this.m_frequencyHz = hz;
	};
	DistanceJoint2.prototype.getFrequency = function() {
		return this.m_frequencyHz;
	};
	DistanceJoint2.prototype.setDampingRatio = function(ratio) {
		this.m_dampingRatio = ratio;
	};
	DistanceJoint2.prototype.getDampingRatio = function() {
		return this.m_dampingRatio;
	};
	DistanceJoint2.prototype.getAnchorA = function() {
		return this.m_bodyA.getWorldPoint(this.m_localAnchorA);
	};
	DistanceJoint2.prototype.getAnchorB = function() {
		return this.m_bodyB.getWorldPoint(this.m_localAnchorB);
	};
	DistanceJoint2.prototype.getReactionForce = function(inv_dt) {
		return Vec2.mulNumVec2(this.m_impulse, this.m_u).mul(inv_dt);
	};
	DistanceJoint2.prototype.getReactionTorque = function(inv_dt) {
		return 0;
	};
	DistanceJoint2.prototype.initVelocityConstraints = function(step) {
		this.m_localCenterA = this.m_bodyA.m_sweep.localCenter;
		this.m_localCenterB = this.m_bodyB.m_sweep.localCenter;
		this.m_invMassA = this.m_bodyA.m_invMass;
		this.m_invMassB = this.m_bodyB.m_invMass;
		this.m_invIA = this.m_bodyA.m_invI;
		this.m_invIB = this.m_bodyB.m_invI;
		var cA2 = this.m_bodyA.c_position.c;
		var aA = this.m_bodyA.c_position.a;
		var vA2 = this.m_bodyA.c_velocity.v;
		var wA = this.m_bodyA.c_velocity.w;
		var cB2 = this.m_bodyB.c_position.c;
		var aB = this.m_bodyB.c_position.a;
		var vB2 = this.m_bodyB.c_velocity.v;
		var wB = this.m_bodyB.c_velocity.w;
		var qA = Rot.neo(aA);
		var qB = Rot.neo(aB);
		this.m_rA = Rot.mulVec2(qA, Vec2.sub(this.m_localAnchorA, this.m_localCenterA));
		this.m_rB = Rot.mulVec2(qB, Vec2.sub(this.m_localAnchorB, this.m_localCenterB));
		this.m_u = Vec2.sub(Vec2.add(cB2, this.m_rB), Vec2.add(cA2, this.m_rA));
		var length = this.m_u.length();
		if (length > SettingsInternal.linearSlop) this.m_u.mul(1 / length);
		else this.m_u.setNum(0, 0);
		var crAu = Vec2.crossVec2Vec2(this.m_rA, this.m_u);
		var crBu = Vec2.crossVec2Vec2(this.m_rB, this.m_u);
		var invMass = this.m_invMassA + this.m_invIA * crAu * crAu + this.m_invMassB + this.m_invIB * crBu * crBu;
		this.m_mass = invMass != 0 ? 1 / invMass : 0;
		if (this.m_frequencyHz > 0) {
			var C = length - this.m_length;
			var omega = 2 * math_PI$3 * this.m_frequencyHz;
			var d2 = 2 * this.m_mass * this.m_dampingRatio * omega;
			var k = this.m_mass * omega * omega;
			var h = step.dt;
			this.m_gamma = h * (d2 + h * k);
			this.m_gamma = this.m_gamma != 0 ? 1 / this.m_gamma : 0;
			this.m_bias = C * h * k * this.m_gamma;
			invMass += this.m_gamma;
			this.m_mass = invMass != 0 ? 1 / invMass : 0;
		} else {
			this.m_gamma = 0;
			this.m_bias = 0;
		}
		if (step.warmStarting) {
			this.m_impulse *= step.dtRatio;
			var P3 = Vec2.mulNumVec2(this.m_impulse, this.m_u);
			vA2.subMul(this.m_invMassA, P3);
			wA -= this.m_invIA * Vec2.crossVec2Vec2(this.m_rA, P3);
			vB2.addMul(this.m_invMassB, P3);
			wB += this.m_invIB * Vec2.crossVec2Vec2(this.m_rB, P3);
		} else this.m_impulse = 0;
		this.m_bodyA.c_velocity.v.setVec2(vA2);
		this.m_bodyA.c_velocity.w = wA;
		this.m_bodyB.c_velocity.v.setVec2(vB2);
		this.m_bodyB.c_velocity.w = wB;
	};
	DistanceJoint2.prototype.solveVelocityConstraints = function(step) {
		var vA2 = this.m_bodyA.c_velocity.v;
		var wA = this.m_bodyA.c_velocity.w;
		var vB2 = this.m_bodyB.c_velocity.v;
		var wB = this.m_bodyB.c_velocity.w;
		var vpA = Vec2.add(vA2, Vec2.crossNumVec2(wA, this.m_rA));
		var vpB = Vec2.add(vB2, Vec2.crossNumVec2(wB, this.m_rB));
		var Cdot = Vec2.dot(this.m_u, vpB) - Vec2.dot(this.m_u, vpA);
		var impulse = -this.m_mass * (Cdot + this.m_bias + this.m_gamma * this.m_impulse);
		this.m_impulse += impulse;
		var P3 = Vec2.mulNumVec2(impulse, this.m_u);
		vA2.subMul(this.m_invMassA, P3);
		wA -= this.m_invIA * Vec2.crossVec2Vec2(this.m_rA, P3);
		vB2.addMul(this.m_invMassB, P3);
		wB += this.m_invIB * Vec2.crossVec2Vec2(this.m_rB, P3);
		this.m_bodyA.c_velocity.v.setVec2(vA2);
		this.m_bodyA.c_velocity.w = wA;
		this.m_bodyB.c_velocity.v.setVec2(vB2);
		this.m_bodyB.c_velocity.w = wB;
	};
	DistanceJoint2.prototype.solvePositionConstraints = function(step) {
		if (this.m_frequencyHz > 0) return true;
		var cA2 = this.m_bodyA.c_position.c;
		var aA = this.m_bodyA.c_position.a;
		var cB2 = this.m_bodyB.c_position.c;
		var aB = this.m_bodyB.c_position.a;
		var qA = Rot.neo(aA);
		var qB = Rot.neo(aB);
		var rA2 = Rot.mulSub(qA, this.m_localAnchorA, this.m_localCenterA);
		var rB2 = Rot.mulSub(qB, this.m_localAnchorB, this.m_localCenterB);
		var u = Vec2.sub(Vec2.add(cB2, rB2), Vec2.add(cA2, rA2));
		var C = clamp(u.normalize() - this.m_length, -SettingsInternal.maxLinearCorrection, SettingsInternal.maxLinearCorrection);
		var impulse = -this.m_mass * C;
		var P3 = Vec2.mulNumVec2(impulse, u);
		cA2.subMul(this.m_invMassA, P3);
		aA -= this.m_invIA * Vec2.crossVec2Vec2(rA2, P3);
		cB2.addMul(this.m_invMassB, P3);
		aB += this.m_invIB * Vec2.crossVec2Vec2(rB2, P3);
		this.m_bodyA.c_position.c.setVec2(cA2);
		this.m_bodyA.c_position.a = aA;
		this.m_bodyB.c_position.c.setVec2(cB2);
		this.m_bodyB.c_position.a = aB;
		return math_abs$5(C) < SettingsInternal.linearSlop;
	};
	DistanceJoint2.TYPE = "distance-joint";
	return DistanceJoint2;
}(Joint);
var DEFAULTS$9 = {
	maxForce: 0,
	maxTorque: 0
};
var FrictionJoint = function(_super) {
	__extends(FrictionJoint2, _super);
	function FrictionJoint2(def, bodyA, bodyB, anchor) {
		var _this = this;
		if (!(_this instanceof FrictionJoint2)) return new FrictionJoint2(def, bodyA, bodyB, anchor);
		def = options(def, DEFAULTS$9);
		_this = _super.call(this, def, bodyA, bodyB) || this;
		bodyA = _this.m_bodyA;
		bodyB = _this.m_bodyB;
		_this.m_type = FrictionJoint2.TYPE;
		_this.m_localAnchorA = Vec2.clone(anchor ? bodyA.getLocalPoint(anchor) : def.localAnchorA || Vec2.zero());
		_this.m_localAnchorB = Vec2.clone(anchor ? bodyB.getLocalPoint(anchor) : def.localAnchorB || Vec2.zero());
		_this.m_linearImpulse = Vec2.zero();
		_this.m_angularImpulse = 0;
		_this.m_maxForce = def.maxForce;
		_this.m_maxTorque = def.maxTorque;
		return _this;
	}
	FrictionJoint2.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			maxForce: this.m_maxForce,
			maxTorque: this.m_maxTorque,
			localAnchorA: this.m_localAnchorA,
			localAnchorB: this.m_localAnchorB
		};
	};
	FrictionJoint2._deserialize = function(data, world, restore) {
		data = __assign({}, data);
		data.bodyA = restore(Body, data.bodyA, world);
		data.bodyB = restore(Body, data.bodyB, world);
		return new FrictionJoint2(data);
	};
	FrictionJoint2.prototype._reset = function(def) {
		if (def.anchorA) this.m_localAnchorA.setVec2(this.m_bodyA.getLocalPoint(def.anchorA));
		else if (def.localAnchorA) this.m_localAnchorA.setVec2(def.localAnchorA);
		if (def.anchorB) this.m_localAnchorB.setVec2(this.m_bodyB.getLocalPoint(def.anchorB));
		else if (def.localAnchorB) this.m_localAnchorB.setVec2(def.localAnchorB);
		if (Number.isFinite(def.maxForce)) this.m_maxForce = def.maxForce;
		if (Number.isFinite(def.maxTorque)) this.m_maxTorque = def.maxTorque;
	};
	FrictionJoint2.prototype.getLocalAnchorA = function() {
		return this.m_localAnchorA;
	};
	FrictionJoint2.prototype.getLocalAnchorB = function() {
		return this.m_localAnchorB;
	};
	FrictionJoint2.prototype.setMaxForce = function(force) {
		this.m_maxForce = force;
	};
	FrictionJoint2.prototype.getMaxForce = function() {
		return this.m_maxForce;
	};
	FrictionJoint2.prototype.setMaxTorque = function(torque) {
		this.m_maxTorque = torque;
	};
	FrictionJoint2.prototype.getMaxTorque = function() {
		return this.m_maxTorque;
	};
	FrictionJoint2.prototype.getAnchorA = function() {
		return this.m_bodyA.getWorldPoint(this.m_localAnchorA);
	};
	FrictionJoint2.prototype.getAnchorB = function() {
		return this.m_bodyB.getWorldPoint(this.m_localAnchorB);
	};
	FrictionJoint2.prototype.getReactionForce = function(inv_dt) {
		return Vec2.mulNumVec2(inv_dt, this.m_linearImpulse);
	};
	FrictionJoint2.prototype.getReactionTorque = function(inv_dt) {
		return inv_dt * this.m_angularImpulse;
	};
	FrictionJoint2.prototype.initVelocityConstraints = function(step) {
		this.m_localCenterA = this.m_bodyA.m_sweep.localCenter;
		this.m_localCenterB = this.m_bodyB.m_sweep.localCenter;
		this.m_invMassA = this.m_bodyA.m_invMass;
		this.m_invMassB = this.m_bodyB.m_invMass;
		this.m_invIA = this.m_bodyA.m_invI;
		this.m_invIB = this.m_bodyB.m_invI;
		var aA = this.m_bodyA.c_position.a;
		var vA2 = this.m_bodyA.c_velocity.v;
		var wA = this.m_bodyA.c_velocity.w;
		var aB = this.m_bodyB.c_position.a;
		var vB2 = this.m_bodyB.c_velocity.v;
		var wB = this.m_bodyB.c_velocity.w;
		var qA = Rot.neo(aA);
		var qB = Rot.neo(aB);
		this.m_rA = Rot.mulVec2(qA, Vec2.sub(this.m_localAnchorA, this.m_localCenterA));
		this.m_rB = Rot.mulVec2(qB, Vec2.sub(this.m_localAnchorB, this.m_localCenterB));
		var mA = this.m_invMassA;
		var mB = this.m_invMassB;
		var iA = this.m_invIA;
		var iB = this.m_invIB;
		var K = new Mat22();
		K.ex.x = mA + mB + iA * this.m_rA.y * this.m_rA.y + iB * this.m_rB.y * this.m_rB.y;
		K.ex.y = -iA * this.m_rA.x * this.m_rA.y - iB * this.m_rB.x * this.m_rB.y;
		K.ey.x = K.ex.y;
		K.ey.y = mA + mB + iA * this.m_rA.x * this.m_rA.x + iB * this.m_rB.x * this.m_rB.x;
		this.m_linearMass = K.getInverse();
		this.m_angularMass = iA + iB;
		if (this.m_angularMass > 0) this.m_angularMass = 1 / this.m_angularMass;
		if (step.warmStarting) {
			this.m_linearImpulse.mul(step.dtRatio);
			this.m_angularImpulse *= step.dtRatio;
			var P3 = Vec2.neo(this.m_linearImpulse.x, this.m_linearImpulse.y);
			vA2.subMul(mA, P3);
			wA -= iA * (Vec2.crossVec2Vec2(this.m_rA, P3) + this.m_angularImpulse);
			vB2.addMul(mB, P3);
			wB += iB * (Vec2.crossVec2Vec2(this.m_rB, P3) + this.m_angularImpulse);
		} else {
			this.m_linearImpulse.setZero();
			this.m_angularImpulse = 0;
		}
		this.m_bodyA.c_velocity.v = vA2;
		this.m_bodyA.c_velocity.w = wA;
		this.m_bodyB.c_velocity.v = vB2;
		this.m_bodyB.c_velocity.w = wB;
	};
	FrictionJoint2.prototype.solveVelocityConstraints = function(step) {
		var vA2 = this.m_bodyA.c_velocity.v;
		var wA = this.m_bodyA.c_velocity.w;
		var vB2 = this.m_bodyB.c_velocity.v;
		var wB = this.m_bodyB.c_velocity.w;
		var mA = this.m_invMassA;
		var mB = this.m_invMassB;
		var iA = this.m_invIA;
		var iB = this.m_invIB;
		var h = step.dt;
		var Cdot = wB - wA;
		var impulse = -this.m_angularMass * Cdot;
		var oldImpulse = this.m_angularImpulse;
		var maxImpulse = h * this.m_maxTorque;
		this.m_angularImpulse = clamp(this.m_angularImpulse + impulse, -maxImpulse, maxImpulse);
		impulse = this.m_angularImpulse - oldImpulse;
		wA -= iA * impulse;
		wB += iB * impulse;
		var Cdot = Vec2.sub(Vec2.add(vB2, Vec2.crossNumVec2(wB, this.m_rB)), Vec2.add(vA2, Vec2.crossNumVec2(wA, this.m_rA)));
		var impulse = Vec2.neg(Mat22.mulVec2(this.m_linearMass, Cdot));
		var oldImpulse = this.m_linearImpulse;
		this.m_linearImpulse.add(impulse);
		var maxImpulse = h * this.m_maxForce;
		if (this.m_linearImpulse.lengthSquared() > maxImpulse * maxImpulse) {
			this.m_linearImpulse.normalize();
			this.m_linearImpulse.mul(maxImpulse);
		}
		impulse = Vec2.sub(this.m_linearImpulse, oldImpulse);
		vA2.subMul(mA, impulse);
		wA -= iA * Vec2.crossVec2Vec2(this.m_rA, impulse);
		vB2.addMul(mB, impulse);
		wB += iB * Vec2.crossVec2Vec2(this.m_rB, impulse);
		this.m_bodyA.c_velocity.v = vA2;
		this.m_bodyA.c_velocity.w = wA;
		this.m_bodyB.c_velocity.v = vB2;
		this.m_bodyB.c_velocity.w = wB;
	};
	FrictionJoint2.prototype.solvePositionConstraints = function(step) {
		return true;
	};
	FrictionJoint2.TYPE = "friction-joint";
	return FrictionJoint2;
}(Joint);
var Mat33 = function() {
	function Mat332(a2, b2, c2) {
		if (typeof a2 === "object" && a2 !== null) {
			this.ex = Vec3.clone(a2);
			this.ey = Vec3.clone(b2);
			this.ez = Vec3.clone(c2);
		} else {
			this.ex = Vec3.zero();
			this.ey = Vec3.zero();
			this.ez = Vec3.zero();
		}
	}
	Mat332.prototype.toString = function() {
		return JSON.stringify(this);
	};
	Mat332.isValid = function(obj) {
		if (obj === null || typeof obj === "undefined") return false;
		return Vec3.isValid(obj.ex) && Vec3.isValid(obj.ey) && Vec3.isValid(obj.ez);
	};
	Mat332.assert = function(o) {};
	Mat332.prototype.setZero = function() {
		this.ex.setZero();
		this.ey.setZero();
		this.ez.setZero();
		return this;
	};
	Mat332.prototype.solve33 = function(v3) {
		var cross_x = this.ey.y * this.ez.z - this.ey.z * this.ez.y;
		var cross_y = this.ey.z * this.ez.x - this.ey.x * this.ez.z;
		var cross_z = this.ey.x * this.ez.y - this.ey.y * this.ez.x;
		var det = this.ex.x * cross_x + this.ex.y * cross_y + this.ex.z * cross_z;
		if (det !== 0) det = 1 / det;
		var r = new Vec3();
		cross_x = this.ey.y * this.ez.z - this.ey.z * this.ez.y;
		cross_y = this.ey.z * this.ez.x - this.ey.x * this.ez.z;
		cross_z = this.ey.x * this.ez.y - this.ey.y * this.ez.x;
		r.x = det * (v3.x * cross_x + v3.y * cross_y + v3.z * cross_z);
		cross_x = v3.y * this.ez.z - v3.z * this.ez.y;
		cross_y = v3.z * this.ez.x - v3.x * this.ez.z;
		cross_z = v3.x * this.ez.y - v3.y * this.ez.x;
		r.y = det * (this.ex.x * cross_x + this.ex.y * cross_y + this.ex.z * cross_z);
		cross_x = this.ey.y * v3.z - this.ey.z * v3.y;
		cross_y = this.ey.z * v3.x - this.ey.x * v3.z;
		cross_z = this.ey.x * v3.y - this.ey.y * v3.x;
		r.z = det * (this.ex.x * cross_x + this.ex.y * cross_y + this.ex.z * cross_z);
		return r;
	};
	Mat332.prototype.solve22 = function(v3) {
		var a11 = this.ex.x;
		var a12 = this.ey.x;
		var a21 = this.ex.y;
		var a22 = this.ey.y;
		var det = a11 * a22 - a12 * a21;
		if (det !== 0) det = 1 / det;
		var r = Vec2.zero();
		r.x = det * (a22 * v3.x - a12 * v3.y);
		r.y = det * (a11 * v3.y - a21 * v3.x);
		return r;
	};
	Mat332.prototype.getInverse22 = function(M) {
		var a2 = this.ex.x;
		var b2 = this.ey.x;
		var c2 = this.ex.y;
		var d2 = this.ey.y;
		var det = a2 * d2 - b2 * c2;
		if (det !== 0) det = 1 / det;
		M.ex.x = det * d2;
		M.ey.x = -det * b2;
		M.ex.z = 0;
		M.ex.y = -det * c2;
		M.ey.y = det * a2;
		M.ey.z = 0;
		M.ez.x = 0;
		M.ez.y = 0;
		M.ez.z = 0;
	};
	Mat332.prototype.getSymInverse33 = function(M) {
		var det = Vec3.dot(this.ex, Vec3.cross(this.ey, this.ez));
		if (det !== 0) det = 1 / det;
		var a11 = this.ex.x;
		var a12 = this.ey.x;
		var a13 = this.ez.x;
		var a22 = this.ey.y;
		var a23 = this.ez.y;
		var a33 = this.ez.z;
		M.ex.x = det * (a22 * a33 - a23 * a23);
		M.ex.y = det * (a13 * a23 - a12 * a33);
		M.ex.z = det * (a12 * a23 - a13 * a22);
		M.ey.x = M.ex.y;
		M.ey.y = det * (a11 * a33 - a13 * a13);
		M.ey.z = det * (a13 * a12 - a11 * a23);
		M.ez.x = M.ex.z;
		M.ez.y = M.ey.z;
		M.ez.z = det * (a11 * a22 - a12 * a12);
	};
	Mat332.mul = function(a2, b2) {
		if (b2 && "z" in b2 && "y" in b2 && "x" in b2) {
			var x2 = a2.ex.x * b2.x + a2.ey.x * b2.y + a2.ez.x * b2.z;
			var y = a2.ex.y * b2.x + a2.ey.y * b2.y + a2.ez.y * b2.z;
			return new Vec3(x2, y, a2.ex.z * b2.x + a2.ey.z * b2.y + a2.ez.z * b2.z);
		} else if (b2 && "y" in b2 && "x" in b2) {
			var x2 = a2.ex.x * b2.x + a2.ey.x * b2.y;
			var y = a2.ex.y * b2.x + a2.ey.y * b2.y;
			return Vec2.neo(x2, y);
		}
	};
	Mat332.mulVec3 = function(a2, b2) {
		return new Vec3(a2.ex.x * b2.x + a2.ey.x * b2.y + a2.ez.x * b2.z, a2.ex.y * b2.x + a2.ey.y * b2.y + a2.ez.y * b2.z, a2.ex.z * b2.x + a2.ey.z * b2.y + a2.ez.z * b2.z);
	};
	Mat332.mulVec2 = function(a2, b2) {
		var x2 = a2.ex.x * b2.x + a2.ey.x * b2.y;
		var y = a2.ex.y * b2.x + a2.ey.y * b2.y;
		return Vec2.neo(x2, y);
	};
	Mat332.add = function(a2, b2) {
		return new Mat332(Vec3.add(a2.ex, b2.ex), Vec3.add(a2.ey, b2.ey), Vec3.add(a2.ez, b2.ez));
	};
	return Mat332;
}();
var math_abs$4 = Math.abs;
var LimitState$2;
(function(LimitState2) {
	LimitState2[LimitState2["inactiveLimit"] = 0] = "inactiveLimit";
	LimitState2[LimitState2["atLowerLimit"] = 1] = "atLowerLimit";
	LimitState2[LimitState2["atUpperLimit"] = 2] = "atUpperLimit";
	LimitState2[LimitState2["equalLimits"] = 3] = "equalLimits";
})(LimitState$2 || (LimitState$2 = {}));
var DEFAULTS$8 = {
	lowerAngle: 0,
	upperAngle: 0,
	maxMotorTorque: 0,
	motorSpeed: 0,
	enableLimit: false,
	enableMotor: false
};
var RevoluteJoint = function(_super) {
	__extends(RevoluteJoint2, _super);
	function RevoluteJoint2(def, bodyA, bodyB, anchor) {
		var _this = this;
		var _a2, _b, _c, _d, _e, _f;
		if (!(_this instanceof RevoluteJoint2)) return new RevoluteJoint2(def, bodyA, bodyB, anchor);
		def = def !== null && def !== void 0 ? def : {};
		_this = _super.call(this, def, bodyA, bodyB) || this;
		bodyA = _this.m_bodyA;
		bodyB = _this.m_bodyB;
		_this.m_mass = new Mat33();
		_this.m_limitState = LimitState$2.inactiveLimit;
		_this.m_type = RevoluteJoint2.TYPE;
		if (Vec2.isValid(anchor)) _this.m_localAnchorA = bodyA.getLocalPoint(anchor);
		else if (Vec2.isValid(def.localAnchorA)) _this.m_localAnchorA = Vec2.clone(def.localAnchorA);
		else _this.m_localAnchorA = Vec2.zero();
		if (Vec2.isValid(anchor)) _this.m_localAnchorB = bodyB.getLocalPoint(anchor);
		else if (Vec2.isValid(def.localAnchorB)) _this.m_localAnchorB = Vec2.clone(def.localAnchorB);
		else _this.m_localAnchorB = Vec2.zero();
		if (Number.isFinite(def.referenceAngle)) _this.m_referenceAngle = def.referenceAngle;
		else _this.m_referenceAngle = bodyB.getAngle() - bodyA.getAngle();
		_this.m_impulse = new Vec3();
		_this.m_motorImpulse = 0;
		_this.m_lowerAngle = (_a2 = def.lowerAngle) !== null && _a2 !== void 0 ? _a2 : DEFAULTS$8.lowerAngle;
		_this.m_upperAngle = (_b = def.upperAngle) !== null && _b !== void 0 ? _b : DEFAULTS$8.upperAngle;
		_this.m_maxMotorTorque = (_c = def.maxMotorTorque) !== null && _c !== void 0 ? _c : DEFAULTS$8.maxMotorTorque;
		_this.m_motorSpeed = (_d = def.motorSpeed) !== null && _d !== void 0 ? _d : DEFAULTS$8.motorSpeed;
		_this.m_enableLimit = (_e = def.enableLimit) !== null && _e !== void 0 ? _e : DEFAULTS$8.enableLimit;
		_this.m_enableMotor = (_f = def.enableMotor) !== null && _f !== void 0 ? _f : DEFAULTS$8.enableMotor;
		return _this;
	}
	RevoluteJoint2.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			lowerAngle: this.m_lowerAngle,
			upperAngle: this.m_upperAngle,
			maxMotorTorque: this.m_maxMotorTorque,
			motorSpeed: this.m_motorSpeed,
			enableLimit: this.m_enableLimit,
			enableMotor: this.m_enableMotor,
			localAnchorA: this.m_localAnchorA,
			localAnchorB: this.m_localAnchorB,
			referenceAngle: this.m_referenceAngle
		};
	};
	RevoluteJoint2._deserialize = function(data, world, restore) {
		data = __assign({}, data);
		data.bodyA = restore(Body, data.bodyA, world);
		data.bodyB = restore(Body, data.bodyB, world);
		return new RevoluteJoint2(data);
	};
	RevoluteJoint2.prototype._reset = function(def) {
		if (def.anchorA) this.m_localAnchorA.setVec2(this.m_bodyA.getLocalPoint(def.anchorA));
		else if (def.localAnchorA) this.m_localAnchorA.setVec2(def.localAnchorA);
		if (def.anchorB) this.m_localAnchorB.setVec2(this.m_bodyB.getLocalPoint(def.anchorB));
		else if (def.localAnchorB) this.m_localAnchorB.setVec2(def.localAnchorB);
		if (Number.isFinite(def.referenceAngle)) this.m_referenceAngle = def.referenceAngle;
		if (def.enableLimit !== void 0) this.m_enableLimit = def.enableLimit;
		if (Number.isFinite(def.lowerAngle)) this.m_lowerAngle = def.lowerAngle;
		if (Number.isFinite(def.upperAngle)) this.m_upperAngle = def.upperAngle;
		if (Number.isFinite(def.maxMotorTorque)) this.m_maxMotorTorque = def.maxMotorTorque;
		if (Number.isFinite(def.motorSpeed)) this.m_motorSpeed = def.motorSpeed;
		if (def.enableMotor !== void 0) this.m_enableMotor = def.enableMotor;
	};
	RevoluteJoint2.prototype.getLocalAnchorA = function() {
		return this.m_localAnchorA;
	};
	RevoluteJoint2.prototype.getLocalAnchorB = function() {
		return this.m_localAnchorB;
	};
	RevoluteJoint2.prototype.getReferenceAngle = function() {
		return this.m_referenceAngle;
	};
	RevoluteJoint2.prototype.getJointAngle = function() {
		var bA = this.m_bodyA;
		return this.m_bodyB.m_sweep.a - bA.m_sweep.a - this.m_referenceAngle;
	};
	RevoluteJoint2.prototype.getJointSpeed = function() {
		var bA = this.m_bodyA;
		return this.m_bodyB.m_angularVelocity - bA.m_angularVelocity;
	};
	RevoluteJoint2.prototype.isMotorEnabled = function() {
		return this.m_enableMotor;
	};
	RevoluteJoint2.prototype.enableMotor = function(flag) {
		if (flag == this.m_enableMotor) return;
		this.m_bodyA.setAwake(true);
		this.m_bodyB.setAwake(true);
		this.m_enableMotor = flag;
	};
	RevoluteJoint2.prototype.getMotorTorque = function(inv_dt) {
		return inv_dt * this.m_motorImpulse;
	};
	RevoluteJoint2.prototype.setMotorSpeed = function(speed) {
		if (speed == this.m_motorSpeed) return;
		this.m_bodyA.setAwake(true);
		this.m_bodyB.setAwake(true);
		this.m_motorSpeed = speed;
	};
	RevoluteJoint2.prototype.getMotorSpeed = function() {
		return this.m_motorSpeed;
	};
	RevoluteJoint2.prototype.setMaxMotorTorque = function(torque) {
		if (torque == this.m_maxMotorTorque) return;
		this.m_bodyA.setAwake(true);
		this.m_bodyB.setAwake(true);
		this.m_maxMotorTorque = torque;
	};
	RevoluteJoint2.prototype.getMaxMotorTorque = function() {
		return this.m_maxMotorTorque;
	};
	RevoluteJoint2.prototype.isLimitEnabled = function() {
		return this.m_enableLimit;
	};
	RevoluteJoint2.prototype.enableLimit = function(flag) {
		if (flag != this.m_enableLimit) {
			this.m_bodyA.setAwake(true);
			this.m_bodyB.setAwake(true);
			this.m_enableLimit = flag;
			this.m_impulse.z = 0;
		}
	};
	RevoluteJoint2.prototype.getLowerLimit = function() {
		return this.m_lowerAngle;
	};
	RevoluteJoint2.prototype.getUpperLimit = function() {
		return this.m_upperAngle;
	};
	RevoluteJoint2.prototype.setLimits = function(lower, upper) {
		if (lower != this.m_lowerAngle || upper != this.m_upperAngle) {
			this.m_bodyA.setAwake(true);
			this.m_bodyB.setAwake(true);
			this.m_impulse.z = 0;
			this.m_lowerAngle = lower;
			this.m_upperAngle = upper;
		}
	};
	RevoluteJoint2.prototype.getAnchorA = function() {
		return this.m_bodyA.getWorldPoint(this.m_localAnchorA);
	};
	RevoluteJoint2.prototype.getAnchorB = function() {
		return this.m_bodyB.getWorldPoint(this.m_localAnchorB);
	};
	RevoluteJoint2.prototype.getReactionForce = function(inv_dt) {
		return Vec2.neo(this.m_impulse.x, this.m_impulse.y).mul(inv_dt);
	};
	RevoluteJoint2.prototype.getReactionTorque = function(inv_dt) {
		return inv_dt * this.m_impulse.z;
	};
	RevoluteJoint2.prototype.initVelocityConstraints = function(step) {
		this.m_localCenterA = this.m_bodyA.m_sweep.localCenter;
		this.m_localCenterB = this.m_bodyB.m_sweep.localCenter;
		this.m_invMassA = this.m_bodyA.m_invMass;
		this.m_invMassB = this.m_bodyB.m_invMass;
		this.m_invIA = this.m_bodyA.m_invI;
		this.m_invIB = this.m_bodyB.m_invI;
		var aA = this.m_bodyA.c_position.a;
		var vA2 = this.m_bodyA.c_velocity.v;
		var wA = this.m_bodyA.c_velocity.w;
		var aB = this.m_bodyB.c_position.a;
		var vB2 = this.m_bodyB.c_velocity.v;
		var wB = this.m_bodyB.c_velocity.w;
		var qA = Rot.neo(aA);
		var qB = Rot.neo(aB);
		this.m_rA = Rot.mulVec2(qA, Vec2.sub(this.m_localAnchorA, this.m_localCenterA));
		this.m_rB = Rot.mulVec2(qB, Vec2.sub(this.m_localAnchorB, this.m_localCenterB));
		var mA = this.m_invMassA;
		var mB = this.m_invMassB;
		var iA = this.m_invIA;
		var iB = this.m_invIB;
		var fixedRotation = iA + iB === 0;
		this.m_mass.ex.x = mA + mB + this.m_rA.y * this.m_rA.y * iA + this.m_rB.y * this.m_rB.y * iB;
		this.m_mass.ey.x = -this.m_rA.y * this.m_rA.x * iA - this.m_rB.y * this.m_rB.x * iB;
		this.m_mass.ez.x = -this.m_rA.y * iA - this.m_rB.y * iB;
		this.m_mass.ex.y = this.m_mass.ey.x;
		this.m_mass.ey.y = mA + mB + this.m_rA.x * this.m_rA.x * iA + this.m_rB.x * this.m_rB.x * iB;
		this.m_mass.ez.y = this.m_rA.x * iA + this.m_rB.x * iB;
		this.m_mass.ex.z = this.m_mass.ez.x;
		this.m_mass.ey.z = this.m_mass.ez.y;
		this.m_mass.ez.z = iA + iB;
		this.m_motorMass = iA + iB;
		if (this.m_motorMass > 0) this.m_motorMass = 1 / this.m_motorMass;
		if (this.m_enableMotor == false || fixedRotation) this.m_motorImpulse = 0;
		if (this.m_enableLimit && fixedRotation == false) {
			var jointAngle = aB - aA - this.m_referenceAngle;
			if (math_abs$4(this.m_upperAngle - this.m_lowerAngle) < 2 * SettingsInternal.angularSlop) this.m_limitState = LimitState$2.equalLimits;
			else if (jointAngle <= this.m_lowerAngle) {
				if (this.m_limitState != LimitState$2.atLowerLimit) this.m_impulse.z = 0;
				this.m_limitState = LimitState$2.atLowerLimit;
			} else if (jointAngle >= this.m_upperAngle) {
				if (this.m_limitState != LimitState$2.atUpperLimit) this.m_impulse.z = 0;
				this.m_limitState = LimitState$2.atUpperLimit;
			} else {
				this.m_limitState = LimitState$2.inactiveLimit;
				this.m_impulse.z = 0;
			}
		} else this.m_limitState = LimitState$2.inactiveLimit;
		if (step.warmStarting) {
			this.m_impulse.mul(step.dtRatio);
			this.m_motorImpulse *= step.dtRatio;
			var P3 = Vec2.neo(this.m_impulse.x, this.m_impulse.y);
			vA2.subMul(mA, P3);
			wA -= iA * (Vec2.crossVec2Vec2(this.m_rA, P3) + this.m_motorImpulse + this.m_impulse.z);
			vB2.addMul(mB, P3);
			wB += iB * (Vec2.crossVec2Vec2(this.m_rB, P3) + this.m_motorImpulse + this.m_impulse.z);
		} else {
			this.m_impulse.setZero();
			this.m_motorImpulse = 0;
		}
		this.m_bodyA.c_velocity.v = vA2;
		this.m_bodyA.c_velocity.w = wA;
		this.m_bodyB.c_velocity.v = vB2;
		this.m_bodyB.c_velocity.w = wB;
	};
	RevoluteJoint2.prototype.solveVelocityConstraints = function(step) {
		var vA2 = this.m_bodyA.c_velocity.v;
		var wA = this.m_bodyA.c_velocity.w;
		var vB2 = this.m_bodyB.c_velocity.v;
		var wB = this.m_bodyB.c_velocity.w;
		var mA = this.m_invMassA;
		var mB = this.m_invMassB;
		var iA = this.m_invIA;
		var iB = this.m_invIB;
		var fixedRotation = iA + iB === 0;
		if (this.m_enableMotor && this.m_limitState != LimitState$2.equalLimits && fixedRotation == false) {
			var Cdot = wB - wA - this.m_motorSpeed;
			var impulse = -this.m_motorMass * Cdot;
			var oldImpulse = this.m_motorImpulse;
			var maxImpulse = step.dt * this.m_maxMotorTorque;
			this.m_motorImpulse = clamp(this.m_motorImpulse + impulse, -maxImpulse, maxImpulse);
			impulse = this.m_motorImpulse - oldImpulse;
			wA -= iA * impulse;
			wB += iB * impulse;
		}
		if (this.m_enableLimit && this.m_limitState != LimitState$2.inactiveLimit && fixedRotation == false) {
			var Cdot1 = Vec2.zero();
			Cdot1.addCombine(1, vB2, 1, Vec2.crossNumVec2(wB, this.m_rB));
			Cdot1.subCombine(1, vA2, 1, Vec2.crossNumVec2(wA, this.m_rA));
			var Cdot2 = wB - wA;
			var Cdot = new Vec3(Cdot1.x, Cdot1.y, Cdot2);
			var impulse = Vec3.neg(this.m_mass.solve33(Cdot));
			if (this.m_limitState == LimitState$2.equalLimits) this.m_impulse.add(impulse);
			else if (this.m_limitState == LimitState$2.atLowerLimit) {
				var newImpulse = this.m_impulse.z + impulse.z;
				if (newImpulse < 0) {
					var rhs = Vec2.combine(-1, Cdot1, this.m_impulse.z, Vec2.neo(this.m_mass.ez.x, this.m_mass.ez.y));
					var reduced = this.m_mass.solve22(rhs);
					impulse.x = reduced.x;
					impulse.y = reduced.y;
					impulse.z = -this.m_impulse.z;
					this.m_impulse.x += reduced.x;
					this.m_impulse.y += reduced.y;
					this.m_impulse.z = 0;
				} else this.m_impulse.add(impulse);
			} else if (this.m_limitState == LimitState$2.atUpperLimit) {
				var newImpulse = this.m_impulse.z + impulse.z;
				if (newImpulse > 0) {
					var rhs = Vec2.combine(-1, Cdot1, this.m_impulse.z, Vec2.neo(this.m_mass.ez.x, this.m_mass.ez.y));
					var reduced = this.m_mass.solve22(rhs);
					impulse.x = reduced.x;
					impulse.y = reduced.y;
					impulse.z = -this.m_impulse.z;
					this.m_impulse.x += reduced.x;
					this.m_impulse.y += reduced.y;
					this.m_impulse.z = 0;
				} else this.m_impulse.add(impulse);
			}
			var P3 = Vec2.neo(impulse.x, impulse.y);
			vA2.subMul(mA, P3);
			wA -= iA * (Vec2.crossVec2Vec2(this.m_rA, P3) + impulse.z);
			vB2.addMul(mB, P3);
			wB += iB * (Vec2.crossVec2Vec2(this.m_rB, P3) + impulse.z);
		} else {
			var Cdot = Vec2.zero();
			Cdot.addCombine(1, vB2, 1, Vec2.crossNumVec2(wB, this.m_rB));
			Cdot.subCombine(1, vA2, 1, Vec2.crossNumVec2(wA, this.m_rA));
			var impulse = this.m_mass.solve22(Vec2.neg(Cdot));
			this.m_impulse.x += impulse.x;
			this.m_impulse.y += impulse.y;
			vA2.subMul(mA, impulse);
			wA -= iA * Vec2.crossVec2Vec2(this.m_rA, impulse);
			vB2.addMul(mB, impulse);
			wB += iB * Vec2.crossVec2Vec2(this.m_rB, impulse);
		}
		this.m_bodyA.c_velocity.v = vA2;
		this.m_bodyA.c_velocity.w = wA;
		this.m_bodyB.c_velocity.v = vB2;
		this.m_bodyB.c_velocity.w = wB;
	};
	RevoluteJoint2.prototype.solvePositionConstraints = function(step) {
		var cA2 = this.m_bodyA.c_position.c;
		var aA = this.m_bodyA.c_position.a;
		var cB2 = this.m_bodyB.c_position.c;
		var aB = this.m_bodyB.c_position.a;
		var qA = Rot.neo(aA);
		var qB = Rot.neo(aB);
		var angularError = 0;
		var positionError = 0;
		var fixedRotation = this.m_invIA + this.m_invIB == 0;
		if (this.m_enableLimit && this.m_limitState != LimitState$2.inactiveLimit && fixedRotation == false) {
			var angle = aB - aA - this.m_referenceAngle;
			var limitImpulse = 0;
			if (this.m_limitState == LimitState$2.equalLimits) {
				var C = clamp(angle - this.m_lowerAngle, -SettingsInternal.maxAngularCorrection, SettingsInternal.maxAngularCorrection);
				limitImpulse = -this.m_motorMass * C;
				angularError = math_abs$4(C);
			} else if (this.m_limitState == LimitState$2.atLowerLimit) {
				var C = angle - this.m_lowerAngle;
				angularError = -C;
				C = clamp(C + SettingsInternal.angularSlop, -SettingsInternal.maxAngularCorrection, 0);
				limitImpulse = -this.m_motorMass * C;
			} else if (this.m_limitState == LimitState$2.atUpperLimit) {
				var C = angle - this.m_upperAngle;
				angularError = C;
				C = clamp(C - SettingsInternal.angularSlop, 0, SettingsInternal.maxAngularCorrection);
				limitImpulse = -this.m_motorMass * C;
			}
			aA -= this.m_invIA * limitImpulse;
			aB += this.m_invIB * limitImpulse;
		}
		qA.setAngle(aA);
		qB.setAngle(aB);
		var rA2 = Rot.mulVec2(qA, Vec2.sub(this.m_localAnchorA, this.m_localCenterA));
		var rB2 = Rot.mulVec2(qB, Vec2.sub(this.m_localAnchorB, this.m_localCenterB));
		var C = Vec2.zero();
		C.addCombine(1, cB2, 1, rB2);
		C.subCombine(1, cA2, 1, rA2);
		positionError = C.length();
		var mA = this.m_invMassA;
		var mB = this.m_invMassB;
		var iA = this.m_invIA;
		var iB = this.m_invIB;
		var K = new Mat22();
		K.ex.x = mA + mB + iA * rA2.y * rA2.y + iB * rB2.y * rB2.y;
		K.ex.y = -iA * rA2.x * rA2.y - iB * rB2.x * rB2.y;
		K.ey.x = K.ex.y;
		K.ey.y = mA + mB + iA * rA2.x * rA2.x + iB * rB2.x * rB2.x;
		var impulse = Vec2.neg(K.solve(C));
		cA2.subMul(mA, impulse);
		aA -= iA * Vec2.crossVec2Vec2(rA2, impulse);
		cB2.addMul(mB, impulse);
		aB += iB * Vec2.crossVec2Vec2(rB2, impulse);
		this.m_bodyA.c_position.c.setVec2(cA2);
		this.m_bodyA.c_position.a = aA;
		this.m_bodyB.c_position.c.setVec2(cB2);
		this.m_bodyB.c_position.a = aB;
		return positionError <= SettingsInternal.linearSlop && angularError <= SettingsInternal.angularSlop;
	};
	RevoluteJoint2.TYPE = "revolute-joint";
	return RevoluteJoint2;
}(Joint);
var math_abs$3 = Math.abs;
var math_max = Math.max;
var math_min$2 = Math.min;
var LimitState$1;
(function(LimitState2) {
	LimitState2[LimitState2["inactiveLimit"] = 0] = "inactiveLimit";
	LimitState2[LimitState2["atLowerLimit"] = 1] = "atLowerLimit";
	LimitState2[LimitState2["atUpperLimit"] = 2] = "atUpperLimit";
	LimitState2[LimitState2["equalLimits"] = 3] = "equalLimits";
})(LimitState$1 || (LimitState$1 = {}));
var DEFAULTS$7 = {
	enableLimit: false,
	lowerTranslation: 0,
	upperTranslation: 0,
	enableMotor: false,
	maxMotorForce: 0,
	motorSpeed: 0
};
var PrismaticJoint = function(_super) {
	__extends(PrismaticJoint2, _super);
	function PrismaticJoint2(def, bodyA, bodyB, anchor, axis) {
		var _this = this;
		if (!(_this instanceof PrismaticJoint2)) return new PrismaticJoint2(def, bodyA, bodyB, anchor, axis);
		def = options(def, DEFAULTS$7);
		_this = _super.call(this, def, bodyA, bodyB) || this;
		bodyA = _this.m_bodyA;
		bodyB = _this.m_bodyB;
		_this.m_type = PrismaticJoint2.TYPE;
		_this.m_localAnchorA = Vec2.clone(anchor ? bodyA.getLocalPoint(anchor) : def.localAnchorA || Vec2.zero());
		_this.m_localAnchorB = Vec2.clone(anchor ? bodyB.getLocalPoint(anchor) : def.localAnchorB || Vec2.zero());
		_this.m_localXAxisA = Vec2.clone(axis ? bodyA.getLocalVector(axis) : def.localAxisA || Vec2.neo(1, 0));
		_this.m_localXAxisA.normalize();
		_this.m_localYAxisA = Vec2.crossNumVec2(1, _this.m_localXAxisA);
		_this.m_referenceAngle = Number.isFinite(def.referenceAngle) ? def.referenceAngle : bodyB.getAngle() - bodyA.getAngle();
		_this.m_impulse = new Vec3();
		_this.m_motorMass = 0;
		_this.m_motorImpulse = 0;
		_this.m_lowerTranslation = def.lowerTranslation;
		_this.m_upperTranslation = def.upperTranslation;
		_this.m_maxMotorForce = def.maxMotorForce;
		_this.m_motorSpeed = def.motorSpeed;
		_this.m_enableLimit = def.enableLimit;
		_this.m_enableMotor = def.enableMotor;
		_this.m_limitState = LimitState$1.inactiveLimit;
		_this.m_axis = Vec2.zero();
		_this.m_perp = Vec2.zero();
		_this.m_K = new Mat33();
		return _this;
	}
	PrismaticJoint2.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			lowerTranslation: this.m_lowerTranslation,
			upperTranslation: this.m_upperTranslation,
			maxMotorForce: this.m_maxMotorForce,
			motorSpeed: this.m_motorSpeed,
			enableLimit: this.m_enableLimit,
			enableMotor: this.m_enableMotor,
			localAnchorA: this.m_localAnchorA,
			localAnchorB: this.m_localAnchorB,
			localAxisA: this.m_localXAxisA,
			referenceAngle: this.m_referenceAngle
		};
	};
	PrismaticJoint2._deserialize = function(data, world, restore) {
		data = __assign({}, data);
		data.bodyA = restore(Body, data.bodyA, world);
		data.bodyB = restore(Body, data.bodyB, world);
		data.localAxisA = Vec2.clone(data.localAxisA);
		return new PrismaticJoint2(data);
	};
	PrismaticJoint2.prototype._reset = function(def) {
		if (def.anchorA) this.m_localAnchorA.setVec2(this.m_bodyA.getLocalPoint(def.anchorA));
		else if (def.localAnchorA) this.m_localAnchorA.setVec2(def.localAnchorA);
		if (def.anchorB) this.m_localAnchorB.setVec2(this.m_bodyB.getLocalPoint(def.anchorB));
		else if (def.localAnchorB) this.m_localAnchorB.setVec2(def.localAnchorB);
		if (def.localAxisA) {
			this.m_localXAxisA.setVec2(def.localAxisA);
			this.m_localYAxisA.setVec2(Vec2.crossNumVec2(1, def.localAxisA));
		}
		if (Number.isFinite(def.referenceAngle)) this.m_referenceAngle = def.referenceAngle;
		if (typeof def.enableLimit !== "undefined") this.m_enableLimit = !!def.enableLimit;
		if (Number.isFinite(def.lowerTranslation)) this.m_lowerTranslation = def.lowerTranslation;
		if (Number.isFinite(def.upperTranslation)) this.m_upperTranslation = def.upperTranslation;
		if (typeof def.enableMotor !== "undefined") this.m_enableMotor = !!def.enableMotor;
		if (Number.isFinite(def.maxMotorForce)) this.m_maxMotorForce = def.maxMotorForce;
		if (Number.isFinite(def.motorSpeed)) this.m_motorSpeed = def.motorSpeed;
	};
	PrismaticJoint2.prototype.getLocalAnchorA = function() {
		return this.m_localAnchorA;
	};
	PrismaticJoint2.prototype.getLocalAnchorB = function() {
		return this.m_localAnchorB;
	};
	PrismaticJoint2.prototype.getLocalAxisA = function() {
		return this.m_localXAxisA;
	};
	PrismaticJoint2.prototype.getReferenceAngle = function() {
		return this.m_referenceAngle;
	};
	PrismaticJoint2.prototype.getJointTranslation = function() {
		var pA2 = this.m_bodyA.getWorldPoint(this.m_localAnchorA);
		var pB2 = this.m_bodyB.getWorldPoint(this.m_localAnchorB);
		var d2 = Vec2.sub(pB2, pA2);
		var axis = this.m_bodyA.getWorldVector(this.m_localXAxisA);
		return Vec2.dot(d2, axis);
	};
	PrismaticJoint2.prototype.getJointSpeed = function() {
		var bA = this.m_bodyA;
		var bB = this.m_bodyB;
		var rA2 = Rot.mulVec2(bA.m_xf.q, Vec2.sub(this.m_localAnchorA, bA.m_sweep.localCenter));
		var rB2 = Rot.mulVec2(bB.m_xf.q, Vec2.sub(this.m_localAnchorB, bB.m_sweep.localCenter));
		var p1 = Vec2.add(bA.m_sweep.c, rA2);
		var p2 = Vec2.add(bB.m_sweep.c, rB2);
		var d2 = Vec2.sub(p2, p1);
		var axis = Rot.mulVec2(bA.m_xf.q, this.m_localXAxisA);
		var vA2 = bA.m_linearVelocity;
		var vB2 = bB.m_linearVelocity;
		var wA = bA.m_angularVelocity;
		var wB = bB.m_angularVelocity;
		return Vec2.dot(d2, Vec2.crossNumVec2(wA, axis)) + Vec2.dot(axis, Vec2.sub(Vec2.addCrossNumVec2(vB2, wB, rB2), Vec2.addCrossNumVec2(vA2, wA, rA2)));
	};
	PrismaticJoint2.prototype.isLimitEnabled = function() {
		return this.m_enableLimit;
	};
	PrismaticJoint2.prototype.enableLimit = function(flag) {
		if (flag != this.m_enableLimit) {
			this.m_bodyA.setAwake(true);
			this.m_bodyB.setAwake(true);
			this.m_enableLimit = flag;
			this.m_impulse.z = 0;
		}
	};
	PrismaticJoint2.prototype.getLowerLimit = function() {
		return this.m_lowerTranslation;
	};
	PrismaticJoint2.prototype.getUpperLimit = function() {
		return this.m_upperTranslation;
	};
	PrismaticJoint2.prototype.setLimits = function(lower, upper) {
		if (lower != this.m_lowerTranslation || upper != this.m_upperTranslation) {
			this.m_bodyA.setAwake(true);
			this.m_bodyB.setAwake(true);
			this.m_lowerTranslation = lower;
			this.m_upperTranslation = upper;
			this.m_impulse.z = 0;
		}
	};
	PrismaticJoint2.prototype.isMotorEnabled = function() {
		return this.m_enableMotor;
	};
	PrismaticJoint2.prototype.enableMotor = function(flag) {
		if (flag == this.m_enableMotor) return;
		this.m_bodyA.setAwake(true);
		this.m_bodyB.setAwake(true);
		this.m_enableMotor = flag;
	};
	PrismaticJoint2.prototype.setMotorSpeed = function(speed) {
		if (speed == this.m_motorSpeed) return;
		this.m_bodyA.setAwake(true);
		this.m_bodyB.setAwake(true);
		this.m_motorSpeed = speed;
	};
	PrismaticJoint2.prototype.setMaxMotorForce = function(force) {
		if (force == this.m_maxMotorForce) return;
		this.m_bodyA.setAwake(true);
		this.m_bodyB.setAwake(true);
		this.m_maxMotorForce = force;
	};
	PrismaticJoint2.prototype.getMaxMotorForce = function() {
		return this.m_maxMotorForce;
	};
	PrismaticJoint2.prototype.getMotorSpeed = function() {
		return this.m_motorSpeed;
	};
	PrismaticJoint2.prototype.getMotorForce = function(inv_dt) {
		return inv_dt * this.m_motorImpulse;
	};
	PrismaticJoint2.prototype.getAnchorA = function() {
		return this.m_bodyA.getWorldPoint(this.m_localAnchorA);
	};
	PrismaticJoint2.prototype.getAnchorB = function() {
		return this.m_bodyB.getWorldPoint(this.m_localAnchorB);
	};
	PrismaticJoint2.prototype.getReactionForce = function(inv_dt) {
		return Vec2.combine(this.m_impulse.x, this.m_perp, this.m_motorImpulse + this.m_impulse.z, this.m_axis).mul(inv_dt);
	};
	PrismaticJoint2.prototype.getReactionTorque = function(inv_dt) {
		return inv_dt * this.m_impulse.y;
	};
	PrismaticJoint2.prototype.initVelocityConstraints = function(step) {
		this.m_localCenterA = this.m_bodyA.m_sweep.localCenter;
		this.m_localCenterB = this.m_bodyB.m_sweep.localCenter;
		this.m_invMassA = this.m_bodyA.m_invMass;
		this.m_invMassB = this.m_bodyB.m_invMass;
		this.m_invIA = this.m_bodyA.m_invI;
		this.m_invIB = this.m_bodyB.m_invI;
		var cA2 = this.m_bodyA.c_position.c;
		var aA = this.m_bodyA.c_position.a;
		var vA2 = this.m_bodyA.c_velocity.v;
		var wA = this.m_bodyA.c_velocity.w;
		var cB2 = this.m_bodyB.c_position.c;
		var aB = this.m_bodyB.c_position.a;
		var vB2 = this.m_bodyB.c_velocity.v;
		var wB = this.m_bodyB.c_velocity.w;
		var qA = Rot.neo(aA);
		var qB = Rot.neo(aB);
		var rA2 = Rot.mulVec2(qA, Vec2.sub(this.m_localAnchorA, this.m_localCenterA));
		var rB2 = Rot.mulVec2(qB, Vec2.sub(this.m_localAnchorB, this.m_localCenterB));
		var d2 = Vec2.zero();
		d2.addCombine(1, cB2, 1, rB2);
		d2.subCombine(1, cA2, 1, rA2);
		var mA = this.m_invMassA;
		var mB = this.m_invMassB;
		var iA = this.m_invIA;
		var iB = this.m_invIB;
		this.m_axis = Rot.mulVec2(qA, this.m_localXAxisA);
		this.m_a1 = Vec2.crossVec2Vec2(Vec2.add(d2, rA2), this.m_axis);
		this.m_a2 = Vec2.crossVec2Vec2(rB2, this.m_axis);
		this.m_motorMass = mA + mB + iA * this.m_a1 * this.m_a1 + iB * this.m_a2 * this.m_a2;
		if (this.m_motorMass > 0) this.m_motorMass = 1 / this.m_motorMass;
		this.m_perp = Rot.mulVec2(qA, this.m_localYAxisA);
		this.m_s1 = Vec2.crossVec2Vec2(Vec2.add(d2, rA2), this.m_perp);
		this.m_s2 = Vec2.crossVec2Vec2(rB2, this.m_perp);
		Vec2.crossVec2Vec2(rA2, this.m_perp);
		var k11 = mA + mB + iA * this.m_s1 * this.m_s1 + iB * this.m_s2 * this.m_s2;
		var k12 = iA * this.m_s1 + iB * this.m_s2;
		var k13 = iA * this.m_s1 * this.m_a1 + iB * this.m_s2 * this.m_a2;
		var k22 = iA + iB;
		if (k22 == 0) k22 = 1;
		var k23 = iA * this.m_a1 + iB * this.m_a2;
		var k33 = mA + mB + iA * this.m_a1 * this.m_a1 + iB * this.m_a2 * this.m_a2;
		this.m_K.ex.set(k11, k12, k13);
		this.m_K.ey.set(k12, k22, k23);
		this.m_K.ez.set(k13, k23, k33);
		if (this.m_enableLimit) {
			var jointTranslation = Vec2.dot(this.m_axis, d2);
			if (math_abs$3(this.m_upperTranslation - this.m_lowerTranslation) < 2 * SettingsInternal.linearSlop) this.m_limitState = LimitState$1.equalLimits;
			else if (jointTranslation <= this.m_lowerTranslation) {
				if (this.m_limitState != LimitState$1.atLowerLimit) {
					this.m_limitState = LimitState$1.atLowerLimit;
					this.m_impulse.z = 0;
				}
			} else if (jointTranslation >= this.m_upperTranslation) {
				if (this.m_limitState != LimitState$1.atUpperLimit) {
					this.m_limitState = LimitState$1.atUpperLimit;
					this.m_impulse.z = 0;
				}
			} else {
				this.m_limitState = LimitState$1.inactiveLimit;
				this.m_impulse.z = 0;
			}
		} else {
			this.m_limitState = LimitState$1.inactiveLimit;
			this.m_impulse.z = 0;
		}
		if (this.m_enableMotor == false) this.m_motorImpulse = 0;
		if (step.warmStarting) {
			this.m_impulse.mul(step.dtRatio);
			this.m_motorImpulse *= step.dtRatio;
			var P3 = Vec2.combine(this.m_impulse.x, this.m_perp, this.m_motorImpulse + this.m_impulse.z, this.m_axis);
			var LA = this.m_impulse.x * this.m_s1 + this.m_impulse.y + (this.m_motorImpulse + this.m_impulse.z) * this.m_a1;
			var LB = this.m_impulse.x * this.m_s2 + this.m_impulse.y + (this.m_motorImpulse + this.m_impulse.z) * this.m_a2;
			vA2.subMul(mA, P3);
			wA -= iA * LA;
			vB2.addMul(mB, P3);
			wB += iB * LB;
		} else {
			this.m_impulse.setZero();
			this.m_motorImpulse = 0;
		}
		this.m_bodyA.c_velocity.v.setVec2(vA2);
		this.m_bodyA.c_velocity.w = wA;
		this.m_bodyB.c_velocity.v.setVec2(vB2);
		this.m_bodyB.c_velocity.w = wB;
	};
	PrismaticJoint2.prototype.solveVelocityConstraints = function(step) {
		var vA2 = this.m_bodyA.c_velocity.v;
		var wA = this.m_bodyA.c_velocity.w;
		var vB2 = this.m_bodyB.c_velocity.v;
		var wB = this.m_bodyB.c_velocity.w;
		var mA = this.m_invMassA;
		var mB = this.m_invMassB;
		var iA = this.m_invIA;
		var iB = this.m_invIB;
		if (this.m_enableMotor && this.m_limitState != LimitState$1.equalLimits) {
			var Cdot = Vec2.dot(this.m_axis, Vec2.sub(vB2, vA2)) + this.m_a2 * wB - this.m_a1 * wA;
			var impulse = this.m_motorMass * (this.m_motorSpeed - Cdot);
			var oldImpulse = this.m_motorImpulse;
			var maxImpulse = step.dt * this.m_maxMotorForce;
			this.m_motorImpulse = clamp(this.m_motorImpulse + impulse, -maxImpulse, maxImpulse);
			impulse = this.m_motorImpulse - oldImpulse;
			var P3 = Vec2.mulNumVec2(impulse, this.m_axis);
			var LA = impulse * this.m_a1;
			var LB = impulse * this.m_a2;
			vA2.subMul(mA, P3);
			wA -= iA * LA;
			vB2.addMul(mB, P3);
			wB += iB * LB;
		}
		var Cdot1 = Vec2.zero();
		Cdot1.x += Vec2.dot(this.m_perp, vB2) + this.m_s2 * wB;
		Cdot1.x -= Vec2.dot(this.m_perp, vA2) + this.m_s1 * wA;
		Cdot1.y = wB - wA;
		if (this.m_enableLimit && this.m_limitState != LimitState$1.inactiveLimit) {
			var Cdot2 = 0;
			Cdot2 += Vec2.dot(this.m_axis, vB2) + this.m_a2 * wB;
			Cdot2 -= Vec2.dot(this.m_axis, vA2) + this.m_a1 * wA;
			var Cdot = new Vec3(Cdot1.x, Cdot1.y, Cdot2);
			var f1 = Vec3.clone(this.m_impulse);
			var df = this.m_K.solve33(Vec3.neg(Cdot));
			this.m_impulse.add(df);
			if (this.m_limitState == LimitState$1.atLowerLimit) this.m_impulse.z = math_max(this.m_impulse.z, 0);
			else if (this.m_limitState == LimitState$1.atUpperLimit) this.m_impulse.z = math_min$2(this.m_impulse.z, 0);
			var b2 = Vec2.combine(-1, Cdot1, -(this.m_impulse.z - f1.z), Vec2.neo(this.m_K.ez.x, this.m_K.ez.y));
			var f2r = Vec2.add(this.m_K.solve22(b2), Vec2.neo(f1.x, f1.y));
			this.m_impulse.x = f2r.x;
			this.m_impulse.y = f2r.y;
			df = Vec3.sub(this.m_impulse, f1);
			var P3 = Vec2.combine(df.x, this.m_perp, df.z, this.m_axis);
			var LA = df.x * this.m_s1 + df.y + df.z * this.m_a1;
			var LB = df.x * this.m_s2 + df.y + df.z * this.m_a2;
			vA2.subMul(mA, P3);
			wA -= iA * LA;
			vB2.addMul(mB, P3);
			wB += iB * LB;
		} else {
			var df = this.m_K.solve22(Vec2.neg(Cdot1));
			this.m_impulse.x += df.x;
			this.m_impulse.y += df.y;
			var P3 = Vec2.mulNumVec2(df.x, this.m_perp);
			var LA = df.x * this.m_s1 + df.y;
			var LB = df.x * this.m_s2 + df.y;
			vA2.subMul(mA, P3);
			wA -= iA * LA;
			vB2.addMul(mB, P3);
			wB += iB * LB;
		}
		this.m_bodyA.c_velocity.v = vA2;
		this.m_bodyA.c_velocity.w = wA;
		this.m_bodyB.c_velocity.v = vB2;
		this.m_bodyB.c_velocity.w = wB;
	};
	PrismaticJoint2.prototype.solvePositionConstraints = function(step) {
		var cA2 = this.m_bodyA.c_position.c;
		var aA = this.m_bodyA.c_position.a;
		var cB2 = this.m_bodyB.c_position.c;
		var aB = this.m_bodyB.c_position.a;
		var qA = Rot.neo(aA);
		var qB = Rot.neo(aB);
		var mA = this.m_invMassA;
		var mB = this.m_invMassB;
		var iA = this.m_invIA;
		var iB = this.m_invIB;
		var rA2 = Rot.mulVec2(qA, Vec2.sub(this.m_localAnchorA, this.m_localCenterA));
		var rB2 = Rot.mulVec2(qB, Vec2.sub(this.m_localAnchorB, this.m_localCenterB));
		var d2 = Vec2.sub(Vec2.add(cB2, rB2), Vec2.add(cA2, rA2));
		var axis = Rot.mulVec2(qA, this.m_localXAxisA);
		var a1 = Vec2.crossVec2Vec2(Vec2.add(d2, rA2), axis);
		var a2 = Vec2.crossVec2Vec2(rB2, axis);
		var perp2 = Rot.mulVec2(qA, this.m_localYAxisA);
		var s1 = Vec2.crossVec2Vec2(Vec2.add(d2, rA2), perp2);
		var s2 = Vec2.crossVec2Vec2(rB2, perp2);
		var impulse = new Vec3();
		var C1 = Vec2.zero();
		C1.x = Vec2.dot(perp2, d2);
		C1.y = aB - aA - this.m_referenceAngle;
		var linearError = math_abs$3(C1.x);
		var angularError = math_abs$3(C1.y);
		var linearSlop = SettingsInternal.linearSlop;
		var maxLinearCorrection = SettingsInternal.maxLinearCorrection;
		var active = false;
		var C2 = 0;
		if (this.m_enableLimit) {
			var translation2 = Vec2.dot(axis, d2);
			if (math_abs$3(this.m_upperTranslation - this.m_lowerTranslation) < 2 * linearSlop) {
				C2 = clamp(translation2, -maxLinearCorrection, maxLinearCorrection);
				linearError = math_max(linearError, math_abs$3(translation2));
				active = true;
			} else if (translation2 <= this.m_lowerTranslation) {
				C2 = clamp(translation2 - this.m_lowerTranslation + linearSlop, -maxLinearCorrection, 0);
				linearError = Math.max(linearError, this.m_lowerTranslation - translation2);
				active = true;
			} else if (translation2 >= this.m_upperTranslation) {
				C2 = clamp(translation2 - this.m_upperTranslation - linearSlop, 0, maxLinearCorrection);
				linearError = Math.max(linearError, translation2 - this.m_upperTranslation);
				active = true;
			}
		}
		if (active) {
			var k11 = mA + mB + iA * s1 * s1 + iB * s2 * s2;
			var k12 = iA * s1 + iB * s2;
			var k13 = iA * s1 * a1 + iB * s2 * a2;
			var k22 = iA + iB;
			if (k22 == 0) k22 = 1;
			var k23 = iA * a1 + iB * a2;
			var k33 = mA + mB + iA * a1 * a1 + iB * a2 * a2;
			var K = new Mat33();
			K.ex.set(k11, k12, k13);
			K.ey.set(k12, k22, k23);
			K.ez.set(k13, k23, k33);
			var C = new Vec3();
			C.x = C1.x;
			C.y = C1.y;
			C.z = C2;
			impulse = K.solve33(Vec3.neg(C));
		} else {
			var k11 = mA + mB + iA * s1 * s1 + iB * s2 * s2;
			var k12 = iA * s1 + iB * s2;
			var k22 = iA + iB;
			if (k22 == 0) k22 = 1;
			var K = new Mat22();
			K.ex.setNum(k11, k12);
			K.ey.setNum(k12, k22);
			var impulse1 = K.solve(Vec2.neg(C1));
			impulse.x = impulse1.x;
			impulse.y = impulse1.y;
			impulse.z = 0;
		}
		var P3 = Vec2.combine(impulse.x, perp2, impulse.z, axis);
		var LA = impulse.x * s1 + impulse.y + impulse.z * a1;
		var LB = impulse.x * s2 + impulse.y + impulse.z * a2;
		cA2.subMul(mA, P3);
		aA -= iA * LA;
		cB2.addMul(mB, P3);
		aB += iB * LB;
		this.m_bodyA.c_position.c = cA2;
		this.m_bodyA.c_position.a = aA;
		this.m_bodyB.c_position.c = cB2;
		this.m_bodyB.c_position.a = aB;
		return linearError <= SettingsInternal.linearSlop && angularError <= SettingsInternal.angularSlop;
	};
	PrismaticJoint2.TYPE = "prismatic-joint";
	return PrismaticJoint2;
}(Joint);
var DEFAULTS$6 = { ratio: 1 };
var GearJoint = function(_super) {
	__extends(GearJoint2, _super);
	function GearJoint2(def, bodyA, bodyB, joint1, joint2, ratio) {
		var _this = this;
		if (!(_this instanceof GearJoint2)) return new GearJoint2(def, bodyA, bodyB, joint1, joint2, ratio);
		def = options(def, DEFAULTS$6);
		_this = _super.call(this, def, bodyA, bodyB) || this;
		bodyA = _this.m_bodyA;
		bodyB = _this.m_bodyB;
		_this.m_type = GearJoint2.TYPE;
		_this.m_joint1 = joint1 ? joint1 : def.joint1;
		_this.m_joint2 = joint2 ? joint2 : def.joint2;
		_this.m_ratio = Number.isFinite(ratio) ? ratio : def.ratio;
		_this.m_type1 = _this.m_joint1.getType();
		_this.m_type2 = _this.m_joint2.getType();
		var coordinateA;
		var coordinateB;
		_this.m_bodyC = _this.m_joint1.getBodyA();
		_this.m_bodyA = _this.m_joint1.getBodyB();
		var xfA2 = _this.m_bodyA.m_xf;
		var aA = _this.m_bodyA.m_sweep.a;
		var xfC = _this.m_bodyC.m_xf;
		var aC = _this.m_bodyC.m_sweep.a;
		if (_this.m_type1 === RevoluteJoint.TYPE) {
			var revolute = _this.m_joint1;
			_this.m_localAnchorC = revolute.m_localAnchorA;
			_this.m_localAnchorA = revolute.m_localAnchorB;
			_this.m_referenceAngleA = revolute.m_referenceAngle;
			_this.m_localAxisC = Vec2.zero();
			coordinateA = aA - aC - _this.m_referenceAngleA;
		} else {
			var prismatic = _this.m_joint1;
			_this.m_localAnchorC = prismatic.m_localAnchorA;
			_this.m_localAnchorA = prismatic.m_localAnchorB;
			_this.m_referenceAngleA = prismatic.m_referenceAngle;
			_this.m_localAxisC = prismatic.m_localXAxisA;
			var pC = _this.m_localAnchorC;
			var pA2 = Rot.mulTVec2(xfC.q, Vec2.add(Rot.mulVec2(xfA2.q, _this.m_localAnchorA), Vec2.sub(xfA2.p, xfC.p)));
			coordinateA = Vec2.dot(pA2, _this.m_localAxisC) - Vec2.dot(pC, _this.m_localAxisC);
		}
		_this.m_bodyD = _this.m_joint2.getBodyA();
		_this.m_bodyB = _this.m_joint2.getBodyB();
		var xfB2 = _this.m_bodyB.m_xf;
		var aB = _this.m_bodyB.m_sweep.a;
		var xfD = _this.m_bodyD.m_xf;
		var aD = _this.m_bodyD.m_sweep.a;
		if (_this.m_type2 === RevoluteJoint.TYPE) {
			var revolute = _this.m_joint2;
			_this.m_localAnchorD = revolute.m_localAnchorA;
			_this.m_localAnchorB = revolute.m_localAnchorB;
			_this.m_referenceAngleB = revolute.m_referenceAngle;
			_this.m_localAxisD = Vec2.zero();
			coordinateB = aB - aD - _this.m_referenceAngleB;
		} else {
			var prismatic = _this.m_joint2;
			_this.m_localAnchorD = prismatic.m_localAnchorA;
			_this.m_localAnchorB = prismatic.m_localAnchorB;
			_this.m_referenceAngleB = prismatic.m_referenceAngle;
			_this.m_localAxisD = prismatic.m_localXAxisA;
			var pD = _this.m_localAnchorD;
			var pB2 = Rot.mulTVec2(xfD.q, Vec2.add(Rot.mulVec2(xfB2.q, _this.m_localAnchorB), Vec2.sub(xfB2.p, xfD.p)));
			coordinateB = Vec2.dot(pB2, _this.m_localAxisD) - Vec2.dot(pD, _this.m_localAxisD);
		}
		_this.m_constant = coordinateA + _this.m_ratio * coordinateB;
		_this.m_impulse = 0;
		return _this;
	}
	GearJoint2.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			joint1: this.m_joint1,
			joint2: this.m_joint2,
			ratio: this.m_ratio
		};
	};
	GearJoint2._deserialize = function(data, world, restore) {
		data = __assign({}, data);
		data.bodyA = restore(Body, data.bodyA, world);
		data.bodyB = restore(Body, data.bodyB, world);
		data.joint1 = restore(Joint, data.joint1, world);
		data.joint2 = restore(Joint, data.joint2, world);
		return new GearJoint2(data);
	};
	GearJoint2.prototype._reset = function(def) {
		if (Number.isFinite(def.ratio)) this.m_ratio = def.ratio;
	};
	GearJoint2.prototype.getJoint1 = function() {
		return this.m_joint1;
	};
	GearJoint2.prototype.getJoint2 = function() {
		return this.m_joint2;
	};
	GearJoint2.prototype.setRatio = function(ratio) {
		this.m_ratio = ratio;
	};
	GearJoint2.prototype.getRatio = function() {
		return this.m_ratio;
	};
	GearJoint2.prototype.getAnchorA = function() {
		return this.m_bodyA.getWorldPoint(this.m_localAnchorA);
	};
	GearJoint2.prototype.getAnchorB = function() {
		return this.m_bodyB.getWorldPoint(this.m_localAnchorB);
	};
	GearJoint2.prototype.getReactionForce = function(inv_dt) {
		return Vec2.mulNumVec2(this.m_impulse, this.m_JvAC).mul(inv_dt);
	};
	GearJoint2.prototype.getReactionTorque = function(inv_dt) {
		return inv_dt * (this.m_impulse * this.m_JwA);
	};
	GearJoint2.prototype.initVelocityConstraints = function(step) {
		this.m_lcA = this.m_bodyA.m_sweep.localCenter;
		this.m_lcB = this.m_bodyB.m_sweep.localCenter;
		this.m_lcC = this.m_bodyC.m_sweep.localCenter;
		this.m_lcD = this.m_bodyD.m_sweep.localCenter;
		this.m_mA = this.m_bodyA.m_invMass;
		this.m_mB = this.m_bodyB.m_invMass;
		this.m_mC = this.m_bodyC.m_invMass;
		this.m_mD = this.m_bodyD.m_invMass;
		this.m_iA = this.m_bodyA.m_invI;
		this.m_iB = this.m_bodyB.m_invI;
		this.m_iC = this.m_bodyC.m_invI;
		this.m_iD = this.m_bodyD.m_invI;
		var aA = this.m_bodyA.c_position.a;
		var vA2 = this.m_bodyA.c_velocity.v;
		var wA = this.m_bodyA.c_velocity.w;
		var aB = this.m_bodyB.c_position.a;
		var vB2 = this.m_bodyB.c_velocity.v;
		var wB = this.m_bodyB.c_velocity.w;
		var aC = this.m_bodyC.c_position.a;
		var vC = this.m_bodyC.c_velocity.v;
		var wC = this.m_bodyC.c_velocity.w;
		var aD = this.m_bodyD.c_position.a;
		var vD = this.m_bodyD.c_velocity.v;
		var wD = this.m_bodyD.c_velocity.w;
		var qA = Rot.neo(aA);
		var qB = Rot.neo(aB);
		var qC = Rot.neo(aC);
		var qD = Rot.neo(aD);
		this.m_mass = 0;
		if (this.m_type1 == RevoluteJoint.TYPE) {
			this.m_JvAC = Vec2.zero();
			this.m_JwA = 1;
			this.m_JwC = 1;
			this.m_mass += this.m_iA + this.m_iC;
		} else {
			var u = Rot.mulVec2(qC, this.m_localAxisC);
			var rC = Rot.mulSub(qC, this.m_localAnchorC, this.m_lcC);
			var rA2 = Rot.mulSub(qA, this.m_localAnchorA, this.m_lcA);
			this.m_JvAC = u;
			this.m_JwC = Vec2.crossVec2Vec2(rC, u);
			this.m_JwA = Vec2.crossVec2Vec2(rA2, u);
			this.m_mass += this.m_mC + this.m_mA + this.m_iC * this.m_JwC * this.m_JwC + this.m_iA * this.m_JwA * this.m_JwA;
		}
		if (this.m_type2 == RevoluteJoint.TYPE) {
			this.m_JvBD = Vec2.zero();
			this.m_JwB = this.m_ratio;
			this.m_JwD = this.m_ratio;
			this.m_mass += this.m_ratio * this.m_ratio * (this.m_iB + this.m_iD);
		} else {
			var u = Rot.mulVec2(qD, this.m_localAxisD);
			var rD = Rot.mulSub(qD, this.m_localAnchorD, this.m_lcD);
			var rB2 = Rot.mulSub(qB, this.m_localAnchorB, this.m_lcB);
			this.m_JvBD = Vec2.mulNumVec2(this.m_ratio, u);
			this.m_JwD = this.m_ratio * Vec2.crossVec2Vec2(rD, u);
			this.m_JwB = this.m_ratio * Vec2.crossVec2Vec2(rB2, u);
			this.m_mass += this.m_ratio * this.m_ratio * (this.m_mD + this.m_mB) + this.m_iD * this.m_JwD * this.m_JwD + this.m_iB * this.m_JwB * this.m_JwB;
		}
		this.m_mass = this.m_mass > 0 ? 1 / this.m_mass : 0;
		if (step.warmStarting) {
			vA2.addMul(this.m_mA * this.m_impulse, this.m_JvAC);
			wA += this.m_iA * this.m_impulse * this.m_JwA;
			vB2.addMul(this.m_mB * this.m_impulse, this.m_JvBD);
			wB += this.m_iB * this.m_impulse * this.m_JwB;
			vC.subMul(this.m_mC * this.m_impulse, this.m_JvAC);
			wC -= this.m_iC * this.m_impulse * this.m_JwC;
			vD.subMul(this.m_mD * this.m_impulse, this.m_JvBD);
			wD -= this.m_iD * this.m_impulse * this.m_JwD;
		} else this.m_impulse = 0;
		this.m_bodyA.c_velocity.v.setVec2(vA2);
		this.m_bodyA.c_velocity.w = wA;
		this.m_bodyB.c_velocity.v.setVec2(vB2);
		this.m_bodyB.c_velocity.w = wB;
		this.m_bodyC.c_velocity.v.setVec2(vC);
		this.m_bodyC.c_velocity.w = wC;
		this.m_bodyD.c_velocity.v.setVec2(vD);
		this.m_bodyD.c_velocity.w = wD;
	};
	GearJoint2.prototype.solveVelocityConstraints = function(step) {
		var vA2 = this.m_bodyA.c_velocity.v;
		var wA = this.m_bodyA.c_velocity.w;
		var vB2 = this.m_bodyB.c_velocity.v;
		var wB = this.m_bodyB.c_velocity.w;
		var vC = this.m_bodyC.c_velocity.v;
		var wC = this.m_bodyC.c_velocity.w;
		var vD = this.m_bodyD.c_velocity.v;
		var wD = this.m_bodyD.c_velocity.w;
		var Cdot = Vec2.dot(this.m_JvAC, vA2) - Vec2.dot(this.m_JvAC, vC) + Vec2.dot(this.m_JvBD, vB2) - Vec2.dot(this.m_JvBD, vD);
		Cdot += this.m_JwA * wA - this.m_JwC * wC + (this.m_JwB * wB - this.m_JwD * wD);
		var impulse = -this.m_mass * Cdot;
		this.m_impulse += impulse;
		vA2.addMul(this.m_mA * impulse, this.m_JvAC);
		wA += this.m_iA * impulse * this.m_JwA;
		vB2.addMul(this.m_mB * impulse, this.m_JvBD);
		wB += this.m_iB * impulse * this.m_JwB;
		vC.subMul(this.m_mC * impulse, this.m_JvAC);
		wC -= this.m_iC * impulse * this.m_JwC;
		vD.subMul(this.m_mD * impulse, this.m_JvBD);
		wD -= this.m_iD * impulse * this.m_JwD;
		this.m_bodyA.c_velocity.v.setVec2(vA2);
		this.m_bodyA.c_velocity.w = wA;
		this.m_bodyB.c_velocity.v.setVec2(vB2);
		this.m_bodyB.c_velocity.w = wB;
		this.m_bodyC.c_velocity.v.setVec2(vC);
		this.m_bodyC.c_velocity.w = wC;
		this.m_bodyD.c_velocity.v.setVec2(vD);
		this.m_bodyD.c_velocity.w = wD;
	};
	GearJoint2.prototype.solvePositionConstraints = function(step) {
		var cA2 = this.m_bodyA.c_position.c;
		var aA = this.m_bodyA.c_position.a;
		var cB2 = this.m_bodyB.c_position.c;
		var aB = this.m_bodyB.c_position.a;
		var cC = this.m_bodyC.c_position.c;
		var aC = this.m_bodyC.c_position.a;
		var cD = this.m_bodyD.c_position.c;
		var aD = this.m_bodyD.c_position.a;
		var qA = Rot.neo(aA);
		var qB = Rot.neo(aB);
		var qC = Rot.neo(aC);
		var qD = Rot.neo(aD);
		var linearError = 0;
		var coordinateA;
		var coordinateB;
		var JvAC;
		var JvBD;
		var JwA;
		var JwB;
		var JwC;
		var JwD;
		var mass = 0;
		if (this.m_type1 == RevoluteJoint.TYPE) {
			JvAC = Vec2.zero();
			JwA = 1;
			JwC = 1;
			mass += this.m_iA + this.m_iC;
			coordinateA = aA - aC - this.m_referenceAngleA;
		} else {
			var u = Rot.mulVec2(qC, this.m_localAxisC);
			var rC = Rot.mulSub(qC, this.m_localAnchorC, this.m_lcC);
			var rA2 = Rot.mulSub(qA, this.m_localAnchorA, this.m_lcA);
			JvAC = u;
			JwC = Vec2.crossVec2Vec2(rC, u);
			JwA = Vec2.crossVec2Vec2(rA2, u);
			mass += this.m_mC + this.m_mA + this.m_iC * JwC * JwC + this.m_iA * JwA * JwA;
			var pC = Vec2.sub(this.m_localAnchorC, this.m_lcC);
			var pA2 = Rot.mulTVec2(qC, Vec2.add(rA2, Vec2.sub(cA2, cC)));
			coordinateA = Vec2.dot(Vec2.sub(pA2, pC), this.m_localAxisC);
		}
		if (this.m_type2 == RevoluteJoint.TYPE) {
			JvBD = Vec2.zero();
			JwB = this.m_ratio;
			JwD = this.m_ratio;
			mass += this.m_ratio * this.m_ratio * (this.m_iB + this.m_iD);
			coordinateB = aB - aD - this.m_referenceAngleB;
		} else {
			var u = Rot.mulVec2(qD, this.m_localAxisD);
			var rD = Rot.mulSub(qD, this.m_localAnchorD, this.m_lcD);
			var rB2 = Rot.mulSub(qB, this.m_localAnchorB, this.m_lcB);
			JvBD = Vec2.mulNumVec2(this.m_ratio, u);
			JwD = this.m_ratio * Vec2.crossVec2Vec2(rD, u);
			JwB = this.m_ratio * Vec2.crossVec2Vec2(rB2, u);
			mass += this.m_ratio * this.m_ratio * (this.m_mD + this.m_mB) + this.m_iD * JwD * JwD + this.m_iB * JwB * JwB;
			var pD = Vec2.sub(this.m_localAnchorD, this.m_lcD);
			var pB2 = Rot.mulTVec2(qD, Vec2.add(rB2, Vec2.sub(cB2, cD)));
			coordinateB = Vec2.dot(pB2, this.m_localAxisD) - Vec2.dot(pD, this.m_localAxisD);
		}
		var C = coordinateA + this.m_ratio * coordinateB - this.m_constant;
		var impulse = 0;
		if (mass > 0) impulse = -C / mass;
		cA2.addMul(this.m_mA * impulse, JvAC);
		aA += this.m_iA * impulse * JwA;
		cB2.addMul(this.m_mB * impulse, JvBD);
		aB += this.m_iB * impulse * JwB;
		cC.subMul(this.m_mC * impulse, JvAC);
		aC -= this.m_iC * impulse * JwC;
		cD.subMul(this.m_mD * impulse, JvBD);
		aD -= this.m_iD * impulse * JwD;
		this.m_bodyA.c_position.c.setVec2(cA2);
		this.m_bodyA.c_position.a = aA;
		this.m_bodyB.c_position.c.setVec2(cB2);
		this.m_bodyB.c_position.a = aB;
		this.m_bodyC.c_position.c.setVec2(cC);
		this.m_bodyC.c_position.a = aC;
		this.m_bodyD.c_position.c.setVec2(cD);
		this.m_bodyD.c_position.a = aD;
		return linearError < SettingsInternal.linearSlop;
	};
	GearJoint2.TYPE = "gear-joint";
	return GearJoint2;
}(Joint);
var DEFAULTS$5 = {
	maxForce: 1,
	maxTorque: 1,
	correctionFactor: .3
};
var MotorJoint = function(_super) {
	__extends(MotorJoint2, _super);
	function MotorJoint2(def, bodyA, bodyB) {
		var _this = this;
		if (!(_this instanceof MotorJoint2)) return new MotorJoint2(def, bodyA, bodyB);
		def = options(def, DEFAULTS$5);
		_this = _super.call(this, def, bodyA, bodyB) || this;
		bodyA = _this.m_bodyA;
		bodyB = _this.m_bodyB;
		_this.m_type = MotorJoint2.TYPE;
		_this.m_linearOffset = Vec2.isValid(def.linearOffset) ? Vec2.clone(def.linearOffset) : bodyA.getLocalPoint(bodyB.getPosition());
		_this.m_angularOffset = Number.isFinite(def.angularOffset) ? def.angularOffset : bodyB.getAngle() - bodyA.getAngle();
		_this.m_linearImpulse = Vec2.zero();
		_this.m_angularImpulse = 0;
		_this.m_maxForce = def.maxForce;
		_this.m_maxTorque = def.maxTorque;
		_this.m_correctionFactor = def.correctionFactor;
		return _this;
	}
	MotorJoint2.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			maxForce: this.m_maxForce,
			maxTorque: this.m_maxTorque,
			correctionFactor: this.m_correctionFactor,
			linearOffset: this.m_linearOffset,
			angularOffset: this.m_angularOffset
		};
	};
	MotorJoint2._deserialize = function(data, world, restore) {
		data = __assign({}, data);
		data.bodyA = restore(Body, data.bodyA, world);
		data.bodyB = restore(Body, data.bodyB, world);
		return new MotorJoint2(data);
	};
	MotorJoint2.prototype._reset = function(def) {
		if (Number.isFinite(def.angularOffset)) this.m_angularOffset = def.angularOffset;
		if (Number.isFinite(def.maxForce)) this.m_maxForce = def.maxForce;
		if (Number.isFinite(def.maxTorque)) this.m_maxTorque = def.maxTorque;
		if (Number.isFinite(def.correctionFactor)) this.m_correctionFactor = def.correctionFactor;
		if (Vec2.isValid(def.linearOffset)) this.m_linearOffset.set(def.linearOffset);
	};
	MotorJoint2.prototype.setMaxForce = function(force) {
		this.m_maxForce = force;
	};
	MotorJoint2.prototype.getMaxForce = function() {
		return this.m_maxForce;
	};
	MotorJoint2.prototype.setMaxTorque = function(torque) {
		this.m_maxTorque = torque;
	};
	MotorJoint2.prototype.getMaxTorque = function() {
		return this.m_maxTorque;
	};
	MotorJoint2.prototype.setCorrectionFactor = function(factor) {
		this.m_correctionFactor = factor;
	};
	MotorJoint2.prototype.getCorrectionFactor = function() {
		return this.m_correctionFactor;
	};
	MotorJoint2.prototype.setLinearOffset = function(linearOffset) {
		if (linearOffset.x != this.m_linearOffset.x || linearOffset.y != this.m_linearOffset.y) {
			this.m_bodyA.setAwake(true);
			this.m_bodyB.setAwake(true);
			this.m_linearOffset.set(linearOffset);
		}
	};
	MotorJoint2.prototype.getLinearOffset = function() {
		return this.m_linearOffset;
	};
	MotorJoint2.prototype.setAngularOffset = function(angularOffset) {
		if (angularOffset != this.m_angularOffset) {
			this.m_bodyA.setAwake(true);
			this.m_bodyB.setAwake(true);
			this.m_angularOffset = angularOffset;
		}
	};
	MotorJoint2.prototype.getAngularOffset = function() {
		return this.m_angularOffset;
	};
	MotorJoint2.prototype.getAnchorA = function() {
		return this.m_bodyA.getPosition();
	};
	MotorJoint2.prototype.getAnchorB = function() {
		return this.m_bodyB.getPosition();
	};
	MotorJoint2.prototype.getReactionForce = function(inv_dt) {
		return Vec2.mulNumVec2(inv_dt, this.m_linearImpulse);
	};
	MotorJoint2.prototype.getReactionTorque = function(inv_dt) {
		return inv_dt * this.m_angularImpulse;
	};
	MotorJoint2.prototype.initVelocityConstraints = function(step) {
		this.m_localCenterA = this.m_bodyA.m_sweep.localCenter;
		this.m_localCenterB = this.m_bodyB.m_sweep.localCenter;
		this.m_invMassA = this.m_bodyA.m_invMass;
		this.m_invMassB = this.m_bodyB.m_invMass;
		this.m_invIA = this.m_bodyA.m_invI;
		this.m_invIB = this.m_bodyB.m_invI;
		var cA2 = this.m_bodyA.c_position.c;
		var aA = this.m_bodyA.c_position.a;
		var vA2 = this.m_bodyA.c_velocity.v;
		var wA = this.m_bodyA.c_velocity.w;
		var cB2 = this.m_bodyB.c_position.c;
		var aB = this.m_bodyB.c_position.a;
		var vB2 = this.m_bodyB.c_velocity.v;
		var wB = this.m_bodyB.c_velocity.w;
		var qA = Rot.neo(aA);
		var qB = Rot.neo(aB);
		this.m_rA = Rot.mulVec2(qA, Vec2.sub(this.m_linearOffset, this.m_localCenterA));
		this.m_rB = Rot.mulVec2(qB, Vec2.neg(this.m_localCenterB));
		var mA = this.m_invMassA;
		var mB = this.m_invMassB;
		var iA = this.m_invIA;
		var iB = this.m_invIB;
		var K = new Mat22();
		K.ex.x = mA + mB + iA * this.m_rA.y * this.m_rA.y + iB * this.m_rB.y * this.m_rB.y;
		K.ex.y = -iA * this.m_rA.x * this.m_rA.y - iB * this.m_rB.x * this.m_rB.y;
		K.ey.x = K.ex.y;
		K.ey.y = mA + mB + iA * this.m_rA.x * this.m_rA.x + iB * this.m_rB.x * this.m_rB.x;
		this.m_linearMass = K.getInverse();
		this.m_angularMass = iA + iB;
		if (this.m_angularMass > 0) this.m_angularMass = 1 / this.m_angularMass;
		this.m_linearError = Vec2.zero();
		this.m_linearError.addCombine(1, cB2, 1, this.m_rB);
		this.m_linearError.subCombine(1, cA2, 1, this.m_rA);
		this.m_angularError = aB - aA - this.m_angularOffset;
		if (step.warmStarting) {
			this.m_linearImpulse.mul(step.dtRatio);
			this.m_angularImpulse *= step.dtRatio;
			var P3 = Vec2.neo(this.m_linearImpulse.x, this.m_linearImpulse.y);
			vA2.subMul(mA, P3);
			wA -= iA * (Vec2.crossVec2Vec2(this.m_rA, P3) + this.m_angularImpulse);
			vB2.addMul(mB, P3);
			wB += iB * (Vec2.crossVec2Vec2(this.m_rB, P3) + this.m_angularImpulse);
		} else {
			this.m_linearImpulse.setZero();
			this.m_angularImpulse = 0;
		}
		this.m_bodyA.c_velocity.v = vA2;
		this.m_bodyA.c_velocity.w = wA;
		this.m_bodyB.c_velocity.v = vB2;
		this.m_bodyB.c_velocity.w = wB;
	};
	MotorJoint2.prototype.solveVelocityConstraints = function(step) {
		var vA2 = this.m_bodyA.c_velocity.v;
		var wA = this.m_bodyA.c_velocity.w;
		var vB2 = this.m_bodyB.c_velocity.v;
		var wB = this.m_bodyB.c_velocity.w;
		var mA = this.m_invMassA;
		var mB = this.m_invMassB;
		var iA = this.m_invIA;
		var iB = this.m_invIB;
		var h = step.dt;
		var inv_h = step.inv_dt;
		var Cdot = wB - wA + inv_h * this.m_correctionFactor * this.m_angularError;
		var impulse = -this.m_angularMass * Cdot;
		var oldImpulse = this.m_angularImpulse;
		var maxImpulse = h * this.m_maxTorque;
		this.m_angularImpulse = clamp(this.m_angularImpulse + impulse, -maxImpulse, maxImpulse);
		impulse = this.m_angularImpulse - oldImpulse;
		wA -= iA * impulse;
		wB += iB * impulse;
		var Cdot = Vec2.zero();
		Cdot.addCombine(1, vB2, 1, Vec2.crossNumVec2(wB, this.m_rB));
		Cdot.subCombine(1, vA2, 1, Vec2.crossNumVec2(wA, this.m_rA));
		Cdot.addMul(inv_h * this.m_correctionFactor, this.m_linearError);
		var impulse = Vec2.neg(Mat22.mulVec2(this.m_linearMass, Cdot));
		var oldImpulse = Vec2.clone(this.m_linearImpulse);
		this.m_linearImpulse.add(impulse);
		var maxImpulse = h * this.m_maxForce;
		this.m_linearImpulse.clamp(maxImpulse);
		impulse = Vec2.sub(this.m_linearImpulse, oldImpulse);
		vA2.subMul(mA, impulse);
		wA -= iA * Vec2.crossVec2Vec2(this.m_rA, impulse);
		vB2.addMul(mB, impulse);
		wB += iB * Vec2.crossVec2Vec2(this.m_rB, impulse);
		this.m_bodyA.c_velocity.v = vA2;
		this.m_bodyA.c_velocity.w = wA;
		this.m_bodyB.c_velocity.v = vB2;
		this.m_bodyB.c_velocity.w = wB;
	};
	MotorJoint2.prototype.solvePositionConstraints = function(step) {
		return true;
	};
	MotorJoint2.TYPE = "motor-joint";
	return MotorJoint2;
}(Joint);
var math_PI$2 = Math.PI;
var DEFAULTS$4 = {
	maxForce: 0,
	frequencyHz: 5,
	dampingRatio: .7
};
var MouseJoint = function(_super) {
	__extends(MouseJoint2, _super);
	function MouseJoint2(def, bodyA, bodyB, target) {
		var _this = this;
		if (!(_this instanceof MouseJoint2)) return new MouseJoint2(def, bodyA, bodyB, target);
		def = options(def, DEFAULTS$4);
		_this = _super.call(this, def, bodyA, bodyB) || this;
		bodyA = _this.m_bodyA;
		bodyB = _this.m_bodyB;
		_this.m_type = MouseJoint2.TYPE;
		if (Vec2.isValid(target)) _this.m_targetA = Vec2.clone(target);
		else if (Vec2.isValid(def.target)) _this.m_targetA = Vec2.clone(def.target);
		else _this.m_targetA = Vec2.zero();
		_this.m_localAnchorB = Transform.mulTVec2(bodyB.getTransform(), _this.m_targetA);
		_this.m_maxForce = def.maxForce;
		_this.m_impulse = Vec2.zero();
		_this.m_frequencyHz = def.frequencyHz;
		_this.m_dampingRatio = def.dampingRatio;
		_this.m_beta = 0;
		_this.m_gamma = 0;
		_this.m_rB = Vec2.zero();
		_this.m_localCenterB = Vec2.zero();
		_this.m_invMassB = 0;
		_this.m_invIB = 0;
		_this.m_mass = new Mat22();
		_this.m_C = Vec2.zero();
		return _this;
	}
	MouseJoint2.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			target: this.m_targetA,
			maxForce: this.m_maxForce,
			frequencyHz: this.m_frequencyHz,
			dampingRatio: this.m_dampingRatio,
			_localAnchorB: this.m_localAnchorB
		};
	};
	MouseJoint2._deserialize = function(data, world, restore) {
		data = __assign({}, data);
		data.bodyA = restore(Body, data.bodyA, world);
		data.bodyB = restore(Body, data.bodyB, world);
		data.target = Vec2.clone(data.target);
		var joint = new MouseJoint2(data);
		if (data._localAnchorB) joint.m_localAnchorB = data._localAnchorB;
		return joint;
	};
	MouseJoint2.prototype._reset = function(def) {
		if (Number.isFinite(def.maxForce)) this.m_maxForce = def.maxForce;
		if (Number.isFinite(def.frequencyHz)) this.m_frequencyHz = def.frequencyHz;
		if (Number.isFinite(def.dampingRatio)) this.m_dampingRatio = def.dampingRatio;
	};
	MouseJoint2.prototype.setTarget = function(target) {
		if (Vec2.areEqual(target, this.m_targetA)) return;
		this.m_bodyB.setAwake(true);
		this.m_targetA.set(target);
	};
	MouseJoint2.prototype.getTarget = function() {
		return this.m_targetA;
	};
	MouseJoint2.prototype.setMaxForce = function(force) {
		this.m_maxForce = force;
	};
	MouseJoint2.prototype.getMaxForce = function() {
		return this.m_maxForce;
	};
	MouseJoint2.prototype.setFrequency = function(hz) {
		this.m_frequencyHz = hz;
	};
	MouseJoint2.prototype.getFrequency = function() {
		return this.m_frequencyHz;
	};
	MouseJoint2.prototype.setDampingRatio = function(ratio) {
		this.m_dampingRatio = ratio;
	};
	MouseJoint2.prototype.getDampingRatio = function() {
		return this.m_dampingRatio;
	};
	MouseJoint2.prototype.getAnchorA = function() {
		return Vec2.clone(this.m_targetA);
	};
	MouseJoint2.prototype.getAnchorB = function() {
		return this.m_bodyB.getWorldPoint(this.m_localAnchorB);
	};
	MouseJoint2.prototype.getReactionForce = function(inv_dt) {
		return Vec2.mulNumVec2(inv_dt, this.m_impulse);
	};
	MouseJoint2.prototype.getReactionTorque = function(inv_dt) {
		return inv_dt * 0;
	};
	MouseJoint2.prototype.shiftOrigin = function(newOrigin) {
		this.m_targetA.sub(newOrigin);
	};
	MouseJoint2.prototype.initVelocityConstraints = function(step) {
		this.m_localCenterB = this.m_bodyB.m_sweep.localCenter;
		this.m_invMassB = this.m_bodyB.m_invMass;
		this.m_invIB = this.m_bodyB.m_invI;
		var position = this.m_bodyB.c_position;
		var velocity = this.m_bodyB.c_velocity;
		var cB2 = position.c;
		var aB = position.a;
		var vB2 = velocity.v;
		var wB = velocity.w;
		var qB = Rot.neo(aB);
		var mass = this.m_bodyB.getMass();
		var omega = 2 * math_PI$2 * this.m_frequencyHz;
		var d2 = 2 * mass * this.m_dampingRatio * omega;
		var k = mass * (omega * omega);
		var h = step.dt;
		this.m_gamma = h * (d2 + h * k);
		if (this.m_gamma != 0) this.m_gamma = 1 / this.m_gamma;
		this.m_beta = h * k * this.m_gamma;
		this.m_rB = Rot.mulVec2(qB, Vec2.sub(this.m_localAnchorB, this.m_localCenterB));
		var K = new Mat22();
		K.ex.x = this.m_invMassB + this.m_invIB * this.m_rB.y * this.m_rB.y + this.m_gamma;
		K.ex.y = -this.m_invIB * this.m_rB.x * this.m_rB.y;
		K.ey.x = K.ex.y;
		K.ey.y = this.m_invMassB + this.m_invIB * this.m_rB.x * this.m_rB.x + this.m_gamma;
		this.m_mass = K.getInverse();
		this.m_C.setVec2(cB2);
		this.m_C.addCombine(1, this.m_rB, -1, this.m_targetA);
		this.m_C.mul(this.m_beta);
		wB *= .98;
		if (step.warmStarting) {
			this.m_impulse.mul(step.dtRatio);
			vB2.addMul(this.m_invMassB, this.m_impulse);
			wB += this.m_invIB * Vec2.crossVec2Vec2(this.m_rB, this.m_impulse);
		} else this.m_impulse.setZero();
		velocity.v.setVec2(vB2);
		velocity.w = wB;
	};
	MouseJoint2.prototype.solveVelocityConstraints = function(step) {
		var velocity = this.m_bodyB.c_velocity;
		var vB2 = Vec2.clone(velocity.v);
		var wB = velocity.w;
		var Cdot = Vec2.crossNumVec2(wB, this.m_rB);
		Cdot.add(vB2);
		Cdot.addCombine(1, this.m_C, this.m_gamma, this.m_impulse);
		Cdot.neg();
		var impulse = Mat22.mulVec2(this.m_mass, Cdot);
		var oldImpulse = Vec2.clone(this.m_impulse);
		this.m_impulse.add(impulse);
		var maxImpulse = step.dt * this.m_maxForce;
		this.m_impulse.clamp(maxImpulse);
		impulse = Vec2.sub(this.m_impulse, oldImpulse);
		vB2.addMul(this.m_invMassB, impulse);
		wB += this.m_invIB * Vec2.crossVec2Vec2(this.m_rB, impulse);
		velocity.v.setVec2(vB2);
		velocity.w = wB;
	};
	MouseJoint2.prototype.solvePositionConstraints = function(step) {
		return true;
	};
	MouseJoint2.TYPE = "mouse-joint";
	return MouseJoint2;
}(Joint);
var math_abs$2 = Math.abs;
var DEFAULTS$3 = { collideConnected: true };
var PulleyJoint = function(_super) {
	__extends(PulleyJoint2, _super);
	function PulleyJoint2(def, bodyA, bodyB, groundA, groundB, anchorA, anchorB, ratio) {
		var _this = this;
		if (!(_this instanceof PulleyJoint2)) return new PulleyJoint2(def, bodyA, bodyB, groundA, groundB, anchorA, anchorB, ratio);
		def = options(def, DEFAULTS$3);
		_this = _super.call(this, def, bodyA, bodyB) || this;
		bodyA = _this.m_bodyA;
		bodyB = _this.m_bodyB;
		_this.m_type = PulleyJoint2.TYPE;
		_this.m_groundAnchorA = Vec2.clone(groundA ? groundA : def.groundAnchorA || Vec2.neo(-1, 1));
		_this.m_groundAnchorB = Vec2.clone(groundB ? groundB : def.groundAnchorB || Vec2.neo(1, 1));
		_this.m_localAnchorA = Vec2.clone(anchorA ? bodyA.getLocalPoint(anchorA) : def.localAnchorA || Vec2.neo(-1, 0));
		_this.m_localAnchorB = Vec2.clone(anchorB ? bodyB.getLocalPoint(anchorB) : def.localAnchorB || Vec2.neo(1, 0));
		_this.m_lengthA = Number.isFinite(def.lengthA) ? def.lengthA : Vec2.distance(anchorA, groundA);
		_this.m_lengthB = Number.isFinite(def.lengthB) ? def.lengthB : Vec2.distance(anchorB, groundB);
		_this.m_ratio = Number.isFinite(ratio) ? ratio : def.ratio;
		_this.m_constant = _this.m_lengthA + _this.m_ratio * _this.m_lengthB;
		_this.m_impulse = 0;
		return _this;
	}
	PulleyJoint2.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			groundAnchorA: this.m_groundAnchorA,
			groundAnchorB: this.m_groundAnchorB,
			localAnchorA: this.m_localAnchorA,
			localAnchorB: this.m_localAnchorB,
			lengthA: this.m_lengthA,
			lengthB: this.m_lengthB,
			ratio: this.m_ratio
		};
	};
	PulleyJoint2._deserialize = function(data, world, restore) {
		data = __assign({}, data);
		data.bodyA = restore(Body, data.bodyA, world);
		data.bodyB = restore(Body, data.bodyB, world);
		return new PulleyJoint2(data);
	};
	PulleyJoint2.prototype._reset = function(def) {
		if (Vec2.isValid(def.groundAnchorA)) this.m_groundAnchorA.set(def.groundAnchorA);
		if (Vec2.isValid(def.groundAnchorB)) this.m_groundAnchorB.set(def.groundAnchorB);
		if (Vec2.isValid(def.localAnchorA)) this.m_localAnchorA.set(def.localAnchorA);
		else if (Vec2.isValid(def.anchorA)) this.m_localAnchorA.set(this.m_bodyA.getLocalPoint(def.anchorA));
		if (Vec2.isValid(def.localAnchorB)) this.m_localAnchorB.set(def.localAnchorB);
		else if (Vec2.isValid(def.anchorB)) this.m_localAnchorB.set(this.m_bodyB.getLocalPoint(def.anchorB));
		if (Number.isFinite(def.lengthA)) this.m_lengthA = def.lengthA;
		if (Number.isFinite(def.lengthB)) this.m_lengthB = def.lengthB;
		if (Number.isFinite(def.ratio)) this.m_ratio = def.ratio;
	};
	PulleyJoint2.prototype.getGroundAnchorA = function() {
		return this.m_groundAnchorA;
	};
	PulleyJoint2.prototype.getGroundAnchorB = function() {
		return this.m_groundAnchorB;
	};
	PulleyJoint2.prototype.getLengthA = function() {
		return this.m_lengthA;
	};
	PulleyJoint2.prototype.getLengthB = function() {
		return this.m_lengthB;
	};
	PulleyJoint2.prototype.getRatio = function() {
		return this.m_ratio;
	};
	PulleyJoint2.prototype.getCurrentLengthA = function() {
		var p = this.m_bodyA.getWorldPoint(this.m_localAnchorA);
		var s2 = this.m_groundAnchorA;
		return Vec2.distance(p, s2);
	};
	PulleyJoint2.prototype.getCurrentLengthB = function() {
		var p = this.m_bodyB.getWorldPoint(this.m_localAnchorB);
		var s2 = this.m_groundAnchorB;
		return Vec2.distance(p, s2);
	};
	PulleyJoint2.prototype.shiftOrigin = function(newOrigin) {
		this.m_groundAnchorA.sub(newOrigin);
		this.m_groundAnchorB.sub(newOrigin);
	};
	PulleyJoint2.prototype.getAnchorA = function() {
		return this.m_bodyA.getWorldPoint(this.m_localAnchorA);
	};
	PulleyJoint2.prototype.getAnchorB = function() {
		return this.m_bodyB.getWorldPoint(this.m_localAnchorB);
	};
	PulleyJoint2.prototype.getReactionForce = function(inv_dt) {
		return Vec2.mulNumVec2(this.m_impulse, this.m_uB).mul(inv_dt);
	};
	PulleyJoint2.prototype.getReactionTorque = function(inv_dt) {
		return 0;
	};
	PulleyJoint2.prototype.initVelocityConstraints = function(step) {
		this.m_localCenterA = this.m_bodyA.m_sweep.localCenter;
		this.m_localCenterB = this.m_bodyB.m_sweep.localCenter;
		this.m_invMassA = this.m_bodyA.m_invMass;
		this.m_invMassB = this.m_bodyB.m_invMass;
		this.m_invIA = this.m_bodyA.m_invI;
		this.m_invIB = this.m_bodyB.m_invI;
		var cA2 = this.m_bodyA.c_position.c;
		var aA = this.m_bodyA.c_position.a;
		var vA2 = this.m_bodyA.c_velocity.v;
		var wA = this.m_bodyA.c_velocity.w;
		var cB2 = this.m_bodyB.c_position.c;
		var aB = this.m_bodyB.c_position.a;
		var vB2 = this.m_bodyB.c_velocity.v;
		var wB = this.m_bodyB.c_velocity.w;
		var qA = Rot.neo(aA);
		var qB = Rot.neo(aB);
		this.m_rA = Rot.mulVec2(qA, Vec2.sub(this.m_localAnchorA, this.m_localCenterA));
		this.m_rB = Rot.mulVec2(qB, Vec2.sub(this.m_localAnchorB, this.m_localCenterB));
		this.m_uA = Vec2.sub(Vec2.add(cA2, this.m_rA), this.m_groundAnchorA);
		this.m_uB = Vec2.sub(Vec2.add(cB2, this.m_rB), this.m_groundAnchorB);
		var lengthA = this.m_uA.length();
		var lengthB = this.m_uB.length();
		if (lengthA > 10 * SettingsInternal.linearSlop) this.m_uA.mul(1 / lengthA);
		else this.m_uA.setZero();
		if (lengthB > 10 * SettingsInternal.linearSlop) this.m_uB.mul(1 / lengthB);
		else this.m_uB.setZero();
		var ruA = Vec2.crossVec2Vec2(this.m_rA, this.m_uA);
		var ruB = Vec2.crossVec2Vec2(this.m_rB, this.m_uB);
		var mA = this.m_invMassA + this.m_invIA * ruA * ruA;
		var mB = this.m_invMassB + this.m_invIB * ruB * ruB;
		this.m_mass = mA + this.m_ratio * this.m_ratio * mB;
		if (this.m_mass > 0) this.m_mass = 1 / this.m_mass;
		if (step.warmStarting) {
			this.m_impulse *= step.dtRatio;
			var PA = Vec2.mulNumVec2(-this.m_impulse, this.m_uA);
			var PB = Vec2.mulNumVec2(-this.m_ratio * this.m_impulse, this.m_uB);
			vA2.addMul(this.m_invMassA, PA);
			wA += this.m_invIA * Vec2.crossVec2Vec2(this.m_rA, PA);
			vB2.addMul(this.m_invMassB, PB);
			wB += this.m_invIB * Vec2.crossVec2Vec2(this.m_rB, PB);
		} else this.m_impulse = 0;
		this.m_bodyA.c_velocity.v = vA2;
		this.m_bodyA.c_velocity.w = wA;
		this.m_bodyB.c_velocity.v = vB2;
		this.m_bodyB.c_velocity.w = wB;
	};
	PulleyJoint2.prototype.solveVelocityConstraints = function(step) {
		var vA2 = this.m_bodyA.c_velocity.v;
		var wA = this.m_bodyA.c_velocity.w;
		var vB2 = this.m_bodyB.c_velocity.v;
		var wB = this.m_bodyB.c_velocity.w;
		var vpA = Vec2.add(vA2, Vec2.crossNumVec2(wA, this.m_rA));
		var vpB = Vec2.add(vB2, Vec2.crossNumVec2(wB, this.m_rB));
		var Cdot = -Vec2.dot(this.m_uA, vpA) - this.m_ratio * Vec2.dot(this.m_uB, vpB);
		var impulse = -this.m_mass * Cdot;
		this.m_impulse += impulse;
		var PA = Vec2.mulNumVec2(-impulse, this.m_uA);
		var PB = Vec2.mulNumVec2(-this.m_ratio * impulse, this.m_uB);
		vA2.addMul(this.m_invMassA, PA);
		wA += this.m_invIA * Vec2.crossVec2Vec2(this.m_rA, PA);
		vB2.addMul(this.m_invMassB, PB);
		wB += this.m_invIB * Vec2.crossVec2Vec2(this.m_rB, PB);
		this.m_bodyA.c_velocity.v = vA2;
		this.m_bodyA.c_velocity.w = wA;
		this.m_bodyB.c_velocity.v = vB2;
		this.m_bodyB.c_velocity.w = wB;
	};
	PulleyJoint2.prototype.solvePositionConstraints = function(step) {
		var cA2 = this.m_bodyA.c_position.c;
		var aA = this.m_bodyA.c_position.a;
		var cB2 = this.m_bodyB.c_position.c;
		var aB = this.m_bodyB.c_position.a;
		var qA = Rot.neo(aA);
		var qB = Rot.neo(aB);
		var rA2 = Rot.mulVec2(qA, Vec2.sub(this.m_localAnchorA, this.m_localCenterA));
		var rB2 = Rot.mulVec2(qB, Vec2.sub(this.m_localAnchorB, this.m_localCenterB));
		var uA = Vec2.sub(Vec2.add(cA2, this.m_rA), this.m_groundAnchorA);
		var uB = Vec2.sub(Vec2.add(cB2, this.m_rB), this.m_groundAnchorB);
		var lengthA = uA.length();
		var lengthB = uB.length();
		if (lengthA > 10 * SettingsInternal.linearSlop) uA.mul(1 / lengthA);
		else uA.setZero();
		if (lengthB > 10 * SettingsInternal.linearSlop) uB.mul(1 / lengthB);
		else uB.setZero();
		var ruA = Vec2.crossVec2Vec2(rA2, uA);
		var ruB = Vec2.crossVec2Vec2(rB2, uB);
		var mA = this.m_invMassA + this.m_invIA * ruA * ruA;
		var mB = this.m_invMassB + this.m_invIB * ruB * ruB;
		var mass = mA + this.m_ratio * this.m_ratio * mB;
		if (mass > 0) mass = 1 / mass;
		var C = this.m_constant - lengthA - this.m_ratio * lengthB;
		var linearError = math_abs$2(C);
		var impulse = -mass * C;
		var PA = Vec2.mulNumVec2(-impulse, uA);
		var PB = Vec2.mulNumVec2(-this.m_ratio * impulse, uB);
		cA2.addMul(this.m_invMassA, PA);
		aA += this.m_invIA * Vec2.crossVec2Vec2(rA2, PA);
		cB2.addMul(this.m_invMassB, PB);
		aB += this.m_invIB * Vec2.crossVec2Vec2(rB2, PB);
		this.m_bodyA.c_position.c = cA2;
		this.m_bodyA.c_position.a = aA;
		this.m_bodyB.c_position.c = cB2;
		this.m_bodyB.c_position.a = aB;
		return linearError < SettingsInternal.linearSlop;
	};
	PulleyJoint2.TYPE = "pulley-joint";
	return PulleyJoint2;
}(Joint);
var math_min$1 = Math.min;
var LimitState;
(function(LimitState2) {
	LimitState2[LimitState2["inactiveLimit"] = 0] = "inactiveLimit";
	LimitState2[LimitState2["atLowerLimit"] = 1] = "atLowerLimit";
	LimitState2[LimitState2["atUpperLimit"] = 2] = "atUpperLimit";
	LimitState2[LimitState2["equalLimits"] = 3] = "equalLimits";
})(LimitState || (LimitState = {}));
var DEFAULTS$2 = { maxLength: 0 };
var RopeJoint = function(_super) {
	__extends(RopeJoint2, _super);
	function RopeJoint2(def, bodyA, bodyB, anchor) {
		var _this = this;
		if (!(_this instanceof RopeJoint2)) return new RopeJoint2(def, bodyA, bodyB, anchor);
		def = options(def, DEFAULTS$2);
		_this = _super.call(this, def, bodyA, bodyB) || this;
		bodyA = _this.m_bodyA;
		bodyB = _this.m_bodyB;
		_this.m_type = RopeJoint2.TYPE;
		_this.m_localAnchorA = Vec2.clone(anchor ? bodyA.getLocalPoint(anchor) : def.localAnchorA || Vec2.neo(-1, 0));
		_this.m_localAnchorB = Vec2.clone(anchor ? bodyB.getLocalPoint(anchor) : def.localAnchorB || Vec2.neo(1, 0));
		_this.m_maxLength = def.maxLength;
		_this.m_mass = 0;
		_this.m_impulse = 0;
		_this.m_length = 0;
		_this.m_state = LimitState.inactiveLimit;
		return _this;
	}
	RopeJoint2.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			localAnchorA: this.m_localAnchorA,
			localAnchorB: this.m_localAnchorB,
			maxLength: this.m_maxLength
		};
	};
	RopeJoint2._deserialize = function(data, world, restore) {
		data = __assign({}, data);
		data.bodyA = restore(Body, data.bodyA, world);
		data.bodyB = restore(Body, data.bodyB, world);
		return new RopeJoint2(data);
	};
	RopeJoint2.prototype._reset = function(def) {
		if (Number.isFinite(def.maxLength)) this.m_maxLength = def.maxLength;
	};
	RopeJoint2.prototype.getLocalAnchorA = function() {
		return this.m_localAnchorA;
	};
	RopeJoint2.prototype.getLocalAnchorB = function() {
		return this.m_localAnchorB;
	};
	RopeJoint2.prototype.setMaxLength = function(length) {
		this.m_maxLength = length;
	};
	RopeJoint2.prototype.getMaxLength = function() {
		return this.m_maxLength;
	};
	RopeJoint2.prototype.getLimitState = function() {
		return this.m_state;
	};
	RopeJoint2.prototype.getAnchorA = function() {
		return this.m_bodyA.getWorldPoint(this.m_localAnchorA);
	};
	RopeJoint2.prototype.getAnchorB = function() {
		return this.m_bodyB.getWorldPoint(this.m_localAnchorB);
	};
	RopeJoint2.prototype.getReactionForce = function(inv_dt) {
		return Vec2.mulNumVec2(this.m_impulse, this.m_u).mul(inv_dt);
	};
	RopeJoint2.prototype.getReactionTorque = function(inv_dt) {
		return 0;
	};
	RopeJoint2.prototype.initVelocityConstraints = function(step) {
		this.m_localCenterA = this.m_bodyA.m_sweep.localCenter;
		this.m_localCenterB = this.m_bodyB.m_sweep.localCenter;
		this.m_invMassA = this.m_bodyA.m_invMass;
		this.m_invMassB = this.m_bodyB.m_invMass;
		this.m_invIA = this.m_bodyA.m_invI;
		this.m_invIB = this.m_bodyB.m_invI;
		var cA2 = this.m_bodyA.c_position.c;
		var aA = this.m_bodyA.c_position.a;
		var vA2 = this.m_bodyA.c_velocity.v;
		var wA = this.m_bodyA.c_velocity.w;
		var cB2 = this.m_bodyB.c_position.c;
		var aB = this.m_bodyB.c_position.a;
		var vB2 = this.m_bodyB.c_velocity.v;
		var wB = this.m_bodyB.c_velocity.w;
		var qA = Rot.neo(aA);
		var qB = Rot.neo(aB);
		this.m_rA = Rot.mulSub(qA, this.m_localAnchorA, this.m_localCenterA);
		this.m_rB = Rot.mulSub(qB, this.m_localAnchorB, this.m_localCenterB);
		this.m_u = Vec2.zero();
		this.m_u.addCombine(1, cB2, 1, this.m_rB);
		this.m_u.subCombine(1, cA2, 1, this.m_rA);
		this.m_length = this.m_u.length();
		if (this.m_length - this.m_maxLength > 0) this.m_state = LimitState.atUpperLimit;
		else this.m_state = LimitState.inactiveLimit;
		if (this.m_length > SettingsInternal.linearSlop) this.m_u.mul(1 / this.m_length);
		else {
			this.m_u.setZero();
			this.m_mass = 0;
			this.m_impulse = 0;
			return;
		}
		var crA = Vec2.crossVec2Vec2(this.m_rA, this.m_u);
		var crB = Vec2.crossVec2Vec2(this.m_rB, this.m_u);
		var invMass = this.m_invMassA + this.m_invIA * crA * crA + this.m_invMassB + this.m_invIB * crB * crB;
		this.m_mass = invMass != 0 ? 1 / invMass : 0;
		if (step.warmStarting) {
			this.m_impulse *= step.dtRatio;
			var P3 = Vec2.mulNumVec2(this.m_impulse, this.m_u);
			vA2.subMul(this.m_invMassA, P3);
			wA -= this.m_invIA * Vec2.crossVec2Vec2(this.m_rA, P3);
			vB2.addMul(this.m_invMassB, P3);
			wB += this.m_invIB * Vec2.crossVec2Vec2(this.m_rB, P3);
		} else this.m_impulse = 0;
		this.m_bodyA.c_velocity.v.setVec2(vA2);
		this.m_bodyA.c_velocity.w = wA;
		this.m_bodyB.c_velocity.v.setVec2(vB2);
		this.m_bodyB.c_velocity.w = wB;
	};
	RopeJoint2.prototype.solveVelocityConstraints = function(step) {
		var vA2 = this.m_bodyA.c_velocity.v;
		var wA = this.m_bodyA.c_velocity.w;
		var vB2 = this.m_bodyB.c_velocity.v;
		var wB = this.m_bodyB.c_velocity.w;
		var vpA = Vec2.addCrossNumVec2(vA2, wA, this.m_rA);
		var vpB = Vec2.addCrossNumVec2(vB2, wB, this.m_rB);
		var C = this.m_length - this.m_maxLength;
		var Cdot = Vec2.dot(this.m_u, Vec2.sub(vpB, vpA));
		if (C < 0) Cdot += step.inv_dt * C;
		var impulse = -this.m_mass * Cdot;
		var oldImpulse = this.m_impulse;
		this.m_impulse = math_min$1(0, this.m_impulse + impulse);
		impulse = this.m_impulse - oldImpulse;
		var P3 = Vec2.mulNumVec2(impulse, this.m_u);
		vA2.subMul(this.m_invMassA, P3);
		wA -= this.m_invIA * Vec2.crossVec2Vec2(this.m_rA, P3);
		vB2.addMul(this.m_invMassB, P3);
		wB += this.m_invIB * Vec2.crossVec2Vec2(this.m_rB, P3);
		this.m_bodyA.c_velocity.v = vA2;
		this.m_bodyA.c_velocity.w = wA;
		this.m_bodyB.c_velocity.v = vB2;
		this.m_bodyB.c_velocity.w = wB;
	};
	RopeJoint2.prototype.solvePositionConstraints = function(step) {
		var cA2 = this.m_bodyA.c_position.c;
		var aA = this.m_bodyA.c_position.a;
		var cB2 = this.m_bodyB.c_position.c;
		var aB = this.m_bodyB.c_position.a;
		var qA = Rot.neo(aA);
		var qB = Rot.neo(aB);
		var rA2 = Rot.mulSub(qA, this.m_localAnchorA, this.m_localCenterA);
		var rB2 = Rot.mulSub(qB, this.m_localAnchorB, this.m_localCenterB);
		var u = Vec2.zero();
		u.addCombine(1, cB2, 1, rB2);
		u.subCombine(1, cA2, 1, rA2);
		var length = u.normalize();
		var C = length - this.m_maxLength;
		C = clamp(C, 0, SettingsInternal.maxLinearCorrection);
		var impulse = -this.m_mass * C;
		var P3 = Vec2.mulNumVec2(impulse, u);
		cA2.subMul(this.m_invMassA, P3);
		aA -= this.m_invIA * Vec2.crossVec2Vec2(rA2, P3);
		cB2.addMul(this.m_invMassB, P3);
		aB += this.m_invIB * Vec2.crossVec2Vec2(rB2, P3);
		this.m_bodyA.c_position.c.setVec2(cA2);
		this.m_bodyA.c_position.a = aA;
		this.m_bodyB.c_position.c.setVec2(cB2);
		this.m_bodyB.c_position.a = aB;
		return length - this.m_maxLength < SettingsInternal.linearSlop;
	};
	RopeJoint2.TYPE = "rope-joint";
	return RopeJoint2;
}(Joint);
var math_abs$1 = Math.abs;
var math_PI$1 = Math.PI;
var DEFAULTS$1 = {
	frequencyHz: 0,
	dampingRatio: 0
};
var WeldJoint = function(_super) {
	__extends(WeldJoint2, _super);
	function WeldJoint2(def, bodyA, bodyB, anchor) {
		var _this = this;
		if (!(_this instanceof WeldJoint2)) return new WeldJoint2(def, bodyA, bodyB, anchor);
		def = options(def, DEFAULTS$1);
		_this = _super.call(this, def, bodyA, bodyB) || this;
		bodyA = _this.m_bodyA;
		bodyB = _this.m_bodyB;
		_this.m_type = WeldJoint2.TYPE;
		_this.m_localAnchorA = Vec2.clone(anchor ? bodyA.getLocalPoint(anchor) : def.localAnchorA || Vec2.zero());
		_this.m_localAnchorB = Vec2.clone(anchor ? bodyB.getLocalPoint(anchor) : def.localAnchorB || Vec2.zero());
		_this.m_referenceAngle = Number.isFinite(def.referenceAngle) ? def.referenceAngle : bodyB.getAngle() - bodyA.getAngle();
		_this.m_frequencyHz = def.frequencyHz;
		_this.m_dampingRatio = def.dampingRatio;
		_this.m_impulse = new Vec3();
		_this.m_bias = 0;
		_this.m_gamma = 0;
		_this.m_mass = new Mat33();
		return _this;
	}
	WeldJoint2.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			frequencyHz: this.m_frequencyHz,
			dampingRatio: this.m_dampingRatio,
			localAnchorA: this.m_localAnchorA,
			localAnchorB: this.m_localAnchorB,
			referenceAngle: this.m_referenceAngle
		};
	};
	WeldJoint2._deserialize = function(data, world, restore) {
		data = __assign({}, data);
		data.bodyA = restore(Body, data.bodyA, world);
		data.bodyB = restore(Body, data.bodyB, world);
		return new WeldJoint2(data);
	};
	WeldJoint2.prototype._reset = function(def) {
		if (def.anchorA) this.m_localAnchorA.setVec2(this.m_bodyA.getLocalPoint(def.anchorA));
		else if (def.localAnchorA) this.m_localAnchorA.setVec2(def.localAnchorA);
		if (def.anchorB) this.m_localAnchorB.setVec2(this.m_bodyB.getLocalPoint(def.anchorB));
		else if (def.localAnchorB) this.m_localAnchorB.setVec2(def.localAnchorB);
		if (Number.isFinite(def.frequencyHz)) this.m_frequencyHz = def.frequencyHz;
		if (Number.isFinite(def.dampingRatio)) this.m_dampingRatio = def.dampingRatio;
	};
	WeldJoint2.prototype.getLocalAnchorA = function() {
		return this.m_localAnchorA;
	};
	WeldJoint2.prototype.getLocalAnchorB = function() {
		return this.m_localAnchorB;
	};
	WeldJoint2.prototype.getReferenceAngle = function() {
		return this.m_referenceAngle;
	};
	WeldJoint2.prototype.setFrequency = function(hz) {
		this.m_frequencyHz = hz;
	};
	WeldJoint2.prototype.getFrequency = function() {
		return this.m_frequencyHz;
	};
	WeldJoint2.prototype.setDampingRatio = function(ratio) {
		this.m_dampingRatio = ratio;
	};
	WeldJoint2.prototype.getDampingRatio = function() {
		return this.m_dampingRatio;
	};
	WeldJoint2.prototype.getAnchorA = function() {
		return this.m_bodyA.getWorldPoint(this.m_localAnchorA);
	};
	WeldJoint2.prototype.getAnchorB = function() {
		return this.m_bodyB.getWorldPoint(this.m_localAnchorB);
	};
	WeldJoint2.prototype.getReactionForce = function(inv_dt) {
		return Vec2.neo(this.m_impulse.x, this.m_impulse.y).mul(inv_dt);
	};
	WeldJoint2.prototype.getReactionTorque = function(inv_dt) {
		return inv_dt * this.m_impulse.z;
	};
	WeldJoint2.prototype.initVelocityConstraints = function(step) {
		this.m_localCenterA = this.m_bodyA.m_sweep.localCenter;
		this.m_localCenterB = this.m_bodyB.m_sweep.localCenter;
		this.m_invMassA = this.m_bodyA.m_invMass;
		this.m_invMassB = this.m_bodyB.m_invMass;
		this.m_invIA = this.m_bodyA.m_invI;
		this.m_invIB = this.m_bodyB.m_invI;
		var aA = this.m_bodyA.c_position.a;
		var vA2 = this.m_bodyA.c_velocity.v;
		var wA = this.m_bodyA.c_velocity.w;
		var aB = this.m_bodyB.c_position.a;
		var vB2 = this.m_bodyB.c_velocity.v;
		var wB = this.m_bodyB.c_velocity.w;
		var qA = Rot.neo(aA);
		var qB = Rot.neo(aB);
		this.m_rA = Rot.mulVec2(qA, Vec2.sub(this.m_localAnchorA, this.m_localCenterA));
		this.m_rB = Rot.mulVec2(qB, Vec2.sub(this.m_localAnchorB, this.m_localCenterB));
		var mA = this.m_invMassA;
		var mB = this.m_invMassB;
		var iA = this.m_invIA;
		var iB = this.m_invIB;
		var K = new Mat33();
		K.ex.x = mA + mB + this.m_rA.y * this.m_rA.y * iA + this.m_rB.y * this.m_rB.y * iB;
		K.ey.x = -this.m_rA.y * this.m_rA.x * iA - this.m_rB.y * this.m_rB.x * iB;
		K.ez.x = -this.m_rA.y * iA - this.m_rB.y * iB;
		K.ex.y = K.ey.x;
		K.ey.y = mA + mB + this.m_rA.x * this.m_rA.x * iA + this.m_rB.x * this.m_rB.x * iB;
		K.ez.y = this.m_rA.x * iA + this.m_rB.x * iB;
		K.ex.z = K.ez.x;
		K.ey.z = K.ez.y;
		K.ez.z = iA + iB;
		if (this.m_frequencyHz > 0) {
			K.getInverse22(this.m_mass);
			var invM = iA + iB;
			var m = invM > 0 ? 1 / invM : 0;
			var C = aB - aA - this.m_referenceAngle;
			var omega = 2 * math_PI$1 * this.m_frequencyHz;
			var d2 = 2 * m * this.m_dampingRatio * omega;
			var k = m * omega * omega;
			var h = step.dt;
			this.m_gamma = h * (d2 + h * k);
			this.m_gamma = this.m_gamma != 0 ? 1 / this.m_gamma : 0;
			this.m_bias = C * h * k * this.m_gamma;
			invM += this.m_gamma;
			this.m_mass.ez.z = invM != 0 ? 1 / invM : 0;
		} else if (K.ez.z == 0) {
			K.getInverse22(this.m_mass);
			this.m_gamma = 0;
			this.m_bias = 0;
		} else {
			K.getSymInverse33(this.m_mass);
			this.m_gamma = 0;
			this.m_bias = 0;
		}
		if (step.warmStarting) {
			this.m_impulse.mul(step.dtRatio);
			var P3 = Vec2.neo(this.m_impulse.x, this.m_impulse.y);
			vA2.subMul(mA, P3);
			wA -= iA * (Vec2.crossVec2Vec2(this.m_rA, P3) + this.m_impulse.z);
			vB2.addMul(mB, P3);
			wB += iB * (Vec2.crossVec2Vec2(this.m_rB, P3) + this.m_impulse.z);
		} else this.m_impulse.setZero();
		this.m_bodyA.c_velocity.v = vA2;
		this.m_bodyA.c_velocity.w = wA;
		this.m_bodyB.c_velocity.v = vB2;
		this.m_bodyB.c_velocity.w = wB;
	};
	WeldJoint2.prototype.solveVelocityConstraints = function(step) {
		var vA2 = this.m_bodyA.c_velocity.v;
		var wA = this.m_bodyA.c_velocity.w;
		var vB2 = this.m_bodyB.c_velocity.v;
		var wB = this.m_bodyB.c_velocity.w;
		var mA = this.m_invMassA;
		var mB = this.m_invMassB;
		var iA = this.m_invIA;
		var iB = this.m_invIB;
		if (this.m_frequencyHz > 0) {
			var Cdot2 = wB - wA;
			var impulse2 = -this.m_mass.ez.z * (Cdot2 + this.m_bias + this.m_gamma * this.m_impulse.z);
			this.m_impulse.z += impulse2;
			wA -= iA * impulse2;
			wB += iB * impulse2;
			var Cdot1 = Vec2.zero();
			Cdot1.addCombine(1, vB2, 1, Vec2.crossNumVec2(wB, this.m_rB));
			Cdot1.subCombine(1, vA2, 1, Vec2.crossNumVec2(wA, this.m_rA));
			var impulse1 = Vec2.neg(Mat33.mulVec2(this.m_mass, Cdot1));
			this.m_impulse.x += impulse1.x;
			this.m_impulse.y += impulse1.y;
			var P3 = Vec2.clone(impulse1);
			vA2.subMul(mA, P3);
			wA -= iA * Vec2.crossVec2Vec2(this.m_rA, P3);
			vB2.addMul(mB, P3);
			wB += iB * Vec2.crossVec2Vec2(this.m_rB, P3);
		} else {
			var Cdot1 = Vec2.zero();
			Cdot1.addCombine(1, vB2, 1, Vec2.crossNumVec2(wB, this.m_rB));
			Cdot1.subCombine(1, vA2, 1, Vec2.crossNumVec2(wA, this.m_rA));
			var Cdot2 = wB - wA;
			var Cdot = new Vec3(Cdot1.x, Cdot1.y, Cdot2);
			var impulse = Vec3.neg(Mat33.mulVec3(this.m_mass, Cdot));
			this.m_impulse.add(impulse);
			var P3 = Vec2.neo(impulse.x, impulse.y);
			vA2.subMul(mA, P3);
			wA -= iA * (Vec2.crossVec2Vec2(this.m_rA, P3) + impulse.z);
			vB2.addMul(mB, P3);
			wB += iB * (Vec2.crossVec2Vec2(this.m_rB, P3) + impulse.z);
		}
		this.m_bodyA.c_velocity.v = vA2;
		this.m_bodyA.c_velocity.w = wA;
		this.m_bodyB.c_velocity.v = vB2;
		this.m_bodyB.c_velocity.w = wB;
	};
	WeldJoint2.prototype.solvePositionConstraints = function(step) {
		var cA2 = this.m_bodyA.c_position.c;
		var aA = this.m_bodyA.c_position.a;
		var cB2 = this.m_bodyB.c_position.c;
		var aB = this.m_bodyB.c_position.a;
		var qA = Rot.neo(aA);
		var qB = Rot.neo(aB);
		var mA = this.m_invMassA;
		var mB = this.m_invMassB;
		var iA = this.m_invIA;
		var iB = this.m_invIB;
		var rA2 = Rot.mulVec2(qA, Vec2.sub(this.m_localAnchorA, this.m_localCenterA));
		var rB2 = Rot.mulVec2(qB, Vec2.sub(this.m_localAnchorB, this.m_localCenterB));
		var positionError;
		var angularError;
		var K = new Mat33();
		K.ex.x = mA + mB + rA2.y * rA2.y * iA + rB2.y * rB2.y * iB;
		K.ey.x = -rA2.y * rA2.x * iA - rB2.y * rB2.x * iB;
		K.ez.x = -rA2.y * iA - rB2.y * iB;
		K.ex.y = K.ey.x;
		K.ey.y = mA + mB + rA2.x * rA2.x * iA + rB2.x * rB2.x * iB;
		K.ez.y = rA2.x * iA + rB2.x * iB;
		K.ex.z = K.ez.x;
		K.ey.z = K.ez.y;
		K.ez.z = iA + iB;
		if (this.m_frequencyHz > 0) {
			var C1 = Vec2.zero();
			C1.addCombine(1, cB2, 1, rB2);
			C1.subCombine(1, cA2, 1, rA2);
			positionError = C1.length();
			angularError = 0;
			var P3 = Vec2.neg(K.solve22(C1));
			cA2.subMul(mA, P3);
			aA -= iA * Vec2.crossVec2Vec2(rA2, P3);
			cB2.addMul(mB, P3);
			aB += iB * Vec2.crossVec2Vec2(rB2, P3);
		} else {
			var C1 = Vec2.zero();
			C1.addCombine(1, cB2, 1, rB2);
			C1.subCombine(1, cA2, 1, rA2);
			var C2 = aB - aA - this.m_referenceAngle;
			positionError = C1.length();
			angularError = math_abs$1(C2);
			var C = new Vec3(C1.x, C1.y, C2);
			var impulse = new Vec3();
			if (K.ez.z > 0) impulse = Vec3.neg(K.solve33(C));
			else {
				var impulse2 = Vec2.neg(K.solve22(C1));
				impulse.set(impulse2.x, impulse2.y, 0);
			}
			var P3 = Vec2.neo(impulse.x, impulse.y);
			cA2.subMul(mA, P3);
			aA -= iA * (Vec2.crossVec2Vec2(rA2, P3) + impulse.z);
			cB2.addMul(mB, P3);
			aB += iB * (Vec2.crossVec2Vec2(rB2, P3) + impulse.z);
		}
		this.m_bodyA.c_position.c = cA2;
		this.m_bodyA.c_position.a = aA;
		this.m_bodyB.c_position.c = cB2;
		this.m_bodyB.c_position.a = aB;
		return positionError <= SettingsInternal.linearSlop && angularError <= SettingsInternal.angularSlop;
	};
	WeldJoint2.TYPE = "weld-joint";
	return WeldJoint2;
}(Joint);
var math_abs = Math.abs;
var math_PI = Math.PI;
var DEFAULTS = {
	enableMotor: false,
	maxMotorTorque: 0,
	motorSpeed: 0,
	frequencyHz: 2,
	dampingRatio: .7
};
var WheelJoint = function(_super) {
	__extends(WheelJoint2, _super);
	function WheelJoint2(def, bodyA, bodyB, anchor, axis) {
		var _this = this;
		if (!(_this instanceof WheelJoint2)) return new WheelJoint2(def, bodyA, bodyB, anchor, axis);
		def = options(def, DEFAULTS);
		_this = _super.call(this, def, bodyA, bodyB) || this;
		bodyA = _this.m_bodyA;
		bodyB = _this.m_bodyB;
		_this.m_ax = Vec2.zero();
		_this.m_ay = Vec2.zero();
		_this.m_type = WheelJoint2.TYPE;
		_this.m_localAnchorA = Vec2.clone(anchor ? bodyA.getLocalPoint(anchor) : def.localAnchorA || Vec2.zero());
		_this.m_localAnchorB = Vec2.clone(anchor ? bodyB.getLocalPoint(anchor) : def.localAnchorB || Vec2.zero());
		if (Vec2.isValid(axis)) _this.m_localXAxisA = bodyA.getLocalVector(axis);
		else if (Vec2.isValid(def.localAxisA)) _this.m_localXAxisA = Vec2.clone(def.localAxisA);
		else if (Vec2.isValid(def.localAxis)) _this.m_localXAxisA = Vec2.clone(def.localAxis);
		else _this.m_localXAxisA = Vec2.neo(1, 0);
		_this.m_localYAxisA = Vec2.crossNumVec2(1, _this.m_localXAxisA);
		_this.m_mass = 0;
		_this.m_impulse = 0;
		_this.m_motorMass = 0;
		_this.m_motorImpulse = 0;
		_this.m_springMass = 0;
		_this.m_springImpulse = 0;
		_this.m_maxMotorTorque = def.maxMotorTorque;
		_this.m_motorSpeed = def.motorSpeed;
		_this.m_enableMotor = def.enableMotor;
		_this.m_frequencyHz = def.frequencyHz;
		_this.m_dampingRatio = def.dampingRatio;
		_this.m_bias = 0;
		_this.m_gamma = 0;
		return _this;
	}
	WheelJoint2.prototype._serialize = function() {
		return {
			type: this.m_type,
			bodyA: this.m_bodyA,
			bodyB: this.m_bodyB,
			collideConnected: this.m_collideConnected,
			enableMotor: this.m_enableMotor,
			maxMotorTorque: this.m_maxMotorTorque,
			motorSpeed: this.m_motorSpeed,
			frequencyHz: this.m_frequencyHz,
			dampingRatio: this.m_dampingRatio,
			localAnchorA: this.m_localAnchorA,
			localAnchorB: this.m_localAnchorB,
			localAxisA: this.m_localXAxisA
		};
	};
	WheelJoint2._deserialize = function(data, world, restore) {
		data = __assign({}, data);
		data.bodyA = restore(Body, data.bodyA, world);
		data.bodyB = restore(Body, data.bodyB, world);
		return new WheelJoint2(data);
	};
	WheelJoint2.prototype._reset = function(def) {
		if (def.anchorA) this.m_localAnchorA.setVec2(this.m_bodyA.getLocalPoint(def.anchorA));
		else if (def.localAnchorA) this.m_localAnchorA.setVec2(def.localAnchorA);
		if (def.anchorB) this.m_localAnchorB.setVec2(this.m_bodyB.getLocalPoint(def.anchorB));
		else if (def.localAnchorB) this.m_localAnchorB.setVec2(def.localAnchorB);
		if (def.localAxisA) {
			this.m_localXAxisA.setVec2(def.localAxisA);
			this.m_localYAxisA.setVec2(Vec2.crossNumVec2(1, def.localAxisA));
		}
		if (def.enableMotor !== void 0) this.m_enableMotor = def.enableMotor;
		if (Number.isFinite(def.maxMotorTorque)) this.m_maxMotorTorque = def.maxMotorTorque;
		if (Number.isFinite(def.motorSpeed)) this.m_motorSpeed = def.motorSpeed;
		if (Number.isFinite(def.frequencyHz)) this.m_frequencyHz = def.frequencyHz;
		if (Number.isFinite(def.dampingRatio)) this.m_dampingRatio = def.dampingRatio;
	};
	WheelJoint2.prototype.getLocalAnchorA = function() {
		return this.m_localAnchorA;
	};
	WheelJoint2.prototype.getLocalAnchorB = function() {
		return this.m_localAnchorB;
	};
	WheelJoint2.prototype.getLocalAxisA = function() {
		return this.m_localXAxisA;
	};
	WheelJoint2.prototype.getJointTranslation = function() {
		var bA = this.m_bodyA;
		var bB = this.m_bodyB;
		var pA2 = bA.getWorldPoint(this.m_localAnchorA);
		var pB2 = bB.getWorldPoint(this.m_localAnchorB);
		var d2 = Vec2.sub(pB2, pA2);
		var axis = bA.getWorldVector(this.m_localXAxisA);
		return Vec2.dot(d2, axis);
	};
	WheelJoint2.prototype.getJointSpeed = function() {
		var wA = this.m_bodyA.m_angularVelocity;
		return this.m_bodyB.m_angularVelocity - wA;
	};
	WheelJoint2.prototype.isMotorEnabled = function() {
		return this.m_enableMotor;
	};
	WheelJoint2.prototype.enableMotor = function(flag) {
		if (flag == this.m_enableMotor) return;
		this.m_bodyA.setAwake(true);
		this.m_bodyB.setAwake(true);
		this.m_enableMotor = flag;
	};
	WheelJoint2.prototype.setMotorSpeed = function(speed) {
		if (speed == this.m_motorSpeed) return;
		this.m_bodyA.setAwake(true);
		this.m_bodyB.setAwake(true);
		this.m_motorSpeed = speed;
	};
	WheelJoint2.prototype.getMotorSpeed = function() {
		return this.m_motorSpeed;
	};
	WheelJoint2.prototype.setMaxMotorTorque = function(torque) {
		if (torque == this.m_maxMotorTorque) return;
		this.m_bodyA.setAwake(true);
		this.m_bodyB.setAwake(true);
		this.m_maxMotorTorque = torque;
	};
	WheelJoint2.prototype.getMaxMotorTorque = function() {
		return this.m_maxMotorTorque;
	};
	WheelJoint2.prototype.getMotorTorque = function(inv_dt) {
		return inv_dt * this.m_motorImpulse;
	};
	WheelJoint2.prototype.setSpringFrequencyHz = function(hz) {
		this.m_frequencyHz = hz;
	};
	WheelJoint2.prototype.getSpringFrequencyHz = function() {
		return this.m_frequencyHz;
	};
	WheelJoint2.prototype.setSpringDampingRatio = function(ratio) {
		this.m_dampingRatio = ratio;
	};
	WheelJoint2.prototype.getSpringDampingRatio = function() {
		return this.m_dampingRatio;
	};
	WheelJoint2.prototype.getAnchorA = function() {
		return this.m_bodyA.getWorldPoint(this.m_localAnchorA);
	};
	WheelJoint2.prototype.getAnchorB = function() {
		return this.m_bodyB.getWorldPoint(this.m_localAnchorB);
	};
	WheelJoint2.prototype.getReactionForce = function(inv_dt) {
		return Vec2.combine(this.m_impulse, this.m_ay, this.m_springImpulse, this.m_ax).mul(inv_dt);
	};
	WheelJoint2.prototype.getReactionTorque = function(inv_dt) {
		return inv_dt * this.m_motorImpulse;
	};
	WheelJoint2.prototype.initVelocityConstraints = function(step) {
		this.m_localCenterA = this.m_bodyA.m_sweep.localCenter;
		this.m_localCenterB = this.m_bodyB.m_sweep.localCenter;
		this.m_invMassA = this.m_bodyA.m_invMass;
		this.m_invMassB = this.m_bodyB.m_invMass;
		this.m_invIA = this.m_bodyA.m_invI;
		this.m_invIB = this.m_bodyB.m_invI;
		var mA = this.m_invMassA;
		var mB = this.m_invMassB;
		var iA = this.m_invIA;
		var iB = this.m_invIB;
		var cA2 = this.m_bodyA.c_position.c;
		var aA = this.m_bodyA.c_position.a;
		var vA2 = this.m_bodyA.c_velocity.v;
		var wA = this.m_bodyA.c_velocity.w;
		var cB2 = this.m_bodyB.c_position.c;
		var aB = this.m_bodyB.c_position.a;
		var vB2 = this.m_bodyB.c_velocity.v;
		var wB = this.m_bodyB.c_velocity.w;
		var qA = Rot.neo(aA);
		var qB = Rot.neo(aB);
		var rA2 = Rot.mulVec2(qA, Vec2.sub(this.m_localAnchorA, this.m_localCenterA));
		var rB2 = Rot.mulVec2(qB, Vec2.sub(this.m_localAnchorB, this.m_localCenterB));
		var d2 = Vec2.zero();
		d2.addCombine(1, cB2, 1, rB2);
		d2.subCombine(1, cA2, 1, rA2);
		this.m_ay = Rot.mulVec2(qA, this.m_localYAxisA);
		this.m_sAy = Vec2.crossVec2Vec2(Vec2.add(d2, rA2), this.m_ay);
		this.m_sBy = Vec2.crossVec2Vec2(rB2, this.m_ay);
		this.m_mass = mA + mB + iA * this.m_sAy * this.m_sAy + iB * this.m_sBy * this.m_sBy;
		if (this.m_mass > 0) this.m_mass = 1 / this.m_mass;
		this.m_springMass = 0;
		this.m_bias = 0;
		this.m_gamma = 0;
		if (this.m_frequencyHz > 0) {
			this.m_ax = Rot.mulVec2(qA, this.m_localXAxisA);
			this.m_sAx = Vec2.crossVec2Vec2(Vec2.add(d2, rA2), this.m_ax);
			this.m_sBx = Vec2.crossVec2Vec2(rB2, this.m_ax);
			var invMass = mA + mB + iA * this.m_sAx * this.m_sAx + iB * this.m_sBx * this.m_sBx;
			if (invMass > 0) {
				this.m_springMass = 1 / invMass;
				var C = Vec2.dot(d2, this.m_ax);
				var omega = 2 * math_PI * this.m_frequencyHz;
				var damp = 2 * this.m_springMass * this.m_dampingRatio * omega;
				var k = this.m_springMass * omega * omega;
				var h = step.dt;
				this.m_gamma = h * (damp + h * k);
				if (this.m_gamma > 0) this.m_gamma = 1 / this.m_gamma;
				this.m_bias = C * h * k * this.m_gamma;
				this.m_springMass = invMass + this.m_gamma;
				if (this.m_springMass > 0) this.m_springMass = 1 / this.m_springMass;
			}
		} else this.m_springImpulse = 0;
		if (this.m_enableMotor) {
			this.m_motorMass = iA + iB;
			if (this.m_motorMass > 0) this.m_motorMass = 1 / this.m_motorMass;
		} else {
			this.m_motorMass = 0;
			this.m_motorImpulse = 0;
		}
		if (step.warmStarting) {
			this.m_impulse *= step.dtRatio;
			this.m_springImpulse *= step.dtRatio;
			this.m_motorImpulse *= step.dtRatio;
			var P3 = Vec2.combine(this.m_impulse, this.m_ay, this.m_springImpulse, this.m_ax);
			var LA = this.m_impulse * this.m_sAy + this.m_springImpulse * this.m_sAx + this.m_motorImpulse;
			var LB = this.m_impulse * this.m_sBy + this.m_springImpulse * this.m_sBx + this.m_motorImpulse;
			vA2.subMul(this.m_invMassA, P3);
			wA -= this.m_invIA * LA;
			vB2.addMul(this.m_invMassB, P3);
			wB += this.m_invIB * LB;
		} else {
			this.m_impulse = 0;
			this.m_springImpulse = 0;
			this.m_motorImpulse = 0;
		}
		this.m_bodyA.c_velocity.v.setVec2(vA2);
		this.m_bodyA.c_velocity.w = wA;
		this.m_bodyB.c_velocity.v.setVec2(vB2);
		this.m_bodyB.c_velocity.w = wB;
	};
	WheelJoint2.prototype.solveVelocityConstraints = function(step) {
		var mA = this.m_invMassA;
		var mB = this.m_invMassB;
		var iA = this.m_invIA;
		var iB = this.m_invIB;
		var vA2 = this.m_bodyA.c_velocity.v;
		var wA = this.m_bodyA.c_velocity.w;
		var vB2 = this.m_bodyB.c_velocity.v;
		var wB = this.m_bodyB.c_velocity.w;
		var Cdot = Vec2.dot(this.m_ax, vB2) - Vec2.dot(this.m_ax, vA2) + this.m_sBx * wB - this.m_sAx * wA;
		var impulse = -this.m_springMass * (Cdot + this.m_bias + this.m_gamma * this.m_springImpulse);
		this.m_springImpulse += impulse;
		var P3 = Vec2.mulNumVec2(impulse, this.m_ax);
		var LA = impulse * this.m_sAx;
		var LB = impulse * this.m_sBx;
		vA2.subMul(mA, P3);
		wA -= iA * LA;
		vB2.addMul(mB, P3);
		wB += iB * LB;
		var Cdot = wB - wA - this.m_motorSpeed;
		var impulse = -this.m_motorMass * Cdot;
		var oldImpulse = this.m_motorImpulse;
		var maxImpulse = step.dt * this.m_maxMotorTorque;
		this.m_motorImpulse = clamp(this.m_motorImpulse + impulse, -maxImpulse, maxImpulse);
		impulse = this.m_motorImpulse - oldImpulse;
		wA -= iA * impulse;
		wB += iB * impulse;
		var Cdot = Vec2.dot(this.m_ay, vB2) - Vec2.dot(this.m_ay, vA2) + this.m_sBy * wB - this.m_sAy * wA;
		var impulse = -this.m_mass * Cdot;
		this.m_impulse += impulse;
		var P3 = Vec2.mulNumVec2(impulse, this.m_ay);
		var LA = impulse * this.m_sAy;
		var LB = impulse * this.m_sBy;
		vA2.subMul(mA, P3);
		wA -= iA * LA;
		vB2.addMul(mB, P3);
		wB += iB * LB;
		this.m_bodyA.c_velocity.v.setVec2(vA2);
		this.m_bodyA.c_velocity.w = wA;
		this.m_bodyB.c_velocity.v.setVec2(vB2);
		this.m_bodyB.c_velocity.w = wB;
	};
	WheelJoint2.prototype.solvePositionConstraints = function(step) {
		var cA2 = this.m_bodyA.c_position.c;
		var aA = this.m_bodyA.c_position.a;
		var cB2 = this.m_bodyB.c_position.c;
		var aB = this.m_bodyB.c_position.a;
		var qA = Rot.neo(aA);
		var qB = Rot.neo(aB);
		var rA2 = Rot.mulVec2(qA, Vec2.sub(this.m_localAnchorA, this.m_localCenterA));
		var rB2 = Rot.mulVec2(qB, Vec2.sub(this.m_localAnchorB, this.m_localCenterB));
		var d2 = Vec2.zero();
		d2.addCombine(1, cB2, 1, rB2);
		d2.subCombine(1, cA2, 1, rA2);
		var ay = Rot.mulVec2(qA, this.m_localYAxisA);
		var sAy = Vec2.crossVec2Vec2(Vec2.add(d2, rA2), ay);
		var sBy = Vec2.crossVec2Vec2(rB2, ay);
		var C = Vec2.dot(d2, ay);
		var k = this.m_invMassA + this.m_invMassB + this.m_invIA * this.m_sAy * this.m_sAy + this.m_invIB * this.m_sBy * this.m_sBy;
		var impulse = k != 0 ? -C / k : 0;
		var P3 = Vec2.mulNumVec2(impulse, ay);
		var LA = impulse * sAy;
		var LB = impulse * sBy;
		cA2.subMul(this.m_invMassA, P3);
		aA -= this.m_invIA * LA;
		cB2.addMul(this.m_invMassB, P3);
		aB += this.m_invIB * LB;
		this.m_bodyA.c_position.c.setVec2(cA2);
		this.m_bodyA.c_position.a = aA;
		this.m_bodyB.c_position.c.setVec2(cB2);
		this.m_bodyB.c_position.a = aB;
		return math_abs(C) <= SettingsInternal.linearSlop;
	};
	WheelJoint2.TYPE = "wheel-joint";
	return WheelJoint2;
}(Joint);
var _a;
var SID = 0;
var SERIALIZE_REF_TYPES = {
	"World": World,
	"Body": Body,
	"Joint": Joint,
	"Fixture": Fixture,
	"Shape": Shape
};
var DESERIALIZE_BY_REF_TYPE = {
	"Vec2": Vec2,
	"Vec3": Vec3,
	"World": World,
	"Body": Body,
	"Joint": Joint,
	"Fixture": Fixture,
	"Shape": Shape
};
var DESERIALIZE_BY_TYPE_FIELD = (_a = {}, _a[Body.STATIC] = Body, _a[Body.DYNAMIC] = Body, _a[Body.KINEMATIC] = Body, _a[ChainShape.TYPE] = ChainShape, _a[PolygonShape.TYPE] = PolygonShape, _a[EdgeShape.TYPE] = EdgeShape, _a[CircleShape.TYPE] = CircleShape, _a[DistanceJoint.TYPE] = DistanceJoint, _a[FrictionJoint.TYPE] = FrictionJoint, _a[GearJoint.TYPE] = GearJoint, _a[MotorJoint.TYPE] = MotorJoint, _a[MouseJoint.TYPE] = MouseJoint, _a[PrismaticJoint.TYPE] = PrismaticJoint, _a[PulleyJoint.TYPE] = PulleyJoint, _a[RevoluteJoint.TYPE] = RevoluteJoint, _a[RopeJoint.TYPE] = RopeJoint, _a[WeldJoint.TYPE] = WeldJoint, _a[WheelJoint.TYPE] = WheelJoint, _a);
var DEFAULT_OPTIONS = {
	rootClass: World,
	preSerialize: function(obj) {
		return obj;
	},
	postSerialize: function(data, obj) {
		return data;
	},
	preDeserialize: function(data) {
		return data;
	},
	postDeserialize: function(obj, data) {
		return obj;
	}
};
var Serializer = /* @__PURE__ */ function() {
	function Serializer2(options2) {
		var _this = this;
		this.toJson = function(root) {
			var preSerialize = _this.options.preSerialize;
			var postSerialize = _this.options.postSerialize;
			var json = [];
			var refQueue = [root];
			var refMemoById = {};
			function addToRefQueue(value, typeName) {
				value.__sid = value.__sid || ++SID;
				if (!refMemoById[value.__sid]) {
					refQueue.push(value);
					var ref = {
						refIndex: json.length + refQueue.length,
						refType: typeName
					};
					refMemoById[value.__sid] = ref;
				}
				return refMemoById[value.__sid];
			}
			function serializeWithHooks(obj2) {
				obj2 = preSerialize(obj2);
				var data = obj2._serialize();
				data = postSerialize(data, obj2);
				return data;
			}
			function traverse(value, noRefType) {
				if (noRefType === void 0) noRefType = false;
				if (typeof value !== "object" || value === null) return value;
				if (typeof value._serialize === "function") {
					if (!noRefType) {
						for (var typeName in SERIALIZE_REF_TYPES) if (value instanceof SERIALIZE_REF_TYPES[typeName]) return addToRefQueue(value, typeName);
					}
					value = serializeWithHooks(value);
				}
				if (Array.isArray(value)) {
					var newValue = [];
					for (var key = 0; key < value.length; key++) newValue[key] = traverse(value[key]);
					value = newValue;
				} else {
					var newValue = {};
					for (var key in value) if (value.hasOwnProperty(key)) newValue[key] = traverse(value[key]);
					value = newValue;
				}
				return value;
			}
			while (refQueue.length) {
				var str = traverse(refQueue.shift(), true);
				json.push(str);
			}
			return json;
		};
		this.fromJson = function(json) {
			var preDeserialize = _this.options.preDeserialize;
			var postDeserialize = _this.options.postDeserialize;
			var rootClass = _this.options.rootClass;
			var deserializedRefMemoByIndex = {};
			function deserializeWithHooks(classHint, data, context) {
				if (!classHint || !classHint._deserialize) classHint = DESERIALIZE_BY_TYPE_FIELD[data.type];
				if (!(classHint && classHint._deserialize)) return;
				data = preDeserialize(data);
				var obj = (0, classHint._deserialize)(data, context, deserializeChild);
				obj = postDeserialize(obj, data);
				return obj;
			}
			function deserializeChild(classHint, dataOrRef, context) {
				if (!(dataOrRef.refIndex && dataOrRef.refType)) return deserializeWithHooks(classHint, dataOrRef, context);
				var ref = dataOrRef;
				if (DESERIALIZE_BY_REF_TYPE[ref.refType]) classHint = DESERIALIZE_BY_REF_TYPE[ref.refType];
				var refIndex = ref.refIndex;
				if (!deserializedRefMemoByIndex[refIndex]) {
					var data = json[refIndex];
					deserializedRefMemoByIndex[refIndex] = deserializeWithHooks(classHint, data, context);
				}
				return deserializedRefMemoByIndex[refIndex];
			}
			return deserializeWithHooks(rootClass, json[0], null);
		};
		this.options = __assign(__assign({}, DEFAULT_OPTIONS), options2);
	}
	return Serializer2;
}();
var worldSerializer = new Serializer({ rootClass: World });
Serializer.fromJson = worldSerializer.fromJson;
Serializer.toJson = worldSerializer.toJson;
(function() {
	function Testbed2() {}
	Testbed2.mount = function(options2) {
		throw new Error("Not implemented");
	};
	Testbed2.start = function(world) {
		var testbed2 = Testbed2.mount();
		testbed2.start(world);
		return testbed2;
	};
	return Testbed2;
})();
(function(_super) {
	__extends(BoxShape2, _super);
	function BoxShape2(halfWidth, halfHeight, center2, angle) {
		var _this = this;
		if (!(_this instanceof BoxShape2)) return new BoxShape2(halfWidth, halfHeight, center2, angle);
		_this = _super.call(this) || this;
		_this._setAsBox(halfWidth, halfHeight, center2, angle);
		return _this;
	}
	BoxShape2.TYPE = "polygon";
	return BoxShape2;
})(PolygonShape);
Contact.addType(CircleShape.TYPE, CircleShape.TYPE, CircleCircleContact);
function CircleCircleContact(manifold, xfA2, fixtureA, indexA, xfB2, fixtureB, indexB) {
	CollideCircles(manifold, fixtureA.getShape(), xfA2, fixtureB.getShape(), xfB2);
}
var pA = vec2(0, 0);
var pB = vec2(0, 0);
var CollideCircles = function(manifold, circleA, xfA2, circleB, xfB2) {
	manifold.pointCount = 0;
	transformVec2(pA, xfA2, circleA.m_p);
	transformVec2(pB, xfB2, circleB.m_p);
	var distSqr = distSqrVec2(pB, pA);
	var radius = circleA.m_radius + circleB.m_radius;
	if (distSqr > radius * radius) return;
	manifold.type = ManifoldType.e_circles;
	copyVec2(manifold.localPoint, circleA.m_p);
	zeroVec2(manifold.localNormal);
	manifold.pointCount = 1;
	copyVec2(manifold.points[0].localPoint, circleB.m_p);
	manifold.points[0].id.setFeatures(0, ContactFeatureType.e_vertex, 0, ContactFeatureType.e_vertex);
};
Contact.addType(EdgeShape.TYPE, CircleShape.TYPE, EdgeCircleContact);
Contact.addType(ChainShape.TYPE, CircleShape.TYPE, ChainCircleContact);
function EdgeCircleContact(manifold, xfA2, fixtureA, indexA, xfB2, fixtureB, indexB) {
	CollideEdgeCircle(manifold, fixtureA.getShape(), xfA2, fixtureB.getShape(), xfB2);
}
function ChainCircleContact(manifold, xfA2, fixtureA, indexA, xfB2, fixtureB, indexB) {
	var chain = fixtureA.getShape();
	var edge = new EdgeShape();
	chain.getChildEdge(edge, indexA);
	CollideEdgeCircle(manifold, edge, xfA2, fixtureB.getShape(), xfB2);
}
var e = vec2(0, 0);
var e1 = vec2(0, 0);
var e2 = vec2(0, 0);
var Q = vec2(0, 0);
var P = vec2(0, 0);
var n$2 = vec2(0, 0);
var CollideEdgeCircle = function(manifold, edgeA, xfA2, circleB, xfB2) {
	manifold.pointCount = 0;
	retransformVec2(Q, xfB2, xfA2, circleB.m_p);
	var A = edgeA.m_vertex1;
	var B = edgeA.m_vertex2;
	subVec2(e, B, A);
	var u = dotVec2(e, B) - dotVec2(e, Q);
	var v3 = dotVec2(e, Q) - dotVec2(e, A);
	var radius = edgeA.m_radius + circleB.m_radius;
	if (v3 <= 0) {
		copyVec2(P, A);
		if (distSqrVec2(Q, A) > radius * radius) return;
		if (edgeA.m_hasVertex0) {
			var A1 = edgeA.m_vertex0;
			var B1 = A;
			subVec2(e1, B1, A1);
			if (dotVec2(e1, B1) - dotVec2(e1, Q) > 0) return;
		}
		manifold.type = ManifoldType.e_circles;
		zeroVec2(manifold.localNormal);
		copyVec2(manifold.localPoint, P);
		manifold.pointCount = 1;
		copyVec2(manifold.points[0].localPoint, circleB.m_p);
		manifold.points[0].id.setFeatures(0, ContactFeatureType.e_vertex, 0, ContactFeatureType.e_vertex);
		return;
	}
	if (u <= 0) {
		copyVec2(P, B);
		if (distSqrVec2(Q, P) > radius * radius) return;
		if (edgeA.m_hasVertex3) {
			var B2 = edgeA.m_vertex3;
			var A2 = B;
			subVec2(e2, B2, A2);
			if (dotVec2(e2, Q) - dotVec2(e2, A2) > 0) return;
		}
		manifold.type = ManifoldType.e_circles;
		zeroVec2(manifold.localNormal);
		copyVec2(manifold.localPoint, P);
		manifold.pointCount = 1;
		copyVec2(manifold.points[0].localPoint, circleB.m_p);
		manifold.points[0].id.setFeatures(1, ContactFeatureType.e_vertex, 0, ContactFeatureType.e_vertex);
		return;
	}
	var den = lengthSqrVec2(e);
	combine2Vec2(P, u / den, A, v3 / den, B);
	if (distSqrVec2(Q, P) > radius * radius) return;
	crossNumVec2(n$2, 1, e);
	if (dotVec2(n$2, Q) - dotVec2(n$2, A) < 0) negVec2(n$2);
	normalizeVec2(n$2);
	manifold.type = ManifoldType.e_faceA;
	copyVec2(manifold.localNormal, n$2);
	copyVec2(manifold.localPoint, A);
	manifold.pointCount = 1;
	copyVec2(manifold.points[0].localPoint, circleB.m_p);
	manifold.points[0].id.setFeatures(0, ContactFeatureType.e_face, 0, ContactFeatureType.e_vertex);
};
var incidentEdge = [new ClipVertex(), new ClipVertex()];
var clipPoints1$1 = [new ClipVertex(), new ClipVertex()];
var clipPoints2$1 = [new ClipVertex(), new ClipVertex()];
var clipSegmentToLineNormal = vec2(0, 0);
var v1 = vec2(0, 0);
var n$1 = vec2(0, 0);
var xf$1 = transform(0, 0, 0);
var v11 = vec2(0, 0);
var v12 = vec2(0, 0);
var localTangent = vec2(0, 0);
var localNormal = vec2(0, 0);
var planePoint = vec2(0, 0);
var tangent = vec2(0, 0);
var normal$1 = vec2(0, 0);
var normal1$1 = vec2(0, 0);
Contact.addType(PolygonShape.TYPE, PolygonShape.TYPE, PolygonContact);
function PolygonContact(manifold, xfA2, fixtureA, indexA, xfB2, fixtureB, indexB) {
	CollidePolygons(manifold, fixtureA.getShape(), xfA2, fixtureB.getShape(), xfB2);
}
function findMaxSeparation(poly1, xf1, poly2, xf2, output2) {
	var count1 = poly1.m_count;
	var count2 = poly2.m_count;
	var n1s = poly1.m_normals;
	var v1s = poly1.m_vertices;
	var v2s = poly2.m_vertices;
	detransformTransform(xf$1, xf2, xf1);
	var bestIndex = 0;
	var maxSeparation2 = -1e400;
	for (var i = 0; i < count1; ++i) {
		rotVec2(n$1, xf$1.q, n1s[i]);
		transformVec2(v1, xf$1, v1s[i]);
		var si = 1e400;
		for (var j = 0; j < count2; ++j) {
			var sij = dotVec2(n$1, v2s[j]) - dotVec2(n$1, v1);
			if (sij < si) si = sij;
		}
		if (si > maxSeparation2) {
			maxSeparation2 = si;
			bestIndex = i;
		}
	}
	output2.maxSeparation = maxSeparation2;
	output2.bestIndex = bestIndex;
}
function findIncidentEdge(clipVertex, poly1, xf1, edge12, poly2, xf2) {
	var normals1 = poly1.m_normals;
	var count2 = poly2.m_count;
	var vertices2 = poly2.m_vertices;
	var normals2 = poly2.m_normals;
	rerotVec2(normal1$1, xf2.q, xf1.q, normals1[edge12]);
	var index = 0;
	var minDot = 1e400;
	for (var i = 0; i < count2; ++i) {
		var dot = dotVec2(normal1$1, normals2[i]);
		if (dot < minDot) {
			minDot = dot;
			index = i;
		}
	}
	var i1 = index;
	var i2 = i1 + 1 < count2 ? i1 + 1 : 0;
	transformVec2(clipVertex[0].v, xf2, vertices2[i1]);
	clipVertex[0].id.setFeatures(edge12, ContactFeatureType.e_face, i1, ContactFeatureType.e_vertex);
	transformVec2(clipVertex[1].v, xf2, vertices2[i2]);
	clipVertex[1].id.setFeatures(edge12, ContactFeatureType.e_face, i2, ContactFeatureType.e_vertex);
}
var maxSeparation = {
	maxSeparation: 0,
	bestIndex: 0
};
var CollidePolygons = function(manifold, polyA, xfA2, polyB, xfB2) {
	manifold.pointCount = 0;
	var totalRadius = polyA.m_radius + polyB.m_radius;
	findMaxSeparation(polyA, xfA2, polyB, xfB2, maxSeparation);
	var edgeA = maxSeparation.bestIndex;
	var separationA = maxSeparation.maxSeparation;
	if (separationA > totalRadius) return;
	findMaxSeparation(polyB, xfB2, polyA, xfA2, maxSeparation);
	var edgeB = maxSeparation.bestIndex;
	var separationB = maxSeparation.maxSeparation;
	if (separationB > totalRadius) return;
	var poly1;
	var poly2;
	var xf1;
	var xf2;
	var edge12;
	var flip;
	if (separationB > separationA + .1 * SettingsInternal.linearSlop) {
		poly1 = polyB;
		poly2 = polyA;
		xf1 = xfB2;
		xf2 = xfA2;
		edge12 = edgeB;
		manifold.type = ManifoldType.e_faceB;
		flip = true;
	} else {
		poly1 = polyA;
		poly2 = polyB;
		xf1 = xfA2;
		xf2 = xfB2;
		edge12 = edgeA;
		manifold.type = ManifoldType.e_faceA;
		flip = false;
	}
	incidentEdge[0].recycle();
	incidentEdge[1].recycle();
	findIncidentEdge(incidentEdge, poly1, xf1, edge12, poly2, xf2);
	var count1 = poly1.m_count;
	var vertices1 = poly1.m_vertices;
	var iv1 = edge12;
	var iv2 = edge12 + 1 < count1 ? edge12 + 1 : 0;
	copyVec2(v11, vertices1[iv1]);
	copyVec2(v12, vertices1[iv2]);
	subVec2(localTangent, v12, v11);
	normalizeVec2(localTangent);
	crossVec2Num(localNormal, localTangent, 1);
	combine2Vec2(planePoint, .5, v11, .5, v12);
	rotVec2(tangent, xf1.q, localTangent);
	crossVec2Num(normal$1, tangent, 1);
	transformVec2(v11, xf1, v11);
	transformVec2(v12, xf1, v12);
	var frontOffset = dotVec2(normal$1, v11);
	var sideOffset1 = -dotVec2(tangent, v11) + totalRadius;
	var sideOffset2 = dotVec2(tangent, v12) + totalRadius;
	clipPoints1$1[0].recycle();
	clipPoints1$1[1].recycle();
	clipPoints2$1[0].recycle();
	clipPoints2$1[1].recycle();
	setVec2(clipSegmentToLineNormal, -tangent.x, -tangent.y);
	if (clipSegmentToLine(clipPoints1$1, incidentEdge, clipSegmentToLineNormal, sideOffset1, iv1) < 2) return;
	setVec2(clipSegmentToLineNormal, tangent.x, tangent.y);
	if (clipSegmentToLine(clipPoints2$1, clipPoints1$1, clipSegmentToLineNormal, sideOffset2, iv2) < 2) return;
	copyVec2(manifold.localNormal, localNormal);
	copyVec2(manifold.localPoint, planePoint);
	var pointCount = 0;
	for (var i = 0; i < clipPoints2$1.length; ++i) if (dotVec2(normal$1, clipPoints2$1[i].v) - frontOffset <= totalRadius) {
		var cp = manifold.points[pointCount];
		detransformVec2(cp.localPoint, xf2, clipPoints2$1[i].v);
		cp.id.set(clipPoints2$1[i].id);
		if (flip) cp.id.swapFeatures();
		++pointCount;
	}
	manifold.pointCount = pointCount;
};
Contact.addType(PolygonShape.TYPE, CircleShape.TYPE, PolygonCircleContact);
function PolygonCircleContact(manifold, xfA2, fixtureA, indexA, xfB2, fixtureB, indexB) {
	CollidePolygonCircle(manifold, fixtureA.getShape(), xfA2, fixtureB.getShape(), xfB2);
}
var cLocal = vec2(0, 0);
var faceCenter = vec2(0, 0);
var CollidePolygonCircle = function(manifold, polygonA, xfA2, circleB, xfB2) {
	manifold.pointCount = 0;
	retransformVec2(cLocal, xfB2, xfA2, circleB.m_p);
	var normalIndex = 0;
	var separation = -1e400;
	var radius = polygonA.m_radius + circleB.m_radius;
	var vertexCount = polygonA.m_count;
	var vertices = polygonA.m_vertices;
	var normals = polygonA.m_normals;
	for (var i = 0; i < vertexCount; ++i) {
		var s2 = dotVec2(normals[i], cLocal) - dotVec2(normals[i], vertices[i]);
		if (s2 > radius) return;
		if (s2 > separation) {
			separation = s2;
			normalIndex = i;
		}
	}
	var vertIndex1 = normalIndex;
	var vertIndex2 = vertIndex1 + 1 < vertexCount ? vertIndex1 + 1 : 0;
	var v13 = vertices[vertIndex1];
	var v22 = vertices[vertIndex2];
	if (separation < EPSILON) {
		manifold.pointCount = 1;
		manifold.type = ManifoldType.e_faceA;
		copyVec2(manifold.localNormal, normals[normalIndex]);
		combine2Vec2(manifold.localPoint, .5, v13, .5, v22);
		copyVec2(manifold.points[0].localPoint, circleB.m_p);
		manifold.points[0].id.setFeatures(0, ContactFeatureType.e_vertex, 0, ContactFeatureType.e_vertex);
		return;
	}
	var u1 = dotVec2(cLocal, v22) - dotVec2(cLocal, v13) - dotVec2(v13, v22) + dotVec2(v13, v13);
	var u2 = dotVec2(cLocal, v13) - dotVec2(cLocal, v22) - dotVec2(v22, v13) + dotVec2(v22, v22);
	if (u1 <= 0) {
		if (distSqrVec2(cLocal, v13) > radius * radius) return;
		manifold.pointCount = 1;
		manifold.type = ManifoldType.e_faceA;
		subVec2(manifold.localNormal, cLocal, v13);
		normalizeVec2(manifold.localNormal);
		copyVec2(manifold.localPoint, v13);
		copyVec2(manifold.points[0].localPoint, circleB.m_p);
		manifold.points[0].id.setFeatures(0, ContactFeatureType.e_vertex, 0, ContactFeatureType.e_vertex);
	} else if (u2 <= 0) {
		if (distSqrVec2(cLocal, v22) > radius * radius) return;
		manifold.pointCount = 1;
		manifold.type = ManifoldType.e_faceA;
		subVec2(manifold.localNormal, cLocal, v22);
		normalizeVec2(manifold.localNormal);
		copyVec2(manifold.localPoint, v22);
		copyVec2(manifold.points[0].localPoint, circleB.m_p);
		manifold.points[0].id.setFeatures(0, ContactFeatureType.e_vertex, 0, ContactFeatureType.e_vertex);
	} else {
		combine2Vec2(faceCenter, .5, v13, .5, v22);
		if (dotVec2(cLocal, normals[vertIndex1]) - dotVec2(faceCenter, normals[vertIndex1]) > radius) return;
		manifold.pointCount = 1;
		manifold.type = ManifoldType.e_faceA;
		copyVec2(manifold.localNormal, normals[vertIndex1]);
		copyVec2(manifold.localPoint, faceCenter);
		copyVec2(manifold.points[0].localPoint, circleB.m_p);
		manifold.points[0].id.setFeatures(0, ContactFeatureType.e_vertex, 0, ContactFeatureType.e_vertex);
	}
};
var math_min = Math.min;
Contact.addType(EdgeShape.TYPE, PolygonShape.TYPE, EdgePolygonContact);
Contact.addType(ChainShape.TYPE, PolygonShape.TYPE, ChainPolygonContact);
function EdgePolygonContact(manifold, xfA2, fA, indexA, xfB2, fB, indexB) {
	CollideEdgePolygon(manifold, fA.getShape(), xfA2, fB.getShape(), xfB2);
}
var edge_reuse = new EdgeShape();
function ChainPolygonContact(manifold, xfA2, fA, indexA, xfB2, fB, indexB) {
	fA.getShape().getChildEdge(edge_reuse, indexA);
	CollideEdgePolygon(manifold, edge_reuse, xfA2, fB.getShape(), xfB2);
}
var EPAxisType;
(function(EPAxisType2) {
	EPAxisType2[EPAxisType2["e_unknown"] = -1] = "e_unknown";
	EPAxisType2[EPAxisType2["e_edgeA"] = 1] = "e_edgeA";
	EPAxisType2[EPAxisType2["e_edgeB"] = 2] = "e_edgeB";
})(EPAxisType || (EPAxisType = {}));
var VertexType;
(function(VertexType2) {
	VertexType2[VertexType2["e_isolated"] = 0] = "e_isolated";
	VertexType2[VertexType2["e_concave"] = 1] = "e_concave";
	VertexType2[VertexType2["e_convex"] = 2] = "e_convex";
})(VertexType || (VertexType = {}));
var EPAxis = /* @__PURE__ */ function() {
	function EPAxis2() {}
	return EPAxis2;
}();
var TempPolygon = /* @__PURE__ */ function() {
	function TempPolygon2() {
		this.vertices = [];
		this.normals = [];
		this.count = 0;
		for (var i = 0; i < SettingsInternal.maxPolygonVertices; i++) {
			this.vertices.push(vec2(0, 0));
			this.normals.push(vec2(0, 0));
		}
	}
	return TempPolygon2;
}();
var ReferenceFace = function() {
	function ReferenceFace2() {
		this.v1 = vec2(0, 0);
		this.v2 = vec2(0, 0);
		this.normal = vec2(0, 0);
		this.sideNormal1 = vec2(0, 0);
		this.sideNormal2 = vec2(0, 0);
	}
	ReferenceFace2.prototype.recycle = function() {
		zeroVec2(this.v1);
		zeroVec2(this.v2);
		zeroVec2(this.normal);
		zeroVec2(this.sideNormal1);
		zeroVec2(this.sideNormal2);
	};
	return ReferenceFace2;
}();
var clipPoints1 = [new ClipVertex(), new ClipVertex()];
var clipPoints2 = [new ClipVertex(), new ClipVertex()];
var ie = [new ClipVertex(), new ClipVertex()];
var edgeAxis = new EPAxis();
var polygonAxis = new EPAxis();
var polygonBA = new TempPolygon();
var rf = new ReferenceFace();
var centroidB = vec2(0, 0);
var edge0 = vec2(0, 0);
var edge1 = vec2(0, 0);
var edge2 = vec2(0, 0);
var xf = transform(0, 0, 0);
var normal = vec2(0, 0);
var normal0 = vec2(0, 0);
var normal1 = vec2(0, 0);
var normal2 = vec2(0, 0);
var lowerLimit = vec2(0, 0);
var upperLimit = vec2(0, 0);
var perp = vec2(0, 0);
var n$3 = vec2(0, 0);
var CollideEdgePolygon = function(manifold, edgeA, xfA2, polygonB, xfB2) {
	detransformTransform(xf, xfA2, xfB2);
	transformVec2(centroidB, xf, polygonB.m_centroid);
	var v0 = edgeA.m_vertex0;
	var v13 = edgeA.m_vertex1;
	var v22 = edgeA.m_vertex2;
	var v3 = edgeA.m_vertex3;
	var hasVertex0 = edgeA.m_hasVertex0;
	var hasVertex3 = edgeA.m_hasVertex3;
	subVec2(edge1, v22, v13);
	normalizeVec2(edge1);
	setVec2(normal1, edge1.y, -edge1.x);
	var offset1 = dotVec2(normal1, centroidB) - dotVec2(normal1, v13);
	var offset0 = 0;
	var offset2 = 0;
	var convex1 = false;
	var convex2 = false;
	zeroVec2(normal0);
	zeroVec2(normal2);
	if (hasVertex0) {
		subVec2(edge0, v13, v0);
		normalizeVec2(edge0);
		setVec2(normal0, edge0.y, -edge0.x);
		convex1 = crossVec2Vec2(edge0, edge1) >= 0;
		offset0 = Vec2.dot(normal0, centroidB) - Vec2.dot(normal0, v0);
	}
	if (hasVertex3) {
		subVec2(edge2, v3, v22);
		normalizeVec2(edge2);
		setVec2(normal2, edge2.y, -edge2.x);
		convex2 = Vec2.crossVec2Vec2(edge1, edge2) > 0;
		offset2 = Vec2.dot(normal2, centroidB) - Vec2.dot(normal2, v22);
	}
	var front;
	zeroVec2(normal);
	zeroVec2(lowerLimit);
	zeroVec2(upperLimit);
	if (hasVertex0 && hasVertex3) {
		if (convex1 && convex2) {
			front = offset0 >= 0 || offset1 >= 0 || offset2 >= 0;
			if (front) {
				copyVec2(normal, normal1);
				copyVec2(lowerLimit, normal0);
				copyVec2(upperLimit, normal2);
			} else {
				scaleVec2(normal, -1, normal1);
				scaleVec2(lowerLimit, -1, normal1);
				scaleVec2(upperLimit, -1, normal1);
			}
		} else if (convex1) {
			front = offset0 >= 0 || offset1 >= 0 && offset2 >= 0;
			if (front) {
				copyVec2(normal, normal1);
				copyVec2(lowerLimit, normal0);
				copyVec2(upperLimit, normal1);
			} else {
				scaleVec2(normal, -1, normal1);
				scaleVec2(lowerLimit, -1, normal2);
				scaleVec2(upperLimit, -1, normal1);
			}
		} else if (convex2) {
			front = offset2 >= 0 || offset0 >= 0 && offset1 >= 0;
			if (front) {
				copyVec2(normal, normal1);
				copyVec2(lowerLimit, normal1);
				copyVec2(upperLimit, normal2);
			} else {
				scaleVec2(normal, -1, normal1);
				scaleVec2(lowerLimit, -1, normal1);
				scaleVec2(upperLimit, -1, normal0);
			}
		} else {
			front = offset0 >= 0 && offset1 >= 0 && offset2 >= 0;
			if (front) {
				copyVec2(normal, normal1);
				copyVec2(lowerLimit, normal1);
				copyVec2(upperLimit, normal1);
			} else {
				scaleVec2(normal, -1, normal1);
				scaleVec2(lowerLimit, -1, normal2);
				scaleVec2(upperLimit, -1, normal0);
			}
		}
	} else if (hasVertex0) {
		if (convex1) {
			front = offset0 >= 0 || offset1 >= 0;
			if (front) {
				copyVec2(normal, normal1);
				copyVec2(lowerLimit, normal0);
				scaleVec2(upperLimit, -1, normal1);
			} else {
				scaleVec2(normal, -1, normal1);
				copyVec2(lowerLimit, normal1);
				scaleVec2(upperLimit, -1, normal1);
			}
		} else {
			front = offset0 >= 0 && offset1 >= 0;
			if (front) {
				copyVec2(normal, normal1);
				copyVec2(lowerLimit, normal1);
				scaleVec2(upperLimit, -1, normal1);
			} else {
				scaleVec2(normal, -1, normal1);
				copyVec2(lowerLimit, normal1);
				scaleVec2(upperLimit, -1, normal0);
			}
		}
	} else if (hasVertex3) {
		if (convex2) {
			front = offset1 >= 0 || offset2 >= 0;
			if (front) {
				copyVec2(normal, normal1);
				scaleVec2(lowerLimit, -1, normal1);
				copyVec2(upperLimit, normal2);
			} else {
				scaleVec2(normal, -1, normal1);
				scaleVec2(lowerLimit, -1, normal1);
				copyVec2(upperLimit, normal1);
			}
		} else {
			front = offset1 >= 0 && offset2 >= 0;
			if (front) {
				copyVec2(normal, normal1);
				scaleVec2(lowerLimit, -1, normal1);
				copyVec2(upperLimit, normal1);
			} else {
				scaleVec2(normal, -1, normal1);
				scaleVec2(lowerLimit, -1, normal2);
				copyVec2(upperLimit, normal1);
			}
		}
	} else {
		front = offset1 >= 0;
		if (front) {
			copyVec2(normal, normal1);
			scaleVec2(lowerLimit, -1, normal1);
			scaleVec2(upperLimit, -1, normal1);
		} else {
			scaleVec2(normal, -1, normal1);
			copyVec2(lowerLimit, normal1);
			copyVec2(upperLimit, normal1);
		}
	}
	polygonBA.count = polygonB.m_count;
	for (var i = 0; i < polygonB.m_count; ++i) {
		transformVec2(polygonBA.vertices[i], xf, polygonB.m_vertices[i]);
		rotVec2(polygonBA.normals[i], xf.q, polygonB.m_normals[i]);
	}
	var radius = polygonB.m_radius + edgeA.m_radius;
	manifold.pointCount = 0;
	edgeAxis.type = EPAxisType.e_edgeA;
	edgeAxis.index = front ? 0 : 1;
	edgeAxis.separation = 1e400;
	for (var i = 0; i < polygonBA.count; ++i) {
		var s2 = dotVec2(normal, polygonBA.vertices[i]) - dotVec2(normal, v13);
		if (s2 < edgeAxis.separation) edgeAxis.separation = s2;
	}
	if (edgeAxis.type == EPAxisType.e_unknown) return;
	if (edgeAxis.separation > radius) return;
	polygonAxis.type = EPAxisType.e_unknown;
	polygonAxis.index = -1;
	polygonAxis.separation = -1e400;
	setVec2(perp, -normal.y, normal.x);
	for (var i = 0; i < polygonBA.count; ++i) {
		scaleVec2(n$3, -1, polygonBA.normals[i]);
		var s2 = math_min(dotVec2(n$3, polygonBA.vertices[i]) - dotVec2(n$3, v13), dotVec2(n$3, polygonBA.vertices[i]) - dotVec2(n$3, v22));
		if (s2 > radius) {
			polygonAxis.type = EPAxisType.e_edgeB;
			polygonAxis.index = i;
			polygonAxis.separation = s2;
			break;
		}
		if (dotVec2(n$3, perp) >= 0) {
			if (dotVec2(n$3, normal) - dotVec2(upperLimit, normal) < -SettingsInternal.angularSlop) continue;
		} else if (dotVec2(n$3, normal) - dotVec2(lowerLimit, normal) < -SettingsInternal.angularSlop) continue;
		if (s2 > polygonAxis.separation) {
			polygonAxis.type = EPAxisType.e_edgeB;
			polygonAxis.index = i;
			polygonAxis.separation = s2;
		}
	}
	if (polygonAxis.type != EPAxisType.e_unknown && polygonAxis.separation > radius) return;
	var k_relativeTol = .98;
	var k_absoluteTol = .001;
	var primaryAxis;
	if (polygonAxis.type == EPAxisType.e_unknown) primaryAxis = edgeAxis;
	else if (polygonAxis.separation > k_relativeTol * edgeAxis.separation + k_absoluteTol) primaryAxis = polygonAxis;
	else primaryAxis = edgeAxis;
	ie[0].recycle();
	ie[1].recycle();
	if (primaryAxis.type == EPAxisType.e_edgeA) {
		manifold.type = ManifoldType.e_faceA;
		var bestIndex = 0;
		var bestValue = dotVec2(normal, polygonBA.normals[0]);
		for (var i = 1; i < polygonBA.count; ++i) {
			var value = dotVec2(normal, polygonBA.normals[i]);
			if (value < bestValue) {
				bestValue = value;
				bestIndex = i;
			}
		}
		var i1 = bestIndex;
		var i2 = i1 + 1 < polygonBA.count ? i1 + 1 : 0;
		copyVec2(ie[0].v, polygonBA.vertices[i1]);
		ie[0].id.setFeatures(0, ContactFeatureType.e_face, i1, ContactFeatureType.e_vertex);
		copyVec2(ie[1].v, polygonBA.vertices[i2]);
		ie[1].id.setFeatures(0, ContactFeatureType.e_face, i2, ContactFeatureType.e_vertex);
		if (front) {
			rf.i1 = 0;
			rf.i2 = 1;
			copyVec2(rf.v1, v13);
			copyVec2(rf.v2, v22);
			copyVec2(rf.normal, normal1);
		} else {
			rf.i1 = 1;
			rf.i2 = 0;
			copyVec2(rf.v1, v22);
			copyVec2(rf.v2, v13);
			scaleVec2(rf.normal, -1, normal1);
		}
	} else {
		manifold.type = ManifoldType.e_faceB;
		copyVec2(ie[0].v, v13);
		ie[0].id.setFeatures(0, ContactFeatureType.e_vertex, primaryAxis.index, ContactFeatureType.e_face);
		copyVec2(ie[1].v, v22);
		ie[1].id.setFeatures(0, ContactFeatureType.e_vertex, primaryAxis.index, ContactFeatureType.e_face);
		rf.i1 = primaryAxis.index;
		rf.i2 = rf.i1 + 1 < polygonBA.count ? rf.i1 + 1 : 0;
		copyVec2(rf.v1, polygonBA.vertices[rf.i1]);
		copyVec2(rf.v2, polygonBA.vertices[rf.i2]);
		copyVec2(rf.normal, polygonBA.normals[rf.i1]);
	}
	setVec2(rf.sideNormal1, rf.normal.y, -rf.normal.x);
	setVec2(rf.sideNormal2, -rf.sideNormal1.x, -rf.sideNormal1.y);
	rf.sideOffset1 = dotVec2(rf.sideNormal1, rf.v1);
	rf.sideOffset2 = dotVec2(rf.sideNormal2, rf.v2);
	clipPoints1[0].recycle();
	clipPoints1[1].recycle();
	clipPoints2[0].recycle();
	clipPoints2[1].recycle();
	if (clipSegmentToLine(clipPoints1, ie, rf.sideNormal1, rf.sideOffset1, rf.i1) < SettingsInternal.maxManifoldPoints) return;
	if (clipSegmentToLine(clipPoints2, clipPoints1, rf.sideNormal2, rf.sideOffset2, rf.i2) < SettingsInternal.maxManifoldPoints) return;
	if (primaryAxis.type == EPAxisType.e_edgeA) {
		copyVec2(manifold.localNormal, rf.normal);
		copyVec2(manifold.localPoint, rf.v1);
	} else {
		copyVec2(manifold.localNormal, polygonB.m_normals[rf.i1]);
		copyVec2(manifold.localPoint, polygonB.m_vertices[rf.i1]);
	}
	var pointCount = 0;
	for (var i = 0; i < SettingsInternal.maxManifoldPoints; ++i) if (dotVec2(rf.normal, clipPoints2[i].v) - dotVec2(rf.normal, rf.v1) <= radius) {
		var cp = manifold.points[pointCount];
		if (primaryAxis.type == EPAxisType.e_edgeA) {
			detransformVec2(cp.localPoint, xf, clipPoints2[i].v);
			cp.id.set(clipPoints2[i].id);
		} else {
			copyVec2(cp.localPoint, clipPoints2[i].v);
			cp.id.set(clipPoints2[i].id);
			cp.id.swapFeatures();
		}
		++pointCount;
	}
	manifold.pointCount = pointCount;
};
(function() {
	function DataDriver2(key, listener) {
		this._refMap = {};
		this._map = {};
		this._xmap = {};
		this._data = [];
		this._entered = [];
		this._exited = [];
		this._key = key;
		this._listener = listener;
	}
	DataDriver2.prototype.update = function(data) {
		if (!Array.isArray(data)) throw "Invalid data: " + data;
		this._entered.length = 0;
		this._exited.length = 0;
		this._data.length = data.length;
		for (var i = 0; i < data.length; i++) {
			if (typeof data[i] !== "object" || data[i] === null) continue;
			var d2 = data[i];
			var id = this._key(d2);
			if (!this._map[id]) this._entered.push(d2);
			else delete this._map[id];
			this._data[i] = d2;
			this._xmap[id] = d2;
		}
		for (var id in this._map) {
			this._exited.push(this._map[id]);
			delete this._map[id];
		}
		var temp3 = this._map;
		this._map = this._xmap;
		this._xmap = temp3;
		for (var i = 0; i < this._exited.length; i++) {
			var d2 = this._exited[i];
			var key = this._key(d2);
			var ref = this._refMap[key];
			this._listener.exit(d2, ref);
			delete this._refMap[key];
		}
		for (var i = 0; i < this._entered.length; i++) {
			var d2 = this._entered[i];
			var key = this._key(d2);
			var ref = this._listener.enter(d2);
			if (ref) this._refMap[key] = ref;
		}
		for (var i = 0; i < this._data.length; i++) {
			if (typeof data[i] !== "object" || data[i] === null) continue;
			var d2 = this._data[i];
			var key = this._key(d2);
			var ref = this._refMap[key];
			this._listener.update(d2, ref);
		}
		this._entered.length = 0;
		this._exited.length = 0;
		this._data.length = 0;
	};
	DataDriver2.prototype.ref = function(d2) {
		return this._refMap[this._key(d2)];
	};
	return DataDriver2;
})();
// src/core/materials.ts
const m = (id, name, density, friction, restitution, toughness, color, texture, sound, magnetic = false) => ({
	id,
	name,
	density,
	friction,
	restitution,
	toughness,
	color,
	texture,
	sound,
	magnetic
});
const BUILTIN_MATERIALS = [
	m("wood", "木材", 650, .45, .3, 25e3, "#c99a5b", "wood", {
		freq: 240,
		decay: .09,
		noise: .35,
		partials: [1, 2.6]
	}),
	m("steel", "钢铁", 7850, .4, .35, 0, "#8b98a5", "metal", {
		freq: 880,
		decay: .5,
		noise: .05,
		partials: [
			1,
			2.76,
			5.4
		]
	}, true),
	m("aluminum", "铝合金", 2700, .35, .3, 0, "#c3cbd2", "metal", {
		freq: 1250,
		decay: .32,
		noise: .05,
		partials: [1, 2.76]
	}),
	m("rubber", "橡胶", 1150, 1, .75, 0, "#3f4247", "rubber", {
		freq: 90,
		decay: .07,
		noise: .15,
		partials: [1]
	}),
	m("plastic", "塑料", 1050, .35, .45, 4e4, "#e0685a", "plastic", {
		freq: 520,
		decay: .06,
		noise: .25,
		partials: [1, 2.1]
	}),
	m("glass", "玻璃", 2500, .25, .2, 900, "#9fd4d6", "glass", {
		freq: 2100,
		decay: .35,
		noise: .05,
		partials: [
			1,
			2.3,
			4.2
		]
	}),
	m("stone", "石头", 2600, .6, .15, 18e3, "#8f8a80", "stone", {
		freq: 170,
		decay: .05,
		noise: .7,
		partials: [1, 1.7]
	}),
	m("ice", "冰", 917, .03, .15, 2200, "#c4e4f2", "ice", {
		freq: 1500,
		decay: .1,
		noise: .3,
		partials: [1, 2.5]
	}),
	m("foam", "泡沫", 40, .6, .25, 0, "#f0e3b2", "foam", {
		freq: 110,
		decay: .03,
		noise: .6,
		partials: [1]
	}),
	m("concrete", "混凝土", 2400, .7, .1, 12e3, "#a9a9a4", "concrete", {
		freq: 130,
		decay: .05,
		noise: .8,
		partials: [1]
	})
];
const custom = /* @__PURE__ */ new Map();
const material = (id) => BUILTIN_MATERIALS.find((x) => x.id === id) ?? custom.get(id) ?? BUILTIN_MATERIALS[0];
// node_modules/poly-decomp-es/dist/poly-decomp-es.js
/**
* Checks if two line segments intersects.
* @param p1 The start vertex of the first line segment.
* @param p2 The end vertex of the first line segment.
* @param q1 The start vertex of the second line segment.
* @param q2 The end vertex of the second line segment.
* @return True if the two line segments intersect
*/
function lineSegmentsIntersect(p1, p2, q1, q2) {
	const dx = p2[0] - p1[0];
	const dy = p2[1] - p1[1];
	const da = q2[0] - q1[0];
	const db = q2[1] - q1[1];
	if (da * dy - db * dx === 0) return false;
	const s = (dx * (q1[1] - p1[1]) + dy * (p1[0] - q1[0])) / (da * dy - db * dx);
	const t = (da * (p1[1] - q1[1]) + db * (q1[0] - p1[0])) / (db * dx - da * dy);
	return s >= 0 && s <= 1 && t >= 0 && t <= 1;
}
/**
* Get the area of a triangle spanned by the three given points. Note that the area will be negative if the points are not given in counter-clockwise order.
* @param a point 1
* @param b point 2
* @param c point 3
* @return the area of a triangle spanned by the three given points
*/
function triangleArea(a, b, c) {
	return (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
}
function isLeft(a, b, c) {
	return triangleArea(a, b, c) > 0;
}
function isLeftOn(a, b, c) {
	return triangleArea(a, b, c) >= 0;
}
function isRight(a, b, c) {
	return triangleArea(a, b, c) < 0;
}
function isRightOn(a, b, c) {
	return triangleArea(a, b, c) <= 0;
}
function sqdist(a, b) {
	const dx = b[0] - a[0];
	const dy = b[1] - a[1];
	return dx * dx + dy * dy;
}
/**
* Get a vertex at position i. It does not matter if i is out of bounds, this function will just cycle.
* @param i vertex position
* @return vertex at position i
*/
function polygonAt(polygon, i) {
	const s = polygon.length;
	return polygon[i < 0 ? i % s + s : i % s];
}
/**
* Append points "from" to "to" -1 from an other polygon "poly" onto this one.
* @param polygon the polygon to append to
* @param poly The polygon to get points from.
* @param from The vertex index in "poly".
* @param to The end vertex index in "poly". Note that this vertex is NOT included when appending.
*/
function polygonAppend(polygon, poly, from, to) {
	for (let i = from; i < to; i++) polygon.push(poly[i]);
}
/**
* Check if a point in the polygon is a reflex point
* @param i the point in the polygon to check
* @return whether the given point in the polygon is a reflex point
*/
function polygonIsReflex(polygon, i) {
	return isRight(polygonAt(polygon, i - 1), polygonAt(polygon, i), polygonAt(polygon, i + 1));
}
/**
* Check if two vertices in the polygon can see each other
* @param a vertex index 1
* @param b vertex index 2
* @return if two vertices in the polygon can see each other
*/
function polygonCanSee2(polygon, a, b) {
	for (let i = 0; i !== polygon.length; ++i) {
		if (i === a || i === b || (i + 1) % polygon.length === a || (i + 1) % polygon.length === b) continue;
		if (lineSegmentsIntersect(polygonAt(polygon, a), polygonAt(polygon, b), polygonAt(polygon, i), polygonAt(polygon, i + 1))) return false;
	}
	return true;
}
function getIntersectionPoint(p1, p2, q1, q2, delta) {
	if (delta === void 0) delta = 0;
	const a1 = p2[1] - p1[1];
	const b1 = p1[0] - p2[0];
	const c1 = a1 * p1[0] + b1 * p1[1];
	const a2 = q2[1] - q1[1];
	const b2 = q1[0] - q2[0];
	const c2 = a2 * q1[0] + b2 * q1[1];
	const det = a1 * b2 - a2 * b1;
	if (!scalarsEqual(det, 0, delta)) return [(b2 * c1 - b1 * c2) / det, (a1 * c2 - a2 * c1) / det];
	else return [0, 0];
}
/**
* Quickly decompose the Polygon into convex sub-polygons.
* @param polygon the polygon to decompose
* @param result
* @param reflexVertices
* @param steinerPoints
* @param delta
* @param maxlevel
* @param level
* @return the decomposed sub-polygons
*/
function quickDecomp(polygon, result, reflexVertices, steinerPoints, delta, maxlevel, level) {
	if (result === void 0) result = [];
	if (reflexVertices === void 0) reflexVertices = [];
	if (steinerPoints === void 0) steinerPoints = [];
	if (delta === void 0) delta = 25;
	if (maxlevel === void 0) maxlevel = 100;
	if (level === void 0) level = 0;
	let upperInt = [0, 0];
	let lowerInt = [0, 0];
	let p = [0, 0];
	let upperDist = 0;
	let lowerDist = 0;
	let d = 0;
	let closestDist = 0;
	let upperIndex = 0;
	let lowerIndex = 0;
	let closestIndex = 0;
	const lowerPoly = [];
	const upperPoly = [];
	const poly = polygon;
	const v = polygon;
	if (v.length < 3) return result;
	level++;
	if (level > maxlevel) {
		console.warn("quickDecomp: max level (" + maxlevel + ") reached.");
		return result;
	}
	for (let i = 0; i < polygon.length; ++i) if (polygonIsReflex(poly, i)) {
		reflexVertices.push(poly[i]);
		upperDist = lowerDist = Number.MAX_VALUE;
		for (let j = 0; j < polygon.length; ++j) {
			if (isLeft(polygonAt(poly, i - 1), polygonAt(poly, i), polygonAt(poly, j)) && isRightOn(polygonAt(poly, i - 1), polygonAt(poly, i), polygonAt(poly, j - 1))) {
				p = getIntersectionPoint(polygonAt(poly, i - 1), polygonAt(poly, i), polygonAt(poly, j), polygonAt(poly, j - 1));
				if (isRight(polygonAt(poly, i + 1), polygonAt(poly, i), p)) {
					d = sqdist(poly[i], p);
					if (d < lowerDist) {
						lowerDist = d;
						lowerInt = p;
						lowerIndex = j;
					}
				}
			}
			if (isLeft(polygonAt(poly, i + 1), polygonAt(poly, i), polygonAt(poly, j + 1)) && isRightOn(polygonAt(poly, i + 1), polygonAt(poly, i), polygonAt(poly, j))) {
				p = getIntersectionPoint(polygonAt(poly, i + 1), polygonAt(poly, i), polygonAt(poly, j), polygonAt(poly, j + 1));
				if (isLeft(polygonAt(poly, i - 1), polygonAt(poly, i), p)) {
					d = sqdist(poly[i], p);
					if (d < upperDist) {
						upperDist = d;
						upperInt = p;
						upperIndex = j;
					}
				}
			}
		}
		if (lowerIndex === (upperIndex + 1) % polygon.length) {
			p[0] = (lowerInt[0] + upperInt[0]) / 2;
			p[1] = (lowerInt[1] + upperInt[1]) / 2;
			steinerPoints.push(p);
			if (i < upperIndex) {
				polygonAppend(lowerPoly, poly, i, upperIndex + 1);
				lowerPoly.push(p);
				upperPoly.push(p);
				if (lowerIndex !== 0) polygonAppend(upperPoly, poly, lowerIndex, poly.length);
				polygonAppend(upperPoly, poly, 0, i + 1);
			} else {
				if (i !== 0) polygonAppend(lowerPoly, poly, i, poly.length);
				polygonAppend(lowerPoly, poly, 0, upperIndex + 1);
				lowerPoly.push(p);
				upperPoly.push(p);
				polygonAppend(upperPoly, poly, lowerIndex, i + 1);
			}
		} else {
			if (lowerIndex > upperIndex) upperIndex += polygon.length;
			closestDist = Number.MAX_VALUE;
			if (upperIndex < lowerIndex) return result;
			for (let j = lowerIndex; j <= upperIndex; ++j) if (isLeftOn(polygonAt(poly, i - 1), polygonAt(poly, i), polygonAt(poly, j)) && isRightOn(polygonAt(poly, i + 1), polygonAt(poly, i), polygonAt(poly, j))) {
				d = sqdist(polygonAt(poly, i), polygonAt(poly, j));
				if (d < closestDist && polygonCanSee2(poly, i, j)) {
					closestDist = d;
					closestIndex = j % polygon.length;
				}
			}
			if (i < closestIndex) {
				polygonAppend(lowerPoly, poly, i, closestIndex + 1);
				if (closestIndex !== 0) polygonAppend(upperPoly, poly, closestIndex, v.length);
				polygonAppend(upperPoly, poly, 0, i + 1);
			} else {
				if (i !== 0) polygonAppend(lowerPoly, poly, i, v.length);
				polygonAppend(lowerPoly, poly, 0, closestIndex + 1);
				polygonAppend(upperPoly, poly, closestIndex, i + 1);
			}
		}
		if (lowerPoly.length < upperPoly.length) {
			quickDecomp(lowerPoly, result, reflexVertices, steinerPoints, delta, maxlevel, level);
			quickDecomp(upperPoly, result, reflexVertices, steinerPoints, delta, maxlevel, level);
		} else {
			quickDecomp(upperPoly, result, reflexVertices, steinerPoints, delta, maxlevel, level);
			quickDecomp(lowerPoly, result, reflexVertices, steinerPoints, delta, maxlevel, level);
		}
		return result;
	}
	result.push(polygon);
	return result;
}
/**
* Check if two scalars are equal
* @param a scalar a
* @param b scalar b
* @param precision the precision for the equality check
* @return whether the two scalars are equal with the given precision
*/
function scalarsEqual(a, b, precision) {
	if (precision === void 0) precision = 0;
	precision = precision || 0;
	return Math.abs(a - b) <= precision;
}
// src/core/geometry/poly.ts
const area = (p) => {
	let s = 0;
	for (let i = 0, n = p.length; i < n; i++) {
		const a = p[i], b = p[(i + 1) % n];
		s += a.x * b.y - b.x * a.y;
	}
	return s / 2;
};
function centroid(p) {
	let s = 0, x = 0, y = 0;
	const o = p[0];
	for (let i = 0, n = p.length; i < n; i++) {
		const ax = p[i].x - o.x, ay = p[i].y - o.y, b = p[(i + 1) % n], bx = b.x - o.x, by = b.y - o.y;
		const c = ax * by - bx * ay;
		s += c;
		x += (ax + bx) * c;
		y += (ay + by) * c;
	}
	return Math.abs(s) < 1e-12 ? {
		x: p.reduce((q, v) => q + v.x, 0) / p.length,
		y: p.reduce((q, v) => q + v.y, 0) / p.length
	} : {
		x: o.x + x / (3 * s),
		y: o.y + y / (3 * s)
	};
}
const ccw = (p) => area(p) < 0 ? [...p].reverse() : p;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function pointInPoly(p, poly) {
	let c = false;
	for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
		const a = poly[i], b = poly[j];
		if (a.y > p.y !== b.y > p.y && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) c = !c;
	}
	return c;
}
function clean(p, eps = .001) {
	const q = p.filter((v, i) => dist(v, p[(i + 1) % p.length]) > eps);
	return q.filter((v, i) => {
		const a = q[(i + q.length - 1) % q.length], b = q[(i + 1) % q.length];
		return Math.abs((v.x - a.x) * (b.y - a.y) - (v.y - a.y) * (b.x - a.x)) > 1e-7;
	});
}
const isConvex = (p) => {
	for (let i = 0, n = p.length; i < n; i++) {
		const a = p[i], b = p[(i + 1) % n], c = p[(i + 2) % n];
		if ((b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x) < -1e-9) return false;
	}
	return true;
};
/** 凹多边形分解为顶点数 ≤ max 的凸块 */
function decompose(poly, max = 8) {
	const p = clean(ccw(poly));
	if (p.length < 3) return [];
	let parts;
	if (isConvex(p)) parts = [p];
	else parts = quickDecomp(p.map((v) => [v.x, v.y])).map((q) => ccw(q.map(([x, y]) => ({
		x,
		y
	}))));
	const out = [];
	for (let q of parts) {
		q = clean(q);
		while (q.length > max) {
			out.push(q.slice(0, max));
			q = [q[0], ...q.slice(max - 1)];
		}
		if (q.length >= 3) out.push(q);
	}
	return out.filter((q) => Math.abs(area(q)) > 1e-7);
}
/** 用半平面 (p-o)·n <= 0 裁剪凸多边形 */
function clipHalf(poly, o, n) {
	const r = [];
	for (let i = 0; i < poly.length; i++) {
		const a = poly[i], b = poly[(i + 1) % poly.length];
		const da = (a.x - o.x) * n.x + (a.y - o.y) * n.y, db = (b.x - o.x) * n.x + (b.y - o.y) * n.y;
		if (da <= 0) r.push(a);
		if (da < 0 && db > 0 || da > 0 && db < 0) {
			const t = da / (da - db);
			r.push({
				x: a.x + (b.x - a.x) * t,
				y: a.y + (b.y - a.y) * t
			});
		}
	}
	return r;
}
/** 围绕冲击点的 Voronoi 碎裂 */
function shatter(poly, hit, n, rnd) {
	const xs = poly.map((p) => p.x), ys = poly.map((p) => p.y);
	const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), d = Math.hypot(x1 - x0, y1 - y0);
	const seeds = [];
	for (let g = 0; seeds.length < n && g < n * 30; g++) {
		const q = seeds.length < n * .55 ? {
			x: hit.x + (rnd() - .5) * d * .5,
			y: hit.y + (rnd() - .5) * d * .5
		} : {
			x: x0 + rnd() * (x1 - x0),
			y: y0 + rnd() * (y1 - y0)
		};
		if (pointInPoly(q, poly)) seeds.push(q);
	}
	const out = [];
	for (const s of seeds) {
		let c = poly;
		for (const t of seeds) if (t !== s) {
			c = clipHalf(c, {
				x: (s.x + t.x) / 2,
				y: (s.y + t.y) / 2
			}, {
				x: t.x - s.x,
				y: t.y - s.y
			});
			if (c.length < 3) break;
		}
		c = clean(c, .004);
		if (c.length >= 3 && Math.abs(area(c)) > 2e-4) out.push(c);
	}
	return out;
}
// src/core/geometry/gear.ts
function gearGeo(m, z, alpha) {
	const rp = m * z / 2;
	return {
		rp,
		rb: rp * Math.cos(alpha),
		ra: rp + m,
		rf: Math.max(rp - 1.25 * m, rp * .3),
		pitch: Math.PI * m
	};
}
const inv = (a) => Math.tan(a) - a;
/** 单齿轮廓（局部坐标，逆时针），由齿根到齿顶再回到齿根 */
function tooth(m, z, alpha, steps = 5, backlash = .03) {
	const g = gearGeo(m, z, alpha);
	const half = Math.PI / (2 * z) - backlash * m / (2 * g.rp);
	const angAt = (r) => r <= g.rb ? half + inv(alpha) : half + inv(alpha) - inv(Math.acos(g.rb / r));
	const r0 = Math.max(g.rb, g.rf);
	const right = [];
	const add = (r, a) => right.push({
		x: r * Math.cos(a),
		y: r * Math.sin(a)
	});
	if (g.rf < g.rb) add(g.rf, -angAt(g.rb));
	for (let i = 0; i <= steps; i++) {
		const r = r0 + (g.ra - r0) * i / steps;
		add(r, -Math.max(angAt(r), .002));
	}
	const left = right.map((p) => ({
		x: p.x,
		y: -p.y
	})).reverse();
	return [...right, ...left];
}
function gearOutline(m, z, alpha) {
	const t = tooth(m, z, alpha, 5), out = [];
	for (let i = 0; i < z; i++) {
		const a = 2 * Math.PI * i / z, c = Math.cos(a), s = Math.sin(a);
		for (const p of t) out.push({
			x: c * p.x - s * p.y,
			y: s * p.x + c * p.y
		});
	}
	return out;
}
/** 齿条：节线位于 y=0，齿朝 +y，局部原点在中心 */
function rackTeeth(m, z, alpha, backlash = .03) {
	const p = Math.PI * m, t = Math.tan(alpha), w = p / 2 - backlash * m, out = [];
	for (let i = 0; i < z; i++) {
		const cx = (i - (z - 1) / 2) * p;
		out.push([
			{
				x: cx - w / 2 - 1.25 * m * t,
				y: -1.25 * m
			},
			{
				x: cx + w / 2 + 1.25 * m * t,
				y: -1.25 * m
			},
			{
				x: cx + w / 2 - m * t,
				y: m
			},
			{
				x: cx - w / 2 + m * t,
				y: m
			}
		]);
	}
	return out;
}
const rackBase = (m, z) => ({
	w: Math.PI * m * z,
	h: 2 * m,
	cy: -2.25 * m
});
function rackOutline(m, z, alpha) {
	const b = rackBase(m, z), out = [];
	out.push({
		x: b.w / 2,
		y: b.cy + b.h / 2
	});
	for (const t of rackTeeth(m, z, alpha).reverse()) out.push(t[1], t[2], t[3], t[0]);
	out.push({
		x: -b.w / 2,
		y: b.cy + b.h / 2
	}, {
		x: -b.w / 2,
		y: b.cy - b.h / 2
	}, {
		x: b.w / 2,
		y: b.cy - b.h / 2
	});
	return out;
}
// src/core/geometry/shape.ts
const circlePts = (rx, ry = rx, n = 36) => Array.from({ length: n }, (_, i) => ({
	x: rx * Math.cos(2 * Math.PI * i / n),
	y: ry * Math.sin(2 * Math.PI * i / n)
}));
const cache = /* @__PURE__ */ new WeakMap();
/** 任意形状的外轮廓（局部坐标） */
function outline(s) {
	let r = cache.get(s);
	if (r) return r;
	switch (s.kind) {
		case "circle":
			r = circlePts(s.r);
			break;
		case "ellipse":
			r = circlePts(s.rx, s.ry);
			break;
		case "box":
			r = [
				{
					x: -s.w / 2,
					y: -s.h / 2
				},
				{
					x: s.w / 2,
					y: -s.h / 2
				},
				{
					x: s.w / 2,
					y: s.h / 2
				},
				{
					x: -s.w / 2,
					y: s.h / 2
				}
			];
			break;
		case "poly":
			r = s.pts;
			break;
		case "path":
			r = strokeOutline(s.pts, s.thick);
			break;
		case "gear":
			r = gearOutline(s.module, s.teeth, s.pressure);
			break;
		case "rack": r = rackOutline(s.module, s.teeth, s.pressure);
	}
	cache.set(s, r);
	return r;
}
/** 折线按厚度外扩为轮廓 */
function strokeOutline(p, t) {
	const L = [], R = [], h = t / 2;
	for (let i = 0; i < p.length; i++) {
		const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
		const l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l;
		L.push({
			x: p[i].x + nx * h,
			y: p[i].y + ny * h
		});
		R.push({
			x: p[i].x - nx * h,
			y: p[i].y - ny * h
		});
	}
	return [...R, ...L.reverse()];
}
function shapeArea(s) {
	switch (s.kind) {
		case "circle": return Math.PI * s.r * s.r;
		case "ellipse": return Math.PI * s.rx * s.ry;
		case "box": return s.w * s.h;
		case "path": {
			let l = 0;
			for (let i = 1; i < s.pts.length; i++) l += Math.hypot(s.pts[i].x - s.pts[i - 1].x, s.pts[i].y - s.pts[i - 1].y);
			return l * s.thick;
		}
		default: return Math.abs(area(outline(s)));
	}
}
// src/core/sim/polyutil.ts
/** 开放曲线 → 首尾相接的凸四边形，拐角处共享斜接边以避免缝隙 */
function strokeSafe(p, t) {
	const h = t / 2, L = [], R = [], out = [];
	for (let i = 0; i < p.length; i++) {
		const a = p[Math.max(0, i - 1)], b = p[i], c = p[Math.min(p.length - 1, i + 1)];
		const d1 = norm(b.x - a.x, b.y - a.y), d2 = norm(c.x - b.x, c.y - b.y), u = i === 0 ? d2 : i === p.length - 1 ? d1 : d1;
		const v = i === 0 ? d2 : i === p.length - 1 ? d1 : d2;
		let nx = -(u.y + v.y), ny = u.x + v.x;
		const l = Math.hypot(nx, ny) || 1;
		nx /= l;
		ny /= l;
		const k = h / Math.max(.5, nx * -u.y + ny * u.x);
		L.push({
			x: b.x + nx * k,
			y: b.y + ny * k
		});
		R.push({
			x: b.x - nx * k,
			y: b.y - ny * k
		});
	}
	for (let i = 1; i < p.length; i++) if (Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y) > .001) out.push([
		R[i - 1],
		R[i],
		L[i],
		L[i - 1]
	]);
	return out;
}
const norm = (x, y) => {
	const l = Math.hypot(x, y) || 1;
	return {
		x: x / l,
		y: y / l
	};
};
// src/core/sim/joints.ts
/** 在 Box2D 速度约束求解器内部实现的自定义约束（与其他约束一起迭代，因此力和反作用力自洽）。 */
const rotv = (a, x, y) => {
	const c = Math.cos(a), s = Math.sin(a);
	return [c * x - s * y, s * x + c * y];
};
/** 液压缸：两端铰接，沿轴向做限速、限力的长度伺服 */
var LinearActuator = class extends Joint {
	la;
	lb;
	speed;
	force;
	target;
	load = 0;
	constructor(o, a, b) {
		super({ collideConnected: o.collideConnected ?? false }, a, b);
		const t = this;
		t.m_type = "lab-actuator";
		this.la = o.la;
		this.lb = o.lb;
		this.speed = o.speed;
		this.force = o.force;
		this.target = o.target;
		t.imp = 0;
	}
	_reset() {}
	getAnchorA() {
		return this.m_bodyA.getWorldPoint(this.la);
	}
	getAnchorB() {
		return this.m_bodyB.getWorldPoint(this.lb);
	}
	getReactionForce(inv) {
		const t = this;
		return new Vec2((t.ux || 0) * t.imp * inv, (t.uy || 0) * t.imp * inv);
	}
	getReactionTorque() {
		return 0;
	}
	length() {
		const a = this.getAnchorA(), b = this.getAnchorB();
		return Math.hypot(b.x - a.x, b.y - a.y);
	}
	initVelocityConstraints(step) {
		const t = this, A = t.m_bodyA, B = t.m_bodyB, pa = A.c_position, pb = B.c_position, ca = A.m_sweep.localCenter, cb = B.m_sweep.localCenter;
		[t.ax, t.ay] = rotv(pa.a, this.la.x - ca.x, this.la.y - ca.y);
		[t.bx, t.by] = rotv(pb.a, this.lb.x - cb.x, this.lb.y - cb.y);
		let ux = pb.c.x + t.bx - pa.c.x - t.ax, uy = pb.c.y + t.by - pa.c.y - t.ay;
		const L = Math.hypot(ux, uy);
		if (L < 1e-4) {
			t.mass = 0;
			t.imp = 0;
			t.ux = t.uy = 0;
			return;
		}
		ux /= L;
		uy /= L;
		t.ux = ux;
		t.uy = uy;
		t.crA = t.ax * uy - t.ay * ux;
		t.crB = t.bx * uy - t.by * ux;
		const k = A.m_invMass + B.m_invMass + A.m_invI * t.crA ** 2 + B.m_invI * t.crB ** 2;
		t.mass = k > 0 ? 1 / k : 0;
		t.v = Math.max(-this.speed, Math.min(this.speed, (this.target - L) * .2 * step.inv_dt));
		t.max = this.force * step.dt;
		if (step.warmStarting) {
			t.imp = Math.max(-t.max, Math.min(t.max, t.imp * step.dtRatio));
			this.apply(t.imp);
		} else t.imp = 0;
	}
	apply(p) {
		const t = this, A = t.m_bodyA, B = t.m_bodyB, va = A.c_velocity, vb = B.c_velocity;
		va.v.x -= A.m_invMass * p * t.ux;
		va.v.y -= A.m_invMass * p * t.uy;
		va.w -= A.m_invI * p * t.crA;
		vb.v.x += B.m_invMass * p * t.ux;
		vb.v.y += B.m_invMass * p * t.uy;
		vb.w += B.m_invI * p * t.crB;
	}
	solveVelocityConstraints() {
		const t = this;
		if (!t.mass) return;
		const va = t.m_bodyA.c_velocity, vb = t.m_bodyB.c_velocity;
		const cd = t.ux * (vb.v.x - vb.w * t.by - va.v.x + va.w * t.ay) + t.uy * (vb.v.y + vb.w * t.bx - va.v.y - va.w * t.ax) - t.v;
		const old = t.imp;
		t.imp = Math.max(-t.max, Math.min(t.max, old - t.mass * cd));
		this.apply(t.imp - old);
	}
	solvePositionConstraints() {
		return true;
	}
};
/**
* 转角耦合约束：θ2 = f(θ1)，θ 均为各自铰链的相对转角。
* 皮带：f = k·θ1（超过打滑力矩时打滑）；万向节：tanθ2 = tanθ1·cosβ 的真实不等速关系。
*/
var AngleCoupling = class extends Joint {
	f;
	df;
	maxTorque;
	j1;
	j2;
	offset;
	constructor(o, j1, j2) {
		super({ collideConnected: true }, j1.getBodyB(), j2.getBodyB());
		const t = this;
		t.m_type = "lab-coupling";
		t.C = j1.getBodyA();
		t.D = j2.getBodyA();
		this.f = o.f;
		this.df = o.df;
		this.maxTorque = o.maxTorque;
		this.j1 = j1;
		this.j2 = j2;
		t.imp = 0;
		this.offset = j2.getJointAngle() - o.f(j1.getJointAngle());
	}
	_reset() {}
	getAnchorA() {
		return this.m_bodyA.getPosition();
	}
	getAnchorB() {
		return this.m_bodyB.getPosition();
	}
	getReactionForce() {
		return new Vec2(0, 0);
	}
	getReactionTorque(inv) {
		return this.imp * inv;
	}
	initVelocityConstraints(step) {
		const t = this, a = t.m_bodyA, b = t.m_bodyB, c = t.C, d = t.D;
		const th1 = a.c_position.a - (c.c_position?.a ?? c.getAngle()) - this.j1.m_referenceAngle, th2 = b.c_position.a - (d.c_position?.a ?? d.getAngle()) - this.j2.m_referenceAngle;
		t.k = this.df(th1);
		t.max = this.maxTorque * step.dt;
		if (Math.abs(t.imp) >= t.max * .999 && t.max > 0) this.offset = th2 - this.f(th1);
		const err = th2 - this.f(th1) - this.offset;
		t.bias = Math.max(-4, Math.min(4, err * .15 * step.inv_dt));
		const K = b.m_invI + d.m_invI + t.k * t.k * (a.m_invI + c.m_invI);
		t.mass = K > 0 ? 1 / K : 0;
		if (step.warmStarting) {
			t.imp *= step.dtRatio;
			this.apply(t.imp);
		} else t.imp = 0;
	}
	apply(p) {
		const t = this;
		t.m_bodyB.c_velocity.w += t.m_bodyB.m_invI * p;
		if (t.D.m_invI) t.D.c_velocity.w -= t.D.m_invI * p;
		t.m_bodyA.c_velocity.w -= t.k * t.m_bodyA.m_invI * p;
		if (t.C.m_invI) t.C.c_velocity.w += t.k * t.C.m_invI * p;
	}
	solveVelocityConstraints() {
		const t = this, w = (b) => b.m_invI ? b.c_velocity.w : b.getAngularVelocity();
		const cd = w(t.m_bodyB) - w(t.D) - t.k * (w(t.m_bodyA) - w(t.C)) + t.bias;
		const old = t.imp;
		t.imp = Math.max(-t.max, Math.min(t.max, old - t.mass * cd));
		this.apply(t.imp - old);
	}
	solvePositionConstraints() {
		return true;
	}
};
/** 万向节输出角：连续展开的 atan2(sinθ·cosβ, cosθ) */
const cardanF = (beta) => (a) => {
	const q = Math.atan2(Math.sin(a) * Math.cos(beta), Math.cos(a));
	return q + 2 * Math.PI * Math.round((a - q) / (2 * Math.PI));
};
const cardanDf = (beta) => (a) => {
	const c = Math.cos(beta), s = Math.sin(a), k = Math.cos(a);
	return c / (k * k + c * c * s * s);
};
// src/core/logic/core.ts
const hi = (v) => v > .5;
var LogicCore = class {
	types;
	nodes = [];
	map = /* @__PURE__ */ new Map();
	keys = /* @__PURE__ */ new Set();
	ui = /* @__PURE__ */ new Map();
	/** 示波器采样：节点 → [t, ch1..ch4] 环形缓冲增量 */
	scope = {};
	constructor(types) {
		this.types = types;
	}
	/** 节点被删除时释放它占用的东西 */
	drop(_) {}
	/** 读取节点图。已有节点保留内部状态，因此可以在运行中修改 */
	load() {
		const old = this.map;
		this.map = /* @__PURE__ */ new Map();
		const { nodes, wires } = this.graph();
		for (const n of nodes) {
			const T = this.types[n.type];
			if (!T) continue;
			const o = old.get(n.id);
			this.map.set(n.id, {
				n,
				out: o?.out ?? T.outs.map(() => 0),
				st: o?.st ?? {},
				ins: T.ins.map(() => null)
			});
		}
		for (const w of wires) {
			const a = this.map.get(w.from), b = this.map.get(w.to);
			if (a && b && w.tp < b.ins.length) b.ins[w.tp] = {
				r: a,
				p: w.fp
			};
		}
		for (const [id, r] of old) if (!this.map.has(id)) this.drop(r);
		const seen = /* @__PURE__ */ new Set(), out = [], act = /* @__PURE__ */ new Set();
		const visit = (r) => {
			if (seen.has(r) || act.has(r)) return;
			act.add(r);
			r.ins.forEach((i) => i && visit(i.r));
			act.delete(r);
			seen.add(r);
			out.push(r);
		};
		for (const r of this.map.values()) visit(r);
		this.nodes = out;
	}
	values() {
		const o = {};
		for (const r of this.nodes) o[r.n.id] = r.out.length ? r.out : r.ins.map((i) => i ? i.r.out[i.p] : 0);
		return o;
	}
	run(dt, t, steps) {
		for (const r of this.nodes) {
			const I = (i, d = 0) => {
				const q = r.ins[i];
				return q ? q.r.out[q.p] : d;
			}, wired = (i) => !!r.ins[i], o = r.out;
			if (!this.signal(r, I, wired, dt, t, steps)) this.io(r, I, wired, dt);
			for (let i = 0; i < o.length; i++) if (!Number.isFinite(o[i])) o[i] = 0;
		}
	}
	/** 与物理世界无关的节点。不认识的类型返回 false */
	signal(r, I, wired, dt, t, steps) {
		const p = r.n.p, s = r.st, o = r.out;
		switch (r.n.type) {
			case "const":
				o[0] = +p.v || 0;
				break;
			case "slider":
				o[0] = this.ui.get(r.n.id) ?? (+p.v || 0);
				break;
			case "button":
				o[0] = this.ui.get(r.n.id) ?? (p.v ? 1 : 0) ? 1 : 0;
				break;
			case "key":
				o[0] = this.keys.has(p.key) ? 1 : 0;
				break;
			case "wave": {
				const T = 1 / (+p.f || 1), u = (t + (+p.ph || 0) * T) / T % 1;
				const k = p.kind === "square" ? u < (p.duty ?? .5) ? 1 : -1 : p.kind === "saw" ? 2 * u - 1 : p.kind === "tri" ? 1 - 4 * Math.abs(u - .5) : Math.sin(2 * Math.PI * u);
				o[0] = (+p.off || 0) + (+p.amp || 0) * k;
				break;
			}
			case "seq": {
				if (s.src !== p.pts) {
					s.src = p.pts;
					s.k = String(p.pts).split(/[,，;]/).map((q) => q.split(/[:：]/).map(Number)).filter((q) => q.length === 2 && q.every(Number.isFinite));
				}
				const K = s.k;
				if (!K.length) break;
				const T = K[K.length - 1][0], u = p.loop && T > 0 ? t % T : t;
				let i = 0;
				while (i < K.length - 1 && K[i + 1][0] <= u) i++;
				const a = K[i], c = K[i + 1];
				o[0] = !c || u <= a[0] ? a[1] : a[1] + (c[1] - a[1]) * (u - a[0]) / (c[0] - a[0]);
				break;
			}
			case "time":
				o[0] = t;
				break;
			case "and":
				o[0] = r.ins.some(Boolean) && r.ins.every((q, i) => !q || hi(I(i))) ? 1 : 0;
				break;
			case "or":
				o[0] = r.ins.some((_, i) => hi(I(i))) ? 1 : 0;
				break;
			case "not":
				o[0] = hi(I(0)) ? 0 : 1;
				break;
			case "xor":
				o[0] = hi(I(0)) !== hi(I(1)) ? 1 : 0;
				break;
			case "cmp": {
				const a = I(0), c = wired(1) ? I(1) : +p.v || 0, h = +p.hys || 0;
				const q = p.op === "<" ? a < c + (s.q ? h : -h) : p.op === "=" ? Math.abs(a - c) <= Math.max(h, 1e-6) : a > c + (s.q ? -h : h);
				s.q = q;
				o[0] = q ? 1 : 0;
				break;
			}
			case "timer": {
				const x = hi(I(0));
				if (p.mode === "pulse") {
					if (x && !s.p) s.t = 0;
					s.t = (s.t ?? 1e9) + dt;
					o[0] = s.t <= p.T ? 1 : 0;
				} else if (p.mode === "off") {
					if (x) s.t = 0;
					else s.t = (s.t ?? 1e9) + dt;
					o[0] = x || s.t < p.T ? 1 : 0;
				} else {
					s.t = x ? (s.t ?? 0) + dt : 0;
					o[0] = x && s.t >= p.T ? 1 : 0;
				}
				s.p = x;
				break;
			}
			case "counter": {
				const x = hi(I(0));
				if (hi(I(1))) s.c = 0;
				else if (x && !s.p) s.c = (s.c ?? 0) + 1;
				s.p = x;
				if (p.wrap && (s.c ?? 0) >= p.n && p.n > 0) {
					o[1] = 1;
					if (p.wrap) s.c = 0;
				} else o[1] = (s.c ?? 0) >= p.n ? 1 : 0;
				o[0] = s.c ?? 0;
				break;
			}
			case "latch":
				if (hi(I(1))) s.q = 0;
				else if (hi(I(0))) s.q = 1;
				o[0] = s.q ?? 0;
				o[1] = o[0] ? 0 : 1;
				break;
			case "pid": {
				const sp = wired(0) ? I(0) : +p.sp || 0, pv = I(1), e = sp - pv, rec = (u) => {
					if (steps % 2) return;
					const L = this.scope[r.n.id] ??= [];
					if (L.length < 4e3) L.push([
						t,
						sp,
						pv,
						u,
						e
					]);
				}, en = wired(2) ? hi(I(2)) : true, lim = +p.lim || 1e9;
				if (!en) {
					s.i = 0;
					s.d = 0;
					s.pv = pv;
					o[0] = 0;
					o[1] = e;
					rec(0);
					break;
				}
				const N = 150, dr = s.pv === void 0 ? 0 : -(pv - s.pv) / dt;
				s.d = (s.d ?? 0) + (dr - (s.d ?? 0)) * Math.min(1, N * dt);
				s.pv = pv;
				const u0 = p.kp * e + (s.i ?? 0) + p.kd * s.d, u = Math.max(-lim, Math.min(lim, u0));
				if (u === u0 || Math.sign(e * p.ki) !== Math.sign(u0)) s.i = (s.i ?? 0) + p.ki * e * dt;
				o[0] = u;
				o[1] = e;
				rec(u);
				break;
			}
			case "math": {
				const a = I(0), c = wired(1) ? I(1) : +p.v || 0;
				switch (p.op) {
					case "+":
						o[0] = a + c;
						break;
					case "-":
						o[0] = a - c;
						break;
					case "×":
						o[0] = a * c;
						break;
					case "÷":
						o[0] = c ? a / c : 0;
						break;
					case "min":
						o[0] = Math.min(a, c);
						break;
					case "max":
						o[0] = Math.max(a, c);
						break;
					case "abs":
						o[0] = Math.abs(a);
						break;
					case "sin":
						o[0] = Math.sin(a);
						break;
					case "clamp":
						o[0] = Math.max(-c, Math.min(c, a));
						break;
					case "mod":
						o[0] = c ? (a % c + c) % c : 0;
						break;
					case "∫":
						s.v = (s.v ?? 0) + a * dt;
						o[0] = s.v;
						break;
					case "d/dt":
						o[0] = s.v === void 0 ? 0 : (a - s.v) / dt;
						s.v = a;
				}
				break;
			}
			case "mix":
				o[0] = hi(I(0)) ? I(1, +p.a || 0) : I(2, +p.b || 0);
				break;
			case "scope":
				if (steps % 2 === 0) {
					const L = this.scope[r.n.id] ??= [];
					if (L.length < 4e3) L.push([
						t,
						I(0),
						I(1),
						I(2),
						I(3)
					]);
				}
				break;
			default: return false;
		}
		return true;
	}
};
// src/core/logic/nodes.ts
const n = (k, label, unit = "", step = .1) => ({
	k,
	label,
	type: "num",
	unit,
	step
});
const B = {
	k: "body",
	label: "物体",
	type: "body"
};
const J = {
	k: "joint",
	label: "连接件",
	type: "joint"
};
const zone = [
	n("x", "中心 x", "m"),
	n("y", "中心 y", "m"),
	n("w", "宽", "m"),
	n("h", "高", "m")
];
const ray = [
	n("lx", "安装点 x", "m"),
	n("ly", "安装点 y", "m"),
	n("dir", "方向", "°", 5),
	n("max", "量程", "m")
];
const NODE_TYPES = {
	pos: {
		name: "位置传感器",
		cat: "传感器",
		ins: [],
		outs: ["x", "y"],
		def: {},
		params: [B],
		help: "输出物体位置（米）"
	},
	vel: {
		name: "速度传感器",
		cat: "传感器",
		ins: [],
		outs: [
			"vx",
			"vy",
			"|v|"
		],
		def: {},
		params: [B],
		help: "输出速度分量与速率（m/s）"
	},
	angle: {
		name: "角度传感器",
		cat: "传感器",
		ins: [],
		outs: ["θ°", "ω°/s"],
		def: {},
		params: [B],
		help: "物体姿态角与角速度（陀螺仪）"
	},
	jangle: {
		name: "关节编码器",
		cat: "传感器",
		ins: [],
		outs: ["角度", "转速"],
		def: {},
		params: [J],
		help: "转动关节输出角度(°)与转速(rpm)，滑动关节输出位移(m)与速度(m/s)"
	},
	range: {
		name: "距离传感器",
		cat: "传感器",
		ins: [],
		outs: ["d", "命中"],
		def: {
			lx: 0,
			ly: 0,
			dir: 0,
			max: 5
		},
		params: [B, ...ray],
		help: "从安装点射出一条测距射线"
	},
	photo: {
		name: "光电传感器",
		cat: "传感器",
		ins: [],
		outs: ["遮挡"],
		def: {
			lx: 0,
			ly: 0,
			dir: -90,
			max: 3,
			filter: ""
		},
		params: [
			B,
			...ray,
			{
				k: "filter",
				label: "只响应名称或材料",
				type: "text"
			}
		],
		help: "光束被物体遮挡时输出 1"
	},
	force: {
		name: "压力传感器",
		cat: "传感器",
		ins: [],
		outs: ["N", "接触"],
		def: {},
		params: [B],
		help: "物体所受接触合力（牛）"
	},
	touch: {
		name: "碰撞传感器",
		cat: "传感器",
		ins: [],
		outs: ["接触"],
		def: {},
		params: [B, {
			k: "other",
			label: "仅与此物体",
			type: "body"
		}],
		help: "有接触时输出 1"
	},
	jforce: {
		name: "关节测力计",
		cat: "传感器",
		ins: [],
		outs: ["F", "T"],
		def: {},
		params: [J],
		help: "约束反力(N)与力矩(N·m)"
	},
	zone: {
		name: "区域传感器",
		cat: "传感器",
		ins: [],
		outs: ["有", "数量"],
		def: {
			x: 0,
			y: 1,
			w: 1,
			h: 1,
			filter: ""
		},
		params: [...zone, {
			k: "filter",
			label: "只统计名称或材料",
			type: "text"
		}],
		help: "统计区域内的动态物体"
	},
	const: {
		name: "常数",
		cat: "信号源",
		ins: [],
		outs: ["值"],
		def: { v: 1 },
		params: [n("v", "数值")],
		help: "固定数值"
	},
	slider: {
		name: "滑块",
		cat: "信号源",
		ins: [],
		outs: ["值"],
		def: {
			v: 0,
			lo: -100,
			hi: 100
		},
		params: [
			n("v", "初值"),
			n("lo", "最小"),
			n("hi", "最大")
		],
		help: "运行时可拖动调节"
	},
	button: {
		name: "开关按钮",
		cat: "信号源",
		ins: [],
		outs: ["状态"],
		def: { v: false },
		params: [{
			k: "v",
			label: "初始接通",
			type: "bool"
		}],
		help: "点击切换 0/1"
	},
	key: {
		name: "键盘按键",
		cat: "信号源",
		ins: [],
		outs: ["按下"],
		def: { key: "ArrowRight" },
		params: [{
			k: "key",
			label: "按键",
			type: "select",
			opts: [
				"ArrowLeft",
				"ArrowRight",
				"ArrowUp",
				"ArrowDown",
				"a",
				"d",
				"w",
				"s",
				"q",
				"e"
			]
		}],
		help: "按住时输出 1"
	},
	wave: {
		name: "信号发生器",
		cat: "信号源",
		ins: [],
		outs: ["值"],
		def: {
			kind: "sine",
			f: 1,
			amp: 1,
			off: 0,
			ph: 0,
			duty: .5
		},
		params: [
			{
				k: "kind",
				label: "波形",
				type: "select",
				opts: [
					"sine",
					"square",
					"tri",
					"saw"
				]
			},
			n("f", "频率", "Hz"),
			n("amp", "幅值"),
			n("off", "偏置"),
			n("ph", "相位（周期）", "", .05),
			n("duty", "占空比", "", .05)
		],
		help: "正弦、方波、三角、锯齿"
	},
	seq: {
		name: "程序给定",
		cat: "信号源",
		ins: [],
		outs: ["值"],
		def: {
			pts: "0:0, 2:1, 4:0",
			loop: true
		},
		params: [{
			k: "pts",
			label: "时间:值",
			type: "text"
		}, {
			k: "loop",
			label: "循环",
			type: "bool"
		}],
		help: "按“时间:数值”列表线性插值输出设定值，用于给伺服系统编程"
	},
	time: {
		name: "仿真时间",
		cat: "信号源",
		ins: [],
		outs: ["t"],
		def: {},
		params: [],
		help: "秒"
	},
	and: {
		name: "AND 与",
		cat: "逻辑",
		ins: [
			"a",
			"b",
			"c"
		],
		outs: ["q"],
		def: {},
		params: [],
		help: "所有已接输入为 1 时输出 1"
	},
	or: {
		name: "OR 或",
		cat: "逻辑",
		ins: [
			"a",
			"b",
			"c"
		],
		outs: ["q"],
		def: {},
		params: [],
		help: "任一输入为 1 时输出 1"
	},
	not: {
		name: "NOT 非",
		cat: "逻辑",
		ins: ["a"],
		outs: ["q"],
		def: {},
		params: [],
		help: "取反"
	},
	xor: {
		name: "XOR 异或",
		cat: "逻辑",
		ins: ["a", "b"],
		outs: ["q"],
		def: {},
		params: [],
		help: "两输入不同则输出 1"
	},
	cmp: {
		name: "比较器",
		cat: "逻辑",
		ins: ["a", "b"],
		outs: ["q"],
		def: {
			op: ">",
			v: 0,
			hys: 0
		},
		params: [
			{
				k: "op",
				label: "关系",
				type: "select",
				opts: [
					">",
					"<",
					"="
				]
			},
			n("v", "b 未接时的阈值"),
			n("hys", "回差")
		],
		help: "a 与 b 比较，支持回差"
	},
	timer: {
		name: "定时器",
		cat: "逻辑",
		ins: ["in"],
		outs: ["q"],
		def: {
			mode: "on",
			T: 1
		},
		params: [{
			k: "mode",
			label: "模式",
			type: "select",
			opts: [
				"on",
				"off",
				"pulse"
			]
		}, n("T", "时间", "s")],
		help: "on 接通延时，off 断开延时，pulse 上升沿脉冲"
	},
	counter: {
		name: "计数器",
		cat: "逻辑",
		ins: ["脉冲", "清零"],
		outs: ["数", "到"],
		def: {
			n: 5,
			wrap: false
		},
		params: [n("n", "设定值", "", 1), {
			k: "wrap",
			label: "到数后归零",
			type: "bool"
		}],
		help: "对上升沿计数"
	},
	latch: {
		name: "锁存器",
		cat: "逻辑",
		ins: ["S", "R"],
		outs: ["Q", "/Q"],
		def: {},
		params: [],
		help: "RS 锁存，复位优先"
	},
	pid: {
		name: "PID 控制器",
		cat: "逻辑",
		ins: [
			"设定",
			"反馈",
			"使能"
		],
		outs: ["u", "e"],
		def: {
			kp: 1,
			ki: 0,
			kd: 0,
			sp: 0,
			lim: 100
		},
		params: [
			n("kp", "Kp"),
			n("ki", "Ki"),
			n("kd", "Kd"),
			n("sp", "设定值（未接时）"),
			n("lim", "输出限幅")
		],
		help: "带微分滤波与抗积分饱和"
	},
	math: {
		name: "数值运算",
		cat: "逻辑",
		ins: ["a", "b"],
		outs: ["y"],
		def: {
			op: "+",
			v: 0
		},
		params: [{
			k: "op",
			label: "运算",
			type: "select",
			opts: [
				"+",
				"-",
				"×",
				"÷",
				"min",
				"max",
				"abs",
				"sin",
				"clamp",
				"mod",
				"∫",
				"d/dt"
			]
		}, n("v", "b 未接时的值")],
		help: "加减乘除、限幅、积分、微分等"
	},
	mix: {
		name: "选择器",
		cat: "逻辑",
		ins: [
			"sel",
			"a",
			"b"
		],
		outs: ["y"],
		def: {
			a: 1,
			b: 0
		},
		params: [n("a", "a 缺省"), n("b", "b 缺省")],
		help: "sel 为 1 输出 a，否则输出 b"
	},
	motor: {
		name: "电机驱动",
		cat: "执行器",
		ins: ["给定", "使能"],
		outs: [],
		def: {
			mode: "speed",
			gain: 1,
			free: false
		},
		params: [
			J,
			{
				k: "mode",
				label: "模式",
				type: "select",
				opts: ["speed", "torque"]
			},
			n("gain", "增益")
		],
		help: "转速(rpm，逆时针为正)或力矩(N·m)给定；滑动关节为 m/s"
	},
	dcmotor: {
		name: "直流电机",
		cat: "执行器",
		ins: ["电压 V"],
		outs: ["电流 A", "转速 rpm"],
		def: {
			R: .5,
			L: .05,
			K: 2,
			Um: 400
		},
		params: [
			J,
			n("R", "电枢电阻", "Ω"),
			n("L", "电枢电感", "H", .01),
			n("K", "转矩常数", "N·m/A"),
			n("Um", "电压限幅", "V", 10)
		],
		help: "求解 L·di/dt = U − R·i − K·ω，输出力矩 K·i 驱动转动关节，可做电流、转速双闭环"
	},
	cyl: {
		name: "直线执行器",
		cat: "执行器",
		ins: ["行程"],
		outs: [],
		def: {},
		params: [J],
		help: "液压缸目标行程 0..1"
	},
	brake: {
		name: "制动器",
		cat: "执行器",
		ins: ["制动"],
		outs: [],
		def: {},
		params: [J],
		help: "抱死转动关节"
	},
	switch: {
		name: "连接开关",
		cat: "执行器",
		ins: ["接通"],
		outs: [],
		def: { inv: false },
		params: [J, {
			k: "inv",
			label: "反相",
			type: "bool"
		}],
		help: "接通或断开一个连接件"
	},
	thrust: {
		name: "推进器",
		cat: "执行器",
		ins: ["推力"],
		outs: [],
		def: {
			F: 100,
			dir: 90,
			lx: 0,
			ly: 0
		},
		params: [
			B,
			n("F", "最大推力", "N", 10),
			n("dir", "方向", "°", 5),
			n("lx", "作用点 x", "m"),
			n("ly", "作用点 y", "m")
		],
		help: "随物体转动的推力"
	},
	magnet: {
		name: "电磁铁",
		cat: "执行器",
		ins: ["通电"],
		outs: [],
		def: {
			F: 2e3,
			range: 1.5,
			lx: 0,
			ly: 0
		},
		params: [
			B,
			n("F", "最大吸力", "N", 50),
			n("range", "范围", "m"),
			n("lx", "磁极 x", "m"),
			n("ly", "磁极 y", "m")
		],
		help: "吸引范围内的钢铁物体（近似模型）"
	},
	conveyor: {
		name: "传送带驱动",
		cat: "执行器",
		ins: ["速度"],
		outs: [],
		def: { v: 1 },
		params: [B, n("v", "增益")],
		help: "设定物体表面速度"
	},
	collider: {
		name: "碰撞开关",
		cat: "执行器",
		ins: ["碰撞"],
		outs: [],
		def: {},
		params: [B],
		help: "控制物体是否参与碰撞，可模拟道岔、前后错开的轨道"
	},
	spawner: {
		name: "物料发生器",
		cat: "执行器",
		ins: ["触发"],
		outs: ["数"],
		def: {
			x: 0,
			y: 4,
			max: 100,
			items: []
		},
		params: [
			n("x", "x", "m"),
			n("y", "y", "m"),
			n("max", "上限", "", 1)
		],
		help: "上升沿时生成一个物料"
	},
	remover: {
		name: "物料回收区",
		cat: "执行器",
		ins: [],
		outs: ["数"],
		def: {
			x: 0,
			y: 0,
			w: 1,
			h: 1
		},
		params: zone,
		help: "回收进入区域的运行时物料"
	},
	scope: {
		name: "示波器",
		cat: "显示",
		ins: [
			"1",
			"2",
			"3",
			"4"
		],
		outs: [],
		def: {},
		params: [],
		help: "四通道波形显示"
	}
};
// src/core/logic/engine.ts
/** 二维信号流引擎：在公共核心上实现二维世界的传感器与执行器。 */
var LogicEngine = class extends LogicCore {
	w;
	constructor(w) {
		super(NODE_TYPES);
		this.w = w;
		this.load();
	}
	graph() {
		return this.w.doc.logic;
	}
	drop(r) {
		if (r.st.hold && this.held(r.st.hold)) this.w.world.destroyJoint(r.st.hold.j);
	}
	step(dt) {
		this.run(dt, this.w.t, this.w.steps);
	}
	/** 吸附约束是否仍有效（物体可能已被删除或打碎） */
	held(h) {
		for (let j = this.w.world.getJointList(); j; j = j.getNext()) if (j === h.j) return true;
		return false;
	}
	ray(b, lx, ly, ang, max) {
		const o = b.getWorldPoint(new Vec2(lx, ly)), a = b.getAngle() + ang, e = new Vec2(o.x + Math.cos(a) * max, o.y + Math.sin(a) * max);
		let best = 1, hit = null;
		this.w.world.rayCast(o, e, (f, _p, _n, fr) => {
			if (f.getBody() === b || f.isSensor() || f.getFilterCategoryBits() === 0) return -1;
			best = fr;
			hit = f.getBody();
			return fr;
		});
		return {
			d: best * max,
			hit
		};
	}
	io(r, I, wired, dt) {
		const w = this.w, p = r.n.p, s = r.st, o = r.out;
		const rb = p.body ? w.bodies.get(p.body) : void 0, b = rb?.body;
		switch (r.n.type) {
			case "pos":
				if (b) {
					const q = b.getPosition();
					o[0] = q.x;
					o[1] = q.y;
				}
				break;
			case "vel":
				if (b) {
					const v = b.getLinearVelocity();
					o[0] = v.x;
					o[1] = v.y;
					o[2] = v.length();
				}
				break;
			case "angle":
				if (b) {
					o[0] = b.getAngle() * 180 / Math.PI;
					o[1] = b.getAngularVelocity() * 180 / Math.PI;
				}
				break;
			case "jangle": {
				const j = w.joints.get(p.joint);
				const k = j?.doc.type === "prismatic" || j?.doc.type === "hydraulic" ? 1 : 180 / Math.PI;
				o[0] = w.jointAngle(p.joint) * k;
				o[1] = w.jointSpeed(p.joint) * (k === 1 ? 1 : 30 / Math.PI);
				break;
			}
			case "range":
				if (b) {
					const h = this.ray(b, p.lx ?? 0, p.ly ?? 0, (p.dir ?? 0) * Math.PI / 180, p.max ?? 5);
					o[0] = h.d;
					o[1] = h.hit ? 1 : 0;
					s.len = h.d;
				}
				break;
			case "photo":
				if (b) {
					const h = this.ray(b, p.lx ?? 0, p.ly ?? 0, (p.dir ?? -90) * Math.PI / 180, p.max ?? 3);
					const id = h.hit?.getUserData();
					const d = id && w.bodies.get(id)?.doc;
					o[0] = d && (!p.filter || d.name.includes(p.filter) || d.material === p.filter) ? 1 : 0;
					s.len = h.d;
				}
				break;
			case "force":
				if (rb) {
					const c = w.contactForce(rb);
					o[0] = Math.hypot(c.fx, c.fy);
					o[1] = c.n > 0 ? 1 : 0;
				}
				break;
			case "touch":
				if (b) {
					let q = 0;
					for (let c = b.getContactList(); c; c = c.next) if (c.contact.isTouching() && (!p.other || c.other?.getUserData() === p.other)) q = 1;
					o[0] = q;
				}
				break;
			case "jforce": {
				const j = w.joints.get(p.joint);
				o[0] = j ? Math.hypot(j.fx, j.fy) : 0;
				o[1] = j?.torque ?? 0;
				break;
			}
			case "zone": {
				let q = 0;
				for (const x of w.bodies.values()) {
					const c = x.body.getPosition();
					if (!x.doc.fixed && Math.abs(c.x - p.x) < p.w / 2 && Math.abs(c.y - p.y) < p.h / 2 && (!p.filter || x.doc.name.includes(p.filter) || x.doc.material === p.filter)) q++;
				}
				o[0] = q > 0 ? 1 : 0;
				o[1] = q;
				break;
			}
			case "motor": {
				const j = w.joints.get(p.joint);
				if (!j) break;
				if (wired(1) && !hi(I(1))) {
					j.cmd = 0;
					j.torqueCmd = void 0;
					if (p.free) j.torqueCmd = 0;
					break;
				}
				if (p.mode === "torque") {
					const u = I(0) * (+p.gain || 1);
					j.cmd = Math.sign(u) * 3e3;
					j.torqueCmd = Math.abs(u);
				} else {
					j.cmd = wired(0) ? I(0) * (+p.gain || 1) : void 0;
					j.torqueCmd = void 0;
				}
				break;
			}
			case "dcmotor": {
				const j = w.joints.get(p.joint);
				if (!j) break;
				const U = Math.max(-p.Um, Math.min(p.Um, I(0))), om = w.jointSpeed(p.joint), L = Math.max(1e-5, +p.L);
				s.i = ((s.i ?? 0) + dt / L * (U - p.K * om)) / (1 + dt * p.R / L);
				const T = p.K * s.i;
				j.cmd = Math.sign(T) * 3e3;
				j.torqueCmd = Math.abs(T);
				o[0] = s.i;
				o[1] = om * 30 / Math.PI;
				break;
			}
			case "cyl": {
				const j = w.joints.get(p.joint);
				if (j) j.cmd = Math.max(0, Math.min(1, I(0)));
				break;
			}
			case "brake": {
				const j = w.joints.get(p.joint);
				if (j) j.brake = hi(I(0));
				break;
			}
			case "switch": {
				const on = hi(I(0)) !== !!p.inv;
				if (s.on !== on) {
					s.on = on;
					w.setJointEnabled(p.joint, on);
				}
				break;
			}
			case "thrust":
				if (b) {
					const u = I(0) * (+p.F || 0);
					s.u = u;
					if (u) {
						const a = b.getAngle() + (p.dir ?? 90) * Math.PI / 180;
						b.applyForce(new Vec2(Math.cos(a) * u, Math.sin(a) * u), b.getWorldPoint(new Vec2(p.lx ?? 0, p.ly ?? 0)), true);
					}
				}
				break;
			case "magnet": {
				s.on = hi(I(0));
				if (s.hold && !this.held(s.hold)) s.hold = null;
				if (!b || !s.on) {
					if (s.hold) {
						w.world.destroyJoint(s.hold.j);
						s.hold = null;
					}
					break;
				}
				const q = b.getWorldPoint(new Vec2(p.lx ?? 0, p.ly ?? 0)), R = +p.range || 1.5, Fm = +p.F || 500;
				if (s.hold) {
					if (s.hold.j.getReactionForce(1 / dt).length() <= Fm) break;
					w.world.destroyJoint(s.hold.j);
					s.hold = null;
					s.cool = .3;
				}
				s.cool = (s.cool ?? 0) - dt;
				if (s.cool > 0) break;
				for (const x of w.bodies.values()) {
					if (x === rb || !x.body.isDynamic() || x.doc.material !== "steel") continue;
					const c = x.body.getWorldCenter(), dx = q.x - c.x, dy = q.y - c.y, d = Math.hypot(dx, dy);
					if (d > R || d < .001) continue;
					const F = Fm / (1 + (d / (R * .3)) ** 2), f = new Vec2(dx / d * F, dy / d * F);
					x.body.applyForce(f, c, true);
					b.applyForce(new Vec2(-f.x, -f.y), q, true);
					let touch = 0;
					for (let e = b.getContactList(); e; e = e.next) if (e.other === x.body && e.contact.isTouching()) touch = 1;
					const va = b.getLinearVelocityFromWorldPoint(c), vb = x.body.getLinearVelocity();
					if (touch && Math.hypot(va.x - vb.x, va.y - vb.y) < 1.5) {
						s.hold = { j: w.world.createJoint(new WeldJoint({ collideConnected: true }, b, x.body, q)) };
						break;
					}
				}
				break;
			}
			case "conveyor":
				if (rb) {
					const v = I(0) * (+p.v || 1);
					if (rb.doc.surface !== v) {
						rb.doc = {
							...rb.doc,
							surface: v || void 0
						};
						for (let c = b.getContactList(); c; c = c.next) c.other?.setAwake(true);
					}
				}
				break;
			case "collider": {
				const on = hi(I(0));
				if (s.on !== on) {
					s.on = on;
					w.setCollide(p.body, on);
				}
				break;
			}
			case "spawner": {
				const x = hi(I(0));
				if (x && !s.p && (s.n ?? 0) < (+p.max || 200) && p.items?.length) {
					const it = p.items[(s.n ?? 0) % p.items.length];
					w.spawn({
						...it,
						id: w.newId("sp"),
						x: p.x,
						y: p.y
					});
					s.n = (s.n ?? 0) + 1;
				}
				s.p = x;
				o[0] = s.n ?? 0;
				break;
			}
			case "remover": {
				let n = 0;
				for (const [id, x] of [...w.bodies]) {
					const c = x.body.getPosition();
					if (!x.doc.fixed && id.includes("~") && Math.abs(c.x - p.x) < p.w / 2 && Math.abs(c.y - p.y) < p.h / 2) {
						w.despawn(id);
						n++;
					}
				}
				s.n = (s.n ?? 0) + n;
				o[0] = s.n;
				break;
			}
		}
	}
};
// src/core/fluid/pbf.ts
/**
* 二维 Position Based Fluids（Macklin & Müller 2013）。空间哈希采用计数排序的均匀网格。
* 每种流体有各自静止密度：约束作用于“数密度”，位置修正按质量反比加权，从而自然分层。
* 与刚体双向耦合：粒子被推出碰撞体时，等量反向冲量施加到刚体，浮力由此产生。
*/
const MAXN = 48;
var Fluid = class {
	W;
	n = 0;
	cap = 0;
	x;
	y;
	vx;
	vy;
	kind;
	px;
	py;
	lam;
	dx;
	dy;
	w;
	nb;
	nc;
	cellOf;
	sorted;
	start = /* @__PURE__ */ new Int32Array(1);
	gb;
	tab = /* @__PURE__ */ new Float32Array(64);
	h = .1;
	sp = .1;
	rho0 = 1;
	/** 数组被外部改动过，GPU 需要重新上传 */ dirty = true;
	acc = {};
	drained = 0;
	ms = 0;
	iters = 3;
	constructor(W) {
		this.W = W;
		this.reload(true);
	}
	reload(full) {
		const f = this.W.doc.fluid;
		if (full || this.cap !== f.max || Math.abs(this.sp - f.radius * 2) > 1e-9) {
			this.cap = f.max;
			this.n = 0;
			this.dirty = true;
			const N = f.max;
			this.x = new Float32Array(N);
			this.y = new Float32Array(N);
			this.vx = new Float32Array(N);
			this.vy = new Float32Array(N);
			this.kind = new Uint8Array(N);
			this.px = new Float32Array(N);
			this.py = new Float32Array(N);
			this.lam = new Float32Array(N);
			this.dx = new Float32Array(N);
			this.dy = new Float32Array(N);
			this.w = new Float32Array(N);
			this.gb = new Float32Array(N);
			this.nb = new Int32Array(N * MAXN);
			this.nc = new Uint8Array(N);
			this.cellOf = new Int32Array(N);
			this.sorted = new Int32Array(N);
			this.sp = f.radius * 2;
			this.h = this.sp * 2.1;
			let r = 0;
			const s = this.sp;
			for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
				const d = Math.hypot((i + (j & 1) / 2) * s, j * s * .8660254);
				if (d < this.h) r += this.poly(d * d);
			}
			this.rho0 = r;
			for (let q = 0; q < 64; q++) {
				const d = (q + .5) / 64 * this.h;
				let t = 0;
				for (let j = 0; j < 4; j++) for (let i = -4; i <= 4; i++) {
					const e = Math.hypot((i + (j & 1) / 2) * s, d + s / 2 + j * s * .8660254);
					t += this.poly(e * e);
				}
				this.tab[q] = t;
			}
			for (const b of f.blocks) this.fill(b.x, b.y, b.w, b.h, this.idx(b.fluid));
		}
		this.iters = f.quality === "fine" ? 6 : 3;
	}
	idx(id) {
		return Math.max(0, this.W.doc.fluid.defs.findIndex((d) => d.id === id));
	}
	mass(k) {
		return (this.W.doc.fluid.defs[k]?.density ?? 1e3) * this.sp * this.sp * .8660254 * this.W.doc.settings.depth;
	}
	fill(cx, cy, w, h, k) {
		const s = this.sp, ry = s * .8660254;
		let row = 0;
		for (let y = cy - h / 2 + s / 2; y <= cy + h / 2 - s / 2 + 1e-6; y += ry, row++) for (let x = cx - w / 2 + s / 2 + (row & 1) * s / 2; x <= cx + w / 2 - s / 2 + 1e-6; x += s) this.add(x, y, 0, 0, k);
	}
	add(x, y, vx, vy, k) {
		if (this.n >= this.cap) return;
		const i = this.n++;
		this.x[i] = x;
		this.y[i] = y;
		this.vx[i] = vx;
		this.vy[i] = vy;
		this.kind[i] = k;
	}
	kill(i) {
		const j = --this.n;
		this.x[i] = this.x[j];
		this.y[i] = this.y[j];
		this.vx[i] = this.vx[j];
		this.vy[i] = this.vy[j];
		this.kind[i] = this.kind[j];
	}
	poly(r2) {
		const h2 = this.h * this.h, d = h2 - r2;
		return d > 0 ? 4 / (Math.PI * h2 * h2 * h2 * h2) * d * d * d : 0;
	}
	/** 喷射器按时间步产生粒子 */
	emit(dt) {
		const D = this.W.doc.fluid;
		for (const e of D.emitters) if (e.on) {
			const c = Math.cos(e.a), s = Math.sin(e.a);
			const cap = Math.max(.1, e.speed) * e.width / (this.sp * this.sp * .8660254);
			let a = (this.acc[e.id] ?? 0) + Math.min(e.rate, cap) * dt;
			while (a >= 1) {
				a--;
				const u = (Math.random() - .5) * e.width;
				this.add(e.x - s * u, e.y + c * u, c * e.speed, s * e.speed, this.idx(e.fluid));
			}
			this.acc[e.id] = a;
		}
	}
	/** 排水口与越界粒子 */
	drain() {
		const D = this.W.doc.fluid, k0 = this.n;
		for (const d of D.drains) if (d.on) {
			for (let i = this.n - 1; i >= 0; i--) if (Math.abs(this.x[i] - d.x) < d.w / 2 && Math.abs(this.y[i] - d.y) < d.h / 2) {
				this.kill(i);
				this.drained++;
			}
		}
		for (let i = this.n - 1; i >= 0; i--) if (!(Math.abs(this.x[i]) < 300 && this.y[i] > -60 && this.y[i] < 300)) this.kill(i);
		if (this.n !== k0) this.dirty = true;
	}
	/** GPU 子步使用的碰撞体：范围取上次读回的粒子包围盒并留出一帧的运动余量 */
	shapes() {
		this.px.set(this.x.subarray(0, this.n));
		this.py.set(this.y.subarray(0, this.n));
		return this.collect(1.5);
	}
	push(b, fx, fy, tq) {
		if (fx || fy || tq) {
			b.applyLinearImpulse(new Vec2(fx, fy), b.getWorldCenter(), true);
			b.applyAngularImpulse(tq, true);
		}
	}
	step(dt) {
		this.emit(dt);
		this.drain();
		this.dirty = true;
		const D = this.W.doc.fluid;
		if (!this.n) return;
		const t0 = performance.now(), g = this.W.gvec(), n = this.n, { x, y, vx, vy, px, py, lam, dx, dy, w, kind, nb, nc } = this, h = this.h, h2 = h * h;
		const vm = h * .4 / dt, ms = D.defs.map((_, k) => this.mass(k)), wm = ms.map((m) => ms[0] / m);
		for (let i = 0; i < n; i++) {
			vx[i] += g.x * dt;
			vy[i] += g.y * dt;
			const s = Math.hypot(vx[i], vy[i]);
			if (s > vm) {
				vx[i] *= vm / s;
				vy[i] *= vm / s;
			}
			px[i] = x[i] + vx[i] * dt;
			py[i] = y[i] + vy[i] * dt;
			w[i] = wm[kind[i]] ?? 1;
		}
		this.neighbors();
		if (D.defs.length > 1) this.settle(dt, g.x, g.y, D.defs.map((d) => d.density));
		const cand = this.collect();
		this.wall(cand);
		const gb = this.gb;
		const k6 = 4 / (Math.PI * h2 ** 4), kg = -30 / (Math.PI * h ** 5), r0 = this.rho0, eps = 30 / h2 * .02, wq = this.poly((.2 * h) ** 2);
		for (let it = 0; it < this.iters; it++) {
			for (let i = 0; i < n; i++) {
				let rho = k6 * h2 * h2 * h2 + gb[i], gx = 0, gy = 0, sum = 0;
				const o = i * MAXN;
				for (let q = 0; q < nc[i]; q++) {
					const j = nb[o + q], ax = px[i] - px[j], ay = py[i] - py[j], r2 = ax * ax + ay * ay;
					if (r2 >= h2) continue;
					const d = h2 - r2;
					rho += k6 * d * d * d;
					const r = Math.sqrt(r2) + 1e-9, k = kg * (h - r) * (h - r) / r / r0;
					gx += k * ax;
					gy += k * ay;
					sum += (k * ax * k * ax + k * ay * k * ay) * w[j];
				}
				const C = rho / r0 - 1;
				lam[i] = C > 0 ? -C / (sum + (gx * gx + gy * gy) * w[i] + eps) : 0;
			}
			for (let i = 0; i < n; i++) {
				let ax = 0, ay = 0;
				const o = i * MAXN;
				for (let q = 0; q < nc[i]; q++) {
					const j = nb[o + q], ex = px[i] - px[j], ey = py[i] - py[j], r2 = ex * ex + ey * ey;
					if (r2 >= h2) continue;
					const d = h2 - r2, r = Math.sqrt(r2) + 1e-9, c = k6 * d * d * d / wq, sc = -2e-5 * h2 * c * c * c * c;
					const k = (lam[i] + lam[j] + sc) * kg * (h - r) * (h - r) / r / r0;
					ax += k * ex;
					ay += k * ey;
				}
				dx[i] = ax * w[i];
				dy[i] = ay * w[i];
			}
			for (let i = 0; i < n; i++) {
				px[i] += dx[i];
				py[i] += dy[i];
			}
			this.collide(cand, dt, ms);
		}
		for (let i = 0; i < n; i++) {
			vx[i] = (px[i] - x[i]) / dt;
			vy[i] = (py[i] - y[i]) / dt;
			x[i] = px[i];
			y[i] = py[i];
		}
		const vis = D.defs.map((d) => Math.min(.5, d.viscosity * dt * 60));
		for (let i = 0; i < n; i++) {
			let ax = 0, ay = 0;
			const o = i * MAXN;
			for (let q = 0; q < nc[i]; q++) {
				const j = nb[o + q], ex = x[i] - x[j], ey = y[i] - y[j], r2 = ex * ex + ey * ey;
				if (r2 >= h2) continue;
				const d = h2 - r2, k = k6 * d * d * d / r0 * (vis[kind[i]] + vis[kind[j]]) / 2;
				ax += k * (vx[j] - vx[i]);
				ay += k * (vy[j] - vy[i]);
			}
			dx[i] = ax;
			dy[i] = ay;
		}
		for (let i = 0; i < n; i++) {
			vx[i] += dx[i];
			vy[i] += dy[i];
		}
		this.ms = this.ms * .9 + (performance.now() - t0) * .1;
	}
	/** 密度分层：等间距粒子会排成晶格而卡住，使轻液体困在壁面与底部。这里让紧邻且上重下轻的异种粒子按自由沉降的时间尺度随机换位（连同速度），粒子数与动量不变，重力势能只减不增 */
	settle(dt, gx, gy, den) {
		const G = Math.hypot(gx, gy);
		if (G < 1e-6) return;
		const { px, py, vx, vy, kind, nb, nc, n } = this, s = this.sp, m2 = (1.35 * s) ** 2;
		for (let i = 0; i < n; i++) {
			if (!nc[i]) continue;
			const j = nb[i * MAXN + Math.floor(Math.random() * nc[i])], a = den[kind[i]], b = den[kind[j]];
			if (a <= b) continue;
			const ex = px[i] - px[j], ey = py[i] - py[j];
			if (ex * ex + ey * ey > m2) continue;
			if (-(ex * gx + ey * gy) / G < .15 * s) continue;
			if (Math.random() < dt * nc[i] * Math.sqrt(G * (a - b) / (a + b) / s) * .5) {
				const k = kind[i];
				kind[i] = kind[j];
				kind[j] = k;
				const u = vx[i], v = vy[i];
				vx[i] = vx[j];
				vy[i] = vy[j];
				vx[j] = u;
				vy[j] = v;
				const X = px[i] - this.x[i], Y = py[i] - this.y[i];
				this.x[i] = px[i] - (px[j] - this.x[j]);
				this.y[i] = py[i] - (py[j] - this.y[j]);
				this.x[j] = px[j] - X;
				this.y[j] = py[j] - Y;
				const w = this.w[i];
				this.w[i] = this.w[j];
				this.w[j] = w;
			}
		}
	}
	/** 壁面虚粒子密度：壁内按同一六角排布填充时对粒子的核函数贡献，避免近壁粒子过密而使浮力偏小 */
	wall(cand) {
		const { px, py, n, gb, h, tab } = this, max = tab[0] * 1.5;
		gb.fill(0, 0, n);
		for (const c of cand) for (let i = 0; i < n; i++) {
			const X = px[i], Y = py[i];
			if (X < c.x0 - h || X > c.x1 + h || Y < c.y0 - h || Y > c.y1 + h) continue;
			let d;
			if (c.circ) d = Math.hypot(X - c.vs[0].x, Y - c.vs[0].y) - c.r;
			else {
				let k = 0;
				d = -1e400;
				for (let q = 0; q < c.vs.length; q++) {
					const v = (X - c.vs[q].x) * c.ns[q].x + (Y - c.vs[q].y) * c.ns[q].y;
					if (v > d) {
						d = v;
						k = q;
					}
				}
				if (d > 0) {
					const a = c.vs[k], b = c.vs[(k + 1) % c.vs.length], ex = b.x - a.x, ey = b.y - a.y, t = ((X - a.x) * ex + (Y - a.y) * ey) / (ex * ex + ey * ey), q = t < 0 ? a : t > 1 ? b : null;
					if (q) d = Math.hypot(X - q.x, Y - q.y);
				}
			}
			if (d < h) gb[i] = Math.min(max, gb[i] + tab[Math.max(0, Math.min(63, Math.floor(d / h * 64)))]);
		}
	}
	neighbors() {
		const { px, py, n, h, nb, nc, cellOf, sorted } = this;
		let x0 = 1e400, y0 = 1e400, x1 = -1e400, y1 = -1e400;
		for (let i = 0; i < n; i++) {
			if (px[i] < x0) x0 = px[i];
			if (px[i] > x1) x1 = px[i];
			if (py[i] < y0) y0 = py[i];
			if (py[i] > y1) y1 = py[i];
		}
		const W = Math.min(1024, Math.floor((x1 - x0) / h) + 3), H = Math.min(1024, Math.floor((y1 - y0) / h) + 3), M = W * H;
		if (this.start.length < M + 1) this.start = new Int32Array(M + 1);
		const st = this.start;
		st.fill(0, 0, M + 1);
		const cx = (v) => (Math.floor((v - x0) / h) + 1) % W, cy = (v) => (Math.floor((v - y0) / h) + 1) % H;
		for (let i = 0; i < n; i++) {
			const c = cy(py[i]) * W + cx(px[i]);
			cellOf[i] = c;
			st[c + 1]++;
		}
		for (let c = 0; c < M; c++) st[c + 1] += st[c];
		for (let i = n - 1; i >= 0; i--) sorted[--st[cellOf[i] + 1]] = i;
		const r2 = h * h * 1.1;
		for (let i = 0; i < n; i++) {
			const X = cellOf[i] % W, Y = cellOf[i] / W | 0, o = i * MAXN;
			let k = 0;
			for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
				const c = (Y + b + H) % H * W + (X + a + W) % W, s = st[c + 1], e = c + 1 < M ? st[c + 2] : n;
				for (let q = s; q < e && k < MAXN; q++) {
					const j = sorted[q];
					if (j === i) continue;
					const ex = px[i] - px[j], ey = py[i] - py[j];
					if (ex * ex + ey * ey < r2) nb[o + k++] = j;
				}
			}
			nc[i] = k;
		}
	}
	collect(pad = 0) {
		const { px, py, n } = this;
		let x0 = 1e400, y0 = 1e400, x1 = -1e400, y1 = -1e400;
		for (let i = 0; i < n; i++) {
			if (px[i] < x0) x0 = px[i];
			if (px[i] > x1) x1 = px[i];
			if (py[i] < y0) y0 = py[i];
			if (py[i] > y1) y1 = py[i];
		}
		const r = this.sp + pad, out = [];
		this.W.world.queryAABB(new AABB(new Vec2(x0 - r, y0 - r), new Vec2(x1 + r, y1 + r)), (f) => {
			if (f.getFilterCategoryBits() === 0) return true;
			const b = f.getBody(), s = f.getShape();
			if (s.getType() === "circle") {
				const c = b.getWorldPoint(s.m_p);
				out.push({
					b,
					circ: true,
					vs: [c],
					ns: [],
					r: s.m_radius,
					x0: c.x - s.m_radius,
					x1: c.x + s.m_radius,
					y0: c.y - s.m_radius,
					y1: c.y + s.m_radius
				});
			} else if (s.getType() === "polygon") {
				const vs = s.m_vertices.slice(0, s.m_count).map((v) => b.getWorldPoint(v)), ns = s.m_normals.slice(0, s.m_count).map((v) => b.getWorldVector(v));
				out.push({
					b,
					circ: false,
					vs,
					ns,
					r: 0,
					x0: Math.min(...vs.map((v) => v.x)),
					x1: Math.max(...vs.map((v) => v.x)),
					y0: Math.min(...vs.map((v) => v.y)),
					y1: Math.max(...vs.map((v) => v.y))
				});
			}
			return true;
		});
		return out;
	}
	collide(cand, dt, ms) {
		const { px, py, n, kind, x: ox, y: oy } = this, pad = this.sp * .5;
		for (const c of cand) {
			const X0 = c.x0 - pad, X1 = c.x1 + pad, Y0 = c.y0 - pad, Y1 = c.y1 + pad, dyn = c.b.isDynamic();
			let fx = 0, fy = 0, tq = 0;
			const o = c.b.getWorldCenter(), bv = c.b.getLinearVelocity(), bw = c.b.getAngularVelocity();
			for (let i = 0; i < n; i++) {
				const X = px[i], Y = py[i];
				if (X < X0 || X > X1 || Y < Y0 || Y > Y1) continue;
				let nx = 0, ny = 0, d = 0;
				if (c.circ) {
					const ax = X - c.vs[0].x, ay = Y - c.vs[0].y, r = Math.hypot(ax, ay) || 1e-6;
					d = r - c.r - pad;
					if (d >= 0) continue;
					nx = ax / r;
					ny = ay / r;
				} else {
					let m = -1e400, k = 0;
					for (let q = 0; q < c.vs.length; q++) {
						const s = (X - c.vs[q].x) * c.ns[q].x + (Y - c.vs[q].y) * c.ns[q].y;
						if (s > m) {
							m = s;
							k = q;
						}
					}
					if (m >= pad) continue;
					if (m > 0) {
						const a = c.vs[k], b = c.vs[(k + 1) % c.vs.length], ex = b.x - a.x, ey = b.y - a.y, t = ((X - a.x) * ex + (Y - a.y) * ey) / (ex * ex + ey * ey), q = t < 0 ? a : t > 1 ? b : null;
						if (q) {
							const ax = X - q.x, ay = Y - q.y, r = Math.hypot(ax, ay) || 1e-6;
							if (r >= pad) continue;
							nx = ax / r;
							ny = ay / r;
							d = r - pad;
						} else {
							nx = c.ns[k].x;
							ny = c.ns[k].y;
							d = m - pad;
						}
					} else {
						nx = c.ns[k].x;
						ny = c.ns[k].y;
						d = m - pad;
					}
				}
				const mvx = -d * nx, mvy = -d * ny;
				px[i] += mvx;
				py[i] += mvy;
				const rx = X - o.x, ry = Y - o.y, sx = px[i] - ox[i] - (bv.x - bw * ry) * dt, sy = py[i] - oy[i] - (bv.y + bw * rx) * dt, st = -(sx * -ny + sy * nx) * .02;
				px[i] += -ny * st;
				py[i] += nx * st;
				if (dyn) {
					const m = ms[kind[i]] / dt, jx = (mvx - ny * st) * m, jy = (mvy + nx * st) * m;
					fx -= jx;
					fy -= jy;
					tq -= rx * jy - ry * jx;
				}
			}
			if (dyn && (fx || fy)) {
				c.b.applyLinearImpulse(new Vec2(fx, fy), o, true);
				c.b.applyAngularImpulse(tq, true);
			}
		}
	}
	snapshot() {
		const n = this.n, p = new Float32Array(n * 2);
		for (let i = 0; i < n; i++) {
			p[2 * i] = this.x[i];
			p[2 * i + 1] = this.y[i];
		}
		return {
			n,
			p,
			k: this.kind.slice(0, n)
		};
	}
};
// src/core/sim/planckFast.ts
/**
* Planck 1.4.2 的等价加速。只省去不影响结果的工作，计算次序与每个浮点数都和原版相同（e2e/bodies.mjs 与 tests/planckfast.test.ts 逐位核对）。
* 依赖 Planck 内部字段，因此 package.json 固定了版本；升级 Planck 时要重新核对。
*/
/** 有接触点的数据才需要复制和清零。读取方都以 pointCount 为准，不会看到旧值 */
const M = Manifold.prototype;
const set0 = M.set;
const recycle0 = M.recycle;
const fast = {
	set(q) {
		if (q.pointCount === 0) {
			this.type = q.type;
			this.pointCount = 0;
			return;
		}
		set0.call(this, q);
	},
	recycle() {
		if (this.pointCount === 0) {
			this.type = -1;
			return;
		}
		recycle0.call(this);
	}
};
/**
* 连续碰撞检测只处理至少一方是静态、运动学或子弹物体的接触，但原版每处理一次撞击都要把全部接触扫一遍。
* 这里临时换成只含这些接触的链表，原算法运行后恢复。被跳过的接触本来就不会参与计算，它们的标志也会在下一步开始时由原版重置。
*/
function toi(step) {
	const w = this.m_world, solve = this.solveTOI0;
	if (!w.m_stepComplete) return solve.call(this, step);
	const keep = [], prev = [], next = [], free = (b) => b.isDynamic() && !b.isBullet(), first = w.m_contactList;
	for (let c = first; c; c = c.m_next) if (!free(c.m_fixtureA.m_body) || !free(c.m_fixtureB.m_body)) {
		keep.push(c);
		prev.push(c.m_prev);
		next.push(c.m_next);
	}
	const n = keep.length, head = n ? keep[0] : null;
	for (let i = 0; i < n; i++) {
		keep[i].m_prev = i ? keep[i - 1] : null;
		keep[i].m_next = i + 1 < n ? keep[i + 1] : null;
	}
	w.m_contactList = head;
	try {
		solve.call(this, step);
	} finally {
		let last = null;
		for (let c = w.m_contactList; c && c !== head; c = c.m_next) last = c;
		for (let i = 0; i < n; i++) {
			keep[i].m_prev = prev[i];
			keep[i].m_next = next[i];
		}
		if (last) {
			last.m_next = first;
			if (first) first.m_prev = last;
		} else w.m_contactList = first;
	}
}
let on = false;
/** 启用或停用（停用只供对照测试） */
function planckFast(use = true) {
	if (use === on) return;
	on = use;
	M.set = use ? fast.set : set0;
	M.recycle = use ? fast.recycle : recycle0;
	const S = Object.getPrototypeOf(new World().m_solver);
	S.solveTOI0 ??= S.solveWorldTOI;
	S.solveWorldTOI = use ? toi : S.solveTOI0;
}
// src/core/sim/world.ts
/**
* SimWorld —— 二维物理核心。不依赖 DOM，可在 Worker、主线程和 Node 测试中运行。
* 刚体与约束求解：Planck（Box2D 的 TypeScript 实现）。固定步长。弹簧、阻尼、空气阻力为显式力。
*/
planckFast();
Settings.velocityThreshold = .25;
Settings.maxTranslation = 4;
Settings.linearSlop = .002;
const mulberry = (a) => () => {
	a |= 0;
	a = a + 0x6d2b79f5 | 0;
	let t = Math.imul(a ^ a >>> 15, 1 | a);
	t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
	return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
var SimWorld = class {
	world;
	ground;
	doc;
	bodies = /* @__PURE__ */ new Map();
	joints = /* @__PURE__ */ new Map();
	order = [];
	version = 0;
	t = 0;
	steps = 0;
	events = [];
	logic;
	fluid;
	probes = [];
	samples = [];
	rnd = mulberry(20260101);
	grabJ = null;
	smash = /* @__PURE__ */ new Map();
	hits = 0;
	spawnSeq = 0;
	iterScale = 1;
	constructor(doc) {
		this.doc = {
			...doc,
			bodies: [...doc.bodies],
			joints: [...doc.joints]
		};
		this.world = new World({
			gravity: this.gvec(),
			allowSleep: true
		});
		this.ground = this.world.createBody();
		this.buildGround();
		this.world.on("pre-solve", (c) => this.preSolve(c));
		this.world.on("post-solve", (c, imp) => this.postSolve(c, imp));
		for (const b of doc.bodies) this.addBody(b);
		const later = [
			"gear",
			"belt",
			"cardan"
		];
		for (const j of doc.joints) if (!later.includes(j.type)) this.addJoint(j);
		for (const j of doc.joints) if (later.includes(j.type)) this.addJoint(j);
		this.fluid = new Fluid(this);
		this.logic = new LogicEngine(this);
	}
	get dt() {
		return 1 / this.doc.settings.hz;
	}
	gvec() {
		const s = this.doc.settings, a = s.gravityAngle * Math.PI / 180;
		return new Vec2(s.gravity * Math.cos(a), s.gravity * Math.sin(a));
	}
	buildGround() {
		for (let f = this.ground.getFixtureList(); f;) {
			const n = f.getNext();
			this.ground.destroyFixture(f);
			f = n;
		}
		if (this.doc.settings.ground) this.ground.createFixture({
			shape: new PolygonShape([
				new Vec2(-2e3, -20),
				new Vec2(2e3, -20),
				new Vec2(2e3, 0),
				new Vec2(-2e3, 0)
			]),
			friction: .8 * this.doc.settings.frictionScale,
			restitution: 0
		});
	}
	filter(d) {
		const i = Math.max(0, this.doc.layers.findIndex((l) => l.id === d.layer)) % 15, bit = 1 << i;
		let mask = 0;
		this.doc.layers.forEach((l, k) => {
			if (!l.isolated) mask |= 1 << k % 15;
		});
		const iso = this.doc.layers[i]?.isolated;
		return d.collide ? {
			filterCategoryBits: bit,
			filterMaskBits: iso ? bit | 32768 : mask | 32768,
			filterGroupIndex: d.cgroup ?? 0
		} : {
			filterCategoryBits: 0,
			filterMaskBits: 0,
			filterGroupIndex: 0
		};
	}
	fixtures(b, d) {
		const s = d.shape, A = shapeArea(s), base = {
			friction: d.friction * this.doc.settings.frictionScale,
			restitution: d.restitution,
			...this.filter(d)
		};
		const list = [];
		const poly = (p) => {
			if (p.length < 3) return;
			const g = new PolygonShape(p.map((q) => new Vec2(q.x, q.y))), md = {
				mass: 0,
				center: new Vec2(0, 0),
				I: 0
			};
			g.computeMass(md, 1);
			list.push({
				shape: g,
				area: md.mass
			});
		};
		switch (s.kind) {
			case "circle":
				list.push({
					shape: new CircleShape(new Vec2(0, 0), s.r),
					area: A
				});
				break;
			case "box":
				poly(outline(s));
				break;
			case "ellipse":
				decompose(circlePts(s.rx, s.ry, 28), 10).forEach(poly);
				break;
			case "poly":
				decompose(s.pts).forEach(poly);
				break;
			case "path":
				strokeSafe(s.pts, s.thick).forEach(poly);
				break;
			case "gear": {
				const g = gearGeo(s.module, s.teeth, s.pressure);
				if (s.contact) {
					list.push({
						shape: new CircleShape(new Vec2(0, 0), g.rf * 1.002),
						area: Math.PI * (g.rf * 1.002) ** 2
					});
					const t = tooth(s.module, s.teeth, s.pressure, 3, .03 + .008 / s.module);
					const inner = [{
						x: g.rf * .9,
						y: t[t.length - 1].y * .9
					}, {
						x: g.rf * .9,
						y: t[0].y * .9
					}];
					for (let i = 0; i < s.teeth; i++) {
						const a = 2 * Math.PI * i / s.teeth, c = Math.cos(a), n = Math.sin(a);
						poly([...inner, ...t].map((p) => ({
							x: c * p.x - n * p.y,
							y: n * p.x + c * p.y
						})));
					}
				} else {
					list.push({
						shape: new CircleShape(new Vec2(0, 0), g.ra),
						area: Math.PI * g.ra ** 2
					});
					base.filterGroupIndex = base.filterGroupIndex || -77;
				}
				break;
			}
			case "rack": {
				const k = rackBase(s.module, s.teeth);
				poly([
					{
						x: -k.w / 2,
						y: k.cy - k.h / 2
					},
					{
						x: k.w / 2,
						y: k.cy - k.h / 2
					},
					{
						x: k.w / 2,
						y: k.cy + k.h / 2
					},
					{
						x: -k.w / 2,
						y: k.cy + k.h / 2
					}
				]);
				if (s.contact) rackTeeth(s.module, s.teeth, s.pressure).forEach(poly);
				else base.filterGroupIndex = base.filterGroupIndex || -77;
			}
		}
		const tot = list.reduce((q, l) => q + l.area, 0), rho = d.density * this.doc.settings.depth * (tot > 0 ? A / tot : 1);
		for (const l of list) b.createFixture({
			shape: l.shape,
			density: Math.max(rho, 1e-4),
			...base
		});
	}
	addBody(d) {
		const b = this.world.createBody({
			type: d.fixed ? "static" : "dynamic",
			position: new Vec2(d.x, d.y),
			angle: d.a,
			linearVelocity: new Vec2(d.vx, d.vy),
			angularVelocity: d.w,
			fixedRotation: !!d.noRotate,
			bullet: Math.hypot(d.vx, d.vy) > 20
		});
		try {
			this.fixtures(b, d);
		} catch (e) {
			this.events.push({
				type: "error",
				msg: `「${d.name}」碰撞体创建失败：${e.message}`
			});
		}
		b.setUserData(d.id);
		this.place(b, d.x, d.y, d.a);
		const o = outline(d.shape), st = Math.max(1, Math.ceil(o.length / 14));
		const r = {
			doc: d,
			body: b,
			hull: o.filter((_, i) => i % st === 0),
			ax: 0,
			ay: 0,
			al: 0,
			lvx: d.vx,
			lvy: d.vy,
			lw: d.w,
			dragF: 0,
			hp: 1
		};
		this.bodies.set(d.id, r);
		b.rb = r;
		this.order.push(d.id);
		this.version++;
	}
	/** Planck 会把初始角折回 (−π, π]，而铰链参考角与齿轮约束需要连续角度，这里写回原值 */
	place(b, x, y, a) {
		b.setTransform(new Vec2(x, y), a);
		const w = b.m_sweep;
		w.a = w.a0 = a;
	}
	removeBody(id) {
		const r = this.bodies.get(id);
		if (!r) return;
		if (this.grabJ?.getBodyB() === r.body) this.release();
		for (const [jid, j] of [...this.joints]) if (j.doc.a === id || j.doc.b === id) this.removeJoint(jid);
		this.world.destroyBody(r.body);
		this.bodies.delete(id);
		this.order = this.order.filter((x) => x !== id);
		this.version++;
	}
	mk(j) {
		return this.world.createJoint(j);
	}
	addJoint(d) {
		const A = d.a ? this.bodies.get(d.a)?.body : this.ground, B = this.bodies.get(d.b)?.body;
		const rj = {
			doc: d,
			joint: null,
			cur: 0,
			fx: 0,
			fy: 0,
			torque: 0,
			enabled: true
		};
		const la = new Vec2(d.la.x, d.la.y), lb = new Vec2(d.lb.x, d.lb.y);
		if (A && B && A !== B) {
			const base = {
				bodyA: A,
				bodyB: B,
				localAnchorA: la,
				localAnchorB: lb,
				collideConnected: !!d.collide
			};
			const lim = d.limit?.on ? d.limit : null, m = d.motor;
			switch (d.type) {
				case "weld":
					rj.joint = this.mk(new WeldJoint({
						...base,
						referenceAngle: d.ref
					}));
					break;
				case "revolute":
					rj.joint = this.mk(new RevoluteJoint({
						...base,
						referenceAngle: d.ref,
						enableLimit: !!lim,
						lowerAngle: lim?.lo ?? 0,
						upperAngle: lim?.hi ?? 0,
						enableMotor: !!m?.on || !!d.bearing,
						maxMotorTorque: m?.on ? m.torque : d.bearing ?? 0,
						motorSpeed: 0
					}));
					break;
				case "prismatic":
					rj.joint = this.mk(new PrismaticJoint({
						...base,
						localAxisA: new Vec2(d.axis.x, d.axis.y),
						referenceAngle: d.ref,
						enableLimit: !!lim,
						lowerTranslation: lim?.lo ?? 0,
						upperTranslation: lim?.hi ?? 0,
						enableMotor: !!m?.on || !!d.bearing,
						maxMotorForce: m?.on ? m.torque : d.bearing ?? 0,
						motorSpeed: 0
					}));
					break;
				case "wheel": {
					const ax = d.axis ?? {
						x: 0,
						y: 1
					}, q = Math.cos(A.getAngle()), s = Math.sin(A.getAngle()), wx = q * ax.x - s * ax.y, wy = s * ax.x + q * ax.y;
					const pb = B.getWorldPoint(lb), ca = A.getWorldCenter(), sA = (pb.x - ca.x) * wy - (pb.y - ca.y) * wx;
					const iv = (A.isDynamic() ? 1 / A.getMass() + sA * sA / (A.getInertia() - A.getMass() * A.getLocalCenter().lengthSquared()) : 0) + (B.isDynamic() ? 1 / B.getMass() : 0), me = iv > 0 ? 1 / iv : 1;
					const w0 = Math.sqrt((d.k ?? 2e4) / me);
					rj.joint = this.mk(new WheelJoint({
						...base,
						localAxisA: new Vec2(ax.x, ax.y),
						enableMotor: !!m?.on,
						maxMotorTorque: m?.torque ?? 0,
						motorSpeed: 0,
						frequencyHz: w0 / (2 * Math.PI),
						dampingRatio: (d.c ?? 1500) / (2 * me * w0)
					}));
					break;
				}
				case "rope":
					rj.joint = this.mk(new RopeJoint({
						...base,
						maxLength: d.len ?? 1
					}));
					break;
				case "pulley":
					if (d.a) rj.joint = this.mk(new PulleyJoint({
						...base,
						collideConnected: true,
						groundAnchorA: new Vec2(d.ga.x, d.ga.y),
						groundAnchorB: new Vec2(d.gb.x, d.gb.y),
						lengthA: Vec2.distance(A.getWorldPoint(la), new Vec2(d.ga.x, d.ga.y)),
						lengthB: Vec2.distance(B.getWorldPoint(lb), new Vec2(d.gb.x, d.gb.y)),
						ratio: d.ratio ?? 1
					}));
					break;
				case "hydraulic": {
					const c = d.cyl;
					rj.joint = this.mk(new LinearActuator({
						la,
						lb,
						speed: c.speed,
						force: c.force,
						target: c.lo + (c.hi - c.lo) * c.target,
						collideConnected: !!d.collide
					}, A, B));
					break;
				}
				case "gear":
				case "belt":
				case "cardan": {
					const a = this.joints.get(d.j1)?.joint, b = this.joints.get(d.j2)?.joint;
					if (!a || !b) break;
					if (d.type === "gear") rj.joint = this.mk(new GearJoint({
						bodyA: a.getBodyB(),
						bodyB: b.getBodyB(),
						joint1: a,
						joint2: b,
						ratio: d.ratio ?? 1
					}));
					else {
						const k = d.ratio ?? 1, beta = Math.min(1.3, Math.abs(d.beta ?? .5));
						rj.joint = this.mk(new AngleCoupling(d.type === "belt" ? {
							f: (x) => k * x,
							df: () => k,
							maxTorque: d.slip ?? 1e9
						} : {
							f: cardanF(beta),
							df: cardanDf(beta),
							maxTorque: 1e9
						}, a, b));
					}
					break;
				}
			}
		}
		this.joints.set(d.id, rj);
	}
	/** 依赖此铰链的齿轮/皮带约束必须先销毁 */
	removeJoint(id) {
		const r = this.joints.get(id);
		if (!r) return;
		for (const [k, o] of [...this.joints]) if (o.doc.j1 === id || o.doc.j2 === id) this.removeJoint(k);
		if (r.joint) this.world.destroyJoint(r.joint);
		this.joints.delete(id);
	}
	setJointEnabled(id, on) {
		const r = this.joints.get(id);
		if (!r || r.enabled === on) return;
		if (!on) {
			if (r.joint) {
				this.world.destroyJoint(r.joint);
				r.joint = null;
			}
			r.enabled = false;
		} else {
			const d = r.doc;
			this.joints.delete(id);
			this.addJoint(d);
		}
	}
	apply(p) {
		if (p.settings) {
			const o = this.doc.settings;
			this.doc.settings = p.settings;
			this.world.setGravity(this.gvec());
			if (o.ground !== p.settings.ground || o.frictionScale !== p.settings.frictionScale) {
				this.buildGround();
				for (const r of this.bodies.values()) for (let f = r.body.getFixtureList(); f; f = f.getNext()) f.setFriction(r.doc.friction * p.settings.frictionScale);
			}
			if (o.gravity !== p.settings.gravity || o.gravityAngle !== p.settings.gravityAngle || o.ground !== p.settings.ground) for (const r of this.bodies.values()) r.body.setAwake(true);
			if (o.depth !== p.settings.depth) for (const r of this.bodies.values()) this.refit(r);
		}
		if (p.layers) {
			this.doc.layers = p.layers;
			for (const r of this.bodies.values()) this.refit(r);
		}
		p.delJoints?.forEach((id) => this.removeJoint(id));
		p.delBodies?.forEach((id) => this.removeBody(id));
		for (const d of p.bodies ?? []) {
			const r = this.bodies.get(d.id);
			if (!r) {
				this.addBody(d);
				continue;
			}
			const o = r.doc;
			r.doc = d;
			if (o.x !== d.x || o.y !== d.y || o.a !== d.a) this.place(r.body, d.x, d.y, d.a);
			if (o.vx !== d.vx || o.vy !== d.vy) r.body.setLinearVelocity(new Vec2(d.vx, d.vy));
			if (o.w !== d.w) r.body.setAngularVelocity(d.w);
			if (o.fixed !== d.fixed) r.body.setType(d.fixed ? "static" : "dynamic");
			if (o.noRotate !== d.noRotate) r.body.setFixedRotation(!!d.noRotate);
			this.refit(r, o.shape !== d.shape);
			r.body.setAwake(true);
		}
		if (p.joints) {
			const chg = p.joints.filter((j) => {
				const r = this.joints.get(j.id);
				return !r || r.joint || r.enabled;
			});
			for (const j of chg) {
				const r = this.joints.get(j.id);
				if (r && r.joint && JSON.stringify({
					...r.doc,
					motor: 0,
					cyl: 0,
					bearing: 0
				}) === JSON.stringify({
					...j,
					motor: 0,
					cyl: 0,
					bearing: 0
				})) {
					r.doc = j;
					continue;
				}
				const deps = [...this.joints.values()].filter((o) => o.doc.j1 === j.id || o.doc.j2 === j.id).map((o) => o.doc);
				this.removeJoint(j.id);
				this.addJoint(j);
				deps.forEach((d) => this.addJoint(d));
			}
		}
		if (p.logic) {
			this.doc.logic = p.logic;
			this.logic.load();
		}
		if (p.fluid) {
			this.doc.fluid = p.fluid;
			this.fluid.reload(false);
		}
	}
	refit(r, shape = true) {
		if (!shape) {
			const A = shapeArea(r.doc.shape);
			let tot = 0;
			const fs = [];
			for (let f = r.body.getFixtureList(); f; f = f.getNext()) {
				const md = {
					mass: 0,
					center: new Vec2(0, 0),
					I: 0
				};
				f.getShape().computeMass(md, 1);
				tot += md.mass;
				fs.push(f);
			}
			for (const f of fs) {
				f.setFriction(r.doc.friction * this.doc.settings.frictionScale);
				f.setRestitution(r.doc.restitution);
				f.setDensity(Math.max(1e-4, r.doc.density * this.doc.settings.depth * (tot ? A / tot : 1)));
				const q = this.filter(r.doc);
				f.setFilterData({
					groupIndex: q.filterGroupIndex || f.getFilterGroupIndex(),
					categoryBits: q.filterCategoryBits,
					maskBits: q.filterMaskBits
				});
			}
			r.body.resetMassData();
			return;
		}
		for (let f = r.body.getFixtureList(); f;) {
			const n = f.getNext();
			r.body.destroyFixture(f);
			f = n;
		}
		this.fixtures(r.body, r.doc);
		r.body.resetMassData();
	}
	grab(id, x, y) {
		this.release();
		const r = this.bodies.get(id);
		if (!r || r.doc.fixed) return;
		this.grabJ = this.mk(new MouseJoint({
			bodyA: this.ground,
			bodyB: r.body,
			target: new Vec2(x, y),
			maxForce: 400 * r.body.getMass() + 200,
			frequencyHz: 5,
			dampingRatio: .8
		}));
		r.body.setAwake(true);
	}
	grabMove(x, y) {
		this.grabJ?.getBodyB().setAwake(true);
		this.grabJ?.setTarget(new Vec2(x, y));
	}
	release() {
		if (this.grabJ) {
			this.world.destroyJoint(this.grabJ);
			this.grabJ = null;
		}
	}
	teleport(list) {
		for (const q of list) {
			const r = this.bodies.get(q.id);
			if (!r) continue;
			this.place(r.body, q.x, q.y, q.a);
			r.body.setLinearVelocity(new Vec2(q.vx ?? 0, q.vy ?? 0));
			r.body.setAngularVelocity(q.w ?? 0);
			r.body.setAwake(true);
		}
	}
	preSolve(c) {
		const a = c.getFixtureA().getBody().rb, b = c.getFixtureB().getBody().rb;
		if (!a?.doc.surface && !b?.doc.surface) return;
		const s = (b?.doc.surface ?? 0) - (a?.doc.surface ?? 0);
		if (a?.doc.surface || b?.doc.surface) {
			const n = c.getWorldManifold(null)?.normal;
			if (!n) return;
			const own = a?.doc.surface ? a : b, up = own === a ? 1 : -1;
			const dir = Math.sign(n.y * up) || 1;
			c.setTangentSpeed((a?.doc.surface && b?.doc.surface ? s : own.doc.surface) * dir * up);
		}
	}
	postSolve(c, imp) {
		const N = imp.normalImpulses;
		let j = 0;
		for (let i = 0; i < N.length; i++) j += N[i] || 0;
		if (j <= 0) return;
		const A = c.getFixtureA().getBody(), B = c.getFixtureB().getBody(), ma = A.isDynamic() ? A.getMass() : 1e400, mb = B.isDynamic() ? B.getMass() : 1e400;
		const mr = ma === 1e400 ? mb : mb === 1e400 ? ma : ma * mb / (ma + mb);
		if (j / mr < .6) return;
		const a = this.bodies.get(A.getUserData()), b = this.bodies.get(B.getUserData());
		const p = c.getWorldManifold(null)?.points?.[0] ?? A.getPosition();
		if (this.hits < 12) {
			this.hits++;
			this.events.push({
				type: "hit",
				a: a?.doc.material ?? "ground",
				b: b?.doc.material ?? "ground",
				j,
				x: p.x,
				y: p.y
			});
		}
		if (!this.doc.settings.destruct) return;
		const e = j * j / (2 * mr);
		for (const r of [a, b]) if (r?.doc.breakable) {
			const g = r.doc.toughness || material(r.doc.material).toughness;
			if (g && e / shapeArea(r.doc.shape) > g) {
				const o = this.smash.get(r.doc.id);
				if (!o || o.e < e) this.smash.set(r.doc.id, {
					e,
					x: p.x,
					y: p.y
				});
			}
		}
	}
	doShatter(id, x, y) {
		const r = this.bodies.get(id);
		if (!r) return;
		const b = r.body, l = b.getLocalPoint(new Vec2(x, y)), A = shapeArea(r.doc.shape), pos = b.getPosition(), ang = b.getAngle();
		const conv = decompose(outline(r.doc.shape), 12), n = Math.max(2, Math.min(14, Math.round(5 + 5 * Math.sqrt(A)))), parts = [];
		const c = Math.cos(ang), s = Math.sin(ang);
		for (const cv of conv) for (const p of shatter(cv, l, Math.max(2, Math.ceil(n / conv.length)), this.rnd)) {
			const g = centroid(p), wx = pos.x + c * g.x - s * g.y, wy = pos.y + s * g.x + c * g.y, v = b.getLinearVelocityFromWorldPoint(new Vec2(wx, wy)), ar = Math.abs(area(p));
			parts.push({
				...r.doc,
				id: `${id}~${++this.spawnSeq}`,
				name: r.doc.name + " 碎片",
				shape: {
					kind: "poly",
					pts: p.map((q) => ({
						x: q.x - g.x,
						y: q.y - g.y
					}))
				},
				x: wx,
				y: wy,
				a: ang,
				vx: v.x,
				vy: v.y,
				w: b.getAngularVelocity(),
				fixed: false,
				breakable: ar > A * .2 && ar > .02
			});
		}
		if (parts.length < 2) return;
		this.removeBody(id);
		parts.forEach((p) => this.addBody(p));
		this.events.push({
			type: "shatter",
			id,
			parts
		});
	}
	setCollide(id, on) {
		const r = this.bodies.get(id);
		if (!r || r.doc.collide === on) return;
		r.doc = {
			...r.doc,
			collide: on
		};
		const q = this.filter(r.doc);
		for (let f = r.body.getFixtureList(); f; f = f.getNext()) f.setFilterData({
			groupIndex: q.filterGroupIndex,
			categoryBits: q.filterCategoryBits,
			maskBits: q.filterMaskBits
		});
	}
	spawn(d) {
		this.addBody(d);
		this.events.push({
			type: "spawn",
			body: d
		});
	}
	despawn(id) {
		if (this.bodies.has(id)) {
			this.removeBody(id);
			this.events.push({
				type: "remove",
				id
			});
		}
	}
	newId(p) {
		return `${p}~${++this.spawnSeq}`;
	}
	forces(dt) {
		const rho = this.doc.settings.airDensity, depth = this.doc.settings.depth;
		if (rho > 0) for (const r of this.bodies.values()) {
			const b = r.body;
			if (!b.isDynamic() || !b.isAwake() || r.doc.drag <= 0) {
				r.dragF = 0;
				continue;
			}
			const v = b.getLinearVelocity(), sp = Math.hypot(v.x, v.y);
			if (sp < .05) {
				r.dragF = 0;
				continue;
			}
			let w;
			if (r.doc.shape.kind === "circle") w = 2 * r.doc.shape.r;
			else {
				const a = b.getAngle(), c = Math.cos(a), s = Math.sin(a), nx = -v.y / sp, ny = v.x / sp, lx = c * nx + s * ny, ly = -s * nx + c * ny;
				let lo = 1e9, hi = -1e9;
				for (const p of r.hull) {
					const q = p.x * lx + p.y * ly;
					if (q < lo) lo = q;
					if (q > hi) hi = q;
				}
				w = hi - lo;
			}
			let k = .5 * rho * r.doc.drag * w * depth * sp;
			k = k / (1 + k * dt / b.getMass());
			r.dragF = k * sp;
			b.applyForceToCenter(new Vec2(-k * v.x, -k * v.y), false);
			const om = b.getAngularVelocity();
			if (om && !r.doc.noRotate) {
				const R = w / 2, kt = .5 * rho * r.doc.drag * depth * R ** 4 * Math.abs(om) * .25;
				b.applyTorque(-om * kt / (1 + kt * dt / b.getInertia()), false);
			}
		}
		for (const [id, r] of this.joints) {
			const d = r.doc;
			if (d.type === "spring" && r.enabled) {
				const A = d.a ? this.bodies.get(d.a).body : this.ground, B = this.bodies.get(d.b).body;
				const pa = A.getWorldPoint(new Vec2(d.la.x, d.la.y)), pb = B.getWorldPoint(new Vec2(d.lb.x, d.lb.y));
				let ux = pb.x - pa.x, uy = pb.y - pa.y;
				const L = Math.hypot(ux, uy);
				if (L < 1e-6) continue;
				ux /= L;
				uy /= L;
				const va = A.getLinearVelocityFromWorldPoint(pa), vb = B.getLinearVelocityFromWorldPoint(pb), rv = (vb.x - va.x) * ux + (vb.y - va.y) * uy;
				const im = (q, p) => {
					if (!q.isDynamic()) return 0;
					const c = q.getWorldCenter(), cr = (p.x - c.x) * uy - (p.y - c.y) * ux, I = q.getInertia() - q.getMass() * q.getLocalCenter().lengthSquared();
					return 1 / q.getMass() + (I > 0 && !q.isFixedRotation() ? cr * cr / I : 0);
				};
				const m = im(A, pa) + im(B, pb);
				if (!m) continue;
				let k = d.k ?? 100, c = d.c ?? 0;
				const stiff = k * m * dt * dt;
				let f;
				if (stiff > .25 || c * m * dt > .5) {
					const g = 1 / (1 + c * m * dt + stiff);
					f = -(k * (L - (d.rest ?? 1)) + (c + k * dt) * rv) * g;
				} else f = -k * (L - (d.rest ?? 1)) - c * rv;
				r.fx = f * ux;
				r.fy = f * uy;
				if (Math.abs(f) > .001) {
					const wake = Math.abs(rv) > .02 || Math.abs(f) * m > .02;
					B.applyForce(new Vec2(f * ux, f * uy), pb, wake);
					A.applyForce(new Vec2(-f * ux, -f * uy), pa, wake);
				}
				if (d.breakable && Math.abs(f) > (d.maxForce ?? 1e9)) {
					this.removeJoint(id);
					this.events.push({
						type: "joint-break",
						id,
						force: Math.abs(f)
					});
				}
				continue;
			}
			const j = r.joint;
			if (!j) continue;
			if (d.motor || r.brake || r.cmd !== void 0 || d.bearing) {
				const m = d.motor, on = (m?.on || r.cmd !== void 0) && !r.brake, lin = d.type === "prismatic";
				const unit = lin ? 1 : Math.PI / 30, tgt = on ? (r.cmd ?? (m ? m.speed * (lin ? m.dir : -m.dir) : 0)) * unit : 0;
				const acc = (m?.accel ?? 0) * unit;
				if (!on) r.cur = 0;
				else r.cur = acc > 0 ? r.cur + Math.max(-acc * dt, Math.min(acc * dt, tgt - r.cur)) : tgt;
				const tq = r.brake ? Math.max(m?.torque ?? 0, 1) * 4 : on ? r.torqueCmd ?? m?.torque ?? 50 : d.bearing ?? 0;
				if (j.enableMotor) {
					j.enableMotor(on || !!r.brake || !!d.bearing);
					j.setMotorSpeed(r.cur);
					if (j.setMaxMotorTorque) j.setMaxMotorTorque(tq);
					else j.setMaxMotorForce(tq);
					if (on && Math.abs(tgt) > 1e-6) {
						j.getBodyB().setAwake(true);
						j.getBodyA().setAwake(true);
					}
				}
			}
			if (d.type === "hydraulic") {
				const c = d.cyl, u = r.cmd ?? c.target, L = c.lo + (c.hi - c.lo) * Math.max(0, Math.min(1, u));
				if (Math.abs(j.target - L) > 1e-6) {
					j.getBodyA().setAwake(true);
					j.getBodyB().setAwake(true);
				}
				j.target = L;
				j.speed = c.speed;
				j.force = c.force;
			}
		}
	}
	step() {
		this.before();
		this.fluid.step(this.dt);
		this.after();
	}
	before() {
		this.logic.step(this.dt);
		this.forces(this.dt);
	}
	/** 流体在 GPU 上计算的步进；计算次序与 step 相同，只是需要等待显卡返回冲量 */
	async stepGpu(g, first, last) {
		this.before();
		const F = this.fluid;
		if (first) F.drain();
		F.emit(this.dt);
		const up = first && F.dirty;
		F.dirty = false;
		await g.step(F, this.dt, up, last);
		F.ms = g.ms;
		this.after();
	}
	after() {
		const s = this.doc.settings, dt = this.dt;
		this.world.step(dt, Math.max(1, Math.round(s.velIter * this.iterScale)), Math.max(1, Math.round(s.posIter * this.iterScale)));
		this.t += dt;
		this.steps++;
		const inv = 1 / dt;
		for (const r of this.bodies.values()) {
			const v = r.body.getLinearVelocity(), w = r.body.getAngularVelocity();
			r.ax = (v.x - r.lvx) * inv;
			r.ay = (v.y - r.lvy) * inv;
			r.al = (w - r.lw) * inv;
			r.lvx = v.x;
			r.lvy = v.y;
			r.lw = w;
		}
		for (const [id, r] of this.joints) {
			if (!r.joint) continue;
			const f = r.joint.getReactionForce(inv);
			r.fx = f.x;
			r.fy = f.y;
			r.torque = r.joint.getReactionTorque(inv);
			const d = r.doc;
			if (!d.breakable || this.steps < 3) continue;
			const F = Math.hypot(f.x, f.y);
			if (d.maxForce && F > d.maxForce || d.maxTorque && Math.abs(r.torque) > d.maxTorque) {
				this.removeJoint(id);
				this.events.push({
					type: "joint-break",
					id,
					force: F
				});
			}
		}
		if (this.smash.size) {
			for (const [id, h] of [...this.smash].slice(0, 6)) this.doShatter(id, h.x, h.y);
			this.smash.clear();
		}
		if (this.steps % 30 === 0) for (const [id, r] of [...this.bodies]) {
			const p = r.body.getPosition();
			if (!Number.isFinite(p.x + p.y) || Math.abs(p.x) > 5e3 || p.y < -500 || p.y > 5e3) this.despawn(id);
		}
		if (this.probes.length) this.record();
		if (this.steps % 4 === 0) this.hits = 0;
	}
	contactForce(r) {
		let fx = 0, fy = 0, n = 0;
		const inv = 1 / this.dt;
		for (let ce = r.body.getContactList(); ce; ce = ce.next) {
			const c = ce.contact;
			if (!c.isTouching()) continue;
			const wm = c.getWorldManifold(null), m = c.getManifold();
			if (!wm) continue;
			const sg = c.getFixtureB().getBody() === r.body ? 1 : -1;
			for (let i = 0; i < m.pointCount; i++) {
				const ni = m.points[i].normalImpulse, ti = m.points[i].tangentImpulse;
				fx += sg * (wm.normal.x * ni + wm.normal.y * ti) * inv;
				fy += sg * (wm.normal.y * ni - wm.normal.x * ti) * inv;
				if (ni > 0) n++;
			}
		}
		return {
			fx,
			fy,
			n
		};
	}
	/** 系统总能量（动能 + 重力势能 + 弹性势能） */
	energy() {
		let e = 0;
		const g = this.gvec();
		for (const r of this.bodies.values()) if (r.body.isDynamic()) {
			const b = r.body, v = b.getLinearVelocity(), c = b.getWorldCenter();
			e += .5 * b.getMass() * v.lengthSquared() + .5 * this.inertia(r) * b.getAngularVelocity() ** 2 - b.getMass() * (g.x * c.x + g.y * c.y);
		}
		for (const r of this.joints.values()) if (r.doc.type === "spring") e += this.springE(r);
		return e;
	}
	springE(r) {
		const d = r.doc, A = d.a ? this.bodies.get(d.a)?.body : this.ground, B = this.bodies.get(d.b)?.body;
		if (!A || !B) return 0;
		const p = A.getWorldPoint(new Vec2(d.la.x, d.la.y)), q = B.getWorldPoint(new Vec2(d.lb.x, d.lb.y));
		return .5 * (d.k ?? 0) * (Math.hypot(p.x - q.x, p.y - q.y) - (d.rest ?? 0)) ** 2;
	}
	inertia(r) {
		const b = r.body;
		return b.isDynamic() ? Math.max(0, b.getInertia() - b.getMass() * b.getLocalCenter().lengthSquared()) : 0;
	}
	record() {
		const g = this.gvec();
		for (let i = 0; i < this.probes.length; i++) {
			const r = this.bodies.get(this.probes[i]);
			if (!r) continue;
			const b = r.body, p = b.getWorldCenter(), v = b.getLinearVelocity(), m = b.getMass(), w = b.getAngularVelocity(), c = this.contactForce(r);
			let jx = 0, jy = 0, ep = 0;
			for (const j of this.joints.values()) {
				if (j.doc.b === r.doc.id) {
					jx += j.fx;
					jy += j.fy;
				} else if (j.doc.a === r.doc.id) {
					jx -= j.fx;
					jy -= j.fy;
				} else continue;
				if (j.doc.type === "spring") ep += this.springE(j);
			}
			this.samples.push([
				i,
				this.t,
				p.x,
				p.y,
				v.x,
				v.y,
				r.ax,
				r.ay,
				b.getAngle(),
				w,
				r.al,
				.5 * m * v.lengthSquared() + .5 * this.inertia(r) * w * w,
				-m * (g.x * p.x + g.y * p.y),
				m * v.x,
				m * v.y,
				m * Math.hypot(r.ax, r.ay),
				Math.hypot(c.fx, c.fy),
				Math.hypot(jx, jy),
				r.dragF,
				ep
			]);
		}
	}
	poses() {
		const out = new Float32Array(this.order.length * 8);
		let k = 0;
		for (const id of this.order) {
			const r = this.bodies.get(id), p = r.body.getPosition(), v = r.body.getLinearVelocity();
			out[k] = p.x;
			out[k + 1] = p.y;
			out[k + 2] = r.body.getAngle();
			out[k + 3] = v.x;
			out[k + 4] = v.y;
			out[k + 5] = r.body.getAngularVelocity();
			out[k + 6] = r.ax;
			out[k + 7] = r.ay;
			k += 8;
		}
		return out;
	}
	contacts(max = 400) {
		const a = [], inv = 1 / this.dt;
		for (let c = this.world.getContactList(); c && a.length < max * 5; c = c.getNext()) {
			if (!c.isTouching()) continue;
			const wm = c.getWorldManifold(null), m = c.getManifold();
			if (wm) for (let i = 0; i < m.pointCount; i++) a.push(wm.points[i].x, wm.points[i].y, wm.normal.x, wm.normal.y, m.points[i].normalImpulse * inv);
		}
		return new Float32Array(a);
	}
	jointForces() {
		const o = {};
		for (const [id, r] of this.joints) o[id] = [
			r.fx,
			r.fy,
			r.torque
		];
		return o;
	}
	jointAngle(id) {
		const r = this.joints.get(id), j = r?.joint;
		if (!r) return 0;
		if (j?.getJointAngle && r.doc.type === "revolute") return j.getJointAngle();
		if (j?.getJointTranslation) return j.getJointTranslation();
		if (j?.length) return j.length();
		const A = r.doc.a ? this.bodies.get(r.doc.a)?.body.getAngle() ?? 0 : 0;
		return (this.bodies.get(r.doc.b)?.body.getAngle() ?? 0) - A - r.doc.ref;
	}
	jointSpeed(id) {
		const r = this.joints.get(id), j = r?.joint;
		if (!r) return 0;
		if (r.doc.type === "prismatic") return j?.getJointSpeed() ?? 0;
		return (this.bodies.get(r.doc.b)?.body.getAngularVelocity() ?? 0) - (r.doc.a ? this.bodies.get(r.doc.a)?.body.getAngularVelocity() ?? 0 : 0);
	}
};
// src/core/model.ts
const DEFAULT_SETTINGS = {
	gravity: 9.81,
	gravityAngle: -90,
	airDensity: 1.225,
	frictionScale: 1,
	hz: 120,
	velIter: 10,
	posIter: 4,
	timeScale: 1,
	ground: true,
	depth: .1,
	destruct: true
};
const DEFAULT_FLUIDS = [
	{
		id: "water",
		name: "水",
		density: 1e3,
		viscosity: .02,
		color: "#2f8fd8"
	},
	{
		id: "honey",
		name: "高黏度液体",
		density: 1400,
		viscosity: .6,
		color: "#d9962a"
	},
	{
		id: "oil",
		name: "轻油",
		density: 700,
		viscosity: .08,
		color: "#b8a83a"
	}
];
function emptyScene(name = "未命名场景") {
	return {
		version: 1,
		name,
		settings: { ...DEFAULT_SETTINGS },
		layers: [{
			id: "L1",
			name: "主图层",
			visible: true,
			locked: false,
			isolated: false
		}],
		bodies: [],
		joints: [],
		fluid: {
			radius: .05,
			max: 4e3,
			quality: "fast",
			defs: DEFAULT_FLUIDS.map((d) => ({ ...d })),
			blocks: [],
			emitters: [],
			drains: []
		},
		logic: {
			nodes: [],
			wires: []
		}
	};
}
export { SimWorld, emptyScene };
