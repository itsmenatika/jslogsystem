import { newGlobalRegistry, registerInGlobalRegistryCmdTable } from "../apis/commands/commandRetrieverApi.js";
import { commandTable as gods} from "../commands/getonlinedataservice.js";
import { commandTable as ping} from "../commands/ping.js";
import { commandCollection } from "../tools/commandCollection.js";
import { cmdTableToCommandCompounts } from "../tools/commandCreatorTools.js";

const commandTable = {
    ...gods,
    ...ping
};

const compounds = cmdTableToCommandCompounts(commandTable);

const collection = new commandCollection(commandTable);

newGlobalRegistry("webGroup");
registerInGlobalRegistryCmdTable(commandTable, "webGroup");

export {commandTable, compounds, collection}