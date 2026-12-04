// Visual harness for the Clockwork Crypt environment (render only; not part of the app).
// ?level=0..3&done=repair-the-gears,number-bridge&still=1&lite=1&poke=number-plaque:3
import { createRoot } from "react-dom/client";

import "@/index.css";
import type { RestorationLevel } from "@core/realm/types";
import { ParallaxStage } from "@ui/ParallaxStage";
import { CryptEnvironment } from "@realms/ClockworkCrypt/components/CryptEnvironment";
import { CRYPT_PALETTE } from "@realms/ClockworkCrypt/content/palette";

const q = new URLSearchParams(location.search);
const level = Number(q.get("level") ?? "0") as RestorationLevel;
const completed = new Set((q.get("done") ?? "").split(",").filter(Boolean));
const still = q.has("still");
const detail = q.has("lite") ? "lite" : "full";
const [pokeId, pokeN] = (q.get("poke") ?? "").split(":");
const poke = pokeId ? { id: pokeId, n: Number(pokeN || "1") } : null;

const root = document.getElementById("root");
if (root)
  createRoot(root).render(
    <div data-realm="clockwork-crypt" style={{ position: "fixed", inset: 0 }}>
      <ParallaxStage palette={CRYPT_PALETTE} detail={detail} still={still} paused={false}>
        <CryptEnvironment completed={completed} level={level} focusId={null} revealing={null} poke={poke} detail={detail} still={still} paused={false} />
      </ParallaxStage>
    </div>,
  );
