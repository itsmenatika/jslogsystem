
import { cmdTableToCommandCompounts, quickCmdWithAliases } from "../tools/commandCreatorTools.js";
import { multiLineConstructor } from "../texttools.js";
import { smartArgs } from "../tools/argsManipulation.js";
import { exists, expectedError, getCwdToShowFromString, isDirectory, move, stat } from "../apis/allApis.js";
import { log, logNode, LogType } from "../log.js";
import { askQuestion } from "../apis/terminal/asker.js";

const commandTable = quickCmdWithAliases("move", {
    usageinfo: "move [<...options>] <...sources> <destination>",
    desc: "move or rename files and directories",
    longdesc: multiLineConstructor(
        "move or rename files and directories",
        "",
        "use -f, --force -> do not prompt before overwriting",
        "use -i, --interactive -> prompt before overwriting",
        "use -n, --no-clobber -> do not overwrite existing files",
        "use -u, --update -> move only when source is newer",
        "use -v, --verbose -> explain what is being done",
        "use -b, --backup -> make a backup before overwriting",
        "use -T, --no-target-directory -> treat destination as a normal file",
        "use -e -> stop immediately if there's an error",
        "use -E -> return true only if every source was moved successfully",
        "",
        "wildcards are not expanded by this command",
        "",
        "NOTE: -- options without arugments are currently not supported"
    ),
    hidden: false,
    changeable: false,
    isAlias: false,
    categories: ["environment", "filesystem", "file"],
    async: true,
    async callback(presArgs: any[]) {
        const args = smartArgs(presArgs, this); // arguments
        const lgnod = new logNode("move", this.logNode); // lognode

        
        // arguments
        const flags = args.dashCombined;
        
        const force = flags.includes("f");
        const interactive = flags.includes("i");
        const noClobber = flags.includes("n");
        const update = flags.includes("u");
        const verbose = flags.includes("v");
        const backup = flags.includes("b");
        const noTargetDirectory = flags.includes("T");

        const stopimd = flags.includes("e");
        const everyone = flags.includes("E");

        const positional = args.argsWithoutArguments;

        if (positional.length < 2) {
            return expectedError("USAGE: move [OPTIONS] <...sources> <destination>");
        }

        if (force && interactive) {
            // GNU mv allows both; the last option wins.
            // Without option-order information, do not guess.
        }

        if (noClobber && (force || interactive)) {
            // GNU mv also allows these combinations; -n prevents overwriting.
        }

        const destination = positional[positional.length - 1];
        const sources = positional.slice(0, -1);

        if (
            typeof destination !== "string" ||
            destination.length === 0 ||
            sources.some((source: any) =>
                typeof source !== "string" || source.length === 0
            )
        ) {
            return expectedError("mv: invalid source or destination");
        }

        let destinationIsDirectory = false;

        try {
            destinationIsDirectory = await isDirectory(this, destination);
        } catch {
            destinationIsDirectory = false;
        }

        if (noTargetDirectory && destinationIsDirectory) {
            return expectedError(
                `cannot overwrite directory '${destination}' with --no-target-directory`
            );
        }

        if (sources.length > 1 && !destinationIsDirectory) {
            return expectedError(
                `target '${destination}' is not a directory`
            );
        }

        let countSuccess = 0;

        for (const source of sources) {
            try {
                let target = destination;

                if (destinationIsDirectory) {
                    const filename = source
                        .replace(/\/+$/, "")
                        .split("/")
                        .pop();

                    if (!filename) {
                        throw new Error("invalid source path");
                    }

                    target = destination.replace(/\/+$/, "") + "/" + filename;
                }

                if (source === target) {
                    return expectedError("source and destination are the same");
                }

                let targetExists = false;

                try {
                    targetExists = await exists(this, target);
                } catch (error: any) {
                    if (error?.code !== "ENOENT")  return expectedError("EONET FOR " + target);              }
 
                if (targetExists) {
                    if (noClobber) {
                        if (verbose) {
                            await log(
                                LogType.INFO,
                                `not overwriting '${target}'`,
                                lgnod,
                                this
                            );
                        }

                        // GNU mv -n skips the item without treating it as an error.
                        countSuccess++;
                        continue;
                    }

                    if (interactive && !force) {
                        // throw new Error(
                        //     `cannot overwrite '${target}': interactive confirmation requires terminal input support`
                        // );

                        const answer = await askQuestion(
                            this,
                            `mv: overwrite '${target}'? `
                        );

                        if (!/^y(es)?$/i.test(answer.trim())) {
                            if (verbose) {
                                await log(
                                    LogType.INFO,
                                    `not overwriting '${target}'`,
                                    lgnod,
                                    this
                                );
                            }

                            countSuccess++;
                            continue;
                        }
                    }

                    if (update) {
                        const sourceStat = await stat(this, source);
                        const targetStat = await stat(this, target);

                        if (sourceStat.mtimeMs <= targetStat.mtimeMs) {
                            if (verbose) {
                                await log(
                                    LogType.INFO,
                                    `not replacing '${target}'`,
                                    lgnod,
                                    this
                                );
                            }

                            countSuccess++;
                            continue;
                        }
                    }
                }

                await move(this, source, target, {
                    force: force || (!interactive && !noClobber),
                    backup
                });

                countSuccess++;

                if (verbose) {
                    await log(
                        LogType.SUCCESS,
                        `moved '${getCwdToShowFromString(this, source)}' to '${getCwdToShowFromString(this, target)}'`,
                        lgnod,
                        this
                    );
                }
            } catch (error) {
                await log(
                    LogType.ERROR,
                    `cannot move '${source}' to '${destination}'`,
                    lgnod,
                    this
                );

                if (stopimd) return false;
            }
        }

        if (verbose && sources.length > 1) {
            await log(
                LogType.INFO,
                `moved ${countSuccess} of ${sources.length} items`,
                lgnod,
                this
            );
        }

        return everyone
            ? countSuccess === sources.length
            : countSuccess > 0;
    }
}, ["mv"]);

const compounds = cmdTableToCommandCompounts(commandTable);

export { commandTable, compounds };
