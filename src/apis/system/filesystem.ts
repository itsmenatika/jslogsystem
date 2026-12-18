import { isAbsolute, join, relative, resolve } from "path";
import { commandContext } from "../commands/types.js";
import { getTerminalOPJ, getTerminalOPJTYPE, terminalSession } from "../../programdata.js";
import { logSystemError } from "../../ultrabasic.js";
import {openSync as fopenSync,
closeSync as fcloseSync,
utimesSync as futimesSync,
lutimesSync as flutimesSync, accessSync as fsaccessSync, ObjectEncodingOptions, readFileSync as fsreadFileSync, statSync as fstatSync, StatOptions, readdirSync as freaddirSync, unlinkSync as funlinkSync, WriteFileOptions, writeFileSync as fwriteFileSync, renameSync as frenameSync, copyFile as fCopyFileSync, lstatSync as flstatSync, MakeDirectoryOptions, mkdirSync as fmkdirSync, rmSync as frmSync, RmOptions, cpSync as fcpSync, CopySyncOptions, CopyOptions, existsSync as fexistsSync, BigIntStats, Stats} from "fs";
import { lutimes as flutimes, utimes as futimes, open as fopen,access as fsaccess, readFile as fsreadFile, stat as fstat, readdir as freaddir, unlink as funlink, writeFile as fwritefile, rename as frename, copyFile as fCopyFile, lstat as flstat, mkdir as fmkdir, rm as frm, cp as fcp} from "fs/promises";
import Stream from "stream";


type pathLike = string | string[];

class filesystemApiError extends Error{};

function normalizePath(context: getTerminalOPJTYPE, parts: pathLike): string{
    // get terminal
    const ses = getTerminalOPJ(context);

    let finalPath: string;
    if(Array.isArray(parts)){
        finalPath = join(...parts);
    }
    else finalPath = parts;

   if(isAbsolute(finalPath)) return finalPath;
   else return resolve(ses.cwd, finalPath);
}

function isOutsideCwdInternal(session: terminalSession, path: string): boolean{
    return !path.startsWith(session.config.workingDirectory);
}

function isOutsideCwd(context: getTerminalOPJTYPE, parts: pathLike): boolean{
    const ses = getTerminalOPJ(context);

    return isOutsideCwdInternal(ses, normalizePath(context, parts));
}


/**
 * changes the working directory of provided session
 * 
 * it will provide a filesystemApiError if it tries to exit a working directory and it's forbidden by session
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param parts pathLike parts. mostly string or string[]
 * @returns path
 */
function cd(context: getTerminalOPJTYPE, parts: pathLike): string{
    // get terminal
    const ses = getTerminalOPJ(context);
    const path: string = normalizePath(context, parts);


    if(ses.config.blockGoingOutsideWorkingDirectory && isOutsideCwdInternal(ses, path)){
        throw new filesystemApiError(`The path tried to exit the working directory`);
    }

    // change directory
    if(ses.procLinked){
        ses.procLinked.chdir(path);
    }

    // save it
    ses.cwd = ses.cwd = path;


    return ses.cwd;

    // if(parts.length > 0){
    //     // resolve the path
    //     let path = join(ses.cwd, ...parts);

    //     // block going outside if needed
    //     if(ses.config.blockGoingOutsideWorkingDirectory){

    //         if(
    //             !path.startsWith(ses.config.workingDirectory)
    //         ){
    //             throw new logSystemError(`The path tried to exit the working directory`);
    //         }
    //     }


    //     // change directory
    //     if(ses.procLinked){
    //         ses.procLinked.chdir(path);
    //     }
    
    //     // save it
    //     ses.cwd = ses.cwd = path;
    // }

    // return ses.cwd;
}

/**
 * an interface having a basic information on the position of stored logs by specified session
 */
interface logInfo {
    sessionName: string,
    logDirectory: string,
    latest: string,
    temp: string
}

/**
 * gives the location of where logs are supposed to be stored (absolute paths)
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @returns 
 */
function logLocs(context: getTerminalOPJTYPE): logInfo{
    const trm = getTerminalOPJ(context);

    const config = trm.config;
    return {
        sessionName: trm.sessionName,
        logDirectory: config.$cache$LogDirectoryPath,
        latest: config.$cache$latestLogPath,
        temp: config.$cache$latestLogTempPath
    };
}


/**
 * sanitizes the string path to be showable with istolatedCwd
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param thatOne that string
 * @returns a new sanitized string
 */
