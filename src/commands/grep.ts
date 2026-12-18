import {
    commandContext,
    expectedError,
    explicitUndefined,
    isAccessPossible,
    readdir,
    readFile,
    stat
} from "../apis/allApis.js";

import {
    cmdTableToCommandCompounts,
    quickCmdWithAliases
} from "../tools/commandCreatorTools.js";

import {
    smartArgs,
    type smartArgumentList
} from "../tools/argsManipulation.js";
import { multiLineConstructor } from "../texttools.js";

type PathTarget = string | string[];

interface GrepOptions{
    ignoreCase: boolean;
    lineNumber: boolean;
    invert: boolean;
    countLines: boolean;
    countOccurrences: boolean;
    filesOnly: boolean;
    showFilename: boolean;
    wholeWord: boolean;
    fixedString: boolean;
    asObject: boolean;
    recursive: boolean;
    exact: boolean;
    blankAfter: boolean;
    afterContext: number;
    beforeContext: number;
    maxCount?: number;
    onlyMatching: boolean;
    fromLine?: number;
    toLine?: number;
    trim: boolean;
    contextGroupSeparator: boolean;
    passedAsFiles: boolean;
    providedAsInput: boolean;
}

interface GrepMatchRecord {
    line: string;
    number: number;
    startChar?: number;
    endChar?: number;
    occurrences: number;
    matchedSubstrings: string[];
    isContext?: boolean;
    groupSeparatorBefore?: boolean;
}

interface GrepOutputObject {
    file?: string;
    line?: string;
    lineNumber?: number;
    startChar?: number;
    endChar?: number;
    matchedSubstrings?: string[];
    isContext?: boolean;
    groupSeparator?: string;
    lineCount?: number;
    occurrences?: number;
}

function toStringArray(value: unknown): string[] {
    if (Array.isArray(value)) {
        return value.filter((item): item is string => typeof item === "string");
    }
    if (typeof value === "string") {
        return [value];
    }
    return [];
}

function parseNonNegativeInt(value: unknown): number | undefined {
    if (typeof value === "number" && Number.isInteger(value) && value >= 0) {
        return value;
    }
    if (typeof value === "string" && /^\d+$/.test(value.trim())) {
        const parsed = Number.parseInt(value.trim(), 10);
        return Number.isSafeInteger(parsed) ? parsed : undefined;
    }
    return undefined;
}

