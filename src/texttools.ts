/*
    BASIC texttools

    PURPOSE: quick tools to help generate or edit strings
    ESSENTIAL: YES
    DATE OF CREATION: circa 2024 (as a part of one file system) and circa 2025 as an module
    WARNINGS: Edit with caution. Those are essential to working of jslogsystem
    ADDITIONAL INFORMATION:
*/

import { Writable } from "node:stream";
import { streamWrapper, withWriteFunc } from "./ultrabasic.js";

/** a quick access to an ansi code used to control the behaviour of terminal */
const ansiEscape = '\x1b';

/**
 * allows you to easily create multilined strings without bad readability in code
 * 
 * example:
 * ```js
 *  const text = multiLineConstructor(
 *  "s",
 *  "d"
 * );
 * ```
 * 
 * @param data the data
 * @returns joined data with \n
 * 
 * @version 1.3.0
 * @since 1.2.0
 */
function multiLineConstructor(...data: string[]): string{
    return data.join("\n");
}

// color types to ease the management of types

type consoleColor = string;
type consoleColorsMulti = string;
type consoleColorRGB = string;

type allColorType = consoleColor | consoleColors | consoleColorsMulti | consoleColorRGB;

/**
 * generate a new ansi Color with rgb
 * 
 * example:
 * ```js
 *  const data = generateAnsiColor(25, 25, 25);
 * ```
 * 
 * @param red 
 * @param green 
 * @param blue 
 * @returns the ansi color
 * 
 * @version 1.3.0
 * @since 1.2.0
 */
function generateAnsiColor(red: number, green: number, blue: number): consoleColorRGB {
  return `${ansiEscape}[38;2;${red};${green};${blue}m`;
}

/**
 * colors
 * 
 * @version 1.3.0
 * @since 1.0.0
 */
enum consoleColors{
    Reset = ansiEscape + "[0m",
    NoColor = "",
    Bright = ansiEscape + "[1m",
    Dim = ansiEscape + "[2m",
    Italic = ansiEscape + "[3m",
    Underscore = ansiEscape + "[4m",
    Blink = ansiEscape + "[5m",
    Reverse = ansiEscape + "[7m",
    Hidden = ansiEscape + "[8m",
    StrikeThrough = ansiEscape + "[9m",
    
    FgBlack = ansiEscape + "[30m",
    FgRed = ansiEscape + "[31m",
    FgGreen = ansiEscape + "[32m",
    FgYellow = ansiEscape + "[33m",
    FgBlue = ansiEscape + "[34m",
    FgMagenta = ansiEscape + "[35m",
    FgCyan = ansiEscape + "[36m",
    FgWhite = ansiEscape + "[37m",
    FgGray = ansiEscape + "[90m",
    
    BgBlack = ansiEscape + "[40m",
    BgRed = ansiEscape + "[41m",
    BgGreen = ansiEscape + "[42m",
    BgYellow = ansiEscape + "[43m",
    BgBlue = ansiEscape + "[44m",
    BgMagenta = ansiEscape + "[45m",
    BgCyan = ansiEscape + "[46m",
    BgWhite = ansiEscape + "[47m",
    BgGray = ansiEscape + "[100m",
}


// /**
//  * quick lookup table for color groups
//  */
// let colorTable: Record<string, consoleColor> = {

//     "info": consoleColors.FgWhite,
//     "warning": consoleColors.FgYellow,
//     "error": consoleColors.FgRed,
//     "success": consoleColors.FgGreen,
//     "counter": consoleColors.FgCyan,
//     "init": consoleColors.FgWhite,
//     "crash": consoleColors.FgRed,
//     "group": consoleColors.FgGray,

//     "date": consoleColors.FgGray,
//     "who": consoleColors.FgMagenta
// }  

// quick access ansi code sequences

const clearEntireLineCODECursorEnd = ansiEscape + "[0K";
const clearEntireLineCODEStartCursor = ansiEscape + "[1K";
const clearEntireLineCODE = ansiEscape + "[2K";
const clearScrenDownCODE = ansiEscape + "[0J";
const clearEntireBuffer = ansiEscape + "[3J";
const hideCursorCODE = ansiEscape + "[?25l";
const showCursorCODE = ansiEscape + "[?25h";


