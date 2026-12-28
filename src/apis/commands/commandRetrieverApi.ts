/*
    API commands/commandRetriever

    PURPOSE: to provide a global registry of commands that allows to quickly retrieve them by a name
    ESSENTIAL: YES
    DATE OF CREATION: 27.12.2026
    WARNINGS: Edit with caution. it heavily depends on command collection tool
    ADDITIONAL INFORMATION:
*/

import { commandCollection } from "../../tools/commandCollection.js";
import { cmdTable, commandCompound, unifiedCommandTypes } from "./types.js";

const globalCollection: Record<string | 'default', commandCollection> = {};

globalCollection['main'] = new commandCollection();



/**
 * checks whether a global registry exist
 * @param registry the name of registry 
 * @returns true if exists. false if not
 */
function isGlobalRegistry(registry: string): boolean{
    return Object.hasOwn(globalCollection, registry);
}

/**
 * lists a list of registries
 * @returns string[] names
 */
function listGlobalRegistries(): string[]{
    return Object.keys(globalCollection);
}


/**
 * registers a new global registry
 * @param registry name
 */
function newGlobalRegistry(registry: string): void{
    if(Object.hasOwn(globalCollection, registry)){
        throw new Error("Registry already exists");
    }

    globalCollection[registry] = new commandCollection();
}


/**
 * Removes registry
 * @param registry the name of the registry. It cant be main
 */
function removeGlobalRegistry(registry: string): void{
    if(registry === "main"){
        throw new Error("You cant remove the main registry!");
    }

    if(!Object.hasOwn(globalCollection, registry)){
        throw new Error("That registry doesnt exists");
    }    

    delete globalCollection[registry];
}

/**
 * registers a new global registry (fork)
 * @param registry name
 * @param newregistry new name
 */
function forkGlobalRegistry(registry: string, newRegistry: string): void{
    if(Object.hasOwn(globalCollection, newRegistry)){
        throw new Error("Registry already exists");
    }

    if(!Object.hasOwn(globalCollection, registry)){
        throw new Error("Registry doesnt exist");
    }

    globalCollection[newRegistry] = new commandCollection();

    globalCollection[newRegistry].extend(globalCollection[registry]);
}

/**
 * copies from one registry to another
 * @param registry name
 * @param newregistry the second name
 */
function copyFromOneRegistryToAnother(registry: string, newRegistry: string): void{
    if(!Object.hasOwn(globalCollection, newRegistry)){
        throw new Error("Registry doesnt exist");
    }

    if(!Object.hasOwn(globalCollection, registry)){
        throw new Error("Registry doesnt exist");
    }

    globalCollection[newRegistry].extend(globalCollection[registry]);
}





/**
 * register command in a selected global command registry
 * 
 * @param commandName command name
 * @param data command data
 * @param registry registry name. Defaults to main
 * @param edit whether to allow editting commands
 * @param ignoreError whether to ignore errors
 * @returns true if success or false if not
 */
function registerInGlobalRegistry(
    commandName: string, 
    data: unifiedCommandTypes, 
    registry: string = "main",
    edit?: boolean,
    ignoreError?: boolean
): boolean{


    if(!Object.hasOwn(globalCollection, registry)){

        if(!ignoreError)
        throw new Error("collection doesnt exist");

        return false;
    }


    globalCollection[registry].registerCommand(commandName, data, edit, ignoreError);


    return true;
}

/**
 * register command in a selected global command registry (short)
 * 
 * @param data command data
 * @param registry registry name. Defaults to main
 * @param edit whether to allow editting commands
 * @param ignoreError whether to ignore errors
 * @returns true if success or false if not
 */
function registerInGlobalRegistryShort(
    data: commandCompound,
    registry: string = "main",
    edit?: boolean,
    ignoreError?: boolean
): boolean{
    if(!Object.hasOwn(globalCollection, registry)){

        if(!ignoreError)
        throw new Error("collection doesnt exist");

        return false;
    }

    globalCollection[registry].registerCommandShort(data, edit, ignoreError);

    return true;
}