function parseOptions(parsed: smartArgumentList): GrepOptions {
    const options: GrepOptions = {
        ignoreCase: false,
        lineNumber: false,
        invert: false,
        countLines: false,
        countOccurrences: false,
        filesOnly: false,
        showFilename: false,
        wholeWord: false,
        fixedString: false,
        asObject: false,
        recursive: false,
        exact: false,
        blankAfter: false,
        afterContext: 0,
        beforeContext: 0,
        maxCount: undefined,
        onlyMatching: false,
        fromLine: undefined,
        toLine: undefined,
        trim: false,
        contextGroupSeparator: false,
        passedAsFiles: false,
        providedAsInput: false
    };

    for (const group of parsed.argsWithDash) {
        for (const char of String(group)) {
            switch (char) {
                case "i":
                    options.ignoreCase = true;
                    break;
                case "n":
                    options.lineNumber = true;
                    break;
                case "v":
                    options.invert = true;
                    break;
                case "c":
                    options.countLines = true;
                    break;
                case "C":
                    options.countOccurrences = true;
                    break;
                case "l":
                    options.filesOnly = true;
                    break;
                case "h":
                    options.showFilename = true;
                    break;
                case "w":
                    options.wholeWord = true;
                    break;
                case "F":
                    options.fixedString = true;
                    break;
                case "o":
                    options.asObject = true;
                    break;
                case "r":
                    options.recursive = true;
                    break;
                case "e":
                    options.exact = true;
                    break;
                case "Z":
                    options.blankAfter = true;
                    break;
                case "M":
                    options.onlyMatching = true;
                    break;
                case "t":
                    options.trim = true;
                    break;
                case "G":
                    options.contextGroupSeparator = true;
                    break;
                case "P":
                    options.passedAsFiles = true;
                    break;
                case "I":
                    options.providedAsInput = true;
                    break;
            }
        }
    }

    const doubleDash = parsed.argsWithDoubleDash as Record<string, unknown>;
    // if ("ignore-case" in doubleDash) options.ignoreCase = true;
    // if ("line-number" in doubleDash) options.lineNumber = true;
    // if ("invert-match" in doubleDash) options.invert = true;
    // if ("count" in doubleDash) options.countLines = true;
    // if ("count-occurrences" in doubleDash || "occurrences" in doubleDash) {
    //     options.countOccurrences = true;
    // }
    // if ("files-with-matches" in doubleDash) options.filesOnly = true;
    // if ("filename" in doubleDash || "with-filename" in doubleDash) {
    //     options.showFilename = true;
    // }
    // if ("word-regexp" in doubleDash) options.wholeWord = true;
    // if ("fixed-strings" in doubleDash) options.fixedString = true;
    // if ("object" in doubleDash) options.asObject = true;
    // if ("recursive" in doubleDash) options.recursive = true;
    // if ("exact" in doubleDash) options.exact = true;
    // if ("blank-after" in doubleDash) options.blankAfter = true;
    // if ("only-matching" in doubleDash) options.onlyMatching = true;
    // if ("trim" in doubleDash) options.trim = true;
    // if ("context-group-separator" in doubleDash) {
        // options.contextGroupSeparator = true;
    // }
    // if ("passed-as-files" in doubleDash) options.passedAsFiles = true;
    // if ("provided-as-input" in doubleDash) options.providedAsInput = true;
    

    const contextBoth = parseNonNegativeInt(doubleDash["context"]);
    if (contextBoth !== undefined) {
        options.beforeContext = contextBoth;
        options.afterContext = contextBoth;
    }

    const beforeCtx = parseNonNegativeInt(doubleDash["before-context"]);
    if (beforeCtx !== undefined) {
        options.beforeContext = beforeCtx;
    }

    const afterCtx = parseNonNegativeInt(doubleDash["after-context"]);
    if (afterCtx !== undefined) {
        options.afterContext = afterCtx;
    }

    const maxCnt = parseNonNegativeInt(doubleDash["max-count"]);
    if (maxCnt !== undefined) {
        options.maxCount = maxCnt;
    }

    const fromLn = parseNonNegativeInt(doubleDash["from-line"]);
    if (fromLn !== undefined && fromLn >= 1) {
        options.fromLine = fromLn;
    }

    const toLn = parseNonNegativeInt(doubleDash["to-line"]);
    if (toLn !== undefined && toLn >= 1) {
        options.toLine = toLn;
    }

    return options;
}

function getPositionals(parsed: smartArgumentList): string[] {
    const positionals = parsed.argsWithoutDash.map(String);
    if (
        positionals.length > 0 &&
        (positionals[0] === "grep" || positionals[0] === "fgrep") &&
        parsed.orginal[0] === positionals[0]
    ) {
        return positionals.slice(1);
    }
    return positionals;
}

function extractPassedPathList(passedStrings: string[]): string[] {
    const paths: string[] = [];
    for (const entry of passedStrings) {
        for (const line of entry.split(/\r?\n/)) {
            const trimmed = line.trim();
            if (trimmed.length > 0) {
                paths.push(trimmed);
            }
        }
    }
    return paths;
}

function createPattern(
    pattern: string,
    options: GrepOptions,
    global = false
): RegExp {
    const sourcePattern = options.fixedString
        ? pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        : pattern;

    const source = options.wholeWord
        ? `\\b(?:${sourcePattern})\\b`
        : sourcePattern;

    const flags = `${options.ignoreCase ? "i" : ""}${global ? "g" : ""}`;
    return new RegExp(source, flags);
}

