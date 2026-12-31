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
 */
class logNode{
    // the name of that log
    name: string;

    // the parent of that parent
    private parent?: logNode;

    /**
     * 
     * @param name the name of the nod
     * @param parent the parent (optional)
     */
    constructor(name: string, parent?: logNode | undefined | string){
        this.name = name;
        this.parent;
    }

    /**
     * gets the node parent
     * @returns parent or undefined if no parent is present
     */
    getParent(): undefined | logNode{
        return this.parent;
    }

    /**
     * returns the formatted string using fast algorithm
     * @returns formatted string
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

    expand(by: string): logNode{
        return new logNode(by, this);
    }

    reduce(): logNode | undefined{
        return this.parent;
    }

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
 * @param type the type of the log
 * @param message the message
 * @param who the executioner (for the logs). Defaults to "core"
 * @param terminal the name of the terminal
 */
async function log(
    type: LogType, 
    message: string, 
    who: string | logNode = "core",
    terminal: getTerminalOPJTYPE = "main"
) {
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
 * @param condition the condition
 * @param message the message to print
 * @param who the executioner (for the logs). Defaults to "core"
 * @param terminal the name of the terminal
 * @returns True if not met, false if met
 */
async function assertConsole(
    condition: boolean, 
    message: string, 
    who: string | logNode = "core.assert",
    terminal: getTerminalOPJTYPE = "main"
){
    if(!condition){
        await log(LogType.ERROR, message, who, terminal);
        return true;
    }
    
    return false;
}

async function info(
    message: string, 
    who: string | logNode = "core",
    terminal: getTerminalOPJTYPE = "main"
){
    await log(LogType.INFO, message, who, terminal);
}

async function error(
    message: string, 
    who: string | logNode = "core",
    terminal: getTerminalOPJTYPE = "main"
){
    await log(LogType.ERROR, message, who, terminal);
}

async function init(
    message: string, 
    who: string | logNode = "core",
    terminal: getTerminalOPJTYPE = "main"
){
    await log(LogType.INIT, message, who, terminal);
}

async function warning(
    message: string, 
    who: string | logNode = "core",
    terminal: getTerminalOPJTYPE = "main"
){
    await log(LogType.WARNING, message, who, terminal);
}


async function success(
    message: string, 
    who: string | logNode = "core",
    terminal: getTerminalOPJTYPE = "main"
){
    await log(LogType.SUCCESS, message, who, terminal);
}

async function group(
    message: string, 
    who: string | logNode = "core",
    terminal: getTerminalOPJTYPE = "main"
){
    await log(LogType.GROUP, message, who, terminal);
}

async function crash(
    message: string, 
    who: string | logNode = "core",
    terminal: getTerminalOPJTYPE = "main"
){
    await log(LogType.CRASH, message, who, terminal);
}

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
 * @param newState new state. If undefined it will not change
 * @param terminal terminal session. Defaults to main
 * @returns current debug state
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
 * @param terminal terminal session. Defaults to main
 * @returns current debug state
 */
function isDebug(terminal: getTerminalOPJTYPE = "main"): boolean{
    const ses = getTerminalOPJ(terminal);

    return !!ses.env.DEBUG;
}

/**
 * ensures that debug state is TRUE
 * @param terminal terminal session. Defaults to main
 * @returns if it was changed
 */
function ensureDebugOn(terminal: getTerminalOPJTYPE = "main"): boolean{
    const ses = getTerminalOPJ(terminal);

    const previousState = !ses.env.DEBUG;

    ses.env.DEBUG = true;

    return previousState;
}

/**
 * ensures that debug state is FALSE
 * @param terminal terminal session. Defaults to main
 * @returns if it was changed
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
 * @param message the message to print
 * @param who the executioner (for the logs). Defaults to "core"
 * @param terminal the name of the terminal
 */
async function debug(
    message: string, 
    who: string | logNode = "core",
    terminal: getTerminalOPJTYPE = "main"
){
    const ses = getTerminalOPJ(terminal);

    if (!ses.env.DEBUG) {
        return;
    }

    await log(LogType.DEBUG, message, who, terminal);
}

type whoType = logNode | string | undefined;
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
}

/**
 * 
 * @param terminal the name of the terminal
 * @param to (optional) to what
 * @returns the previous state before the change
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
 * tries to resend the delayed logs
 * @param terminal the name of the terminal
 */

async function sendDelayedLogs(terminal: getTerminalOPJTYPE = "main"){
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


    logsReceive, sendDelayedLogs
}