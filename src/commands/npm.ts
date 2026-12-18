
import { expectedError } from "../apis/allApis.js";
import { multiLineConstructor } from "../texttools.js";
import { smartArgs } from "../tools/argsManipulation.js";
import {
    cmdTableToCommandCompounts,
    quickCmdWithAliases
} from "../tools/commandCreatorTools.js";

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const isWindows = process.platform === "win32";

/**
 * Resolve npm CLI without using npm.cmd or cmd.exe.
 */
function resolveNpmCli(): string {
    const candidates = [
        process.env.NPM_CLI_JS,
        process.env.npm_execpath,
        path.join(
            path.dirname(process.execPath),
            "node_modules",
            "npm",
            "bin",
            "npm-cli.js"
        )
    ].filter((value): value is string => Boolean(value));

    const cli = candidates.find(
        candidate =>
            candidate.toLowerCase().endsWith(".js") &&
            existsSync(candidate)
    );

    if (!cli) {
        throw new Error(
            "Cannot locate npm-cli.js. Set NPM_CLI_JS to its full path."
        );
    }

    return cli;
}

const npmCli = isWindows ? resolveNpmCli() : undefined;

/**
 * Execute npm with shell:false.
 */
function runNpm(
    args: string[],
    cwd: string
): Promise<string | undefined> {
    return new Promise((resolve, reject) => {
        let child;

        try {
            child = spawn(
                isWindows ? process.execPath : "npm",
                isWindows
                    ? [npmCli!, ...args]
                    : args,
                {
                    cwd,
                    windowsHide: true,
                    shell: false,
                    stdio: ["ignore", "pipe", "pipe"]
                }
            );
        } catch (error) {
            reject(error);
            return;
        }

        let stdout = "";
        let stderr = "";
        let outputSize = 0;
        let settled = false;

        const maxBuffer = 50 * 1024 * 1024;

        const fail = (error: Error) => {
            if (settled) return;

            settled = true;
            child.kill();
            reject(error);
        };

        child.stdout.setEncoding("utf8");
        child.stderr.setEncoding("utf8");

        child.stdout.on("data", (data: string) => {
            outputSize += Buffer.byteLength(data);

            if (outputSize > maxBuffer) {
                fail(new Error("npm output exceeded maximum buffer size"));
                return;
            }

            stdout += data;
        });

        child.stderr.on("data", (data: string) => {
            outputSize += Buffer.byteLength(data);

            if (outputSize > maxBuffer) {
                fail(new Error("npm output exceeded maximum buffer size"));
                return;
            }

            stderr += data;
        });

        child.on("error", error => {
            if (settled) return;

            settled = true;
            reject(error);
        });

        child.on("close", code => {
            if (settled) return;

            settled = true;

            if (code !== 0) {
                reject(
                    new Error(
                        [
                            `npm failed (exit code: ${code ?? "unknown"})`,
                            stderr || stdout
                        ].join("\n")
                    )
                );
                return;
            }

            resolve(stdout || stderr || undefined);
        });
    });
}

const aliases: Record<string, string> = {
    i: "install",
    add: "install",
    in: "install",
    un: "uninstall",
    remove: "uninstall",
    rm: "uninstall",

    ls: "list",
    ll: "list",
    la: "list",

    up: "update",
    outdated: "outdated",

    v: "version",
    ver: "version",

    r: "run",

    c: "config",

    t: "test",
    tst: "test",

    start: "run",
    stop: "run",

    find: "search",
    show: "view",

    fund: "fund",
    dedupe: "dedupe"
};

const allowedOperations = [
    // Installation and dependencies
    "install",
    "ci",
    "uninstall",
    "update",
    "dedupe",
    "prune",
    "rebuild",
    "link",
    "unlink",

    // Information
    "list",
    "ls",
    "outdated",
    "view",
    "info",
    "search",
    "explain",
    "query",
    "pkg",
    "prefix",
    "root",
    "version",
    "help",

    // Scripts
    "run",
    "exec",
    "init",
    "test",
    "start",
    "stop",
    "restart",

    // Security
    "audit",
    "fund",

    // Configuration
    "config",
    "cache",
    "doctor",

    // Publishing
    "pack",
    "publish",
    "unpublish",
    "deprecate",
    "dist-tag",
    "owner",
    "access",
    "profile",
    "token",

    // Registry
    "ping",
    "whoami",
    "login",
    "logout",

    // Workspaces
    "workspace",
    "workspaces",

    // Additional tools
    "shrinkwrap",
    "hook",
    "completion",
    "set-script"
];