function findLineOccurrences(
    line: string,
    patternText: string,
    options: GrepOptions
): {
    count: number;
    firstStart?: number;
    firstEnd?: number;
    substrings: string[];
} {
    const matcher = createPattern(patternText, options, true);
    let count = 0;
    let firstStart: number | undefined;
    let firstEnd: number | undefined;
    const substrings: string[] = [];

    for (const match of line.matchAll(matcher)) {
        const matchedText = match[0] ?? "";
        const start = match.index ?? 0;
        const end = start + matchedText.length;

        if (firstStart === undefined) {
            firstStart = start;
            firstEnd = end;
        }
        substrings.push(matchedText);
        count += 1;

        if (matchedText.length === 0) {
            matcher.lastIndex += 1;
        }
    }

    return { count, firstStart, firstEnd, substrings };
}

function applyTrim(text: string, options: GrepOptions): string {
    return options.trim ? text.trim() : text;
}

function getMatchingLines(
    content: string,
    patternText: string,
    testPattern: RegExp,
    options: GrepOptions
): GrepMatchRecord[] {
    const lines = content.split(/\r?\n/);
    const matchedIndices = new Set<number>();
    const matchInfoByIndex = new Map<number, GrepMatchRecord>();

    for (let index = 0; index < lines.length; index++) {
        const lineNumber = index + 1;
        if (options.fromLine !== undefined && lineNumber < options.fromLine) {
            continue;
        }
        if (options.toLine !== undefined && lineNumber > options.toLine) {
            continue;
        }

        const rawLine = lines[index];
        testPattern.lastIndex = 0;
        const matched = testPattern.test(rawLine);
        const keep = options.invert ? !matched : matched;

        if (!keep) {
            continue;
        }

        if (options.maxCount !== undefined && matchedIndices.size >= options.maxCount) {
            break;
        }

        const occ = findLineOccurrences(rawLine, patternText, options);
        const displayLine = applyTrim(rawLine, options);
        const trimmedSubstrings = occ.substrings.map((s) => applyTrim(s, options));

        matchedIndices.add(index);
        matchInfoByIndex.set(index, {
            line: displayLine,
            number: lineNumber,
            startChar: occ.firstStart,
            endChar: occ.firstEnd,
            occurrences: matched ? Math.max(1, occ.count) : 0,
            matchedSubstrings: trimmedSubstrings,
            isContext: false
        });
    }

    if (options.beforeContext <= 0 && options.afterContext <= 0) {
        return Array.from(matchInfoByIndex.values());
    }

    const includedIndices = new Set<number>();
    for (const idx of matchedIndices) {
        const start = Math.max(0, idx - options.beforeContext);
        const end = Math.min(lines.length - 1, idx + options.afterContext);
        for (let i = start; i <= end; i++) {
            const ln = i + 1;
            if (options.fromLine !== undefined && ln < options.fromLine) continue;
            if (options.toLine !== undefined && ln > options.toLine) continue;
            includedIndices.add(i);
        }
    }

    const orderedIndices = Array.from(includedIndices).sort((a, b) => a - b);
    const records: GrepMatchRecord[] = [];
    let previousIdx: number | undefined;

    for (const idx of orderedIndices) {
        const needsSeparator =
            options.contextGroupSeparator &&
            previousIdx !== undefined &&
            idx > previousIdx + 1;

        const existing = matchInfoByIndex.get(idx);
        if (existing) {
            records.push({
                ...existing,
                groupSeparatorBefore: needsSeparator
            });
        } else {
            records.push({
                line: applyTrim(lines[idx], options),
                number: idx + 1,
                occurrences: 0,
                matchedSubstrings: [],
                isContext: true,
                groupSeparatorBefore: needsSeparator
            });
        }

        previousIdx = idx;
    }

    return records;
}

function getLineContentForDisplay(match: GrepMatchRecord, options: GrepOptions): string {
    if (options.onlyMatching && !match.isContext) {
        return match.matchedSubstrings.join(", ");
    }
    return match.line;
}