/**
 * register command in a selected global command registry (command table)
 * 
 * @param data command table
 * @param registry registry name. Defaults to main
 * @param edit whether to allow editting commands
 * @param ignoreError whether to ignore errors
 * @returns true if success or false if not
 */
function registerInGlobalRegistryCmdTable(
    data: cmdTable,
    registry: string = "main",
    edit?: boolean,
    ignoreError?: boolean
): boolean{
    if(!Object.hasOwn(globalCollection, registry)){

        if(!ignoreError)
        throw new Error("collection doesnt exist");

        return false;
    }

    globalCollection[registry].extend(data, edit);

    return true;
}


/**
 * it returns a collection (COPY)
 * @param registry name
 * @returns collection
 */
function getRegistryCollection(
    registry: string = "main"
): Readonly<commandCollection>{
    if(!Object.hasOwn(globalCollection, registry)){
        throw new Error("Registry doesnt exist");
    }

    return globalCollection[registry].copy({readonly: true});
}

/**
 * it returns a cmd table (COPY)
 * @param registry name
 * @returns cmd table
 */
function getRegistryCmdTable(
    registry: string = "main"
): Readonly<cmdTable>{
    if(!Object.hasOwn(globalCollection, registry)){
        throw new Error("Registry doesnt exist");
    }

    return globalCollection[registry].get(true);
}




/**
 * filters and get specified commands (copy)
 * @param registry 
 * @param names 
 * @returns cmd table
 */
function filterAndGetFromRegistry(
    registry: string = "main",
    names: string[]
): Readonly<cmdTable>{
    if(!Object.hasOwn(globalCollection, registry)){
        throw new Error("Registry doesnt exist");
    }
    
    return globalCollection[registry].names(...names).get(true);
}

/**
 * get names of registered commands
 * @param registry 
 * @param names 
 * @returns cmd table
 */
function namesOfRegistry(
    registry: string = "main"
): Readonly<string[]>{
    if(!Object.hasOwn(globalCollection, registry)){
        throw new Error("Registry doesnt exist");
    }
    
    return Object.keys(globalCollection[registry].get());
}

/**
 * removes an entry from the registry
 * @param registry the name of the registry. It cant be main
 * @param names an array of names to delete or name
 */
function removeFromGlobalRegistry(
    registry: string,
    names: string[] | string
): void{
    if(registry === "main"){
        throw new Error("it's not possible to remove from the main registry");
    }

    if(!Object.hasOwn(globalCollection, registry)){
        throw new Error("Registry doesnt exist");
    }

    if(typeof names === 'string'){
        if(!Object.hasOwn(globalCollection[registry], names)){
            throw new Error("that command doesnt exist");
        }

        // @ts-ignore
        delete globalCollection[registry][names];
        return;
    }
    
    for(const one of names){
        if(!Object.hasOwn(globalCollection[registry], one)){
            throw new Error("that command doesnt exist " + one);
        }

        // @ts-ignore
        delete globalCollection[registry][one];
    }
}


/**
 * a manager for those all functions
 */
class globalRetrieverManager{
    #registryName: string;


    /**
     * lists a list of registries
     * @returns string[] names
     */
    static listGlobalRegistries(): string[]{
        return listGlobalRegistries();
    }

    /**
     * registers a new global registry
     * @param registry name
     * @returns globalRetrieverManager
     */
    static new(registry: string): globalRetrieverManager{
        newGlobalRegistry(registry);

        return new globalRetrieverManager(registry);
    }

    /**
     * Removes registry
     * @param registry the name of the registry. It cant be main
     */
    static removeGlobalRegistry(registry: string): void{
        removeGlobalRegistry(registry);
    }

    /**
     * registers a new global registry (by fork)
     * @param oldName from
     * @param newName to
     * @returns globalRetrieverManager
     */
    static fork(oldName: string, newName: string): globalRetrieverManager{
        forkGlobalRegistry(oldName, newName);

        return new globalRetrieverManager(newName);
    }


    /**
     * checks whether a global registry exist
     * @returns true if exists. false if not
     */
    static exists(registry: string): boolean{
        return isGlobalRegistry(registry);
    }

