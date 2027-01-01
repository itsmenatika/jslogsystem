/*
    API system/osinfo

    PURPOSE: to provide basic information of the system
    ESSENTIAL: YES
    DATE OF CREATION: 01.01.2027
    WARNINGS:
    ADDITIONAL INFORMATION:
*/

import { getTerminalOPJ, getTerminalOPJTYPE } from "../../programdata.js";

/**
 * checks whether system is windows
 * @param {getTerminalOPJTYPE} session 
 * @returns {boolean}
 * @version 1.3.7
 * @since 1.3.7
 */
function isWindows(session: getTerminalOPJTYPE): boolean{
    const ses = getTerminalOPJ(session);

    if(ses.procLinked) return ses.procLinked.platform === "win32";
    return false;
}

export {isWindows}