function buildEntryPrefix(
    match: GrepMatchRecord,
    options: GrepOptions,
    fileName: string | undefined,
    showFilename: boolean
): string {
    let prefix = "";

    if (options.lineNumber) {
        prefix += String(match.number);
    }

    if (showFilename && fileName !== undefined) {
        prefix += options.lineNumber ? `@${fileName}` : fileName;
    }

    if (
        options.exact &&
        !match.isContext &&
        match.startChar !== undefined &&
        match.endChar !== undefined
    ) {
        prefix += `(${match.startChar}:${match.endChar})`;
    }

    const sep = match.isContext ? "-" : ":";
    return prefix.length > 0 ? `${prefix}${sep}` : "";
}

function formatTextMatches(
    matches: GrepMatchRecord[],
    options: GrepOptions,
    fileName: string | undefined,
    showFilename: boolean
): string[] {
    if (matches.length === 0) {
        return [];
    }

    if (options.filesOnly) {
        return fileName !== undefined ? [fileName] : [];
    }

    const lines: string[] = [];

    for (const match of matches) {
        if (match.groupSeparatorBefore) {
            lines.push("--");
        }
        const prefix = buildEntryPrefix(match, options, fileName, showFilename);
        const body = getLineContentForDisplay(match, options);
        lines.push(`${prefix}${body}`);
    }

    const totalOccurrences = matches.reduce((sum, m) => sum + m.occurrences, 0);
    const matchedLineCount = matches.filter((m) => !m.isContext).length;
    const summaryParts: string[] = [];

    if (options.countLines) {
        summaryParts.push(`lines=${matchedLineCount}`);
    }
    if (options.countOccurrences) {
        summaryParts.push(`occurrences=${totalOccurrences}`);
    }

    if (summaryParts.length > 0) {
        const label =
            showFilename && fileName !== undefined
                ? `${fileName} (${summaryParts.join(", ")})`
                : `[${summaryParts.join(", ")}]`;
        lines.push(label);
    }

    return lines;
}

function formatObjectMatches(
    matches: GrepMatchRecord[],
    options: GrepOptions,
    fileName: string | undefined,
    showFilename: boolean
): GrepOutputObject[] {
    if (matches.length === 0) {
        return [];
    }

    if (options.filesOnly) {
        return [showFilename && fileName !== undefined ? { file: fileName } : {}];
    }

    const totalOccurrences = matches.reduce((sum, m) => sum + m.occurrences, 0);
    const matchedLineCount = matches.filter((m) => !m.isContext).length;
    const rows: GrepOutputObject[] = [];

    for (const match of matches) {
        if (match.groupSeparatorBefore) {
            const sepObj: GrepOutputObject = { groupSeparator: "--" };
            if (showFilename && fileName !== undefined) {
                sepObj.file = fileName;
            }
            rows.push(sepObj);
        }

        const entry: GrepOutputObject = {
            line: getLineContentForDisplay(match, options)
        };

        if (showFilename && fileName !== undefined) {
            entry.file = fileName;
        }

        if (options.lineNumber) {
            entry.lineNumber = match.number;
        }

        if (options.onlyMatching && !match.isContext) {
            entry.matchedSubstrings = match.matchedSubstrings;
        }

        if (
            options.exact &&
            !match.isContext &&
            match.startChar !== undefined &&
            match.endChar !== undefined
        ) {
            entry.startChar = match.startChar;
            entry.endChar = match.endChar;
        }

        if (match.isContext) {
            entry.isContext = true;
        }

        rows.push(entry);
    }

    if (options.countLines || options.countOccurrences) {
        const summary: GrepOutputObject = {};
        if (showFilename && fileName !== undefined) {
            summary.file = fileName;
        }
        if (options.countLines) {
            summary.lineCount = matchedLineCount;
        }
        if (options.countOccurrences) {
            summary.occurrences = totalOccurrences;
        }
        rows.push(summary);
    }

    return rows;
}

