/*
    BASIC log

    PURPOSE: basic logging
    ESSENTIAL: YES
    DATE OF CREATION: circa 2024 (as a part of one file system) and circa 2025 as an module
    WARNINGS: Edit with caution. Those are essential to working of jslogsystem
    ADDITIONAL INFORMATION: It's built on the assumption that the rest of "basic" stuff is working
*/

import { logsReceiveType } from "./config.js";
import { printClearMessage, printTextBox } from "./formatingSessionDependent.js";
import { connectedToSpecificTerminal, getTerminalOPJ, getTerminalOPJTYPE } from "./programdata.js";
import { colorTable, terminalStyles } from "./styles/common.js";
import { allColorType, consoleColor, consoleColors } from "./texttools.js";
import { templateReplacer } from "./texttools.js";

/**
 * the type of log
 * 
 * IN 1.0 INFO, INFORMATION, ERROR, ER, WARNING, WARN, SUCCESS, SUCC, SUC, INTIALIZATION, INIT, INT, CRASH, COUNTER WERE INCLUDED
 * 1.1.5 introduced GROUP
 * 1.3.0 introduced TIMER and SINGAL (singal didn't work properly for some time)
 * 1.3.5 introduced DEBUG
 * 
 * @version 1.3.5
 * @since 1.0
 */
enum LogType {
    INFO = 0,
    INFORMATION = 0,
    ERROR = 1,
    ERR = 1,
    WARNING = 2,
    WARN = 2,
    SUCCESS = 3,
    SUCC = 3,
    SUC = 3,
    INITIALIZATION = 4,
    INIT = 4,
    INT = 4,
    CRASH = 5,
    COUNTER = 6,
    GROUP = 7,
    TIMER = 8,
    SIGNAL = 9,
    DEBUG = 10
}

/**
 * Information about the styles of a specified log type
 * 
 * @version 1.3.7
 * @since 1.3.2
 */
interface logDataInfo{
    name: string,
    color: allColorType,
    colorSecondary: allColorType,
    displayed: string,
    displayedSecond: string
}

/**
 * allows to get information about specified log type from terminal data styles
 * @param {logType} type the type of log
 * @param {terminalStyles} data terminal styles data
 * @returns {logDataInfo} that information
 * 
 * @version 1.3.7
 * @since 1.3.2
 */
function resolveLogData(type: LogType, data: terminalStyles): logDataInfo{
    const name = resolveLogType(type);
    const nameL = name.toLowerCase();
    
    return{
        name,
        color: data.colors[nameL as keyof typeof data.colors],
        colorSecondary: data.colors[(nameL + "_secondary") as keyof typeof data.colors],
        displayed: data[nameL as keyof typeof data.colors],
        displayedSecond:  data[(nameL + "_secondary") as keyof typeof data.colors]
    }
}

/**
 * converts a provided logType to the belonging logType string
 * @param type logType
 * @returns string of that logtype
 * 
 * @version 1.3.5
 * @since 1.1.0
 */
function resolveLogType(type: LogType): string {
    switch(type){
        case LogType.SUCCESS:
            return "SUCCESS";
        case LogType.ERROR:
            return "ERROR";
        case LogType.INFO:
            return "INFO";
        case LogType.WARNING:
            return "WARNING";
        case LogType.COUNTER: 
            return "COUNTER";
        case LogType.INIT:
            return "INIT";
        case LogType.CRASH:
            return "CRASH";
        case LogType.GROUP:
            return "GROUP";
        case LogType.TIMER:
            return "TIMER";
        case LogType.SIGNAL:
            return "SIGNAL";
        case LogType.DEBUG:
            return "DEBUG";
        default: return "UNKNOWN";
    }
}

/**
 * converts a provided logType to the belonging logType color
 * @param type logType
 * @returns color
 * 
 * NOTE THAT IT WASN'T properly exported between 1.3.0-1.3.6
 * 
 * @version 1.3.5
 * @since 1.1.0
 */
