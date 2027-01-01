/*
    TOOLS arrayTools

    PURPOSE: array tools
    ESSENTIAL: YES
    DATE OF CREATION: circa 2024 (as a part of one file system) and circa 2025 as an module (with 1.1.0 version)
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