const alternateBufferCODE = ansiEscape + "[?1049h";
const alternateBufferCODEExit = ansiEscape + "[?1049l";


/**
 * returns unified formated error
 * 
 * example:
 * ```js
 * formatTaskError("superTask", error);
 * ```
 * 
 * @param taskName the name of the task
 * @param error the error
 * @returns `The error with the task: '${taskName}'. The error message:\n${formatError(error)}\n`
 * 
 * @version 1.3.0
 * @since 1.0.1
 */
function formatTaskError(taskName: string, error: any): string{
    return `The error with the task: '${taskName}'. The error message:\n${formatError(error)}\n`;
}

/**
 * formats an error to allow the stack view
 * @param error some kind of error
 * @returns the formated string
 * 
 * @version 1.3.0
 * @since 1.0.0
 */
const formatError = (error: any): string => {
    return typeof error === "object" && Object.hasOwn(error, "stack") ? error.stack : error;
}

const textBoxPrefix: string = `${consoleColors.Reset}> ${consoleColors.FgYellow} `;

/**
 * @deprecated
 * 
 * USE: formatViewTextbox instead or even printTextBox!
 * 
 * prints the viewTextbox
 * 
 * @version 1.3.0
 * @since 1.1.0
 * @see printTextBox
 * @see formatViewTextbox
 */
function printViewTextbox(text: string = "", stream: Writable | streamWrapper<withWriteFunc> = process.stdout){
    // i know that it's safe. i wont write a guard closure only to find out the function on writable and streamWrapper is identical!
    stream.write(textBoxPrefix + text);
}





/**
 * generate an ansi code sequence for absolute cursor
 * @param {number} x
 * @param {number} y
 * @returns {string} sequence
 *
 * @version 1.3.0
 * @since 1.3.0
 */
function cursorAbs(x: number, y: number): string{
    return `${ansiEscape}[${y};${x}H`;
}

/**
 *  generate an ansi code sequence to absolute column
 * @param x 
 * @returns {string} sequence
 * 
 * @version 1.3.0
 * @since 1.3.0
 */
function cursorAbsColumn(x: number): string{
    return `${ansiEscape}[`;
}

/**
 * generate an ansi code sequence for relative cursor
 * @param {number} x
 * @param {number} y
 * @returns {string} sequence
 *
 * @version 1.3.0
 * @since 1.3.0
 */
function cursorRel(x: number, y: number): string{
    let s = "";

    // right
    if(x > 0){
        s += ansiEscape + "[" + x + "C";
    }
    // left
    else if(x < 0){
        s += ansiEscape + "[" + -x + "D";
    }

    // top
    if(y > 0){
        s += ansiEscape + "[" + y + "C";
    }
    // down
    else if(y < 0){
        s += ansiEscape + "[" + -y + "D";
    }

    return s
}


/**
 * the function to combine colors
 * 
 * USE IT TO ENSURE THE COMPATIBILITY WITH THE NEXT VERSION
 * 
 * IT DOESNT WORK with colors created with libraries like chalk or with generateAnsiColor
 * 
 * example:
 * ```js
 *  const code = combinecolors(consoleColor.FgRed, consolecolor.Reverse);
 * ```
 * 
 * @param {...consoleColor[]} colors
 * @returns {consoleColorsMulti} the combined colors
 * 
 * @version 1.3.0
 * @since 1.2.0
 */
function combineColors(...colors: consoleColor[]): consoleColorsMulti{
    let toReturn: consoleColorsMulti = "";

    for(let color of colors){
        toReturn += color;
    }

    return toReturn;
}

/**
 * a quick lookup table for minecraft colors
 * 
 * @internal
 * 
 * @version 1.3.0
 * @since 1.3.0
 */