function resolveLogColor(type: LogType, table: colorTable): consoleColor {
    switch(type){
        case LogType.SUCCESS:
            return table.success;
        case LogType.ERROR:
            return table.error;
        case LogType.INFO:
            return table.info;
        case LogType.WARNING:
            return table.warning;
        case LogType.COUNTER: 
            return table.counter;
        case LogType.INIT:
            return table.init;
        case LogType.CRASH:
            return table.crash;
        case LogType.GROUP:
            return table.group;
        case LogType.TIMER:
            return table.timer;
        case LogType.DEBUG:
            return table.debug;
        default: return consoleColors.Reset;
    }
}

// LOG HELPERS

/**
 * class used to tell the localisation of logs. That is an optional class
 * You can still pass strings instead of that!
 * 
 * @version 1.3.7
 * @since 1.1.0
 */
class logNode{
    // the name of that log
    name: string;

    // the parent of that parent
    private parent?: logNode;

    /**
     * 
     * @param {string} name the name of the nod
     * @param {logNode | undefined | string} parent the parent (optional)
     * 
     */
    constructor(name: string, parent?: logNode | undefined | string){
        this.name = name;
        this.parent;
    }

    /**
     * gets the node parent
     * @returns parent or undefined if no parent is present
     * 
     * @version 1.3.0
     * @since 1.1.0
     */
    getParent(): undefined | logNode{
        return this.parent;
    }

    /**
     * returns the formatted string using fast algorithm
     * @returns {string} formatted string
     * 
     * @version 1.3.7
     * @since 1.1.0
     */
    toString(): string {
        let toReturn = ""; // create a string

        let parent: logNode | undefined | string = this as logNode; // get parent

        // loop till there's no more
        while(parent){

            // if no parent, then return
            // if(!parent){
            //     // toReturn = "core" + "." + toReturn;
            //     break;
            // }

            // if parent is a string
            if(typeof parent === "string"){
                // add parent name
                toReturn = parent + "." + toReturn;
                break;
            }

            // add parent name
            toReturn = parent.name + "." + toReturn;

            // get the next parent
            parent = parent.getParent();
        }


        // return without the last dot
        return toReturn.slice(0, toReturn.length - 1);
    }

    /**
     * expands log Node
     * 
     * @param {string} by
     * @returns {logNode} new lognode
     * 
     * @version 1.3.6
     * @since 1.3.6
     */
    expand(by: string): logNode{
        return new logNode(by, this);
    }

    /**
     * reduces a logNode
     * @returns {logNode|undefined} reduced logNode
     * 
     * @version 1.3.6
     * @since 1.3.6
     */
    reduce(): logNode | undefined{
        return this.parent;
    }

    /**
     * gets a root
     * 
     * @returns {string} root
     * 
     * @version 1.3.6
     * @since 1.3.6
     */
    getRoot(): string{
        if(!this.parent) return this.name;

        let par = this.parent;

        while(par.parent){
            par = par.parent;
        }

        return par.name;
    }
}


// LOG FUNCTIONS


/**
 * allows you to write raw logs
 * 
 * You can await it, to be sure that it's flushed, but there's no need.
 * 
 * @param {LogType} type the type of the log
 * @param {string} message the message
 * @param {string|logNode} who the executioner (for the logs). It defaults to "core"
 * @param {getTerminalOPJTYPE} terminal the name of the terminal. It defaults to "main"
 * 
 * @returns {Promise<void>}
 * 
 * @version 1.3.5
 * @since 1.0.0
 */
