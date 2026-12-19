/* Records what a portal page does, frame by frame, after each click and key press. Run this whole file in the page. It
   presses nothing and changes no record.

   reviewKit.report(most)               what was recorded since the last report, with the most lines per step (16)
   reviewKit.focusLog()                 where focus went since the last call, and the ring each control showed
   reviewKit.record(name, time)         record now, for a change no click or key starts
   reviewKit.slow(times)                run motion that many times slower, so a screenshot can catch it; slow(1) ends it
   reviewKit.frames(address, widths)    show a page at narrow widths, side by side over this one
   reviewKit.watchFrames()              record in those frames, once they have loaded
   reviewKit.closeFrames()              take the frames away */
(function install(view, label) {
  'use strict';

  const RECORD_TIME = 1500;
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
  const ORDER = ['TWICE', 'CLIPPED', 'TEXT', 'SNAP', 'SLOW', 'DIP', 'BLINK', 'JUMP', 'VANISH', 'POPIN', 'OVERSHOOT', 'PHANTOM'];
  const ICON = /(^|[\s-])(fa|glyphicon|icon|chevron|caret|arrow)([\s-]|$)/;
  const SIDES = ['top', 'left', 'width', 'height'];
  const page = view.document;
  const steps = [];
  const focused = [];
  let recording = false;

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

    return arrival.opacity > 0.9 && !arrival.moving && last.width > 20
      ? ['POPIN at ' + Math.round(arrival.time) + 'ms']
      : [];
  }

  async function record(name, time) {
    if (recording) {
      // A quick second press is part of the step already being recorded.
      return;
    }
    recording = true;

    const first = snapshot();
    const started = view.performance.now();
    const frames = [];
    const arrivals = new Map();
    const clipped = new Map();

    while (frames.length === 0 || view.performance.now() - started < (time || RECORD_TIME)) {
      await nextFrame();

      const shown = snapshot();
      const now = view.performance.now() - started;

      shown.forEach(function (box, element) {
        if (!first.has(element) && !arrivals.has(element)) {
          arrivals.set(element, {
            time: now,
            opacity: opacityOf(element),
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
    const lines = doublesIn(first, last, frames).concat(textChangesIn(first, last));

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
    recording = false;
  }

  const ownTimeout = view.setTimeout;
  let slowing = 0;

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

  function inFrames(method, most) {
    return frameViews().map(function (frame) {
      const kit = frame.contentWindow.reviewKit;

      return kit ? kit[method](most) : '';
    });
  }

  view.reviewKit = {
    record: record,
    report: function (most) {
      const own = steps.splice(0).map(function (step) {
        const shown = step.lines.slice(0, most || 16);
        const left = step.lines.length - shown.length;

        return '# ' + label + step.name + ' (' + step.frames + ' frames, slowest ' + step.slowest + 'ms, '
          + step.lines.length + ' found)\n' + shown.join('\n') + (left > 0 ? '\nand ' + left + ' more' : '');
      });

      return own.concat(inFrames('report', most)).filter(Boolean).join('\n');
    },
    focusLog: function () {
      return focused.splice(0).map(function (line) { return label + line; }).concat(inFrames('focusLog')).filter(Boolean).join('\n');
    },
    slow: slow,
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
      slow(1);
      view.removeEventListener('pointerdown', onPress, true);
      view.removeEventListener('keydown', onKey, true);
      view.removeEventListener('focusin', onFocus, true);
    }
  };
})(window, '');
