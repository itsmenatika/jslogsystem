import { configData, terminalStyles } from "../../config.js";
import { logNode } from "../../log.js";
import { terminalSession } from "../../programdata.js";
import { colorTableProvide } from "../../styles/common.js";

interface commandContext {
    isCommandContext: Readonly<true>,
    logNode: Readonly<logNode | string | undefined>,
    sessionName: Readonly<string>,
    cwd: Readonly<string>,

    /**
     * @internal @deprecated
     * for internal use, use apis instead
     * 
     * it is very prone to changes in the future. Compatibility will not be kept
     * 
     * use only if what you want can't be achieved otherwise
     */
    _terminalSession: terminalSession,

    executedAs: Readonly<"BIND" | "ALIAS" | "ORGINAL" | "UNKOWN">,
    runAt: Readonly<number>,


    passedData: Readonly<any[]>,
    providedArgs: Readonly<any[]>,

    styles: Readonly<terminalStyles>,
    config: Readonly<configData>,
    colors: Readonly<Required<colorTableProvide>>
};

function isCommandContext(obj: any): obj is commandContext{
    return typeof obj === "object" && obj.isCommandContext;
}

type cmdCallbackResponse = void | boolean | number | string | undefined | null | Object;

type cmdcallback = ((this: commandContext, args: any[]) => cmdCallbackResponse);
type cmdCallbackAsync = ((this: commandContext, args: any[]) => Promise<cmdCallbackResponse>);

 /**
 * 
 * blank callback, that can be used for testing purposes
 * 
 * 
 * @version 1.0.0
 * @since 1.0.0
 */
const blankCallback = (args: any[]) => false;

interface commandData{
    "usageinfo"?: string
    "desc"?: string,
    "longdesc"?: string,
    "hidden"?: boolean,
    "changeable"?: boolean,
    "isAlias"?: boolean,
    "aliasName"?: string,
    "callback"?: cmdcallback | cmdCallbackAsync,
    "async"?: boolean,
    "minver"?: number,
    "maxver"?: number,
    "categories"?: string[]
}

interface commandDataAsync extends commandData{
    isAlias?: false,
    aliasName?: undefined,
    "async": true,
    "callback": cmdCallbackAsync,
    "categories"?: string[]
}

// interface commandDataAsyncInMemory extends Pick<commandDataAsync, "desc"

interface commandDataRegular extends commandData{
    isAlias?: false,
    aliasName?: undefined,
    "async"?: false,
    "callback": cmdcallback,
    "categories"?: string[]
}

interface commandAlias extends commandData {
    usageInfo?: undefined,
    desc?: undefined,
    longDesc?: undefined,
    callback?: undefined,
    async?: undefined,
    isAlias: true
    aliasName: string,
    "categories"?: string[]
}

type unifiedCommandTypes = commandDataRegular | commandDataAsync | commandAlias;

function isCommandAlias(command: commandData): command is commandAlias{
    return typeof command === "object" && command.isAlias == true && typeof command.aliasName === "string";
}


type cmdTable = Record<string, unifiedCommandTypes>;

interface commandCompound{
    name: string,
    data: unifiedCommandTypes
}



// interface commandCompound{
//     name: string,
//     data: unifiedCommandTypes
// }

type commandCompoundType = [string, unifiedCommandTypes];

type commandCompoundTableType = commandCompoundType[];

export {isCommandContext, commandCompound, commandContext, isCommandAlias, cmdTable, unifiedCommandTypes, commandDataRegular, commandData, commandDataAsync, commandAlias, blankCallback, cmdcallback, cmdCallbackAsync, cmdCallbackResponse, commandCompoundType, commandCompoundTableType}