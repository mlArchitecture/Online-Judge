import { v4 as uuidv4 } from "uuid"; 
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(__filename);
console.log(dirname);
const dirCodes=path.join(dirname, '../codes');

if(!fs.existsSync(dirCodes)){
    fs.mkdirSync(dirCodes, { recursive: true });
}

const generateFile=(language,code)=>{
    const uniqueId=uuidv4();
    if(language==='python'){
        const filePath=path.join(dirCodes, `${uniqueId}.py`);
        fs.writeFileSync(filePath, code);
        return filePath;
    }
    if(language==='java'){
        const filePath=path.join(dirCodes, `Main.java`);
        fs.writeFileSync(filePath, code);
        return filePath;
    }
    if(language==='cpp'){
        const filePath=path.join(dirCodes, `${uniqueId}.cpp`);
        fs.writeFileSync(filePath, code);
        return filePath;
    }
}

export default generateFile;