function getCwdToShowFromString(context: getTerminalOPJTYPE, thatOne: string): string{
    // gets session
    const trm = getTerminalOPJ(context);

    // if isolated cwd is used
    if(trm.config.useIsolatedCwd){
        // get relative path
        const toRet = relative(trm.config.workingDirectory, thatOne);

        // remove first "." because it looks ugly
        if(toRet === ""){
            return ".";
        }
        // else if(toRet.startsWith("..")){
        //     return toRet;
        // }
        else{
            return toRet;
        }
    }
    // if isolated cwd is not used
    else return trm.cwd;  
}



/**
 * sanitizes the string path to be showable with istolatedCwd (shorthand using session.cwd)
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @returns a new sanitized string
 */
function getCwdToShow(context: getTerminalOPJTYPE): string{
    const trm = getTerminalOPJ(context);

    return getCwdToShowFromString(trm, trm.cwd);
}

/**
 * changes the working directory of provided session (dummy)
 * 
 * it will provide a filesystemApiError if it tries to exit a working directory and it's forbidden by session
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param parts pathLike parts. mostly string or string[]
 * @returns path
 */
function cdDummy(context: getTerminalOPJTYPE, parts: string[] | string): string{
  // get terminal
    const ses = getTerminalOPJ(context);
    const path: string = normalizePath(context, parts);


    if(ses.config.blockGoingOutsideWorkingDirectory && isOutsideCwdInternal(ses, path)){
        throw new logSystemError(`The path tried to exit the working directory`);
    }

    return path;
}

/**
 * checks whether the path is safe
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param parts pathLike parts. mostly string or string[]
 * @returns true or false
 */
function isSafe(context: getTerminalOPJTYPE, parts: pathLike): boolean{

    // get terminal
    const ses = getTerminalOPJ(context);
    const path = normalizePath(context, parts);

    if(ses.config.blockGoingOutsideWorkingDirectory){
        return !isOutsideCwdInternal(ses, path);
    }

    return true;


    // if(ses.config.blockGoingOutsideWorkingDirectory){
    //     return path.startsWith(ses.config.workingDirectory);
    // }

    // return true;
}

/**
 * checks whether it's possible to access that file (sync)
 * 
 * If the accessibility check is successful, the promise is fulfilled with no value. If any of the accessibility checks fail, the promise is rejected with an Error object. The following example checks if the file/etc/passwd can be read and written by the current process.
 * 
 * behaves like node.js access (also produces the same error)
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param parts pathLike parts. mostly string or string[]
 * @param mode  The mode argument is an optional integer that specifies the accessibility checks to be performed. mode should be either the value fs.constants.F_OK or a mask consisting of the bitwise OR of any of fs.constants.R_OK, fs.constants.W_OK, and fs.constants.X_OK (e.g.fs.constants.W_OK | fs.constants.R_OK). Check File access constants for possible values of mode.
 * @returns 
 */
function isAccessPossibleSync(context: getTerminalOPJTYPE, parts: string[] | string, mode?: number){
    const toGo: string = cdDummy(context, parts);

    return fsaccessSync(toGo, mode);
}

/**
 * checks whether it's possible to access that file (async)
 * 
 * If the accessibility check is successful, the promise is fulfilled with no value. If any of the accessibility checks fail, the promise is rejected with an Error object. The following example checks if the file/etc/passwd can be read and written by the current process.
 * 
 * behaves like node.js access (also produces the same error)
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param parts pathLike parts. mostly string or string[]
 * @param mode  The mode argument is an optional integer that specifies the accessibility checks to be performed. mode should be either the value fs.constants.F_OK or a mask consisting of the bitwise OR of any of fs.constants.R_OK, fs.constants.W_OK, and fs.constants.X_OK (e.g.fs.constants.W_OK | fs.constants.R_OK). Check File access constants for possible values of mode.
 * @returns 
 */
async function isAccessPossible(context: getTerminalOPJTYPE, parts: string[] | string, mode?: number){
    const toGo: string = cdDummy(context, parts);
    // console.log(toGo);

    return await fsaccess(toGo, mode);
}


/**
 * reads the entire contents of a file synchronously after validating working directory boundaries
 *
 * behaves like node.js fs.readFileSync
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param parts pathLike parts. mostly string or string[]
 * @param options encoding or read options passed through to fs.readFileSync
 * @returns file contents as a Buffer or string depending on options
 */
