'use strict';
// Ironforge's tailoring supplier, Poranna Snowbraid (5154), stands beside the tailoring trainer (5153), but Bombus
// Finespindle (5128) and Burbik Gearspanner (5163) within 60 yards sell the same thread, and a city hub keeps one
// seller: the first by distance and id. A profession guide's buys (`beside`, the profession's trainers) keep hers.

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Data } = require('../tools/lib/dsl/data');
const { buildCandidates } = require('../tools/lib/dsl/candidates');

const FRAME = { c: 0, left: -713.591, right: -1504.216, top: -4569.241, bottom: -5096.846 };
const npc = (id, name, x, y) => ({ id, name, faction: 'A', roles: ['vendor'], spawns: { 1455: { f: 'l', pts: [[x, y]] } } });
const data = new Data({
	'map-frames': { forever: { 1455: FRAME } },
	zones: { 1455: { id: 1455, name: 'Ironforge', type: 3 } },
	npcs: {
		5100: npc(5100, 'Fillius Fizzlespinner', 38.5, 73.76),
		5128: npc(5128, 'Bombus Finespindle', 39.55, 33.9),
		5153: npc(5153, 'Jormund Stonebrow', 43.23, 28.71),
		5154: npc(5154, 'Poranna Snowbraid', 43.24, 28.4),
		// As near the trainer as Poranna: the lower id of the two is kept.
		8681: npc(8681, 'Outfitter Eric', 43.5, 28.6),
		5163: npc(5163, 'Burbik Gearspanner', 46.42, 27.06),
	},
});
const kept = (opts) =>
	buildCandidates(data, [5100, 5128, 5154, 5163, 8681].map((id) => ({ npc: id })), { sides: ['Alliance'], ref: null, ...opts })
		.candidates.map((c) => c.npc)
		.sort((a, b) => a - b);

test('of one city hub\'s sellers, the one beside the profession\'s trainer', () => {
	assert.deepEqual(kept({ beside: [5153] }), [5100, 5154], 'Poranna, and Fillius across the city');
	assert.deepEqual(kept({ beside: [5153], ref: { map: 1455, x: 46.4, y: 27 } }), [5100, 5154], 'also when the last goal was at Burbik');
	assert.deepEqual(kept({}), [5100, 5128, 5163], 'without trainers: as before');
});
