# Newen 2.5D | Teams Arena patch

Apply `patch.apply(source)` after `.newen-pvp-native/pvp_patch.py:patch_world`.
Apply `patch.patch_html(out)` after the existing `patch_html`. Both operations replace anchors strictly. The original 2.5D actor painters, power timing, sound and effect renderers are reused, with no new graphics/audio and no duplicate game. On the lowest graphics profile the squad sprites are repainted less often; collision and allowed area targets do not depend on graphics quality.

Three variants per size are built from existing stone, crystal and ember biomes, each with its own shape/size by format. Practice ends when all actors on a team fall, not when the first falls. There is no friendly damage. The player's ally slots and opponents have CPU AI unless assigned to a connected remote member. The cockpit shows ally/rival survivor counts and health, and dead local players can watch their squad without further movement/casting. The campaign path, chosen character, equipment, skin, position, HP and quest stage are restored on exit. This component does not write ranking scores or campaign rewards.

## Browser API

- `NewenArenaTeams.options()`: current setup fields (`#practiceSize`, `#practiceLayout`, equipment/skin fields).
- `await NewenArenaTeams.start({size, layout, roundId, remoteSeats, seatHeroes})`: host. `size` is 1, 3 or 5; layout 0, 1 or 2. The host is `a0`. Remaining seats are `a1…a(N−1)` and `b0…b(N−1)`. All unspecified seats are bots. `remoteSeats` is a map to hero IDs or objects `{hero, armed, skin}`. `seatHeroes` is an optional explicit choice for each bot. The visible hero is selected by the player in normal use; supplied `player` is supported for tests or explicitly identified online rounds.
- `NewenArenaTeams.snapshot()`: plain payload in host mode; null on guests / outside an arena. Contains size/layout/roundId, host clock, winner/team outcome, actors (seat, team, hero, hp/hpMax, relative x/z, side, row/col, slot/castAt, movement, options), recent numbered effect events. Position/damage/match outcome never originate from guests.
- `await NewenArenaTeams.start({guestSeat, snapshot, onGuestCommand})`: guest. The callback is synchronous and receives `{dx,dz,slot?}`. The network layer must associate the seat with the actual connection, not trust a seat name sent by an unknown client.
- `applySnapshot(snapshot)`: guest only, matched by round, size/layout, known actor IDs/heroes/team and finite range/health. Stale clocks are rejected. Guest time, HP, visuals and outcomes are replayed, not simulated independently.
- `command(seat, {dx,dz,slot?,seq?})`: host validates remote/alive seat, optional monotonic sequence, normalized motion and valid cooldown. No coordinates, damage, score or player binding accepted. Movement expires in .42 s. Only host commands enter this API.
- `release(seat)`: a disconnected owner's host-side actor becomes a bot, keeping its HP and position. Association, disconnect detection and room UI are transport responsibilities.
- `active()`: `{guest,roundId,localSeat,size,waiting,outcome}` or null. `stop()` restores campaign.
- Existing test-only `NewenLocalDuel` still works (adds `units` and `title`).

## QA

`node .newen-parity/arena/check.cjs` builds the actual reviewed 2.5D wrapper in memory using existing patches, opens it in Chromium and plays all 9 variants, using ordinary game's `strike` & movement interfaces. It also exercises host commands/snapshots and guest replication in separate browser contexts, with snapshot handoff rather than real internet matchmaking. Root transport must additionally verify two real browsers in the same room across the chosen service and networks. This local implementation makes no promises about ranking server availability, native mobile install or release.