async function readFileAsUtf8(
    context: commandContext,
    target: PathTarget
): Promise<string> {
    const raw: unknown = await readFile(context.sessionName, target, "utf8");
    if (typeof raw === "string") {
        return raw;
    }
    if (typeof raw === "object" && raw !== null && ArrayBuffer.isView(raw)) {
        return Buffer.from(raw.buffer, raw.byteOffset, raw.byteLength).toString("utf8");
    }
    return raw == null ? "" : String(raw);
}

function joinDisplayPath(parentDisplay: string, entryName: string): string {
    const cleanParent = parentDisplay.replace(/\/+$/, "");
    return cleanParent === "" || cleanParent === "."
        ? entryName
        : `${cleanParent}/${entryName}`;
}

async function collectTargetOutput(
    target: PathTarget,
    displayPath: string,
    patternText: string,
    testPattern: RegExp,
    options: GrepOptions,
    showFilename: boolean,
    context: commandContext
): Promise<
    | { ok: true; textLines: string[]; objects: GrepOutputObject[] }
    | { ok: false; error: ReturnType<typeof expectedError> }
> {
    try {
        await isAccessPossible(context.sessionName, target);

        const entryStats = await stat(context.sessionName, target);

        if (entryStats.isDirectory()) {
            if (!options.recursive) {
                return {
                    ok: false,
                    error: expectedError(`grep: ${displayPath}: Is a directory`)
                };
            }

            const entries = await readdir(context.sessionName, target);
            const textLines: string[] = [];
            const objects: GrepOutputObject[] = [];

            for (const entry of entries) {
                const entryName =
                    typeof entry === "string"
                        ? entry
                        : String((entry as { name?: string }).name ?? entry);
                const childTarget: PathTarget = Array.isArray(target)
                    ? [...target, entryName]
                    : [target, entryName];
                const childDisplay = joinDisplayPath(displayPath, entryName);

                const childResult = await collectTargetOutput(
                    childTarget,
                    childDisplay,
                    patternText,
                    testPattern,
                    options,
                    true,
                    context
                );

                if (!childResult.ok) {
                    return childResult;
                }

                textLines.push(...childResult.textLines);
                objects.push(...childResult.objects);
            }

            return { ok: true, textLines, objects };
        }

        const content = await readFileAsUtf8(context, target);
        const matches = getMatchingLines(content, patternText, testPattern, options);

        return {
            ok: true,
            textLines: formatTextMatches(matches, options, displayPath, showFilename),
            objects: formatObjectMatches(matches, options, displayPath, showFilename)
        };
    } catch (err) {
        return {
            ok: false,
            error: expectedError(
                `grep: ${displayPath}: ${err instanceof Error ? err.message : String(err)}`
            )
        };
    }
}

