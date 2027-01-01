import { legacyData } from "../../config.js";
import { getTerminalOPJ, getTerminalOPJTYPE } from "../../programdata.js";
import { askForCommandApi } from "../allApis.js";
import { commandContext } from "../commands/types.js";

function askForLegacy(from: getTerminalOPJTYPE): Readonly<legacyData>{
    const ses = getTerminalOPJ(from);

    return ses.config.legacy;
}

/**
 * @deprecated
 * 
 * check if the command was registered
 * 
 * COMPATIBILITY NOTE:
 * It checks commands on the "main" session
 * 
 * 
 * Compatibility with this old function has been added in 1.3.7
 * 
 * In newer project use commandApi instead
 * 
 * 
 * @param {string} name the name of the command
 * @returns {boolean} the status. Boolean
 * 
 * @version 1.3.7
 * @since 1.0.0
 * @see commandApi
 */
function isCommandRegistered(name: string): boolean{
    const api = askForCommandApi("main");

    return api.exists(name);
}

/**
 *  @deprecated
 * 
 * returns the list of commands that were registered
 * 
 * COMPATIBILITY NOTE:
 * It checks commands on the "main" session
 * 
 * 
 * Compatibility with this old function has been added in 1.3.7
 * 
 * In newer project use commandApi instead
 * 
 * @version 1.3.7
 * @since 1.0.0
 * @see commandApi
 * */ 
function commandList(): string[]{
    const api = askForCommandApi("main");

    return [...api.getCommandNames()];
}

/**
 * @deprecated
 * 
 * blank callback, that can be used for testing purposes
 * 
 * COMPATIBILITY NOTE:
 *  Compatibility with this old function has been added in 1.3.7
 * 
 * @version 1.0.0
 * @since 1.0.0
 */
const blankCallback = (args: string[]) => false;

export {askForLegacy, isCommandRegistered, commandList, blankCallback}
