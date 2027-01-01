/*
    TOOLS commandCollection

    PURPOSE: a tool that treats commands like an array with additional functions
    ESSENTIAL: YES
    DATE OF CREATION: circa 2025
    WARNINGS: A lot of apis relay on this, even though it is a tool to ease operating with commands
    ADDITIONAL INFORMATION: 
*/

import { InspectOptions, InspectOptionsStylized, inspect } from "util";
import { cmdcallback, cmdTable, commandCompound, unifiedCommandTypes } from "../apis/commands/types.js";
import { ansiEscape, consoleColors } from "../texttools.js";
import { logSystemError } from "../ultrabasic.js";

/**
 * options of a command collection
 * 
 * @version 1.3.0
 * @since 1.3.0
 */
interface commandCollectionOptions{
    /**
     * whether to it is a readonly
     * 
     * @version 1.3.0
     * @since 1.3.0
     */
    readonly?: boolean
}

/**
 * It's just a completed dataset, not creating one
 * 
 * @version 1.3.0
 * @since 1.3.0
 */
type commandCollectionOptionsReq = Required<commandCollectionOptions>;


const commandCollectionOptionsReq_DEFAULT: commandCollectionOptionsReq = {
    readonly: false
}

class commandCollectionError extends logSystemError{};


/**
 * a function that is used to filter a command collection
 * 
 * @param {unifiedCommandTypes} obj
 * @param {string} [name] 
 * @returns {boolean} True to keep it. False to reject it
 */
type filterCallback = ((obj: unifiedCommandTypes, name: string) => boolean) | ((obj: unifiedCommandTypes) => boolean);

/**
 * a HIGH Level command Collection
 * 
 * @version 1.3.5
 * @since 1.3.0
 */
class commandCollection{
    /**
     * @private
     * 
     * an internal list of commands
     * 
     * @version 1.3.0
     * @since 1.3.0
     */
    #cmdTable: cmdTable = {}
    /**
     * @private
     * options
     * 
     * @version 1.3.0
     * @since 1.3.0
     */
    #options: commandCollectionOptionsReq;

    /**
     * 
     * @param {cmdTable | commandCollection} [from] from what to create
     * @param {commandCollectionOptions} [options] options
     */
    constructor(from: cmdTable | commandCollection = {}, options: commandCollectionOptions = {}){
        if(from instanceof commandCollection){
            Object.assign(
                this.#cmdTable, {
                    ...from.get(true)
                }
            )
        }
        else{
            Object.assign(
                this.#cmdTable,
                {
                    ...from
                }
            );
        }

        this.#options = {...commandCollectionOptionsReq_DEFAULT};
        Object.assign(this.#options, options);
    }