const minecraftColorPallete: Record<string, consoleColor> = {
    "1": consoleColors.FgBlack,
    "2": consoleColors.FgBlue,
    "3": consoleColors.FgYellow,
    "4": consoleColors.FgMagenta,
    "5": consoleColors.FgRed,
    "6": consoleColors.FgGreen,
    "7": consoleColors.FgCyan,
    "8": consoleColors.FgGray,

    "9": consoleColors.Bright,
    "0": consoleColors.Dim,

    // "9": combineColors(consoleColors.FgBlack, consoleColors.Bright),
    // "0": combineColors(consoleColors.FgBlue, consoleColors.Bright),
    // "a": combineColors(consoleColors.FgYellow, consoleColors.Bright),
    // "b": combineColors(consoleColors.FgMagenta, consoleColors.Bright),
    // "c": combineColors(consoleColors.FgRed, consoleColors.Bright),
    // "d": combineColors(consoleColors.FgGreen, consoleColors.Bright),
    // "e": combineColors(consoleColors.FgCyan, consoleColors.Bright),
    // "g": combineColors(consoleColors.FgGray, consoleColors.Bright),    

    // "h": combineColors(consoleColors.FgBlack, consoleColors.Dim),
    // "i": combineColors(consoleColors.FgBlue, consoleColors.Dim),
    // "j": combineColors(consoleColors.FgYellow, consoleColors.Dim),
    // "k": combineColors(consoleColors.FgMagenta, consoleColors.Dim),
    // "l": combineColors(consoleColors.FgRed, consoleColors.Dim),
    // "m": combineColors(consoleColors.FgGreen, consoleColors.Dim),
    // "n": combineColors(consoleColors.FgCyan, consoleColors.Dim),
    // "o": combineColors(consoleColors.FgGray, consoleColors.Dim),  
    
    "a": consoleColors.BgBlack,
    "c": consoleColors.BgBlue,
    "d": consoleColors.BgYellow,
    "e": consoleColors.BgMagenta,
    "g": consoleColors.BgRed,
    "h": consoleColors.BgGreen,
    "j": consoleColors.BgCyan,
    "k": consoleColors.BgGray,

    "i": consoleColors.Italic,
    "v": consoleColors.Reverse,
    "u": consoleColors.Underscore,
    "s": consoleColors.StrikeThrough,
    "b": consoleColors.Blink,

    "f": consoleColors.FgWhite,

    "r": consoleColors.Reset
}

/**
 * a lookup of an interpreter of variables
 */
type varTableType = Record<string, string | object> & {
    interpreter?: (data: string) => Promise<string | Buffer>
};


/**
 * uses standard template on something
 * @param from starting string
 * @param varTable variable list
 * @returns parsed string
 * 
 * @version 1.3.6
 * @since 1.3.0
 */
