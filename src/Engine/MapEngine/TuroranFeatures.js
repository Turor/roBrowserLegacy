/**
 * Engine/MapEngine/TuroranFeatures.js
 *
 * Turoran server feature bits (ZC 0x0EF1). Each plugin that has a feature sends the packet with
 * its own bits, so they are OR-ed into Session.turoranFeatures.
 */

import Network from 'Network/NetworkManager.js';
import PACKET from 'Network/PacketStructure.js';
import Session from 'Engine/SessionStorage.js';

/**
 * @enum {number}
 */
export const TURORAN_FEATURE = {
	/** turoran_subcell: the server moves on sub-cell positions */
	SUBCELL: 0x04,
	/** turoran_subcell: the server takes 0x0EEE, ground skills at an exact point */
	SUBCELL_SKILLS: 0x08
};

function onFeatures(pkt) {
	Session.turoranFeatures = (Session.turoranFeatures | pkt.features) >>> 0;
}

export default function TuroranFeaturesEngine() {
	Session.turoranFeatures = 0;
	Network.hookPacket(PACKET.ZC.TURORAN_FEATURES, onFeatures);
}
