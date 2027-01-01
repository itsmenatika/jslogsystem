/*
    TOOLS clearConsole

    PURPOSE: to allow of quick clearing of the console
    ESSENTIAL: YES
    DATE OF CREATION: circa 2025
    WARNINGS: 
    ADDITIONAL INFORMATION: 
*/

import { getTerminalOPJ, getTerminalOPJTYPE } from "../programdata.js";
import { clearEntireBuffer, clearScrenDownCODE, cursorAbs, printViewTextbox } from "../texttools.js";

/**
 * clears the console. Equivalent to vannilia JS console.clear()
 * 
 * @param {getTerminalOPJTYPE} terminal the name of terminal. It defaults to main
 * @param {boolean} clearBuf whether to clear buffer. It defaults to true
 * 
 * @version 1.3.5
 * @since 1.3.0
 */
function clearConsole(terminal: getTerminalOPJTYPE = "main", clearBuf: boolean = true){
    // get that terminal
    const terminalData = getTerminalOPJ(terminal);

    terminalData.fileout.setHistory([]);

    terminalData.out.setHistory([]);
    terminalData?.out.write(
        (clearBuf ? clearEntireBuffer : "") +
        cursorAbs(0,0)
        +
        clearScrenDownCODE
    );

    
    // process.stdout.cursorTo(0,0);
    // process.stdout.clearScreenDown();

    if(terminalData?.viewTextbox && !terminalData.out.alternateBuffer(undefined)){
        printViewTextbox(terminalData.text);
    }
}

export {clearConsole}