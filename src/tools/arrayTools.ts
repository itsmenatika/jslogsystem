/*
    TOOLS arrayTools

    PURPOSE: array tools
    ESSENTIAL: YES
    DATE OF CREATION: circa 2025
    WARNINGS: 
    ADDITIONAL INFORMATION: 
*/

/**
 * ensures that data is an array
 * 
 * param {unknown} data 
 * @returns {Array<any}
 * 
 * @version 1.3.7
 * @since 1.3.5
 */
function ensureArray(data: unknown): Array<any>{
    if(Array.isArray(data))
        return data;
    return [data];
}


export {ensureArray}