import { askForEnvApi, envApi } from "../apis/allApis.js";
import { filterAndGetFromRegistry, forkGlobalRegistry, getRegistryCollection, isGlobalRegistry, listGlobalRegistries, newGlobalRegistry, registerInGlobalRegistryCmdTable, removeFromGlobalRegistry, removeGlobalRegistry } from "../apis/commands/commandRetrieverApi.js";
import { expectedError, onlyIfRedirected, onlyToRedirect } from "../apis/commands/commandSpecialTypes.js";
import { cmdTable, commandAlias, commandCompoundTableType, commandDataRegular, unifiedCommandTypes } from "../apis/commands/types.js";
import { consoleColors, multiLineConstructor } from "../texttools.js";
import { smartArgs } from "../tools/argsManipulation.js";
import { clearConsole } from "../tools/clearConsole.js";
import { cmdTableToCommandCompounts, quickCmdWithAliases } from "../tools/commandCreatorTools.js";
import { multiDisplayer } from "../tools/multiDisplayer.js";


const dhelp = multiLineConstructor(
    "manages the global registries of commands",
    "",
    "* help -> prints this",
    "* list/l -> prints the list of registries",
    "* select/sel <registerName> -> selects the register",
    "* current/cur -> prints the name of the current selected register",
    "* info/i -> returns the information about the selected register",
    "* is/exists <registerName> -> returns true of a register exists, otherwise false",
    "* new <registerName> -> creates a new register",
    "* deprecate <registerName> -> removes the new register",
    "* fork <registryName> -> forks a new register from the currently selected one",
    "* cmd <commandName> -> returns the information about the command from the selected register",
    "* hascmd <commandName> -> returns true if that registry has that command",
    "* add <commandNames> -> add to the current selected registry a command from the main registry",
    "   -l will add also all aliases",
    "   you can seperate them via ,",
    "* rem/remove <commandNames> -> allows you to remove commands from registry",
    "   -l will remove also all aliases",
    "   you can seperate them via ,",
    "   you can remove from the main registry"
)


