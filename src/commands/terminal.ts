import { inspect } from "util";
import { commandInternalExec } from "../apis/commands/commandExecute.js";
import { expectedError, onlyToRedirect } from "../apis/commands/commandSpecialTypes.js";
import { askForTerminalApi, terminalApi } from "../apis/terminal/terminalApi.js";
import { getTerminal } from "../programdata.js";
import { consoleColors, multiLineConstructor } from "../texttools.js";
import { smartArgs } from "../tools/argsManipulation.js";
import { clearConsole } from "../tools/clearConsole.js";
import { cmdTableToCommandCompounts, quickCmdWithAliases } from "../tools/commandCreatorTools.js";
import { multiDisplayer } from "../tools/multiDisplayer.js";
import { log, logNode, LogType } from "../log.js";
import { cmdTable } from "../apis/commands/types.js";

import { commandTable as strm } from "../commandGroups/streams.js";
import { commandTable as procGr } from "../commandGroups/processCommands.js";
import { commandTable as pipeGrp } from "../commandGroups/pipeGroup.js";
import { commandTable as thatShell } from "../commandGroups/thatShell.js";
import { commandTable as thatShellUserFriendly } from "../commandGroups/thatShellUserFriendly.js";
import { commandTable as otherShells } from "../commandGroups/othershells.js";
import { commandTable as alls } from "../commandGroups/all.js";
import { commandTable as webgroup } from "../commandGroups/webGroup.js";
import { commandTable as internalCmd } from "../commands/internal.js";
import { cd } from "../apis/system/filesystem.js";
import { textboxVisibility } from "../apis/terminal/textbox.js";
import { printTextBox } from "../formatingSessionDependent.js";
import { getExactStyle, stylesNames, terminalStylesProvide } from "../styles/common.js";
import path, { join } from "path";
import { terminalTitleSetIfinIsStdin } from "../apis/allApis.js";
import { logsReceiveType } from "../config.js";
import { getRegistryCmdTable, isGlobalRegistry } from "../apis/commands/commandRetrieverApi.js";
import { flag, setFlag } from "../apis/terminal/flag.js";