async function templateReplacer(from: string, varTable: varTableType = {}): Promise<string>{
    let toRet: string[] = []; // the result of using a template using a varTable. It will be returned. 
    // string[] are like string builders in java. they're faster in some scenarios in javascript
    // strings are inmuttable in javascript, so yeah. it would use more memory and be slower otherwise

    // iterate through every single character in the provided template
    for(let i = 0; i < from.length; i++){
        const char = from[i]; // <- gets a const (it's faster in javascript than iterating using of or in)

        // use a switch to detect special characters
        switch(char){
            // paragraph (a special character; a section sign) -> in the case of templates it's a quick color modifier
            // inspired by minecraft color system (link: https://minecraft.fandom.com/wiki/Formatting_codes)
            case "§":
                i++; // skip to the next character, so we can get the code of color later

                // if there's an additional character after that sign
                if(i < from.length){
                    const charToGetFromPallete = from[i]; // get color code

                    // however if there's was no more characters, then add it that sign directly instead of formatting
                    // it's not really neccessary, but typescript wants that due to type checking
                    if(!charToGetFromPallete){
                        toRet.push("§");
                        break; // skip that iteration, aka parse the next character
                    }

                    // however if there's was no color with that code, then add it that sign directly instead of formatting
                    if(!Object.hasOwn(minecraftColorPallete, charToGetFromPallete)){
                        toRet.push("§" + charToGetFromPallete);
                        break; // skip that iteration, aka parse the next character
                    }

                    // add color ASCII codes
                    toRet.push(minecraftColorPallete[charToGetFromPallete]);
                    break;
                }

                // however if there's was no more characters, then add it that sign directly instead of formatting
                toRet.push("§");
                break;
            // variables {VARIABLENAME} parsing
            case "{":
                i++; // skip to the next charater

                let startI: number = i; // the start of current value to traverse through
                let cur: string | object = varTable; // the start of traversal (head)

                // LOOP to traverse through var table in the attempt of finding the right variable name
                while(
                    i < from.length // if somehow we went out of bounds, then just ditch it
                ){
                    // if there's a new value to traverse through. It also catches the edge case if there's no name like:
                    // {} or {da.}
                    if(from[i] === "." || from[i] === "}"){
                        const nameToTraverse: string = from.slice(startI, i).trim(); // get the value to traverse and trim that value to allow { VALUENAME }

                        // if somehow it's empty (that edge case mentioned before)
                        if(nameToTraverse.length === 0){
                            throw new ReferenceError("Was unable to traverse using an empty string");
                        }

                        // because we are at } in {meow} or . in {meow.next} we have to skip to the next character in case there's more values to traverse
                        // if there's no more values to traverse. it wont be used anyway, so being out of bounds there is okay as startI is not used then
                        startI = i + 1;

                        // if current head of traversal is not an object. then we can't traverse through it
                        // it also allows to traverse through arrays: {ar.0} {ar.1} because javascript arrays are objects
                        if(typeof cur !== "object"){
                            throw new ReferenceError("Unknown reference to " + nameToTraverse);
                        }

                        // traverse!
                        cur = cur[nameToTraverse as keyof typeof cur];

                        // if value is undefined or cur, then we can be sure that there's no appropiate value
                        if(cur === undefined || cur === null){
                            throw new ReferenceError("Unknown reference to " + nameToTraverse);
                        }
                    }

                    if(from[i] === "}") break; // if {} was closed, then it's no longer a variable name

                    i++; // if it's still a name, then increase the current character count
                }

                // if it's an object, then of course YOU CAN DIPLAY IT
                // Buffer.isBuffer(cur) allow to check for buffer like variables: strings, buffers themselves, numbers or booleans
                if(typeof cur === "object" && !Buffer.isBuffer(cur)){
                    throw new ReferenceError("You can't reference anything else than strings, buffers, numbers or booleans");
                }

                // push it but also change it to a string because that's an ducking array of strings
                toRet.push(String(cur));

                // skip other stuff till } (it's a safe guard that mostly is for typescript purposes). I dont even know if it's used
                if(
                    !(i < from.length) ||
                    from[i] != "}"
                ){
                    throw new SyntaxError("} is missing");
                }

                break; // to the next character (we should be at } in every possible scenario)

            // parsing of commands: ${command} -> the usage of provided interpreter (it should be provided at varTable.intepreter()) and be of type: async (data: string) => string
            // it also allows to print § by $$
            // it also allows for quick variables: $A -> {A} where a is only one sign! | $0 -> {0} $a -> {a}
            case "$":
                i++; // to the next character

                // get the current character
                const numChar = from[i];
                if(!numChar){
                    throw new SyntaxError("$ requires next data to be passed");
                }
                
                // if it's $, then
                if(numChar === "$"){
                    toRet.push("§");
                    break; // parse next char
                }

                
                // if it's an interpreter
                if(numChar === "{"){
                    i++; // next character then!


                    const temp: string[] = []; // a list of strings to join later
                    let g: number = i; // start of the current string
                    while(
                        i < from.length
                    ){
                        // \} = } instead of ending
                        if(
                            from[i] === "\\"
                            &&
                            i + 1 < from.length
                            &&
                            from[i + 1] === "}"
                        ){
                            if(g !== i){
                                temp.push(
                                    from.slice(g, i)
                                );         
                            }


                            temp.push("}");
                            i += 2;
                            g = i;
                        }

                        // in case there's end
                        if(from[i] == "}"){
                            temp.push(
                                from.slice(g, i)
                            );
                            break; // break from that loop
                        }


                        i++; // next character to consume
                    }

                    // get a new string to use in the attached interpreter
                    const toUse = temp.join("");

                    // check if there's interpreter attached to varTable
                    if(!varTable.interpreter){
                        throw new Error("no interpreter");
                    }
                    
                    // use the intepreter
                    toRet.push(String(await varTable.interpreter(toUse)));

                    // if there's no ending, then be angry!
                    if(from[i] !== "}"){
                        throw new SyntaxError("} expected");
                    }


                    break; // parse next characters outside of that block
                }


                // quick variables: $A -> {A} where a is only one sign! | $0 -> {0} $a -> {a}:
                
                // check if there's a reference to that
                if(!Object.hasOwn(varTable, numChar)){
                    throw new ReferenceError("Unknown reference to " + numChar);
                }

                // if there is, then push it
                toRet.push(String(varTable[numChar]));

                break;
            // \CHAR escape sequence
            case "\\":
                i++; // next character

                // if \ was put at the end of the template, then just print \
                if(i >= from.length){
                    toRet.push("\\");
                    break;
                }

                // get the code
                const specialChar = from[i];

                // if \ was put at the end of the template, then just print \
                if(!specialChar){
                    toRet.push("\\");
                    break;
                }

                switch(specialChar){
                    case "b":
                        toRet.push("\b");
                        break;
                    case "r":
                        toRet.push("\r");
                        break;
                    case "f":
                        toRet.push("\f");
                        break;
                    case "v":
                        toRet.push("\v");
                        break;
                    case "0":
                        toRet.push("\0");
                        break;
                    case "n":
                        toRet.push("\n");
                        break;
                    case "t":
                        toRet.push("\t");
                        break;
                    // \a is a custom escape character that points to ansiEscape code
                    // it's equivalent to \x1B or 
                    case "a":
                    case "e": 
                        toRet.push(ansiEscape);
                        break;
                    // \0 is currently not allowed
                    // case "0":
                    //     toRet.push("\0s");
                    //     break;
                    // hexademical \xAB
                    case "x":
                        i++;
                        const firstChar = from[i];

                        if(!firstChar){
                            toRet.push("\\x");
                            break;
                        }

                        i++;
                        const secondChar = from[i];

                        if(!secondChar){
                            toRet.push("\\x"); toRet.push(firstChar);
                            break;
                        }

                        const toAdd = String.fromCharCode(
                            Number.parseInt(firstChar, 16) * 16
                            +
                            Number.parseInt(secondChar, 16)
                        );

                        toRet.push(toAdd);
                        break;
                    // \cC where C is the code is an alias to §C where C is the code
                    case "c":
                        i++;
                        if(i < from.length){
                            const charToGetFromPallete = from[i];

                            if(!charToGetFromPallete){
                                toRet.push("\\c");
                                break;
                            }

                            if(!Object.hasOwn(minecraftColorPallete, charToGetFromPallete)){
                                toRet.push("\\c"); toRet.push(charToGetFromPallete);
                                break;
                            }

                            toRet.push(minecraftColorPallete[charToGetFromPallete]);
                            break;
                        }

                        toRet.push("\\c");
                        
                        break;
                    // if there's no dedicated special usage then just print the code \2 -> 2
                    default:
                        toRet.push(specialChar);
                        break; 
                }
                break; // next char
            default:
                toRet.push(char); // if it's not a special template character, then just print that character
        }
    }


    return toRet.join(""); // join all parsed data and return it
}

