import { expectedError } from "../apis/allApis.js";
import { log, LogType } from "../log.js";
import { removeInternalArguments, smartArgs } from "../tools/argsManipulation.js";
import { cmdTableToCommandCompounts, quickCmdWithAliases } from "../tools/commandCreatorTools.js";

const supportedLogTypes = ["info", "error", "warn", "warning", "success", "init", "initialization"].map((s) => s.toUpperCase());

const commandTable = quickCmdWithAliases("log", {
    usageinfo: "log [<--session sessionname>] [<--type info|error|warning|warn|sucess|init|intialization>] <...data>",
    desc: "logs an information",
    longdesc: "logs an information",
    hidden: false,
    changeable: false,
    isAlias: false,
    categories: ["log", "logs", "screen", "print"],
    async: true,
    async callback(preargs: any[]): Promise<any>{
        const args = smartArgs(preargs, this);

        const sessionName: string = args.argsWithDoubleDash['session'] ? args.argsWithDoubleDash['session'] : this.sessionName;
        const logTypeT: string = args.argsWithDoubleDash['type'] ? String(args.argsWithDoubleDash['type']).toUpperCase() : "INFO";

        if(!supportedLogTypes.includes(logTypeT)){
            return expectedError("unsupported log type");
        }
        

        let toLog: string = "";
        for(let i = 0; i < args.argsWithoutArguments.length; i++){
            toLog += args.argsWithoutArguments[i];

            if(i !== args.argsWithoutArguments.length - 1) toLog += " ";
        }


        await log(LogType[logTypeT as keyof typeof LogType], toLog, undefined, sessionName);
        


    }
}, [])


const compounds = cmdTableToCommandCompounts(commandTable)

export {commandTable, compounds};