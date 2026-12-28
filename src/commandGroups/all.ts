import { cmdTableToCommandCompounts } from "../tools/commandCreatorTools.js";
import { commandTable as pipeGroup } from "./pipeGroup.js";
import { commandTable as otherShells } from "./othershells.js";
import { commandTable as processCmds } from "./processCommands.js";
import { commandTable as streamsC } from "./streams.js";
import { commandTable as thatShell } from "./thatShell.js";
import { commandTable as thatShellUserFriendly } from "./thatShellUserFriendly.js";
import { commandTable as webGroup } from "./webGroup.js";
import { commandTable as funGroup } from "./funGroup.js";
import { commandTable as filesystemGroup } from "./filesystemGroup.js";
import { commandTable as uptime} from "../commands/uptime.js";
import { commandCollection } from "../tools/commandCollection.js";
import { newGlobalRegistry, registerInGlobalRegistryCmdTable } from "../apis/commands/commandRetrieverApi.js";


const commandTable = {
    ...pipeGroup,
    ...otherShells,
    ...processCmds,
    ...streamsC,
    ...thatShell,
    ...thatShellUserFriendly,
    ...webGroup,
    ...funGroup,
    ...uptime,
    ...filesystemGroup
};

const compounds = cmdTableToCommandCompounts(commandTable)

const collection = new commandCollection(commandTable);

newGlobalRegistry("vanilia");
registerInGlobalRegistryCmdTable(commandTable, "vanilia");
registerInGlobalRegistryCmdTable(commandTable, "main");

export {commandTable, compounds, collection}