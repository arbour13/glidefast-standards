/* Finds layout faults in a page as it stands. Run this whole file in the page. It reads and changes nothing.

   layoutCheck.run()                      the faults on this page, each kind once with a count
   layoutCheck.pages(addresses, widths)   the same for each page, loaded in a frame at each width

   TEXT OVER TEXT           words drawn over other words
   TEXT AT THE EDGE         words within 4px of the side of the box they sit in
   BUTTON OUTSIDE           a button past the edge of its panel or card
   BUTTONS OUT OF LINE      stacked buttons of one width whose sides miss by a few pixels
   NOT ROUND IN A PILL      an icon button inside something with pill-shaped ends that is not round itself */
(function () {
  'use strict';

  const PANELS = '.panel, .panel-body, .modal-content, [class*=card]';
  const PRESSED = 'button, a, .btn, [role=button], [role=switch], i[ng-click], span[ng-click]';
  const HIDDEN = /sr-only|offscreen/;
  const UNREAD = /^(SCRIPT|STYLE|NOSCRIPT|OPTION)$/;
  const LOAD_MOST = 30000;
  const SETTLE_TIME = 2500;

  function nameOf(element) {
    return [element.tagName.toLowerCase()].concat(Array.from(element.classList).filter(function (name) {
      return !/^ng-/.test(name);
    }).slice(0, 2)).join('.');
  }

  function wordsOf(element) {
    return '"' + (element.textContent.trim() || element.getAttribute('aria-label') || element.title || '').replace(/\s+/g, ' ').slice(0, 24) + '"';
  }

  function elementsIn(root) {
    return Array.from(root.querySelectorAll('*')).flatMap(function (element) {
      return [element].concat(element.shadowRoot ? elementsIn(element.shadowRoot) : []);
    });
  }

  function isShown(element) {
    const box = element.getBoundingClientRect();

    return box.width > 2 && box.height > 2 && element.checkVisibility({
      visibilityProperty: true,
      opacityProperty: true
    });
  }

  function isFilled(style) {
    const parts = style.backgroundColor.match(/[\d.]+/g);

    return Boolean(parts) && (parts.length < 4 || Number(parts[3]) > 0.02);
  }

  function cornerOf(style, box) {
    const corner = style.borderTopLeftRadius;

    return /%/.test(corner) ? parseFloat(corner) / 100 * Math.min(box.width, box.height) : parseFloat(corner) || 0;
  }

  function run(target) {
    const view = target || window;
    const page = view.document;
    const found = new Map();

    function add(kind, detail) {
      const entry = found.get(kind) || {
        count: 0,
        detail: detail
      };

      entry.count += 1;
      found.set(kind, entry);
    }

    // Each line of words, cut to what the boxes around it let show.
    function linesOf(element, node) {
      const range = page.createRange();
      const around = [];

      for (let at = element; at && at !== page.body; at = at.parentElement) {
        around.push({
          style: view.getComputedStyle(at),
          box: at.getBoundingClientRect()
        });
      }

      range.selectNodeContents(node);

      return Array.from(range.getClientRects()).map(function (box) {
        return around.reduce(function (line, outer) {
          if (outer.style.overflowX === 'visible' && outer.style.overflowY === 'visible' && outer.style.clipPath === 'none') {
            return line;
          }

          return Object.assign({}, line, {
            left: Math.max(line.left, outer.box.left),
            top: Math.max(line.top, outer.box.top),
            right: Math.min(line.right, outer.box.right),
            bottom: Math.min(line.bottom, outer.box.bottom)
          });
        }, {
          element: element,
          // A header or bar that stays put is meant to pass over the page.
          stays: around.some(function (outer) { return /fixed|sticky/.test(outer.style.position); }),
          left: box.left,
          top: box.top,
          right: box.right,
          bottom: box.bottom
        });
      }).filter(function (line) {
        return line.right - line.left > 3 && line.bottom - line.top > 3;
      });
    }

    function readLines() {
      const walker = page.createTreeWalker(page.body, view.NodeFilter.SHOW_TEXT);
      let lines = [];

      while (walker.nextNode()) {
        const node = walker.currentNode;
        const element = node.parentElement;

        if (node.data.trim() && element && !UNREAD.test(element.tagName) && !HIDDEN.test(element.className) && isShown(element)) {
          lines = lines.concat(linesOf(element, node));
        }
      }

      return lines.filter(function (line) { return !line.stays; }).sort(function (one, other) { return one.top - other.top; });
    }

    function checkOverlap(lines) {
      lines.forEach(function (one, index) {
        for (let next = index + 1; next < lines.length && lines[next].top < one.bottom - 3; next += 1) {
          const other = lines[next];
          const wide = Math.min(one.right, other.right) - Math.max(one.left, other.left);
          const high = Math.min(one.bottom, other.bottom) - Math.max(one.top, other.top);

          if (wide > 3 && high > 4 && !one.element.contains(other.element) && !other.element.contains(one.element)) {
            add('TEXT OVER TEXT ' + nameOf(one.element) + ' and ' + nameOf(other.element),
              wordsOf(one.element) + ' and ' + wordsOf(other.element) + ' by ' + Math.round(high) + 'px');
          }
        }
      });
    }

    // The box that words sit in is the nearest one with an edge to see.
    function checkEdge(line) {
      for (let at = line.element; at && at !== page.body; at = at.parentElement) {
        const style = view.getComputedStyle(at);
        const outer = at.parentElement ? view.getComputedStyle(at.parentElement) : null;
        const hasBorder = parseFloat(style.borderLeftWidth) > 0 && style.borderLeftColor !== 'rgba(0, 0, 0, 0)';
        const hasFill = (isFilled(style) || style.backgroundImage !== 'none')
          && !(outer && isFilled(outer) && outer.backgroundColor === style.backgroundColor);

        if (hasBorder || hasFill) {
          const box = at.getBoundingClientRect();
          const left = line.left - box.left;
          const isBox = box.width >= 60 && box.width < page.documentElement.clientWidth - 2 && !/^(INPUT|BUTTON|SPAN|MARK)$/.test(at.tagName);

          if (isBox && left < 4 && left > -2) {
            add('TEXT AT THE EDGE ' + nameOf(at), wordsOf(line.element) + ' ' + Math.round(left) + 'px from the left');
          }

          return;
        }
      }
    }

    function checkButtons() {
      const buttons = Array.from(page.querySelectorAll('.btn, button')).filter(isShown).map(function (element) {
        return {
          element: element,
          box: element.getBoundingClientRect()
        };
      }).filter(function (button) { return button.box.width > 60; });

      buttons.forEach(function (button) {
        const panel = button.element.closest(PANELS);
        const edge = panel ? panel.getBoundingClientRect() : null;
        const past = edge ? Math.max(button.box.right - edge.right, edge.left - button.box.left) : 0;

        if (past > 1) {
          add('BUTTON OUTSIDE ' + nameOf(panel), wordsOf(button.element) + ' by ' + Math.round(past) + 'px');
        }

        buttons.forEach(function (under) {
          const gap = under.box.top - button.box.bottom;
          const off = Math.abs(button.box.left - under.box.left);

          if (under !== button && gap >= -1 && gap < 24 && Math.abs(button.box.width - under.box.width) < 12 && off > 1 && off < 16) {
            add('BUTTONS OUT OF LINE ' + nameOf(button.element), wordsOf(button.element) + ' and ' + wordsOf(under.element) + ' by ' + Math.round(off) + 'px');
          }
        });
      });
    }

    function readsAsWords(node) {
      if (node.nodeType !== 3) {
        return Array.from(node.childNodes).some(readsAsWords);
      }

      // An icon font's glyph is a character too.
      return node.data.trim() !== '' && !/[\ue000-\uf8ff]/.test(node.data) && !HIDDEN.test(node.parentElement.className)
        && node.parentElement.getBoundingClientRect().width > 2;
    }

    // A field and its button are often side by side in the markup, so what is inside a pill is found by its place.
    function checkPills() {
      const shown = elementsIn(page).filter(isShown).map(function (element) {
        const box = element.getBoundingClientRect();

        return {
          element: element,
          box: box,
          corner: cornerOf(view.getComputedStyle(element), box)
        };
      });
      const pills = shown.filter(function (one) {
        const style = view.getComputedStyle(one.element);
        const isDrawn = isFilled(style) || (parseFloat(style.borderTopWidth) > 0 && style.borderTopStyle !== 'none');

        return isDrawn && one.box.height >= 20 && one.box.height <= 80 && one.box.width >= one.box.height * 1.2
          && one.corner >= one.box.height / 2 - 1;
      });

      shown.filter(function (one) {
        return one.element.matches(PRESSED) && one.box.width <= 64 && one.box.height <= 64 && !readsAsWords(one.element);
      }).forEach(function (button) {
        const pill = pills.find(function (one) {
          return one.element !== button.element && !button.element.contains(one.element)
            && button.box.left >= one.box.left - 2 && button.box.right <= one.box.right + 2
            && button.box.top >= one.box.top - 2 && button.box.bottom <= one.box.bottom + 2;
        });

        if (pill && (Math.abs(button.box.width - button.box.height) > 1 || button.corner < button.box.height / 2 - 1)) {
          add('NOT ROUND IN A PILL ' + nameOf(button.element) + ' in ' + nameOf(pill.element), wordsOf(button.element) + ' '
            + Math.round(button.box.width) + 'x' + Math.round(button.box.height) + ', corners ' + Math.round(button.corner) + 'px');
        }
      });
    }

    const lines = readLines();

    checkOverlap(lines);
    lines.forEach(checkEdge);
    checkButtons();
    checkPills();

    return Array.from(found.entries()).map(function (entry) {
      return entry[0] + ' :: ' + entry[1].detail + (entry[1].count > 1 ? ' x' + entry[1].count : '');
    });
  }

  function pause(time) {
    return new Promise(function (resolve) { window.setTimeout(resolve, time); });
  }

  // A page has settled when it has stopped growing.
  async function settled(frame) {
    const started = Date.now();
    let count = -1;
    let changedAt = started;

    while (Date.now() - started < LOAD_MOST) {
      await pause(200);

      const page = frame.contentDocument;
      const now = page && page.URL !== 'about:blank' && page.readyState === 'complete' ? page.querySelectorAll('*').length : -1;

      if (now !== count) {
        count = now;
        changedAt = Date.now();
      }
      if (count > 0 && Date.now() - changedAt > SETTLE_TIME) {
        return true;
      }
    }

    return false;
  }

  async function pages(addresses, widths) {
    const results = [];

    for (const address of addresses) {
      results.push(...await Promise.all(widths.map(async function (width) {
        const frame = document.createElement('iframe');

        frame.src = address;
        frame.style.cssText = 'position: fixed; inset: 0 auto auto 0; z-index: 2147483647; width: ' + width + 'px; height: 1000px; border: 0; background: #fff;';
        document.body.append(frame);

        const isSettled = await settled(frame);
        const lines = isSettled ? run(frame.contentWindow) : ['NOT CHECKED, the page did not settle'];

        frame.remove();

        return '# ' + address + ' at ' + width + 'px\n' + (lines.join('\n') || 'nothing found');
      })));
    }

    return results.join('\n');
  }

  window.layoutCheck = {
    run: run,
    pages: pages
  };
}());
