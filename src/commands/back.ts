import { askForTerminalApi } from "../apis/allApis.js";
import { expectedError, expectedErrorType, onlyIfRedirected, onlyToRedirect } from "../apis/commands/commandSpecialTypes.js";
import { cmdTable, commandAlias, commandCompoundTableType, commandDataRegular } from "../apis/commands/types.js";
import { flag } from "../apis/terminal/flag.js";
import { multiLineConstructor } from "../texttools.js";
import { smartArgs } from "../tools/argsManipulation.js";
import { clearConsole } from "../tools/clearConsole.js";
import { cmdTableToCommandCompounts, quickCmdWithAliases } from "../tools/commandCreatorTools.js";



const commandTable = quickCmdWithAliases("back", {
    usageinfo: "back",
    desc: "returns to the main session",
    longdesc: "returns to the main session",
    hidden: false,
    changeable: false,
    isAlias: false,
    categories: ["terminal", "session"],
    callback(preargs: string[]): onlyIfRedirected | expectedErrorType{
        if(this.sessionName === "main"){
            return expectedError("You're already in the main session");
        }

        const a = askForTerminalApi(this);
        const b = askForTerminalApi("main");

        if(flag("dontgoback", this) || flag("dontgoback", "main")){
            return expectedError("going back is blocked");
        }

        a.switchStreamsWith(b);

        return onlyToRedirect(true);
        
    }   
}, []);


const compounds = cmdTableToCommandCompounts(commandTable);

export {commandTable, compounds}
   
// const clear: commandDataRegular = {
//     usageinfo: "clear",
//     desc: "clears the whole screen",
//     longdesc: "It clears the whole screen using clearConsole(). Aliases: cls",
//     hidden: false,
//     changeable: false,
//     isAlias: false,
//     callback: (args: string[]): onlyIfRedirected => {
//         clearConsole();
//         return onlyToRedirect(true);

        
//     }   
// };

// const clearAlias: commandAlias = {
//     isAlias: true,
//     aliasName: "clear",
//     hidden: true,
//     changeable: false
// }

// const clearObj: cmdTable = {
//     clear,
//     cls: clearAlias
// }

// const compounds: commandCompoundTable = [
//     ["clear", clear],
//     ["cls", clearAlias]
// ];

// export {clear, clearAlias, clearObj, compounds}