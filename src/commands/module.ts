import { dynamicLoad, dynamicReload, dynamicUnload, isModuleLoaded, listModules, resolveName } from "easymodules";
import { multiLineConstructor } from "../texttools.js";
import { smartArgs } from "../tools/argsManipulation.js";
import { cmdTableToCommandCompounts, quickCmdWithAliases } from "../tools/commandCreatorTools.js";
import { expectedError } from "../apis/allApis.js";

const commandTable = quickCmdWithAliases("module", {
    usageinfo: "module <list/load/unload/reload/info/resolve/exports/full> [<moduleName>]",
    desc: "manages dynamic modules",
    longdesc: multiLineConstructor(
        "allows to manage dynamic modules",
        "",
        "* module list -> lists all loaded modules",
        "* module load <moduleName> -> loads module",
        "* module unload <moduleName> -> unloads module (RISKY!)",
        "* module reload <moduleName> -> reload module (less risky)",
        "* module info <moduleName> -> returns an object with information about that module",
        "* module resolve <moduleName> -> resolves the name of that module to the 'main' name",
        "* module exports <moduleName> -> returns current exports",
        "* module full <moduleName> -> returns the full version"
        ),
    hidden: false,
    changeable: false,
    isAlias: false,
    async: true,
    minver: 1.35,
    categories: ["unsafe", "shell", "process", "development", "package-management"],
    async callback(preArgs: any[]): Promise<any> {
        const args = smartArgs(preArgs, this);
        
        const forceText = false;
        const forceObj = false;
        const argName = args.args[0];

        switch(argName){
            case "list": {
                const moduleList = listModules();

                if(args.isEnding || forceText || !forceObj){
                    if(moduleList.length === 0){
                        return "";
                    }

                    let toRet: string = "";
                    for(const one of moduleList){
                        toRet += "* " + one + "\n";
                    }
                    return toRet;
                }

                return moduleList || [];

            }

            case "load": {
                const name = args.args[1];

                try {
                    const w = await dynamicLoad(name);
                    if(w.ok) return true;
                    return false;
                } catch (error) {
                    return false;
                }
                
            }
            case "unload": {
                const name = args.args[1];

                try {
                    if(!isModuleLoaded(name)) return false;
                    await dynamicUnload(name);
                    return true;
                } catch (error) {
                    return false;
                }
                
            }

            case "loaded": {
                const name = args.args[1];
                return isModuleLoaded(name);
            }

            case "resolve": {
                const name = args.args[1];

                return resolveName(name);
            }

            case "reload": {
                const name = args.args[1];
                try {
                    if(!isModuleLoaded(name)) return false;
                    await dynamicReload(name);
                    return true;
                } catch (error) {
                    return false;
                }
            }

            case "info": {
                const name = args.args[1];
                if(!isModuleLoaded(name)) return false;

                const w = await dynamicLoad(name);

                return {
                    initTime: w.initTime,
                    loadTime: w.loadTime,
                    name: w.name,
                    ok: w.ok,
                    reloadPending: w.reloadPending,
                }
            }

            case "exports": {
                const name = args.args[1];
                if(!isModuleLoaded(name)) return false;
                
                const w = await dynamicLoad(name);

                return {module: w.module};
            }

            case "full": {
                const name = args.args[1];
                if(!isModuleLoaded(name)) return false;
                
                const w = await dynamicLoad(name);
                
                return w;
            }

            default:
                return expectedError("unknown parameter");
        }

         

        
    }                
}, ["dynamicmodule", "dynamic-module", "dnmodule", "dnmdl", "mdl"])


const compounds = cmdTableToCommandCompounts(commandTable)

export {commandTable, compounds};