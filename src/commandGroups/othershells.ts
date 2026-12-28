import { commandTable as evalZ} from "../commands/eval.js";
import { commandTable as cmd } from "../commands/cmd.js";
import { commandTable as powershell } from "../commands/powershell.js";
import { commandTable as npm } from "../commands/npm.js";
import { cmdTableToCommandCompounts } from "../tools/commandCreatorTools.js";
import { commandCollection } from "../tools/commandCollection.js";
import { copyFromOneRegistryToAnother, newGlobalRegistry, registerInGlobalRegistryCmdTable } from "../apis/commands/commandRetrieverApi.js";

const commandTable = {
    ...evalZ,
    ...cmd,
    ...powershell,
    ...npm
};

const compounds = cmdTableToCommandCompounts(commandTable);

const collection = new commandCollection(commandTable);

newGlobalRegistry("otherShells");
registerInGlobalRegistryCmdTable(commandTable, "otherShells");

export {commandTable, compounds, collection}