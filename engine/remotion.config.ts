/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import fs from "node:fs";
import path from "node:path";
import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setCachingEnabled(false);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

type FontSpec = string | string[] | Record<string, string> | undefined;

const FONT_WEIGHTS: Record<string, string> = {
  regular: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
  extrabold: "800",
  black: "900",
};

const fontFormat = (file: string): "truetype" | "opentype" | "woff2" | "woff" => {
  const ext = path.extname(file).toLowerCase();
  if (ext === ".otf") return "opentype";
  if (ext === ".woff2") return "woff2";
  if (ext === ".woff") return "woff";
  return "truetype";
};

const inferWeightFromName = (name: string): string => {
  const lower = name.toLowerCase();
  for (const [k, w] of Object.entries(FONT_WEIGHTS)) {
    if (lower.includes(k)) return w;
  }
  return "100 900";
};

const resolveClientFile = (clientDir: string | null, rawRef: string): string => {
  const ref = rawRef.trim();
  if (!ref) return "";
  if (/^(https?:|data:|blob:)/.test(ref)) return ref;
  const candidates = path.isAbsolute(ref)
    ? [ref]
    : clientDir
      ? [path.resolve(clientDir, ref), path.resolve(clientDir, "brand", ref)]
      : [];
  for (const cand of candidates) {
    if (fs.existsSync(cand)) {
      if (clientDir && cand.startsWith(clientDir + path.sep)) {
        return `client/${path.relative(clientDir, cand).split(path.sep).join("/")}`;
      }
      return "";
    }
  }
  return "";
};

const resolveFontFaces = (clientDir: string | null, family: string, spec: FontSpec) => {
  const out: { family: string; src: string; weight: string; format: string }[] = [];
  if (!spec) return out;

  const pushFile = (fileRef: string, weight?: string) => {
    const trimmed = fileRef.trim();
    if (!trimmed) return;
    if (/^(https?:|data:|blob:)/.test(trimmed)) {
      out.push({ family, src: trimmed, weight: weight ?? "100 900", format: fontFormat(trimmed) });
      return;
    }
    const candidates = path.isAbsolute(trimmed)
      ? [trimmed]
      : clientDir
        ? [path.resolve(clientDir, trimmed), path.resolve(clientDir, "brand", trimmed)]
        : [];
    for (const cand of candidates) {
      if (!fs.existsSync(cand)) continue;
      if (fs.statSync(cand).isDirectory()) {
        for (const entry of fs.readdirSync(cand).sort()) {
          if (/\.(ttf|otf|woff2?)$/i.test(entry)) {
            const full = path.join(cand, entry);
            if (clientDir && full.startsWith(clientDir + path.sep)) {
              const src = `client/${path.relative(clientDir, full).split(path.sep).join("/")}`;
              out.push({ family, src, weight: inferWeightFromName(entry), format: fontFormat(entry) });
            }
          }
        }
        return;
      }
      if (clientDir && cand.startsWith(clientDir + path.sep)) {
        const src = `client/${path.relative(clientDir, cand).split(path.sep).join("/")}`;
        out.push({ family, src, weight: weight ?? "100 900", format: fontFormat(cand) });
        return;
      }
    }
  };

  if (typeof spec === "string") {
    pushFile(spec);
  } else if (Array.isArray(spec)) {
    for (const item of spec) {
      if (typeof item === "string") pushFile(item, inferWeightFromName(item));
    }
  } else if (typeof spec === "object") {
    for (const [k, v] of Object.entries(spec)) {
      if (typeof v === "string") {
        const w = FONT_WEIGHTS[k.toLowerCase()] ?? (/^\d{3}$/.test(k) ? k : "400");
        pushFile(v, w);
      }
    }
  }
  return out;
};

const detectClientDirFromArgv = (studioRoot: string): string | null => {
  for (const arg of process.argv) {
    const m = arg.match(/(?:^|[/\\])clients[/\\]([^/\\]+)[/\\]jobs[/\\]/);
    if (m) {
      return path.resolve(studioRoot, "clients", m[1]);
    }
  }
  return null;
};

// Per-render brand resolution: reads client brand/tokens.json into REMOTION_BRAND_TOKENS
// for this process only (no shared mutable active-brand file).
if (!process.env.REMOTION_BRAND_TOKENS) {
  const engineRoot = process.cwd();
  const studioRoot = path.resolve(engineRoot, "..");
  const clientsRoot = process.env.REEL_CLIENTS_ROOT
    ? path.resolve(process.env.REEL_CLIENTS_ROOT)
    : path.join(studioRoot, "clients");

  const clientDir = process.env.REEL_CLIENT_DIR
    ? path.resolve(process.env.REEL_CLIENT_DIR)
    : process.env.REEL_CLIENT
      ? path.join(clientsRoot, process.env.REEL_CLIENT)
      : detectClientDirFromArgv(studioRoot);

  const tokensPath = process.env.REEL_TOKENS_PATH
    ? path.resolve(process.env.REEL_TOKENS_PATH)
    : clientDir
      ? path.join(clientDir, "brand", "tokens.json")
      : null;

  if (tokensPath && fs.existsSync(tokensPath)) {
    try {
      const raw = JSON.parse(fs.readFileSync(tokensPath, "utf-8"));
      const heading = (raw?.fonts?.heading ?? "").trim() || "Poppins";
      const body = (raw?.fonts?.body ?? "").trim() || "Poppins";
      raw._resolved = {
        fontFaces: [
          ...resolveFontFaces(clientDir, heading, raw?.fonts?.files?.heading),
          ...resolveFontFaces(clientDir, body, raw?.fonts?.files?.body),
        ],
        logoLight: typeof raw?.logo?.light === "string" ? resolveClientFile(clientDir, raw.logo.light) : "",
        logoDark: typeof raw?.logo?.dark === "string" ? resolveClientFile(clientDir, raw.logo.dark) : "",
        hasDefaultFonts: fs.existsSync(path.join(engineRoot, "brand", "typography", "Poppins-Regular.ttf")),
      };
      process.env.REMOTION_BRAND_TOKENS = JSON.stringify(raw);
    } catch {
      // Fall back to Gold Files defaults if tokens.json is invalid
    }
  }
}

// One override (a second call would replace the first):
// - job code and client series live under ../clients/, outside engine/: let bare imports (lucide-react …) resolve
//   from engine/node_modules;
// - for static `remotion bundle`, bake REMOTION_BRAND_TOKENS if present at bundle time.
Config.overrideRspackConfig((config) => {
  const engineModules = path.join(process.cwd(), "node_modules"); // remotion runs from engine/ (reel.py sets cwd)
  const withModules = {
    ...config,
    resolve: { ...config.resolve, modules: [...(config.resolve?.modules ?? ["node_modules"]), engineModules] },
  };
  if (!(process.argv.includes("bundle") && process.env.REMOTION_BRAND_TOKENS)) return withModules;
  const { rspack } = require("@rspack/core");
  return {
    ...withModules,
    plugins: [
      ...(withModules.plugins ?? []),
      new rspack.DefinePlugin({
        __REEL_BRAND_TOKENS__: process.env.REMOTION_BRAND_TOKENS,
      }),
    ],
  };
});