const commandTable = quickCmdWithAliases("terminal", {
    usageinfo: "terminal [<name|uptime|history|cmdhis|inspect|list|switch|fork|exists|new|remove|exec|write|styleName|sn|lgrc|logsreceive>] <...args>",
    desc: "managing terminal sessions",
    longdesc: multiLineConstructor(
        "The purpose of this command is to expose the front-end of terminal sesssions to an average user",
        "",
        "not providing the first argument will cause the command to print the name",
        "(it's not yet decided if it will be for sure the default behaviour. so we recommend using 'terminal name' instead!",
        "",
        "available arguments:",
        "* terminal name -> it will print the current terminal name",
        "* terminal uptime [<sessionName>] -> it will print the current terminal uptime (it's defacto an alias for 'uptime -l').",
        "    ** using -o will cause to print the terminal start time (not how much time has passed, but the literal start time). It will not use 'uptime' command in that scenario",
        "    ** using -O will cause to print how much time has passed in miliseconds since the terminal start (it doesn't use 'uptime' command)",
        "* terminal list -> it will print list of current existing sessions",
        "* terminal history [<sessionName>] -> it will print the out stream wrapper history of that session (or current one)",
        "* terminal cmdhis [<sessionName>] -> it will print the command history of that session (or current one)",
        "* terminal switch <sessionName> -> it will switch you to another session",
        "* terminal fork <sessionName> -> it will fork the current state of the current terminal and create with that data a new one with the provided name",
        "   ** -b -> to disable inheriting out history (that stuff that you see on the screen)",
        "* terminal exists <sessionName> -> checks if terminal with that name exist",
        "* terminal new <sessionName> <...groups/options> -> it will create a new terminal",
        "   ** -a -> all group (all internal commands)",
        "   ** -r -> that command (terminal) (USE AT LEAST THAT!)",
        "   ** -s -> stream group (echo, write)", 
        "   ** -p -> pipe group (arguments, argumentslength, true, false, nil, string, number)",       
        "   ** -c -> process group (exit, cd)", 
        "   ** -T -> that shell group (logs, hide, help, clear, bind, exists, version, terminal)",  
        "   **  -U -> user friendly shell groups (help, clear, bind, version)", 
        "   ** -o -> other shells group (eval, cmd)",  
        "   ** -w -> web group (getonlinedataservice)",  
        "   ** -i -> internal commands (this is not a group) (internal)",
        "   IT's RECOMENDED TO HAVE -r, -T or -a. You won't be able to to go back from that session otherwise!",
        "   ** --style STYLENAME -> links a registered style to a new terminal",
        "   ** --registry registryname -> use that global registry to construct commands",
        "* terminal remove <sessionName> -> it will remove a terminal",
        "   ** NOTE: it's impossible to remove main and the session from which was that command executed",
        "* terminal inspect [<sessionName>] -> it will return the everything that the session currently stores (IT MAY BE REMOVED IN THE FUTURE! IT SHOULD BE ONLY USED FOR TESTING!)",
        "* terminal exec <this|sessionName> <command...> -> allows you to execute a command",
        "* terminal write <this|sessionName> <data...> -> allows you to print on another terminal",
        "* terminal styleName/sn [<this|sessionName>] -> get the name of the current style",
        "* terminal lgrc/logsreceive <this|sessionName> normal/block/wait -> it changes the way of receiving logs",
        "   * normal -> normal way",
        "   * block -> block all logs",
        "   * wait -> delay all lgos",
        "* terminal size [<this|sessionName>] [<width/height>]",
        "   allows you to get dimensions of the terminal",
        "* terminal dontgoback [<false|true>]",
        "   allows to block the usage of 'back' command",
        "   if set in the main session, all back commands will be blocked",
        "   if set in another session, only back commands from that session will be blocked"
    ),
    hidden: false,
    changeable: false,
    isAlias: false,
    categories: ["terminal", "shell", "session"],
    async: true,
    async callback(preargs: any[]): Promise<any>{
        // console.log(preargs);
        const args = smartArgs(preargs, this);

        let nameOfAnother: string = this.sessionName;
        if(args.argsWithoutArguments.length > 1){
            let toCheck = args.argsWithoutArguments[1];
            if(toCheck != "this"){
                nameOfAnother = toCheck;
            } 
        }

        // const nameOfAnother = args.length > 1 ? 
        // args.args[1] as string : 
        // this.terminalName;

        if(args.length == 0){
            return this.sessionName;
        }

        let apNoEx = false; let anNoEx = false;
        switch(String(args.args[0]).toLowerCase()){
            case "size": {
                const termApi = askForTerminalApi(nameOfAnother);
                const type = args.argsWithoutArguments[2];

                if(!termApi.valid){
                    return expectedError(`It was not possible to get access to the terminal '${nameOfAnother}'`);
                }

                const strm = termApi.session.out;

                if(type !== undefined){
                    if(type === "width"){
                        return strm.rows;
                    }

                    if(type === "height"){
                        return strm.columns;
                    }

                    return expectedError("Invalid type: " + type);
                }

                return {width: strm.rows, height: strm.columns};


            }
            case "logsreceive":
            case "lgrc":
                {
                    const termApi = askForTerminalApi(nameOfAnother);
                    const value = args.args.slice(2).join(" ");

                    if(!termApi.valid){
                        return expectedError(`It was not possible to get access to the terminal '${nameOfAnother}'`);
                    }

                    const values = ['block', 'normal', 'wait'];

                    if(!values.includes(value)){
                        return expectedError("block, normal and wait are only possible types");
                    }
                      
                    const toRet = await termApi.logsReceive();
                    await termApi.logsReceive(logsReceiveType[value as keyof typeof logsReceiveType]);
                    return toRet;
                }   
                break;

            case "cd": {
                const pathParts = args.args.slice(2);
                const ap = askForTerminalApi(nameOfAnother);

                if(!ap.valid){
                    return expectedError(`It was not possible to get access to the terminal '${nameOfAnother}'`);
                }

                if(pathParts.length > 2){
                    const path = join(...pathParts);
    
                    const newPath = ap.cd(path);
    
                    return newPath;
                }

                return ap.cd();


                break;
            }
            case "name":
            case "nm":
                return this.sessionName;

            case "cmdhis":{
                const termApi = askForTerminalApi(nameOfAnother);
                if(!termApi.valid){
                    return expectedError(`It was not possible to get access to the terminal '${nameOfAnother}'`);
                }
                return termApi.commandHistory();
            }

            case "up":
            case "uptime":
            case "time":{
                const ap = askForTerminalApi(nameOfAnother);
                if(!ap.valid){
                    return expectedError(`It was not possible to get access to the terminal '${nameOfAnother}'`);
                }

                if(args.dashCombined.includes("o")){
                    return ap.uptime();
                }

                if(args.dashCombined.includes("O")){
                    return Date.now() - ap.uptime();
                }

                // console.log(`uptime -l ${preargs.slice(3).join(" ")}`);

                return commandInternalExec(`uptime -l --terminal ${nameOfAnother}`, 
                    {
                        silent: true, logNode: this.logNode, 
                        terminal: this.sessionName, onlyReturn: true
                    }
                );
            }

            case "his":
            case "history":{
                const termData = askForTerminalApi(nameOfAnother);
                if(!termData.valid){
                    return expectedError(`It was not possible to get access to the terminal '${nameOfAnother}'`);
                }
                return termData.outStreamHistory();
            }
                // return ap.outStreamHistory();

            case "list":
                let list = terminalApi.terminalNamesList();

                if(args.isEnding){
                    let _t = new multiDisplayer();

                    for(const name of list){
                        _t.push("* ",
                            name == this.sessionName ?
                            consoleColors.Blink :
                            undefined
                        );
                        _t.push(name, 
                            name == this.sessionName ?
                            consoleColors.Bright :
                            consoleColors.FgGray
                        );
                        _t.push("\n");
                    }

                    return _t.getWhole();
                }


                return onlyToRedirect(list);

            case "ses":
            case "session": {
                const termData = askForTerminalApi(nameOfAnother);
                if(!termData.valid){
                    return expectedError(`It was not possible to get access to the terminal '${nameOfAnother}'`);
                }

                return termData.session;
            }

            case "inspect": {
                const termData = askForTerminalApi(nameOfAnother);
                if(!termData.valid){
                    return expectedError(`It was not possible to get access to the terminal '${nameOfAnother}'`);
                }

                return inspect(Object.freeze(
                    Object.fromEntries(
                    Object.entries(termData.session)
                    )
                ), false, undefined, true);
            }

            case "switch": {
                if(args.length < 2){
                    return expectedError("ARG 2 REQUIRED");
                }
                if(this.sessionName === nameOfAnother){
                    // log(LogType.ERROR, `it is not safe to switch to itself!`, undefined, this.sessionName);
                    return expectedError(`it is not safe to switch to itself!`);
                }

                const ap = askForTerminalApi(this);
                if(!ap.valid){
                    return expectedError(`It was not possible to get access to the terminal '${this.sessionName}'`);
                }
                const termData = askForTerminalApi(nameOfAnother);
                if(!termData.valid){
                    // log(LogType.ERROR, `no such terminal as '${nameOfAnother}' exist!`, undefined, this.sessionName);
                    return expectedError(`no such terminal as '${nameOfAnother}' exist!`);
                    return;
                }

                ap.switchStreamsWith(termData);
                termData.cd(undefined, true);
                terminalTitleSetIfinIsStdin(termData);

                // termData.getSession().procLinked?.chdir(termData.getSession().cwd);
                // printTextBox(termData.getSession());

                // clearConsole(ap);

                // ap.getSession().out.rewrite();


                return true;
                break;
            }


            case "fork": {
                const ap = askForTerminalApi(this);
                if(!ap.valid){
                    return expectedError(`It was not possible to get an access to the terminal '${nameOfAnother}'`);
                }

                if(getTerminal(nameOfAnother)){
                    return false;
                }

                ap.fork(nameOfAnother, {
                    inheritOutHistory: !args.dashCombined.includes("b")
                });

                log(LogType.SUCCESS, `That terminal session was forked to '${nameOfAnother}'`, 'console', this.sessionName);

                return true;
                break;
            }

            case "new": {
                if(args.length < 2){
                    return expectedError("NO ARG 2 SPECIFIED");
                }

                if(getTerminal(nameOfAnother)){
                    return false;
                }

                const tb: cmdTable = {};

                const all = args.dashCombined.includes("a");

// import { commandTable as strm } from "../commandGroups/streams.js";
// import { commandTable as procGr } from "../commandGroups/processCommands.js";
// import { commandTable as pipeGrp } from "../commandGroups/pipeGroup.js";
// import { commandTable as thatShell } from "../commandGroups/thatShell.js";
// import { commandTable as otherShells } from "../commandGroups/othershells.js";
// import { commandTable as alls } from "../commandGroups/all.js";

                // all group
                if(all){
                    Object.assign(tb, alls);
                }

                // ability to return
                if(args.dashCombined.includes("r")){
                    Object.assign(tb, commandTable);
                }

                // stream group
                if(args.dashCombined.includes("s")){
                    Object.assign(tb, strm);
                }

                // pipe group
                if(args.dashCombined.includes("p")){
                    Object.assign(tb, pipeGrp);
                }

                // process group
                if(args.dashCombined.includes("c")){
                    Object.assign(tb, procGr);
                }

                // other shells group
                if(args.dashCombined.includes("o")){
                    Object.assign(tb, otherShells);
                }

                // that shell group
                if(args.dashCombined.includes("T")){
                    Object.assign(tb, thatShell);
                }

                if(args.dashCombined.includes("U")){
                    Object.assign(tb, thatShellUserFriendly);
                }

                // web group
                if(args.dashCombined.includes("w")){
                    Object.assign(tb, webgroup);
                }


                if(args.dashCombined.includes("i")){
                    Object.assign(tb, internalCmd);
                }

                const registryName = args.argsWithDoubleDash['registry'];

                if(registryName){
                    if(!isGlobalRegistry(registryName)){
                        return expectedError("Registry " + registryName + " doesnt exist");
                    }

                    Object.assign(tb, getRegistryCmdTable(registryName));
                }


    
                let styles: undefined | terminalStylesProvide = undefined;
                const styleName = args.argsWithDoubleDash['style'] || args.argsWithDoubleDash['styles'];
                if(styleName){
                    styles = getExactStyle(styleName);
                    if(!styles){
                        const likelyNames: string[] = stylesNames(styleName);

                        let toRet: string =  `NO STYLE ${styleName} found!`;

                        if(likelyNames.length !== 0){
                            toRet += "\ndid you mean?"
                            for(let i = 0; i < likelyNames.length; i++){
                                toRet += `\n\* ${likelyNames[i]}`;
                            }
                        }

                        return expectedError(toRet);
                    }
                }

                await terminalApi.create(nameOfAnother, {
                    config: {
                        commandTable: tb,
                        styles
                    }
                });

                return true;
                break;
            }
                
                
            case "is":
            case "exists": {
                if(getTerminal(nameOfAnother))
                    return true;
                return false;
            }

            case "rem":
            case "remove": {
                // preventing safelock
                if(nameOfAnother === "main"){
                    // log(LogType.ERROR, "The removal of the 'main' terminal was denied due to safety reasons. You can't remove the 'main' terminal. Older applications or poorly constructed code may relay on the 'main' terminal existing and it may cause unexpected behaviour or even crashes. Also prior to 1.3 update every code was always referring to the 'main' terminal because there was only one. Keep it as it is. You can always mody the 'main' terminal if you need to. But explicit removal is forbidden.",
                    //     new logNode("terminal", this.logNode), this
                    // )
                    return expectedError(
                        "The removal of the 'main' terminal was denied due to safety reasons. You can't remove the 'main' terminal. Older applications or poorly constructed code may relay on the 'main' terminal existing and it may cause unexpected behaviour or even crashes. Also prior to 1.3 update every code was always referring to the 'main' terminal because there was only one. Keep it as it is. You can always mody the 'main' terminal if you need to. But explicit removal is forbidden."
                    );
                }

                // dont allow to remove the main terminal and the active one
                if(
                    nameOfAnother == "main" ||
                    this.sessionName === nameOfAnother
                ) return false;

                // get that terminal
                const api = askForTerminalApi(nameOfAnother);
                if(!api.valid){
                    return expectedError(`It was not possible to get an access to the terminal '${nameOfAnother}'`);
                }

                // remove
                const res = api.destroy(false);

                return res;
            }

            case "exec": {
                if(!(args.length > 2)){
                    return expectedError("NOT ENOUGH ARGS");
                }

                const api = askForTerminalApi(nameOfAnother);
                if(!api.valid) return false;

                const cmd = args.args.slice(2).join(" ");

                const res = api.exec(cmd, {
                    logNode: "console.terminal.exec",
                    silent: true
                });

                return res;


                break;
            }

            case "write": {
                if(!(args.length > 2)){
                    return expectedError("NOT ENOUGH ARGS");
                }

                const api = askForTerminalApi(nameOfAnother);
                if(!api.valid) return false;

                const dataarg = args.args.slice(2);

                let toWrite = "";
                for(const one of dataarg){
                    toWrite += String(one);
                }


                api.write(toWrite);


                return true;
                break;
            }

            case "styleName":
            case "stylename":
            case "sn":
                const api = askForTerminalApi(nameOfAnother);

                return api.config.styles.styleIdentity;

            case "dontgoback":
            case "blockgoingback": {
                if(args.length < 2){
                    return flag("dontgoback", nameOfAnother);
                }       
                
                const newval: any = args.argsWithoutArguments[1];

                if(newval == true || (
                    typeof newval === "string" && newval.toLowerCase() === "true"
                )){
                    setFlag("dontgoback", true, nameOfAnother);
                    return true;
                }
                else if(newval == false || (
                    typeof newval === "string" && newval.toLowerCase() === "false"
                )){
                    setFlag("dontgoback", undefined, nameOfAnother);
                    return true;
                }

                return expectedError("UNKNOWN ARG: " + newval);

            }

            default:
                return expectedError("UNKNOWN ARG: " + args.args[0]);

        }
    }
}, ["trm"])


const compounds = cmdTableToCommandCompounts(commandTable)

export {commandTable, compounds};