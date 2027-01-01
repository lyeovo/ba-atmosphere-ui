// Optional pointer feedback. No event cancellation, perpetual animation or icon choreography.
(() => {
  const installed = Symbol.for("ba-atmosphere-ui.feedback");
  if (document[installed]) return;
  document[installed] = true;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(pointer: fine)");
  const particles = new Set();
  const limit = 36;
  let lastX = 0,
    lastY = 0,
    lastTime = -Infinity;
  function clear() {
    for (const node of particles) node.remove();
    particles.clear();
  }
  reduced.addEventListener("change", (event) => {
    if (event.matches) clear();
  });
  document.addEventListener("visibilitychange", clear);
  function particle(x, y, color, size, angle, travel, time, ring = false) {
    const node = document.createElement("span");
    node.setAttribute("aria-hidden", "true");
    node.className = "ba-particle";
    node.style.cssText = `position:fixed;pointer-events:none;z-index:2147483646;left:${x}px;top:${y}px;width:${size}px;height:${size}px;`;
    if (ring) {
      node.style.borderRadius = "50%";
      node.style.boxShadow = "inset 0 0 0 2px " + color;
    } else {
      node.style.background = color;
      node.style.clipPath = "polygon(0 0,100% 50%,0 100%)";
    }
    if (particles.size >= limit) {
      const first = particles.values().next().value;
      particles.delete(first);
      first.remove();
    }
    document.body.append(node);
    particles.add(node);
    const start = "translate(-50%,-50%) rotate(" + angle + "deg)";
    const motion = node.animate(
      [
        {
          transform: start + " scale(" + (ring ? 0.24 : 1) + ")",
          opacity: 0.88,
        },
        {
          transform:
            start +
            " translateX(" +
            travel +
            "px) scale(" +
            (ring ? 1 : 0.16) +
            ")",
          opacity: 0,
        },
      ],
      { duration: time, easing: "cubic-bezier(.16,.62,.38,1)" },
    );
    motion.onfinish = motion.oncancel = () => {
      particles.delete(node);
      node.remove();
    };
  }
  function scope(e) {
    if (
      reduced.matches ||
      !e.isPrimary ||
      !(e.target instanceof Element) ||
      !Element.prototype.animate ||
      e.target.closest("input,textarea,select,[contenteditable],:disabled")
    )
      return null;
    return e.target.closest("[data-ba-feedback]");
  }
  document.addEventListener(
    "pointerdown",
    (e) => {
      const root = scope(e);
      if (
        !root ||
        e.button !== 0 ||
        !["click", "trail"].includes(root.dataset.baFeedback)
      )
        return;
      const style = getComputedStyle(root);
      const cyan = style.getPropertyValue("--accent").trim() || "#54caff";
      const warm = style.getPropertyValue("--base").trim() || "#ffd340";
      particle(e.clientX, e.clientY, cyan, 76, 0, 0, 430, true);
      for (let i = 0; i < 6; i++)
        particle(
          e.clientX,
          e.clientY,
          i % 3 ? cyan : warm,
          i % 2 ? 7 : 10,
          60 * i + 15,
          i % 2 ? 44 : 32,
          490,
        );
    },
    { passive: true },
  );
  document.addEventListener(
    "pointermove",
    (e) => {
      if (
        !fine.matches ||
        e.pointerType !== "mouse" ||
        e.buttons ||
        e.timeStamp - lastTime < 35 ||
        Math.hypot(e.clientX - lastX, e.clientY - lastY) < 16
      )
        return;
      const root = scope(e);
      if (root?.dataset.baFeedback !== "trail") return;
      const angle =
        (Math.atan2(lastY - e.clientY, lastX - e.clientX) * 180) / Math.PI;
      lastTime = e.timeStamp;
      lastX = e.clientX;
      lastY = e.clientY;
      particle(
        lastX,
        lastY,
        getComputedStyle(root).getPropertyValue("--accent").trim() || "#54caff",
        6,
        angle,
        10,
        250,
      );
    },
    { passive: true },
  );
})();
