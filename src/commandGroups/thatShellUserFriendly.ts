import { commandTable as helpZ } from "../commands/help.js";
import { commandTable as clearZ } from "../commands/clear.js";
import { commandTable as bindZ } from "../commands/bind.js";
import { commandTable as versionZ } from "../commands/version.js";
import { commandTable as sleep } from "../commands/sleep.js";
import { commandTable as debug } from "../commands/debug.js";
import { commandTable as log } from "../commands/log.js";
import { commandTable as back } from "../commands/back.js";
import { cmdTableToCommandCompounts } from "../tools/commandCreatorTools.js";
import { commandCollection } from "../tools/commandCollection.js";
import { newGlobalRegistry, registerInGlobalRegistryCmdTable } from "../apis/commands/commandRetrieverApi.js";


const commandTable = {
    ...helpZ,
    ...clearZ,
    ...bindZ,
    ...versionZ,
    ...sleep,
    ...debug,
    ...log,
    ...back
};

const compounds = cmdTableToCommandCompounts(commandTable);

const collection = new commandCollection(commandTable);

newGlobalRegistry("thatShellUserFriendly");
registerInGlobalRegistryCmdTable(commandTable, "thatShellUserFriendly");

export {commandTable, compounds, collection}