const commandTable = quickCmdWithAliases("grep", {
    usageinfo: "grep [options] <pattern> [file...]",
    desc: "searches for matching lines in files, directories, or piped/provided input",
    longdesc: multiLineConstructor(
        "Usage:",
        "  grep [options] <pattern> [file...]",
        "",
        "Boolean Flags:",
        "  -i, --ignore-case               Case-insensitive matching.",
        "  -n, --line-number               Include line number.",
        "  -h, --filename                  Include filename (@file with -n, file: alone).",
        "  -e, --exact                     Include character span (startChar:endChar).",
        "  -v, --invert-match              Invert match.",
        "  -c, --count                     Include matching line count without removing matches.",
        "  -C, --occurrences               Include total match occurrence count without removing matches.",
        "  -l, --files-with-matches          Display only filenames containing matches.",
        "  -w, --word-regexp               Match only whole words.",
        "  -F, --fixed-strings             Treat pattern as a literal string.",
        "  -o, --object                    Return matches as JavaScript objects.",
        "  -r, --recursive                 Search directories recursively (defaults to .).",
        "  -Z, --blank-after               Separate entries with a blank line in text mode.",
        "  -M, --only-matching             Output only the matched substring(s).",
        "  -t, --trim                      Trim leading and trailing whitespace.",
        "  -G, --context-group-separator   Insert '--' between non-adjacent context blocks.",
        "  -P, --passed-as-files           Force passedData entries to be treated as file names.",
        "  -I, --provided-as-input         Force provided data to be treated as normal input, not file names.",
        "",
        "Options With Arguments (-- only):",
        "  --before-context <n>  Show <n> lines before each match.",
        "  --after-context <n>   Show <n> lines after each match.",
        "  --context <n>         Show <n> lines before and after each match.",
        "  --max-count <n>       Stop after <n> matching lines per file/input.",
        "  --from-line <n>       Only scan lines starting at line <n> (1-based).",
        "  --to-line <n>         Only scan lines up to line <n> (1-based).",
        "",
        "NOTE: -- options without arugments are currently not supported"
    ),

    hidden: false,
    changeable: true,
    isAlias: false,
    categories: ["filesystem", "text", "search"],
    async: true,

    async callback(
        this: commandContext,
        _args: string[]
    ): Promise<
        | string
        | GrepOutputObject[]
        | ReturnType<typeof expectedError>
        | ReturnType<typeof explicitUndefined>
    > {
        const context = this;
        const providedStrings = toStringArray(context.providedArgs);
        const passedStrings = toStringArray(context.passedData);

        const parsed = smartArgs(providedStrings, context, { firstIsNotName: true });
        const options = parseOptions(parsed);
        const positional = getPositionals(parsed);

        if (positional.length < 1) {
            return expectedError(
                "Usage: grep [options] <pattern> [file...]"
            );
        }

        const patternText = positional[0];
        let testPattern: RegExp;

        try {
            testPattern = createPattern(patternText, options, false);
            createPattern(patternText, options, true);
        } catch (err) {
            return expectedError(
                `grep: invalid pattern: ${err instanceof Error ? err.message : String(err)}`
            );
        }

        const rawProvidedTargets = positional.slice(1);
        const passedFileTargets = options.passedAsFiles
            ? extractPassedPathList(passedStrings)
            : [];

        const files: string[] = options.providedAsInput
            ? [...passedFileTargets]
            : [...rawProvidedTargets, ...passedFileTargets];

        if (files.length === 0 && options.recursive && !options.providedAsInput) {
            files.push(".");
        }

        const allTextLines: string[] = [];
        const allObjects: GrepOutputObject[] = [];

        if (files.length === 0) {
            const inputParts: string[] = [];
            if (!options.passedAsFiles && passedStrings.length > 0) {
                inputParts.push(passedStrings.join("\n"));
            }
            if (options.providedAsInput && rawProvidedTargets.length > 0) {
                inputParts.push(rawProvidedTargets.join("\n"));
            }
            const input = inputParts.join("\n");

            if (input.length === 0) {
                return expectedError("grep: no input provided");
            }

            const matches = getMatchingLines(input, patternText, testPattern, options);
            allTextLines.push(...formatTextMatches(matches, options, undefined, false));
            allObjects.push(...formatObjectMatches(matches, options, undefined, false));
        } else {
            const showFilename = options.showFilename || files.length > 1 || options.recursive;

            for (const file of files) {
                const result = await collectTargetOutput(
                    file,
                    file,
                    patternText,
                    testPattern,
                    options,
                    showFilename,
                    context
                );

                if (!result.ok) {
                    return result.error;
                }

                allTextLines.push(...result.textLines);
                allObjects.push(...result.objects);
            }
        }

        if (options.asObject) {
            return allObjects.length > 0 ? allObjects : explicitUndefined();
        }

        if (allTextLines.length === 0) {
            return explicitUndefined();
        }

        const separator = options.blankAfter ? "\n\n" : "\n";
        return allTextLines.join(separator);
    }
}, ["fgrep"]);

const compounds = cmdTableToCommandCompounts(commandTable);

export { commandTable, compounds };