function readFileSync(
  context: getTerminalOPJTYPE,
  parts: pathLike,
  options?: BufferEncoding | (ObjectEncodingOptions & { flag?: string }) | null
) {
  cdDummy(context, parts);
  const target = normalizePath(context, parts);
  return fsreadFileSync(target, options as any);
}

/**
 * reads the entire contents of a file asynchronously after validating working directory boundaries
 *
 * behaves like node.js fs/promises.readFile
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param parts pathLike parts. mostly string or string[]
 * @param options encoding or read options passed through to fs/promises.readFile
 * @returns promise resolving to file contents as a Buffer or string depending on options
 */
async function readFile(
  context: getTerminalOPJTYPE,
  parts: pathLike,
  options?: BufferEncoding | (ObjectEncodingOptions & { flag?: string }) | null
) {
  cdDummy(context, parts);
  const target = normalizePath(context, parts);
  return await fsreadFile(target, options as any);
}

/**
 * gets file or directory status synchronously after validating working directory boundaries
 *
 * behaves like node.js fs.statSync
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param parts pathLike parts. mostly string or string[]
 * @param options optional StatOptions passed through to fs.statSync
 * @returns fs.Stats object for the target path
 */
function statSync(context: getTerminalOPJTYPE, parts: pathLike, options?: StatOptions) {
  cdDummy(context, parts);
  const target = normalizePath(context, parts);
  return fstatSync(target, options as any);
}

/**
 * gets file or directory status asynchronously after validating working directory boundaries
 *
 * behaves like node.js fs/promises.stat
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param parts pathLike parts. mostly string or string[]
 * @param options optional StatOptions passed through to fs/promises.stat
 * @returns promise resolving to fs.Stats for the target path
 */
async function stat(context: getTerminalOPJTYPE, parts: pathLike, options?: StatOptions) {
  cdDummy(context, parts);
  const target = normalizePath(context, parts);
  return await fstat(target, options as any);
}

/**
 * reads the contents of a directory synchronously after validating working directory boundaries
 *
 * behaves like node.js fs.readdirSync
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param parts pathLike parts. mostly string or string[]
 * @param options encoding, withFileTypes, or recursive options passed through to fs.readdirSync
 * @returns array of entry names, Buffers, or Dirent objects depending on options
 */
function readdirSync(
  context: getTerminalOPJTYPE,
  parts: pathLike,
  options?:
    | BufferEncoding
    | {
        encoding?: BufferEncoding | null;
        withFileTypes?: boolean;
        recursive?: boolean;
      }
    | null
) {
  cdDummy(context, parts);
  const target = normalizePath(context, parts);
  return freaddirSync(target, options as any);
}

/**
 * reads the contents of a directory asynchronously after validating working directory boundaries
 *
 * behaves like node.js fs/promises.readdir
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param parts pathLike parts. mostly string or string[]
 * @param options encoding, withFileTypes, or recursive options passed through to fs/promises.readdir
 * @returns promise resolving to entry names, Buffers, or Dirent objects depending on options
 */
async function readdir(
  context: getTerminalOPJTYPE,
  parts: pathLike,
  options?:
    | BufferEncoding
    | {
        encoding?: BufferEncoding | null;
        withFileTypes?: boolean;
        recursive?: boolean;
      }
    | null
) {
  cdDummy(context, parts);
  const target = normalizePath(context, parts);
  return await freaddir(target, options as any);
}

/**
 * writes data to a file synchronously, creating it if needed, after validating working directory boundaries
 *
 * behaves like node.js fs.writeFileSync
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param parts pathLike parts. mostly string or string[]
 * @param data content to write to the file
 * @param options encoding, mode, or flag options passed through to fs.writeFileSync
 */
function writeFileSync(
  context: getTerminalOPJTYPE,
  parts: pathLike,
  data: string | NodeJS.ArrayBufferView,
  options?: WriteFileOptions
): void {
  cdDummy(context, parts);
  const target = normalizePath(context, parts);
  fwriteFileSync(target, data, options);
}

/**
 * writes data to a file asynchronously, creating it if needed, after validating working directory boundaries
 *
 * behaves like node.js fs/promises.writeFile
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param parts pathLike parts. mostly string or string[]
 * @param data content, iterable, or stream to write to the file
 * @param options encoding, mode, or flag options passed through to fs/promises.writeFile
 */