async function log(
    type: LogType, 
    message: string, 
    who: string | logNode = "core",
    terminal: getTerminalOPJTYPE = "main"
): Promise<void>{
    // get that terminal
    const terminalData = getTerminalOPJ(terminal);

    if(terminalData.env.NOLOGS) return;
    
    // const terminalData = typeof terminal === "string" ?
    // getLogSystemDataObj(terminal) as logSystemData : terminal;

    // if it's blocking logs, then just return
    if(terminalData.logsReceive === logsReceiveType.block) return;
    if(terminalData.logsReceive === logsReceiveType.wait){
        terminalData.logsDelayed.push({type, message, who});

        return;
    }

    // if that's the parentNode, then get its string
    if(typeof who === "object") who = who.toString();
    
    
    // get date
    const currentDate: Date = new Date();
    const formattedDate = `${currentDate.getHours()}:${currentDate.getMinutes()}:${currentDate.getSeconds()}:${currentDate.getMilliseconds()}`;

    // get color hooker
    const ct = terminalData.config.styles.colors;

    // get that log type info
    // const logTypeString: string = resolveLogType(type);
    // const logColor: consoleColor = resolveLogColor(type, ct);


    const logD = resolveLogData(type, terminalData.config.styles);
    
    // create strings to write
    // const toWrite: string = `${formattedDate} ${logTypeString} ${who}: ${terminalData?.currentGroupString}${message}\n`;


    const varTable: Record<string, string | object> = {
        color: consoleColors,
        colors: terminalData.config.styles.colors,
        formattedDate,
        logTypeString: logD.displayed,
        logTypeStringSecondary: logD.displayedSecond,
        who,
        logColor: logD.color,
        logColor_secondary: logD.colorSecondary,
        currentGroupString: String(terminalData?.currentGroupString),
        message
    }

    const toDisplay = await templateReplacer(
        terminalData.config.styles.logDisplayed,
        varTable
    );

    const toWrite = await templateReplacer(
        terminalData.config.styles.logWritten,
        varTable
    );

    // const toDisplay: string = `${ct.date}${formattedDate}${consoleColors.Reset} ${logTypeString} ${ct.who}${who}${consoleColors.Reset}: ${consoleColors.FgGray}${terminalData?.currentGroupString}${consoleColors.Reset}${logColor}${message}${consoleColors.Reset}\n`;

    // remove the view textbox if there was
    if(terminalData.viewTextbox){
        printClearMessage(terminalData);
    }

    // terminal
    if(terminalData.out.fastBufferStatusGet()){
        terminalData.out.writeToHistory(toDisplay, false);
    }
    else{
        terminalData.out.write(toDisplay); 
    }
    
    terminalData.fileout.write(toWrite); // file

    // appendFileSync(finalLatest, toWrite);

    // if there was a textbox, then get it back
    if(terminalData.viewTextbox){
        // terminalData.out.write(textBoxPrefix + terminalData.text);
        await printTextBox(terminalData);
        // process.stdout.write("\r\x1b[0m> \x1b[35m"+text);
    }
}

/**
 * logs an error if the provided condition was not met. Nothing happens if it wasn't
 * It uses logType.ERROR
 * @param {boolean} condition the condition
 * @param {string} message the message to print
 * @param {string|logNode} who the executioner (for the logs). It defaults to "core.assert"
 * @param {getTerminalOPJTYPE} terminal the name of the terminal. It defaults to main
 * @returns {Promise<boolean>} True if not met, false if met
 * 
 * @version 1.3.6
 * @since 1.0.0
 */
async function assertConsole(
    condition: boolean, 
    message: string, 
    who: string | logNode = "core.assert",
    terminal: getTerminalOPJTYPE = "main"
): Promise<boolean>{
    if(!condition){
        await log(LogType.ERROR, message, who, terminal);
        return true;
    }
    
    return false;
}

/**
 * Prints a log with logType INFO
 * 
 * @param {string} message 
 * @param {string|logNode} who it Defualts to "core"
 * @param {getTerminalOPJTYPE} terminal It defaults to "main"
 * @returns {Promise<void>}
 * 
 * @version 1.3.6
 * @since 1.0.0
 */
async function info(
    message: string, 
    who: string | logNode = "core",
    terminal: getTerminalOPJTYPE = "main"
){
    await log(LogType.INFO, message, who, terminal);
}

/**
 * Prints a log with logType ERROR
 * 
 * @param {string} message 
 * @param {string|logNode} who it Defualts to "core"
 * @param {getTerminalOPJTYPE} terminal It defaults to "main"
 * @returns {Promise<void>}
 * 
 * @version 1.3.6
 * @since 1.0.0
 */
async function error(
    message: string, 
    who: string | logNode = "core",
    terminal: getTerminalOPJTYPE = "main"
){
    await log(LogType.ERROR, message, who, terminal);
}

/**
 * Prints a log with logType init
 * 
 * @param {string} message 
 * @param {string|logNode} who it Defualts to "core"
 * @param {getTerminalOPJTYPE} terminal It defaults to "main"
 * @returns {Promise<void>}
 * 
 * @version 1.3.6
 * @since 1.0.0
 */
