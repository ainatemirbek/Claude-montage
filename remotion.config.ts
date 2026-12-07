import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setCodec("h264");
Config.setCrf(18);
Config.setPixelFormat("yuv420p");
Config.setAudioCodec("aac");
Config.setOverwriteOutput(true);
// Use the pre-installed headless Chromium when present (no download needed).
const preinstalled = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  if (require("fs").existsSync(preinstalled)) Config.setBrowserExecutable(preinstalled);
} catch {}
