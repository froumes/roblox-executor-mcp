import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export interface RobloxWindowInfo { pid: number; hwnd: string; title: string }
export interface ScreenshotResult {
  error?: string;
  needsDisambiguation?: boolean;
  windows?: RobloxWindowInfo[];
  imageBase64?: string;
}

function commandExists(command: string): boolean {
  return spawnSync("sh", ["-c", `command -v ${command}`]).status === 0;
}

export function isSupported(): boolean {
  if (process.platform === "win32" || process.platform === "darwin") return true;
  return process.platform === "linux" && commandExists("wmctrl") && commandExists("import");
}

function enumWindows(): RobloxWindowInfo[] {
  const script = "$p=@(Get-Process RobloxPlayerBeta -ErrorAction SilentlyContinue|? MainWindowHandle -ne 0|%{[pscustomobject]@{pid=$_.Id;hwnd=$_.MainWindowHandle.ToString();title=$_.MainWindowTitle}});ConvertTo-Json -Compress -InputObject $p";
  try {
    const raw = execFileSync("powershell", ["-NoProfile", "-NonInteractive", "-Command", script], { encoding: "utf8", timeout: 15_000 }).trim();
    return raw ? JSON.parse(raw) as RobloxWindowInfo[] : [];
  } catch { return []; }
}

function enumMac(): RobloxWindowInfo[] {
  const source = `
import CoreGraphics
import Foundation
let info = CGWindowListCopyWindowInfo([.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID) as? [[String: Any]] ?? []
let rows = info.compactMap { item -> [String: Any]? in
  let owner = item[kCGWindowOwnerName as String] as? String ?? ""
  guard owner.localizedCaseInsensitiveContains("Roblox"), (item[kCGWindowLayer as String] as? Int ?? -1) == 0 else { return nil }
  return ["pid": item[kCGWindowOwnerPID as String] as? Int ?? 0, "hwnd": String(item[kCGWindowNumber as String] as? Int ?? 0), "title": item[kCGWindowName as String] as? String ?? owner]
}
print(String(data: try! JSONSerialization.data(withJSONObject: rows), encoding: .utf8)!)`;
  const file = path.join(os.tmpdir(), `roblox_windows_${Date.now()}.swift`);
  try {
    fs.writeFileSync(file, source);
    return JSON.parse(execFileSync("swift", [file], { encoding: "utf8", timeout: 20_000 }).trim()) as RobloxWindowInfo[];
  } catch (error) {
    console.error("[Screenshot] macOS enumeration failed:", (error as Error).message);
    return [];
  } finally { try { fs.unlinkSync(file); } catch { /* ignore */ } }
}

function enumLinux(): RobloxWindowInfo[] {
  try {
    return execFileSync("wmctrl", ["-lp"], { encoding: "utf8", timeout: 10_000 }).split(/\r?\n/)
      .filter((line) => /roblox/i.test(line)).map((line) => {
        const parts = line.trim().split(/\s+/);
        return { hwnd: parts[0]!, pid: Number(parts[2]) || 0, title: parts.slice(4).join(" ") || "Roblox" };
      });
  } catch { return []; }
}

export function enumRobloxWindows(): RobloxWindowInfo[] {
  if (process.platform === "win32") return enumWindows();
  if (process.platform === "darwin") return enumMac();
  if (process.platform === "linux") return enumLinux();
  return [];
}

function captureWindows(hwnd: string, output: string): void {
  const escaped = output.replace(/'/g, "''");
  const script = `Add-Type -AssemblyName System.Drawing;Add-Type @'\nusing System;using System.Runtime.InteropServices;public class C{[StructLayout(LayoutKind.Sequential)]public struct R{public int L,T,W,H;}[DllImport("user32.dll")]public static extern bool GetWindowRect(IntPtr h,out R r);[DllImport("user32.dll")]public static extern bool PrintWindow(IntPtr h,IntPtr d,uint f);}\n'@;$h=[IntPtr]::new([long]${hwnd});$r=New-Object C+R;[C]::GetWindowRect($h,[ref]$r)|Out-Null;$b=New-Object Drawing.Bitmap(($r.W-$r.L),($r.H-$r.T));$g=[Drawing.Graphics]::FromImage($b);$d=$g.GetHdc();[C]::PrintWindow($h,$d,2)|Out-Null;$g.ReleaseHdc($d);$g.Dispose();$b.Save('${escaped}',[Drawing.Imaging.ImageFormat]::Png);$b.Dispose()`;
  execFileSync("powershell", ["-NoProfile", "-NonInteractive", "-Command", script], { timeout: 20_000 });
}

function capture(hwnd: string): string {
  const output = path.join(os.tmpdir(), `roblox_screenshot_${Date.now()}.png`);
  try {
    if (process.platform === "win32") captureWindows(hwnd, output);
    else if (process.platform === "darwin") execFileSync("screencapture", ["-x", `-l${hwnd}`, output], { timeout: 15_000 });
    else if (process.platform === "linux") execFileSync("import", ["-window", hwnd, output], { timeout: 15_000 });
    else throw new Error(`Unsupported platform: ${process.platform}`);
    return fs.readFileSync(output).toString("base64");
  } finally { try { fs.unlinkSync(output); } catch { /* ignore */ } }
}

export function performScreenshot(pid?: number): ScreenshotResult {
  const windows = enumRobloxWindows();
  if (windows.length === 0) return { error: "No visible Roblox windows found." };
  const targets = pid === undefined ? windows : windows.filter((window) => window.pid === pid);
  if (targets.length === 0) return { error: `No Roblox window found for PID ${pid}.`, windows };
  if (targets.length > 1 && pid === undefined) return { needsDisambiguation: true, windows: targets };
  return { imageBase64: capture(targets[0]!.hwnd) };
}
