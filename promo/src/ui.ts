import { continueRender, delayRender, staticFile } from "remotion";
export const YELLOW = "#F5C21A";
export const INK = "#22262B";
export const WHITE = "#FFFFFF";
export const FONT = "Montserrat, sans-serif";

const faces: [string, string][] = [
  ["montserrat-cyrillic-900-normal", "900"],
  ["montserrat-latin-900-normal", "900"],
  ["montserrat-cyrillic-700-normal", "700"],
  ["montserrat-latin-700-normal", "700"],
];
if (typeof document !== "undefined") {
  const h = delayRender("fonts");
  Promise.all(
    faces.map(([file, weight]) => {
      const ff = new FontFace("Montserrat", `url(${staticFile(`fonts/${file}.woff2`)}) format("woff2")`, { weight });
      document.fonts.add(ff);
      return ff.load();
    })
  ).then(() => continueRender(h), () => continueRender(h));
}