const commandDescriptions = [
    "AVAILABLE NPM OPERATIONS",
    "",
    "DEPENDENCY MANAGEMENT:",
    "install <packages...> - install dependencies",
    "ci - clean installation from package-lock.json",
    "uninstall <packages...> - remove dependencies",
    "update [packages...] - update dependencies",
    "dedupe - remove duplicated dependency versions",
    "prune - remove extraneous packages",
    "rebuild [packages...] - rebuild native modules",
    "link [package] - link a local package",
    "unlink [package] - unlink a package",
    "",
    "PACKAGE INFORMATION:",
    "list [packages...] - list installed packages",
    "outdated - show outdated packages",
    "view <package> [field] - inspect registry package metadata",
    "info <package> - display package information",
    "search <query> - search the npm registry",
    "explain <package> - explain dependency installation",
    "query <selector> - query installed dependencies",
    "pkg get <property> - read package.json properties",
    "pkg set <property>=<value> - change package.json properties",
    "prefix - show npm installation prefix",
    "root - show node_modules location",
    "version - display npm and Node versions",
    "help [command] - display npm documentation",
    "",
    "SCRIPTS AND EXECUTION:",
    "run <script> - execute package.json script",
    "exec <command> - execute a package binary",
    "init - create package.json",
    "test - run the test script",
    "start - run the start script",
    "stop - run the stop script",
    "restart - run the restart script",
    "",
    "SECURITY:",
    "audit - check dependencies for vulnerabilities",
    "audit fix - attempt automatic vulnerability fixes",
    "fund - display package funding information",
    "",
    "CONFIGURATION:",
    "config get <key> - read configuration",
    "config set <key> <value> - change configuration",
    "config delete <key> - remove configuration",
    "cache verify - verify npm cache",
    "cache clean --force - clear npm cache",
    "doctor - diagnose npm installation",
    "",
    "PUBLISHING:",
    "pack - create a package tarball",
    "publish - publish a package",
    "unpublish <package> - unpublish a package",
    "deprecate <package> <message> - deprecate a package",
    "dist-tag <command> - manage distribution tags",
    "owner <command> - manage package owners",
    "access <command> - manage package access",
    "profile <command> - manage npm profile",
    "token <command> - manage authentication tokens",
    "",
    "REGISTRY:",
    "ping - check registry connectivity",
    "whoami - display authenticated username",
    "login - authenticate with npm",
    "logout - log out of npm",
    "",
    "WORKSPACES:",
    "workspace <name> <command> - execute command in a workspace",
    "workspaces <command> - manage all workspaces",
    "",
    "OTHER:",
    "shrinkwrap - create npm-shrinkwrap.json",
    "completion - generate shell completion scripts",
    "hook <command> - manage registry hooks",
    "set-script <name> <command> - configure a package script",
    "",
    "EXAMPLES:",
    "npm install axios",
    "npm ci",
    "npm update",
    "npm audit fix",
    "npm outdated",
    "npm explain typescript",
    "npm view axios version",
    "npm run dev",
    "npm exec tsc -- --version",
    "npm config get registry",
    "npm cache verify",
    "npm workspace frontend run dev",
    "npm pack",
    "",
    "Windows, Linux and macOS supported.",
    "Asynchronous, shell-free execution."
];

const commandTable = quickCmdWithAliases("npm", {
    usageinfo: "npm <operation> [arguments]",
    desc: "handles npm packages and commands",

    longdesc: multiLineConstructor(
        "executes npm operations in the current working directory",
        "",
        ...commandDescriptions
    ),

    hidden: false,
    changeable: false,
    isAlias: false,
    async: true,
    categories: ["development", "package-management", "unsafe", "shell"],

    async callback(preArgs: any[]): Promise<any> {
        const args = smartArgs(preArgs, this);
        const npmArgs = args.argsWithoutArguments;

        if (npmArgs.length === 0) {
            return expectedError(
                "USAGE: npm <operation> [arguments]"
            );
        }

        const operation = String(npmArgs[0]);

        const normalizedOperation =
            aliases[operation] ?? operation;

        if (!allowedOperations.includes(normalizedOperation)) {
            return expectedError(
                `Unknown npm operation: ${operation}\nRun npm help to see available operations.`
            );
        }

        const operationArgs = npmArgs
            .slice(1)
            .map(String);

        try {
            return await runNpm(
                [normalizedOperation, ...operationArgs],
                this.cwd
            );
        } catch (err: any) {
            return expectedError(err.message);
        }
    }
}, ["nodepackage"]);

const compounds = cmdTableToCommandCompounts(commandTable);

export { commandTable, compounds };