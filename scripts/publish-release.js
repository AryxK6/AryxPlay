#!/usr/bin/env node
// Release publishing helper for ARYX PLAY.
//
// Computes the APK size and SHA-256, then writes releases/latest.json so the
// website download page and the Android update client both serve real metadata.
//
// Usage:
//   node scripts/publish-release.js <apkPath> [--url <apkUrl>] [--notesFile <file>]
//
// This script only updates the local release manifest. It does NOT upload the
// APK or deploy the website — do those steps explicitly.

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const args = process.argv.slice(2);
const apkArg = args.find((a) => !a.startsWith("--"));

function flagValue(name) {
  const i = args.indexOf(name);
  return i !== -1 ? args[i + 1] : undefined;
}

if (!apkArg || !fs.existsSync(apkArg)) {
  console.error("Usage: node scripts/publish-release.js <apkPath> [--url <apkUrl>] [--notesFile <file>]");
  process.exit(1);
}

const manifestPath = path.join(__dirname, "..", "releases", "latest.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

const buf = fs.readFileSync(apkArg);
const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
const size = buf.length;

manifest.apkUrl = flagValue("--url") || manifest.apkUrl;
manifest.apkSize = size;
manifest.sha256 = sha256;

const notesFile = flagValue("--notesFile");
if (notesFile && fs.existsSync(notesFile)) {
  manifest.releaseNotes = fs
    .readFileSync(notesFile, "utf8")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");

console.log("Updated " + manifestPath);
console.log("  versionName: " + manifest.versionName);
console.log("  versionCode: " + manifest.versionCode);
console.log("  size:        " + (size / 1024 / 1024).toFixed(2) + " MB");
console.log("  sha256:      " + sha256);
console.log("  apkUrl:      " + manifest.apkUrl);
console.log("\nNext: upload the APK to the hosting destination, then deploy the website.");
