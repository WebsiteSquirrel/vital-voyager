/*!
 * Webflow: Front-end site library
 * @license MIT
 * Inline scripts may access the api using an async handler:
 *   var Webflow = Webflow || [];
 *   Webflow.push(readyFunction);
 */

var go = Object.create;
var rt = Object.defineProperty;
var ho = Object.getOwnPropertyDescriptor;
var mo = Object.getOwnPropertyNames;
var yo = Object.getPrototypeOf,
  vo = Object.prototype.hasOwnProperty;
var bo = (r, e, t) =>
  e in r
    ? rt(r, e, { enumerable: !0, configurable: !0, writable: !0, value: t })
    : (r[e] = t);
var m = (r, e) => () => (e || r((e = { exports: {} }).exports, e), e.exports);
var To = (r, e, t, n) => {
  if ((e && typeof e == "object") || typeof e == "function")
    for (let i of mo(e))
      !vo.call(r, i) &&
        i !== t &&
        rt(r, i, {
          get: () => e[i],
          enumerable: !(n = ho(e, i)) || n.enumerable,
        });
  return r;
};
var Jn = (r, e, t) => (
  (t = r != null ? go(yo(r)) : {}),
  To(
    e || !r || !r.__esModule
      ? rt(t, "default", { value: r, enumerable: !0 })
      : t,
    r
  )
);
var fe = (r, e, t) => (bo(r, typeof e != "symbol" ? e + "" : e, t), t);
var tr = m((lt) => {
  "use strict";
  Object.defineProperty(lt, "__esModule", { value: !0 });
  function wo(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  wo(lt, {
    CORE_OPERATORS: function () {
      return st;
    },
    DEFAULTS: function () {
      return at;
    },
    DEFAULT_CUSTOM_EASE: function () {
      return Mo;
    },
    EASE_DEFAULTS: function () {
      return er;
    },
    RELATIONSHIP_TYPES: function () {
      return ct;
    },
    STANDARD_TRIGGER_ALLOWED_CONTROLS: function () {
      return Ao;
    },
    TimelineControlType: function () {
      return it;
    },
    TweenType: function () {
      return ot;
    },
    isValidControlType: function () {
      return Co;
    },
    tweenTypeFromName: function () {
      return So;
    },
    tweenTypeToName: function () {
      return Eo;
    },
  });
  var it;
  (function (r) {
    (r.STANDARD = "standard"),
      (r.SCROLL = "scroll"),
      (r.LOAD = "load"),
      (r.CONTINUOUS = "continuous");
  })(it || (it = {}));
  function Co(r) {
    return (
      r === "standard" || r === "scroll" || r === "load" || r === "continuous"
    );
  }
  var ot;
  (function (r) {
    (r[(r.To = 0)] = "To"),
      (r[(r.From = 1)] = "From"),
      (r[(r.FromTo = 2)] = "FromTo"),
      (r[(r.Set = 3)] = "Set");
  })(ot || (ot = {}));
  function So(r) {
    switch (r) {
      case "to":
        return 0;
      case "from":
        return 1;
      case "both":
        return 2;
      case "set":
        return 3;
    }
  }
  function Eo(r) {
    switch (r) {
      case 0:
        return "to";
      case 1:
        return "from";
      case 2:
        return "both";
      case 3:
        return "set";
      default:
        return null;
    }
  }
  var st;
  (function (r) {
    (r.AND = "wf:and"), (r.OR = "wf:or");
  })(st || (st = {}));
  var at;
  (function (r) {
    r[(r.DURATION = 0.5)] = "DURATION";
  })(at || (at = {}));
  var ct;
  (function (r) {
    (r.NONE = "none"),
      (r.WITHIN = "within"),
      (r.DIRECT_CHILD_OF = "direct-child-of"),
      (r.CONTAINS = "contains"),
      (r.DIRECT_PARENT_OF = "direct-parent-of"),
      (r.NEXT_TO = "next-to"),
      (r.NEXT_SIBLING_OF = "next-sibling-of"),
      (r.PREV_SIBLING_OF = "prev-sibling-of");
  })(ct || (ct = {}));
  var er = {
      back: { type: "back", curve: "out", power: 1.7 },
      elastic: { type: "elastic", curve: "out", amplitude: 1, period: 0.3 },
      steps: { type: "steps", stepCount: 6 },
      rough: {
        type: "rough",
        templateCurve: "none.inOut",
        points: 20,
        strength: 1,
        taper: "none",
        randomizePoints: !0,
        clampPoints: !1,
      },
      slowMo: { type: "slowMo", linearRatio: 0.7, power: 0.7, yoyoMode: !1 },
      expoScale: {
        type: "expoScale",
        startingScale: 0.05,
        endingScale: 1,
        templateCurve: "none.inOut",
      },
      customWiggle: {
        type: "customWiggle",
        wiggles: 10,
        wiggleType: "easeOut",
      },
      customBounce: {
        type: "customBounce",
        strength: 0.7,
        squash: 1,
        endAtStart: !1,
      },
      customEase: {
        type: "customEase",
        bezierCurve: "M0,160 C40,160 24,96 80,96 136,96 120,0 160,0",
      },
    },
    Mo = er.back,
    Ao = [
      "restart",
      "play",
      "reverse",
      "reverseFlipEase",
      "pause",
      "resume",
      "togglePlayReverse",
      "stop",
      "none",
    ];
});
var nr = m((ut) => {
  "use strict";
  Object.defineProperty(ut, "__esModule", { value: !0 });
  Object.defineProperty(ut, "RuntimeBuilder", {
    enumerable: !0,
    get: function () {
      return Oo;
    },
  });
  var Oo = class {
    baseInfo;
    extensions = [];
    lifecycle = {};
    constructor(e) {
      this.baseInfo = e;
    }
    addTrigger(e, t) {
      let n = `${this.baseInfo.namespace}:${e}`;
      return (
        this.extensions.push({
          extensionPoint: "trigger",
          id: n,
          triggerType: n,
          implementation: t,
        }),
        this
      );
    }
    addAction(e, t) {
      let n = `${this.baseInfo.namespace}:${e}`;
      return (
        this.extensions.push({
          extensionPoint: "action",
          id: n,
          actionType: n,
          implementation: t,
        }),
        this
      );
    }
    addTargetResolver(e, t) {
      let n = `${this.baseInfo.namespace}:${e}`;
      return (
        this.extensions.push({
          extensionPoint: "targetResolver",
          id: n,
          resolverType: n,
          implementation: t,
        }),
        this
      );
    }
    addCondition(e, t) {
      let n = `${this.baseInfo.namespace}:${e}`;
      return (
        this.extensions.push({
          extensionPoint: "condition",
          id: n,
          conditionType: n,
          implementation: t,
        }),
        this
      );
    }
    onInitialize(e) {
      return (this.lifecycle.initialize = e), this;
    }
    onActivate(e) {
      return (this.lifecycle.activate = e), this;
    }
    onDeactivate(e) {
      return (this.lifecycle.deactivate = e), this;
    }
    onDispose(e) {
      return (this.lifecycle.dispose = e), this;
    }
    createManifest() {
      let e = this.extensions.map((t) => `${t.extensionPoint}:${t.id}`);
      return {
        id: [this.baseInfo.namespace, this.baseInfo.pluginId],
        version: this.baseInfo.version,
        name: this.baseInfo.displayName || this.baseInfo.pluginId,
        description: this.baseInfo.description || "",
        dependencies: this.baseInfo.dependencies,
        features: e,
      };
    }
    buildRuntime() {
      return {
        manifest: this.createManifest(),
        extensions: this.extensions,
        ...this.lifecycle,
      };
    }
  };
});
var sr = m((dt) => {
  "use strict";
  Object.defineProperty(dt, "__esModule", { value: !0 });
  function _o(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  _o(dt, {
    ConditionCategoryBuilder: function () {
      return or;
    },
    DesignBuilder: function () {
      return Po;
    },
    TargetCategoryBuilder: function () {
      return rr;
    },
    TriggerCategoryBuilder: function () {
      return ir;
    },
  });
  var Io = class {
      categoryBuilder;
      groupConfig;
      properties;
      constructor(e, t) {
        (this.categoryBuilder = e),
          (this.groupConfig = t),
          (this.properties = []);
      }
      addProperty(e, t, n) {
        return (
          this.properties.push({
            id: e,
            schema: { ...t, description: n?.description || t.description },
          }),
          this
        );
      }
      addGroup(e) {
        return (
          this.categoryBuilder.finalizeGroup({
            ...this.groupConfig,
            properties: this.properties,
          }),
          this.categoryBuilder.clearCurrentGroupBuilder(),
          this.categoryBuilder.addGroup(e)
        );
      }
      getGroupData() {
        return { ...this.groupConfig, properties: this.properties };
      }
    },
    Ro = class {
      categoryId;
      config;
      displayGroups;
      currentGroupBuilder;
      constructor(e, t) {
        (this.categoryId = e),
          (this.config = t),
          (this.displayGroups = []),
          (this.currentGroupBuilder = null);
      }
      addGroup(e) {
        return (
          this.currentGroupBuilder &&
            this.finalizeGroup(this.currentGroupBuilder.getGroupData()),
          (this.currentGroupBuilder = new Io(this, e)),
          this.currentGroupBuilder
        );
      }
      finalizeGroup(e) {
        this.displayGroups.push(e);
      }
      clearCurrentGroupBuilder() {
        this.currentGroupBuilder = null;
      }
      getDefinition() {
        this.currentGroupBuilder &&
          (this.finalizeGroup(this.currentGroupBuilder.getGroupData()),
          (this.currentGroupBuilder = null));
        let e = this.displayGroups.flatMap((t) => t.properties);
        return {
          id: this.categoryId,
          properties: e,
          propertyType: this.config.propertyType || "tween",
          displayGroups: this.displayGroups,
        };
      }
    },
    rr = class {
      categoryId;
      config;
      targets;
      constructor(e, t) {
        (this.categoryId = e), (this.config = t), (this.targets = []);
      }
      addTargetSchema(e, t) {
        return this.targets.push({ id: e, schema: t }), this;
      }
      getDefinition() {
        return {
          id: this.categoryId,
          label: this.config.label,
          order: this.config.order,
          targets: this.targets,
        };
      }
    },
    ir = class {
      categoryId;
      config;
      triggers;
      constructor(e, t) {
        (this.categoryId = e), (this.config = t), (this.triggers = []);
      }
      addTriggerSchema(e, t) {
        return this.triggers.push({ id: e, schema: t }), this;
      }
      getDefinition() {
        return {
          id: this.categoryId,
          label: this.config.label,
          order: this.config.order,
          triggers: this.triggers,
        };
      }
    },
    or = class {
      categoryId;
      config;
      conditions;
      constructor(e, t) {
        (this.categoryId = e), (this.config = t), (this.conditions = []);
      }
      addConditionSchema(e, t) {
        return this.conditions.push({ id: e, schema: t }), this;
      }
      getDefinition() {
        return {
          id: this.categoryId,
          label: this.config.label,
          order: this.config.order,
          conditions: this.conditions,
        };
      }
    },
    Po = class {
      baseInfo;
      categories = new Map();
      targetCategories = new Map();
      triggerCategories = new Map();
      conditionCategories = new Map();
      actionPresets = new Map();
      reducerHooks = [];
      constructor(e) {
        this.baseInfo = e;
      }
      addCategory(e, t = {}) {
        let n = new Ro(e, t);
        return this.categories.set(e, n), n;
      }
      addTargetCategory(e, t) {
        let n = new rr(e, t);
        return this.targetCategories.set(e, n), n;
      }
      addTriggerCategory(e, t) {
        let n = new ir(e, t);
        return this.triggerCategories.set(e, n), n;
      }
      addConditionCategory(e, t) {
        let n = new or(e, t);
        return this.conditionCategories.set(e, n), n;
      }
      addActionPreset(e, t) {
        let n = `${this.baseInfo.namespace}:${e}`;
        return (
          this.actionPresets.set(n, {
            id: n,
            name: t.name,
            description: t.description,
            icon: t.icon,
            timelineIcon: t.timelineIcon,
            type: "plugin",
            categoryId: t.categoryId,
            action: t.action,
            customEditor: t.customEditor,
            targetFilter: t.targetFilter,
            designerTargetFilter: t.designerTargetFilter,
            customTargetComponent: t.customTargetComponent,
          }),
          this
        );
      }
      addReducerHooks(e) {
        return this.reducerHooks.push(e), this;
      }
      buildDesign() {
        let e = [];
        for (let [, s] of this.categories) e.push(s.getDefinition());
        let t = [];
        for (let [, s] of this.targetCategories) t.push(s.getDefinition());
        let n = [];
        for (let [, s] of this.triggerCategories) n.push(s.getDefinition());
        let i = [];
        for (let [, s] of this.conditionCategories) i.push(s.getDefinition());
        let o = [];
        for (let [, s] of this.actionPresets) o.push(s);
        return {
          namespace: this.baseInfo.namespace,
          pluginId: this.baseInfo.pluginId,
          version: this.baseInfo.version,
          displayName: this.baseInfo.displayName,
          description: this.baseInfo.description,
          categories: e.length > 0 ? e : void 0,
          targetCategories: t.length > 0 ? t : void 0,
          triggerCategories: n.length > 0 ? n : void 0,
          conditionCategories: i.length > 0 ? i : void 0,
          actionPresets: o.length > 0 ? o : void 0,
          reducerHooks:
            this.reducerHooks.length > 0 ? [...this.reducerHooks] : void 0,
        };
      }
    };
});
var ar = m((ft) => {
  "use strict";
  Object.defineProperty(ft, "__esModule", { value: !0 });
  Object.defineProperty(ft, "TransformBuilder", {
    enumerable: !0,
    get: function () {
      return xo;
    },
  });
  var xo = class {
    baseInfo;
    triggerTransforms = new Map();
    targetTransforms = new Map();
    conditionTransforms = new Map();
    actionTransforms = new Map();
    constructor(e) {
      this.baseInfo = e;
    }
    addTargetTransform(e, t) {
      return (
        this.targetTransforms.set(
          this.createExtensionKey(e),
          function (i, o, s) {
            return t(i, o, s);
          }
        ),
        this
      );
    }
    addTriggerTransform(e, t) {
      return (
        this.triggerTransforms.set(
          this.createExtensionKey(e),
          function (i, o, s) {
            return t(i, o, s);
          }
        ),
        this
      );
    }
    addConditionTransform(e, t) {
      return (
        this.conditionTransforms.set(
          this.createExtensionKey(e),
          function (i, o, s) {
            return t(i, o, s);
          }
        ),
        this
      );
    }
    addActionTransform(e, t) {
      return (
        this.actionTransforms.set(
          this.createExtensionKey(e),
          function (i, o, s) {
            return t(i, o, s);
          }
        ),
        this
      );
    }
    createExtensionKey(e) {
      return `${this.baseInfo.namespace}:${e}`;
    }
    buildTransform() {
      return {
        namespace: this.baseInfo.namespace,
        pluginId: this.baseInfo.pluginId,
        version: this.baseInfo.version,
        displayName: this.baseInfo.displayName,
        description: this.baseInfo.description,
        triggerTransforms: this.triggerTransforms,
        targetTransforms: this.targetTransforms,
        conditionTransforms: this.conditionTransforms,
        actionTransforms: this.actionTransforms,
      };
    }
  };
});
var lr = m((cr) => {
  "use strict";
  Object.defineProperty(cr, "__esModule", { value: !0 });
});
var X = m((re) => {
  "use strict";
  Object.defineProperty(re, "__esModule", { value: !0 });
  function ko(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  ko(re, {
    CORE_OPERATORS: function () {
      return H.CORE_OPERATORS;
    },
    DEFAULTS: function () {
      return H.DEFAULTS;
    },
    DEFAULT_CUSTOM_EASE: function () {
      return H.DEFAULT_CUSTOM_EASE;
    },
    EASE_DEFAULTS: function () {
      return H.EASE_DEFAULTS;
    },
    RELATIONSHIP_TYPES: function () {
      return H.RELATIONSHIP_TYPES;
    },
    STANDARD_TRIGGER_ALLOWED_CONTROLS: function () {
      return H.STANDARD_TRIGGER_ALLOWED_CONTROLS;
    },
    TimelineControlType: function () {
      return H.TimelineControlType;
    },
    TweenType: function () {
      return H.TweenType;
    },
    isValidControlType: function () {
      return H.isValidControlType;
    },
    tweenTypeFromName: function () {
      return H.tweenTypeFromName;
    },
    tweenTypeToName: function () {
      return H.tweenTypeToName;
    },
  });
  var H = tr();
  xe(nr(), re);
  xe(sr(), re);
  xe(ar(), re);
  xe(lr(), re);
  function xe(r, e) {
    return (
      Object.keys(r).forEach(function (t) {
        t !== "default" &&
          !Object.prototype.hasOwnProperty.call(e, t) &&
          Object.defineProperty(e, t, {
            enumerable: !0,
            get: function () {
              return r[t];
            },
          });
      }),
      r
    );
  }
});
var pe = m((pt) => {
  "use strict";
  Object.defineProperty(pt, "__esModule", { value: !0 });
  function No(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  No(pt, {
    EASING_NAMES: function () {
      return qo;
    },
    buildCustomEaseId: function () {
      return Uo;
    },
    buildEaseContextId: function () {
      return Vo;
    },
    debounce: function () {
      return Bo;
    },
    defaultSplitClass: function () {
      return Do;
    },
    isValidControlType: function () {
      return Fo;
    },
    throttle: function () {
      return jo;
    },
    toSeconds: function () {
      return Lo;
    },
  });
  var ke = X();
  function Fo(r) {
    return (
      r === ke.TimelineControlType.STANDARD ||
      r === ke.TimelineControlType.SCROLL ||
      r === ke.TimelineControlType.LOAD ||
      r === ke.TimelineControlType.CONTINUOUS
    );
  }
  function Lo(r) {
    return typeof r == "string" ? parseFloat(r) / 1e3 : r;
  }
  function Do(r) {
    return `gsap_split_${r}++`;
  }
  var Bo = (
      r,
      e = 0,
      { leading: t = !1, trailing: n = !0, maxWait: i } = {}
    ) => {
      let o,
        s = 0,
        a,
        c,
        l = () => {
          (s = 0), (o = void 0), n && r.apply(a, c);
        };
      function u(...d) {
        (a = this), (c = d), s || ((s = performance.now()), t && r.apply(a, c));
        let f = performance.now() - s;
        if (i && f >= i) {
          clearTimeout(o), l();
          return;
        }
        clearTimeout(o), (o = setTimeout(l, e));
      }
      return (
        (u.cancel = () => {
          clearTimeout(o), (o = void 0), (s = 0);
        }),
        u
      );
    },
    jo = (r, e = 0, { leading: t = !0, trailing: n = !0, maxWait: i } = {}) => {
      let o = 0,
        s,
        a,
        c,
        l = (d) => {
          (o = d), (s = void 0), r.apply(a, c);
        };
      function u(...d) {
        let f = performance.now();
        !o && !t && (o = f);
        let g = e - (f - o);
        (a = this),
          (c = d),
          g <= 0 || (i && f - o >= i)
            ? (s && (clearTimeout(s), (s = void 0)), l(f))
            : n && !s && (s = setTimeout(() => l(performance.now()), g));
      }
      return (
        (u.cancel = () => {
          clearTimeout(s), (s = void 0), (o = 0);
        }),
        u
      );
    };
  function Vo(r, e) {
    return `${r}-${e}`;
  }
  function Uo(r, e) {
    return e ? `${r}-${e}` : r;
  }
  var qo = [
    "none",
    "power1.in",
    "power1.out",
    "power1.inOut",
    "power2.in",
    "power2.out",
    "power2.inOut",
    "power3.in",
    "power3.out",
    "power3.inOut",
    "power4.in",
    "power4.out",
    "power4.inOut",
    "back.in",
    "back.out",
    "back.inOut",
    "bounce.in",
    "bounce.out",
    "bounce.inOut",
    "circ.in",
    "circ.out",
    "circ.inOut",
    "elastic.in",
    "elastic.out",
    "elastic.inOut",
    "expo.in",
    "expo.out",
    "expo.inOut",
    "sine.in",
    "sine.out",
    "sine.inOut",
  ];
});
var ur = m((gt) => {
  "use strict";
  Object.defineProperty(gt, "__esModule", { value: !0 });
  Object.defineProperty(gt, "EventManager", {
    enumerable: !0,
    get: function () {
      return $o;
    },
  });
  var Te = pe(),
    Z,
    $o =
      ((Z = class {
        elementHandlers = new WeakMap();
        eventTypeHandlers = new Map();
        customEventTypes = new Map();
        delegatedHandlers = new Map();
        batchedEvents = new Map();
        batchFrameId = null;
        defaultMaxBatchSize = 10;
        defaultMaxBatchAge = 100;
        defaultErrorHandler = (e, t) =>
          console.error("[EventManager] Error handling event:", e, t);
        constructor() {}
        static getInstance() {
          return Z.instance || (Z.instance = new Z()), Z.instance;
        }
        addEventListener(e, t, n, i) {
          try {
            let o = i?.kind === "custom",
              s = {
                ...(o ? { delegate: !1, passive: !0, batch: !1 } : Go[t] || {}),
                ...i,
                errorHandler: i?.errorHandler || this.defaultErrorHandler,
              };
            if (!o && t === "load" && "complete" in e && e.complete)
              return (
                setTimeout(() => {
                  try {
                    n(new Event("load"), e);
                  } catch (u) {
                    s.errorHandler?.(u, new Event("load"));
                  }
                }, 0),
                () => {}
              );
            if (!e || !e.addEventListener)
              throw new Error("Invalid element provided to addEventListener");
            let a = this.createWrappedHandler(n, s, e),
              c = this.registerHandler(e, t, n, a.handler, s, o, a.cleanup);
            if (o)
              return () => {
                this.removeHandler(e, t, n, !0), c.cleanup?.();
              };
            let l = new AbortController();
            return (
              this.ensureDelegatedHandler(t),
              s.delegate ||
                (Ho(s) || e).addEventListener(t, c.wrappedHandler, {
                  passive: s.passive,
                  signal: l.signal,
                }),
              () => {
                l.abort(), this.removeHandler(e, t, n, !1);
              }
            );
          } catch (o) {
            return i?.errorHandler?.(o, new Event(t)), () => {};
          }
        }
        emit(e, t, n, i) {
          try {
            let o = this.customEventTypes.get(e);
            if (!o?.size) return;
            let s = new CustomEvent(e, {
              detail: t,
              bubbles: i?.bubbles ?? !0,
              cancelable: !0,
            });
            for (let a of o)
              if (!n || n === a.element || a.element.contains(n))
                try {
                  a.wrappedHandler(s);
                } catch (c) {
                  console.error(`[EventManager] Error emitting ${e}:`, c);
                }
          } catch (o) {
            console.error(
              `[EventManager] Error emitting custom event ${e}:`,
              o
            );
          }
        }
        dispose() {
          this.batchFrameId !== null &&
            (cancelAnimationFrame(this.batchFrameId),
            (this.batchFrameId = null),
            this.batchedEvents.clear());
          for (let [, e] of this.delegatedHandlers) e.controller.abort();
          for (let [, e] of this.eventTypeHandlers)
            for (let t of e) t.cleanup?.();
          for (let [, e] of this.customEventTypes)
            for (let t of e) t.cleanup?.();
          this.delegatedHandlers.clear(),
            (this.elementHandlers = new WeakMap()),
            this.eventTypeHandlers.clear(),
            this.customEventTypes.clear();
        }
        createWrappedHandler(e, t, n) {
          let i = (o) => {
            try {
              let s =
                t.target === "window"
                  ? window
                  : t.target === "document"
                  ? document
                  : n;
              e(o, s);
            } catch (s) {
              (t.errorHandler || this.defaultErrorHandler)(s, o);
            }
          };
          if (t.batch) {
            let o = (s) => {
              let a = s.type || "unknown";
              this.batchedEvents.has(a) || this.batchedEvents.set(a, []),
                this.batchedEvents
                  .get(a)
                  .push({
                    event: s,
                    target: n,
                    timestamp: s.timeStamp || performance.now(),
                  }),
                this.batchFrameId == null &&
                  (this.batchFrameId = requestAnimationFrame(() =>
                    this.processBatchedEvents()
                  ));
            };
            if (t.throttleMs && t.throttleMs > 0) {
              let s = (0, Te.throttle)(i, t.throttleMs);
              return { handler: o, cleanup: s.cancel };
            }
            if (t.debounceMs && t.debounceMs > 0) {
              let s = (0, Te.debounce)(i, t.debounceMs);
              return { handler: o, cleanup: s.cancel };
            }
            return { handler: o };
          }
          if (t.throttleMs && t.throttleMs > 0) {
            let o = (0, Te.throttle)(i, t.throttleMs);
            if (t.debounceMs && t.debounceMs > 0) {
              let s = (0, Te.debounce)(o, t.debounceMs);
              return {
                handler: s,
                cleanup: () => {
                  s.cancel?.(), o.cancel?.();
                },
              };
            }
            return { handler: o, cleanup: o.cancel };
          }
          if (t.debounceMs && t.debounceMs > 0) {
            let o = (0, Te.debounce)(i, t.debounceMs);
            return { handler: o, cleanup: o.cancel };
          }
          return { handler: i };
        }
        processBatchedEvents() {
          if (this.batchFrameId === null) return;
          this.batchFrameId = null;
          let e = performance.now();
          for (let [t, n] of this.batchedEvents) {
            let i = this.eventTypeHandlers.get(t);
            if (!i?.size) continue;
            let o = n.filter((a) => e - a.timestamp < this.defaultMaxBatchAge);
            if (!o.length) continue;
            o.sort((a, c) => a.timestamp - c.timestamp);
            let s =
              o.length <= this.defaultMaxBatchSize
                ? o
                : o.slice(-this.defaultMaxBatchSize);
            for (let { event: a, target: c } of s) {
              let l = a;
              (l.batchTimestamp = e), (l.batchSize = s.length);
              for (let u of i)
                try {
                  (u.config.delegate ||
                    u.config.target === "window" ||
                    u.config.target === "document" ||
                    c === a.target ||
                    c.contains(a.target)) &&
                    u.wrappedHandler(l);
                } catch (d) {
                  (u.config.errorHandler || this.defaultErrorHandler)(d, l);
                }
            }
          }
          this.batchedEvents.clear();
        }
        ensureDelegatedHandler(e) {
          if (this.delegatedHandlers.has(e)) return;
          let t = new AbortController(),
            n = (o) => {
              let s = this.eventTypeHandlers.get(e);
              if (!s?.size) return;
              let a = o.composedPath
                ? o.composedPath()
                : o.target
                ? [o.target]
                : [];
              for (let c of a)
                if (c instanceof Element) {
                  for (let l of s) {
                    if (!l.config.delegate) continue;
                    if (l.element === c || l.element.contains(c))
                      try {
                        l.wrappedHandler(o);
                      } catch (d) {
                        console.error(`[EventDelegator] Error for ${e}:`, d);
                      }
                  }
                  if (!o.bubbles) break;
                }
            },
            i = [
              "focus",
              "blur",
              "focusin",
              "focusout",
              "mouseenter",
              "mouseleave",
            ].includes(e);
          document.addEventListener(e, n, {
            passive: !1,
            capture: i,
            signal: t.signal,
          }),
            this.delegatedHandlers.set(e, { handler: n, controller: t });
        }
        registerHandler(e, t, n, i, o, s, a) {
          let c = {
            element: e,
            originalHandler: n,
            wrappedHandler: i,
            config: o,
            cleanup: a,
          };
          if (s) {
            let l = this.customEventTypes.get(t) || new Set();
            l.add(c), this.customEventTypes.set(t, l);
          } else {
            let l = this.elementHandlers.get(e) || new Set();
            l.add(c), this.elementHandlers.set(e, l);
            let u = this.eventTypeHandlers.get(t) || new Set();
            u.add(c), this.eventTypeHandlers.set(t, u);
          }
          return c;
        }
        removeHandler(e, t, n, i) {
          if (i) {
            let o = this.customEventTypes.get(t);
            if (!o?.size) return;
            for (let s of o)
              if (s.element === e && s.originalHandler === n) {
                o.delete(s),
                  o.size || this.customEventTypes.delete(t),
                  s.cleanup?.();
                break;
              }
          } else {
            let o = this.eventTypeHandlers.get(t);
            if (!o?.size) return;
            let s = this.elementHandlers.get(e);
            if (!s?.size) return;
            let a;
            for (let c of s)
              if (c.originalHandler === n) {
                a = c;
                break;
              }
            if (a) {
              if ((s.delete(a), o.delete(a), !o.size)) {
                this.eventTypeHandlers.delete(t);
                let c = this.delegatedHandlers.get(t);
                c && (c.controller.abort(), this.delegatedHandlers.delete(t));
              }
              a.cleanup?.();
            }
          }
        }
      }),
      fe(Z, "instance"),
      Z);
  function Ho(r) {
    return r.target === "window"
      ? window
      : r.target === "document"
      ? document
      : null;
  }
  var Go = {
    load: { delegate: !1, passive: !0 },
    DOMContentLoaded: { target: "document", passive: !0 },
    readystatechange: { target: "document", passive: !0 },
    beforeunload: { target: "window", passive: !1 },
    unload: { target: "window", passive: !1 },
    pageshow: { target: "window", passive: !0 },
    pagehide: { target: "window", passive: !0 },
    click: { delegate: !0, passive: !1 },
    dblclick: { delegate: !0, passive: !0 },
    mousedown: { delegate: !0, passive: !0 },
    mouseup: { delegate: !0, passive: !0 },
    mousemove: { delegate: !0, batch: !0, passive: !0 },
    mouseenter: { delegate: !1, passive: !0 },
    mouseleave: { delegate: !1, passive: !0 },
    mouseout: { delegate: !0, passive: !0 },
    contextmenu: { delegate: !0, passive: !1 },
    wheel: { delegate: !0, throttleMs: 16, passive: !0, batch: !0 },
    touchstart: { delegate: !0, passive: !0 },
    touchend: { delegate: !0, passive: !1 },
    touchmove: { delegate: !0, batch: !0, passive: !0 },
    touchcancel: { delegate: !0, passive: !0 },
    pointerdown: { delegate: !0, passive: !0 },
    pointerup: { delegate: !0, passive: !0 },
    pointermove: { delegate: !0, batch: !0, passive: !0 },
    pointerenter: { delegate: !1, passive: !0 },
    pointerleave: { delegate: !1, passive: !0 },
    pointercancel: { delegate: !0, passive: !0 },
    keydown: { delegate: !0, passive: !1 },
    keyup: { delegate: !0, passive: !1 },
    keypress: { delegate: !0, passive: !1 },
    input: { delegate: !0, passive: !1 },
    change: { delegate: !0, passive: !1 },
    focus: { delegate: !1, passive: !0 },
    blur: { delegate: !1, passive: !0 },
    focusin: { delegate: !0, passive: !0 },
    focusout: { delegate: !0, passive: !0 },
    submit: { delegate: !0, passive: !1 },
    reset: { delegate: !0, passive: !1 },
    select: { delegate: !0, passive: !0 },
    selectionchange: { target: "document", passive: !0 },
    dragstart: { delegate: !0, passive: !1 },
    drag: { delegate: !0, passive: !0 },
    dragenter: { delegate: !0, passive: !1 },
    dragleave: { delegate: !0, passive: !0 },
    dragover: { delegate: !0, passive: !1 },
    drop: { delegate: !0, passive: !1 },
    dragend: { delegate: !0, passive: !0 },
    play: { delegate: !0, passive: !0 },
    pause: { delegate: !0, passive: !0 },
    ended: { delegate: !0, passive: !0 },
    timeupdate: { delegate: !0, batch: !0, passive: !0 },
    canplay: { delegate: !0, passive: !0 },
    canplaythrough: { delegate: !0, passive: !0 },
    loadeddata: { delegate: !0, passive: !0 },
    animationstart: { delegate: !0, passive: !0 },
    animationend: { delegate: !0, passive: !0 },
    animationiteration: { delegate: !0, passive: !0 },
    transitionstart: { delegate: !0, passive: !0 },
    transitionend: { delegate: !0, passive: !0 },
    transitionrun: { delegate: !0, passive: !0 },
    transitioncancel: { delegate: !0, passive: !0 },
    scroll: { delegate: !1, throttleMs: 16, passive: !0 },
    resize: { target: "window", throttleMs: 16, passive: !0 },
    intersection: { delegate: !1, passive: !0 },
    orientationchange: { target: "window", passive: !0 },
    visibilitychange: { target: "document", passive: !0 },
    storage: { target: "window", passive: !0 },
    online: { target: "window", passive: !0 },
    offline: { target: "window", passive: !0 },
    hashchange: { target: "window", passive: !0 },
    popstate: { target: "window", passive: !0 },
    copy: { delegate: !0, passive: !1 },
    cut: { delegate: !0, passive: !1 },
    paste: { delegate: !0, passive: !1 },
    compositionstart: { delegate: !0, passive: !1 },
    compositionupdate: { delegate: !0, passive: !1 },
    compositionend: { delegate: !0, passive: !1 },
    beforeinput: { delegate: !0, passive: !1 },
  };
});
var mt = m((ht) => {
  "use strict";
  Object.defineProperty(ht, "__esModule", { value: !0 });
  function zo(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  zo(ht, {
    convertEaseConfigToGSAP: function () {
      return fr;
    },
    convertEaseConfigToLinear: function () {
      return Yo;
    },
    isAdvancedEase: function () {
      return Xo;
    },
    isBasicEase: function () {
      return Zo;
    },
  });
  var we = pe();
  function dr() {
    return {
      gsap: window.gsap,
      CustomEase: window.CustomEase,
      CustomWiggle: window.CustomWiggle,
      CustomBounce: window.CustomBounce,
    };
  }
  function fr(r, e = dr(), t) {
    return r == null
      ? "none"
      : typeof r == "number"
      ? we.EASING_NAMES[r] || "none"
      : Wo(r, e, t);
  }
  function Wo(r, e, t) {
    switch (r.type) {
      case "back":
        return `back.${r.curve}(${r.power})`;
      case "elastic":
        return `elastic.${r.curve}(${r.amplitude}, ${r.period})`;
      case "steps":
        return `steps(${r.stepCount})`;
      case "rough": {
        let {
          templateCurve: n,
          points: i,
          strength: o,
          taper: s,
          randomizePoints: a,
          clampPoints: c,
        } = r;
        return `rough({ template: ${n}, strength: ${o}, points: ${i}, taper: ${s}, randomize: ${a}, clamp: ${c} })`;
      }
      case "slowMo":
        return `slow(${r.linearRatio}, ${r.power}, ${r.yoyoMode})`;
      case "expoScale":
        return `expoScale(${r.startingScale}, ${r.endingScale}, ${r.templateCurve})`;
      case "customWiggle": {
        let { CustomWiggle: n } = e;
        return n
          ? n.create((0, we.buildCustomEaseId)("customIX3Wiggle", t), {
              wiggles: r.wiggles,
              type: r.wiggleType,
            })
          : null;
      }
      case "customBounce": {
        let { CustomBounce: n } = e;
        return n
          ? n.create((0, we.buildCustomEaseId)("customIX3Bounce", t), {
              strength: r.strength,
              endAtStart: r.endAtStart,
              squash: r.squash,
              squashID: (0, we.buildCustomEaseId)("customIX3Squash", t),
            })
          : null;
      }
      case "customEase": {
        let { CustomEase: n } = e;
        return n
          ? n.create(
              (0, we.buildCustomEaseId)("customIX3Ease", t),
              r.bezierCurve
            )
          : null;
      }
      default:
        return "none";
    }
  }
  function Yo(r, e = dr(), t = 20) {
    if (r == null) return "linear";
    let n = fr(r, e);
    if (n === null) return "linear";
    if (typeof r == "object" && r.type === "steps")
      return `steps(${r.stepCount})`;
    let { gsap: i } = e;
    if (!i) return "linear";
    let o = i.parseEase(n);
    if (typeof o != "function") return "linear";
    let s = [];
    for (let a = 0; a <= t; a++) {
      let c = a / t,
        l = o(c);
      s.push({ t: Number(c.toFixed(4)), value: Number(l.toFixed(4)) });
    }
    return (
      "linear(" +
      s.map((a) => `${a.value} ${Math.round(a.t * 100)}%`).join(", ") +
      ")"
    );
  }
  function Xo(r) {
    return typeof r == "object" && r !== null;
  }
  function Zo(r) {
    return typeof r == "number";
  }
});
var pr = m((yt) => {
  "use strict";
  Object.defineProperty(yt, "__esModule", { value: !0 });
  Object.defineProperty(yt, "PluginRuntimeBridge", {
    enumerable: !0,
    get: function () {
      return Qo;
    },
  });
  var Qo = class {
    intervalHandlers = new Map();
    channelSubscribers = new Map();
    registerIntervalHandler(e, t) {
      let n = this.intervalHandlers.get(e);
      n !== t &&
        (n !== void 0 &&
          console.warn(
            "IX3: registerIntervalHandler called twice. The previous handler is being replaced; verify the plugin is registered exactly once (or use a unique pluginKey per concurrent handler).",
            { pluginKey: e }
          ),
        this.intervalHandlers.set(e, t));
    }
    fireInterval(e) {
      for (let [t, n] of this.intervalHandlers)
        try {
          n(e);
        } catch (i) {
          console.error(
            "IX3: interval handler threw. Continuing with the remaining handlers. Investigate the plugin to prevent silent data drift.",
            { pluginKey: t },
            i
          );
        }
    }
    publish(e, t, n) {
      let i = this.channelSubscribers.get(e);
      if (i) {
        for (let o of i.values())
          for (let s of o.slice())
            if (!(s.element && n && s.element !== n))
              try {
                s.cb(t);
              } catch (a) {
                console.error(
                  "IX3: channel subscriber threw. Continuing with remaining subscribers.",
                  { channel: e },
                  a
                );
              }
      }
    }
    subscribe(e, t, n, i) {
      let o = this.channelSubscribers.get(t);
      o || ((o = new Map()), this.channelSubscribers.set(t, o));
      let s = o.get(e) ?? [],
        a = { element: n, cb: i };
      return (
        s.push(a),
        o.set(e, s),
        () => {
          let c = this.channelSubscribers.get(t)?.get(e);
          if (!c) return;
          let l = c.indexOf(a);
          l !== -1 && c.splice(l, 1),
            c.length === 0 &&
              (this.channelSubscribers.get(t)?.delete(e),
              this.channelSubscribers.get(t)?.size === 0 &&
                this.channelSubscribers.delete(t));
        }
      );
    }
    destroyTimeline(e) {
      for (let [t, n] of this.channelSubscribers)
        n.delete(e), n.size === 0 && this.channelSubscribers.delete(t);
    }
  };
});
var gr = m((vt) => {
  "use strict";
  Object.defineProperty(vt, "__esModule", { value: !0 });
  Object.defineProperty(vt, "RuntimeMotionDriver", {
    enumerable: !0,
    get: function () {
      return Ko;
    },
  });
  var Ko = class {
    env;
    constructor(e) {
      this.env = e;
    }
    hasGsap() {
      return this.env.win.gsap != null;
    }
    hasObserver() {
      return this.env.win.Observer != null;
    }
    timeline() {
      return this.env.win.gsap?.timeline() ?? null;
    }
    to(...e) {
      return this.env.win.gsap?.to(...e) ?? null;
    }
    set(...e) {
      this.env.win.gsap?.set(...e);
    }
    getProperty(...e) {
      return this.env.win.gsap?.getProperty(...e) ?? 0;
    }
    quickSetter(...e) {
      return this.env.win.gsap?.quickSetter(...e) ?? null;
    }
    addTicker(e) {
      let t = this.env.win.gsap;
      if (t?.ticker)
        return (
          t.ticker.add(e),
          () => {
            try {
              t.ticker?.remove(e);
            } catch {}
          }
        );
      let n = this.env.win,
        i = 0,
        o = !0,
        s = () => {
          o && (e(), o && (i = n.requestAnimationFrame(s)));
        };
      return (
        (i = n.requestAnimationFrame(s)),
        () => {
          (o = !1), n.cancelAnimationFrame(i);
        }
      );
    }
    createObserver(...e) {
      return this.env.win.Observer?.create(...e) ?? null;
    }
  };
});
var mr = m((wt) => {
  "use strict";
  Object.defineProperty(wt, "__esModule", { value: !0 });
  Object.defineProperty(wt, "AnimationCoordinator", {
    enumerable: !0,
    get: function () {
      return ts;
    },
  });
  var bt = X(),
    L = pe(),
    Tt = mt(),
    Jo = pr(),
    es = gr(),
    ie,
    ts =
      ((ie = class {
        timelineDefs;
        getHandler;
        getTargetResolver;
        resolveFn;
        getInteractionForTimeline;
        env;
        subs;
        dynamicFlags;
        cleanupFns;
        scrollTriggers;
        aliases;
        pluginRuntimeBridge;
        animation;
        resolveAlias(e, t = 0) {
          if (t > ie.MAX_ALIAS_DEPTH)
            return (
              console.warn(
                `IX3: Timeline alias chain exceeded max depth for "${e}". Possible circular reference.`
              ),
              e
            );
          let n = this.aliases.get(e);
          return n ? this.resolveAlias(n, t + 1) : e;
        }
        shouldFlipEaseForTimeline(e) {
          let t = this.resolveSourceTimelineId(e);
          if (this.timelineUsesReverseFlipEase(t)) return !0;
          for (let [n] of this.timelineDefs)
            if (
              n !== t &&
              this.resolveSourceTimelineId(n) === t &&
              this.timelineUsesReverseFlipEase(n)
            )
              return !0;
          return !1;
        }
        timelineUsesReverseFlipEase(e) {
          if (this.timelineDefs.get(e)?.settings?.control === "reverseFlipEase")
            return !0;
          let n = this.getInteractionForTimeline(e);
          if (n) {
            for (let [, i] of n.triggers)
              if (i?.control === "reverseFlipEase") return !0;
          }
          return !1;
        }
        resolveSourceTimelineId(e) {
          let t = e;
          for (let n = 0; n <= ie.MAX_ALIAS_DEPTH; n++) {
            let o = this.timelineDefs.get(t)?.reuse?.sourceTimelineId;
            if (!o) return t;
            t = o;
          }
          return (
            console.warn(
              `IX3: Timeline reuse chain exceeded max depth for "${e}". Possible circular reference.`
            ),
            t
          );
        }
        globalSplitRegistry;
        timelineTargetsCache;
        constructor(e, t, n, i, o, s) {
          (this.timelineDefs = e),
            (this.getHandler = t),
            (this.getTargetResolver = n),
            (this.resolveFn = i),
            (this.getInteractionForTimeline = o),
            (this.env = s),
            (this.subs = new Map()),
            (this.dynamicFlags = new Map()),
            (this.cleanupFns = new Map()),
            (this.scrollTriggers = new Map()),
            (this.aliases = new Map()),
            (this.pluginRuntimeBridge = new Jo.PluginRuntimeBridge()),
            (this.globalSplitRegistry = new Map()),
            (this.timelineTargetsCache = new WeakMap()),
            (this.getStaggerConfig = (a, c) => {
              if (!a) return;
              let {
                  ease: l,
                  amount: u,
                  from: d,
                  grid: f,
                  axis: g,
                  each: h,
                } = a,
                p = {};
              if (
                (u != null && (p.amount = (0, L.toSeconds)(u)),
                h != null && (p.each = (0, L.toSeconds)(h)),
                d != null && (p.from = d),
                f != null && (p.grid = f),
                g != null && (p.axis = g),
                l != null)
              ) {
                let y = (0, Tt.convertEaseConfigToGSAP)(l, void 0, c);
                y != null && (p.ease = y);
              }
              return p;
            }),
            (this.animation = new es.RuntimeMotionDriver(s));
        }
        createTimeline(e, t) {
          this.destroy(e);
          let n = this.timelineDefs.get(e);
          if (!n) return;
          if (n.reuse?.sourceTimelineId) {
            this.aliases.set(e, n.reuse.sourceTimelineId);
            return;
          }
          let i = this.isDynamicTimeline(n, t);
          this.dynamicFlags.set(e, i);
          let o = new Set(),
            s = new Set();
          for (let [, a, c] of t.triggers) {
            if (c) for (let u of this.resolveFn(c, {}, t)) s.add(u);
            let l = a?.controlType;
            l && (0, L.isValidControlType)(l) && o.add(l);
          }
          if (!s.size || !i) {
            let a = this.buildSubTimeline(e, null, o);
            a && this.ensureSubs(e).set(null, a);
          }
          if (s.size) {
            let a = this.ensureSubs(e);
            for (let c of s)
              if (!a.has(c)) {
                let l = i
                  ? this.buildSubTimeline(e, c, o)
                  : this.getSub(e, null);
                i && l && a.set(c, l);
              }
          }
        }
        getTimeline(e, t) {
          return this.getSub(e, t)?.timeline;
        }
        getAllTimelines(e) {
          let t = this.resolveAlias(e),
            n = this.subs.get(t);
          return n ? Array.from(n.values()).map((i) => i.timeline) : [];
        }
        play(e, t, n) {
          this.getSub(e, t)?.timeline.play(n ?? void 0);
        }
        pause(e, t, n) {
          let i = this.getSubOrNull(e, t);
          i && (n !== void 0 ? i.timeline.pause(n) : i.timeline.pause());
        }
        resume(e, t, n) {
          this.getSubOrNull(e, t)?.timeline.resume(n);
        }
        reverse(e, t, n) {
          this.getSub(e, t)?.timeline.reverse(n);
        }
        restart(e, t) {
          this.getSub(e, t)?.timeline.restart();
        }
        getTriggerMetadata(e) {
          return this.timelineDefs.get(e)?.triggerMetadata ?? null;
        }
        fireInterval(e, t, n = {}) {
          this.pluginRuntimeBridge.fireInterval({
            coordinator: this,
            timelineId: e,
            element: t,
            options: n,
            animation: this.animation,
          });
        }
        registerIntervalHandler(e, t) {
          this.pluginRuntimeBridge.registerIntervalHandler(e, t);
        }
        getOneShotTimelineContext(e) {
          let t = this.getTimelineDef(e);
          return t
            ? {
                timelineId: e,
                timelineDef: t,
                getFirstActionTargets: (n) => this.getFirstActionTargets(e, n),
                getActionTweenConfig: (n, i, o) =>
                  this.getActionTweenConfig(n, i, o),
                buildActionTimeline: (n) =>
                  this.buildOneShotActionTimeline(e, n),
                registerCleanup: (n) => this.registerCleanup(e, n),
              }
            : null;
        }
        getTimelineDef(e) {
          return this.timelineDefs.get(this.resolveAlias(e));
        }
        getFirstActionTargets(e, t) {
          let i = this.getTimelineDef(e)?.actions?.[0];
          return i ? this.collectTargets(i, t, e) : [];
        }
        getActionTweenConfig(e, t, n) {
          let i = this.getHandler(t);
          if (!i?.createTweenConfig) return null;
          let o = e.properties[t] || {};
          return i.createTweenConfig(o, n);
        }
        registerCleanup(e, t) {
          let n = this.cleanupFns.get(e) ?? new Set();
          return (
            this.cleanupFns.set(e, n),
            n.add(t),
            () => {
              n.delete(t);
            }
          );
        }
        publishChannel(e, t, n) {
          this.pluginRuntimeBridge.publish(e, t, n);
        }
        subscribeChannel(e, t, n, i) {
          return this.pluginRuntimeBridge.subscribe(e, t, n, i);
        }
        buildOneShotActionTimeline(e, t) {
          let n = this.getTimelineDef(e);
          if (!n?.actions?.length) return null;
          let i = this.animation.timeline();
          if (!i) return null;
          t.beforeTweens?.(i);
          for (let o of n.actions)
            this.buildTweensForAction(
              o,
              t.targets,
              i,
              e,
              !1,
              t.varsTransform,
              void 0,
              void 0,
              void 0,
              t.cleanupBucket
            );
          return i;
        }
        togglePlayReverse(e, t) {
          let n = this.getSub(e, t)?.timeline;
          if (!n) return;
          let i = n.progress();
          i === 0
            ? n.play()
            : i === 1
            ? n.reverse()
            : n.reversed()
            ? n.play()
            : n.reverse();
        }
        seek(e, t, n) {
          this.getSubOrNull(e, n)?.timeline.seek(t);
        }
        setTimeScale(e, t, n) {
          this.getSubOrNull(e, n)?.timeline.timeScale(t);
        }
        setTotalProgress(e, t, n) {
          this.getSubOrNull(e, n)?.timeline.totalProgress(t);
        }
        setContinuousProgress(e, t, n) {
          this.getSub(e, n)?.timeline.progress(Math.max(0, Math.min(1, t)));
        }
        isPlaying(e, t) {
          return !!this.getSubOrNull(e, t)?.timeline.isActive();
        }
        isPaused(e, t) {
          return !!this.getSubOrNull(e, t)?.timeline.paused();
        }
        destroy(e) {
          this.aliases.delete(e), this.pluginRuntimeBridge.destroyTimeline(e);
          let t = this.subs.get(e);
          if (t) {
            for (let [, n] of t) {
              if (
                ((n.rebuildState = "init"),
                n.timeline && (n.timeline.revert(), n.timeline.kill()),
                n.scrollTriggerIds)
              ) {
                for (let i of n.scrollTriggerIds) this.cleanupScrollTrigger(i);
                n.scrollTriggerIds.clear();
              }
              n.scrollTriggerConfigs && n.scrollTriggerConfigs.clear();
              for (let i of n.cleanupFns ?? []) i();
              n.cleanupFns?.clear(), this.timelineTargetsCache.delete(n);
            }
            for (let [, n] of this.globalSplitRegistry)
              n.splitInstance.revert();
            this.globalSplitRegistry.clear();
          }
          for (let n of this.cleanupFns.get(e) ?? []) n();
          this.cleanupFns.delete(e),
            this.subs.delete(e),
            this.dynamicFlags.delete(e);
        }
        isDynamicTimeline(e, t) {
          let n = t.triggers.some(
            ([, o]) => o?.controlType !== bt.TimelineControlType.LOAD
          );
          if (t.scope?.type === "component" && n) return !0;
          let i = e.actions;
          if (!i?.length) return !1;
          for (let o of i) {
            for (let s of o.targets ?? []) {
              if (this.getTargetResolver(s)?.isDynamic) return !0;
              if (s.length === 3 && s[2]) {
                let c = s[2];
                if (
                  c.filterBy &&
                  c.relationship !== "none" &&
                  this.getTargetResolver(c.filterBy)?.isDynamic
                )
                  return !0;
              }
            }
            if (n)
              for (let s in o.properties) {
                let a = this.getHandler(s);
                if (a?.createCustomTween && a.requiresTriggerElementContext)
                  return !0;
              }
          }
          return !1;
        }
        ensureSubs(e) {
          return (
            this.subs.has(e) || this.subs.set(e, new Map()), this.subs.get(e)
          );
        }
        getSub(e, t) {
          let n = this.resolveAlias(e),
            i = this.ensureSubs(n),
            o = this.dynamicFlags.get(n),
            s = i.get(o ? t : null);
          return (
            s ||
              ((s = this.buildSubTimeline(n, t)), s && i.set(o ? t : null, s)),
            s
          );
        }
        getSubOrNull(e, t) {
          let n = this.resolveAlias(e),
            i = this.dynamicFlags.get(n);
          return this.subs.get(n)?.get(i ? t ?? null : null);
        }
        convertToGsapDefaults(e, t) {
          let n = {},
            i = t ? (0, L.buildEaseContextId)(t, "defaults") : void 0,
            o = t ? (0, L.buildEaseContextId)(t, "defaults-stagger") : void 0;
          if (
            (e.duration != null && (n.duration = (0, L.toSeconds)(e.duration)),
            e.ease != null)
          ) {
            let s = (0, Tt.convertEaseConfigToGSAP)(e.ease, void 0, i);
            s != null && (n.ease = s);
          }
          if (
            (e.delay != null &&
              (n.delay =
                typeof e.delay == "number"
                  ? e.delay
                  : (0, L.toSeconds)(e.delay)),
            e.repeat != null && (n.repeat = e.repeat),
            e.repeatDelay != null &&
              (n.repeatDelay = (0, L.toSeconds)(e.repeatDelay)),
            e.stagger != null)
          ) {
            let s = this.getStaggerConfig(e.stagger, o);
            s && (n.stagger = s);
          }
          return e.yoyo != null && (n.yoyo = e.yoyo), n;
        }
        buildSubTimeline(e, t, n) {
          let i = this.timelineDefs.get(e),
            o = i?.actions,
            s = i?.settings,
            a = this.env.win.gsap;
          if (!a) return;
          let c = a.timeline({
              ...this.convertToGsapDefaults(s || {}, e),
              paused: !0,
              reversed: !!i?.playInReverse,
              data: { id: e, triggerEl: t || void 0 },
            }),
            l = i
              ? { ...i, actions: o || [] }
              : { id: e, pageId: "", deleted: !1, actions: [] },
            u = {
              timeline: c,
              timelineId: e,
              elementContext: t,
              timelineDef: l,
              rebuildState: "init",
              controlTypes: n,
            };
          if (!o?.length) return u;
          if (this.env.win.SplitText) {
            let d = this.analyzeSplitRequirements(o, t, e);
            for (let [f, { types: g, masks: h }] of d) {
              let p = this.getSplitTypeString(g),
                y = this.getMaskString(h);
              this.doSplitText(
                { type: p, mask: y },
                [f],
                u,
                this.env.win.SplitText
              );
            }
          }
          return this.buildTimeline(u), u;
        }
        buildTimeline(e) {
          let t = e.timelineDef,
            n = e.elementContext,
            i = e.timeline,
            o = e.timelineId,
            s = new Map();
          for (let a = 0; a < t.actions.length; a++) {
            let c = t.actions[a];
            if (!c) continue;
            let l = JSON.stringify(c.targets),
              u = !0,
              d = hr(c),
              f = d === "none" ? l : `${l}_split_${d}`;
            for (let p of Object.values(c.properties ?? {})) {
              let y = s.get(f) || new Set();
              s.set(f, y);
              for (let S of Object.keys(p || {}))
                y.has(S) ? (u = !1) : y.add(S);
            }
            let g = this.collectTargets(c, n, o);
            if (!g.length) {
              let p = !1;
              for (let y in c.properties)
                if (this.getHandler(y)?.createCustomTween) {
                  p = !0;
                  break;
                }
              if (!p) continue;
            }
            let h = g;
            (d !== "none" &&
              g.length > 0 &&
              this.env.win.SplitText &&
              ((h = this.getSplitElements(g, d)), h.length === 0)) ||
              this.buildTweensForAction(
                c,
                h,
                i,
                o,
                u,
                void 0,
                n,
                t.triggerMetadata?.role,
                e
              );
          }
        }
        collectTargets(e, t, n) {
          if (!e.targets) return [];
          let i = [],
            o = this.getInteractionForTimeline(n);
          for (let s of e.targets ?? []) {
            let a = this.resolveFn(s, t ? { triggerElement: t } : {}, o);
            i.push(...a);
          }
          return i;
        }
        buildTweensForAction(e, t, n, i, o, s, a, c, l, u) {
          let d = this.shouldFlipEaseForTimeline(i);
          for (let f in e.properties) {
            let g = f,
              h = this.getHandler(g);
            if (!h) continue;
            let p = e.properties[g] || {};
            try {
              let y = e.timing?.position;
              y =
                typeof y == "string" && y.endsWith("ms")
                  ? (0, L.toSeconds)(y)
                  : y ?? 0;
              let S = e.timing?.duration ?? bt.DEFAULTS.DURATION,
                M = this.getStaggerConfig(
                  e.timing?.stagger,
                  (0, L.buildEaseContextId)(e.id, "stagger")
                );
              M && S === 0 && (S = 0.001);
              let w = { id: e.id, presetId: e.presetId, color: e.color },
                C = {
                  force3D: !0,
                  ...(!o && { immediateRender: o }),
                  data: w,
                  ...(e.tt !== 3 && { duration: (0, L.toSeconds)(S) }),
                  ...(e.timing?.repeat != null && { repeat: e.timing.repeat }),
                  ...(e.timing?.repeatDelay != null && {
                    repeatDelay: (0, L.toSeconds)(e.timing.repeatDelay),
                  }),
                  ...(e.timing?.yoyo != null && { yoyo: e.timing.yoyo }),
                  ...(M && { stagger: M }),
                };
              if (e.timing?.ease != null) {
                let v = (0, Tt.convertEaseConfigToGSAP)(
                  e.timing.ease,
                  void 0,
                  (0, L.buildEaseContextId)(e.id, "timing")
                );
                v != null && (C.ease = v);
              }
              if ((d && (C.easeReverse = !0), h.createTweenConfig)) {
                let v = h.createTweenConfig(p, t);
                s?.(g, e, v);
                let T = Object.keys(v.from || {}).length > 0,
                  E = Object.keys(v.to || {}).length > 0,
                  _ = e.tt ?? 0;
                if (_ === 0 && !E) continue;
                if (_ === 1 && !T) continue;
                if (_ === 2 && !T && !E) continue;
                if (_ === 3 && !E) continue;
                _ === 1
                  ? n.from(t, { ...C, ...v.from }, y)
                  : _ === 2
                  ? n.fromTo(t, { ...v.from }, { ...C, ...v.to }, y)
                  : _ === 3
                  ? n.set(t, { ...C, ...v.to }, y)
                  : n.to(t, { ...C, ...v.to }, y);
              } else if (h.createCustomTween) {
                let v = h.createCustomTween(n, e, p, C, t, y || 0, {
                  triggerElement: a ?? null,
                  timelineRole: c,
                  subscribeChannel: (T, E) =>
                    this.subscribeChannel(i, T, a ?? null, E),
                  animation: this.animation,
                });
                if (v)
                  if (u != null) u.add(v);
                  else if (l != null) {
                    let T = l.cleanupFns ?? new Set();
                    (l.cleanupFns = T), T.add(v);
                  } else {
                    let T = this.cleanupFns.get(i) ?? new Set();
                    this.cleanupFns.set(i, T), T.add(v);
                  }
              }
            } catch (y) {
              console.error("Error building tween:", y);
            }
          }
        }
        analyzeSplitRequirements(e, t, n) {
          let i = new Map();
          for (let o of e) {
            let s = hr(o);
            if (s === "none") continue;
            let a = typeof o.splitText == "object" ? o.splitText.mask : void 0;
            for (let c of this.collectTargets(o, t, n)) {
              if (c === document.body) continue;
              let l = i.get(c) || { types: new Set(), masks: new Set() };
              i.set(c, l), l.types.add(s), a && l.masks.add(a);
            }
          }
          return i;
        }
        getSplitTypeString(e) {
          return (
            e.has("chars") && !e.has("words") && (e = new Set([...e, "words"])),
            ["lines", "words", "chars"].filter((i) => e.has(i)).join(", ")
          );
        }
        getMaskString(e) {
          if (e.size !== 0) {
            if (e.has("lines")) return "lines";
            if (e.has("words")) return "words";
            if (e.has("chars")) return "chars";
          }
        }
        doSplitText(e, t, n, i) {
          try {
            let o = Ne(e.type);
            for (let s of t) {
              let a = this.globalSplitRegistry.get(s);
              if (a) {
                let d = new Set(Ne(a.splitTextConfig.type));
                if (o.every((g) => d.has(g))) continue;
                a.splitInstance.revert(),
                  this.globalSplitRegistry.delete(s),
                  (e = {
                    type: [...new Set([...d, ...o])].join(", "),
                    mask: e.mask || a.splitTextConfig.mask,
                  });
              }
              let c = { type: e.type },
                l = Ne(e.type);
              l.includes("lines") &&
                ((n.timeline.data.splitLines = !0),
                (c.linesClass = (0, L.defaultSplitClass)("line")),
                (c.autoSplit = !0),
                (c.onSplit = () => {
                  n.rebuildState !== "init"
                    ? this.scheduleRebuildForElement(s)
                    : (n.rebuildState = "idle");
                })),
                l.includes("words") &&
                  (c.wordsClass = (0, L.defaultSplitClass)("word")),
                l.includes("chars") &&
                  (c.charsClass = (0, L.defaultSplitClass)("letter")),
                e.mask && (c.mask = e.mask);
              let u = new i([s], c);
              this.globalSplitRegistry.set(s, {
                splitInstance: u,
                splitTextConfig: e,
              }),
                a && this.scheduleRebuildForElement(s);
            }
          } catch (o) {
            console.error("Error splitting text:", o);
          }
        }
        scheduleRebuild(e) {
          if (
            e.rebuildState === "building" ||
            e.rebuildState === "rebuild_pending"
          ) {
            e.rebuildState = "rebuild_pending";
            return;
          }
          (e.rebuildState = "building"),
            this.timelineTargetsCache.delete(e),
            this.rebuildTimelineOnTheFly(e);
        }
        rebuildTimelineOnTheFly(e) {
          let t = e.timeline.progress(),
            n = e.controlTypes?.has(bt.TimelineControlType.LOAD) && t !== 1,
            i = e.timeline.isActive() || n;
          e.timeline.pause(), e.timeline.revert(), e.timeline.clear();
          for (let o of e.cleanupFns ?? []) o();
          if (
            (e.cleanupFns?.clear(),
            this.buildTimeline(e),
            e.timeline.progress(t),
            e.scrollTriggerIds && e.scrollTriggerConfigs)
          )
            for (let o of e.scrollTriggerIds) {
              let s = this.scrollTriggers.get(o),
                a = e.scrollTriggerConfigs.get(o);
              if (s && a) {
                let c = { ...a, animation: e.timeline };
                if ((s.kill(), this.env.win.ScrollTrigger)) {
                  let l = this.env.win.ScrollTrigger.create(c);
                  this.scrollTriggers.set(o, l);
                }
              }
            }
          else i && e.timeline.play();
          e.rebuildState === "rebuild_pending"
            ? ((e.rebuildState = "building"), this.rebuildTimelineOnTheFly(e))
            : (e.rebuildState = "idle");
        }
        getStaggerConfig;
        getSplitElements(e, t) {
          let n = [];
          for (let i of e) {
            let o = this.globalSplitRegistry.get(i);
            if (o && Ne(o.splitTextConfig.type).includes(t)) {
              let a = o.splitInstance[t];
              a?.length && n.push(...a);
            }
          }
          return n.length > 0 ? n : e;
        }
        setupScrollControl(e, t, n, i) {
          if (typeof this.env.win.ScrollTrigger > "u") {
            console.warn("ScrollTrigger plugin is not available.");
            return;
          }
          let o = `st_${e}_${t}_${
            i.id || window.crypto.randomUUID().slice(0, 8)
          }`;
          this.cleanupScrollTrigger(o);
          let s = this.getTimeline(e, i);
          if (!s) {
            console.warn(`Timeline ${e} not found`);
            return;
          }
          let a = is(n, i, o, s, this.resolveFn);
          try {
            let c = this.env.win.ScrollTrigger.create(a);
            this.scrollTriggers.set(o, c);
            let l = this.getSub(e, i);
            l.scrollTriggerIds || (l.scrollTriggerIds = new Set()),
              l.scrollTriggerConfigs || (l.scrollTriggerConfigs = new Map()),
              l.scrollTriggerIds.add(o),
              l.scrollTriggerConfigs.set(o, a);
          } catch (c) {
            console.error("Failed to create ScrollTrigger:", c);
          }
        }
        cleanupScrollTrigger(e) {
          let t = this.scrollTriggers.get(e);
          t && (t.kill(), this.scrollTriggers.delete(e));
        }
        getScrollTriggers() {
          return this.scrollTriggers;
        }
        getTimelineTargets(e) {
          let t = this.timelineTargetsCache.get(e);
          if (t) return t;
          t = new WeakSet();
          for (let n of e.timelineDef.actions ?? [])
            for (let i of this.collectTargets(
              n,
              e.elementContext,
              e.timelineId
            ))
              t.add(i);
          return this.timelineTargetsCache.set(e, t), t;
        }
        scheduleRebuildForElement(e) {
          for (let [, t] of this.subs)
            for (let [, n] of t)
              this.getTimelineTargets(n).has(e) && this.scheduleRebuild(n);
        }
      }),
      fe(ie, "MAX_ALIAS_DEPTH", 10),
      ie);
  function ns(r, e, t) {
    let n = {},
      i = (o) =>
        o && (o.parentElement === document.body || o === document.body);
    if (r.pin !== void 0)
      if (typeof r.pin == "boolean") r.pin && !i(e) && (n.pin = r.pin);
      else {
        let o = t(r.pin, { triggerElement: e });
        o.length > 0 && !i(o[0]) && (n.pin = o[0]);
      }
    if (r.endTrigger) {
      let o = t(r.endTrigger, { triggerElement: e });
      o.length > 0 && (n.endTrigger = o[0]);
    }
    if (r.scroller) {
      let o = t(r.scroller, { triggerElement: e });
      o.length > 0 ? (n.scroller = o[0]) : (n.scroller = window);
    }
    return n;
  }
  function rs(r, e) {
    let [t, n, i, o] = r,
      s = (c) => () => {
        if (c !== void 0)
          switch (c) {
            case "play":
              e.play();
              break;
            case "pause":
              e.pause();
              break;
            case "resume":
              e.resume();
              break;
            case "reverse":
              e.reverse();
              break;
            case "restart":
              e.restart();
              break;
            case "reset":
              e.pause(0);
              break;
            case "complete":
              e.progress(1);
              break;
            case "none":
              break;
            default: {
              let l = c;
              break;
            }
          }
      },
      a = {};
    return (
      t !== "none" && (a.onEnter = s(t)),
      n !== "none" && (a.onLeave = s(n)),
      i !== "none" && (a.onEnterBack = s(i)),
      o !== "none" && (a.onLeaveBack = s(o)),
      a
    );
  }
  function is(r, e, t, n, i) {
    let o = ns(r, e, i),
      s = [
        r.enter || "none",
        r.leave || "none",
        r.enterBack || "none",
        r.leaveBack || "none",
      ],
      a = {
        trigger: e,
        markers: r.showMarkers ?? !1,
        start: r.clamp ? `clamp(${r.start})` : r.start || "top bottom",
        end: r.clamp ? `clamp(${r.end})` : r.end || "bottom top",
        scrub: r.scrub ?? !1,
        horizontal: r.horizontal || !1,
        toggleActions: s.join(" "),
        id: t,
        ...o,
      };
    if (a.scrub !== !1) a.animation = n;
    else {
      let c = rs(s, n);
      Object.assign(a, c);
    }
    return a;
  }
  function hr(r) {
    return r.splitText
      ? typeof r.splitText == "string"
        ? r.splitText
        : r.splitText.type
      : "none";
  }
  function Ne(r) {
    return r.split(", ");
  }
});
var yr = m((Ct) => {
  "use strict";
  Object.defineProperty(Ct, "__esModule", { value: !0 });
  Object.defineProperty(Ct, "ConditionEvaluator", {
    enumerable: !0,
    get: function () {
      return os;
    },
  });
  var ge = X(),
    os = class {
      getConditionEvaluator;
      sharedObservers = new Map();
      conditionCache = new Map();
      CACHE_TTL = 100;
      constructor(e) {
        this.getConditionEvaluator = e;
      }
      evaluateConditionsForTrigger = async (e, t) => {
        if (!e?.length) return !0;
        let n = e.some(([i]) => i === ge.CORE_OPERATORS.OR);
        return this.evaluateCondition(
          [n ? ge.CORE_OPERATORS.OR : ge.CORE_OPERATORS.AND, { conditions: e }],
          t
        );
      };
      observeConditionsForTrigger = (e, t) => {
        if (!e?.length) return () => {};
        let n = [],
          i = [];
        for (let s of e)
          this.getConditionEvaluator(s)?.isReactive ?? !1
            ? n.push(s)
            : i.push(s[0]);
        if (n.length === 0) return () => {};
        let o = n.map((s) => this.getOrCreateSharedObserver(s, t));
        return () => {
          for (let s of o) s();
        };
      };
      disposeSharedObservers = () => {
        for (let [e, t] of this.sharedObservers)
          try {
            t.cleanup();
          } catch (n) {
            console.error("Error disposing shared observer: %s", e, n);
          }
        this.sharedObservers.clear(), this.conditionCache.clear();
      };
      observeCondition = (e, t) => {
        let n = this.getEvaluator(e);
        if (n?.observe)
          try {
            return n.observe(e, t);
          } catch (i) {
            console.error("Error setting up condition observer:", i);
          }
      };
      getEvaluator = (e) => {
        let [t] = e;
        return t === ge.CORE_OPERATORS.AND || t === ge.CORE_OPERATORS.OR
          ? this.getLogicalEvaluator(t)
          : this.getConditionEvaluator(e);
      };
      getLogicalEvaluator = (e) => ({
        evaluate: async (t, n) => {
          let [, i, o] = t,
            { conditions: s } = i || {};
          if (!Array.isArray(s)) return !1;
          if (!s.length) return !0;
          let a = e === ge.CORE_OPERATORS.OR,
            c = o === 1;
          for (let l of s) {
            let u = await this.evaluateCondition(l, n);
            if (a ? u : !u) return a ? !c : !!c;
          }
          return a ? !!c : !c;
        },
        observe: (t, n) => {
          let [, i] = t,
            { conditions: o } = i || {};
          if (!Array.isArray(o)) return () => {};
          let s = o.map((a) =>
            this.observeCondition(a, async () =>
              n(await this.evaluateCondition(t))
            )
          );
          return () => s.forEach((a) => a && a());
        },
      });
      evaluateCondition = async (e, t) => {
        let n = this.generateConditionCacheKey(e, t),
          i = Date.now(),
          o = this.conditionCache.get(n);
        if (o && i - o.timestamp < this.CACHE_TTL) return o.result;
        let s = this.getEvaluator(e);
        if (!s)
          return (
            console.warn(`No evaluator found for condition type '${e[0]}'`), !1
          );
        try {
          let a = await s.evaluate(e, t);
          return this.conditionCache.set(n, { result: a, timestamp: i }), a;
        } catch (a) {
          return console.error("Error evaluating condition:", a), !1;
        }
      };
      generateConditionCacheKey = (e, t) => {
        let [n, i, o] = e,
          s = i ? JSON.stringify(i) : "",
          a = o ? ":negate" : "",
          c = t ? `:ctx:${t.id}` : "";
        return `${n}:${s}${a}${c}`;
      };
      invalidateConditionCache = (e) => {
        let [t] = e,
          n = [];
        for (let i of this.conditionCache.keys())
          i.startsWith(`${t}:`) && n.push(i);
        n.forEach((i) => this.conditionCache.delete(i));
      };
      generateObserverKey = (e) => {
        let [t, n, i] = e,
          o = n ? JSON.stringify(n) : "";
        return `${t}:${o}${i ? ":negate" : ""}`;
      };
      getOrCreateSharedObserver = (e, t) => {
        let n = this.generateObserverKey(e),
          i = this.sharedObservers.get(n);
        if (!i) {
          let o = this.getEvaluator(e);
          if (!o?.observe) return () => {};
          let s = new Set(),
            a = o.observe(e, async () => {
              this.invalidateConditionCache(e);
              let c = Array.from(s, async (l) => {
                try {
                  await l();
                } catch (u) {
                  console.error("Error in shared observer callback:", u);
                }
              });
              await Promise.allSettled(c);
            });
          if (!a) return () => {};
          (i = { cleanup: a, refCount: 0, callbacks: s }),
            this.sharedObservers.set(n, i);
        }
        return (
          i.callbacks.add(t),
          i.refCount++,
          () => this.releaseSharedObserver(n, t)
        );
      };
      releaseSharedObserver = (e, t) => {
        let n = this.sharedObservers.get(e);
        if (
          !(!n || !n.callbacks.delete(t)) &&
          ((n.refCount = Math.max(0, n.refCount - 1)),
          n.refCount <= 0 && n.callbacks.size === 0)
        ) {
          try {
            n.cleanup();
          } catch (o) {
            console.error("Error cleaning up shared observer:", o);
          }
          this.sharedObservers.delete(e);
        }
      };
    };
});
var vr = m((St) => {
  "use strict";
  Object.defineProperty(St, "__esModule", { value: !0 });
  Object.defineProperty(St, "ConditionalPlaybackManager", {
    enumerable: !0,
    get: function () {
      return as;
    },
  });
  var ss = X(),
    as = class {
      matchMediaInstances = new Map();
      setupConditionalContext = (e, t, n) => {
        let { conditionalPlayback: i, triggers: o, id: s } = e;
        if (!i || i.length === 0) {
          t(null);
          return;
        }
        this.cleanup(s);
        let a = window.gsap?.matchMedia();
        if (!a) {
          t(null);
          return;
        }
        this.matchMediaInstances.set(s, a);
        let c = !0,
          l = o.some(
            ([, { controlType: u }]) => u === ss.TimelineControlType.LOAD
          );
        a.add(this.buildConditionsObject(i), (u) => {
          if (l && !c) return !1;
          c = !1;
          let d = this.evaluateConditions(u.conditions || {}, i);
          return (!d || d.behavior === "skip-to-end") && t(d), n;
        });
      };
      cleanup = (e) => {
        let t = this.matchMediaInstances.get(e);
        t && (t.revert(), this.matchMediaInstances.delete(e));
      };
      destroy = () => {
        for (let [e] of this.matchMediaInstances) this.cleanup(e);
        this.matchMediaInstances.clear();
      };
      buildConditionsObject = (e) => {
        let t = {};
        for (let n of e)
          switch (n.type) {
            case "prefers-reduced-motion": {
              t.prefersReduced = "(prefers-reduced-motion: reduce)";
              break;
            }
            case "breakpoint": {
              (n.breakpoints || []).forEach((o) => {
                let s = cs[o];
                s && (t[`breakpoint_${o}`] = s);
              });
              break;
            }
            default:
              break;
          }
        return (t.fallback = "(min-width: 0px)"), t;
      };
      evaluateConditions(e, t) {
        let n = [];
        for (let s of t)
          s.type === "prefers-reduced-motion" &&
            e.prefersReduced &&
            n.push({ condition: s, type: "prefers-reduced-motion" }),
            s.type === "breakpoint" &&
              (s.breakpoints || []).some((l) => e[`breakpoint_${l}`]) &&
              n.push({ condition: s, type: "breakpoint" });
        if (n.length === 0) return null;
        let i = n.find(({ condition: s }) => s.behavior === "dont-animate");
        if (i)
          return {
            behavior: "dont-animate",
            matchedConditions: {
              prefersReduced: i.type === "prefers-reduced-motion",
              breakpointMatched: i.type === "breakpoint",
            },
          };
        let o = n[0];
        return {
          behavior: o.condition.behavior,
          matchedConditions: {
            prefersReduced: o.type === "prefers-reduced-motion",
            breakpointMatched: o.type === "breakpoint",
          },
        };
      }
    },
    cs = {
      tiny: "(max-width: 479px) and (min-width: 0px)",
      small: "(max-width: 767px) and (min-width: 480px)",
      medium: "(max-width: 991px) and (min-width: 768px)",
      main: "(min-width: 992px)",
    };
});
var Tr = m((Et) => {
  "use strict";
  Object.defineProperty(Et, "__esModule", { value: !0 });
  Object.defineProperty(Et, "PluginRegistry", {
    enumerable: !0,
    get: function () {
      return ls;
    },
  });
  var ls = class {
    plugins = new Map();
    extensionsByPoint = new Map();
    activePlugins = new Set();
    pluginStorage = new Map();
    constructor() {
      ["trigger", "action", "targetResolver", "condition"].forEach((e) =>
        this.extensionsByPoint.set(e, new Map())
      );
    }
    async registerPlugin(e) {
      let t = br(e.manifest.id);
      if (this.plugins.has(t))
        throw new Error(`Plugin ${t} is already registered`);
      let n = Object.entries(e.manifest.dependencies ?? {});
      for (let [i] of n)
        if (!this.plugins.has(i))
          throw new Error(`Missing dependency: ${i} required by ${t}`);
      this.plugins.set(t, e), e.initialize && (await e.initialize());
      for (let i of e.extensions) this.registerExtension(i);
      n.length || (await this.activatePlugin(t));
    }
    registerExtension(e) {
      this.extensionsByPoint.has(e.extensionPoint) ||
        this.extensionsByPoint.set(e.extensionPoint, new Map());
      let t = this.extensionsByPoint.get(e.extensionPoint),
        n = e.id;
      if (t.has(n))
        throw new Error(
          `Extension ${n} is already registered for point ${e.extensionPoint}`
        );
      t.set(n, e);
    }
    async activatePlugin(e) {
      if (this.activePlugins.has(e)) return;
      let t = this.plugins.get(e);
      if (!t) throw new Error(`Cannot activate unknown plugin: ${e}`);
      let n = Object.keys(t.manifest.dependencies ?? {});
      for (let i of n) await this.activatePlugin(i);
      t.activate && (await t.activate()), this.activePlugins.add(e);
    }
    async deactivatePlugin(e) {
      if (!this.activePlugins.has(e)) return;
      let t = this.plugins.get(e);
      if (!t) throw new Error(`Cannot deactivate unknown plugin: ${e}`);
      t.deactivate && (await t.deactivate()), this.activePlugins.delete(e);
    }
    async unregisterPlugin(e, t) {
      let n = br([e, t]),
        i = this.plugins.get(n);
      if (i) {
        this.activePlugins.has(n) && (await this.deactivatePlugin(n));
        for (let o of i.extensions)
          o.extensionPoint === "condition" &&
            o.implementation.dispose &&
            (await o.implementation.dispose()),
            this.extensionsByPoint
              .get(o.extensionPoint)
              ?.delete(`${n}:${o.id}`);
        i.dispose && (await i.dispose()),
          this.plugins.delete(n),
          this.pluginStorage.delete(n);
      }
    }
    getExtensions(e) {
      return this.extensionsByPoint.get(e) || new Map();
    }
    getExtensionImpl(e, t) {
      return this.getExtensions(t).get(e)?.implementation;
    }
    getTriggerHandler([e]) {
      return this.getExtensionImpl(e, "trigger");
    }
    getActionHandler(e) {
      return this.getExtensionImpl(e, "action");
    }
    getTargetResolver([e]) {
      return this.getExtensionImpl(e, "targetResolver");
    }
    getConditionEvaluator([e]) {
      return this.getExtensionImpl(e, "condition");
    }
    getAllPlugins() {
      return this.plugins.values();
    }
  };
  function br(r) {
    return `${r[0]}:${r[1]}`;
  }
});
var Ce = m((Mt) => {
  "use strict";
  Object.defineProperty(Mt, "__esModule", { value: !0 });
  Object.defineProperty(Mt, "BaseTriggerStrategy", {
    enumerable: !0,
    get: function () {
      return us;
    },
  });
  var us = class {
    runTrigger;
    runTimelineAction;
    skipToEndState;
    constructor(e, t, n) {
      (this.runTrigger = e),
        (this.runTimelineAction = t),
        (this.skipToEndState = n);
    }
  };
});
var wr = m((At) => {
  "use strict";
  Object.defineProperty(At, "__esModule", { value: !0 });
  Object.defineProperty(At, "StandardTriggerStrategy", {
    enumerable: !0,
    get: function () {
      return ps;
    },
  });
  var ds = Ce();
  function fs(r) {
    if (!r || typeof r != "object") return !1;
    let e = r;
    return e.type === "timeline-role" && typeof e.role == "string";
  }
  var ps = class extends ds.BaseTriggerStrategy {
    getTimelineIdsForRole;
    constructor(e, t, n, i) {
      super(e, t, n), (this.getTimelineIdsForRole = i);
    }
    bind(e, t, n) {
      let {
          interactionId: i,
          elements: o,
          triggerHandler: s,
          eventManager: a,
          conditionalContext: c,
          cleanupMap: l,
          delay: u,
        } = n,
        d = e[1],
        f = d.assignedTimelineRole;
      for (let g of o) {
        if (!g) continue;
        let h = l.get(g);
        h || ((h = new Set()), l.set(g, h));
        let p = s(e, g, a, (y) => {
          let S = fs(y) ? y.role : f,
            M = S ? this.getTimelineIdsForRole(t, S) : void 0;
          if (M?.length === 0) return;
          if (c !== null) {
            c.behavior === "skip-to-end" && this.skipToEndState(t, null, d, M);
            return;
          }
          let w = () => {
            this.runTrigger(e, g, i, M).catch((C) =>
              console.error("Error in trigger execution:", C)
            );
          };
          d.conditionalLogic || !u ? w() : setTimeout(w, u * 1e3);
        });
        p && h.add(p);
      }
    }
  };
});
var Cr = m((Ot) => {
  "use strict";
  Object.defineProperty(Ot, "__esModule", { value: !0 });
  Object.defineProperty(Ot, "LoadTriggerStrategy", {
    enumerable: !0,
    get: function () {
      return hs;
    },
  });
  var gs = Ce(),
    hs = class extends gs.BaseTriggerStrategy {
      loadInteractions;
      getTimeline;
      constructor(e, t, n, i, o) {
        super(e, t, n), (this.loadInteractions = i), (this.getTimeline = o);
      }
      bind(e, t, n) {
        if (window.__wf_ix3) return;
        let { conditionalContext: i, delay: o } = n,
          s = e[1];
        this.loadInteractions.push(() => {
          if (i !== null) {
            i.behavior === "skip-to-end" && this.skipToEndState(t, null);
            return;
          }
          let a = () => {
            for (let c of t.timelineIds ?? []) {
              let l = this.getTimeline(c, null);
              l &&
                (l.data.splitLines
                  ? document.fonts.ready.then(() => {
                      this.runTimelineAction(c, s, null);
                    })
                  : this.runTimelineAction(c, s, null));
            }
          };
          o ? setTimeout(a, o * 1e3) : a();
        });
      }
    };
});
var Sr = m((_t) => {
  "use strict";
  Object.defineProperty(_t, "__esModule", { value: !0 });
  Object.defineProperty(_t, "ScrollTriggerStrategy", {
    enumerable: !0,
    get: function () {
      return ys;
    },
  });
  var ms = Ce(),
    ys = class extends ms.BaseTriggerStrategy {
      setupScrollControl;
      constructor(e, t, n, i) {
        super(e, t, n), (this.setupScrollControl = i);
      }
      bind(e, t, n) {
        let { interactionId: i, elements: o, conditionalContext: s } = n,
          a = e[1].scrollTriggerConfig;
        if (a) {
          for (let c of o)
            if (c) {
              if (s !== null) {
                s.behavior === "skip-to-end" && this.skipToEndState(t, c);
                continue;
              }
              for (let l of t.timelineIds ?? [])
                this.setupScrollControl(l, i, a, c);
            }
        }
      }
    };
});
var Er = m((It) => {
  "use strict";
  Object.defineProperty(It, "__esModule", { value: !0 });
  Object.defineProperty(It, "ContinuousChannelManager", {
    enumerable: !0,
    get: function () {
      return vs;
    },
  });
  var vs = class {
      coordinator;
      resolveRole;
      channels;
      animation;
      constructor(e, t) {
        (this.coordinator = e),
          (this.resolveRole = t),
          (this.channels = new Map()),
          (this.animation = e.animation);
      }
      isPreviewEnabled() {
        return !(window.__wf_ix3 && window.__wf_ix3_continuous_preview === !1);
      }
      registerChannel(e) {
        let t = this.resolveRole(e.role);
        if (!t)
          return (
            console.warn(
              `IX3 Continuous: Failed to resolve role '${e.role}' to timeline ID. Channel registration skipped.`
            ),
            null
          );
        let n = new Ts(
          {
            timelineId: t,
            initialValue: e.initialValue,
            element: e.element,
            smoothing: e.smoothing,
            animation: this.animation,
            isPreviewEnabled: () => this.isPreviewEnabled(),
          },
          this.coordinator
        );
        return this.channels.set(t, n), n;
      }
      fireInterval(e, t) {
        let n = this.resolveRole(e);
        n &&
          this.coordinator.fireInterval(n, t.element ?? null, {
            targetIndex: t.targetIndex,
            pluginPayload: t.pluginPayload,
          });
      }
      registerIntervalHandler(e, t) {
        this.coordinator.registerIntervalHandler(e, t);
      }
      getMetadata(e) {
        let t = this.resolveRole(e);
        return t ? this.coordinator.getTriggerMetadata(t) : null;
      }
      publishChannel(e, t, n) {
        this.coordinator.publishChannel(e, t, n);
      }
      cleanup() {
        for (let e of this.channels.values()) e.destroy();
        this.channels.clear();
      }
    },
    bs = 1e-4,
    Ts = class {
      coordinator;
      current;
      target;
      unregisterTick;
      lastTime;
      smoothing;
      timelineId;
      element;
      animation;
      isPreviewEnabled;
      constructor(e, t) {
        (this.coordinator = t),
          (this.unregisterTick = null),
          (this.lastTime = 0),
          (this.animate = () => {
            let n = performance.now(),
              i = n - this.lastTime;
            this.lastTime = n;
            let o = this.target - this.current,
              s = Math.abs(o) > bs;
            if (this.smoothing > 0 && s) {
              let a = 1 - Math.exp(-i / this.smoothing);
              (this.current += o * a), this.updateTimeline();
            } else
              (this.current = this.target),
                this.updateTimeline(),
                this.unregisterTick !== null &&
                  (this.unregisterTick(), (this.unregisterTick = null));
          }),
          (this.current = this.target = e.initialValue),
          (this.smoothing = e.smoothing ?? 0),
          (this.timelineId = e.timelineId),
          (this.element = e.element ?? null),
          (this.animation = e.animation),
          (this.isPreviewEnabled = e.isPreviewEnabled),
          this.updateTimeline();
      }
      setProgress(e) {
        (this.target = e),
          this.unregisterTick === null &&
            ((this.lastTime = performance.now()),
            (this.unregisterTick = this.animation.addTicker(this.animate)));
      }
      destroy() {
        this.unregisterTick !== null &&
          (this.unregisterTick(), (this.unregisterTick = null));
      }
      animate;
      updateTimeline() {
        this.isPreviewEnabled() &&
          this.coordinator.setContinuousProgress(
            this.timelineId,
            this.current,
            this.element
          );
      }
    };
});
var Mr = m((Rt) => {
  "use strict";
  Object.defineProperty(Rt, "__esModule", { value: !0 });
  Object.defineProperty(Rt, "ContinuousTriggerStrategy", {
    enumerable: !0,
    get: function () {
      return Es;
    },
  });
  var ws = Ce(),
    Cs = Er();
  function Ss(r) {
    return r != null && "type" in r && r.type === "continuous";
  }
  var Es = class extends ws.BaseTriggerStrategy {
    continuousCleanups;
    triggerCleanupFunctions;
    coordinator;
    getTimelineIdForRole;
    constructor(e, t, n, i, o, s, a) {
      super(e, t, n),
        (this.continuousCleanups = i),
        (this.triggerCleanupFunctions = o),
        (this.coordinator = s),
        (this.getTimelineIdForRole = a);
    }
    bind(e, t, n) {
      let {
        interactionId: i,
        elements: o,
        triggerHandler: s,
        conditionalContext: a,
      } = n;
      for (let c of o) {
        if (!c) continue;
        if (a !== null) {
          a.behavior === "skip-to-end" && this.skipToEndState(t, c);
          continue;
        }
        let l = (f) => this.getTimelineIdForRole(t, f),
          u = new Cs.ContinuousChannelManager(this.coordinator, l),
          d = s(e, c, n.eventManager, (f) => {
            if (Ss(f)) {
              let g = f.setup(u),
                h = this.continuousCleanups.get(i);
              h || ((h = new Map()), this.continuousCleanups.set(i, h)),
                h.set(c, () => {
                  g(), u.cleanup();
                });
            }
          });
        if (d) {
          let f = this.triggerCleanupFunctions.get(i);
          f || ((f = new Map()), this.triggerCleanupFunctions.set(i, f));
          let g = f.get(c);
          g || ((g = new Set()), f.set(c, g)), g.add(d);
        }
      }
    }
  };
});
var Or = m((Pt) => {
  "use strict";
  Object.defineProperty(Pt, "__esModule", { value: !0 });
  Object.defineProperty(Pt, "IX3", {
    enumerable: !0,
    get: function () {
      return Fs;
    },
  });
  var Se = X(),
    Ms = ur(),
    As = mr(),
    Os = yr(),
    _s = vr(),
    Is = Tr(),
    z = pe(),
    Rs = wr(),
    Ps = Cr(),
    xs = Sr(),
    ks = Mr(),
    Ns = 200,
    Ar = 210,
    he,
    Fs =
      ((he = class {
        env;
        pluginReg;
        timelineDefs;
        interactions;
        triggeredElements;
        triggerCleanupFunctions;
        continuousCleanups;
        conditionalPlaybackManager;
        triggerStrategies;
        windowSize;
        prevWindowSize;
        windowResizeSubscribers;
        debouncedWindowResize;
        bodyResizeObserver;
        triggerObservers;
        timelineRefCounts;
        interactionTimelineRefs;
        timelineToInteractionId;
        reactiveCallbackQueues;
        debouncedReactiveCallback;
        pendingReactiveUpdates;
        reactiveExecutionContext;
        componentScopeSelectors;
        eventMgr;
        loadInteractions;
        coordinator;
        conditionEval;
        constructor(e) {
          (this.env = e),
            (this.pluginReg = new Is.PluginRegistry()),
            (this.timelineDefs = new Map()),
            (this.interactions = new Map()),
            (this.triggeredElements = new Map()),
            (this.triggerCleanupFunctions = new Map()),
            (this.continuousCleanups = new Map()),
            (this.windowSize = { w: 0, h: 0 }),
            (this.prevWindowSize = { w: 0, h: 0 }),
            (this.windowResizeSubscribers = new Set()),
            (this.debouncedWindowResize = (0, z.debounce)(() => {
              for (let t of this.windowResizeSubscribers) t();
            }, Ns)),
            (this.bodyResizeObserver = null),
            (this.triggerObservers = new Map()),
            (this.timelineRefCounts = new Map()),
            (this.interactionTimelineRefs = new Map()),
            (this.timelineToInteractionId = new Map()),
            (this.reactiveCallbackQueues = new Map()),
            (this.pendingReactiveUpdates = new Map()),
            (this.reactiveExecutionContext = new Set()),
            (this.componentScopeSelectors = new Map()),
            (this.eventMgr = Ms.EventManager.getInstance()),
            (this.loadInteractions = []),
            (this.addEventListener = this.eventMgr.addEventListener.bind(
              this.eventMgr
            )),
            (this.emit = this.eventMgr.emit.bind(this.eventMgr)),
            (this.resolveTargets = (t, n, i) => {
              let o = i?.scope?.type === "component" ? i.scope : null,
                s = o?.componentId
                  ? this.getComponentScopeSelector(o.componentId)
                  : null,
                a = o?.variants?.length ? o.variants : null,
                c = this.resolveTargetsImpl(t, n, i, s),
                l =
                  s && n.triggerElement
                    ? this.filterByInstance(c, s, n.triggerElement)
                    : c;
              return a && s ? this.filterByVariant(l, s, a) : l;
            }),
            (this.isTargetDynamic = (t) =>
              !!this.pluginReg.getTargetResolver(t)?.isDynamic),
            (this.getInteractionForTimeline = (t) => {
              let n = this.timelineToInteractionId.get(t);
              if (n) return this.interactions.get(n);
            }),
            window.addEventListener("resize", this.debouncedWindowResize),
            (this.coordinator = new As.AnimationCoordinator(
              this.timelineDefs,
              this.pluginReg.getActionHandler.bind(this.pluginReg),
              this.pluginReg.getTargetResolver.bind(this.pluginReg),
              this.resolveTargets,
              this.getInteractionForTimeline,
              e
            )),
            (this.conditionEval = new Os.ConditionEvaluator(
              this.pluginReg.getConditionEvaluator.bind(this.pluginReg)
            )),
            (this.conditionalPlaybackManager =
              new _s.ConditionalPlaybackManager()),
            (this.triggerStrategies = new Map([
              [
                Se.TimelineControlType.STANDARD,
                new Rs.StandardTriggerStrategy(
                  this.runTrigger.bind(this),
                  this.runTimelineAction.bind(this),
                  this.skipToEndState.bind(this),
                  this.getTimelineIdsForRole.bind(this)
                ),
              ],
              [
                Se.TimelineControlType.LOAD,
                new Ps.LoadTriggerStrategy(
                  this.runTrigger.bind(this),
                  this.runTimelineAction.bind(this),
                  this.skipToEndState.bind(this),
                  this.loadInteractions,
                  this.coordinator.getTimeline.bind(this.coordinator)
                ),
              ],
              [
                Se.TimelineControlType.SCROLL,
                new xs.ScrollTriggerStrategy(
                  this.runTrigger.bind(this),
                  this.runTimelineAction.bind(this),
                  this.skipToEndState.bind(this),
                  this.coordinator.setupScrollControl.bind(this.coordinator)
                ),
              ],
              [
                Se.TimelineControlType.CONTINUOUS,
                new ks.ContinuousTriggerStrategy(
                  this.runTrigger.bind(this),
                  this.runTimelineAction.bind(this),
                  this.skipToEndState.bind(this),
                  this.continuousCleanups,
                  this.triggerCleanupFunctions,
                  this.coordinator,
                  this.getTimelineIdForRole.bind(this)
                ),
              ],
            ])),
            (this.debouncedReactiveCallback = (0, z.debounce)(
              () => this.processPendingReactiveUpdates(),
              16,
              { leading: !1, trailing: !0, maxWait: 100 }
            ));
        }
        getCoordinator() {
          return this.coordinator;
        }
        addEventListener;
        emit;
        static async init(e) {
          return (this.instance = new he(e)), this.instance;
        }
        async registerPlugin(e) {
          await this.pluginReg.registerPlugin(e);
        }
        register(e, t) {
          if (t?.length) for (let n of t) this.timelineDefs.set(n.id, n);
          if (e?.length) {
            for (let n of e) {
              if (this.interactions.has(n.id)) {
                console.warn(
                  `Interaction with ID ${n.id} already exists. Use update() to modify it.`
                );
                continue;
              }
              this.interactions.set(n.id, n);
              let i = new Set();
              this.interactionTimelineRefs.set(n.id, i),
                this.conditionalPlaybackManager.setupConditionalContext(
                  n,
                  (o) => {
                    for (let s of n.timelineIds ?? [])
                      i.add(s),
                        this.incrementTimelineRefCount(s),
                        this.timelineToInteractionId.set(s, n.id),
                        this.coordinator.createTimeline(s, n);
                    for (let s of n.triggers ?? []) this.bindTrigger(s, n, o);
                  },
                  () => {
                    this.cleanupInteractionAnimations(n.id);
                  }
                );
            }
            for (let n of this.loadInteractions) n();
            if (
              ((this.loadInteractions.length = 0),
              this.coordinator.getScrollTriggers().size > 0)
            ) {
              this.windowResizeSubscribers.add(() => {
                (this.windowSize.h = window.innerHeight),
                  (this.windowSize.w = window.innerWidth);
              });
              let n = (0, z.debounce)(
                  () => {
                    (this.prevWindowSize.h = this.windowSize.h),
                      (this.prevWindowSize.w = this.windowSize.w);
                  },
                  Ar,
                  { leading: !0, trailing: !1 }
                ),
                i = (0, z.debounce)(() => {
                  if (
                    !(
                      this.windowSize.h !== this.prevWindowSize.h ||
                      this.windowSize.w !== this.prevWindowSize.w
                    )
                  )
                    for (let a of this.coordinator.getScrollTriggers().values())
                      a.refresh();
                }, Ar),
                o = (s) => {
                  for (let a of s) a.target === document.body && (n(), i());
                };
              (this.bodyResizeObserver = new ResizeObserver(o)),
                document.body && this.bodyResizeObserver.observe(document.body);
            }
          }
          return this;
        }
        remove(e) {
          let t = Array.isArray(e) ? e : [e];
          for (let n of t) {
            if (!this.interactions.has(n)) {
              console.warn(
                `Interaction with ID ${n} not found, skipping removal.`
              );
              continue;
            }
            this.cleanupTriggerObservers(n),
              this.unbindAllTriggers(n),
              this.cleanupContinuousControlsForInteraction(n);
            let i = this.decrementTimelineReferences(n);
            this.cleanupUnusedTimelines(i),
              this.interactions.delete(n),
              this.triggeredElements.delete(n),
              this.interactionTimelineRefs.delete(n),
              this.conditionalPlaybackManager.cleanup(n);
          }
          return this;
        }
        update(e, t) {
          let n = Array.isArray(e) ? e : [e],
            i = t ? (Array.isArray(t) ? t : [t]) : [];
          i.length && this.register([], i);
          for (let o of n) {
            let { id: s } = o;
            if (!this.interactions.has(s)) {
              console.warn(
                `Interaction with ID ${s} not found, registering as new.`
              ),
                this.register([o], []);
              continue;
            }
            this.remove(s), this.register([o], []);
          }
          return this;
        }
        destroyTimelineInstance(e) {
          this.coordinator.destroy(e);
          let t = `st_${e}_`;
          for (let [n, i] of this.coordinator.getScrollTriggers().entries())
            n.startsWith(t) &&
              (i.kill(), this.coordinator.getScrollTriggers().delete(n));
        }
        cleanupUnusedTimelines(e) {
          for (let t of e)
            this.destroyTimelineInstance(t), this.timelineDefs.delete(t);
        }
        destroy() {
          let e = Array.from(this.interactions.keys());
          this.remove(e),
            (this.loadInteractions.length = 0),
            this.env.win.ScrollTrigger &&
              (this.env.win.ScrollTrigger.getAll().forEach((t) => t.kill()),
              this.bodyResizeObserver?.disconnect(),
              (this.bodyResizeObserver = null)),
            window.removeEventListener("resize", this.debouncedWindowResize),
            this.cleanupAllContinuousControls();
          try {
            this.debouncedReactiveCallback.cancel();
          } catch (t) {
            console.error(
              "Error canceling debounced callback during destroy:",
              t
            );
          }
          this.pendingReactiveUpdates.clear(),
            this.reactiveCallbackQueues.clear(),
            this.reactiveExecutionContext.clear(),
            this.conditionEval.disposeSharedObservers(),
            this.conditionalPlaybackManager.destroy(),
            this.windowResizeSubscribers.clear(),
            this.timelineDefs.clear(),
            this.interactions.clear(),
            this.triggeredElements.clear(),
            this.triggerCleanupFunctions.clear(),
            this.triggerObservers.clear(),
            this.interactionTimelineRefs.clear(),
            this.timelineToInteractionId.clear(),
            this.componentScopeSelectors.clear();
        }
        bindTrigger(e, t, n) {
          let i = t.id,
            o = this.pluginReg.getTriggerHandler(e),
            s = e[1];
          if (!o) {
            console.warn("No trigger handler:", e[0]);
            return;
          }
          let a = this.triggerCleanupFunctions.get(i) || new Map();
          this.triggerCleanupFunctions.set(i, a);
          let { delay: c = 0, controlType: l } = s,
            u = (0, z.toSeconds)(c),
            d = this.eventMgr,
            f = e[2],
            g = [];
          f && (g = this.resolveTargets(f, {}, t));
          let h =
              l && (0, z.isValidControlType)(l)
                ? l
                : Se.TimelineControlType.STANDARD,
            p = this.triggerStrategies.get(h);
          p
            ? p.bind(e, t, {
                interactionId: i,
                elements: g,
                triggerHandler: o,
                eventManager: d,
                conditionalContext: n,
                cleanupMap: a,
                delay: u || 0,
              })
            : console.warn("No strategy found for control type:", l),
            s.conditionalLogic && this.setupTriggerReactiveMonitoring(e, t);
        }
        setupTriggerReactiveMonitoring(e, t) {
          let { conditionalLogic: n } = e[1];
          if (!n) return;
          let i = `${t.id}:${t.triggers.indexOf(e)}`;
          try {
            let o = this.conditionEval.observeConditionsForTrigger(
                n.conditions,
                async () => {
                  await this.executeReactiveCallbackSafely(
                    t.id,
                    i,
                    async () => {
                      let c =
                        (await this.conditionEval.evaluateConditionsForTrigger(
                          n.conditions,
                          t
                        ))
                          ? n.ifTrue
                          : n.ifFalse;
                      if (c) {
                        let l = this.triggeredElements.get(t.id);
                        if (!l) return;
                        let u = [];
                        for (let d of l)
                          for (let f of t.timelineIds ?? [])
                            u.push({
                              timelineId: f,
                              element: d,
                              action: "pause-reset",
                            });
                        await this.executeTimelineOperationsAsync(u),
                          l.forEach((d) => {
                            this.executeConditionalOutcome(c, d, t);
                          });
                      }
                    }
                  );
                }
              ),
              s = this.triggerObservers.get(t.id);
            s || ((s = new Map()), this.triggerObservers.set(t.id, s)),
              s.set(i, o);
          } catch (o) {
            console.error("Error setting up trigger reactive monitoring:", o);
          }
        }
        async executeReactiveCallbackSafely(e, t, n) {
          this.reactiveExecutionContext.has(t) ||
            (this.pendingReactiveUpdates.set(t, n),
            this.debouncedReactiveCallback());
        }
        async processPendingReactiveUpdates() {
          if (this.pendingReactiveUpdates.size === 0) return;
          let e = new Map(this.pendingReactiveUpdates);
          this.pendingReactiveUpdates.clear();
          let t = new Map();
          for (let [n, i] of e) {
            let o = n.split(":")[0];
            t.has(o) || t.set(o, []),
              t.get(o).push({ triggerKey: n, callback: i });
          }
          for (let [n, i] of t)
            await this.processInteractionReactiveUpdates(n, i);
        }
        async processInteractionReactiveUpdates(e, t) {
          let n = this.reactiveCallbackQueues.get(e);
          if (n)
            try {
              await n;
            } catch (o) {
              console.error("Error waiting for pending reactive callback:", o);
            }
          let i = this.executeInteractionUpdates(t);
          this.reactiveCallbackQueues.set(e, i);
          try {
            await i;
          } finally {
            this.reactiveCallbackQueues.get(e) === i &&
              this.reactiveCallbackQueues.delete(e);
          }
        }
        async executeInteractionUpdates(e) {
          for (let { triggerKey: t, callback: n } of e) {
            this.reactiveExecutionContext.add(t);
            try {
              await n();
            } catch (i) {
              console.error("Error in reactive callback for %s:", t, i);
            } finally {
              this.reactiveExecutionContext.delete(t);
            }
          }
        }
        async executeTimelineOperationsAsync(e) {
          if (e.length)
            return new Promise((t) => {
              Promise.resolve().then(() => {
                e.forEach(({ timelineId: n, element: i, action: o }) => {
                  try {
                    if (!this.timelineDefs.has(n)) {
                      console.warn(
                        `Timeline ${n} not found, skipping operation`
                      );
                      return;
                    }
                    if (!i.isConnected) {
                      console.warn(
                        "Element no longer in DOM, skipping timeline operation"
                      );
                      return;
                    }
                    switch (o) {
                      case "pause-reset":
                        this.coordinator.pause(n, i, 0);
                        break;
                      default:
                        console.warn(`Unknown timeline action: ${o}`);
                    }
                  } catch (s) {
                    console.error(
                      "Error executing timeline operation: %s, %s",
                      o,
                      n,
                      s
                    );
                  }
                }),
                  t();
              });
            });
        }
        getTimelineIdsForRole(e, t) {
          let n = e.timelineIds ?? [],
            i = n.filter(
              (o) => this.timelineDefs.get(o)?.triggerMetadata?.role === t
            );
          if (i.length === 0 && n.length > 0) {
            let o = n
              .map(
                (s) => this.timelineDefs.get(s)?.triggerMetadata?.role || "none"
              )
              .join(", ");
            console.warn(
              `IX3: No timelines found for role '${t}' in interaction '${e.id}'. Available roles: [${o}]`
            );
          }
          return i;
        }
        getTimelineIdForRole(e, t) {
          return this.getTimelineIdsForRole(e, t)[0];
        }
        async runTrigger(e, t, n, i) {
          if (window.__wf_ix3) return;
          let o = e[1],
            s = this.triggeredElements.get(n);
          s || this.triggeredElements.set(n, (s = new Set())), s.add(t);
          let a = this.interactions.get(n);
          if (!a || !a.triggers.includes(e)) return;
          let c = i ?? a.timelineIds ?? [];
          if (o.conditionalLogic)
            try {
              let u = (await this.conditionEval.evaluateConditionsForTrigger(
                o.conditionalLogic.conditions,
                a
              ))
                ? o.conditionalLogic.ifTrue
                : o.conditionalLogic.ifFalse;
              u && this.executeConditionalOutcome(u, t, a, c);
            } catch (l) {
              console.error("Error evaluating trigger conditional logic:", l),
                c.forEach((u) => this.runTimelineAction(u, o, t));
            }
          else c.forEach((l) => this.runTimelineAction(l, o, t));
        }
        skipToEndState(e, t, n, i) {
          (i ?? e.timelineIds ?? []).forEach((s) => {
            let a = this.coordinator.getTimeline(s, t);
            if (!a) return;
            let c = n ? this.getEffectivePlaybackConfig(s, n).control : void 0,
              l = c === "reverse" || c === "reverseFlipEase";
            this.coordinator.setTotalProgress(
              s,
              l || a.reversed() ? 0 : 1,
              t ?? null
            );
          });
        }
        executeConditionalOutcome(e, t, n, i) {
          let {
              control: o,
              targetTimelineId: s,
              speed: a,
              jump: c,
              delay: l = 0,
            } = e,
            u = (0, z.toSeconds)(l);
          if (o === "none") return;
          let d = n.timelineIds ?? [],
            f;
          if (s) {
            if (!d.includes(s)) {
              console.warn(
                `Target timeline '${s}' not found in interaction '${
                  n.id
                }'. Available timelines: ${d.join(", ")}`
              );
              return;
            }
            f = [s];
          } else f = d;
          if (i) {
            let h = new Set(i);
            f = f.filter((p) => h.has(p));
          }
          if (f.length === 0) return;
          let g = () => {
            f.forEach((h) => {
              a !== void 0 && this.coordinator.setTimeScale(h, a, t);
              let p = (0, z.toSeconds)(c);
              switch (o) {
                case "play":
                  this.coordinator.play(h, t, p);
                  break;
                case "pause":
                  this.coordinator.pause(h, t, p);
                  break;
                case "resume":
                  this.coordinator.resume(h, t, p);
                  break;
                case "reverse":
                case "reverseFlipEase":
                  this.coordinator.reverse(h, t, p);
                  break;
                case "restart":
                  this.coordinator.restart(h, t);
                  break;
                case "stop":
                  this.coordinator.pause(h, t, p);
                  break;
                case "togglePlayReverse":
                  this.coordinator.togglePlayReverse(h, t);
                  break;
                default: {
                  this.coordinator.restart(h, t);
                  let y = o;
                  break;
                }
              }
            });
          };
          u
            ? setTimeout(() => {
                g();
              }, u * 1e3)
            : g();
        }
        getEffectivePlaybackConfig(e, t) {
          let n = this.timelineDefs.get(e);
          if (n?.triggerMetadata) {
            let i = n.settings;
            return {
              control: i?.control,
              delay: i?.delay,
              jump: i?.jump,
              speed: i?.speed,
            };
          }
          return {
            control: t.control,
            delay: void 0,
            jump: t.jump,
            speed: t.speed,
          };
        }
        runTimelineAction(e, t, n) {
          let {
              control: i,
              delay: o,
              jump: s,
              speed: a,
            } = this.getEffectivePlaybackConfig(e, t),
            c = this.timelineDefs.get(e);
          if (c?.reuse) {
            let d = c.reuse.sourceTimelineId;
            if (!this.timelineDefs.has(d)) {
              console.warn(
                `Timeline reuse: source '${d}' not found for '${e}'`
              );
              return;
            }
            e = d;
          }
          let l = () => {
              this.coordinator.setTimeScale(e, a ?? 1, n);
              let d = (0, z.toSeconds)(s);
              switch (i) {
                case "play":
                  this.coordinator.play(e, n, d);
                  break;
                case "pause":
                  this.coordinator.pause(e, n, d);
                  break;
                case "resume":
                  this.coordinator.resume(e, n, d);
                  break;
                case "reverse":
                case "reverseFlipEase":
                  this.coordinator.reverse(e, n, d);
                  break;
                case "restart":
                  this.coordinator.restart(e, n);
                  break;
                case "togglePlayReverse":
                  this.coordinator.togglePlayReverse(e, n);
                  break;
                case "stop":
                  this.coordinator.pause(e, n, d);
                  break;
                case "none":
                  break;
                case void 0:
                  this.coordinator.restart(e, n);
                  break;
                default: {
                  let f = i;
                  this.coordinator.restart(e, n);
                  break;
                }
              }
            },
            u = (0, z.toSeconds)(o);
          u && u > 0 ? setTimeout(l, u * 1e3) : l();
        }
        resolveTargets;
        isTargetDynamic;
        getComponentScopeSelector(e) {
          let t = this.componentScopeSelectors.get(e);
          return (
            t ||
              ((t = `[data-wf-component-id="${CSS.escape(e)}"]`),
              this.componentScopeSelectors.set(e, t)),
            t
          );
        }
        resolveTargetsImpl(e, t, n, i) {
          let [o, s, a] = e;
          if (s === "*" && a && a.filterBy) {
            let d = this.resolveUniversalSelectorOptimized(a, t, n, i);
            if (d) return d;
          }
          let c = this.pluginReg.getTargetResolver([o, s]);
          if (!c) return [];
          let l = c.resolve([o, s], t),
            u = i ? this.filterByScope(l, i) : l;
          return !u.length || !a || a.relationship === "none" || !a.filterBy
            ? u
            : this.applyRelationshipFilter(
                u,
                a.relationship,
                this.resolveTargetsImpl(a.filterBy, t, n, i),
                a.firstMatchOnly
              );
        }
        resolveUniversalSelectorOptimized(e, t, n, i) {
          if (!e.filterBy) return null;
          let o = this.resolveTargetsImpl(e.filterBy, t, n, i),
            s = o.length;
          if (!s) return [];
          let a = !!e.firstMatchOnly;
          switch (e.relationship) {
            case "direct-child-of": {
              let c = [];
              for (let l = 0; l < s; l++) {
                let u = o[l];
                if (!u) continue;
                let d = u.children;
                for (let f = 0; f < d.length; f++)
                  if ((c.push(d[f]), a)) return c;
              }
              return c;
            }
            case "within": {
              let c = [];
              for (let l = 0; l < s; l++) {
                let u = o[l];
                if (!u) continue;
                let d = u.querySelectorAll("*");
                for (let f = 0; f < d.length; f++)
                  if ((c.push(d[f]), a)) return c;
              }
              return c;
            }
            case "direct-parent-of": {
              let c = new Set(),
                l = [];
              for (let u = 0; u < s; u++) {
                let d = o[u];
                if (!d) continue;
                let f = d.parentElement;
                if (f && !c.has(f) && (c.add(f), l.push(f), a)) break;
              }
              return i ? this.filterByScope(l, i) : l;
            }
            case "next-sibling-of": {
              let c = [];
              for (let l = 0; l < s; l++) {
                let u = o[l];
                if (!u) continue;
                let d = u.nextElementSibling;
                if (d && (c.push(d), a)) break;
              }
              return i ? this.filterByScope(c, i) : c;
            }
            case "prev-sibling-of": {
              let c = [];
              for (let l = 0; l < s; l++) {
                let u = o[l];
                if (!u) continue;
                let d = u.previousElementSibling;
                if (d && (c.push(d), a)) break;
              }
              return i ? this.filterByScope(c, i) : c;
            }
            case "next-to": {
              let c = new Set(),
                l = [];
              for (let u = 0; u < s; u++) {
                let d = o[u];
                if (!d) continue;
                let f = d.parentElement;
                if (f) {
                  let g = f.children;
                  for (let h = 0; h < g.length; h++) {
                    let p = g[h];
                    if (p !== d && !c.has(p) && (c.add(p), l.push(p), a)) break;
                  }
                  if (a && l.length) break;
                }
              }
              return i ? this.filterByScope(l, i) : l;
            }
            case "contains": {
              let c = new Set(),
                l = [];
              for (let u = 0; u < s; u++) {
                let d = o[u];
                if (!d) continue;
                let f = d.parentElement;
                for (; f && !(c.has(f) || (c.add(f), l.push(f), a)); )
                  f = f.parentElement;
                if (a && l.length) break;
              }
              return i ? this.filterByScope(l, i) : l;
            }
            default:
              return null;
          }
        }
        applyRelationshipFilter(e, t, n, i) {
          if (!e.length || !n.length) return [];
          if (t === "none") return e;
          let o = [],
            s = new Set();
          switch (t) {
            case "direct-child-of": {
              let a = new Set(n);
              for (let c = 0; c < e.length; c++) {
                let l = e[c];
                if (
                  !s.has(l) &&
                  l.parentElement &&
                  a.has(l.parentElement) &&
                  (s.add(l), o.push(l), i)
                )
                  return o;
              }
              return o;
            }
            case "direct-parent-of": {
              let a = new Set();
              for (let c = 0; c < n.length; c++) {
                let l = n[c].parentElement;
                l && a.add(l);
              }
              for (let c = 0; c < e.length; c++) {
                let l = e[c];
                if (!s.has(l) && a.has(l) && (s.add(l), o.push(l), i)) return o;
              }
              return o;
            }
            case "next-sibling-of": {
              let a = new Set(n);
              for (let c = 0; c < e.length; c++) {
                let l = e[c];
                if (s.has(l)) continue;
                let u = l.previousElementSibling;
                if (u && a.has(u) && (s.add(l), o.push(l), i)) return o;
              }
              return o;
            }
            case "prev-sibling-of": {
              let a = new Set(n);
              for (let c = 0; c < e.length; c++) {
                let l = e[c];
                if (s.has(l)) continue;
                let u = l.nextElementSibling;
                if (u && a.has(u) && (s.add(l), o.push(l), i)) return o;
              }
              return o;
            }
            case "next-to": {
              let a = new Set(n),
                c = new Map();
              for (let l = 0; l < n.length; l++) {
                let u = n[l].parentElement;
                u && c.set(u, (c.get(u) ?? 0) + 1);
              }
              for (let l = 0; l < e.length; l++) {
                let u = e[l];
                if (s.has(u) || !u.parentElement) continue;
                let d = c.get(u.parentElement);
                if (d && !(a.has(u) && d <= 1) && (s.add(u), o.push(u), i))
                  return o;
              }
              return o;
            }
            case "within": {
              let a = new Set(n);
              for (let c = 0; c < e.length; c++) {
                let l = e[c];
                if (s.has(l)) continue;
                let u = l.parentElement;
                for (; u; ) {
                  if (a.has(u)) {
                    if ((s.add(l), o.push(l), i)) return o;
                    break;
                  }
                  u = u.parentElement;
                }
              }
              return o;
            }
            case "contains": {
              let a = new Set();
              for (let c = 0; c < n.length; c++) {
                let l = n[c].parentElement;
                for (; l && !a.has(l); ) a.add(l), (l = l.parentElement);
              }
              for (let c = 0; c < e.length; c++) {
                let l = e[c];
                if (!s.has(l) && a.has(l) && (s.add(l), o.push(l), i)) return o;
              }
              return o;
            }
            default:
              return [];
          }
        }
        filterByInstance(e, t, n) {
          if (!e.length) return e;
          let i = n.closest(t);
          if (!i) return e;
          let o = -1;
          for (let a = 0; a < e.length; a++)
            if (e[a]?.closest(t) !== i) {
              o = a;
              break;
            }
          if (o === -1) return e;
          let s = e.slice(0, o);
          for (let a = o + 1; a < e.length; a++) {
            let c = e[a];
            c?.closest(t) === i && s.push(c);
          }
          return s;
        }
        filterByScope(e, t) {
          if (!e.length) return e;
          let n = -1;
          for (let o = 0; o < e.length; o++)
            if (!e[o]?.closest(t)) {
              n = o;
              break;
            }
          if (n === -1) return e;
          let i = e.slice(0, n);
          for (let o = n + 1; o < e.length; o++) {
            let s = e[o];
            s?.closest(t) && i.push(s);
          }
          return i;
        }
        filterByVariant(e, t, n) {
          if (!e.length) return e;
          let i = (a) => {
              let c = a.closest(t);
              if (!c) return !1;
              let l = c.getAttribute("data-wf-variant-state");
              return l != null && n.includes(l);
            },
            o = -1;
          for (let a = 0; a < e.length; a++) {
            let c = e[a];
            if (!c || !i(c)) {
              o = a;
              break;
            }
          }
          if (o === -1) return e;
          let s = e.slice(0, o);
          for (let a = o + 1; a < e.length; a++) {
            let c = e[a];
            c && i(c) && s.push(c);
          }
          return s;
        }
        getInteractionForTimeline;
        incrementTimelineRefCount(e) {
          let t = this.timelineRefCounts.get(e) || 0;
          this.timelineRefCounts.set(e, t + 1);
        }
        decrementTimelineRefCount(e) {
          let t = this.timelineRefCounts.get(e) || 0,
            n = Math.max(0, t - 1);
          return this.timelineRefCounts.set(e, n), n;
        }
        decrementTimelineReferences(e) {
          let t = new Set(),
            n = this.interactionTimelineRefs.get(e);
          if (!n) return t;
          for (let i of n) this.decrementTimelineRefCount(i) === 0 && t.add(i);
          return t;
        }
        unbindAllTriggers(e) {
          let t = this.triggerCleanupFunctions.get(e);
          if (t) {
            for (let [, n] of t)
              for (let i of n)
                try {
                  i();
                } catch (o) {
                  console.error("Error during trigger cleanup:", o);
                }
            this.triggerCleanupFunctions.delete(e);
          }
        }
        cleanupTriggerObservers(e) {
          let t = this.triggerObservers.get(e);
          if (t) {
            for (let [n, i] of t) {
              try {
                i();
              } catch (o) {
                console.error("Error during trigger observer cleanup:", o);
              }
              this.pendingReactiveUpdates.delete(n),
                this.reactiveExecutionContext.delete(n);
            }
            this.reactiveCallbackQueues.delete(e),
              this.triggerObservers.delete(e);
          }
        }
        cleanupContinuousControlsForInteraction(e) {
          let t = this.continuousCleanups.get(e);
          if (t) {
            for (let [, n] of t)
              try {
                n();
              } catch (i) {
                console.error("Error during continuous control cleanup:", i);
              }
            this.continuousCleanups.delete(e);
          }
        }
        cleanupAllContinuousControls() {
          for (let [, e] of this.continuousCleanups)
            for (let [, t] of e)
              try {
                t();
              } catch (n) {
                console.error("Error during continuous control cleanup:", n);
              }
          this.continuousCleanups.clear();
        }
        cleanupInteractionAnimations(e) {
          this.unbindAllTriggers(e),
            this.cleanupContinuousControlsForInteraction(e);
          let t = this.interactionTimelineRefs.get(e);
          if (t)
            for (let n of t)
              this.decrementTimelineRefCount(n) === 0 &&
                this.destroyTimelineInstance(n);
          this.triggeredElements.delete(e);
        }
      }),
      fe(he, "instance"),
      he);
});
var Ir = m((xt) => {
  "use strict";
  Object.defineProperty(xt, "__esModule", { value: !0 });
  function Ls(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  Ls(xt, {
    EASING_NAMES: function () {
      return Bs.EASING_NAMES;
    },
    IX3: function () {
      return Ds.IX3;
    },
    convertEaseConfigToGSAP: function () {
      return _r.convertEaseConfigToGSAP;
    },
    convertEaseConfigToLinear: function () {
      return _r.convertEaseConfigToLinear;
    },
  });
  var Ds = Or(),
    Bs = pe(),
    _r = mt();
});
var Ee = m((Nt) => {
  "use strict";
  Object.defineProperty(Nt, "__esModule", { value: !0 });
  function js(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  js(Nt, {
    getScrollY: function () {
      return qs;
    },
    initScrollCache: function () {
      return Us;
    },
    noop: function () {
      return Vs;
    },
  });
  var Vs = () => {},
    kt = 0,
    Fe = 0,
    me = null;
  function Us() {
    (Fe += 1),
      me ||
        ((me = () => {
          kt = window.scrollY;
        }),
        (kt = window.scrollY),
        window.addEventListener("scroll", me, { passive: !0 }));
    let r = !1;
    return () => {
      r ||
        ((r = !0),
        (Fe = Math.max(0, Fe - 1)),
        Fe === 0 &&
          me &&
          (window.removeEventListener("scroll", me), (me = null)));
    };
  }
  function qs() {
    return kt;
  }
});
var Bt = m((Dt) => {
  "use strict";
  Object.defineProperty(Dt, "__esModule", { value: !0 });
  function $s(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  $s(Dt, {
    COMPONENT_TIMELINE_ROLES: function () {
      return oa;
    },
    DEFAULT_MOUSE_FOLLOW_ANCHOR: function () {
      return Ws;
    },
    DEFAULT_MOUSE_MOVE_INTERVAL_DISTANCE: function () {
      return Ys;
    },
    IX3_WF_EXTENSION_KEYS: function () {
      return Ft;
    },
    MOUSE_MOVE_CHANNELS: function () {
      return ra;
    },
    MOUSE_MOVE_TIMELINE_ROLES: function () {
      return Xs;
    },
    TIMELINE_ROLE_NAMES: function () {
      return B;
    },
    TargetScope: function () {
      return Lt;
    },
    VELOCITY_CAPABLE_PROPS: function () {
      return Rr;
    },
    canUseVelocityInfluenceProperty: function () {
      return Qs;
    },
    getEffectiveFollowMode: function () {
      return Gs;
    },
    getMouseFollowConfig: function () {
      return Hs;
    },
    getMouseMoveTimelineContext: function () {
      return Le;
    },
    getOppositeMouseFollowAxis: function () {
      return ea;
    },
    getSingleAxisMouseFollowMode: function () {
      return zs;
    },
    isMouseMoveIntervalRole: function () {
      return Ks;
    },
    isVelocityInfluenceEnabled: function () {
      return Zs;
    },
    mouseFollowAxisToRole: function () {
      return ta;
    },
    mouseFollowRoleToAxis: function () {
      return Js;
    },
    mouseFollowRoleToSiblingRole: function () {
      return na;
    },
    narrowMouseMoveIntervalPayload: function () {
      return ia;
    },
  });
  var Ft;
  (function (r) {
    (r.CLASS = "wf:class"),
      (r.BODY = "wf:body"),
      (r.ID = "wf:id"),
      (r.TRIGGER_ONLY = "wf:trigger-only"),
      (r.TRIGGER_ONLY_PARENT = "wf:trigger-only-parent"),
      (r.SELECTOR = "wf:selector"),
      (r.ATTRIBUTE = "wf:attribute"),
      (r.INST = "wf:inst"),
      (r.ANY_ELEMENT = "wf:any-element"),
      (r.VIEWPORT = "wf:viewport"),
      (r.STYLE = "wf:style"),
      (r.TRANSFORM = "wf:transform"),
      (r.LOTTIE = "wf:lottie"),
      (r.SPLINE = "wf:spline"),
      (r.VARIABLE = "wf:variable"),
      (r.RIVE = "wf:rive"),
      (r.ANIMATE_RIVE = "wf:animate-rive"),
      (r.MOUSE_FOLLOW = "wf:mouse-follow"),
      (r.CLICK = "wf:click"),
      (r.HOVER = "wf:hover"),
      (r.LOAD = "wf:load"),
      (r.FOCUS = "wf:focus"),
      (r.BLUR = "wf:blur"),
      (r.SCROLL = "wf:scroll"),
      (r.CUSTOM = "wf:custom"),
      (r.CHANGE = "wf:change"),
      (r.MOUSE_MOVE = "wf:mouse-move"),
      (r.NAVBAR = "wf:navbar"),
      (r.DROPDOWN = "wf:dropdown"),
      (r.PREFERS_REDUCED_MOTION = "wf:prefersReducedMotion"),
      (r.WEBFLOW_BREAKPOINTS = "wf:webflowBreakpoints"),
      (r.CUSTOM_MEDIA_QUERY = "wf:customMediaQuery"),
      (r.COLOR_SCHEME = "wf:colorScheme"),
      (r.ELEMENT_DATA_ATTRIBUTE = "wf:elementDataAttribute"),
      (r.CURRENT_TIME = "wf:currentTime"),
      (r.ELEMENT_STATE = "wf:elementState");
  })(Ft || (Ft = {}));
  var Lt;
  (function (r) {
    (r.ALL = "all"),
      (r.PARENT = "parent"),
      (r.CHILDREN = "children"),
      (r.SIBLINGS = "siblings"),
      (r.NEXT = "next"),
      (r.PREVIOUS = "previous"),
      (r.FIRST_ANCESTOR = "first-ancestor"),
      (r.FIRST_DESCENDANT = "first-descendant"),
      (r.DESCENDANTS = "descendants"),
      (r.ANCESTORS = "ancestors");
  })(Lt || (Lt = {}));
  function Hs(r) {
    let e = r?.properties?.["wf:mouse-follow"];
    if (!(typeof e != "object" || e === null || Array.isArray(e))) return e;
  }
  function Gs(r) {
    return r?.followMode ?? "full";
  }
  function zs(r) {
    return r === "x" ? "x-only" : "y-only";
  }
  var Ws = "50% 50%",
    Ys = 100,
    B = {
      MOUSE_X: "mouseX",
      MOUSE_Y: "mouseY",
      INTERVAL: "interval",
      OPEN: "open",
      CLOSE: "close",
    };
  function Le(r) {
    return r === B.MOUSE_X
      ? { kind: "mouse-x", role: r, axis: "x", siblingRole: B.MOUSE_Y }
      : r === B.MOUSE_Y
      ? { kind: "mouse-y", role: r, axis: "y", siblingRole: B.MOUSE_X }
      : r === B.INTERVAL
      ? { kind: "interval", role: r }
      : { kind: "other", role: r ?? void 0 };
  }
  var Xs = {
      MOUSE_X: { role: B.MOUSE_X, label: "Mouse X" },
      MOUSE_Y: { role: B.MOUSE_Y, label: "Mouse Y" },
      INTERVAL: { role: B.INTERVAL, label: "Interval" },
    },
    Rr = new Set([
      "x",
      "y",
      "scale",
      "scaleX",
      "scaleY",
      "rotation",
      "skewX",
      "skewY",
      "opacity",
    ]);
  function Zs(r) {
    return (
      r?.pluginConfig?.type === "mouseMove" &&
      !!r.pluginConfig.velocityInfluence
    );
  }
  function Qs(r) {
    return Rr.has(r);
  }
  function Ks(r) {
    return Le(r).kind === "interval";
  }
  function Js(r) {
    let e = Le(r);
    return e.kind === "mouse-x" || e.kind === "mouse-y" ? e.axis : null;
  }
  function ea(r) {
    return r === "x" ? "y" : "x";
  }
  function ta(r) {
    return r === "x" ? B.MOUSE_X : B.MOUSE_Y;
  }
  function na(r) {
    let e = Le(r);
    return e.kind === "mouse-x" || e.kind === "mouse-y" ? e.siblingRole : null;
  }
  var ra = { POSITION: "wf:mouse-move:position", LEAVE: "wf:mouse-move:leave" };
  function ia(r) {
    if (typeof r != "object" || r === null) return {};
    let e = r,
      t = {},
      n = e.cursorPos;
    return (
      typeof n == "object" &&
        n !== null &&
        typeof n.x == "number" &&
        typeof n.y == "number" &&
        (t.cursorPos = { x: n.x, y: n.y }),
      typeof e.velocityFactor == "number" &&
        (t.velocityFactor = e.velocityFactor),
      typeof e.dirX == "number" && (t.dirX = e.dirX),
      typeof e.dirY == "number" && (t.dirY = e.dirY),
      t
    );
  }
  var oa = {
    OPEN: {
      role: B.OPEN,
      label: "Open",
      allowedControls: ["play", "restart"],
      defaultControl: "play",
    },
    CLOSE: {
      role: B.CLOSE,
      label: "Close",
      allowedControls: ["play", "restart", "reverse", "reverseFlipEase"],
      allowedControlsWhenReusing: ["reverse", "reverseFlipEase"],
      defaultControl: "play",
      defaultControlWhenReusing: "reverseFlipEase",
      autoReusesRole: B.OPEN,
    },
  };
});
var Fr = m((Ut) => {
  "use strict";
  Object.defineProperty(Ut, "__esModule", { value: !0 });
  function sa(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  sa(Ut, {
    createLoadedMouseFollowActionNormalizer: function () {
      return ga;
    },
    forTestSuite: function () {
      return ha;
    },
    getGroupedMouseFollowConfig: function () {
      return Vt;
    },
    getUnpairedMouseFollowAction: function () {
      return la;
    },
    getUnpairedMouseFollowConfig: function () {
      return Pr;
    },
    remapMouseFollowActionGroupsInTimelines: function () {
      return pa;
    },
    setGroupedMouseFollowActionConfig: function () {
      return ca;
    },
    setMouseFollowActionConfig: function () {
      return xr;
    },
    stripMouseFollowActionInstanceIds: function () {
      return ua;
    },
    stripMouseFollowConfigInstanceIds: function () {
      return jt;
    },
  });
  var De = Bt();
  function jt(r) {
    let { groupId: e, syncedActionId: t, ...n } = r;
    return n;
  }
  function aa(r, e) {
    return { ...jt(r), groupId: e };
  }
  function Vt(r, e, t) {
    let n = aa(r, e);
    return (
      t?.axis !== void 0 && (n.axis = t.axis),
      t?.followMode !== void 0 && (n.followMode = t.followMode),
      n
    );
  }
  function Pr(r, e = r.axis) {
    let { syncedActionId: t, ...n } = r,
      i =
        n.followMode === "full" && e
          ? (0, De.getSingleAxisMouseFollowMode)(e)
          : n.followMode;
    return { ...n, ...(i !== void 0 ? { followMode: i } : {}) };
  }
  function Be(r, e) {
    let t = (0, De.getMouseFollowConfig)(r);
    if (!t) return r;
    let n = e(t);
    return n === t
      ? r
      : {
          ...r,
          properties: {
            ...r.properties,
            [De.IX3_WF_EXTENSION_KEYS.MOUSE_FOLLOW]: n,
          },
        };
  }
  function xr(r, e) {
    return {
      ...r,
      properties: {
        ...r.properties,
        [De.IX3_WF_EXTENSION_KEYS.MOUSE_FOLLOW]: e,
      },
    };
  }
  function ca(r, e, t, n) {
    return xr(r, Vt(e, t, n));
  }
  function la(r, e) {
    return Be(r, (t) => Pr(t, e));
  }
  function ua(r) {
    return Be(r, jt);
  }
  function da(r, e, t) {
    return t[e] ? [r, e].sort().join(":") : `single:${r}`;
  }
  function fa(r, e, t) {
    return (
      e.groupId ??
      (e.syncedActionId ? da(r, e.syncedActionId, t) : `single:${r}`)
    );
  }
  function kr(r, e) {
    let t = {};
    return (n, i = n.id) =>
      Be(n, (o) => {
        let s = fa(i, o, e),
          a = t[s] ?? r(s);
        return (t[s] = a), Vt(o, a);
      });
  }
  function Nr(r, e, t) {
    let n = t ?? Object.fromEntries(r.map((o) => [o.id, o.id])),
      i = kr(() => e(), n);
    return (o, s) => i(o, s ?? o.id);
  }
  function pa(
    r,
    { generateGroupId: e, actionIdMap: t, mapAction: n = (i) => i }
  ) {
    let i = Nr(
      r.flatMap((o) => o.actions ?? []),
      e,
      t
    );
    return r.map((o) => {
      let s = !1,
        a = o.actions?.map((c) => {
          let l = c.id,
            u = n(c),
            d = i(u, l);
          return (s = s || d !== c), d;
        });
      return s && a ? { ...o, actions: a } : o;
    });
  }
  function ga(r) {
    let e = Object.fromEntries(r.map((n) => [n.id, n.id])),
      t = kr((n) => n, e);
    return (n, i) => {
      let o = t(n);
      return i ? Be(o, (s) => (s.axis ? s : { ...s, axis: i })) : o;
    };
  }
  var ha = { createMouseFollowActionGroupRemapper: Nr };
});
var oe = m((Me) => {
  "use strict";
  Object.defineProperty(Me, "__esModule", { value: !0 });
  Object.defineProperty(Me, "CORE_PLUGIN_INFO", {
    enumerable: !0,
    get: function () {
      return ma;
    },
  });
  Lr(Bt(), Me);
  Lr(Fr(), Me);
  function Lr(r, e) {
    return (
      Object.keys(r).forEach(function (t) {
        t !== "default" &&
          !Object.prototype.hasOwnProperty.call(e, t) &&
          Object.defineProperty(e, t, {
            enumerable: !0,
            get: function () {
              return r[t];
            },
          });
      }),
      r
    );
  }
  var ma = { namespace: "wf", pluginId: "core", version: "1.0.0" };
});
var Br = m((qt) => {
  "use strict";
  Object.defineProperty(qt, "__esModule", { value: !0 });
  Object.defineProperty(qt, "TouchScrollGuard", {
    enumerable: !0,
    get: function () {
      return va;
    },
  });
  var Dr = Ee();
  function ya(r) {
    let e = r;
    for (; e && e !== document.body && e !== document.documentElement; ) {
      if (e instanceof HTMLElement) {
        let t = getComputedStyle(e).overflowY;
        if (
          (t === "auto" || t === "scroll" || t === "overlay") &&
          e.scrollHeight > e.clientHeight
        )
          return e;
      }
      e = e.parentElement;
    }
    return null;
  }
  var va = class {
    isScrolling = !1;
    toleranceDeg;
    refX = 0;
    refY = 0;
    lastY = 0;
    locked = null;
    effectFromBoundary = !1;
    scroller = null;
    maxScroll = 0;
    constructor(e, t, n) {
      this.toleranceDeg = n?.tolerance ?? 18;
      let i = (0, Dr.initScrollCache)();
      t.addEventListener("abort", i);
      let o = (c) => {
          let l = c.touches[0];
          l &&
            ((this.refX = l.clientX),
            (this.refY = l.clientY),
            (this.lastY = l.clientY),
            (this.locked = null),
            (this.effectFromBoundary = !1),
            (this.isScrolling = !1),
            (this.scroller = ya(c.target ?? e)),
            (this.maxScroll = this.scroller
              ? this.scroller.scrollHeight - this.scroller.clientHeight
              : document.documentElement.scrollHeight - window.innerHeight));
        },
        s = (c) => {
          let l = c.touches[0];
          if (!l) return;
          let u = l.clientY,
            d = l.clientX - this.refX,
            f = u - this.refY,
            g = u > this.lastY,
            h = u < this.lastY,
            p = this.scroller ? this.scroller.scrollTop : (0, Dr.getScrollY)(),
            y = this.maxScroll,
            S = p <= 1 && g,
            M = y > 0 && p >= y - 1 && h;
          this.locked === null && this.decide(d, f, S || M),
            this.locked === "scroll" &&
              (S || M) &&
              ((this.refX = l.clientX),
              (this.refY = u),
              (this.locked = "effect"),
              (this.effectFromBoundary = !0)),
            this.locked === "effect" &&
              this.effectFromBoundary &&
              !(S || M) &&
              ((this.refX = l.clientX),
              (this.refY = u),
              (this.locked = null),
              (this.effectFromBoundary = !1)),
            (this.lastY = u);
          let w = Math.abs(f) > Math.abs(d);
          (this.isScrolling =
            this.locked === "scroll" ||
            (this.locked === null && w) ||
            (this.locked === "effect" && !c.cancelable && !(S || M))),
            this.locked === "effect" && c.cancelable && c.preventDefault();
        },
        a = () => {
          (this.locked = null), (this.isScrolling = !1);
        };
      e.addEventListener("touchstart", o, { passive: !0, signal: t }),
        e.addEventListener("touchmove", s, { passive: !1, signal: t }),
        e.addEventListener("touchend", a, { passive: !0, signal: t }),
        e.addEventListener("touchcancel", a, { passive: !0, signal: t });
    }
    decide(e, t, n) {
      if (Math.abs(e) < 10 && Math.abs(t) < 10) return;
      Math.atan2(Math.abs(e), Math.abs(t)) * (180 / Math.PI) > this.toleranceDeg
        ? ((this.locked = "effect"), (this.effectFromBoundary = !1))
        : n
        ? ((this.locked = "effect"), (this.effectFromBoundary = !0))
        : (this.locked = "scroll");
    }
  };
});
var jr = m(($t) => {
  "use strict";
  Object.defineProperty($t, "__esModule", { value: !0 });
  Object.defineProperty($t, "VelocityController", {
    enumerable: !0,
    get: function () {
      return Sa;
    },
  });
  var ba = {
    adaptiveMax: 2800,
    adaptAlpha: 0.05,
    adaptDecay: 0.99,
    hardMin: 600,
    hardMax: 4e3,
  };
  function Ta(r, e) {
    let t = Math.max(e.hardMin, Math.min(e.hardMax, r));
    (e.adaptiveMax = Math.max(t, e.adaptiveMax * e.adaptDecay)),
      (e.adaptiveMax += (t - e.adaptiveMax) * e.adaptAlpha),
      (e.adaptiveMax = Math.max(e.hardMin, Math.min(e.hardMax, e.adaptiveMax)));
  }
  var wa = (r) => r * r;
  function Ca(r, e, t, n) {
    let i = Math.hypot(r, e);
    Ta(i, t);
    let o = Math.max(1, t.adaptiveMax),
      s = wa(Math.min(1, i / o)),
      a = 0,
      c = 0;
    return (
      n.x && n.y
        ? i > 0 && ((a = r / i), (c = e / i))
        : n.x
        ? r !== 0 && (a = Math.sign(r))
        : n.y && e !== 0 && (c = Math.sign(e)),
      { n: s, dirX: a, dirY: c }
    );
  }
  var Sa = class {
    config;
    velState;
    lastDirX;
    lastDirY;
    lastNormVelocity;
    get dirX() {
      return this.lastDirX;
    }
    get dirY() {
      return this.lastDirY;
    }
    constructor(e) {
      (this.config = e),
        (this.velState = { ...ba }),
        (this.lastDirX = 0),
        (this.lastDirY = 0),
        (this.lastNormVelocity = 0);
    }
    update(e, t) {
      let { n, dirX: i, dirY: o } = Ca(e, t, this.velState, this.config.axes);
      (this.lastNormVelocity = n), (this.lastDirX = i), (this.lastDirY = o);
    }
    reset() {
      (this.lastDirX = 0), (this.lastDirY = 0), (this.lastNormVelocity = 0);
    }
    destroy() {
      this.reset();
    }
  };
});
var Vr = m((Ht) => {
  "use strict";
  Object.defineProperty(Ht, "__esModule", { value: !0 });
  Object.defineProperty(Ht, "IntervalController", {
    enumerable: !0,
    get: function () {
      return Aa;
    },
  });
  var Ea = oe(),
    Ma = 16,
    Aa = class {
      config;
      accum;
      lastX;
      lastY;
      initialized;
      cycleIndex;
      destroyed;
      constructor(e) {
        (this.config = e),
          (this.accum = 0),
          (this.lastX = 0),
          (this.lastY = 0),
          (this.initialized = !1),
          (this.cycleIndex = 0),
          (this.destroyed = !1),
          document.addEventListener(
            "visibilitychange",
            () => {
              document.visibilityState === "visible" && this.reset();
            },
            { signal: this.config.signal }
          );
      }
      get isActive() {
        return this.config.distance > 0;
      }
      update(e) {
        if (this.destroyed || !this.isActive) return;
        let { x: t, y: n, velocityFactor: i, dirX: o, dirY: s } = e;
        if (!this.initialized) {
          (this.lastX = t), (this.lastY = n), (this.initialized = !0);
          return;
        }
        let a = t - this.lastX,
          c = n - this.lastY;
        (this.lastX = t), (this.lastY = n);
        let { axes: l, distance: u } = this.config;
        l.x && l.y
          ? (this.accum += Math.hypot(a, c))
          : l.x
          ? (this.accum += Math.abs(a))
          : l.y && (this.accum += Math.abs(c));
        let d = 0;
        for (; this.accum >= u && d < Ma; ) {
          this.accum -= u;
          let f = {
            cursorPos: { x: t, y: n },
            velocityFactor: i,
            dirX: o,
            dirY: s,
          };
          this.config.channelManager.fireInterval?.(
            Ea.TIMELINE_ROLE_NAMES.INTERVAL,
            {
              targetIndex: this.cycleIndex++,
              element: this.config.element,
              pluginPayload: f,
            }
          ),
            d++;
        }
        this.accum >= u && (this.accum %= u);
      }
      reset() {
        (this.accum = 0), (this.initialized = !1), (this.cycleIndex = 0);
      }
      destroy() {
        (this.destroyed = !0), this.reset();
      }
    };
});
var je = m((Gt) => {
  "use strict";
  Object.defineProperty(Gt, "__esModule", { value: !0 });
  function Oa(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  Oa(Gt, {
    TRANSIENT_IX3_CLONE_ATTR: function () {
      return Ur;
    },
    isTransientIX3Clone: function () {
      return _a;
    },
  });
  var Ur = "data-ix3-clone",
    _a = (r) => !!r.closest?.(`[${Ur}]`);
});
var Xr = m((Wt) => {
  "use strict";
  Object.defineProperty(Wt, "__esModule", { value: !0 });
  Object.defineProperty(Wt, "fireMouseMoveInterval", {
    enumerable: !0,
    get: function () {
      return ja;
    },
  });
  var Ia = oe(),
    Yr = je(),
    zt = new Set(["x", "y"]),
    Ra = new Set(["scale", "scaleX", "scaleY"]),
    qr = new WeakMap(),
    $r = new WeakMap();
  function Pa(r) {
    let e = qr.get(r);
    return (
      e ||
        ((e = {
          activeIntervalEls: new Map(),
          intervalClones: new Set(),
          baselineValues: new Map(),
        }),
        qr.set(r, e)),
      e
    );
  }
  function xa(r, e, t, n) {
    let i = $r.get(r);
    i || ((i = new Set()), $r.set(r, i)),
      !i.has(t) &&
        (i.add(t),
        n(() => {
          let o = e.activeIntervalEls.get(t);
          if (o)
            for (let s of o)
              e.intervalClones.has(s) &&
                (s.isConnected && s.remove(), e.intervalClones.delete(s));
          e.activeIntervalEls.delete(t),
            e.baselineValues.delete(t),
            i.delete(t);
        }));
  }
  function Hr(r) {
    if (r)
      for (let e in r) {
        if (!zt.has(e)) continue;
        let t = r[e];
        (typeof t == "number" || typeof t == "string") && (r[e] = `+=${t}`);
      }
  }
  function Gr(r, e, t, n) {
    if (r)
      for (let i in r) {
        let o = r[i],
          s,
          a = "";
        if (typeof o == "number") s = o;
        else if (typeof o == "string") {
          if (((s = parseFloat(o)), isNaN(s))) continue;
          a = o.replace(/^-?[\d.]+/, "");
        } else continue;
        if (zt.has(i)) {
          let c = i === "y" ? n : t;
          r[i] = `+=${s * e * c}${a}`;
        } else if (i === "rotation") {
          let c = Math.abs(t) >= Math.abs(n) ? t : -n;
          r[i] = s * e * c;
        } else Ra.has(i) ? (r[i] = 1 + (s - 1) * e) : (r[i] = s * e);
      }
  }
  function ka(r, e) {
    let t = r.getOneShotTimelineContext(e),
      n = t?.timelineDef;
    if (!t || !n?.actions?.length) return null;
    let i = n.triggerMetadata,
      o = i?.pluginConfig?.type === "mouseMove" ? i.pluginConfig : void 0;
    return i?.role !== "interval" && !o
      ? null
      : {
          oneShot: t,
          mouseMoveMeta: o ?? { type: "mouseMove" },
          axes: i?.axes,
        };
  }
  function Na(r, e, t, n, i) {
    let o = r.cloneNode(!0);
    o.removeAttribute("style"),
      o.removeAttribute("id"),
      o.removeAttribute("data-w-id"),
      o.setAttribute(Yr.TRANSIENT_IX3_CLONE_ATTR, "true"),
      (o.style.position = "absolute"),
      (o.style.margin = "0"),
      (o.style.pointerEvents = "none"),
      r.insertAdjacentElement("beforebegin", o);
    let s = e.baselineValues.get(i)?.get(r);
    return s && n.set(o, { ...s }), e.intervalClones.add(o), t.add(o), o;
  }
  function Fa(r, e) {
    let t = [],
      n = new Set();
    for (let i of r.timelineDef.actions)
      for (let o in i.properties) {
        let s = r.getActionTweenConfig(i, o, [e]);
        if (s) {
          for (let a of [s.to, s.from])
            if (a)
              for (let c of Object.keys(a)) zt.has(c) ? t.push(c) : n.add(c);
        }
      }
    return { clearProps: t, baselineProps: n };
  }
  function La(r, e, t, n, i) {
    let { clearProps: o, baselineProps: s } = Fa(r, t);
    if (s.size > 0) {
      let a = {};
      for (let l of s) a[l] = e.getProperty(t, l);
      let c = n.baselineValues.get(i);
      c || ((c = new WeakMap()), n.baselineValues.set(i, c)), c.set(t, a);
    }
    o.length !== 0 && e.set(t, { clearProps: o.join(",") });
  }
  function Da(r, e, t) {
    return (n, i, o) => {
      (
        i.pluginConfig?.type === "mouseMove"
          ? i.pluginConfig.velocityInfluence
          : !1
      )
        ? r != null && (Gr(o.to, r, e, t), o.from && Gr(o.from, r, e, t))
        : (Hr(o.to), o.from && Hr(o.from));
    };
  }
  function Ba(r, e, t, n, i, o, s, a) {
    let [c] = t;
    if (c && (r.set(c, { zIndex: n + 1 + i }, 0), !(!o || (!s && !a))))
      for (let l of t) {
        let u = l.getBoundingClientRect(),
          d = {};
        if (s) {
          let f = Number(e.getProperty(l, "x")) || 0;
          d.x = o.x - (u.left + u.width / 2 - f);
        }
        if (a) {
          let f = Number(e.getProperty(l, "y")) || 0;
          d.y = o.y - (u.top + u.height / 2 - f);
        }
        r.set(l, d, 0);
      }
  }
  function zr(r) {
    for (let e of r) e();
    r.clear();
  }
  function Wr(r, e, t) {
    r.activeIntervalEls.get(e)?.delete(t),
      r.intervalClones.has(t) &&
        (t.isConnected && t.remove(), r.intervalClones.delete(t));
  }
  var ja = ({
    coordinator: r,
    timelineId: e,
    element: t,
    options: n,
    animation: i,
  }) => {
    if (!i.hasGsap()) return;
    let o = n.targetIndex;
    if (o == null) return;
    let s = ka(r, e);
    if (!s) return;
    let { oneShot: a, mouseMoveMeta: c, axes: l } = s,
      u = Pa(r),
      d = a
        .getFirstActionTargets(t)
        .filter((j) => !(0, Yr.isTransientIX3Clone)(j));
    if (!d.length) return;
    let f = [d[o % d.length]],
      g = f,
      h = f[0],
      p = u.activeIntervalEls.get(e);
    p || ((p = new Set()), u.activeIntervalEls.set(e, p)),
      p.has(h) ? (g = [Na(h, u, p, i, e)]) : (La(a, i, h, u, e), p.add(h));
    let y = g[0],
      S = l?.x === !1 && l?.y === !1,
      M = S || (l?.x ?? c?.setMouseX ?? !0),
      w = S || (l?.y ?? c?.setMouseY ?? !0),
      C = (0, Ia.narrowMouseMoveIntervalPayload)(n.pluginPayload),
      v = C.cursorPos,
      T = C.velocityFactor,
      E = C.dirX ?? 0,
      _ = C.dirY ?? 0,
      I = new Set(),
      P = a.buildActionTimeline({
        targets: g,
        cleanupBucket: I,
        varsTransform: Da(T, E, _),
        beforeTweens: (j) => {
          Ba(j, i, g, d.length, o, v, M, w);
        },
      });
    if (!P) {
      zr(I), Wr(u, e, y);
      return;
    }
    let G = null,
      R = !1,
      A = (j) => {
        R || ((R = !0), G?.(), j && P.kill(), zr(I), Wr(u, e, y));
      };
    (G = a.registerCleanup(() => A(!0))),
      P.eventCallback("onComplete", () => {
        A(!1);
      }),
      xa(r, u, e, a.registerCleanup);
  };
});
var ti = m((Zt) => {
  "use strict";
  Object.defineProperty(Zt, "__esModule", { value: !0 });
  Object.defineProperty(Zt, "buildMouseMove", {
    enumerable: !0,
    get: function () {
      return Xa;
    },
  });
  var te = oe(),
    Ae = Ee(),
    Va = Br(),
    Ua = jr(),
    qa = Vr(),
    $a = Xr(),
    Ha = 50,
    Zr = 50,
    Yt = null;
  function Ga() {
    return (
      Yt === null &&
        (Yt = "ontouchstart" in window || navigator.maxTouchPoints > 0),
      Yt
    );
  }
  var Jr = 0,
    ei = 0,
    Ve = 0,
    se = null;
  function za() {
    (Ve += 1),
      se ||
        ((se = () => {
          (Jr = window.innerWidth), (ei = window.innerHeight);
        }),
        se(),
        window.addEventListener("resize", se));
    let r = !1;
    return () => {
      r ||
        ((r = !0),
        (Ve = Math.max(0, Ve - 1)),
        Ve === 0 &&
          se &&
          (window.removeEventListener("resize", se), (se = null)));
    };
  }
  var Ue = (r) => Math.max(0, Math.min(1, r));
  function Wa(r, e, t) {
    return e === t || r === t || (r < t && e > t) || (r > t && e < t);
  }
  function qe(r, e, t) {
    let n = r.tween;
    (r.tween = null),
      (r.takeoverTarget = null),
      (r.proxy.value = e),
      (r.lastValue = e),
      r.channel?.setProgress(e),
      t && n?.kill();
  }
  function Qr(r, e) {
    if (r.tween) {
      if (r.proxy.value === e) {
        qe(r, e, !0);
        return;
      }
      r.takeoverTarget = e;
      return;
    }
    (r.proxy.value = e), (r.lastValue = e), r.channel?.setProgress(e);
  }
  function Xt(r) {
    let e = r.tween;
    (r.tween = null), (r.takeoverTarget = null), e?.kill();
  }
  function Kr(r, e, t, n) {
    Xt(e), (e.lastValue = e.proxy.value);
    let i = r.to(e.proxy, {
      value: t,
      duration: n,
      ease: "power2.out",
      onUpdate: () => {
        let o = e.proxy.value,
          s = e.takeoverTarget;
        if (s != null && Wa(e.lastValue, o, s)) {
          qe(e, s, !0);
          return;
        }
        (e.lastValue = o), e.channel?.setProgress(o);
      },
      onComplete: () => {
        let o = e.takeoverTarget;
        (e.tween = null), (e.takeoverTarget = null), o != null && qe(e, o, !1);
      },
    });
    if (!i) {
      qe(e, t, !1);
      return;
    }
    e.tween = i;
  }
  function Ya(r, e, t, n) {
    let i = Math.abs(t - r),
      o = Math.abs(n - e),
      s = Math.max(i, o);
    return 0.1 + Math.min(s / 0.5, 1) * 0.5;
  }
  function Xa(r) {
    r.addTrigger("mouse-move", (e, t, n, i) => {
      let o = e[1].pluginConfig,
        s = e[2]?.[0] === te.IX3_WF_EXTENSION_KEYS.VIEWPORT;
      return (
        i({
          type: "continuous",
          setup: (a) => {
            let { animation: c } = a;
            if (!c.hasGsap() || !c.hasObserver()) return Ae.noop;
            let l = s ? za() : Ae.noop;
            a.registerIntervalHandler(
              te.IX3_WF_EXTENSION_KEYS.MOUSE_MOVE,
              $a.fireMouseMoveInterval
            );
            let u = o?.smoothness ?? Ha,
              d = (o?.restingState?.x ?? Zr) / 100,
              f = (o?.restingState?.y ?? Zr) / 100,
              g = a.registerChannel({
                role: te.TIMELINE_ROLE_NAMES.MOUSE_X,
                initialValue: d,
                element: t,
                smoothing: u,
              }),
              h = a.registerChannel({
                role: te.TIMELINE_ROLE_NAMES.MOUSE_Y,
                initialValue: f,
                element: t,
                smoothing: u,
              }),
              p = new AbortController(),
              { signal: y } = p,
              S = a.getMetadata(te.TIMELINE_ROLE_NAMES.INTERVAL),
              M = {
                x: S?.axes?.x !== !1 || S?.axes?.y === !1,
                y: S?.axes?.y !== !1 || S?.axes?.x === !1,
              },
              w = S
                ? new qa.IntervalController({
                    distance:
                      S.distance ?? te.DEFAULT_MOUSE_MOVE_INTERVAL_DISTANCE,
                    axes: M,
                    channelManager: a,
                    element: t,
                    signal: y,
                  })
                : null,
              C = w ? new Ua.VelocityController({ axes: M }) : null,
              v = {
                proxy: { value: d },
                channel: g,
                tween: null,
                takeoverTarget: null,
                lastValue: d,
              },
              T = {
                proxy: { value: f },
                channel: h,
                tween: null,
                takeoverTarget: null,
                lastValue: f,
              },
              E = !1,
              _ = (k, U) => {
                let q = Ya(v.proxy.value, T.proxy.value, k, U);
                Kr(c, v, k, q), Kr(c, T, U, q);
              },
              I = Ga(),
              P = s ? document.documentElement : t,
              G = null;
            I && (G = new Va.TouchScrollGuard(P, y));
            let R = null,
              A = () => {
                R = null;
              },
              j = () => (R || (R = t.getBoundingClientRect()), R);
            if (!s) {
              let k = new ResizeObserver(A);
              k.observe(t),
                y.addEventListener("abort", () => k.disconnect()),
                window.addEventListener("scroll", A, {
                  passive: !0,
                  capture: !0,
                  signal: y,
                }),
                window.visualViewport &&
                  window.visualViewport.addEventListener("resize", A, {
                    signal: y,
                  });
            }
            let J;
            try {
              if (
                ((J = c.createObserver({
                  target: P,
                  type: I ? "pointer,touch" : "pointer",
                  tolerance: 0,
                  onMove: (k) => {
                    if (G?.isScrolling || !a.isPreviewEnabled()) return;
                    let U = k.x ?? 0,
                      q = k.y ?? 0,
                      $,
                      ue;
                    if (s)
                      ($ = Ue(U / Math.max(1, Jr))),
                        (ue = Ue(q / Math.max(1, ei)));
                    else {
                      let Y = j();
                      ($ = Ue((U - Y.left) / Math.max(1, Y.width))),
                        (ue = Ue((q - Y.top) / Math.max(1, Y.height)));
                    }
                    E ? (Qr(v, $), Qr(T, ue)) : ((E = !0), _($, ue)),
                      a.publishChannel(
                        te.MOUSE_MOVE_CHANNELS.POSITION,
                        { x: U, y: q, triggerEl: t, isViewport: s },
                        t
                      ),
                      C &&
                        (C.update(k.velocityX, k.velocityY),
                        w.update({
                          x: U,
                          y: q,
                          velocityFactor: C.lastNormVelocity,
                          dirX: C.dirX,
                          dirY: C.dirY,
                        }));
                  },
                })),
                !J)
              )
                return w?.destroy(), C?.destroy(), p.abort(), l(), Ae.noop;
            } catch {
              return w?.destroy(), C?.destroy(), p.abort(), l(), Ae.noop;
            }
            let V = () => {
              a.isPreviewEnabled() &&
                ((E = !1),
                _(d, f),
                C?.reset(),
                a.publishChannel(te.MOUSE_MOVE_CHANNELS.LEAVE, void 0, t),
                w?.reset());
            };
            return (
              s
                ? (P.addEventListener("mouseleave", V, { signal: y }),
                  window.addEventListener("blur", V, { signal: y }))
                : t.addEventListener("mouseleave", V, { signal: y }),
              P.addEventListener("touchend", V, { signal: y, passive: !0 }),
              P.addEventListener("touchcancel", V, { signal: y, passive: !0 }),
              () => {
                J.kill(),
                  p.abort(),
                  Xt(v),
                  Xt(T),
                  w?.destroy(),
                  C?.destroy(),
                  l();
              }
            );
          },
        }),
        Ae.noop
      );
    });
  }
});
var ri = m((Qt) => {
  "use strict";
  Object.defineProperty(Qt, "__esModule", { value: !0 });
  Object.defineProperty(Qt, "build", {
    enumerable: !0,
    get: function () {
      return Qa;
    },
  });
  var Oe = Ee(),
    Za = ti();
  function Qa(r) {
    Ka(r),
      Ja(r),
      (0, Za.buildMouseMove)(r),
      ec(r),
      tc(r),
      r.addTrigger("load", (e, t, n, i) => {
        let o = e[1],
          s = !1,
          a = () => {
            s || ((s = !0), i({ target: t }));
          };
        switch (o.pluginConfig?.triggerPoint) {
          case "immediate":
            return a(), Oe.noop;
          case "fullyLoaded":
            return document.readyState === "complete"
              ? (a(), Oe.noop)
              : n.addEventListener(window, "load", a);
          case "DOMContentLoaded":
          default:
            return document.readyState === "complete" ||
              document.readyState === "interactive"
              ? (a(), Oe.noop)
              : n.addEventListener(document, "DOMContentLoaded", a);
        }
      }),
      r.addTrigger("focus", (e, t, n, i) => {
        let o = e[1];
        return n.addEventListener(
          t,
          o.pluginConfig?.useFocusWithin ? "focusin" : "focus",
          i,
          { delegate: !o.pluginConfig?.useFocusWithin }
        );
      }),
      r.addTrigger("blur", (e, t, n, i) => {
        let o = e[1];
        return n.addEventListener(
          t,
          o.pluginConfig?.useFocusWithin ? "focusout" : "blur",
          i,
          { delegate: !o.pluginConfig?.useFocusWithin }
        );
      }),
      r.addTrigger("scroll", (e, t, n, i) => (i({ target: t }), Oe.noop)),
      r.addTrigger("custom", (e, t, n, i) => {
        let s = e[1].pluginConfig?.eventName;
        return s
          ? n.addEventListener(t, s, i, { delegate: !1, kind: "custom" })
          : Oe.noop;
      }),
      r.addTrigger("change", (e, t, n, i) =>
        n.addEventListener(t, "change", i)
      );
  }
  function Ka(r) {
    let e = new WeakMap();
    r.addTrigger("click", (t, n, i, o) => {
      let [, s] = t,
        a = i.addEventListener(
          n,
          "click",
          (c) => {
            let l = s.pluginConfig?.click,
              u = e.get(n) || new WeakMap();
            e.set(n, u);
            let f = (u.get(t) || 0) + 1;
            switch ((u.set(t, f), l)) {
              case "each": {
                o(c);
                break;
              }
              case "first": {
                f === 1 && o(c);
                break;
              }
              case "second": {
                f === 2 && o(c);
                break;
              }
              case "odd": {
                f % 2 === 1 && o(c);
                break;
              }
              case "even": {
                f % 2 === 0 && o(c);
                break;
              }
              case "custom": {
                let g = s.pluginConfig?.custom;
                g && f === g && o(c);
                break;
              }
              default:
                o(c);
            }
          },
          { delegate: !0 }
        );
      return () => {
        a(), e.delete(n);
      };
    });
  }
  function Ja(r) {
    let e = new WeakMap();
    r.addTrigger("hover", (t, n, i, o) => {
      let [, s] = t,
        a = [],
        c = (l, u) => {
          if ((s.pluginConfig?.type ?? "mouseenter") !== u) return;
          let f = s.pluginConfig?.hover || "each",
            g = e.get(n) || new Map();
          e.set(n, g);
          let p = (g.get(u) || 0) + 1;
          switch ((g.set(u, p), f)) {
            case "each": {
              o(l);
              break;
            }
            case "first": {
              p === 1 && o(l);
              break;
            }
            case "second": {
              p === 2 && o(l);
              break;
            }
            case "odd": {
              p % 2 === 1 && o(l);
              break;
            }
            case "even": {
              p % 2 === 0 && o(l);
              break;
            }
            case "custom": {
              let y = s.pluginConfig?.custom;
              y && p === y && o(l);
              break;
            }
            default:
              o(l);
          }
        };
      return (
        a.push(
          i.addEventListener(n, "mouseenter", (l) => {
            c(l, "mouseenter");
          })
        ),
        a.push(
          i.addEventListener(n, "mouseover", (l) => {
            c(l, "mouseover");
          })
        ),
        a.push(
          i.addEventListener(n, "mouseleave", (l) => {
            c(l, "mouseleave");
          })
        ),
        () => {
          a.forEach((l) => l()), (a.length = 0), e.delete(n);
        }
      );
    });
  }
  function ni(r, e) {
    r.addTrigger(e, (t, n, i, o) => {
      let s = t[1].pluginConfig?.event,
        a = "IX3_COMPONENT_STATE_CHANGE";
      return i.addEventListener(n, a, (c) => {
        let l = c.detail;
        if (!l || typeof l != "object") return;
        let { component: u, state: d } = l;
        u !== e ||
          !d ||
          (s && d !== s) ||
          o({ type: "timeline-role", role: d });
      });
    });
  }
  function ec(r) {
    ni(r, "navbar");
  }
  function tc(r) {
    ni(r, "dropdown");
  }
});
var ye = m((Kt) => {
  "use strict";
  Object.defineProperty(Kt, "__esModule", { value: !0 });
  function nc(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  nc(Kt, {
    resolveToNumber: function () {
      return rc;
    },
    resolveToString: function () {
      return ic;
    },
  });
  function rc(r, e) {
    if (typeof r == "number") return r;
    if (typeof r == "string") {
      let t = r;
      if (t.startsWith("var(")) {
        let i = t.slice(4, -1).split(",")[0]?.trim() ?? "";
        if (!i || ((t = getComputedStyle(e).getPropertyValue(i).trim()), !t))
          return;
      }
      let n = parseFloat(t);
      return isNaN(n) ? void 0 : n;
    }
  }
  function ic(r, e) {
    if (typeof r == "string") {
      if (r.startsWith("var(")) {
        let t = r.slice(4, -1).split(",")[0]?.trim() ?? "";
        return (t && getComputedStyle(e).getPropertyValue(t).trim()) || void 0;
      }
      return r;
    }
  }
});
var ai = m((tn) => {
  "use strict";
  Object.defineProperty(tn, "__esModule", { value: !0 });
  function oc(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  oc(tn, {
    buildMouseFollowAction: function () {
      return lc;
    },
    forTestSuite: function () {
      return ac;
    },
  });
  var Jt = oe(),
    $e = Ee(),
    sc = 0.5,
    He = 50;
  function ii(r, e) {
    if (r <= 1) return [0];
    switch (e) {
      case "start":
        return Array.from({ length: r }, (t, n) => n);
      case "center": {
        let t = [],
          n = Math.floor((r - 1) / 2);
        t.push(n);
        for (let i = 1; t.length < r; i++)
          n + i < r && t.push(n + i), n - i >= 0 && t.push(n - i);
        return t;
      }
      case "edges": {
        let t = [],
          n = 0,
          i = r - 1;
        for (; n <= i; ) t.push(n), n !== i && t.push(i), n++, i--;
        return t;
      }
      case "end":
      default:
        return Array.from({ length: r }, (t, n) => r - 1 - n);
    }
  }
  function en(r) {
    if (r == null) return He;
    let e = typeof r == "number" ? r * 1e3 : parseFloat(r);
    return Number.isFinite(e) && e >= 0 ? e : He;
  }
  var _e = (r) => {
      if (typeof r != "string") return 0.5;
      let e = /^(-?\d+(?:\.\d+)?)%$/.exec(r.trim());
      if (e) return Math.max(0, Math.min(1, parseFloat(e[1]) / 100));
      let t = r.trim().toLowerCase();
      return t === "left" || t === "top"
        ? 0
        : t === "right" || t === "bottom"
        ? 1
        : 0.5;
    },
    oi = (r, e) => {
      if (r?.amount != null) {
        let t = en(r.amount),
          n = e > 1 ? t / (e - 1) : He;
        return Math.max(1, n);
      }
      return r?.each != null ? Math.max(1, en(r.each)) : 1;
    },
    si = (r) => {
      if (!r) return { x: 0.5, y: 0.5 };
      if (typeof r == "string") {
        let [e, t] = r.trim().split(/\s+/);
        return { x: _e(e ?? "50%"), y: _e(t ?? "50%") };
      }
      return { x: _e(r.x), y: _e(r.y) };
    },
    ac = {
      DEFAULT_STAGGER_MS: He,
      computeMouseFollowSmoothingMs: oi,
      getChainOrder: ii,
      parseAnchor: si,
      parseAnchorAxis: _e,
      staggerEachToMs: en,
    };
  function cc(r, e, t, n) {
    if (!t.length) return;
    let i = n?.animation;
    if (!i?.hasGsap()) return;
    let o =
        typeof window < "u" &&
        typeof window.matchMedia == "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      s = e,
      a = s?.leaveBehavior ?? "return",
      c = s?.onEnter ?? "animate",
      l = n?.timelineRole,
      u = l === "mouseX" ? "x" : l === "mouseY" ? "y" : s?.axis ?? "x",
      d = u,
      f = s?.followMode;
    if (
      f != null &&
      f !== "full" &&
      f !== (0, Jt.getSingleAxisMouseFollowMode)(u)
    )
      return;
    let g = si(s?.anchor),
      h = u === "x" ? g.x : g.y,
      p = t.map((b) => i.getProperty(b, d)),
      y = t.map((b) => i.quickSetter(b, d, "px"));
    if (y.some((b) => b == null)) return;
    let S = y,
      M = (0, $e.initScrollCache)(),
      w = t.map((b) => {
        let O = b.getBoundingClientRect();
        return u === "x"
          ? O.left + O.width * h
          : O.top + O.height * h + (0, $e.getScrollY)();
      }),
      C = r.timing?.stagger,
      v = t.length,
      T = oi(C, v),
      E = C?.from,
      I = ii(
        v,
        E === "start" || E === "center" || E === "edges" || E === "end"
          ? E
          : "end"
      );
    if (I.length === 0) return;
    let P = new Float64Array(v),
      G = I[0],
      R = { value: w[G] ?? 0 },
      A = null,
      j = !1,
      J = 0,
      V = null,
      k = !1,
      U = null,
      q = performance.now(),
      $ = 0,
      ue = () => {
        let b = performance.now(),
          O = Math.min(b - q, 100);
        q = b;
        let D = 1 - Math.exp(-O / T),
          N = !1;
        for (let F = 0; F < I.length; F++) {
          let x = I[F],
            de;
          if (F === 0) de = R.value;
          else {
            let Kn = I[F - 1];
            de = w[Kn] + P[Kn];
          }
          let Qn = de - w[x],
            nt = Qn - P[x];
          Math.abs(nt) > sc
            ? ((P[x] = P[x] + nt * D), S[x](P[x]), (N = !0))
            : nt !== 0 && ((P[x] = Qn), S[x](P[x]));
        }
        A?.isActive() && (N = !0), N || Y();
      },
      Y = () => {
        k && (U?.(), (U = null), (k = !1));
      },
      Xn = (b) => {
        A?.kill(), (A = null), ($ = 0), (R.value = b);
        for (let O = 0; O < I.length; O++) {
          let D = I[O],
            N = b - w[D];
          (P[D] = N), S[D](N);
        }
        Y();
      },
      oo = () => {
        A?.kill(), (A = null), ($ = 0), (R.value = w[G] ?? 0);
        for (let b = 0; b < I.length; b++) {
          let O = I[b];
          (P[O] = 0), S[O](0);
        }
        Y();
      },
      ee = () => {
        k || ((q = performance.now()), (U = i.addTicker(ue)), (k = !0));
      },
      so = (b, O) => {
        (V = b),
          (J = O
            ? u === "x"
              ? window.innerWidth
              : window.innerHeight
            : u === "x"
            ? b.offsetWidth
            : b.offsetHeight);
      },
      ao = (b) => {
        V || so(b.triggerEl, b.isViewport);
        let O = u === "x" ? b.x : b.y + (0, $e.getScrollY)();
        if (o) {
          (j = !0), Xn(O);
          return;
        }
        if (j)
          if (A) {
            let D = Math.max($ - performance.now(), 50);
            A.kill();
            let N = i.to(R, {
              value: O,
              duration: D / 1e3,
              ease: "power2.out",
              onUpdate: ee,
              onComplete: () => {
                A === N && ((A = null), ($ = 0));
              },
            });
            if (!N) {
              (R.value = O), ee();
              return;
            }
            A = N;
          } else R.value = O;
        else {
          if (((j = !0), c === "snap")) {
            Xn(O);
            return;
          }
          let D = Math.abs(O - R.value),
            F = 0.1 + Math.min(D / (J || 1), 1) * 0.5;
          ($ = performance.now() + F * 1e3), A?.kill();
          let x = i.to(R, {
            value: O,
            duration: F,
            ease: "power2.out",
            onUpdate: ee,
            onComplete: () => {
              A === x && ((A = null), ($ = 0));
            },
          });
          if (!x) {
            (R.value = O), ee();
            return;
          }
          A = x;
        }
        ee();
      },
      co = () => {
        if (((j = !1), a === "stay")) {
          ee();
          return;
        }
        if (o) {
          oo();
          return;
        }
        let b = w[G] ?? 0,
          O = Math.abs(R.value - b),
          N = 0.1 + Math.min(O / (J || 1), 1) * 0.5;
        A?.kill();
        let F = i.to(R, {
          value: b,
          duration: N,
          ease: "power2.out",
          onUpdate: ee,
          onComplete: () => {
            A === F && (A = null);
          },
        });
        if (!F) {
          (R.value = b), ee();
          return;
        }
        A = F;
      },
      lo = n?.subscribeChannel?.(Jt.MOUSE_MOVE_CHANNELS.POSITION, ao),
      uo = n?.subscribeChannel?.(Jt.MOUSE_MOVE_CHANNELS.LEAVE, co),
      Zn = new AbortController(),
      { signal: fo } = Zn,
      tt = 0,
      po = () => {
        clearTimeout(tt),
          (tt = window.setTimeout(() => {
            V && (J = u === "x" ? V.offsetWidth : V.offsetHeight);
            for (let b = 0; b < t.length; b++) {
              let O = t[b],
                D = i.getProperty(O, d),
                N = typeof D == "number" ? D : parseFloat(String(D)),
                F = Number.isFinite(N) ? N : 0,
                x = O.getBoundingClientRect(),
                de = u === "x" ? x.left + x.width * h : x.top + x.height * h;
              (w[b] = u === "x" ? de - F : de - F + (0, $e.getScrollY)()),
                (P[b] = F);
            }
            if (!j) {
              let b = w[G];
              b !== void 0 &&
                (A?.isActive() && (A.kill(), (A = null)), (R.value = b));
            }
          }, 250));
      };
    return (
      window.addEventListener("resize", po, { signal: fo }),
      () => {
        A?.kill(), Y(), clearTimeout(tt), Zn.abort(), lo?.(), uo?.(), M();
        for (let b = 0; b < t.length; b++) i.set(t[b], { [d]: p[b] });
      }
    );
  }
  function lc(r) {
    r.addAction("mouse-follow", {
      requiresTriggerElementContext: !0,
      createCustomTween: (e, t, n, i, o, s, a) => cc(t, n, o, a),
    });
  }
});
var li = m((nn) => {
  "use strict";
  Object.defineProperty(nn, "__esModule", { value: !0 });
  Object.defineProperty(nn, "build", {
    enumerable: !0,
    get: function () {
      return dc;
    },
  });
  var Ie = ye(),
    uc = ai();
  function ci(r, e) {
    return e != null && typeof r == "string" && r.startsWith("var(")
      ? (0, Ie.resolveToString)(r, e) ?? r
      : r;
  }
  function dc(r) {
    (0, uc.buildMouseFollowAction)(r),
      r
        .addAction("class", {
          createCustomTween: (e, t, n, i, o, s) => {
            let a = n.class,
              c = a?.selectors || [],
              l = a?.operation,
              u = c
                ? o.map((f) => ({ element: f, classList: [...f.classList] }))
                : [],
              d = () => {
                if (!(!l || !c))
                  for (let f of o)
                    l === "addClass"
                      ? c.forEach((g) => f.classList.add(g))
                      : l === "removeClass"
                      ? c.forEach((g) => f.classList.remove(g))
                      : l === "toggleClass" &&
                        c.forEach((g) => f.classList.toggle(g));
              };
            return (
              e.to(
                {},
                { duration: 0.001, onComplete: d, onReverseComplete: d },
                !s || s === 0 ? 0.001 : s
              ),
              () => {
                if (c) {
                  for (let f of u)
                    if (
                      f.element &&
                      (f.element instanceof HTMLElement &&
                        (f.element.className = ""),
                      f.element.classList)
                    )
                      for (let g of f.classList) f.element.classList.add(g);
                }
              }
            );
          },
        })
        .addAction("style", {
          createTweenConfig: (e, t) => {
            let n = { to: {}, from: {} },
              i = t?.[0];
            for (let o in e) {
              let s = e[o],
                a = ci(Array.isArray(s) ? s[1] : s, i),
                c = Array.isArray(s) ? ci(s[0], i) : void 0;
              a != null && (n.to[o] = a), c != null && (n.from[o] = c);
            }
            return n;
          },
        })
        .addAction("transform", {
          createTweenConfig: (e, t) => {
            let n = { to: {}, from: {} },
              i = t?.[0];
            for (let o in e) {
              let s = e[o],
                a = Array.isArray(s) ? s[1] : s,
                c = Array.isArray(s) ? s[0] : void 0;
              switch (o) {
                case "autoAlpha":
                case "opacity": {
                  if (a != null && typeof a == "string") {
                    let l = i ? (0, Ie.resolveToNumber)(a, i) : parseFloat(a);
                    a = l !== void 0 ? l / 100 : a;
                  }
                  if (c != null && typeof c == "string") {
                    let l = i ? (0, Ie.resolveToNumber)(c, i) : parseFloat(c);
                    c = l !== void 0 ? l / 100 : c;
                  }
                  break;
                }
                case "transformOrigin": {
                  typeof s == "string"
                    ? ((a = a || s), (c = a))
                    : typeof c == "string"
                    ? (a = c)
                    : typeof a == "string" && (c = a);
                  break;
                }
                case "xPercent":
                case "yPercent": {
                  if (a != null && typeof a == "string") {
                    let l = i ? (0, Ie.resolveToNumber)(a, i) : parseFloat(a);
                    a = l !== void 0 ? l : a;
                  }
                  if (c != null && typeof c == "string") {
                    let l = i ? (0, Ie.resolveToNumber)(c, i) : parseFloat(c);
                    c = l !== void 0 ? l : c;
                  }
                  break;
                }
              }
              a != null && (n.to[o] = a), c != null && (n.from[o] = c);
            }
            return n;
          },
        });
  }
});
var fi = m((rn) => {
  "use strict";
  Object.defineProperty(rn, "__esModule", { value: !0 });
  Object.defineProperty(rn, "buildLottieAction", {
    enumerable: !0,
    get: function () {
      return pc;
    },
  });
  var fc = ye();
  function pc(r) {
    r.addAction("lottie", {
      createCustomTween: (e, t, n, i, o, s) => {
        let a = n.lottie;
        if (!a || !o.length || !window.Webflow) return;
        let c = window.Webflow.require?.("lottie");
        if (!c) return;
        let l = [],
          u = !1;
        for (let d of o) {
          let f = di(a.from, d, ui.FROM),
            g = di(a.to, d, ui.TO),
            h = c.createInstance(d);
          if (!h) continue;
          l.push(h);
          let p = () => {
            if (u) return;
            let y = h.frames,
              S = Math.round(f * y),
              M = Math.round(g * y);
            h.gsapFrame === null && (h.gsapFrame = S);
            let w = i;
            w.ease || (w = { ...w, ease: "none" }),
              e.fromTo(h, { gsapFrame: S }, { gsapFrame: M, ...w }, s || 0);
          };
          h.isLoaded ? p() : h.onDataReady(p);
        }
        return () => {
          u = !0;
          for (let d of l) d.goToFrameAndStop(0), (d.gsapFrame = null);
        };
      },
    });
  }
  var ui = { DURATION: 1, FROM: 0, TO: 1 };
  function di(r, e, t) {
    if (typeof r == "number") return r;
    let n = (0, fc.resolveToNumber)(r, e);
    return n !== void 0 ? n / 100 : t;
  }
});
var sn = m((on) => {
  "use strict";
  Object.defineProperty(on, "__esModule", { value: !0 });
  Object.defineProperty(on, "RIVE_CONSTANTS", {
    enumerable: !0,
    get: function () {
      return gc;
    },
  });
  var gc = { MINIMUM_TIME: 0.001, MAX_BYTE_VALUE: 255 };
});
var ln = m((cn) => {
  "use strict";
  Object.defineProperty(cn, "__esModule", { value: !0 });
  function hc(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  hc(cn, {
    clearSurfaceCache: function () {
      return mc;
    },
    surfaceCache: function () {
      return an;
    },
  });
  var an = new WeakMap();
  function mc(r, e) {
    if (!e) return;
    let t = `${e.name}:${e.instanceName ?? ""}`,
      n = an.get(r);
    n && (n.delete(t), n.size === 0 && an.delete(r));
  }
});
var Re = m((un) => {
  "use strict";
  Object.defineProperty(un, "__esModule", { value: !0 });
  function yc(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  yc(un, {
    parseVmKey: function () {
      return Tc;
    },
    vmKey: function () {
      return vc;
    },
  });
  function vc(r, e, t) {
    return `vm:${r}:${e}:${t}`;
  }
  var bc = new Set([
    "string",
    "number",
    "boolean",
    "color",
    "enum",
    "trigger",
    "artboard",
  ]);
  function Tc(r) {
    if (!r.startsWith("vm:")) return null;
    let e = r.lastIndexOf(":"),
      t = r.slice(e + 1);
    if (!bc.has(t)) return null;
    let n = r.slice(3, e),
      i = n.indexOf(":");
    return i === -1
      ? null
      : { vmName: n.slice(0, i), propName: n.slice(i + 1), propType: t };
  }
});
var Ge = m((dn) => {
  "use strict";
  Object.defineProperty(dn, "__esModule", { value: !0 });
  function wc(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  wc(dn, {
    getVmiProperty: function () {
      return pi;
    },
    storeOriginalValues: function () {
      return Sc;
    },
  });
  var Cc = Re();
  function Sc(r, e) {
    let t = { viewModelProperties: {} };
    for (let n of r) Ec(e, n.propertyName, n.propertyType, t);
    return t;
  }
  function Ec(r, e, t, n) {
    let i = (0, Cc.vmKey)(r.name, e, t);
    if (!(i in n.viewModelProperties)) {
      if (t === "artboard") {
        let s = r.riveInstance.viewModelInstance?.artboard?.(e)?.name;
        s != null && (n.viewModelProperties[i] = s);
        return;
      }
      let o = r.riveInstance.viewModelInstance
        ? Mc(r.riveInstance.viewModelInstance, t, e)
        : null;
      o != null && (n.viewModelProperties[i] = o);
    }
  }
  function pi(r, e, t) {
    switch (e) {
      case "number":
        return r.number(t);
      case "boolean":
        return r.boolean(t);
      case "string":
        return r.string(t);
      case "color":
        return r.color(t);
      case "enum":
        return r.enum(t);
      default:
        return null;
    }
  }
  function Mc(r, e, t) {
    let n = pi(r, e, t);
    return n ? n.value : void 0;
  }
});
var pn = m((fn) => {
  "use strict";
  Object.defineProperty(fn, "__esModule", { value: !0 });
  Object.defineProperty(fn, "parseColorToAARRGGBB", {
    enumerable: !0,
    get: function () {
      return Oc;
    },
  });
  var Ac = sn();
  function Oc(r) {
    let e = r.trim();
    if (!e) return null;
    try {
      let { red: t, green: n, blue: i, alpha: o } = Ic(e);
      return t === void 0 || n === void 0 || i === void 0
        ? null
        : ((Math.round(o * Ac.RIVE_CONSTANTS.MAX_BYTE_VALUE) << 24) |
            (t << 16) |
            (n << 8) |
            i) >>>
            0;
    } catch {
      return null;
    }
  }
  var ae = null;
  function _c(r) {
    if (!ae) {
      let e = document.createElement("canvas");
      if (((e.width = 1), (e.height = 1), (ae = e.getContext("2d")), !ae))
        return null;
    }
    return (
      (ae.fillStyle = "#000000"),
      (ae.fillStyle = r),
      ae.fillStyle === "#000000" && r.toLowerCase() !== "black"
        ? null
        : ae.fillStyle
    );
  }
  function gi(r, e, t) {
    let n = (1 - Math.abs(2 * t - 1)) * e,
      i = n * (1 - Math.abs(((r / 60) % 2) - 1)),
      o = t - n / 2,
      s,
      a,
      c;
    return (
      r >= 0 && r < 60
        ? ((s = n), (a = i), (c = 0))
        : r >= 60 && r < 120
        ? ((s = i), (a = n), (c = 0))
        : r >= 120 && r < 180
        ? ((s = 0), (a = n), (c = i))
        : r >= 180 && r < 240
        ? ((s = 0), (a = i), (c = n))
        : r >= 240 && r < 300
        ? ((s = i), (a = 0), (c = n))
        : ((s = n), (a = 0), (c = i)),
      {
        red: Math.round((s + o) * 255),
        green: Math.round((a + o) * 255),
        blue: Math.round((c + o) * 255),
      }
    );
  }
  function Ic(r) {
    let e,
      t,
      n,
      i = 1,
      o = r.replace(/\s/g, "").toLowerCase(),
      s = o;
    if (!s.startsWith("#") && !s.startsWith("rgb") && !s.startsWith("hsl")) {
      let a = _c(o);
      a && (s = a);
    }
    if (s.startsWith("#")) {
      let a = s.substring(1);
      a.length === 3 || a.length === 4
        ? ((e = parseInt(a.charAt(0) + a.charAt(0), 16)),
          (t = parseInt(a.charAt(1) + a.charAt(1), 16)),
          (n = parseInt(a.charAt(2) + a.charAt(2), 16)),
          a.length === 4 && (i = parseInt(a.charAt(3) + a.charAt(3), 16) / 255))
        : (a.length === 6 || a.length === 8) &&
          ((e = parseInt(a.substring(0, 2), 16)),
          (t = parseInt(a.substring(2, 4), 16)),
          (n = parseInt(a.substring(4, 6), 16)),
          a.length === 8 && (i = parseInt(a.substring(6, 8), 16) / 255));
    } else if (s.startsWith("rgba")) {
      let a = s.match(/rgba\(([^)]+)\)/)?.[1]?.split(",");
      (e = parseInt(a?.[0] ?? "", 10)),
        (t = parseInt(a?.[1] ?? "", 10)),
        (n = parseInt(a?.[2] ?? "", 10)),
        (i = parseFloat(a?.[3] ?? ""));
    } else if (s.startsWith("rgb")) {
      let a = s.match(/rgb\(([^)]+)\)/)?.[1]?.split(",");
      (e = parseInt(a?.[0] ?? "", 10)),
        (t = parseInt(a?.[1] ?? "", 10)),
        (n = parseInt(a?.[2] ?? "", 10));
    } else if (s.startsWith("hsla")) {
      let a = s.match(/hsla\(([^)]+)\)/)?.[1]?.split(","),
        c = parseFloat(a?.[0] ?? ""),
        l = parseFloat(a?.[1]?.replace("%", "") ?? "") / 100,
        u = parseFloat(a?.[2]?.replace("%", "") ?? "") / 100;
      (i = parseFloat(a?.[3] ?? "")),
        ({ red: e, green: t, blue: n } = gi(c, l, u));
    } else if (s.startsWith("hsl")) {
      let a = s.match(/hsl\(([^)]+)\)/)?.[1]?.split(","),
        c = parseFloat(a?.[0] ?? ""),
        l = parseFloat(a?.[1]?.replace("%", "") ?? "") / 100,
        u = parseFloat(a?.[2]?.replace("%", "") ?? "") / 100;
      ({ red: e, green: t, blue: n } = gi(c, l, u));
    }
    if (
      Number.isNaN(e) ||
      Number.isNaN(t) ||
      Number.isNaN(n) ||
      Number.isNaN(i)
    )
      throw new Error(`Invalid color value: '${r}'`);
    return { red: e, green: t, blue: n, alpha: i };
  }
});
var hn = m((gn) => {
  "use strict";
  Object.defineProperty(gn, "__esModule", { value: !0 });
  Object.defineProperty(gn, "setVmiValue", {
    enumerable: !0,
    get: function () {
      return kc;
    },
  });
  var Rc = Re(),
    Pc = Ge(),
    xc = pn();
  function kc(r, e, t, n, i, o) {
    let s = r.riveInstance.viewModelInstance;
    if (e === "trigger") {
      if (o) return;
      s?.trigger?.(t)?.fire?.();
      return;
    }
    if (!s) return;
    let a = (0, Pc.getVmiProperty)(s, e, t);
    if (!a) return;
    let c = i?.viewModelProperties[(0, Rc.vmKey)(r.name, t, e)],
      l = o ? c ?? n : n,
      u = `${e}:${t}`;
    switch (e) {
      case "number":
        typeof l == "number" && ((a.value = l), (r.currentValues[u] = l));
        return;
      case "boolean":
        typeof l == "boolean" && ((a.value = l), (r.currentValues[u] = l));
        return;
      case "string":
        typeof l == "string" && ((a.value = l), (r.currentValues[u] = l));
        return;
      case "enum":
        typeof l == "string" && ((a.value = l), (r.currentValues[u] = l));
        return;
      case "color": {
        let d =
          typeof l == "number"
            ? l
            : typeof l == "string"
            ? (0, xc.parseColorToAARRGGBB)(l)
            : null;
        d != null && ((a.value = d), (r.currentValues[u] = d));
        return;
      }
      default:
        return;
    }
  }
});
var mi = m((mn) => {
  "use strict";
  Object.defineProperty(mn, "__esModule", { value: !0 });
  function Nc(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  Nc(mn, {
    createCleanupFunction: function () {
      return Bc;
    },
    restoreViewModelProperties: function () {
      return hi;
    },
  });
  var Fc = Re(),
    Lc = hn(),
    Dc = ln();
  function hi(r, e, t) {
    let n = r.viewModelInstance ?? null;
    if (n)
      for (let [i, o] of Object.entries(t.viewModelProperties)) {
        let s = (0, Fc.parseVmKey)(i);
        if (!s || s.vmName !== e) continue;
        let a = { name: e, riveInstance: r, currentValues: {} };
        if (s.propType === "artboard") {
          if (typeof o != "string") continue;
          let c = n.artboard?.(s.propName),
            l = r.getArtboard?.(o);
          c && l && (c.value = l);
          continue;
        }
        (0, Lc.setVmiValue)(a, s.propType, s.propName, o);
      }
  }
  function Bc(r, e, t) {
    return () => {
      !e || !r || (hi(r, e.name, t), (0, Dc.clearSurfaceCache)(r, e));
    };
  }
});
var bi = m((yn) => {
  "use strict";
  Object.defineProperty(yn, "__esModule", { value: !0 });
  function jc(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  jc(yn, {
    interpolateAARRGGBB: function () {
      return vi;
    },
    setupAnimateTimeline: function () {
      return qc;
    },
  });
  var Vc = Ge(),
    Uc = pn(),
    yi = ye();
  function vi(r, e, t) {
    let n = (r >>> 24) & 255,
      i = (r >>> 16) & 255,
      o = (r >>> 8) & 255,
      s = r & 255,
      a = (e >>> 24) & 255,
      c = (e >>> 16) & 255,
      l = (e >>> 8) & 255,
      u = e & 255,
      d = Math.round(n + (a - n) * t),
      f = Math.round(i + (c - i) * t),
      g = Math.round(o + (l - o) * t),
      h = Math.round(s + (u - s) * t);
    return ((d << 24) | (f << 16) | (g << 8) | h) >>> 0;
  }
  function qc(r, e, t, n, i, o) {
    if (t.length === 0) return;
    let s = e.riveInstance.viewModelInstance;
    if (s)
      for (let a of t) {
        if (
          a.value === null ||
          a.value === void 0 ||
          !(0, Vc.getVmiProperty)(s, a.propertyType, a.propertyName)
        )
          continue;
        let l,
          u = a.value;
        if (typeof u == "string" && u.startsWith("var(")) {
          if (
            (a.propertyType === "number"
              ? (l = (0, yi.resolveToNumber)(u, o))
              : a.propertyType === "color" &&
                (l = (0, yi.resolveToString)(u, o)),
            l === void 0)
          )
            continue;
        } else l = u;
        a.propertyType === "number"
          ? $c(e, r, a.propertyName, l, n, i)
          : a.propertyType === "color" && Hc(e, r, a.propertyName, l, n, i);
      }
  }
  function $c(r, e, t, n, i, o) {
    let s = r.riveInstance.viewModelInstance;
    if (!s) return;
    let a = s.number(t);
    if (!a) return;
    let c = typeof n == "number" ? n : parseFloat(String(n));
    if (isNaN(c)) return;
    let l = { v: a.value };
    e.to(
      l,
      {
        ...i,
        v: c,
        onStart() {
          let u = r.currentValues[`number:${t}`];
          (l.v = typeof u == "number" ? u : a.value), this.invalidate();
        },
        onUpdate: () => {
          a.value = l.v;
        },
      },
      o ?? 0
    );
  }
  function Hc(r, e, t, n, i, o) {
    let s = r.riveInstance.viewModelInstance;
    if (!s) return;
    let a = s.color(t);
    if (!a) return;
    let c = typeof n == "number" ? n : (0, Uc.parseColorToAARRGGBB)(String(n));
    if (c == null) return;
    let l = { fromPacked: a.value },
      u = { t: 0 };
    e.fromTo(
      u,
      { t: 0 },
      {
        ...i,
        t: 1,
        onStart() {
          let d = r.currentValues[`color:${t}`];
          (l.fromPacked = typeof d == "number" ? d : a.value),
            this.invalidate();
        },
        onUpdate: () => {
          a.value = vi(l.fromPacked, c, u.t);
        },
      },
      o ?? 0
    );
  }
});
var Ei = m((Tn) => {
  "use strict";
  Object.defineProperty(Tn, "__esModule", { value: !0 });
  function Gc(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  Gc(Tn, {
    resolveSurfaceArea: function () {
      return bn;
    },
    setupAnimateAnimation: function () {
      return Qc;
    },
    setupAnimation: function () {
      return Zc;
    },
    setupTimeline: function () {
      return Si;
    },
  });
  var Ti = sn(),
    vn = ln(),
    wi = Ge(),
    Ci = mi(),
    zc = hn(),
    Wc = bi(),
    Yc = Re(),
    ze = ye();
  function bn(r, e) {
    if (!e) return null;
    let t = `${e.name}:${e.instanceName ?? ""}`,
      n = vn.surfaceCache.get(r)?.get(t);
    if (n) return n;
    let o =
      (r.viewModelByName?.(e.name) ?? void 0)?.instanceByName?.(
        e.instanceName ?? ""
      ) ?? null;
    r.bindViewModelInstance?.(o);
    let s = { name: e.name, riveInstance: r, currentValues: {} },
      a = vn.surfaceCache.get(r);
    return a || ((a = new Map()), vn.surfaceCache.set(r, a)), a.set(t, s), s;
  }
  function Si(r, e, t, n, i, o) {
    if (t.length === 0) return;
    for (let c of t) {
      if (
        c.propertyType === "trigger" ||
        c.propertyType === "artboard" ||
        c.value === null ||
        c.value === void 0
      )
        continue;
      let l = c.value,
        u;
      typeof l == "string" && l.startsWith("var(")
        ? (u =
            c.propertyType === "number"
              ? (0, ze.resolveToNumber)(l, o)
              : c.propertyType === "color"
              ? (0, ze.resolveToString)(l, o)
              : void 0)
        : (u = l),
        u !== void 0 &&
          (e.currentValues[`${c.propertyType}:${c.propertyName}`] = u);
    }
    let s = (c) => {
        for (let l of t) {
          if (
            (l.propertyType !== "trigger" && l.value === null) ||
            l.value === void 0
          )
            continue;
          let u,
            d = l.value;
          if (typeof d == "string" && d.startsWith("var(")) {
            if (
              (l.propertyType === "number"
                ? (u = (0, ze.resolveToNumber)(d, o))
                : l.propertyType === "color" &&
                  (u = (0, ze.resolveToString)(d, o)),
              u === void 0)
            )
              continue;
          } else u = d;
          Xc(e, l.propertyName, l.propertyType, u, n, c);
        }
      },
      a = { int: 0 };
    r.to(
      a,
      {
        int: 1,
        duration: Ti.RIVE_CONSTANTS.MINIMUM_TIME,
        onStart: () => {
          s(!1);
        },
        onReverseComplete: () => {
          s(!0);
        },
      },
      i ?? Ti.RIVE_CONSTANTS.MINIMUM_TIME
    );
  }
  function Xc(r, e, t, n, i, o) {
    if (t === "artboard") {
      if (typeof n != "string") return;
      let s = r.riveInstance.viewModelInstance?.artboard?.(e);
      if (!s) return;
      if (o) {
        let c = (0, Yc.vmKey)(r.name, e, t),
          l = i?.viewModelProperties[c];
        if (typeof l == "string") {
          let u = r.riveInstance.getArtboard?.(l);
          u && (s.value = u);
        }
        return;
      }
      let a = r.riveInstance.getArtboard?.(n);
      if (!a) return;
      s.value = a;
      return;
    }
    (0, zc.setVmiValue)(r, t, e, n, i, o);
  }
  function Zc(r, e, t, n, i) {
    let o = e.animationSource,
      s = bn(r, o);
    if (!s) return;
    let a = e.addedProperties ?? {},
      c = Object.values(a),
      l = (0, wi.storeOriginalValues)(c, s);
    return Si(t, s, c, l, n, i), (0, Ci.createCleanupFunction)(r, o, l);
  }
  function Qc(r, e, t, n, i, o) {
    let s = e.animationSource,
      a = bn(r, s);
    if (!a) return;
    let c = e.addedProperties ?? {},
      l = Object.values(c),
      u = (0, wi.storeOriginalValues)(l, a);
    return (
      (0, Wc.setupAnimateTimeline)(t, a, l, n, i, o),
      (0, Ci.createCleanupFunction)(r, s, u)
    );
  }
});
var Ri = m((wn) => {
  "use strict";
  Object.defineProperty(wn, "__esModule", { value: !0 });
  function Kc(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  Kc(wn, {
    buildAnimateRiveAction: function () {
      return tl;
    },
    buildRiveAction: function () {
      return el;
    },
  });
  var Oi = Ei();
  function Mi(r) {
    return (
      typeof r == "object" &&
      r !== null &&
      "loaded" in r &&
      typeof r.loaded == "boolean"
    );
  }
  function Ai(r) {
    !r.isPlaying && r.play && r.play();
  }
  function Jc(r, e, t) {
    let i = e.getInstance(r)?.rive,
      o = Mi(i) ? i : null;
    if (o?.loaded) return Ai(o), t(o, r);
    let s,
      a = !1,
      c = () => {
        if (a || !r.isConnected) return;
        let u = e.getInstance(r)?.rive,
          d = Mi(u) ? u : null;
        d?.loaded && (Ai(d), (s = t(d, r))),
          r.removeEventListener("w-rive-load", c);
      };
    return (
      r.addEventListener("w-rive-load", c),
      () => {
        (a = !0), r.removeEventListener("w-rive-load", c), s?.();
      }
    );
  }
  function _i(r, e, t) {
    let n = [];
    for (let i of r) {
      let o = Jc(i, e, t);
      o && n.push(o);
    }
    if (n.length !== 0)
      return () => {
        for (let i of n) i();
      };
  }
  function Ii() {
    return window.Webflow ? window.Webflow.require?.("rive") ?? null : null;
  }
  function el(r) {
    r.addAction("rive", {
      createCustomTween: (e, t, n, i, o, s) => {
        let a = n.rive;
        if (!a || !o.length) return;
        let c = Ii();
        if (c) return _i(o, c, (l, u) => (0, Oi.setupAnimation)(l, a, e, s, u));
      },
    });
  }
  function tl(r) {
    r.addAction("animate-rive", {
      createCustomTween: (e, t, n, i, o, s) => {
        let a = n.rive;
        if (!a || !o.length) return;
        let c = Ii();
        if (c)
          return _i(o, c, (l, u) =>
            (0, Oi.setupAnimateAnimation)(l, a, e, i, s, u)
          );
      },
    });
  }
});
var ce = m((Cn) => {
  "use strict";
  Object.defineProperty(Cn, "__esModule", { value: !0 });
  function nl(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  nl(Cn, {
    checkTt: function () {
      return al;
    },
    hasBBoxUpdate: function () {
      return ol;
    },
    hasIntensity: function () {
      return rl;
    },
    hasMatrixUpdate: function () {
      return sl;
    },
    hasRenderOrder: function () {
      return il;
    },
  });
  var We = X(),
    rl = (r) => "intensity" in r,
    il = (r) => "renderOrder" in r,
    ol = (r) => "singleBBoxNeedsUpdate" in r && "recursiveBBoxNeedsUpdate" in r,
    sl = (r) => "updateMatrix" in r && "updateMatrixWorld" in r,
    al = (r, e) =>
      e === "from"
        ? r === We.TweenType.From || r === We.TweenType.FromTo
        : r === We.TweenType.To || r === We.TweenType.FromTo;
});
var En = m((Sn) => {
  "use strict";
  Object.defineProperty(Sn, "__esModule", { value: !0 });
  Object.defineProperty(Sn, "colorDataToCss", {
    enumerable: !0,
    get: function () {
      return cl;
    },
  });
  var cl = ({ r, g: e, b: t, a: n }) => {
    let i = (l) => Math.round(Math.min(1, Math.max(0, l)) * 255),
      o = i(r),
      s = i(e),
      a = i(t);
    if (n === void 0 || n >= 1) return `rgba(${o}, ${s}, ${a}, 1)`;
    let c = Math.min(1, Math.max(0, n));
    return `rgba(${o}, ${s}, ${a}, ${c})`;
  };
});
var Pi = m((Mn) => {
  "use strict";
  Object.defineProperty(Mn, "__esModule", { value: !0 });
  Object.defineProperty(Mn, "storeOriginalState", {
    enumerable: !0,
    get: function () {
      return dl;
    },
  });
  var ll = ce(),
    ul = En(),
    dl = (r, e, t) => {
      let n = r.material,
        i = Array.isArray(n) ? n : n ? [n] : [],
        o = e.spline._scene.entityByUuid[t]?.color,
        s = o ? (0, ul.colorDataToCss)(o) : void 0,
        a = r.rotation;
      return {
        position: { ...r.position },
        rotation: { x: a._x ?? 0, y: a._y ?? 0, z: a._z ?? 0 },
        scale: { ...r.scale },
        ...(s ? { color: s } : {}),
        intensity: r.intensity,
        renderOrder: (0, ll.hasRenderOrder)(r) ? r.renderOrder : void 0,
        materials: i?.map((c) => ({
          transparent: c.transparent,
          depthWrite: c.depthWrite,
          alpha: c.alpha,
          layers: (c.layers ?? []).map((l) => ({
            visible: l.visible,
            alpha: l.alpha,
            alphaOverride: l.alphaOverride,
            ior: l.ior,
            thickness: l.thickness,
          })),
        })),
      };
    };
});
var Pe = m((An) => {
  "use strict";
  Object.defineProperty(An, "__esModule", { value: !0 });
  Object.defineProperty(An, "SPLINE_CONSTANTS", {
    enumerable: !0,
    get: function () {
      return fl;
    },
  });
  var fl = {
    OPACITY_RENDER_ORDER: 999,
    TRANSITION_END_OFFSET: 0.001,
    DEFAULT_TRANSITION_DURATION: 0.5,
    OPACITY_TRANSPARENCY_THRESHOLD: 0.01,
    DEFAULT_TRANSMISSION_IOR: 1.3,
    DEFAULT_TRANSMISSION_THICKNESS: 10,
    MIN_ZOOM_VALUE: 1e-4,
  };
});
var Ye = m((On) => {
  "use strict";
  Object.defineProperty(On, "__esModule", { value: !0 });
  function pl(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  pl(On, {
    getAppZoom: function () {
      return hl;
    },
    setAppZoom: function () {
      return ml;
    },
  });
  var gl = Pe(),
    hl = (r) => {
      let e = r._camera;
      return e._cameraType === "OrthographicCamera"
        ? e.orthoCamera.zoom
        : e.perspCamera.zoom;
    },
    ml = (r, e) => {
      let t = e > 0 ? e : gl.SPLINE_CONSTANTS.MIN_ZOOM_VALUE;
      r.setZoom?.(t);
    };
});
var In = m((_n) => {
  "use strict";
  Object.defineProperty(_n, "__esModule", { value: !0 });
  Object.defineProperty(_n, "createCleanupFunction", {
    enumerable: !0,
    get: function () {
      return vl;
    },
  });
  var yl = Ye(),
    Xe = ce(),
    vl = (r, e, t, n, i, o) => () => {
      if (!(!r || !t)) {
        if (
          (o && (r.state = void 0),
          Object.assign(r.position, t.position),
          Object.assign(r.rotation, {
            x: t.rotation.x,
            y: t.rotation.y,
            z: t.rotation.z,
          }),
          Object.assign(r.scale, t.scale),
          t.color && (r.color = t.color),
          n.spline?.intensity &&
            typeof n.spline.intensity == "object" &&
            t.intensity !== void 0 &&
            (0, Xe.hasIntensity)(r) &&
            (r.intensity = t.intensity),
          n.spline?.zoom && typeof n.spline.zoom == "object")
        ) {
          let s = e.spline;
          typeof s?.setZoom == "function" && (0, yl.setAppZoom)(s, i ?? 1);
        }
        if (t.materials) {
          let s = r.material,
            a = Array.isArray(s) ? s : s ? [s] : [];
          (0, Xe.hasRenderOrder)(r) && (r.renderOrder = t.renderOrder ?? 0);
          let c = Math.min(a.length, t.materials.length);
          for (let l = 0; l < c; l++) {
            let u = a[l],
              d = t.materials[l];
            if (!u || !d) continue;
            (u.transparent = d.transparent),
              (u.depthWrite = d.depthWrite),
              d.alpha !== void 0 && (u.alpha = d.alpha);
            let f = u.layers ?? [];
            for (let g = 0; g < f.length; g++) {
              let h = f[g],
                p = d.layers[g];
              !h ||
                !p ||
                ((h.visible = p.visible),
                p.alpha !== void 0 && (h.alpha = p.alpha),
                p.alphaOverride !== void 0 &&
                  (h.alphaOverride = p.alphaOverride),
                p.ior !== void 0 && (h.ior = p.ior),
                p.thickness !== void 0 && (h.thickness = p.thickness));
            }
          }
        }
        (0, Xe.hasMatrixUpdate)(r) &&
          (r.updateMatrix(), r.updateMatrixWorld(!0)),
          (0, Xe.hasBBoxUpdate)(r) &&
            ((r.singleBBoxNeedsUpdate = !0), (r.recursiveBBoxNeedsUpdate = !0)),
          e.spline.requestRender();
      }
    };
});
var xi = m((Rn) => {
  "use strict";
  Object.defineProperty(Rn, "__esModule", { value: !0 });
  function bl(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  bl(Rn, {
    warnNoObjectId: function () {
      return Tl;
    },
    warnNoObjectsFound: function () {
      return Cl;
    },
    warnObjectNotFound: function () {
      return wl;
    },
  });
  var Tl = () => {},
    wl = (r) => {},
    Cl = (r) => {};
});
var Fi = m((Pn) => {
  "use strict";
  Object.defineProperty(Pn, "__esModule", { value: !0 });
  Object.defineProperty(Pn, "animateStateTransitions", {
    enumerable: !0,
    get: function () {
      return El;
    },
  });
  var ki = Pe(),
    Sl = In(),
    Ni = ce(),
    El = (r, e, t, n, i, o, s, a, c, l) => {
      let u = [];
      r.forEach((f) => {
        if (!f.transition) {
          u.push(null);
          return;
        }
        let g = c.duration ?? ki.SPLINE_CONSTANTS.DEFAULT_TRANSITION_DURATION,
          h = f.transition({
            from:
              e.stateName?.from && (0, Ni.checkTt)(a, "from")
                ? e.stateName.from
                : void 0,
            to:
              e.stateName?.to && (0, Ni.checkTt)(a, "to")
                ? e.stateName.to
                : null,
            autoPlay: !1,
            duration: g,
            delay: 0,
          });
        u.push(h);
        let p = { time: 0 };
        s.fromTo(
          p,
          { time: 0 },
          {
            ...c,
            time: g - ki.SPLINE_CONSTANTS.TRANSITION_END_OFFSET,
            onUpdate: () => {
              h.seek(p.time);
            },
          },
          l || 0
        );
      });
      let d = r.map((f, g) =>
        (0, Sl.createCleanupFunction)(f, t, n[g], i, o, u[g])
      );
      return () => d.forEach((f) => f?.());
    };
});
var Di = m((xn) => {
  "use strict";
  Object.defineProperty(xn, "__esModule", { value: !0 });
  function Ml(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  Ml(xn, {
    animateColor: function () {
      return Il;
    },
    animateIntensity: function () {
      return Ol;
    },
    animateZoom: function () {
      return _l;
    },
  });
  var Li = Ye(),
    Al = En(),
    le = ce(),
    Ol = (r, e, t, n, i, o) => {
      let s = e.intensity;
      if (!s || typeof s != "object") return;
      let a = r.intensity ?? 0,
        c = s.from && (0, le.checkTt)(n, "from") ? s.from : a,
        l = s.to && (0, le.checkTt)(n, "to") ? s.to : a,
        u = { v: c };
      t.fromTo(
        u,
        { v: c },
        {
          ...i,
          v: l,
          onUpdate: () => {
            (0, le.hasIntensity)(r) && (r.intensity = u.v);
          },
        },
        o || 0
      );
    },
    _l = (r, e, t, n, i, o) => {
      let s = e.zoom;
      if (!s || typeof s != "object" || typeof r.spline?.setZoom != "function")
        return;
      let a = (0, Li.getAppZoom)(r.spline),
        c = s.from && (0, le.checkTt)(n, "from") ? s.from : a,
        l = s.to && (0, le.checkTt)(n, "to") ? s.to : a,
        u = { v: c };
      t.fromTo(
        u,
        { v: c },
        {
          ...i,
          v: l,
          onUpdate: () => {
            (0, Li.setAppZoom)(r.spline, u.v);
          },
        },
        o || 0
      );
    },
    Il = (r, e, t, n, i, o, s, a) => {
      let c = e.color;
      if (!c || typeof c != "object" || (!c.from && !c.to)) return;
      let l = s.spline._scene.entityByUuid[a]?.color,
        u = (0, Al.colorDataToCss)(l ?? { r: 255, g: 255, b: 255 }),
        d = c.from && (0, le.checkTt)(n, "from") ? c.from : u,
        f = c.to && (0, le.checkTt)(n, "to") ? c.to : u,
        g = window.gsap.utils.interpolate(d, f),
        h = { t: 0 };
      t.fromTo(
        h,
        { t: 0 },
        {
          ...i,
          t: 1,
          onUpdate: function () {
            r.color = g(h.t);
          },
        },
        o || 0
      );
    };
});
var ji = m((kn) => {
  "use strict";
  Object.defineProperty(kn, "__esModule", { value: !0 });
  function Rl(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  Rl(kn, {
    createPropertyObject: function () {
      return Bi;
    },
    createTransformTargets: function () {
      return Pl;
    },
  });
  var Bi = (r, e, t) => {
      let n = {},
        i = t[e];
      return (
        ["X", "Y", "Z"].forEach((o) => {
          let s = `${e}${o}`,
            a = r[s],
            c = o.toLowerCase(),
            l = i[c];
          a &&
            typeof a == "object" &&
            (n[c] = { from: a.from ?? l, to: a.to ?? l });
        }),
        { props: n }
      );
    },
    Pl = (r, e) => {
      let t = ["position", "rotation", "scale"],
        n = [];
      return (
        t.forEach((i) => {
          let { props: o } = Bi(e, i, r);
          Object.keys(o).length > 0 && n.push({ object: r[i], props: o });
        }),
        n
      );
    };
});
var Vi = m((Fn) => {
  "use strict";
  Object.defineProperty(Fn, "__esModule", { value: !0 });
  Object.defineProperty(Fn, "fadeObject", {
    enumerable: !0,
    get: function () {
      return Ll;
    },
  });
  var Ze = Pe(),
    Nn = ce(),
    xl = (r, e, t, n, i, o) => {
      n.fromTo(r, { alpha: e }, { ...i, alpha: t }, o);
    },
    kl = (r, e, t, n, i, o) => {
      let s = r.ior ?? Ze.SPLINE_CONSTANTS.DEFAULT_TRANSMISSION_IOR,
        a = r.thickness ?? Ze.SPLINE_CONSTANTS.DEFAULT_TRANSMISSION_THICKNESS;
      n.fromTo(
        r,
        { alpha: e, ior: s, thickness: a },
        {
          ...i,
          alpha: 1 - t,
          ior: window.gsap.utils.interpolate(s, 1, 1 - t),
          thickness: window.gsap.utils.interpolate(a, 0, 1 - t),
          onUpdate: () => {
            r.visible =
              r.alpha > Ze.SPLINE_CONSTANTS.OPACITY_TRANSPARENCY_THRESHOLD;
          },
        },
        o
      );
    },
    Nl = (r, e, t, n, i, o) => {
      r.alphaOverride !== void 0 &&
        n.fromTo(r, { alphaOverride: e }, { ...i, alphaOverride: t }, o);
    },
    Fl = (r, e, t, n, i, o) => {
      if (!r.visible) return;
      let s = r.type;
      s === "color" || s === "depth" || s === "outline"
        ? xl(r, e, t, n, i, o)
        : s === "transmission"
        ? kl(r, e, t, n, i, o)
        : s === "light" && Nl(r, e, t, n, i, o);
    },
    Ll = (r, e, t, n, i, o) => {
      if (!r) return;
      let s = r.material,
        a = s?.layers;
      if (a) {
        (s.transparent = !0),
          (0, Nn.hasRenderOrder)(r) &&
            (r.renderOrder = Ze.SPLINE_CONSTANTS.OPACITY_RENDER_ORDER);
        for (let c of a) {
          let l = c.type === "light" ? c.alphaOverride ?? 1 : c.alpha ?? 1,
            u = e.from !== void 0 && (0, Nn.checkTt)(n, "from") ? e.from : l,
            d = e.to !== void 0 && (0, Nn.checkTt)(n, "to") ? e.to : l;
          Fl(c, u, d, t, i, o);
        }
      }
    };
});
var qi = m((Bn) => {
  "use strict";
  Object.defineProperty(Bn, "__esModule", { value: !0 });
  Object.defineProperty(Bn, "setupAnimation", {
    enumerable: !0,
    get: function () {
      return $l;
    },
  });
  var Dl = Pi(),
    Bl = In(),
    jl = Ye(),
    Ln = xi(),
    Vl = Fi(),
    Dn = Di(),
    Ul = ji(),
    ql = Vi(),
    Qe = ce(),
    Ui = Pe(),
    $l = (r, e, t, n, i, o) => {
      t.ease || (t = { ...t, ease: "none" });
      let { force3D: s, ...a } = t;
      if (((t = { ...a }), !r.spline?.findObjectById)) return;
      let c = e.spline,
        l = (e.objectId || "").split(",").filter(Boolean);
      if (l.length === 0) {
        (0, Ln.warnNoObjectId)();
        return;
      }
      let u = l.flatMap((p) => {
        let y = r.spline.findObjectById?.(p);
        return y || ((0, Ln.warnObjectNotFound)(p), []);
      });
      if (u.length === 0) {
        (0, Ln.warnNoObjectsFound)(l);
        return;
      }
      let d = u.map((p) => (0, Dl.storeOriginalState)(p, r, l[0] ?? "")),
        f = (0, jl.getAppZoom)(r.spline);
      if (
        e.animatingState &&
        c?.stateName &&
        (c.stateName.from || c.stateName.to)
      )
        return (0, Vl.animateStateTransitions)(u, c, r, d, e, f, n, i, t, o);
      if (!c) return;
      let g = Object.keys(c);
      if (g.length === 0 || (g.length === 1 && g[0] === "stateName")) return;
      u.forEach((p) => {
        (0, Dn.animateIntensity)(p, c, n, i, t, o),
          (0, Dn.animateZoom)(r, c, n, i, t, o),
          (0, Dn.animateColor)(p, c, n, i, t, o, r, l[0] ?? "");
        let y = c.opacity && typeof c.opacity == "object" ? c.opacity : void 0;
        if (y !== void 0) {
          let M = {
              from: y.from !== void 0 ? y.from / 100 : void 0,
              to: y.to !== void 0 ? y.to / 100 : void 0,
            },
            w =
              t.immediateRender !== !1 &&
              M.from !== void 0 &&
              (0, Qe.checkTt)(i, "from")
                ? M.from
                : void 0;
          if (((0, ql.fadeObject)(p, M, n, i, t, o), w !== void 0)) {
            let C = p.material,
              v = Array.isArray(C) ? C : C ? [C] : [];
            for (let T of v)
              (T.transparent = !0),
                (T.depthWrite =
                  w > Ui.SPLINE_CONSTANTS.OPACITY_TRANSPARENCY_THRESHOLD);
            (0, Qe.hasRenderOrder)(p) &&
              (p.renderOrder = Ui.SPLINE_CONSTANTS.OPACITY_RENDER_ORDER);
          }
        }
        (0, Ul.createTransformTargets)(p, c).forEach(
          ({ object: M, props: w }) => {
            if (Object.keys(w).length === 0) return;
            let C = {},
              v = {};
            Object.keys(w).forEach((T) => {
              let E = w[T];
              E &&
                typeof E == "object" &&
                ((C[T] =
                  (0, Qe.checkTt)(i, "from") && E.from ? E.from : M[T] ?? 0),
                (v[T] = (0, Qe.checkTt)(i, "to") && E.to ? E.to : M[T] ?? 0));
            }),
              !(Object.keys(C).length === 0 && Object.keys(v).length === 0) &&
                n.fromTo(M, C, { ...t, ...v }, o || 0);
          }
        );
      });
      let h = u.map((p, y) => (0, Bl.createCleanupFunction)(p, r, d[y], e, f));
      return () => h.forEach((p) => p?.());
    };
});
var Gi = m((jn) => {
  "use strict";
  Object.defineProperty(jn, "__esModule", { value: !0 });
  Object.defineProperty(jn, "buildSplineAction", {
    enumerable: !0,
    get: function () {
      return Yl;
    },
  });
  var $i = qi(),
    Ke = ye(),
    Hl = new Set(["color", "stateName"]),
    Gl = new Set(["rotationX", "rotationY", "rotationZ"]),
    Hi = Math.PI / 180;
  function zl(r, e) {
    if (!r.spline) return r;
    let t = r.spline,
      n = {},
      i = !1;
    for (let [o, s] of Object.entries(t)) {
      if (!s || typeof s != "object") {
        n[o] = s;
        continue;
      }
      let a = s;
      if (Hl.has(o)) {
        let c = a.from !== void 0 ? (0, Ke.resolveToString)(a.from, e) : void 0,
          l = a.to !== void 0 ? (0, Ke.resolveToString)(a.to, e) : void 0;
        (c !== a.from || l !== a.to) && (i = !0), (n[o] = { from: c, to: l });
      } else {
        let c = a.from !== void 0 ? (0, Ke.resolveToNumber)(a.from, e) : void 0,
          l = a.to !== void 0 ? (0, Ke.resolveToNumber)(a.to, e) : void 0,
          u = c !== a.from,
          d = l !== a.to;
        (u || d) && (i = !0),
          Gl.has(o)
            ? (n[o] = {
                from: c !== void 0 && u ? c * Hi : c,
                to: l !== void 0 && d ? l * Hi : l,
              })
            : (n[o] = { from: c, to: l });
      }
    }
    return i ? { ...r, spline: n } : r;
  }
  function Wl(r, e, t, n, i, o, s) {
    let a = e.getInstance(r);
    if (a) return (0, $i.setupAnimation)(a, t, n, i, o, s);
    let c,
      l = () => {
        let u = e.getInstance(r);
        u && (c = (0, $i.setupAnimation)(u, t, n, i, o, s)),
          r.removeEventListener("w-spline-load", l);
      };
    return (
      r.addEventListener("w-spline-load", l),
      () => {
        r.removeEventListener("w-spline-load", l), c?.();
      }
    );
  }
  function Yl(r) {
    r.addAction("spline", {
      createCustomTween: (e, t, n, i, o, s) => {
        let a = t.tt ?? 0;
        if (!o.length || !window.Webflow || !n.objectId) return;
        let c = window.Webflow.require?.("spline");
        if (!c) return;
        let l = [];
        for (let u of o) {
          let d = zl(n, u),
            f = Wl(u, c, d, i, e, a, s);
          f && l.push(f);
        }
        if (l.length !== 0)
          return () => {
            for (let u of l) u?.();
          };
      },
    });
  }
});
var Zi = m((Un) => {
  "use strict";
  Object.defineProperty(Un, "__esModule", { value: !0 });
  Object.defineProperty(Un, "buildVariableAction", {
    enumerable: !0,
    get: function () {
      return Xl;
    },
  });
  var Vn = X();
  function Xl(r) {
    r.addAction("variable", {
      createCustomTween: (e, t, n, i, o, s) => {
        let a = n.variable;
        if (!a) return;
        let c = Object.keys(a),
          l = c.length;
        if (l === 0) return;
        let u = Zl(c),
          d = u.length,
          f = new Array(d),
          g = new Array(d);
        for (let v = 0; v < d; v++) {
          let T = u[v].style;
          f[v] = T;
          let E = new Array(l);
          for (let _ = 0; _ < l; _++) {
            let I = c[_];
            (E[_] = T.getPropertyValue(I)), T.removeProperty(I);
          }
          g[v] = E;
        }
        let h = getComputedStyle(document.documentElement),
          p = {};
        for (let v = 0; v < l; v++) {
          let T = c[v],
            E = a[T];
          E.startsWith("var(")
            ? (p[T] = h.getPropertyValue(E.slice(4, -1)).trim() || E)
            : (p[T] = E);
        }
        let y = t.tt ?? Vn.TweenType.To,
          S = s || 0,
          { force3D: M, ...w } = i,
          C = { ...p, ...w };
        for (let v = 0; v < d; v++) Ql(e, y, u[v], C, S);
        return () => {
          for (let v = 0; v < d; v++) {
            let T = f[v],
              E = g[v];
            for (let _ = 0; _ < l; _++) {
              let I = E[_];
              I ? T.setProperty(c[_], I) : T.removeProperty(c[_]);
            }
          }
        };
      },
    });
  }
  function Zl(r) {
    let e = [document.documentElement];
    if (r.length === 0) return e;
    let t = Kl(r) ?? Jl(r);
    for (let n = 0; n < t.length; n++) e.push(t[n]);
    return e;
  }
  function Ql(r, e, t, n, i) {
    e === Vn.TweenType.From
      ? r.from(t, n, i)
      : e === Vn.TweenType.Set
      ? r.set(t, n, i)
      : r.to(t, n, i);
  }
  function Kl(r) {
    let e = new Set([document.documentElement]),
      t = [],
      n = new Map();
    try {
      let i = document.styleSheets;
      for (let o = 0; o < i.length; o++) Wi(i[o].cssRules, r, t, e, n);
      return t;
    } catch {
      return null;
    }
  }
  function Wi(r, e, t, n, i) {
    for (let o = 0; o < r.length; o++) {
      let s = r[o];
      if (s instanceof CSSMediaRule) {
        let c = s.conditionText,
          l = i.get(c);
        l === void 0 && ((l = matchMedia(c).matches), i.set(c, l)),
          l && Wi(s.cssRules, e, t, n, i);
        continue;
      }
      if (!(s instanceof CSSStyleRule)) continue;
      let a = s.style;
      for (let c = 0; c < e.length; c++)
        if (a.getPropertyValue(e[c])) {
          try {
            let l = document.querySelectorAll(s.selectorText);
            for (let u = 0; u < l.length; u++) {
              let d = l[u];
              n.has(d) || (n.add(d), t.push(d));
            }
          } catch {}
          break;
        }
    }
  }
  var Yi = "__ix3__";
  function Jl(r) {
    let e = document.documentElement,
      t = document.body,
      n = [],
      i = r.length,
      o = [],
      s = [];
    Xi(e, r, i, o, s), zi(t, r, i, n, o, s);
    let a = document.createTreeWalker(t, NodeFilter.SHOW_ELEMENT),
      c;
    for (; (c = a.nextNode()); ) zi(c, r, i, n, o, s);
    for (let l = 0; l < o.length; l++) {
      let u = o[l].style,
        d = s[l];
      for (let f = 0; f < i; f++) {
        let g = d[f];
        g ? u.setProperty(r[f], g) : u.removeProperty(r[f]);
      }
    }
    return n;
  }
  function Xi(r, e, t, n, i) {
    let o = r.style,
      s = new Array(t);
    for (let a = 0; a < t; a++) {
      let c = e[a];
      (s[a] = o.getPropertyValue(c)), o.setProperty(c, Yi);
    }
    n.push(r), i.push(s);
  }
  function zi(r, e, t, n, i, o) {
    let s = getComputedStyle(r);
    for (let a = 0; a < t; a++)
      if (s.getPropertyValue(e[a]) !== Yi) {
        n.push(r), Xi(r, e, t, i, o);
        return;
      }
  }
});
var Qi = m((qn) => {
  "use strict";
  Object.defineProperty(qn, "__esModule", { value: !0 });
  function eu(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  eu(qn, {
    getFirst: function () {
      return tu;
    },
    getSecond: function () {
      return nu;
    },
    pair: function () {
      return ru;
    },
  });
  var tu = (r) => r[0],
    nu = (r) => r[1],
    ru = (r, e) => [r, e];
});
var Hn = m(($n) => {
  "use strict";
  Object.defineProperty($n, "__esModule", { value: !0 });
  function iu(r, e) {
    for (var t in e) Object.defineProperty(r, t, { enumerable: !0, get: e[t] });
  }
  iu($n, {
    elementTargetSelector: function () {
      return uu;
    },
    safeClosest: function () {
      return cu;
    },
    safeGetElementById: function () {
      return ou;
    },
    safeMatches: function () {
      return lu;
    },
    safeQuerySelector: function () {
      return au;
    },
    safeQuerySelectorAll: function () {
      return su;
    },
  });
  var Je = je(),
    ou = (r) => {
      try {
        let e = document.getElementById(r);
        return e && !(0, Je.isTransientIX3Clone)(e) ? e : null;
      } catch {
        return null;
      }
    },
    su = (r, e) => {
      try {
        let t = e.querySelectorAll(r);
        if (t.length === 0) return [];
        let n = [];
        for (let i of t) (0, Je.isTransientIX3Clone)(i) || n.push(i);
        return n;
      } catch {
        return null;
      }
    },
    au = (r, e) => {
      try {
        let t = e.querySelector(r);
        if (!t) return null;
        if (!(0, Je.isTransientIX3Clone)(t)) return t;
        let n = e.querySelectorAll(r);
        for (let i of n) if (!(0, Je.isTransientIX3Clone)(i)) return i;
        return null;
      } catch {
        return null;
      }
    },
    cu = (r, e) => {
      try {
        return r.closest(e);
      } catch {
        return null;
      }
    },
    lu = (r, e) => {
      try {
        return r.matches(e);
      } catch {
        return null;
      }
    },
    uu = (r) => `[data-wf-target*="${CSS.escape(`[${JSON.stringify(r)}`)}"]`;
});
var Ki = m((Gn) => {
  "use strict";
  Object.defineProperty(Gn, "__esModule", { value: !0 });
  Object.defineProperty(Gn, "applyScope", {
    enumerable: !0,
    get: function () {
      return fu;
    },
  });
  var Q = oe(),
    et = Hn(),
    du = je(),
    W = (r) => r.filter((e) => !(0, du.isTransientIX3Clone)(e)),
    fu = (r, e) => {
      let t = W(r);
      if (!e) return t;
      if (Array.isArray(e)) {
        let [n, i] = e,
          o = [];
        switch (n) {
          case Q.TargetScope.FIRST_ANCESTOR:
            for (let s of t) {
              let a = i ? (0, et.safeClosest)(s, i) : null;
              a && o.push(a);
            }
            return W(o);
          case Q.TargetScope.FIRST_DESCENDANT:
            for (let s of t) {
              let a = i ? (0, et.safeQuerySelector)(i, s) : s.firstElementChild;
              a && o.push(a);
            }
            return W(o);
          case Q.TargetScope.DESCENDANTS:
            for (let s of t)
              o.push(...((0, et.safeQuerySelectorAll)(i, s) || []));
            return W(o);
          case Q.TargetScope.ANCESTORS:
            for (let s of t) {
              let a = s.parentElement;
              for (; a; )
                (!i || (0, et.safeMatches)(a, i)) && o.push(a),
                  (a = a.parentElement);
            }
            return W(o);
        }
      }
      switch (e) {
        case Q.TargetScope.CHILDREN:
          return W(t.flatMap((n) => [...n.children]));
        case Q.TargetScope.PARENT:
          return W(t.map((n) => n.parentElement).filter(Boolean));
        case Q.TargetScope.SIBLINGS:
          return W(
            t.flatMap((n) =>
              n.parentElement
                ? [...n.parentElement.children].filter((i) => i !== n)
                : []
            )
          );
        case Q.TargetScope.NEXT:
          return W(t.flatMap((n) => n.nextElementSibling || []));
        case Q.TargetScope.PREVIOUS:
          return W(t.flatMap((n) => n.previousElementSibling || []));
        default:
          return t;
      }
    };
});
var Ji = m((zn) => {
  "use strict";
  Object.defineProperty(zn, "__esModule", { value: !0 });
  Object.defineProperty(zn, "build", {
    enumerable: !0,
    get: function () {
      return pu;
    },
  });
  var ve = Qi(),
    be = Hn(),
    ne = Ki();
  function pu(r) {
    let e = [];
    r.addTargetResolver("id", {
      resolve: ([, t]) => {
        let [n, i] = Array.isArray(t) ? t : [t],
          o = n ? (0, be.safeGetElementById)(n) : null;
        return o ? (0, ne.applyScope)([o], i) : e;
      },
    })
      .addTargetResolver("trigger-only", {
        resolve: ([, t], { triggerElement: n }) =>
          n ? (0, ne.applyScope)([n], Array.isArray(t) ? t[1] : void 0) : e,
        isDynamic: !0,
      })
      .addTargetResolver("trigger-only-parent", {
        resolve: ([, t], { triggerElement: n }) => {
          if (!n) return e;
          let i = n.parentElement;
          return i instanceof HTMLElement
            ? (0, ne.applyScope)([i], Array.isArray(t) ? t[1] : void 0)
            : e;
        },
        isDynamic: !0,
      })
      .addTargetResolver("inst", {
        resolve: ([, t], { triggerElement: n }) => {
          if (!Array.isArray(t)) return e;
          let [i, o] = t,
            s = Array.isArray(i),
            a = s ? (0, ve.pair)(i[0], i[1]) : (0, ve.pair)(i, o),
            c = (0, be.safeQuerySelectorAll)(
              (0, be.elementTargetSelector)(a),
              document
            );
          if (!c?.length) return e;
          let l = [...c];
          if (!n) return (0, ne.applyScope)(l, s ? o : void 0);
          let u = n.dataset.wfTarget;
          if (!u) return l;
          try {
            let d = JSON.parse(u),
              f = (0, ve.getFirst)(a),
              g = d.find((h) => (0, ve.getFirst)((0, ve.getFirst)(h)) === f);
            return g
              ? (0, ne.applyScope)(
                  l.filter((h) =>
                    (h.dataset.wfTarget || "").includes(
                      `${JSON.stringify((0, ve.getSecond)(g))}]`
                    )
                  ),
                  s ? o : void 0
                )
              : e;
          } catch {
            return e;
          }
        },
        isDynamic: !0,
      })
      .addTargetResolver("class", {
        resolve: ([, t]) => {
          let [n, i] = Array.isArray(t) ? t : [t],
            o = n ? (0, be.safeQuerySelectorAll)(`.${n}`, document) : null;
          return o ? (0, ne.applyScope)([...o], i) : e;
        },
      })
      .addTargetResolver("selector", {
        resolve: ([, t]) => {
          let [n, i] = Array.isArray(t) ? t : [t],
            o = n ? (0, be.safeQuerySelectorAll)(n, document) : null;
          return o ? (0, ne.applyScope)([...o], i) : e;
        },
      })
      .addTargetResolver("body", { resolve: () => [document.body] })
      .addTargetResolver("attribute", {
        resolve: ([, t]) => {
          let [n, i] = Array.isArray(t) ? t : [t],
            o = n ? (0, be.safeQuerySelectorAll)(n, document) : null;
          return o ? (0, ne.applyScope)([...o], i) : e;
        },
      })
      .addTargetResolver("any-element", { resolve: () => e })
      .addTargetResolver("viewport", {
        resolve: () => [document.documentElement],
      });
  }
});
var to = m((Wn) => {
  "use strict";
  Object.defineProperty(Wn, "__esModule", { value: !0 });
  Object.defineProperty(Wn, "plugin", {
    enumerable: !0,
    get: function () {
      return Cu;
    },
  });
  var gu = ri(),
    hu = li(),
    mu = fi(),
    eo = Ri(),
    yu = Gi(),
    vu = Zi(),
    bu = Ji(),
    Tu = X(),
    wu = oe(),
    K = new Tu.RuntimeBuilder(wu.CORE_PLUGIN_INFO);
  (0, gu.build)(K);
  (0, hu.build)(K);
  (0, mu.buildLottieAction)(K);
  (0, eo.buildRiveAction)(K);
  (0, eo.buildAnimateRiveAction)(K);
  (0, yu.buildSplineAction)(K);
  (0, vu.buildVariableAction)(K);
  (0, bu.build)(K);
  var Cu = K.buildRuntime();
});
var no = m((Yn) => {
  "use strict";
  Object.defineProperty(Yn, "__esModule", { value: !0 });
  Object.defineProperty(Yn, "plugin", {
    enumerable: !0,
    get: function () {
      return Su.plugin;
    },
  });
  var Su = to();
});
var ro = Jn(Ir()),
  io = Jn(no());
async function Eu() {
  try {
    let r = await ro.IX3.init({ doc: document, win: window });
    return (
      await r.registerPlugin(io.plugin),
      { register: (e, t) => r.register(e, t), destroy: () => r.destroy() }
    );
  } catch (r) {
    throw (console.error("[Devlink IX3] Engine initialization failed:", r), r);
  }
}
var pf = { createIX3Engine: Eu };
export { Eu as createIX3Engine, pf as default };
