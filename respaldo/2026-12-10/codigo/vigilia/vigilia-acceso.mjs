// Pure access/loot rules. Production inputs must come from server-verified
// siege, authenticated character, clock and encounter {}. No client writes.
export const HOUR = 3_600_000;
const sides = new Set(["originarios","colonos"]);
const id = s => typeof s === "string" && /^[\w-]{1,100}$/.test(s);
const time = n => Number.isSafeInteger(n) && n >= 0;
export const mountFor = side => side === "originarios" ? "biobio-puma" : side === "colonos" ? "biobio-corcel" : null;
export function validateRound(round) {
 if (!round || !sides.has(round.side) || !id(round.id) || !time(round.wonAt) || !time(round.wonAt+HOUR)) return null;
 return {id:round.id, side:round.side, wonAt:round.wonAt, until:round.wonAt+HOUR};
}
export function access(round, hero, now) {
 const cycle = validateRound(round);
 if (!cycle || !hero || !id(hero.id) || !id(hero.account) || hero.side!==cycle.side || !time(now) || now<cycle.wonAt || now>=cycle.until) return null;
 return {round:cycle.id,side:hero.side,owner:hero.account,hero:hero.id,entry:now,until:cycle.until,next:0};
}
export function recordDefeat(run, hero, encounterId, now, {bosses=[],items=[]}={}) {
 if (!run || !hero || !id(hero.id) || !id(hero.account) || run.hero!==hero.id || run.owner!==hero.account || run.side!==hero.side ||
     !sides.has(run.side)||!id(run.round)||!time(run.entry)||!time(run.until)||!time(now)||now<run.entry||
     !Number.isInteger(run.next)||run.next<0||run.next>=9||bosses.length!==9||new Set(bosses).size!==9||!bosses.every(id)||bosses[run.next]!==encounterId) return null;
 const item=items[run.next];
 if (!item||item.faction!==run.side||item.id!==`umbral-mitico-${run.side}-${run.next}`||!["weapon","armor","back"].includes(item.slot)) return null;
 const owner={owner:run.owner,hero:run.hero,side:run.side,bound:true};
 const loot=[{...owner,item:item.id}];
 const next={...run,next:run.next+1};
 if(next.next===9 && now<run.until) loot.push({...owner,item:mountFor(run.side),permanent:true});
 return {run:next,loot};
}
export function canRide(reward,hero) {
 return !!(reward?.permanent&&hero&&reward.item===mountFor(hero.side)&&reward.side===hero.side&&reward.owner===hero.account&&reward.hero===hero.id);
}