async function init(
    message: string, 
    who: string | logNode = "core",
    terminal: getTerminalOPJTYPE = "main"
){
    await log(LogType.INIT, message, who, terminal);
}

/**
 * Prints a log with logType WARNING
 * 
 * @param {string} message 
 * @param {string|logNode} who it Defualts to "core"
 * @param {getTerminalOPJTYPE} terminal It defaults to "main"
 * @returns {Promise<void>}
 * 
 * @version 1.3.6
 * @since 1.0.0
 */
async function warning(
    message: string, 
    who: string | logNode = "core",
    terminal: getTerminalOPJTYPE = "main"
){
    await log(LogType.WARNING, message, who, terminal);
}


/**
 * Prints a log with logType SUCCESS
 * 
 * @param {string} message 
 * @param {string|logNode} who it Defualts to "core"
 * @param {getTerminalOPJTYPE} terminal It defaults to "main"
 * @returns {Promise<void>}
 * 
 * @version 1.3.6
 * @since 1.0.0
 */
async function success(
    message: string, 
    who: string | logNode = "core",
    terminal: getTerminalOPJTYPE = "main"
){
    await log(LogType.SUCCESS, message, who, terminal);
}

/**
 * Prints a log with logType GROUP
 * 
 * @param {string} message 
 * @param {string|logNode} who it Defualts to "core"
 * @param {getTerminalOPJTYPE} terminal It defaults to "main"
 * @returns {Promise<void>}
 * 
 * @version 1.3.6
 * @since 1.3.0
 */
async function group(
    message: string, 
    who: string | logNode = "core",
    terminal: getTerminalOPJTYPE = "main"
){
    await log(LogType.GROUP, message, who, terminal);
}

/**
 * Prints a log with logType CRASH
 * 
 * @param {string} message 
 * @param {string|logNode} who it Defualts to "core"
 * @param {getTerminalOPJTYPE} terminal It defaults to "main"
 * @returns {Promise<void>}
 * 
 * @version 1.3.6
 * @since 1.3.0
 */
async function crash(
    message: string, 
    who: string | logNode = "core",
    terminal: getTerminalOPJTYPE = "main"
){
    await log(LogType.CRASH, message, who, terminal);
}

/**
 * Prints a log with logType TIMER
 * 
 * @param {string} message 
 * @param {string|logNode} who it Defualts to "core"
 * @param {getTerminalOPJTYPE} terminal It defaults to "main"
 * @returns {Promise<void>}
 * 
 * @version 1.3.6
 * @since 1.3.0
 */
async function timer(
    message: string, 
    who: string | logNode = "core",
    terminal: getTerminalOPJTYPE = "main"
){
    await log(LogType.TIMER, message, who, terminal);
}



/**
 * 
 * allows you to get current debug state or set it
 * 
 * @param {boolean|undefined} newState new state. If undefined it will not change
 * @param {getTerminalOPJTYPE} terminal terminal session. It defaults to main
 * @returns {boolean} current debug state
 * 
 * @version 1.3.5
 * @since 1.3.5
 */
function debugState(newState?: boolean, terminal: getTerminalOPJTYPE = "main"): boolean{
    const ses = getTerminalOPJ(terminal);

    // if(newState === true){
    //     ses.env.DEBUG = true;
    // } elseif (newState === false) {
    //     ses.env.DEBUG = false; // Idk what's the point of reassigning
                                  // the value then deleting it, but alright.
    //     delete ses.env.DEBUG;
    // }

    ses.env.DEBUG = Boolean(newState);

    if (newState === false) {
        delete ses.env.DEBUG;
    }

    return !!ses.env.DEBUG;
}


/**
 * checks for current debug state
 * @param {getTerminalOPJTYPE} terminal terminal session. It defaults to main
 * @returns {boolean} current debug state
 * 
 * @version 1.3.5
 * @since 1.3.5
 */
function isDebug(terminal: getTerminalOPJTYPE = "main"): boolean{
    const ses = getTerminalOPJ(terminal);

    return !!ses.env.DEBUG;
}