    /**
     * copies from one registry to another
     * @param registry name
     * @param newregistry the second name
     */
    static copyFromOneRegistryToAnother(registry: string, newRegistry: string): void{
        copyFromOneRegistryToAnother(registry, newRegistry);
    }

    /**
     * copies from one registry to another
     * @param newregistry the second name
     */
    copyToAnotherRegistry(newRegistry: string): void{
        copyFromOneRegistryToAnother(this.#registryName, newRegistry);
    }

    /**
     * registers a new global registry (by fork)
     * @param registry to
     * @returns globalRetrieverManager
     */
    forkFromThatOneTo(registry: string): globalRetrieverManager{
        forkGlobalRegistry(this.#registryName, registry);

        return new globalRetrieverManager(registry);
    }


    constructor(registry: string = "main"){
        this.#registryName = registry;
    }

    getName(): string{ return this.#registryName; }

    /**
     * register command in a selected global command registry
     * 
     * @param commandName command name
     * @param data command data
     * @param collectionName registry name. Defaults to main
     * @param edit whether to allow editting commands
     * @param ignoreError whether to ignore errors
     * @returns true if success or false if not
     */
    registerInGlobalRegistry(
        commandName: string, 
        data: unifiedCommandTypes, 
        edit?: boolean,
        ignoreError?: boolean
    ): boolean{
        return registerInGlobalRegistry(commandName, data, this.#registryName, edit, ignoreError);
    }

    /**
     * register command in a selected global command registry (short)
     * 
     * @param data command data
     * @param collectionName registry name. Defaults to main
     * @param edit whether to allow editting commands
     * @param ignoreError whether to ignore errors
     * @returns true if success or false if not
     */
    registerInGlobalRegistryShort(
        data: commandCompound,
        edit?: boolean,
        ignoreError?: boolean
    ): boolean{
        return registerInGlobalRegistryShort(data, this.#registryName, edit, ignoreError);
    }

    /**
     * register command in a selected global command registry (command table)
     * 
     * @param data command table
     * @param registry registry name. Defaults to main
     * @param edit whether to allow editting commands
     * @param ignoreError whether to ignore errors
     * @returns true if success or false if not
     */
    registerInGlobalRegistryCmdTable(
        data: cmdTable,
        edit?: boolean,
        ignoreError?: boolean
    ): boolean{
        return registerInGlobalRegistryCmdTable(data, this.#registryName, edit, ignoreError);
    }

    /**
     * it returns a collection (COPY)
     * @param registry name
     * @returns collection
     */
    getRegistryCollection(): Readonly<commandCollection>{
        return getRegistryCollection(this.#registryName);
    }


    /**
     * it returns a cmd table (COPY)
     * @param registry name
     * @returns cmd table
     */
    getRegistryCmdTable(
        registry: string = "main"
    ): Readonly<cmdTable>{
        return getRegistryCmdTable(this.#registryName);
    }


    /**
     * filters and get specified commands (copy)
     * @param registry 
     * @param names 
     * @returns cmd table
     */
    filterAndGetFromRegistry(
        names: string[]
    ): Readonly<cmdTable>{
        return filterAndGetFromRegistry(this.#registryName, names);
    }

    /**
     * get names of registered commands
     * @param registry 
     * @param names 
     * @returns cmd table
     */
    namesOfRegistry(): Readonly<string[]>{
        return namesOfRegistry(this.#registryName);
    }

    /**
     * removes an entry from the registry
     * @param registry the name of the registry. It cant be main
     * @param names an array of names to delete or name
     */
    removeFromGlobalRegistry(
        names: string[] | string
    ): void{
        removeFromGlobalRegistry(this.#registryName, names);
    }
}



export {
    globalCollection,
    newGlobalRegistry, forkGlobalRegistry,  removeGlobalRegistry,
    copyFromOneRegistryToAnother,
    listGlobalRegistries, isGlobalRegistry, isGlobalRegistry as globalRegistryExists,
    registerInGlobalRegistry, registerInGlobalRegistryShort, registerInGlobalRegistryCmdTable, removeFromGlobalRegistry,
    getRegistryCollection, getRegistryCmdTable,
    namesOfRegistry, filterAndGetFromRegistry,
    globalRetrieverManager
}