async function writeFile(
  context: getTerminalOPJTYPE,
  parts: pathLike,
  data: string | NodeJS.ArrayBufferView | Iterable<string | NodeJS.ArrayBufferView> | AsyncIterable<string | NodeJS.ArrayBufferView> | Stream,
  options?: WriteFileOptions
): Promise<void> {
  cdDummy(context, parts);
  const target = normalizePath(context, parts);
  await fwritefile(target, data as any, options);
}

/**
 * removes a file or symbolic link synchronously after validating working directory boundaries
 *
 * behaves like node.js fs.unlinkSync
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param parts pathLike parts. mostly string or string[]
 */
function unlinkSync(context: getTerminalOPJTYPE, parts: pathLike): void {
  cdDummy(context, parts);
  const target = normalizePath(context, parts);
  funlinkSync(target);
}

/**
 * removes a file or symbolic link asynchronously after validating working directory boundaries
 *
 * behaves like node.js fs/promises.unlink
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param parts pathLike parts. mostly string or string[]
 */
async function unlink(context: getTerminalOPJTYPE, parts: pathLike): Promise<void> {
  cdDummy(context, parts);
  const target = normalizePath(context, parts);
  await funlink(target);
}

/**
 * creates a directory synchronously after validating working directory boundaries
 *
 * behaves like node.js fs.mkdirSync
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param parts pathLike parts. mostly string or string[]
 * @param options directory creation options such as recursive or mode
 * @returns created directory path or undefined depending on recursive option
 */
function mkdirSync(
  context: getTerminalOPJTYPE,
  parts: pathLike,
  options?: MakeDirectoryOptions
): string | undefined {
  cdDummy(context, parts);
  const target = normalizePath(context, parts);
  return fmkdirSync(target, options as any);
}

/**
 * creates a directory asynchronously after validating working directory boundaries
 *
 * behaves like node.js fs/promises.mkdir
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param parts pathLike parts. mostly string or string[]
 * @param options directory creation options such as recursive or mode
 * @returns promise resolving to created directory path or undefined
 */
async function mkdir(
  context: getTerminalOPJTYPE,
  parts: pathLike,
  options?: MakeDirectoryOptions
): Promise<string | undefined> {
  cdDummy(context, parts);
  const target = normalizePath(context, parts);
  return await fmkdir(target, options as any);
}

/**
 * removes files and directories (optionally recursively) synchronously after boundary checks
 *
 * behaves like node.js fs.rmSync
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param parts pathLike parts. mostly string or string[]
 * @param options removal options such as recursive and force
 */
function rmSync(context: getTerminalOPJTYPE, parts: pathLike, options?: RmOptions): void {
  cdDummy(context, parts);
  const target = normalizePath(context, parts);
  frmSync(target, options);
}

/**
 * removes files and directories (optionally recursively) asynchronously after boundary checks
 *
 * behaves like node.js fs/promises.rm
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param parts pathLike parts. mostly string or string[]
 * @param options removal options such as recursive and force
 */
async function rm(context: getTerminalOPJTYPE, parts: pathLike, options?: RmOptions): Promise<void> {
  cdDummy(context, parts);
  const target = normalizePath(context, parts);
  await frm(target, options);
}

/**
 * renames or moves a file or directory synchronously after validating both source and destination boundaries
 *
 * behaves like node.js fs.renameSync
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param oldParts source pathLike parts
 * @param newParts destination pathLike parts
 */
function renameSync(context: getTerminalOPJTYPE, oldParts: pathLike, newParts: pathLike): void {
  cdDummy(context, oldParts);
  cdDummy(context, newParts);
  const oldPath = normalizePath(context, oldParts);
  const newPath = normalizePath(context, newParts);
  frenameSync(oldPath, newPath);
}

/**
 * renames or moves a file or directory asynchronously after validating both source and destination boundaries
 *
 * behaves like node.js fs/promises.rename
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param oldParts source pathLike parts
 * @param newParts destination pathLike parts
 */
async function rename(context: getTerminalOPJTYPE, oldParts: pathLike, newParts: pathLike): Promise<void> {
  cdDummy(context, oldParts);
  cdDummy(context, newParts);
  const oldPath = normalizePath(context, oldParts);
  const newPath = normalizePath(context, newParts);
  await frename(oldPath, newPath);
}

/**
 * copies a file or directory tree synchronously after validating both source and destination boundaries
 *
 * behaves like node.js fs.cpSync
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param srcParts source pathLike parts
 * @param destParts destination pathLike parts
 * @param options copy options such as recursive, overwrite, or filter
 */
