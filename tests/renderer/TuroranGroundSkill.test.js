import { describe, it, expect } from 'vitest';
import PACKET from 'Network/PacketStructure.js';

describe('TURORAN_USE_SKILL_TOGROUND_FINE (0x0EEE)', () => {
	it('builds <skill lv>.W <skill id>.W <fx>.L <fy>.L, 14 bytes', () => {
		const pkt = new PACKET.CZ.TURORAN_USE_SKILL_TOGROUND_FINE();
		pkt.selectedLevel = 5;
		pkt.SKID = 87;
		pkt.fx = 47 * 256 + 97;
		pkt.fy = 41 * 256 + 207;
		const buf = pkt.build();
		const v = new DataView(buf.buffer);
		expect(buf.buffer.byteLength).toBe(14);
		expect(v.getUint16(0, true)).toBe(0x0eee);
		expect(v.getUint16(2, true)).toBe(5);
		expect(v.getUint16(4, true)).toBe(87);
		expect(v.getInt32(6, true)).toBe(47 * 256 + 97);
		expect(v.getInt32(10, true)).toBe(41 * 256 + 207);
	});

	it('parses 0x0EF1 feature bits', () => {
		expect(PACKET.ZC.TURORAN_FEATURES.size).toBe(6);
	});
});

