const fs = require("node:fs");
const Module = require("node:module");

const load = Module._load;
Module._load = function (request, ...rest) {
  const loaded = load.call(this, request, ...rest);
  if (request === "qrcode-terminal" && loaded && typeof loaded.generate === "function" && !loaded.__tidePreviewHook) {
    const generate = loaded.generate;
    loaded.generate = function (url, ...args) {
      const target = process.env.ZEUS_PREVIEW_URL_FILE;
      if (target) fs.writeFileSync(target, String(url));
      return generate.call(this, url, ...args);
    };
    loaded.__tidePreviewHook = true;
  }
  return loaded;
};
