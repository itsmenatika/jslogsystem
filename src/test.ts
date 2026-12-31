/*
    BASIC test

    PURPOSE: a quick file for testing purposes. It's not essential for anything
    ESSENTIAL: NO
    DATE OF CREATION: late december of 2026
    WARNINGS: 
    ADDITIONAL INFORMATION: You can even delete it
*/

import { execFile } from "node:child_process";
import { promisify } from "node:util";

const exec = promisify(execFile);

async function benchmark(name: string, command: string, args: string[], options = {}) {
    const start = performance.now();

    try {
        await exec(command, args, {
            windowsHide: true,
            ...options
        });
    } catch {}

    console.log(`${name}: ${(performance.now() - start).toFixed(2)}ms`);
}

await benchmark("Node", process.execPath, ["--version"]);
await benchmark("CMD", "cmd.exe", ["/c", "echo hello"]);
await benchmark("PowerShell", "powershell.exe", ["-NoProfile", "-Command", "echo hello"]);
await benchmark("NPM", "npm.cmd", ["--version"], { shell: true });