function cpSync(
  context: getTerminalOPJTYPE,
  srcParts: pathLike,
  destParts: pathLike,
  options?: CopySyncOptions
): void {
  cdDummy(context, srcParts);
  cdDummy(context, destParts);
  const srcPath = normalizePath(context, srcParts);
  const destPath = normalizePath(context, destParts);
  fcpSync(srcPath, destPath, options);
}

/**
 * copies a file or directory tree asynchronously after validating both source and destination boundaries
 *
 * behaves like node.js fs/promises.cp
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param srcParts source pathLike parts
 * @param destParts destination pathLike parts
 * @param options copy options such as recursive, overwrite, or filter
 */
async function cp(
  context: getTerminalOPJTYPE,
  srcParts: pathLike,
  destParts: pathLike,
  options?: CopyOptions
): Promise<void> {
  cdDummy(context, srcParts);
  cdDummy(context, destParts);
  const srcPath = normalizePath(context, srcParts);
  const destPath = normalizePath(context, destParts);
  await fcp(srcPath, destPath, options);
}

/**
 * checks synchronously whether a path exists after validating working directory boundaries
 *
 * behaves like node.js fs.existsSync
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param parts pathLike parts. mostly string or string[]
 * @returns true if the path exists, false otherwise
 */
function existsSync(context: getTerminalOPJTYPE, parts: pathLike): boolean {
  cdDummy(context, parts);
  const target = normalizePath(context, parts);
  return fexistsSync(target);
}

/**
 * checks asynchronously whether a path exists after validating working directory boundaries
 *
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param parts pathLike parts. mostly string or string[]
 * @returns promise resolving to true if the path exists, false otherwise
 */
async function exists(context: getTerminalOPJTYPE, parts: pathLike): Promise<boolean> {
  cdDummy(context, parts);
  const target = normalizePath(context, parts);
  try {
    await fstat(target);
    return true;
  } catch {
    return false;
  }
}


interface TouchOptions {
    access?: boolean;
    modification?: boolean;
    noCreate?: boolean;
    noDereference?: boolean;
    reference?: pathLike;
    date?: string;
    timestamp?: string;
}


function parseTouchTimestamp(value: string): Date {
    const match = value.match(/^(\d{8}|\d{10}|\d{12})(?:\.(\d{2}))?$/);

    if (!match) {
        throw new Error("invalid timestamp format");
    }

    const digits = match[1];
    const seconds = Number(match[2] ?? "0");

    let year: number;
    let month: number;
    let day: number;
    let hour: number;
    let minute: number;

    if (digits.length === 8) {
        year = new Date().getFullYear();
        month = Number(digits.slice(0, 2));
        day = Number(digits.slice(2, 4));
        hour = Number(digits.slice(4, 6));
        minute = Number(digits.slice(6, 8));
    } else if (digits.length === 10) {
        const yy = Number(digits.slice(0, 2));
        year = yy <= 68 ? 2000 + yy : 1900 + yy;
        month = Number(digits.slice(2, 4));
        day = Number(digits.slice(4, 6));
        hour = Number(digits.slice(6, 8));
        minute = Number(digits.slice(8, 10));
    } else {
        year = Number(digits.slice(0, 4));
        month = Number(digits.slice(4, 6));
        day = Number(digits.slice(6, 8));
        hour = Number(digits.slice(8, 10));
        minute = Number(digits.slice(10, 12));
    }

    const date = new Date(year, month - 1, day, hour, minute, seconds);

    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day ||
        date.getHours() !== hour ||
        date.getMinutes() !== minute ||
        date.getSeconds() !== seconds
    ) {
        throw new Error("invalid timestamp");
    }

    return date;
}


/**
 * creates a file or updates its access and modification timestamps synchronously
 *
 * behaves like node.js fs.openSync and fs.utimesSync
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param fileParts target file pathLike parts
 * @param options touch options
 */