    /**
     * Gets all names of command
     * @returns {string[]}
     * @version 1.3.5
     * @since 1.3.5
     */
    keys(){
        return Object.keys(this.#cmdTable);
    }

    /**
     * copies a command collection and returns it
     * @param {commandCollectionOptions} [usedOptions] allows you to change options
     * @returns {commandCollection} the copy
     * @version 1.3.0
     * @since 1.3.0
     */
    copy(usedOptions: commandCollectionOptions = this.#options): commandCollection{
        return new commandCollection(this, usedOptions);
    }

    /**
     * clears a command collection and returns itself
     * @returns {commandCollection}
     * @version 1.3.0
     * @since 1.3.0
     */
    clear(): commandCollection{
        if(this.#options.readonly){
            throw new commandCollectionError("That command collection is readonly!");
        }

        this.#cmdTable = {};
        return this;
    }

    /**
     * filters results using a designated function and returns it
     * 
     * It creates a copy and filters that copy!
     * 
     * @param {filterCallback} filterFunction a function that takes (name: string, obj: unifiedCommandTypes) and returns boolean
     * @returns {commandCollection} filtered collection
     * @version 1.3.5
     * @since 1.3.5
     */
    filter(
        filterFunction: filterCallback
    ): commandCollection{
        const toCr: cmdTable = {};

        for(const name of Object.keys(this.#cmdTable)){

            const obj: unifiedCommandTypes = this.#cmdTable[name];
            const result: boolean = filterFunction(obj, name);

            if(result){
                toCr[name] = obj;
            }
        }

        return new commandCollection(toCr, this.#options);
    }


    /**
     * Excludes certain elements that also appears in another collection or table
     * 
     * It only checks by names!
     * 
     * NOTE: it does not return a new collection. It edites it!
     * 
     * @param {commandCollection | cmdTable} that other thing to compare with
     * @returns {commandCollection} the edited collection
     * @version 1.3.5
     * @since 1.3.5
     */
    exclude(
        that: commandCollection | cmdTable
    ): commandCollection{
        if(this.#options.readonly){
            throw new commandCollectionError("That command collection is readonly!");
        }


        let useToCompare;
        if(that instanceof commandCollection){
            useToCompare = that.get();
        }
        else useToCompare = that;


        const newObj: cmdTable = {};

        for(const name of Object.keys(this.#cmdTable)){
            if(
                Object.hasOwn(useToCompare, name)
            ) continue;

            newObj[name] = this.#cmdTable[name]
        }

        this.#cmdTable = newObj;
    
        return this;
    }

    /**
     * filters commands by name
     * 
     * It basically a faster and more elegant of using filter()
     * 
     * It returns a copy. It doesn't edit it
     * 
     * @param {string[]} names names to return
     * @returns {commandCollection} collection with only those names
     * @version 1.3.0
     * @since 1.3.0
     */
    names(...names: string[]): commandCollection{
        const toCr: cmdTable = {};

        for(const name of Object.keys(this.#cmdTable)){
            if(names.includes(name)) toCr[name] = this.#cmdTable[name];
        }

        return new commandCollection(toCr, this.#options);
    }

    /**
     * it returns a collection with only one selected  category
     * 
     * It returns a copy. It doesn't edit it
     * 
     * @param {string} category 
     * @returns {commandCollection}
     * @version 1.3.1
     * @since 1.3.1
     * @see this.categories
     */
    category(category: string): commandCollection{
         const toCr: cmdTable = {};

        for(const name of Object.keys(this.#cmdTable)){
            const ctgr = this.#cmdTable[name].categories || [];

            if(ctgr.includes(category)) toCr[name] = this.#cmdTable[name];
        }

        return new commandCollection(toCr, this.#options);       
    }

    /**
     * it returns a collection with only selected categories
     * 
     * It returns a copy. It doesn't edit it
     * 
     * @param {...string[]} listOfThem 
     * @returns {commandCollection}
     * @version 1.3.1
     * @since 1.3.1
     * @see this.category
     */
    categories(...listOfThem: string[]): commandCollection{
         const toCr: cmdTable = {};

        for(const name of Object.keys(this.#cmdTable)){
            const ctgr = this.#cmdTable[name].categories || [];

            let letBe: boolean = false;

            for(const one of listOfThem){
                if(ctgr.includes(one)){
                    letBe = true;
                    break;
                }
            }

            if(letBe) toCr[name] = this.#cmdTable[name];
        }

        return new commandCollection(toCr, this.#options);       
    }

    /**
     * returns only aliases
     * 
     * @version 1.3.0
     * @since 1.3.0
     */
    get aliases(): commandCollection{
        const toRet: cmdTable = {};

        for(const [name, data] of Object.entries(this.#cmdTable)){
            if(data.isAlias){
                toRet[name] = data;
            }
        }

        return new commandCollection(toRet, this.#options);
    }

    /**
     * returns only orginal commands
     * 
     * @version 1.3.0
     * @since 1.3.0
     */
    get orginals(): commandCollection{
        const toRet: cmdTable = {};

        for(const [name, data] of Object.entries(this.#cmdTable)){
            if(!data.isAlias){
                toRet[name] = data;
            }
        }

        return new commandCollection(toRet, this.#options);
    }

    /**
     * returns the amount of commands
     * 
     * @version 1.3.0
     * @since 1.3.0
     */
    get length(){
        return Object.keys(this.#cmdTable).length;
    }

    /**
     * It allows to get saved command table
     * @param {boolean} [asCopy] Whether to return a copy or an orginal command table. It defaults to true 
     * @returns {cmdTable}
     * @version 1.3.0
     * @since 1.3.0
     */
    get(asCopy: boolean = true){
        if(asCopy)
        return {...this.#cmdTable};

        return this.#cmdTable;
    }

    /**
     * extends the collection by additional commands
     * 
     * NOTE: it does not return a new collection. It edites it!
     * 
     * @param {cmdTable | commandCollection} by additional commands
     * @param {boolean} [edit] whether to allow overwritting existing data. It defaults to true. No error is thrown
     * @returns {commandCollection} collection
     * @version 1.3.0
     * @since 1.3.0
     */
    extend(by: cmdTable | commandCollection, edit: boolean = false): commandCollection{
        if(this.#options.readonly){
            throw new commandCollectionError("That command collection is readonly!");
        }

        if(by instanceof commandCollection){
            by = by.get();
        }

        const cp: cmdTable = {};

        for(const name of Object.keys(by)){
            if(
                !Object.hasOwn(this.#cmdTable, name) || (
                    edit &&
                    this.#cmdTable[name].changeable
                )

            ){
                cp[name] = by[name];
            }   
        }
        

        Object.assign(this.#cmdTable, cp);

        return this;
    }

    /**
     * allows to remove a command from a collection
     * @param {string} name 
     * @param {boolean} [ignoreError] Whether to ignore errors. It defaults to false
     * @returns {commandCollection}
     * @throws {commandCollectionError} if a command collection is readonly
     * @throws {commandCollectionError} if a command with that name doesn't exist. Prior to 1.3.7 it was a logSystemError. It can be supressed with ignoreError
     * @throws {commandCollectionError} If a command with that name is not changeable. Prior to 1.3.7 it was a logSystemError. It can be supressed with ignoreError
     * @version 1.3.7
     * @since 1.3.0
     */
    removeCommand(name: string, ignoreError: boolean = false): commandCollection{
        if(this.#options.readonly){
            throw new commandCollectionError("That command collection is readonly!");
        }

        if(!Object.hasOwn(this.#cmdTable, name)){
            if(!ignoreError){
                throw new commandCollectionError(`command named '${name}' doesn't exist`);
            }

            return this;
        }

        if(!this.#cmdTable[name].changeable){
            if(!ignoreError){
                throw new commandCollectionError(`command named '${name}' is not changeable!`);
            }

            return this;
        }

        delete this.#cmdTable[name];
        return this;
    }

    /**
     * allows to remove commands from a collection
     * 
     * It relies on this.removeCommand()
     * 
     * @param {...string[]} names 
     * @returns {commandCollection} itself
     * @throws {commandCollectionError} if a command collection is readonly
     * @throws {commandCollectionError} if a command with that name doesn't exist. Prior to 1.3.7 it was a logSystemError
     * @throws {commandCollectionError} If a command with that name is not changeable. Prior to 1.3.7 it was a logSystemError
     * @version 1.3.0
     * @since 1.3.0
     * @see this.removeCommand()
     */
    removeCommands(...names: string[]): commandCollection{
        if(this.#options.readonly){
            throw new commandCollectionError("That command collection is readonly!");
        }

        for(const name of names){
            this.removeCommand(name);
        }

        return this;
    }

    /**
     * allows you to register a command
     * @param {string} name 
     * @param {unifiedCommandTypes} data 
     * @param {boolean} [edit] It defaults to false 
     * @param {boolean} [ignoreError] It Defaults to false
     * @returns {commandCollection} itself
     * @throws {commandCollectionError} if that collection is readonly
     * @throws {commandCollectionError} if that command already exist and edit is false. Prior to 1.3.7 it was logSystemError
     * @throws {commandCollectionError} if that command does exist and is not changeable and ignoreError is false. Prior to 1.3.7 it was logSystemError
     * @throws {commandCollectionError} if no callback is set and it's not an alias and ignoreError is false. Prior to 1.3.7 it was logSystemError
     * @version 1.3.0
     * @since 1.3.0
     */
    registerCommand(name: string, data: unifiedCommandTypes, edit: boolean = false, ignoreError: boolean = false): commandCollection{
        // check whether options is readonly
        if(this.#options.readonly){
            throw new commandCollectionError("That command collection is readonly!");
        }
        
        // basic checking of ability to edit/add it
        if(Object.hasOwn(this.#cmdTable, name)){
            if(!edit){
                throw new commandCollectionError(`command named '${name}' does exist`);
            }

            if(!this.#cmdTable[name].changeable){
                if(!ignoreError){
                    throw new commandCollectionError(`command named '${name}' is not changeable!`);
                }

               return this;
            }
        }

        // data verification
        if(!data.isAlias && !data.callback){
            if(!ignoreError)
            throw new commandCollectionError("The callback must be set for no alias.");

            return this;
        }

        // create final data if it's an alias
        if(data.isAlias){
            this.#cmdTable[name] = {
                usageinfo: undefined,
                desc: undefined,
                longdesc: undefined,
                hidden: typeof data.hidden === "boolean" ? data.hidden : true,
                changeable: typeof data.changeable === "boolean" ? data.changeable : true,
                isAlias: true,
                aliasName: data.aliasName as string,
                callback: undefined,
                async: undefined,
                minver: data.minver,
                maxver: data.maxver,
                categories: data.categories || []
            }

            return this;
        }

        // create final data in other cases
        // it will WORK, i wont waste 5 hours to try convince typescript
        // @ts-ignore
        this.#cmdTable[name] = {
            usageinfo: data.usageinfo ? data.usageinfo : `${name} [<arguments...>] ~(usage not specified)`,
            desc: data.desc ? data.desc : "no description",
            longdesc: data.longdesc ? data.longdesc : "no long description",
            hidden: typeof data.hidden === "boolean" ? data.hidden : false,
            changeable: typeof data.changeable === "boolean" ? data.changeable : true,
            isAlias: false,
            aliasName: undefined,
            callback: data.callback,
            async: typeof data.async === "boolean" ? data.async : false,
            minver: data.minver,
            maxver: data.maxver,
            categories: data.categories || []
        };

        return this;
    }

    /**
     * allows you to register a command (short)
     * 
     * it built upon this.registerCommand()
     * 
     * @param {commandCompound} cmdCom 
     * @param {boolean} [edit] It defaults to false 
     * @param {boolean} [ignoreError] It Defaults to false
     * @returns {commandCollection} itself
     * @throws {commandCollectionError} if that collection is readonly
     * @throws {commandCollectionError} if that command already exist and edit is false. Prior to 1.3.7 it was logSystemError
     * @throws {commandCollectionError} if that command does exist and is not changeable and ignoreError is false. Prior to 1.3.7 it was logSystemError
     * @throws {commandCollectionError} if no callback is set and it's not an alias and ignoreError is false. Prior to 1.3.7 it was logSystemError
     * @version 1.3.0
     * @since 1.3.0
     */
    registerCommandShort(
        cmdCom: commandCompound, 
        edit: boolean = false,
        ignoreError: boolean = false
    ): commandCollection{
        this.registerCommand(cmdCom.name, cmdCom.data, edit, ignoreError);

        return this;
    }

    /**
     * allows you to register a command (short)
     * 
     * it built upon this.registerCommand()
     * 
     * @param { Array<commandCompound>} data
     * @param {boolean} [edit] It defaults to false 
     * @param {boolean} [ignoreError] It Defaults to false
     * @returns {commandCollection} itself
     * @throws {commandCollectionError} if that collection is readonly
     * @throws {commandCollectionError} if that command already exist and edit is false. Prior to 1.3.7 it was logSystemError
     * @throws {commandCollectionError} if that command does exist and is not changeable and ignoreError is false. Prior to 1.3.7 it was logSystemError
     * @throws {commandCollectionError} if no callback is set and it's not an alias and ignoreError is false. Prior to 1.3.7 it was logSystemError
     * @version 1.3.0
     * @since 1.3.0
     */
    multiCommandRegister(
        data: Array<commandCompound>,
        edit: boolean = false,
        ignoreError: boolean = false
    ): commandCollection{

        for(const one of data){
            this.registerCommandShort(one, edit, ignoreError);
        }

        return this;
    }

    /**
     * @deprecated
     * 
     * legacy register command
     * 
     * DONT USE IN NEW PROJECTS
     * 
     * it doesnt allow you to edit command afterwards by default, due to compatibility reasons!
     * 
     * It's a function to ease the transition from the old command system!
     * 
     * it built upon this.registerCommand()
     * 
     * @param {string} name the command name
     * @param {string} usage the command usage
     * @param {string} shortdesc short description
     * @param {string} longdesc long description
     * @param {cmdcallback} callback callback
     * @returns {commandCollection} itself
     * @version 1.3.0 
     * @since 1.3.0 
     */
    registerCommandLegacy(
        name: string,
        usage: string,
        shortdesc: string,
        longdesc: string,
        callback: cmdcallback
    ): commandCollection{
        this.registerCommand(name, {
            usageinfo: usage,
            desc: shortdesc,
            longdesc: longdesc,
            hidden: false,
            changeable: false,
            isAlias: false,
            callback: callback
        });

        return this;
    }

    [Symbol.toStringTag](){
        return "[" + Object.keys(this.#cmdTable).join(", ") + "]";
    }

    [inspect.custom](depth: number, options: InspectOptions, inspect: (value: any, opts?: InspectOptionsStylized) => string): string{
        let al = Object.keys(this.#cmdTable);

        al = al.filter(
            (s) => {
                const cmdData = this.#cmdTable[s];
                if(!cmdData) return false;

                if(cmdData.hidden && !options.showHidden) return false;
            }
        )

        al = al.slice(0, (options.maxArrayLength || 0) + 1);

        if(options.colors){
            al = al.map((s) => `${consoleColors.FgMagenta}${s}${consoleColors.Reset}`);
        
             return `${consoleColors.FgRed}CommandCollection${consoleColors.Reset}(${al.join(", ")})`;
        }

        return `CommandCollection(${al.join(", ")})`;
    }

}


export {commandCollection}