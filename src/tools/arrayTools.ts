function ensureArray(data: unknown): Array<any>{
    if(Array.isArray(data))
        return data;
    return [data];
}


export {ensureArray}