// function capitalize(text: string): string{
//     const data: string[] = [];

//     for(let i = 0; i < text.length; i++){
//         if(i === 0 || text[i - 1] === " ") data.push(text[i].toUpperCase());
//         else data.push(text[i]);
//     }

//     return data.join("");
// }

/**
 * capitalize characters
 * @param {string} text 
 * @returns {string} capitalized text
 * 
 * @version 1.3.0
 * @since 1.3.0
 */
function capitalize(text: string): string{
    return text.replace(/\b\w/g, c => c.toUpperCase());
}




export {
    multiLineConstructor,
    consoleColor, consoleColorsMulti, consoleColorRGB, allColorType,
    generateAnsiColor,
    consoleColors,
    combineColors,
    formatTaskError, formatError,
    printViewTextbox,

    textBoxPrefix,
    ansiEscape,
    clearEntireLineCODE,
    clearEntireLineCODECursorEnd,
    clearEntireLineCODEStartCursor,
    clearScrenDownCODE,
    clearEntireBuffer,
    hideCursorCODE,
    showCursorCODE,
    cursorAbs,
    cursorRel,
    cursorAbsColumn,

    minecraftColorPallete,
    templateReplacer,

    capitalize,


    alternateBufferCODE,
    alternateBufferCODEExit
}