const commandTable = quickCmdWithAliases("commandregistry", {
    usageinfo: "commandregistry <help/list/l/select/sel/current/cur/info/i/is/exists/new/fork/cmd/hascmd/add> [<registryName|commandName>]",
    desc: "managing command registries",
    longdesc: dhelp,
    hidden: false,
    changeable: false,
    isAlias: false,
    categories: ["command", "registry", "shell", "terminal", "session"],
    callback(preargs: string[]): any{
        const args = smartArgs(preargs, this);

        const envap = askForEnvApi(this);
        const curreg = envap.exists("commandRegistrySelectedRegistry") ? envap.get("commandRegistrySelectedRegistry") : "main";

        switch(args.argsWithoutArguments[0]){
            case "help": {
                return dhelp;
            }

            case "l":
            case "list":{
                if(args.isEnding){
                    return listGlobalRegistries().join(", ");
                }

                return listGlobalRegistries();
            }

            case "sel":
            case "select": {
                if(args.argsWithoutArguments.length !== 2){
                    return expectedError("syntax: commandregistry select <registryName>");
                }

                const selreg = args.argsWithoutArguments[1];

                if(!selreg){
                    return expectedError("syntax: commandregistry select <registryName>");
                }

                if(!isGlobalRegistry(selreg)){
                    return expectedError("that registry doesnt exist");
                }

                envap.set("commandRegistrySelectedRegistry", selreg);

                return onlyToRedirect(true);
            }

            case "cur":
            case "current": {
                return curreg;
            }

            case "i":
            case "info": {
                if(!isGlobalRegistry(curreg)){
                    return expectedError("selected registry doesnt exist");
                }

                const collection = getRegistryCollection(curreg);
                

                const data: Record<string, any> = {
                    name: curreg,
                    commandNames: collection.keys(),
                    length: collection.keys().length,
                    aliases: collection.aliases.keys(),
                    aliasesLength: collection.aliases.keys().length,
                    orginals: collection.orginals.keys(),
                    orginalsLength: collection.orginals.keys().length
                };

                if(args.isEnding){
                    let s = new multiDisplayer();
                    for(const [name, entry] of Object.entries(data)){
                        s.push(name, consoleColors.FgYellow);
                        s.push(" -> ", consoleColors.Bright);

                        if(Array.isArray(entry)){
                            s.push(
                                entry.join(", ")
                            )
                        } else
                        s.push(entry);

                        s.push("\n");
                    }

                    return s.getWhole();
                }

                
                return data;

            }

            case "is":
            case "exists": {
                if(args.argsWithoutArguments.length !== 2){
                    return expectedError("syntax: commandregistry new <registryName>");
                }

                const selreg = args.argsWithoutArguments[1];

                if(!selreg){
                    return expectedError("syntax: commandregistry new <registryName>");
                }   

                return isGlobalRegistry(selreg);
            }

            case "new": {
                if(args.argsWithoutArguments.length !== 2){
                    return expectedError("syntax: commandregistry new <registryName>");
                }

                const selreg = args.argsWithoutArguments[1];

                if(!selreg){
                    return expectedError("syntax: commandregistry new <registryName>");
                }   

                if(isGlobalRegistry(selreg)){
                    return expectedError("that registry does exist");
                }
                
                newGlobalRegistry(selreg);

                return onlyToRedirect(true);
            }

            case "deprecate": {
                if(args.argsWithoutArguments.length !== 2){
                    return expectedError("syntax: commandregistry deprecate <registryName>");
                }

                const selreg = args.argsWithoutArguments[1];

                if(!selreg){
                    return expectedError("syntax: commandregistry deprecate <registryName>");
                }   

                if(!isGlobalRegistry(selreg)){
                    return expectedError("that registry doesn't exist");
                }
                
                removeGlobalRegistry(selreg);

                return onlyToRedirect(true);                
            }

            case "fork": {
                if(args.argsWithoutArguments.length !== 2){
                    return expectedError("syntax: commandregistry fork <registryName>");
                }

                const selreg = args.argsWithoutArguments[1];

                if(selreg === curreg){
                    return expectedError("You cant fork to the same thing");
                }

                if(!selreg){
                    return expectedError("syntax: commandregistry fork <registryName>");
                }   

                if(isGlobalRegistry(selreg)){
                    return expectedError("that registry does exist");
                }
                
                forkGlobalRegistry(curreg, selreg);

                return onlyToRedirect(true);
            }      
            
            case "cmd": {
                if(args.argsWithoutArguments.length !== 2){
                    return expectedError("syntax: commandregistry cmd <commandName>");
                }

                const commandname = args.argsWithoutArguments[1];


                if(!commandname){
                    return expectedError("syntax: commandregistry cmd <commandName>");
                }   

                if(!isGlobalRegistry(curreg)){
                    return expectedError("selected registry doesnt exist");
                }

                const table = filterAndGetFromRegistry(curreg, [commandname]);

                if(!table || !Object.hasOwn(table, commandname)){
                    return expectedError("That command is not in that registry");
                }

                const cmdData = table[commandname];

                return cmdData;
            }

            case "hascmd": {
                if(args.argsWithoutArguments.length !== 2){
                    return expectedError("syntax: commandregistry cmd <commandName>");
                }

                const commandname = args.argsWithoutArguments[1];


                if(!commandname){
                    return expectedError("syntax: commandregistry cmd <commandName>");
                }   

                if(!isGlobalRegistry(curreg)){
                    return expectedError("selected registry doesnt exist");
                }

                const table = filterAndGetFromRegistry(curreg, [commandname]);

                if(!table || !Object.hasOwn(table, commandname)){
                    return false;
                }

                return true;
            }

            case "add": {
                if(args.argsWithoutArguments.length !== 2){
                    return expectedError("syntax: commandregistry add <commandName>");
                }

                const argo = args.argsWithoutArguments[1];


                if(!argo){
                    return expectedError("syntax: commandregistry add <commandNames>");
                }   


                let commandnames: string[];

                if(Array.isArray(argo)) commandnames = argo;
                else if(typeof argo === "string"){
                    commandnames = argo.split(",").map((s) => s.trim());
                }
                else commandnames = [argo];

                // const commandnames = Array.isArray(argo) ? argo : [argo];

                if(!isGlobalRegistry(curreg)){
                    return expectedError("selected registry doesnt exist");
                }                

                if(!isGlobalRegistry("main")){
                    return expectedError("main registry is corrupted");
                }       

                if(args.dashCombined.includes("l")){
                    return registerInGlobalRegistryCmdTable(
                        getRegistryCollection("main").filter(
                            (obj: unifiedCommandTypes, name: string) => {
                                return !!(commandnames.includes(name) || (obj.isAlias && commandnames.includes(obj.aliasName)))
                            }
                        ).get()
                        , 
                        curreg, true, true);  
                }
                
                return registerInGlobalRegistryCmdTable(getRegistryCollection("main").names(...commandnames).get(), curreg, true, true);
            }

            case "remove":
            case "rem": {
                if(args.argsWithoutArguments.length !== 2){
                    return expectedError("syntax: commandregistry rem <commandName>");
                }

                const argo = args.argsWithoutArguments[1];


                if(!argo){
                    return expectedError("syntax: commandregistry rem <commandNames>");
                }   

                let commandnames: string[];

                if(Array.isArray(argo)) commandnames = argo;
                else if(typeof argo === "string"){
                    commandnames = argo.split(",").map((s) => s.trim());
                }
                else commandnames = [argo];

                // const commandnames = Array.isArray(argo) ? argo : [argo];

                if(!isGlobalRegistry(curreg)){
                    return expectedError("selected registry doesnt exist");
                }              
                
                if(args.dashCombined.includes("l")){
                    removeFromGlobalRegistry(curreg, 
                        getRegistryCollection(curreg).filter(
                            (obj, name) => !!(commandnames.includes(name) || (obj.isAlias && commandnames.includes(obj.aliasName)))
                        ).keys()
                    );   
                }
                else{
                    // it's used via collection, to avoid errors if something does not exist! names() works like a filter!
                    removeFromGlobalRegistry(curreg, 
                        getRegistryCollection(curreg).names(...commandnames).keys()
                    );
                }

                return onlyToRedirect(true);


            }



            
            default:
                return expectedError("wrong syntax");
        }
        
    }   
}, ["cmdcol", "commandcollection", "cmdreg", "commandreg"]);


const compounds = cmdTableToCommandCompounts(commandTable);

export {commandTable, compounds}