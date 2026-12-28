import { appendFile, readFile, mkdir, readdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';

class FileManager {

    const filePath = '/logs'

    static async write(content: string){
        try{

            await mkdir(dirname(filepath), { recursive: true });

            await appendFile(filepath, content + '\n', {
                encoding: 'utf-8'
            });

        } catch(error){
            throw new Error(
                `Failed to write file`,
                { cause: error }
            );
        }
    }

    static async read(): Promise<string>{
        
        try{
            return await readFile(filepath, 'utf-8');
        } catch (error) {
            throw new Error(
                `Failed to read file`,
                { cause: error }
            );
        }
    }

    static async list(): Promise<string[]>{

        try{
            return await readdir(directory);
        } catch(error) {
            throw new Error(
                `Failed to list directory`,
                { cause: error }
            );  
        }
    }

    static rotate(){

    }

    static rebase(){

    }
}