function touchSync(
    context: getTerminalOPJTYPE,
    fileParts: pathLike,
    options: TouchOptions = {}
): void {
    cdDummy(context, fileParts);
    const filePath = normalizePath(context, fileParts);

    let stats;

    try {
        stats = options.noDereference
            ? flstatSync(filePath)
            : fstatSync(filePath);
    } catch (error: any) {
        if (error.code !== "ENOENT") throw error;
        if (options.noCreate) return;

        const fd = fopenSync(filePath, "a");
        fcloseSync(fd);

        stats = options.noDereference
            ? flstatSync(filePath)
            : fstatSync(filePath);
    }

    let atime = stats.atime;
    let mtime = stats.mtime;

    if (options.reference !== undefined) {
        cdDummy(context, options.reference);
        const referencePath = normalizePath(context, options.reference);
        const referenceStats = fstatSync(referencePath);

        atime = referenceStats.atime;
        mtime = referenceStats.mtime;
    } else if (options.date !== undefined || options.timestamp !== undefined) {
        const date = options.date !== undefined
            ? new Date(options.date)
            : parseTouchTimestamp(options.timestamp!);

        if (Number.isNaN(date.getTime())) {
            throw new Error("invalid date");
        }

        atime = date;
        mtime = date;
    } else {
        const now = new Date();

        if (!options.access && !options.modification) {
            atime = now;
            mtime = now;
        } else {
            if (options.access) atime = now;
            if (options.modification) mtime = now;
        }
    }

    if (options.noDereference) {
        flutimesSync(filePath, atime, mtime);
    } else {
        futimesSync(filePath, atime, mtime);
    }
}

/**
 * creates a file or updates its access and modification timestamps asynchronously
 *
 * behaves like node.js fs/promises.open and fs/promises.utimes
 * @param context sessionName, commandContext or anything that would provide an access to session
 * @param fileParts target file pathLike parts
 * @param options touch options
 */
async function touch(
    context: getTerminalOPJTYPE,
    fileParts: pathLike,
    options: TouchOptions = {}
): Promise<void> {
    cdDummy(context, fileParts);
    const filePath = normalizePath(context, fileParts);

    let stats;

    try {
        stats = options.noDereference
            ? await flstat(filePath)
            : await fstat(filePath);
    } catch (error: any) {
        if (error.code !== "ENOENT") throw error;
        if (options.noCreate) return;

        const fd = await fopen(filePath, "a");
        fd.close();

        stats = options.noDereference
            ? await flstat(filePath)
            : await fstat(filePath);
    }

    let atime = stats.atime;
    let mtime = stats.mtime;

    if (options.reference !== undefined) {
        cdDummy(context, options.reference);
        const referencePath = normalizePath(context, options.reference);
        const referenceStats = await fstat(referencePath);

        atime = referenceStats.atime;
        mtime = referenceStats.mtime;
    } else if (options.date !== undefined || options.timestamp !== undefined) {
        const date = options.date !== undefined
            ? new Date(options.date)
            : parseTouchTimestamp(options.timestamp!);

        if (Number.isNaN(date.getTime())) {
            throw new Error("invalid date");
        }

        atime = date;
        mtime = date;
    } else {
        const now = new Date();

        if (!options.access && !options.modification) {
            atime = now;
            mtime = now;
        } else {
            if (options.access) atime = now;
            if (options.modification) mtime = now;
        }
    }

    if (options.noDereference) {
        await flutimes(filePath, atime, mtime);
    } else {
        await futimes(filePath, atime, mtime);
    }
}

interface moveOptions{

}

async function move(
    context: getTerminalOPJTYPE,
    from: pathLike,
    to: pathLike, 
    options: moveOptions = {}
) {
    try {     
        await cp(context, from, to);
        await rm(context, from);
    } catch (error) {
        throw new filesystemApiError("Unable to copy " + error);
    }

}

function moveSync(
    context: getTerminalOPJTYPE,
    from: pathLike,
    to: pathLike, 
    options: moveOptions = {}
) {
    try {     
        cpSync(context, from, to);
        rmSync(context, from);
    } catch (error) {
        throw new filesystemApiError("Unable to copy " + error);
    }
}

async function isDirectory(context: getTerminalOPJTYPE, path: pathLike): Promise<boolean>{
    const data = await stat(context, path);
    return data.isDirectory();
}

function isDirectorySync(context: getTerminalOPJTYPE, path: pathLike): boolean{
    const data = statSync(context, path);
    return data.isDirectory();
}

export {
  cd, logLocs, getCwdToShow, getCwdToShowFromString, cdDummy, isAccessPossible, isAccessPossibleSync, isSafe,

  readFile, readFileSync,
  writeFile, writeFileSync,
  mkdir, mkdirSync,
  unlink, unlinkSync,
  cp, cpSync,
  rename, renameSync,
  rm, rmSync,
  stat, statSync,
  exists, existsSync,
  readdir, readdirSync,
  touchSync, touch,
  move, moveSync,
  isDirectory, isDirectorySync,
  isOutsideCwd
}