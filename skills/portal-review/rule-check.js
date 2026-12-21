/* Checks a portal against the rules a person has stated, such as "links in cards are ghost buttons". Run this whole file
   in a page of the portal, in the same browser the person is signed in to. It reads pages and changes no record.

   ruleCheck.looks(selector)                   group what matches by how it looks, most common first
   ruleCheck.hovers(selector)                  compare every control at rest and hovered, and list what looks wrong
   ruleCheck.page(rules)                       check the page as it stands, with any open menu or dialog
   ruleCheck.pages(rules, addresses, widths)   load each page in a frame at each width and check it
   ruleCheck.uncovered(rules)                  list what is on the page that no rule of its own covers
   ruleCheck.table(results)                    the results as text, failures first

   A rule is an object:
     rule        the rule in the person's words
     find        a selector for everything the rule covers
     except      a selector for what it leaves out (optional)
     like        a selector for one element known to be right. Its look is remembered for later pages at the same
                 width, so check a page that shows it first. Or
     expect      the values themselves, such as { "border-radius": "4px" }. Or
     oneOf       the values a theme allows, such as { "font-size": ["14px", "16px"] }. Only what draws is checked: text
                 colors and sizes where there are words, and border colors where there is a border
     properties  with like, the properties compared (a sensible set if left out)
     when        a selector that must match something for the rule to count, such as html[data-theme="dark"] (optional)
     states      any of "rest", "hover", and "focus" (all three if left out, or rest alone with oneOf) */
