/*
    TOOLS cleanReturner

    PURPOSE: to ensure that arrays are not left
    ESSENTIAL: YES
    DATE OF CREATION: circa 2024 (as a part of one file system) and circa 2025 as an module (with 1.1.0 version)
    WARNINGS: 
    ADDITIONAL INFORMATION: 
*/


/**
 * allows you to quickly return the array in organized style
 * @param {T[]} data array
 * @returns {undefined | T | T[]} undefined if length is 0, the first element if length 1 and the data if the length is above
 * 
 * @version 1.3.7
 * @since 1.3.5
 * 
 */
function cleanReturner<T>(data: T[]): undefined | T | T[]{
    if(data.length === 0) 
        return undefined;
    if(data.length === 1) 
        return data[0];
    return data;
}

export {cleanReturner}