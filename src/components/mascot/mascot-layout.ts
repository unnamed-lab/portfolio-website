import type { Anchor } from "./mascot-waypoints";

/** Read stable layout boxes only at refresh. Each y is a foot contact, in viewport pixels. */
export function measureRoute(main: HTMLElement, mobile: boolean, size: number): Anchor[] {
  const width = document.documentElement.clientWidth;
  const height = window.innerHeight;
  const max = Math.max(1, document.documentElement.scrollHeight - height);
  const box = (selector: string): DOMRect => main.querySelector(selector)!.getBoundingClientRect();
  const top = (selector: string): number => box(selector).top + window.scrollY;
  const portrait = box("#home figure");
  const actions = box("#home h1 + p + div");
  const lastAction = box("#home a:last-child");
  const card = box("#work article");
  const gutter = card.left;
  const edge = width - gutter + Math.min(gutter / 2, 48);
  const trim = Math.min(1, gutter * 1.48 / size);
  const centre = mobile ? edge : (card.right + box("#work article:nth-of-type(2)").left) / 2;
  const lane = mobile ? trim : Math.min(1, 62 / size);
  const stacked = width < 1024;
  const heroY = Math.min(height - 22, (stacked ? actions.bottom + 40 : portrait.bottom + 15) + window.scrollY);
  const room = width - lastAction.right > 90 && heroY >= actions.bottom + window.scrollY;
  const heroX = stacked ? (room ? width - gutter - 36 : edge) : portrait.left - 42;
  const marks: Anchor[] = [{ at: 0, x: heroX, y: heroY, id: "home", scale: stacked && !room ? trim : 1 }];
  const level = Math.min(height * .55, 620);
  const add = (at: number, x: number, floor: number, scale: number, options: Partial<Anchor> = {}): void => {
    if (at <= marks[marks.length - 1].at || at >= max) return;
    marks.push({ at, x, y: floor - at, scale, arc: 0, track: true, ...options });
  };
  const rail = (at: number, id?: string): void => add(at, edge, at + level, trim, { id, look: -1 });

  // Cross behind the tilted print, then turn in the clear band above the gallery.
  const work = top("#work");
  const first = card.top + window.scrollY;
  const inspect = Math.max(290, first - Math.min(460, level));
  if (stacked) rail(Math.min(inspect - 250, Math.max(100, heroY - level)));
  add(Math.max(60, inspect - 395), edge, work, trim, { arc: mobile ? 6 : 22 });
  rail(inspect - 210);
  if (mobile) {
    add(inspect - 110, edge, first - 10, trim);
    add(inspect, card.right - 38, first, .86, { id: "work", pose: "Inspect", look: -1, hold: 45 });
    add(inspect + 110, edge, first, trim);
  } else {
    add(inspect - 160, edge, first - 4, lane);
    add(inspect, centre, first - 4, lane, { id: "work", pose: "Inspect", look: -1, hold: 68 });
  }

  const rule = top("#technical-work");
  const divider = rule - level;
  add(divider - 180, centre, rule - 8, lane, { track: false, arc: 16 });
  add(divider, mobile ? edge : centre + (edge - centre) * .56, rule, lane, { id: "technical-work", arc: 10 });
  add(divider + 150, edge, rule, trim);

  const diagram = box("#thinking figure");
  const flow = diagram.top + window.scrollY;
  const point = flow + Math.min(190, diagram.height / 2) - level;
  const approach = top("#thinking") - level;
  rail(approach - 90);
  add(approach + 70, diagram.right - diagram.width * .22, approach + level + 45, .92);
  rail(approach + 148);
  add(point, edge, point + level, trim, { id: "thinking", pose: mobile ? "Inspect" : "Point", hold: 115, look: -1 });
  rail(top("#stack") - level, "stack");
  rail(top("#about") - level, "about");

  // Reserve scroll room for both the counters and the farewell even on tall displays.
  const metrics = top("#impact dl");
  const count = Math.min(max - 220, metrics - height * .78);
  const research = Math.min(count - 300, top("#beyond") - level + 115);
  const beyondRule = top("#beyond > div") + 8;
  rail(research - 165, "about");
  add(research, mobile ? card.right - 40 : box("#beyond article:last-child").left + 90,
    beyondRule, .9, { id: "beyond", pose: mobile ? undefined : "Inspect", look: -1, hold: 55 });
  add(research + 145, edge, beyondRule + 8, trim);
  add(count, edge, metrics + 60, trim, { id: "impact", pose: "Point", look: -1, hold: 90 });
  const contact = top("#contact");
  const title = box("#contact h2");
  const endX = Math.min(width - gutter - 36, title.right + (mobile ? 38 : 78));
  add(Math.max(count + 100, max - 230), edge, contact - 4, trim, { id: "impact" });
  marks.push({ at: max, x: endX, y: contact - max, scale: .95, track: true, arc: 8,
    id: "contact", pose: "Wave", look: -1, hold: 38 });
  return marks;
}