(function () {
  'use strict';

  const PROPERTIES = [
    'background-color',
    'background-image',
    'border-top-color',
    'border-top-width',
    'border-top-style',
    'border-top-left-radius',
    'box-shadow',
    'color',
    'font-size',
    'font-weight',
    'height',
    'padding-left',
    'padding-top',
    'text-decoration-line',
    'outline-color',
    'outline-style',
    'outline-width',
    'outline-offset'
  ];
  const STATES = {
    hover: /:hover(?![\w-])/g,
    focus: /:focus-visible(?![\w-])|:focus-within(?![\w-])|:focus(?![\w-])/g
  };
  const MARK = 'data-rule-check';
  // Holds motion still while looks are read, an element's layers included. The unused ids outweigh a theme's own rules.
  const STILL = ':is(#rule-check#rule-check#rule-check, *), :is(#rule-check#rule-check#rule-check, *)::before, '
    + ':is(#rule-check#rule-check#rule-check, *)::after { transition: none !important; }';
  const SETTLE_TIME = 2500;
  const LOAD_MOST = 30000;

  function rootsIn(root) {
    return Array.from(root.querySelectorAll('*')).reduce(function (roots, element) {
      return element.shadowRoot ? roots.concat(rootsIn(element.shadowRoot)) : roots;
    }, [root]);
  }

  function findAll(page, selector) {
    return rootsIn(page).flatMap(function (root) {
      return Array.from(root.querySelectorAll(selector));
    });
  }

  function isShown(element) {
    const box = element.getBoundingClientRect();

    return box.width > 1 && box.height > 1
      && (!element.checkVisibility || element.checkVisibility({ visibilityProperty: true }));
  }

  function nameOf(element) {
    const text = element.getAttribute('aria-label') || element.innerText || '';
    const classes = Array.from(element.classList).filter(function (name) {
      return !/^ng-/.test(name);
    });

    return element.tagName.toLowerCase() + classes.slice(0, 3).map(function (name) { return '.' + name; }).join('')
      + ' "' + text.replace(/\s+/g, ' ').trim().slice(0, 40) + '"';
  }

  /* A script can't put the pointer over an element, so each rule for hover or focus also answers to an attribute while
     the page is checked. Its selector is added to in place, not copied, since a browser can drop a value that holds a
     variable when a rule is copied. The same rule wins as would for a person. Returns a function that puts them back. */
  function addTwins(page) {
    const added = new Map();

    function walk(owner) {
      let rules = null;

      try {
        rules = owner.cssRules;
      } catch (error) {
        // A stylesheet from another site can't be read.
        unread.add(owner.href || 'a stylesheet');
        return;
      }

      Array.from(rules).forEach(function (rule) {
        if (rule.styleSheet) {
          walk(rule.styleSheet);
        }
        if (rule.cssRules && rule.cssRules.length > 0) {
          walk(rule);
        }
        // One sheet can be used in several places.
        if (rule.selectorText && !added.has(rule)) {
          const own = rule.selectorText;
          const twin = Object.keys(STATES).reduce(function (selector, state) {
            return selector.replace(STATES[state], '[' + MARK + '~=' + state + ']');
          }, own);

          if (twin !== own) {
            rule.selectorText = own + ', ' + twin;
            if (rule.selectorText === own) {
              // Parts such as a scrollbar's thumb take no attribute, and no rule is checked on them.
              skipped.add(own);
            } else {
              added.set(rule, own);
            }
          }
        }
      });
    }

    const stills = rootsIn(page).map(function (root) {
      const still = page.createElement('style');

      still.textContent = STILL;
      (root.head || root).append(still);

      return still;
    });

    rootsIn(page).forEach(function (root) {
      Array.from(root.styleSheets).concat(Array.from(root.adoptedStyleSheets || [])).forEach(walk);
    });

    return function () {
      stills.forEach(function (still) {
        still.remove();
      });
      added.forEach(function (own, rule) {
        rule.selectorText = own;
      });
    };
  }

  const unread = new Set();
  const skipped = new Set();

  // One color can be written two ways, as rgb() or as color(srgb), so both are put in the same form.
  function sameForm(value) {
    return value.replace(/color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+))?\)/g, function (whole, red, green, blue, alpha) {
      const parts = [red, green, blue].map(function (part) { return Math.round(Number(part) * 255); });

      return alpha === undefined || Number(alpha) === 1
        ? 'rgb(' + parts.join(', ') + ')'
        : 'rgba(' + parts.concat(Number(alpha)).join(', ') + ')';
    });
  }

  function lookOf(element, state, properties, layer) {
    const view = element.ownerDocument.defaultView;
    const marked = [];

    if (state !== 'rest') {
      // A pointer over an element is over everything that holds it. Focus is on the element alone.
      for (let at = element; at; at = state === 'hover' ? at.parentElement || at.getRootNode().host : null) {
        at.setAttribute(MARK, state);
        marked.push(at);
      }
    }

    const style = view.getComputedStyle(element);
    const look = {};

    properties.forEach(function (property) {
      look[property] = sameForm(style.getPropertyValue(property));
    });

    (layer || []).forEach(function (property) {
      ['::before', '::after'].forEach(function (part) {
        look[part + property] = view.getComputedStyle(element, part).getPropertyValue(property);
      });
    });

    marked.forEach(function (at) {
      at.removeAttribute(MARK);
    });

    return look;
  }

  // Values are written the way the browser writes them, so "4px" and "#fff" compare with what it reports.
  function asComputed(page, values) {
    const probe = page.createElement('span');

    Object.keys(values).forEach(function (property) {
      probe.style.setProperty(property, values[property]);
    });
    page.body.append(probe);

    const look = lookOf(probe, 'rest', Object.keys(values));

    probe.remove();

    return look;
  }

  // The color of a border or an outline that isn't drawn makes no difference.
  function isDrawn(property, look) {
    if (property === 'border-top-color') {
      return look['border-top-width'] !== '0px';
    }
    if (/^outline-(color|width|offset)$/.test(property)) {
      return look['outline-style'] !== 'none';
    }

    return true;
  }

  function hasWords(element) {
    return /^(INPUT|SELECT|TEXTAREA)$/.test(element.tagName) || Array.from(element.childNodes).some(function (node) {
      return node.nodeType === 3 && node.data.trim() !== '';
    });
  }

  // Whether a property shows on an element at all, so a value nobody sees is not called wrong.
  function isSeen(element, property, look) {
    const side = /^border-(top|right|bottom|left)-color$/.exec(property);

    if (/^(color|font-.*|line-height)$/.test(property)) {
      return hasWords(element);
    }
    if (side) {
      const style = element.ownerDocument.defaultView.getComputedStyle(element);

      return style.getPropertyValue('border-' + side[1] + '-width') !== '0px'
        && style.getPropertyValue('border-' + side[1] + '-style') !== 'none'
        && !/, 0\)$/.test(look[property]);
    }
    if (property === 'background-color') {
      return !/, 0\)$/.test(look[property]);
    }

    return true;
  }

  // The look of each rule's right element, by rule, state, and width, for pages that don't show that element.
  const remembered = new Map();

  function rightLook(rule, state, model, properties) {
    const key = rule.rule + '|' + state + '|' + widthNow;

    if (model) {
      remembered.set(key, drawnLook(model, state, properties));
    }

    return remembered.get(key) || null;
  }

  let widthNow = 0;

  function checkRule(page, rule) {
    const model = rule.like ? findAll(page, rule.like).filter(isShown)[0] : null;
    const covered = findAll(page, rule.find).filter(function (element) {
      return isShown(element) && element !== model && !(rule.except && element.matches(rule.except));
    });
    const result = {
      rule: rule.rule,
      checked: covered.length,
      failures: [],
      note: ''
    };

    if (rule.oneOf) {
      return checkAllowed(page, rule, covered, result);
    }

    const expected = rule.expect ? asComputed(page, rule.expect) : null;
    const properties = expected ? Object.keys(expected) : rule.properties || PROPERTIES;

    (rule.states || ['rest', 'hover', 'focus']).forEach(function (state) {
      const right = expected || rightLook(rule, state, model, properties);

      if (!right) {
        result.note = 'not checked, as nothing matching ' + rule.like + ' has been seen yet at this width';

        return;
      }

      covered.forEach(function (element) {
        const look = drawnLook(element, state, properties);
        const wrong = properties.filter(function (property) {
          return look[property] !== right[property] && (isDrawn(property, look) || isDrawn(property, right));
        });

        if (wrong.length > 0) {
          result.failures.push({
            name: nameOf(element),
            state: state,
            wrong: wrong.map(function (property) {
              return property + ' is ' + look[property] + ', not ' + right[property];
            })
          });
        }
      });
    });

    return result;
  }

  function checkAllowed(page, rule, covered, result) {
    const properties = Object.keys(rule.oneOf);
    const allowed = {};

    properties.forEach(function (property) {
      allowed[property] = new Set(rule.oneOf[property].map(function (value) {
        const one = {};

        one[property] = value;

        return asComputed(page, one)[property];
      }));
    });

    (rule.states || ['rest']).forEach(function (state) {
      covered.forEach(function (element) {
        const look = drawnLook(element, state, properties);
        const wrong = properties.filter(function (property) {
          return !allowed[property].has(look[property]) && isSeen(element, property, look);
        });

        if (wrong.length > 0) {
          result.failures.push({
            name: nameOf(element),
            state: state,
            wrong: wrong.map(function (property) {
              return property + ' is ' + look[property] + ', which the theme does not have';
            })
          });
        }
      });
    });

    return result;
  }

  /* What is on the page that no rule of its own covers, grouped by its tag and classes. A rule that finds everything, such
     as one for the allowed colors, doesn't count. Each group needs a rule, or a reason it has none. */
  function uncovered(rules) {
    const own = rules.filter(function (rule) { return !/(^|[\s,>])\*\s*(,|$)/.test(rule.find); });
    const groups = new Map();

    findAll(document, 'body *').filter(function (element) {
      const style = getComputedStyle(element);
      const draws = hasWords(element) || /^(IMG|SVG|VIDEO|CANVAS|IFRAME)$/i.test(element.tagName)
        || !/, 0\)$/.test(style.backgroundColor) || style.backgroundImage !== 'none' || style.boxShadow !== 'none'
        || ['top', 'right', 'bottom', 'left'].some(function (side) {
          return style.getPropertyValue('border-' + side + '-width') !== '0px';
        });

      return draws && isShown(element) && !(element.parentElement && element.parentElement.closest('svg'))
        && !own.some(function (rule) { return element.matches(rule.find) && !(rule.except && element.matches(rule.except)); });
    }).forEach(function (element) {
      const key = nameOf(element).replace(/ ".*/, '');
      const group = groups.get(key) || { count: 0, example: nameOf(element) };

      group.count += 1;
      groups.set(key, group);
    });

    return Array.from(groups.values()).sort(function (one, other) {
      return other.count - one.count;
    }).map(function (group) {
      return group.count + ' x ' + group.example;
    }).join('\n');
  }

  function checkPage(page, rules) {
    const removeTwins = addTwins(page);

    widthNow = page.defaultView.innerWidth;
    try {
      return rules.filter(function (rule) {
        return !rule.when || page.querySelector(rule.when);
      }).map(function (rule) {
        return checkRule(page, rule);
      });
    } finally {
      removeTwins();
    }
  }

  function wait(time) {
    return new Promise(function (resolve) {
      setTimeout(resolve, time);
    });
  }

  // Loaded once the page's elements have stopped changing for a moment.
  async function settled(frame) {
    const started = Date.now();
    let count = -1;
    let since = Date.now();

    while (Date.now() - started < LOAD_MOST) {
      await wait(150);

      const page = frame.contentDocument;
      // A new frame holds an empty page until the real one arrives.
      const arrived = page && page.URL !== 'about:blank' && page.readyState === 'complete';
      const now = arrived ? page.querySelectorAll('*').length : -1;

      if (now !== count) {
        count = now;
        since = Date.now();
      }
      if (count > 0 && Date.now() - since >= SETTLE_TIME) {
        return true;
      }
    }

    return false;
  }

  async function checkPages(rules, addresses, widths) {
    const results = [];

    for (const address of addresses) {
      for (const width of widths || [1440, 390]) {
        const frame = document.createElement('iframe');

        frame.src = address;
        frame.style.cssText = 'position: fixed; left: 0; top: 0; z-index: 2147483647; width: ' + width + 'px; height: 100vh; border: 0; background: #fff;';
        document.body.append(frame);

        const quiet = await settled(frame);

        results.push({
          page: address,
          width: width,
          title: frame.contentDocument ? frame.contentDocument.title : '',
          note: quiet ? '' : 'the page never settled, so check it by hand',
          results: frame.contentDocument ? checkPage(frame.contentDocument, rules) : []
        });
        frame.remove();
      }
    }

    return results;
  }

  function looks(selector, properties) {
    const groups = new Map();
    const removeTwins = addTwins(document);

    findAll(document, selector).filter(isShown).forEach(function (element) {
      const look = lookOf(element, 'rest', properties || PROPERTIES.filter(function (property) {
        return !/^outline|height/.test(property);
      }));
      const key = JSON.stringify(look);

      if (!groups.has(key)) {
        groups.set(key, {
          count: 0,
          look: look,
          examples: []
        });
      }

      const group = groups.get(key);

      group.count += 1;
      if (group.examples.length < 3) {
        group.examples.push(nameOf(element));
      }
    });

    removeTwins();

    return Array.from(groups.values()).sort(function (one, other) {
      return other.count - one.count;
    });
  }

  function colorOf(text) {
    const parts = (text.match(/[\d.]+/g) || []).map(Number);

    return {
      rgb: parts.slice(0, 3),
      alpha: parts.length > 3 ? parts[3] : 1
    };
  }

  function brightnessOf(rgb) {
    const parts = rgb.map(function (part) {
      const share = part / 255;

      return share <= 0.04045 ? share / 12.92 : Math.pow((share + 0.055) / 1.055, 2.4);
    });

    return parts[0] * 0.2126 + parts[1] * 0.7152 + parts[2] * 0.0722;
  }

  function contrastOf(one, other) {
    const bright = [brightnessOf(one), brightnessOf(other)].sort(function (low, high) { return high - low; });

    return (bright[0] + 0.05) / (bright[1] + 0.05);
  }

  const LAYER = ['content', 'display', 'background-color', 'mask-image', 'opacity'];

  // A control's fill with its layers laid over it, since many hover fills are drawn on one.
  function fillOf(look) {
    return ['::before', '::after'].reduce(function (under, part) {
      const over = colorOf(look[part + 'background-color']);
      // A masked layer is an icon, such as an arrow, and not a fill.
      const isFill = look[part + 'content'] !== 'none' && look[part + 'display'] !== 'none' && /^(none|)$/.test(look[part + 'mask-image']);
      const share = !isFill ? 0 : over.alpha * Number(look[part + 'opacity']);
      const alpha = share + under.alpha * (1 - share);

      return share === 0 ? under : {
        rgb: over.rgb.map(function (value, index) {
          return (value * share + under.rgb[index] * under.alpha * (1 - share)) / alpha;
        }),
        alpha: alpha
      };
    }, colorOf(look['background-color']));
  }

  // An element's look with its fill as a person sees it, layers included.
  function drawnLook(element, state, properties) {
    const look = lookOf(element, state, properties, LAYER);

    if (properties.includes('background-color')) {
      const fill = fillOf(look);
      const parts = fill.rgb.map(Math.round);

      look['background-color'] = fill.alpha === 1
        ? 'rgb(' + parts.join(', ') + ')'
        : 'rgba(' + parts.concat(Number(fill.alpha.toFixed(3))).join(', ') + ')';
    }

    return look;
  }

  /* What each control does under the pointer, in one pass. It sees a control's own fill and its layers, not a photo or a
     gradient behind it, so look at each one it lists. */
  function hovers(selector) {
    const controls = findAll(document, selector || 'a, button, [role="tab"], [role="option"], [role="menuitem"], li[tabindex], li[id]');
    const properties = ['background-color', 'background-image', 'color', 'opacity', 'box-shadow', 'border-top-color', 'text-decoration-line', 'transform'];
    const layer = LAYER.concat('transform');
    const removeTwins = addTwins(document);
    const lines = new Map();

    function add(line, element) {
      lines.set(line, (lines.get(line) || []).concat(nameOf(element)));
    }

    try {
      controls.filter(isShown).forEach(function (element) {
        const rest = lookOf(element, 'rest', properties, layer);
        const hover = lookOf(element, 'hover', properties, layer);
        const fill = fillOf(hover);
        const text = colorOf(hover.color);

        if (JSON.stringify(rest) === JSON.stringify(hover)) {
          add('NO CHANGE on hover', element);
        }
        if (Number(hover.opacity) < Number(rest.opacity) || fill.alpha < fillOf(rest).alpha) {
          add('FAINTER on hover', element);
        }
        if (fill.alpha > 0.5 && fill.alpha < 1) {
          add('SEE-THROUGH while hovered, fill ' + fill.alpha.toFixed(2), element);
        }
        if (fill.alpha === 1 && hover['background-image'] === 'none' && element.innerText.trim() && contrastOf(fill.rgb, text.rgb) < 4.5) {
          add('HARD TO READ while hovered, ' + contrastOf(fill.rgb, text.rgb).toFixed(1) + ' to 1', element);
        }
      });
    } finally {
      removeTwins();
    }

    return Array.from(lines.entries()).map(function (entry) {
      return entry[0] + ' (' + entry[1].length + '): ' + Array.from(new Set(entry[1])).slice(0, 8).join('; ');
    }).join('\n');
  }

  function table(pages) {
    const lines = [];
    const byRule = new Map();

    pages.forEach(function (page) {
      if (page.note) {
        lines.push(page.page + ' at ' + page.width + 'px: ' + page.note);
      }
      page.results.forEach(function (result) {
        if (!byRule.has(result.rule)) {
          byRule.set(result.rule, {
            checked: 0,
            count: 0,
            notes: new Set(),
            failures: []
          });
        }

        const entry = byRule.get(result.rule);

        entry.checked += result.checked;
        if (result.note && result.checked > 0) {
          entry.notes.add((page.title || page.page) + ' at ' + page.width + 'px: ' + result.note);
        }

        // Things wrong in the same way are one line with a count.
        const alike = new Map();

        result.failures.forEach(function (failure) {
          const key = failure.state + '|' + failure.wrong.join('\n    ');

          alike.set(key, (alike.get(key) || []).concat(failure));
        });
        alike.forEach(function (failures) {
          const names = Array.from(new Set(failures.map(function (failure) { return failure.name; })));

          entry.count += failures.length;
          entry.failures.push((page.title || page.page) + ' at ' + page.width + 'px, ' + failures[0].state + ': '
            + (failures.length > 1 ? failures.length + ' x ' : '') + names.slice(0, 3).join('; ') + '\n    '
            + failures[0].wrong.join('\n    '));
        });
      });
    });

    Array.from(byRule.entries()).sort(function (one, other) {
      return other[1].count - one[1].count;
    }).forEach(function (entry) {
      const about = entry[1];

      lines.push('# ' + entry[0] + ': ' + (about.checked === 0
        ? 'NOT TESTED, nothing matched'
        : about.checked + ' checked, ' + about.count + ' wrong'));
      about.notes.forEach(function (note) { lines.push('  ' + note); });
      about.failures.forEach(function (failure) { lines.push('  ' + failure); });
    });
    if (unread.size > 0) {
      lines.push('Could not read: ' + Array.from(unread).join(', ') + '. Hover and focus from there are not checked.');
    }

    return lines.join('\n');
  }

  window.ruleCheck = {
    looks: looks,
    hovers: hovers,
    page: function (rules) {
      return [{
        page: location.pathname,
        width: innerWidth,
        title: document.title,
        note: '',
        results: checkPage(document, rules)
      }];
    },
    pages: checkPages,
    uncovered: uncovered,
    table: table
  };
})();
