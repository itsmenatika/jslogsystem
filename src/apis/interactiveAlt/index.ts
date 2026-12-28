import { connectedToSpecificTerminal, getTerminalOPJTYPE } from "../../programdata.js";
import { fullControler } from "../allApis.js";


class interactiveAlt extends connectedToSpecificTerminal{
    $flcn: fullControler;


    constructor(session: getTerminalOPJTYPE = "main"){
        super(session);

        this.$flcn = new fullControler(session);
    }

    

    
}