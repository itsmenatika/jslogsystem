import { commandTable as cdC} from "../commands/cd.js";
import { commandTable as dir} from "../commands/dir.js";
import { commandTable as remove} from "../commands/remove.js";
import { commandTable as cat} from "../commands/cat.js";
import { commandTable as wc} from "../commands/wc.js";
import { commandTable as mkdir} from "../commands/mkdir.js";
import { commandTable as touch} from "../commands/touch.js";
import { commandTable as move} from "../commands/move.js";
import { cmdTableToCommandCompounts } from "../tools/commandCreatorTools.js";
import { commandCollection } from "../tools/commandCollection.js";
import { copyFromOneRegistryToAnother, newGlobalRegistry, registerInGlobalRegistryCmdTable } from "../apis/commands/commandRetrieverApi.js";

const commandTable = {
    ...cdC,
    ...dir,
    ...remove,
    ...cat,
    ...wc,
    ...mkdir,
    ...touch,
    ...move
};

const compounds = cmdTableToCommandCompounts(commandTable);

const collection = new commandCollection(commandTable);

newGlobalRegistry("filesystem");
registerInGlobalRegistryCmdTable(commandTable, "filesystem");

export {commandTable, compounds, collection}