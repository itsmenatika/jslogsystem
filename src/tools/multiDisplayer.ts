/*
    TOOLS multiDisplayer

    PURPOSE: make it easy to easily write colored stuff to the stream
    ESSENTIAL: YES
    DATE OF CREATION: circa 2024 (as a part of one file system) and circa 2025 as an module (with 1.1.0 version)
    WARNINGS: 
    ADDITIONAL INFORMATION: 
*/
import { consoleMultiWrite } from "../out.js";
import { getTerminalOPJTYPE } from "../programdata.js";
import { consoleColor, consoleColorRGB, consoleColors, consoleColorsMulti } from "../texttools.js";

/**
 * class to easily write colored stuff to the stream
 * 
 * @version 1.3.0
 * @since 1.1.0
 */
class multiDisplayer{
    private texts: string[] = [];
    private colors: Array<consoleColor | consoleColorsMulti | consoleColorRGB> = [];

    constructor(){}

    // static fromReadyString(text: string){
    //     const toReturn = new multiDisplayer();

    //     const codes = [];

    //     const ansiRegex = /\u001b\[[0-9;]*m/g;

    //     toReturn.colors = text.match(ansiRegex) || [];

    //     toReturn.texts = text.split(ansiRegex).filter(s => s);

    //     return toReturn;
    // }

    /**
     * adds the new characters (and) colors to displayer
     * 
     * for adding at the beginning, check: unshift()
     * 
     * @param {string} text the text to be added
     * @param {consoleColor | consoleColorsMulti} [colors] colors|color of that text. it's optional
     * 
     * @version 1.1.0
     * @since 1.1.0
     */
    push(text: string, colors?: consoleColor | consoleColorsMulti){
        this.texts.push(text);

        if(colors)
            this.colors.push(colors);
        else
            this.colors.push("");
    }

    /**
     * adds the new characters (and) colors to displayer at the beginning
     * 
     * for adding at the last place, check: push()
     * 
     * @param {string} text the text to be added
     * @param {consoleColor | consoleColorsMulti} [colors] colors|color of that text. It's optional
     * 
     * @version 1.1.2
     * @since 1.1.2
     */
    unshift(text: string, colors?: consoleColor | consoleColorsMulti){
        this.texts.unshift(text);

        if(colors)
            this.colors.unshift(colors);
        else
            this.colors.unshift("");
    }

    /**
     * pops the last element and returns it
     * @returns {[string, consoleColor | consoleColorsMulti]|[undefined, undefined]} the popped element in format like: [string, consoleColor | consoleColorsMulti] or [undefined, undefined] if there wasnt any object
     * 
     * @version 1.1.0
     * @since 1.1.0
     */
    pop(): [undefined | string, undefined | consoleColor | consoleColorsMulti]{
        return [this.texts.pop(), this.colors.pop()];
    }

    /**
     * shifts the first element and returns it
     * @returns {[string, consoleColor | consoleColorsMulti]|[undefined, undefined]} the shifted element in format like: [string, consoleColor | consoleColorsMulti] or [undefined, undefined] if there wasnt any object
     * 
     * @version 1.1.1
     * @since 1.1.1
     */
    shift(): [undefined | string, undefined | consoleColor | consoleColorsMulti]{
        return [this.texts.shift(), this.colors.shift()];
    }

    /**
     * returns the string without color table
     * @returns {string} the raw string
     * 
     * @version 1.2.0
     * @since 1.2.0
     */
    toRawString(): string {
        return this.texts.join("");
    }


    /**
     * returns the formated string
     * 
     * @returns {string} the formated string
     * 
     * @version 1.3.0
     * @since 1.3.0
     */
    getWhole(): string {
        let ret: string = "";

        for(let i = 0; i < this.texts.length; i++){
            ret += this.colors[i];
            ret += this.texts[i];
            ret += consoleColors.Reset;
        }

        return ret;
    }

    /**
     * allows you to use finally consoleWrite. It's required because js has no constructors
     * @param writeToFile parameter to be passed to consoleWrite. Leave it as undefined to leave it as default
     * @param clearObj whether to clear the arrays on that objects. Defaults to true
     * 
     * @version 1.3.0
     * @since 1.0.0
     */
    useConsoleWrite(
        writeToFile: boolean | undefined = true, 
        clearObj: boolean = true,
        terminal: getTerminalOPJTYPE = "main"
    ){
        // default of writeToFile
        if(writeToFile === undefined) writeToFile = true;

        // use consoleMultiWrite
        consoleMultiWrite(this.texts, this.colors, terminal, writeToFile);

        // clear objs
        if(clearObj){
            this.texts = [];
            this.colors = [];
        }
    }

    /**
     * clears the whole array
     * 
     * @version 1.1.0
     * @since 1.1.0
     */
    clear(){
        this.texts = [];
        this.colors = [];
    }
}


export {multiDisplayer}