/**
 * ensures that debug state is TRUE
 * @param {getTerminalOPJTYPE} terminal terminal session. It defaults to main
 * @returns {boolean} if it was changed
 * 
 * @version 1.3.5
 * @since 1.3.5
 */
function ensureDebugOn(terminal: getTerminalOPJTYPE = "main"): boolean{
    const ses = getTerminalOPJ(terminal);

    const previousState = !ses.env.DEBUG;

    ses.env.DEBUG = true;

    return previousState;
}

/**
 * ensures that debug state is FALSE
 * @param {getTerminalOPJTYPE} terminal terminal session. It defaults to main
 * @returns {boolean} if it was changed
 */
function ensureDebugOff(terminal: getTerminalOPJTYPE = "main"): boolean{
    const ses = getTerminalOPJ(terminal);

    const previousState = !!ses.env.DEBUG;

    ses.env.DEBUG = false;
    delete ses.env.DEBUG;

    return previousState;
}

/**
 * 
 * prints log DEBUG message only if DEBUG STATE is ON
 * 
 * @param {string} message the message to print
 * @param {string|logNode} who the executioner (for the logs). It defaults to "core"
 * @param {getTerminalOPJTYPE} terminal the name of the terminal
 * @returns {Promise<void>}
 * 
 * @version 1.3.5
 * @since 1.3.5
 */
async function debug(
    message: string, 
    who: string | logNode = "core",
    terminal: getTerminalOPJTYPE = "main"
): Promise<void>{
    const ses = getTerminalOPJ(terminal);

    if (!ses.env.DEBUG) {
        return;
    }

    await log(LogType.DEBUG, message, who, terminal);
}

type whoType = logNode | string | undefined;

/**
 * allows you to create a list of "whos"
 * 
 * It works as a string only since 1.3.7. Prior to that you have to use getAs()
 * 
 * @version 1.3.7
 * @since 1.3.5
 */
class connectedToSpecificLogNode extends connectedToSpecificTerminal{
    #who: whoType = undefined;

    constructor(from: getTerminalOPJTYPE){
        super(from);
    }

    
    
    public get who() : whoType {
        return this.#who;
    }

    public set who(data: whoType){
        this.#who = data;
    }
    


    as(data: whoType): connectedToSpecificLogNode{
        this.#who = data;

        return this;
    }

    getAs(): whoType{
        return this.#who;
    }

    toString(){
        return this.who;
    }
}

/**
 * allows to delay logs
 * 
 * @param {getTerminalOPJTYPE} terminal the name of the terminal. It defaults to "main"
 * @param {undefined|logsReceiveType} to (optional) to what
 * @returns {Promise<logsReceiveType>} the previous state before the change
 * 
 * @version 1.3.5
 * @since 1.3.5
 */
async function logsReceive(terminal: getTerminalOPJTYPE = "main", to?: logsReceiveType): Promise<logsReceiveType>{
    const ses = getTerminalOPJ(terminal);

    const prev = ses.logsReceive;

    if(to !== undefined)
    ses.logsReceive = to;

    
    if(to !== undefined && prev === logsReceiveType.wait && to !== logsReceiveType.wait){
        await sendDelayedLogs(ses);
    }


    return ses.logsReceive;
}

/**
 * @protected
 * 
 * tries to resend the delayed logs
 * @param terminal the name of the terminal
 * @returns {Promise<void>}
 * 
 * @version 1.3.5
 * @since 1.3.5
 */

async function sendDelayedLogs(terminal: getTerminalOPJTYPE = "main"): Promise<void>{
    const ses = getTerminalOPJ(terminal);

    if (ses.logsDelayed.length === 0) {
        return;
    }

    for(const logData of ses.logsDelayed){
        await log(logData.type, logData.message, logData.who, ses);
    }

    ses.logsDelayed.length = 0;
}

export {
    LogType, logNode, log, 
    
    assertConsole,

    info, error, init, warning, warning as warn,
    timer, group, crash, success,


    whoType, connectedToSpecificLogNode,

    debug, debugState, ensureDebugOff, ensureDebugOn, isDebug,


    logsReceive, sendDelayedLogs,
    resolveLogColor
}