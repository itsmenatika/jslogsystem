import { cmdTableToCommandCompounts, quickCmdWithAliases } from "../tools/commandCreatorTools.js";
import { multiLineConstructor } from "../texttools.js";
import { smartArgs } from "../tools/argsManipulation.js";
import { expectedError, getCwdToShowFromString, touch } from "../apis/allApis.js";
import { log, logNode, LogType } from "../log.js";

const commandTable = quickCmdWithAliases("touch", {
    usageinfo: "touch [OPTIONS] <...files>",
    desc: "create files or update file timestamps",
    longdesc: multiLineConstructor(
        "create files or update file timestamps",
        "",
        "use -a, --time=atime -> update access time",
        "use -m, --time=mtime -> update modification time",
        "use -c, --no-create -> do not create missing files",
        "use -f -> ignored (BSD compatibility)",
        "use -h, --no-dereference -> affect symbolic links",
        "use -r FILE, --reference=FILE -> copy timestamps from another file",
        "use -d STRING, --date=STRING -> set timestamps using a date string",
        "use -t STAMP -> set timestamps using [[CC]YY]MMDDhhmm[.ss]",
        "use -v -> display successful operations",
        "use -e -> stop immediately after an error (custom extension)",
        "use -E -> fail if any file operation fails (custom extension)",
        "",
        "NOTE: -- parameters without arguments are currently not supported"
    ),
    hidden: false,
    changeable: false,
    isAlias: false,
    categories: ["environment", "filesystem", "file"],
    async: true,

    async callback(presArgs: any[]) {
        const args = smartArgs(presArgs, this);
        const lgnod = new logNode("touch", this.logNode);

        const dd = args.argsWithDoubleDash ?? {};
        const flags = new Set((args.dashCombined ?? "").split("").filter(Boolean));
        const dashed = args.dashed ?? args.argsWithDash ?? [];

        const knownDoubleDash = new Set([
            "access",
            "modification",
            "no-create",
            "no-dereference",
            "reference",
            "date",
            "time",
            "help",
            "version",
        ]);
        for (const key of Object.keys(dd)) {
            if (!knownDoubleDash.has(key)) {
                return expectedError(`unknown option '--${key}'`);
            }
        }

        if (dd.help) {
            return "Usage: touch [OPTION]... FILE...\nUse touch --help to see available options.";
        }

        if (dd.version) {
            return "touch (custom implementation)";
        }

        const knownShort = new Set(["a", "m", "c", "f", "h", "v", "e", "E", "r", "d", "t"]);
        for (const f of flags) {
            if (!knownShort.has(f)) {
                return expectedError(`unknown option '-${f}'`);
            }
        }

        const options: {
            access?: boolean;
            modification?: boolean;
            noCreate?: boolean;
            noDereference?: boolean;
            reference?: string;
            date?: string;
            timestamp?: string;
        } = {};

        if (flags.has("a") || dd.access) options.access = true;
        if (flags.has("m") || dd.modification) options.modification = true;
        if (flags.has("c") || dd["no-create"]) options.noCreate = true;
        if (flags.has("h") || dd["no-dereference"]) options.noDereference = true;

        if ("time" in dd) {
            const t = dd.time;
            if (["atime", "access", "use", "a"].includes(t)) options.access = true;
            else if (["mtime", "modify", "modification", "m"].includes(t)) options.modification = true;
            else return expectedError(`invalid time value '${t}'`);
        }

        const shortVal = (flag: "r" | "d" | "t"): string | undefined => {
            const attached = dashed.find((x) => typeof x === "string" && x.startsWith(`-${flag}`) && x.length > 2);
            if (attached) return attached.slice(2).replace(/^=/, "");
            if (!flags.has(flag)) return undefined;
            const i = args.args.indexOf(`-${flag}`);
            return i !== -1 ? args.args[i + 1] : undefined;
        };

        options.reference = typeof dd.reference === "string" ? dd.reference : shortVal("r");
        options.date = typeof dd.date === "string" ? dd.date : shortVal("d");
        options.timestamp = shortVal("t");

        if (flags.has("r") && !options.reference) return expectedError("option '-r' requires an argument");
        if (flags.has("d") && !options.date) return expectedError("option '-d' requires an argument");
        if (flags.has("t") && !options.timestamp) return expectedError("option '-t' requires an argument");

        const verbose = flags.has("v");
        const stopimd = flags.has("e");
        const everyone = flags.has("E");

        const consumed = new Set([options.reference, options.date, options.timestamp].filter(Boolean));
        const files = (args.argsWithoutDash ?? []).filter(
            (f): f is string => typeof f === "string" && f.length > 0 && !consumed.has(f)
        );

        if (files.length === 0) {
            return expectedError("USAGE: touch [OPTIONS] <...files>");
        }

        let count = 0;
        let countSuccess = 0;

        for (const file of files) {
            count++;
            try {
                await touch(this, file, options);
                countSuccess++;
                if (verbose) {
                    await log(
                        LogType.SUCCESS,
                        `updated timestamps of '${getCwdToShowFromString(this, file)}'`,
                        lgnod,
                        this
                    );
                }
            } catch (error: any) {
                await log(
                    LogType.ERROR,
                    `unable to touch '${file}': ${error?.message ?? error}`,
                    lgnod,
                    this
                );
                if (stopimd) return false;
            }
        }

        if (verbose && count > 1) {
            await log(LogType.INFO, `processed ${countSuccess} files of ${count}`, lgnod, this);
        }

        if (everyone && countSuccess !== count) return false;
        return true;
    }
}, []);

const compounds = cmdTableToCommandCompounts(commandTable);

export { commandTable, compounds };