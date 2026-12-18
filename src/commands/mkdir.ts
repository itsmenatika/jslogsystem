import { cmdTableToCommandCompounts, quickCmdWithAliases } from "../tools/commandCreatorTools.js";
import { multiLineConstructor } from "../texttools.js";
import { smartArgs } from "../tools/argsManipulation.js";
import { expectedError, getCwdToShowFromString, mkdir } from "../apis/allApis.js";
import { log, logNode, LogType } from "../log.js";

const commandTable = quickCmdWithAliases("mkdir", {
    usageinfo: "mkdir [<-r>] [<-f>] [<-v>] [<-i>] [<-I>] <...files>",
    desc: "allows you to create directories",
    longdesc: multiLineConstructor(
        "allows you to create directories",
        "",
        "use -p or -r -> to create also parent directories (or in other words: do it recursively)",
        "use -v -> to say everything",
        "use -e -> to stop immediately if there's even one error",
        "use -E -> to return only true if every single directory was created successfully"
    ),
    hidden: false,
    changeable: false,
    isAlias: false,
    categories: ["environment", "filesystem", "directory"],
    async: true,
    async callback(presArgs: any[]){
        const args = smartArgs(presArgs, this);

        const lgnod = new logNode("mkdir", this.logNode);

        const recursive: boolean = args.dashCombined.includes("r") || args.dashCombined.includes("p");
        const verbose: boolean = args.dashCombined.includes("v");
        const stopimd: boolean = args.dashCombined.includes("e");
        const everyone: boolean = args.dashCombined.includes("E");

        let count: number = 0;
        let countSuccess: number = 0;
        for(const file of args.argsWithoutArguments){
            if(typeof file !== "string" || file.length === 0) continue;
  
            count++;
            try {
                await mkdir(this, file, {recursive});
                countSuccess++;
                if(verbose){
                    await log(LogType.SUCCESS, `created directory ${getCwdToShowFromString(this, file)}`, lgnod, this);
                }
            } catch (error) {
                log(LogType.ERROR, `unable to create '${file}' directory`, lgnod, this);
                if(stopimd){
                    return false;
                }
            }
        }

        if(count === 0){
            return expectedError("USAGE: mkdir [<...options>] <...files>");
        }

        if(verbose && count>1)
        await log(LogType.INFO, `created ${countSuccess} files of ${count}`, lgnod, this);

        if(everyone && countSuccess !== count){
            return false;
        }

        return true;

    }
}, ["makedirectory", "newdir", "newdirectory"])


const compounds = cmdTableToCommandCompounts(commandTable);


export {commandTable, compounds};