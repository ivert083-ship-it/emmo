/* EMMO articulated fashion avatar motion rig.
   This is a local SVG puppet rig; the external GLB viewer keeps its own embedded animation clips. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const splitPaths = d => String(d || "").trim().split(/(?=M\s*[-+\d.])/).filter(Boolean);
  const wrap = (parent, id, className, nodes, origin) => {
    const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    group.id = id; group.setAttribute("class", "doll-articulated-limb " + className);
    group.style.transformBox = "view-box";
    group.style.transformOrigin = origin;
    nodes.forEach(node => group.append(node));
    parent.append(group);
    return group;
  };
  function buildRig() {
    const svg = $("fashionDollSvg"), body = $("dollBodyBase"), garment = $("dollGarment");
    if (!svg || !body || !garment || svg.dataset.motionRig === "ready") return;
    const bodyPaths = [...body.querySelectorAll(":scope > path")];
    if (bodyPaths.length < 5) return;
    const [neck, leftArm, rightArm, hands, oldLegs] = bodyPaths;
    const handParts = splitPaths(hands.getAttribute("d"));
    body.replaceChildren(neck);
    const leftHand = document.createElementNS("http://www.w3.org/2000/svg", "path");
    const rightHand = document.createElementNS("http://www.w3.org/2000/svg", "path");
    leftHand.setAttribute("d", handParts[0] || "");
    rightHand.setAttribute("d", handParts[1] || "");
    wrap(body, "dollArmLeftRig", "arm-left", [leftArm, leftHand], "140px 164px");
    wrap(body, "dollArmRightRig", "arm-right", [rightArm, rightHand], "220px 164px");
    oldLegs.remove();
    const makePath = d => { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", d); p.setAttribute("fill", "url(#skinGradient)"); return p; };
    wrap(body, "dollLegLeftRig", "leg-left", [makePath("M137 353 Q158 365 180 362 L170 552 L149 548 Q144 488 136 458 Z")], "155px 365px");
    wrap(body, "dollLegRightRig", "leg-right", [makePath("M180 362 Q202 365 223 353 L224 458 Q216 488 211 548 L190 552 Z")], "205px 365px");

    const leftSleeve = $("dollSleeveLeft"), rightSleeve = $("dollSleeveRight");
    if (leftSleeve && rightSleeve) {
      wrap(leftSleeve.parentNode, "dollSleeveLeftRig", "arm-left sleeve-limb", [leftSleeve], "140px 164px");
      wrap(rightSleeve.parentNode, "dollSleeveRightRig", "arm-right sleeve-limb", [rightSleeve], "220px 164px");
    }
    const pants = $("dollPants");
    if (pants) {
      const pieces = splitPaths(pants.getAttribute("d"));
      const group = pants.parentNode;
      const left = document.createElementNS("http://www.w3.org/2000/svg", "path");
      const right = document.createElementNS("http://www.w3.org/2000/svg", "path");
      left.id = "dollPantsLeft"; right.id = "dollPantsRight";
      left.setAttribute("d", pieces[0] || ""); right.setAttribute("d", pieces[1] || "");
      left.setAttribute("fill", pants.getAttribute("fill") || "#426eaf"); right.setAttribute("fill", pants.getAttribute("fill") || "#426eaf");
      left.setAttribute("stroke", pants.getAttribute("stroke") || "#dce9ff"); right.setAttribute("stroke", pants.getAttribute("stroke") || "#dce9ff");
      left.setAttribute("stroke-width", "2");
      right.setAttribute("stroke-width", "2");
      pants.remove();
      wrap(group, "dollPantsLeftRig", "leg-left", [left], "155px 365px");
      wrap(group, "dollPantsRightRig", "leg-right", [right], "205px 365px");
    }
    const shoes = $("dollShoes");
    if (shoes) {
      const shoePath = shoes.querySelector("path");
      const pieces = splitPaths(shoePath?.getAttribute("d"));
      if (shoePath && pieces.length > 1) {
        shoePath.setAttribute("d", pieces[0]);
        const second = document.createElementNS("http://www.w3.org/2000/svg", "path");
        second.setAttribute("d", pieces[1]); second.setAttribute("fill", shoePath.getAttribute("fill") || "#6c4258");
        wrap(shoes, "dollShoeRightRig", "leg-right", [second], "205px 365px");
        wrap(shoes, "dollShoeLeftRig", "leg-left", [shoePath], "155px 365px");
      }
    }
    svg.dataset.motionRig = "ready";
    document.querySelectorAll(".doll-limb-controls input").forEach(input => input.value = "0");
    window.setDollPose?.("still");
  }

  const TARGETS = {
    armLeft: ["dollArmLeftRig", "dollSleeveLeftRig"],
    armRight: ["dollArmRightRig", "dollSleeveRightRig"],
    legLeft: ["dollLegLeftRig", "dollPantsLeftRig", "dollShoeLeftRig"],
    legRight: ["dollLegRightRig", "dollPantsRightRig", "dollShoeRightRig"]
  };
  const ORIGINS = { armLeft: "140px 164px", armRight: "220px 164px", legLeft: "155px 365px", legRight: "205px 365px" };
  const angles = { armLeft: 0, armRight: 0, legLeft: 0, legRight: 0 };
  function setAngle(name, value) {
    if (!TARGETS[name]) return;
    const angle = Math.max(-65, Math.min(85, Number(value) || 0));
    angles[name] = angle;
    const stage = $("dollStage");
    if (stage) stage.classList.remove("pose-walk","pose-twirl","pose-pose","pose-dance","pose-wave","pose-arms-up");
    TARGETS[name].forEach(id => {
      const node = $(id);
      if (node) { node.style.transformBox = "view-box"; node.style.transformOrigin = ORIGINS[name]; node.style.transform = "rotate(" + angle + "deg)"; }
    });
    const status = $("dollMotionStatus");
    if (status) status.textContent = name.replace(/([A-Z])/g, " $1") + " moved to " + angle + "°.";
  }
  window.setDollLimbAngle = setAngle;
  window.resetDollLimbAngles = () => {
    Object.keys(TARGETS).forEach(name => {
      angles[name] = 0;
      TARGETS[name].forEach(id => $(id)?.style.removeProperty("transform"));
    });
    document.querySelectorAll(".doll-limb-controls input").forEach(input => input.value = "0");
    const status = $("dollMotionStatus");
    if (status) status.textContent = "All limbs reset to the standing pose.";
  };
  const style = document.createElement("style");
  style.textContent = `
    .doll-articulated-limb{transform-box:view-box;will-change:transform;transition:transform .24s ease}
    .pose-walk #dollArmLeftRig,.pose-walk #dollSleeveLeftRig{animation:emmoArmWalkL .72s ease-in-out infinite alternate}
    .pose-walk #dollArmRightRig,.pose-walk #dollSleeveRightRig{animation:emmoArmWalkR .72s ease-in-out infinite alternate}
    .pose-walk #dollLegLeftRig,.pose-walk #dollPantsLeftRig,.pose-walk #dollShoeLeftRig{animation:emmoLegWalkL .72s ease-in-out infinite alternate}
    .pose-walk #dollLegRightRig,.pose-walk #dollPantsRightRig,.pose-walk #dollShoeRightRig{animation:emmoLegWalkR .72s ease-in-out infinite alternate}
    .pose-dance #dollArmLeftRig,.pose-dance #dollSleeveLeftRig{animation:emmoDanceL .8s ease-in-out infinite alternate}
    .pose-dance #dollArmRightRig,.pose-dance #dollSleeveRightRig{animation:emmoDanceR .8s ease-in-out infinite alternate}
    .pose-wave #dollArmRightRig,.pose-wave #dollSleeveRightRig{animation:emmoWave .55s ease-in-out infinite alternate}
    .pose-arms-up #dollArmLeftRig,.pose-arms-up #dollSleeveLeftRig{transform:rotate(-48deg)}
    .pose-arms-up #dollArmRightRig,.pose-arms-up #dollSleeveRightRig{transform:rotate(48deg)}
    @keyframes emmoArmWalkL{from{transform:rotate(-18deg)}to{transform:rotate(18deg)}}
    @keyframes emmoArmWalkR{from{transform:rotate(18deg)}to{transform:rotate(-18deg)}}
    @keyframes emmoLegWalkL{from{transform:rotate(-12deg)}to{transform:rotate(12deg)}}
    @keyframes emmoLegWalkR{from{transform:rotate(12deg)}to{transform:rotate(-12deg)}}
    @keyframes emmoDanceL{from{transform:rotate(-38deg)}to{transform:rotate(28deg)}}
    @keyframes emmoDanceR{from{transform:rotate(38deg)}to{transform:rotate(-28deg)}}
    @keyframes emmoWave{from{transform:rotate(-58deg)}to{transform:rotate(-18deg)}}
    @media(prefers-reduced-motion:reduce){.doll-articulated-limb{animation:none!important;transition:none!important}}
  `;
  document.head.append(style);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", buildRig, { once: true }); else buildRig();
  window.addEventListener("load", buildRig, { once: true });
  window.EMMO_GURIYA_MOTION = { version: "1.0.0", rig: "articulated-svg", limbs: Object.keys(TARGETS) };
})();
