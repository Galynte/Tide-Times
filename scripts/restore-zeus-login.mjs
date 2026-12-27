import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const loginPath = join(homedir(), ".zepp", ".zeus");

function mask(value) {
  if (process.env.GITHUB_ACTIONS === "true" && value) {
    process.stdout.write(`::add-mask::${value}\n`);
  }
}

function decodeSecret(value) {
  return decodeURIComponent(String(value || "").trim());
}

function writeLoginFile(contents) {
  mkdirSync(join(homedir(), ".zepp"), { recursive: true });
  const text = contents.endsWith("\n") ? contents : `${contents}\n`;
  writeFileSync(loginPath, text, { mode: 0o600 });
  chmodSync(loginPath, 0o600);
}

function restoreFromConfig(encoded) {
  const decoded = Buffer.from(encoded.trim(), "base64").toString("utf8");
  if (!decoded.includes("____user_zepp_com__token=")) {
    throw new Error("ZEUS_CONFIG is not a Zeus login file. Encode ~/.zepp/.zeus after zeus login.");
  }
  writeLoginFile(decoded);
  const tokenLine = decoded.split("\n").find((line) => line.startsWith("____user_zepp_com__token="));
  if (tokenLine) mask(tokenLine.slice("____user_zepp_com__token=".length).replace(/^"|"$/g, ""));
}

function restoreFromParts(token, userid, cname) {
  let existing = "";
  try {
    existing = readFileSync(loginPath, "utf8");
  } catch (error) {
    existing = "";
  }
  const kept = existing
    .split("\n")
    .filter((line) => line && !line.startsWith("____user_zepp_com__token=") && !line.startsWith("____user_zepp_com__userid=") && !line.startsWith("____user_zepp_com__cname="));
  kept.push(`____user_zepp_com__token=${JSON.stringify(token)}`);
  kept.push(`____user_zepp_com__userid=${JSON.stringify(userid)}`);
  kept.push(`____user_zepp_com__cname=${JSON.stringify(cname)}`);
  writeLoginFile(kept.join("\n"));
  mask(token);
  mask(userid);
}

const config = process.env.ZEUS_CONFIG || "";
const token = decodeSecret(process.env.ZEPP_APPTOKEN);
const userid = decodeSecret(process.env.ZEPP_USERID);
const cname = decodeSecret(process.env.ZEPP_CNAME);

if (config.trim()) {
  restoreFromConfig(config);
} else if (token && userid && cname) {
  restoreFromParts(token, userid, cname);
} else {
  console.error("Missing Zepp login secret. Set ZEUS_CONFIG, or ZEPP_APPTOKEN, ZEPP_USERID, and ZEPP_CNAME.");
  process.exit(2);
}

console.log("Restored the Zepp login for this job.");
