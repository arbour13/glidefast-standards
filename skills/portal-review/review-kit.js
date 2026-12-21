/* Records what a portal page does, frame by frame, as it loads and after each click and key press, until it settles.
   Run this whole file in the page. It presses nothing and changes no record.

   reviewKit.report(most)               what was recorded since the last report, with the most lines per step (16)
   reviewKit.focusLog()                 where focus went since the last call, and the ring each control showed
   reviewKit.record(name, time)         record now, for a change no click or key starts
   reviewKit.load(address, widths)      open a page in frames and record it from its first frame, as a fresh load
   reviewKit.trace(selector, gap)       the last step's strength and place of what matches, every gap ms (50)
   reviewKit.freeze(time)               hold the page still that long after the next click, for a screenshot; thaw() ends it
   reviewKit.slow(times)                run motion that many times slower, so a screenshot can catch it; slow(1) ends it
   reviewKit.frames(address, widths)    show a page at narrow widths, side by side over this one
   reviewKit.watchFrames()              record in those frames, once they have loaded
   reviewKit.closeFrames()              take the frames away */
(function install(view, label) {
  'use strict';

  // Long enough for a slow server to answer.
  const RECORD_TIME = 3000;
  // A press this soon after another is part of the same step. A later one ends that step and starts its own.
  const SAME_PRESS = 800;
  // Frames further apart than this hide what happened between them.
  const THIN_TIME = 100;
  // A step goes on until nothing has changed for this long, and no longer than the most.
  const QUIET_TIME = 700;
  const RECORD_MOST = 8000;
  // Fainter than this is not on show.
  const FAINT = 0.05;
  const LOAD_TIME = 12000;
  const SLOW_TIME = 500;
  const WATCHED = [
    'boxShadow',
    'opacity',
    'backgroundColor',
    'borderTopColor',
    'borderTopWidth',
    'borderRadius'
  ];
  const SKIPPED = /^(script|style|path|option|br)$/i;
  // Tab has the focus log, and a held key is not yet a step.
  const MOVES_FOCUS = ['Tab', 'Shift', 'Control', 'Alt', 'Meta'];
  // The order findings are listed in, the surest faults first.
  const ORDER = ['RESTART', 'OVERLAP', 'TWICE', 'UNEVEN', 'CLIPPED', 'TEXT', 'SNAP', 'SLOW', 'DIP', 'BLINK', 'JUMP', 'VANISH', 'POPIN', 'OVERSHOOT', 'PHANTOM'];
  const ICON = /(^|[\s-])(fa|glyphicon|icon|chevron|caret|arrow)([\s-]|$)/;
  const SIDES = ['top', 'left', 'width', 'height'];
  const page = view.document;
  const steps = [];
  const focused = [];
  let lastFrames = [];
  let recording = null;

  if (view.reviewKit) {
    view.reviewKit.stop();
  }

  function elementsIn(root) {
    return Array.from(root.querySelectorAll('*')).flatMap(function (element) {
      return element.shadowRoot ? [element].concat(elementsIn(element.shadowRoot)) : [element];
    });
  }

  function parentOf(element) {
    const root = element.getRootNode();

    return element.parentElement || root.host || null;
  }

  function nameOf(element) {
    const classes = Array.from(element.classList).filter(function (name) {
      return !/^ng-/.test(name);
    });
    const text = element.getAttribute('aria-label') || element.innerText || element.placeholder || '';

    return element.tagName.toLowerCase()
      + (element.id ? '#' + element.id.slice(0, 24) : '')
      + classes.slice(0, 3).map(function (name) { return '.' + name; }).join('')
      + ' "' + text.replace(/\s+/g, ' ').trim().slice(0, 30) + '"';
  }

  // How strongly everything around an element lets it show. Parents come first, so theirs is known already.
  function strengthOver(element, shown) {
    const parent = parentOf(element);

    return shown.has(parent) ? shown.get(parent).seen : parent ? opacityOf(parent) : 1;
  }

  function snapshot() {
    const shown = new Map();

    elementsIn(page.body).forEach(function (element) {
      const box = element.getBoundingClientRect();

      if (SKIPPED.test(element.tagName) || box.width < 2 || box.height < 2 || box.bottom < 0 || box.top > view.innerHeight) {
        return;
      }
      if (element.checkVisibility && !element.checkVisibility({ visibilityProperty: true })) {
        return;
      }

      const style = view.getComputedStyle(element);

      const isIcon = ICON.test(element.getAttribute('class') || '');
      const glyph = isIcon ? view.getComputedStyle(element, '::before') : null;

      shown.set(element, {
        text: element.childElementCount === 0 ? element.textContent.trim() : '',
        font: style.fontWeight + ' ' + style.fontSize,
        overflow: style.overflowY,
        seen: Number(style.opacity) * strengthOver(element, shown),
        turn: style.transform + ' ' + style.rotate + (glyph ? ' ' + glyph.content + ' ' + glyph.transform : ''),
        top: box.top,
        left: box.left,
        width: box.width,
        height: box.height,
        look: WATCHED.map(function (property) { return style[property]; })
      });
    });

    return shown;
  }

  function opacityOf(element) {
    let opacity = 1;

    for (let at = element; at; at = parentOf(at)) {
      opacity *= Number(view.getComputedStyle(at).opacity);
    }

    return opacity;
  }

  function isMoving(element) {
    for (let at = element; at; at = parentOf(at)) {
      if (at.getAnimations().length > 0) {
        return true;
      }
    }

    return false;
  }

  function nextFrame() {
    return new Promise(function (resolve) {
      view.requestAnimationFrame(resolve);
    });
  }

  function dipsOf(element, first, last, frames) {
    return WATCHED.flatMap(function (property, index) {
      if (first.look[index] !== last.look[index]) {
        return [];
      }

      const changed = frames.filter(function (frame) {
        const then = frame.shown.get(element);

        return then && then.look[index] !== first.look[index];
      });

      if (changed.length < 2) {
        return [];
      }

      const middle = changed[Math.floor(changed.length / 2)].shown.get(element).look[index];

      return ['DIP ' + property + ' ' + first.look[index].slice(0, 40) + ' to ' + middle.slice(0, 40) + ', '
        + Math.round(changed[0].time) + ' to ' + Math.round(changed[changed.length - 1].time) + 'ms'];
    });
  }

  // A turn or an icon swap that happens between one frame and the next.
  function snapsOf(element, first, last, frames) {
    if (first.turn === last.turn) {
      return [];
    }

    const turns = frames.reduce(function (seen, frame) {
      const then = frame.shown.get(element);

      return then && !seen.includes(then.turn) ? seen.concat(then.turn) : seen;
    }, [first.turn]);

    return turns.length === 2 ? ['SNAP turned or swapped with no motion'] : [];
  }

  // Text that stands in two places at once for a moment, such as a list drawn again before the old one has gone.
  function doublesIn(first, last, frames) {
    function placesIn(shown) {
      const places = new Map();

      shown.forEach(function (box, element) {
        if (box.text.length > 2) {
          places.set(box.text, (places.get(box.text) || []).concat({
            element: element,
            box: box
          }));
        }
      });

      return places;
    }

    function countIn(places, text) {
      return (places.get(text) || []).length;
    }

    const before = placesIn(first);
    const after = placesIn(last);
    const doubled = new Map();

    frames.slice(0, -1).forEach(function (frame) {
      placesIn(frame.shown).forEach(function (places, text) {
        const apart = places.some(function (place) {
          return Math.abs(place.box.top - places[0].box.top) > 12 || Math.abs(place.box.left - places[0].box.left) > 12;
        });

        if (apart && places.length > Math.max(1, countIn(before, text), countIn(after, text))) {
          doubled.set(text, (doubled.get(text) || []).concat(frame.time));
        }
      });
    });

    return Array.from(doubled.entries()).filter(function (entry) {
      return entry[1].length > 1;
    }).map(function (entry) {
      return 'TWICE ' + Math.round(entry[1][0]) + ' to ' + Math.round(entry[1][entry[1].length - 1]) + 'ms :: "'
        + entry[0].slice(0, 30) + '"';
    });
  }

  // Text whose weight or size changed, found by its words, since a list may be drawn again with new elements.
  function textChangesIn(first, last) {
    const before = new Map();
    const changes = [];

    function keyOf(element, box) {
      return element.tagName + ' ' + box.text;
    }

    first.forEach(function (box, element) {
      const key = keyOf(element, box);

      if (box.text.length > 1) {
        before.set(key, before.has(key) && before.get(key) !== box.font ? '' : box.font);
      }
    });
    last.forEach(function (box, element) {
      const was = before.get(keyOf(element, box));

      if (was && was !== box.font) {
        changes.push('TEXT ' + was + ' to ' + box.font + ' :: "' + box.text.slice(0, 30) + '"');
      }
    });

    return Array.from(new Set(changes));
  }

  // A box that clips what is in it only while it changes cuts off the shadow of a panel that fills it.
  function clipsShadow(element, box) {
    if (parseFloat(view.getComputedStyle(element).overflowClipMargin) > 0) {
      return false;
    }

    return elementsIn(element).some(function (inside) {
      const edge = inside.getBoundingClientRect();

      return Math.abs(edge.bottom - element.getBoundingClientRect().bottom) < 3 && edge.width > box.width * 0.9
        && view.getComputedStyle(inside).boxShadow !== 'none';
    });
  }

  function movesOf(element, first, last, frames) {
    return SIDES.flatMap(function (side) {
      const whole = Math.abs(last[side] - first[side]);
      let before = first[side];
      let biggest = 0;
      let biggestAt = 0;
      let travelled = 0;
      let startedAt = null;
      let endedAt = 0;

      frames.forEach(function (frame) {
        const then = frame.shown.get(element);

        if (!then) {
          return;
        }

        const step = Math.abs(then[side] - before);

        if (step > 0.5) {
          startedAt = startedAt === null ? frame.time : startedAt;
          endedAt = frame.time;
        }

        travelled += step;
        before = then[side];
        if (step > biggest) {
          biggest = step;
          biggestAt = frame.time;
        }
      });

      if (biggest > 8 && biggest >= whole * 0.6) {
        return ['JUMP ' + side + ' ' + Math.round(biggest) + 'px of ' + Math.round(whole) + ' at ' + Math.round(biggestAt) + 'ms'];
      }
      if (whole > 20 && endedAt - startedAt > SLOW_TIME) {
        return ['SLOW ' + side + ' ' + Math.round(whole) + 'px over ' + Math.round(endedAt - startedAt) + 'ms'];
      }
      if (travelled > whole + 12) {
        return ['OVERSHOOT ' + side + ' moved ' + Math.round(travelled) + 'px, ended ' + Math.round(whole) + 'px away'];
      }

      return [];
    });
  }

  // What arrived after the step began, followed from when it first showed: whether it moved or eased in, and whether it
  // lost ground on the way.
  function entranceOf(element, frames) {
    const boxes = frames.map(function (frame) {
      const box = frame.shown.get(element);

      return box && box.seen > FAINT ? {
        time: frame.time,
        seen: box.seen,
        top: box.top,
        left: box.left
      } : null;
    }).filter(Boolean);
    const end = boxes[boxes.length - 1];
    let restart = '';

    boxes.slice(1).forEach(function (box, index) {
      const before = boxes[index];
      const away = Math.abs(box.top - end.top) - Math.abs(before.top - end.top);

      if (restart === '' && before.seen - box.seen > 0.1 && end.seen > box.seen) {
        restart = 'dimmed from ' + before.seen.toFixed(2) + ' to ' + box.seen.toFixed(2) + ' at ' + Math.round(box.time) + 'ms';
      }
      if (restart === '' && away > 4 && before.top !== boxes[0].top) {
        restart = 'moved back ' + Math.round(away) + 'px at ' + Math.round(box.time) + 'ms';
      }
    });

    return {
      seen: boxes.length > 0,
      restart: restart,
      eased: boxes.length > 0 && (boxes[0].seen < 0.9 * end.seen || Math.abs(boxes[0].top - end.top) > 4)
    };
  }

  // What stands in the page now, and what stood there and has gone or is only passing through.
  function overlapsIn(first, last, frames) {
    const seen = new Map();

    frames.forEach(function (frame) {
      const words = Array.from(frame.shown.entries()).filter(function (entry) {
        return entry[1].text.length > 2 && entry[1].seen > 0.15;
      });
      const old = words.filter(function (entry) { return !last.has(entry[0]); });
      const fresh = words.filter(function (entry) { return last.has(entry[0]) && !first.has(entry[0]); });

      fresh.forEach(function (one) {
        old.forEach(function (other) {
          const a = one[1];
          const b = other[1];
          const wide = Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left);
          const high = Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top);

          if (wide > 0 && high > 0 && wide * high > 0.3 * Math.min(a.width * a.height, b.width * b.height)) {
            seen.set(one[0], (seen.get(one[0]) || []).concat({
              time: frame.time,
              words: '"' + a.text.slice(0, 24) + '" over "' + b.text.slice(0, 24) + '"'
            }));
          }
        });
      });
    });

    return Array.from(seen.values()).filter(function (times) {
      return times[times.length - 1].time - times[0].time > 30;
    }).map(function (times) {
      return 'OVERLAP old and new on show together, ' + Math.round(times[0].time) + ' to '
        + Math.round(times[times.length - 1].time) + 'ms :: ' + times[0].words;
    });
  }

  function wordsIn(element) {
    return element.tagName + ' ' + element.textContent.replace(/\s+/g, ' ').trim().slice(0, 80);
  }

  // Something drawn again as a new element that takes on its fill or strength a second time, such as the chosen filter.
  function redrawsIn(last, frames, arrivals) {
    const gone = new Map();

    frames.forEach(function (frame) {
      frame.shown.forEach(function (box, element) {
        if (!last.has(element)) {
          gone.set(element, box);
        }
      });
    });

    const before = new Map(Array.from(gone.entries()).map(function (entry) {
      return [wordsIn(entry[0]), entry[1]];
    }));

    return Array.from(arrivals.keys()).filter(function (element) {
      return last.has(element);
    }).flatMap(function (element) {
      const was = before.get(wordsIn(element));
      const start = arrivals.get(element).box;
      const end = last.get(element);

      if (!was || Math.abs(was.top - end.top) > 4 || Math.abs(was.left - end.left) > 4) {
        return [];
      }

      return ['opacity', 'backgroundColor'].filter(function (property) {
        const index = WATCHED.indexOf(property);

        return was.look[index] === end.look[index] && start.look[index] !== end.look[index];
      }).map(function (property) {
        return 'RESTART ' + property + ' drawn again from ' + start.look[WATCHED.indexOf(property)] + ' :: ' + nameOf(element);
      });
    });
  }

  // Items of one list where some came in with motion and others were just there.
  function unevenIn(last, entrances) {
    const lists = new Map();

    entrances.forEach(function (entrance, element) {
      const parent = parentOf(element);

      if (entrance.seen && last.has(element) && last.get(element).height > 24 && parent) {
        const kinds = lists.get(parent) || new Map();
        const kind = element.tagName + ' ' + (element.classList[0] || '');

        lists.set(parent, kinds.set(kind, (kinds.get(kind) || []).concat(entrance)));
      }
    });

    return Array.from(lists.entries()).flatMap(function (entry) {
      return Array.from(entry[1].values()).filter(function (items) {
        const eased = items.filter(function (item) { return item.eased; }).length;

        return items.length > 1 && eased > 0 && eased < items.length;
      }).map(function (items) {
        return 'UNEVEN ' + items.filter(function (item) { return item.eased; }).length + ' of ' + items.length
          + ' items came in with motion :: ' + nameOf(entry[0]);
      });
    });
  }

  function findingsFor(element, first, last, frames, arrival) {
    const missing = frames.filter(function (frame) {
      return !frame.shown.has(element);
    });

    if (first && last) {
      const blink = missing.length > 0
        ? ['BLINK ' + Math.round(missing[0].time) + ' to ' + Math.round(missing[missing.length - 1].time) + 'ms']
        : [];

      return blink.concat(dipsOf(element, first, last, frames), snapsOf(element, first, last, frames), movesOf(element, first, last, frames));
    }
    if (first) {
      // Gone within about two frames of the press, so nothing could have been seen easing.
      return first.width > 20 && missing[0].time < 50 ? ['VANISH at ' + Math.round(missing[0].time) + 'ms'] : [];
    }
    if (!last) {
      return ['PHANTOM from ' + Math.round(arrival.time) + 'ms'];
    }

    // Followed only while it can be seen: what moves while it is clear is only taking its place.
    const visible = frames.filter(function (frame) {
      return frame.shown.has(element) && frame.shown.get(element).seen > FAINT;
    });
    const jumps = visible.length > 1
      ? movesOf(element, visible[0].shown.get(element), last, visible).filter(function (move) { return move.startsWith('JUMP'); })
      : [];
    const restarts = arrival.entrance.restart === '' ? [] : ['RESTART ' + arrival.entrance.restart];

    return restarts.concat(jumps, arrival.opacity > 0.9 && !arrival.moving && last.width > 20
      ? ['POPIN at ' + Math.round(arrival.time) + 'ms']
      : []);
  }

  function isSame(one, other) {
    if (one.size !== other.size) {
      return false;
    }

    return Array.from(one.entries()).every(function (entry) {
      const box = entry[1];
      const then = other.get(entry[0]);

      return then !== undefined && box.seen === then.seen && box.turn === then.turn && box.text === then.text
        && SIDES.every(function (side) { return Math.abs(box[side] - then[side]) < 0.5; })
        && box.look.every(function (value, index) { return value === then.look[index]; });
    });
  }

  async function record(name, time) {
    if (recording) {
      if (view.performance.now() - recording.started > SAME_PRESS) {
        recording.next = recording.next || {
          name: name,
          first: snapshot(),
          started: view.performance.now()
        };
      }

      return;
    }

    let step = {
      name: name,
      first: snapshot(),
      started: view.performance.now(),
      time: time
    };

    while (step) {
      recording = step;
      await recordStep(step);
      step = step.next;
    }

    recording = null;
  }

  async function recordStep(step) {
    const name = step.name;
    const time = step.time;
    const first = step.first;
    const started = step.started;
    const frames = [];
    const arrivals = new Map();
    const clipped = new Map();
    let before = first;
    let changedAt = 0;

    function goesOn() {
      const spent = view.performance.now() - started;

      if (step.next) {
        return false;
      }

      return time ? spent < time : spent < RECORD_TIME || (spent - changedAt < QUIET_TIME && spent < RECORD_MOST);
    }

    while (frames.length === 0 || goesOn()) {
      await nextFrame();

      const drawn = snapshot();
      const now = view.performance.now() - started;
      const same = isSame(drawn, before);
      // A frame like the last one shares its record, so a long step stays small.
      const shown = same ? before : drawn;

      before = shown;
      changedAt = same ? changedAt : now;

      shown.forEach(function (box, element) {
        if (!first.has(element) && !arrivals.has(element)) {
          arrivals.set(element, {
            time: now,
            box: box,
            opacity: box.seen,
            moving: isMoving(element)
          });
        }
        // Looked at on every frame, since the panel inside can arrive after the box that clips it.
        if (box.overflow !== 'visible' && !clipped.has(element)
          && (!first.has(element) || first.get(element).overflow === 'visible') && clipsShadow(element, box)) {
          clipped.set(element, now);
        }
      });
      frames.push({
        time: now,
        shown: shown
      });
    }

    const last = frames[frames.length - 1].shown;
    const found = new Map();
    const entrances = new Map();

    arrivals.forEach(function (arrival, element) {
      arrival.entrance = entranceOf(element, frames);
      entrances.set(element, arrival.entrance);
    });
    lastFrames = frames;

    const lines = doublesIn(first, last, frames).concat(textChangesIn(first, last), overlapsIn(first, last, frames),
      redrawsIn(last, frames, arrivals), unevenIn(last, entrances));

    clipped.forEach(function (time, element) {
      const after = last.get(element);

      if (!after || after.overflow === 'visible') {
        lines.push('CLIPPED shadow from ' + Math.round(time) + 'ms :: ' + nameOf(element));
      }
    });
    Array.from(first.keys()).concat(Array.from(arrivals.keys())).forEach(function (element) {
      const findings = findingsFor(element, first.get(element), last.get(element), frames, arrivals.get(element));

      found.set(element, findings.map(function (finding) { return finding.split(' ')[0]; }));
      findings.forEach(function (finding) {
        // What a box does, its contents do with it: only the outermost is listed.
        for (let at = parentOf(element); at; at = parentOf(at)) {
          if ((found.get(at) || []).includes(finding.split(' ')[0])) {
            return;
          }
        }
        lines.push(finding + ' :: ' + nameOf(element));
      });
    });

    lines.sort(function (one, other) {
      return ORDER.indexOf(one.split(' ')[0]) - ORDER.indexOf(other.split(' ')[0]);
    });
    steps.push({
      name: name,
      frames: frames.length,
      slowest: Math.round(Math.max.apply(null, frames.map(function (frame, index) {
        return frame.time - (index > 0 ? frames[index - 1].time : 0);
      }))),
      lines: lines
    });
  }

  const ownTimeout = view.setTimeout;
  let slowing = 0;
  let freezeTime = 0;
  let frozen = false;
  let kept = [];
  let paused = [];

  // The page's motion and timers stand still, so a screenshot shows one moment of a change.
  function freeze(time) {
    thaw();
    freezeTime = time;
    view.setTimeout = function (work, delay) {
      const rest = Array.prototype.slice.call(arguments, 2);

      return ownTimeout.call(view, function () {
        if (frozen) {
          kept.push(function () { work.apply(view, rest); });

          return;
        }

        work.apply(view, rest);
      }, delay);
    };
  }

  function holdStill() {
    function hold() {
      if (frozen) {
        page.getAnimations().forEach(function (animation) {
          // One that has ended would start over when it is played again.
          if (animation.playState === 'running') {
            animation.pause();
            paused.push(animation);
          }
        });
        view.requestAnimationFrame(hold);
      }
    }

    frozen = true;
    hold();
  }

  function thaw() {
    if (frozen) {
      frozen = false;
      paused.splice(0).forEach(function (animation) { animation.play(); });
    }

    freezeTime = 0;
    view.setTimeout = ownTimeout;
    kept.splice(0).forEach(function (work) { work(); });
  }

  function trace(selector, gap) {
    const names = [];
    let shownAt = -Infinity;
    let was = '';

    return lastFrames.map(function (frame) {
      const line = Array.from(frame.shown.entries()).filter(function (entry) {
        return entry[0].matches(selector);
      }).map(function (entry) {
        if (!names.includes(entry[0])) {
          names.push(entry[0]);
        }

        return '#' + (names.indexOf(entry[0]) + 1) + ' ' + entry[1].seen.toFixed(2) + ' at ' + Math.round(entry[1].top);
      }).join(', ');

      if (line === was || frame.time - shownAt < (gap || 50)) {
        return '';
      }

      was = line;
      shownAt = frame.time;

      return Math.round(frame.time) + 'ms  ' + line;
    }).filter(Boolean).join('\n');
  }

  // Motion and the timers that clean up after it both stretch, so they stay in step.
  function slow(times) {
    slowing = times > 1 ? times : 0;
    view.setTimeout = slowing === 0 ? ownTimeout : function (work, time) {
      const rest = Array.prototype.slice.call(arguments, 2);

      return ownTimeout.apply(view, [work, (time || 0) * slowing].concat(rest));
    };

    function pace() {
      page.getAnimations().forEach(function (animation) {
        animation.playbackRate = slowing === 0 ? 1 : 1 / slowing;
      });
      if (slowing > 0) {
        view.requestAnimationFrame(pace);
      }
    }

    pace();
  }

  function ringOf(element) {
    for (let at = element, up = 0; at && up < 5; at = parentOf(at), up += 1) {
      const style = view.getComputedStyle(at);

      if (style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0) {
        return (up > 0 ? 'on a parent, ' : '') + style.outlineWidth + ' ' + style.outlineColor;
      }
    }

    return 'NO OUTLINE, check by eye';
  }

  function onPress(event) {
    const target = event.composedPath()[0];

    if (freezeTime > 0) {
      ownTimeout.call(view, holdStill, freezeTime);
      freezeTime = 0;
    }

    record('click ' + nameOf(target.closest('a, button, [role], select, input, li') || target));
  }

  function onKey(event) {
    if (!MOVES_FOCUS.includes(event.key)) {
      record('key ' + event.key + ' on ' + nameOf(page.activeElement));
    }
  }

  function onFocus(event) {
    const target = event.composedPath()[0];

    if (target.nodeType !== 1) {
      return;
    }
    // A ring may ease in, so it is read a moment later.
    view.setTimeout(function () {
      const box = target.getBoundingClientRect();

      focused.push(nameOf(target) + ' | ' + ringOf(target) + ' | '
        + Math.round(box.width) + 'x' + Math.round(box.height) + ' at ' + Math.round(box.left) + ',' + Math.round(box.top));
    }, 250);
  }

  view.addEventListener('pointerdown', onPress, true);
  view.addEventListener('keydown', onKey, true);
  view.addEventListener('focusin', onFocus, true);

  function frameViews() {
    return Array.from(page.querySelectorAll('iframe[data-review-frame]'));
  }

  function inFrames(method) {
    const given = Array.prototype.slice.call(arguments, 1);

    return frameViews().map(function (frame) {
      const kit = frame.contentWindow.reviewKit;

      return kit ? kit[method].apply(null, given) : '';
    });
  }

  view.reviewKit = {
    record: record,
    report: function (most) {
      const own = steps.splice(0).map(function (step) {
        const shown = step.lines.slice(0, most || 16);
        const left = step.lines.length - shown.length;

        return '# ' + label + step.name + ' (' + step.frames + ' frames, slowest ' + step.slowest + 'ms, '
          + step.lines.length + ' found' + (step.slowest > THIN_TIME ? ', TOO FEW FRAMES to trust, bring the tab to the front and repeat' : '') + ')\n' + shown.join('\n') + (left > 0 ? '\nand ' + left + ' more' : '');
      });

      return own.concat(inFrames('report', most)).filter(Boolean).join('\n');
    },
    focusLog: function () {
      return focused.splice(0).map(function (line) { return label + line; }).concat(inFrames('focusLog')).filter(Boolean).join('\n');
    },
    slow: slow,
    freeze: freeze,
    thaw: thaw,
    trace: function (selector, gap) {
      return [trace(selector, gap)].concat(inFrames('trace', selector, gap)).filter(Boolean).join('\n');
    },
    load: function (address, widths) {
      view.reviewKit.frames(address, widths || [view.innerWidth]);

      return Promise.all(frameViews().map(async function (frame) {
        // The frame holds an empty page until the address answers.
        while (!frame.contentDocument || !frame.contentDocument.body || frame.contentWindow.location.href === 'about:blank') {
          await nextFrame();
        }

        install(frame.contentWindow, frame.getAttribute('data-review-frame') + 'px: ');

        return frame.contentWindow.reviewKit.record('load ' + address, LOAD_TIME);
      }));
    },
    frames: function (address, widths) {
      view.reviewKit.closeFrames();

      const cover = page.createElement('div');

      cover.setAttribute('data-review-cover', '');
      cover.style.cssText = 'position: fixed; inset: 0; z-index: 2147483647; display: flex; gap: 24px; overflow: auto; background: #777;';
      widths.forEach(function (width) {
        const frame = page.createElement('iframe');

        frame.setAttribute('data-review-frame', width);
        frame.src = address;
        frame.style.cssText = 'flex: none; width: ' + width + 'px; height: 100%; border: 0; background: #fff;';
        cover.append(frame);
      });
      page.body.append(cover);
    },
    watchFrames: function () {
      frameViews().forEach(function (frame) {
        install(frame.contentWindow, frame.getAttribute('data-review-frame') + 'px: ');
      });
    },
    closeFrames: function () {
      page.querySelectorAll('[data-review-cover]').forEach(function (cover) {
        cover.remove();
      });
    },
    stop: function () {
      thaw();
      slow(1);
      view.removeEventListener('pointerdown', onPress, true);
      view.removeEventListener('keydown', onKey, true);
      view.removeEventListener('focusin', onFocus, true);
    }
  };
})(window, '');
