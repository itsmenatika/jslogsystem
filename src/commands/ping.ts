import { lookup } from "dns/promises";
import { expectedError, onlyToRedirect } from "../apis/allApis.js";
import { consoleColors, multiLineConstructor } from "../texttools.js";
import { removeInternalArguments, smartArgs } from "../tools/argsManipulation.js";
import { cmdTableToCommandCompounts, quickCmdWithAliases } from "../tools/commandCreatorTools.js";
import { multiDisplayer } from "../tools/multiDisplayer.js";
import { error, info, logNode, success, warning} from "../log.js";
import ping from "ping";
import { warn } from "console";

const isFunction = function(obj: any): obj is Function{
  return !!(obj && obj.constructor && obj.call && obj.apply);
};

const AsyncFunction = (async () => {}).constructor;

const commandTable = quickCmdWithAliases("ping", {
    usageinfo: "call [<...data>] <function>",
    desc: "executes a function",
    longdesc: multiLineConstructor(
        "executes a function",
        "",
        "supports async functions and normal ones",
        "",
        "everything can be passed",
        "",
        "for very obvious reasons, that command is considered not safe and is not in safe shell group"
    ),
    hidden: false,
    changeable: false,
    isAlias: false,
    async: true,
    categories: ["networking"],
    async callback(preargs: any[]): Promise<any>{
        const args = smartArgs(preargs, this);

        const domain = args.argsWithoutArguments[0];
        const tries = args.argsWithDoubleDash['tries'] ? Number(args.argsWithDoubleDash['tries']) : 5;

        if(isNaN(tries) || tries <= 0){
            return expectedError("Tries is expected to be in the range (0, infinity)");
        }
        

        const showData = !args.dashCombined.includes("h");
        const forceEnd = args.dashCombined.includes("e");

        if(!domain){
            return expectedError("Ip or domain is required");
        }

        const {address} = await lookup(domain);
        // const build = new multiDisplayer();

        const who = new logNode("ping", this.logNode);

        if(showData){
            await info("pinging " + domain + " (" + address + ")", who, this);
        }

        let suc = 0;
        let totalTime = 0;
        let minTime = Infinity;
        let maxTime = -Infinity;
        let allTimes: number[] = [];
        for(let i = 0; i < tries; i++){
            const data = await ping.promise.probe(address);

            if(showData){
                info(data.alive ? `64 BYTES FROM ${address} in ${data.time}ms` : `NO RESPONSE FROM ${address}`, who, this);
            }

            if(data.alive) suc++;

            totalTime += data.time;
            allTimes.push(data.time);
            if(data.time < minTime) minTime = data.time;
            if(data.time > maxTime) maxTime = data.time;
        }

        const avgTime = Math.round(allTimes.reduce((prev, cur) => prev + cur) / tries * 100) / 100;

        if(showData || forceEnd){
            const txt: string = `${tries} sent, ${suc} received, ${Math.round(suc/tries * 10000)/100}%\nmin: ${minTime}ms avg: ${avgTime}ms max: ${maxTime}ms total: ${totalTime}ms`;

            if(suc === tries){
                await success(txt, who, this);
            }
            else if(suc > tries/2){
                await warning(txt, who, this);
            }
            else{
                await error(txt, who, this);
            }
        }

        const obj = {
            success: suc,
            tries,
            totalTime,
            address,
            domain,
            atLeastOneSuccess: suc >= 0,
            ok: suc === tries,
            bytes: 64,
            totalBytes: tries * 64,
            minTime,
            maxTime,
            avgTime
        };

        return onlyToRedirect(obj);

    }
}, [])


const compounds = cmdTableToCommandCompounts(commandTable)

export {commandTable, compounds};