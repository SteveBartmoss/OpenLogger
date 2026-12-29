import { appendFile, readFile, mkdir, readdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';

export class FileManager {

    filePath = resolve(process.cwd(), 'logs');

    async write(content){

        const filepath = join(this.filePath, 'logs.log');

        try {

            await mkdir(dirname(filepath), { recursive: true });

            await appendFile(filepath, content + '\n', {
                encoding: 'utf-8'
            });

        } catch (error) {
            throw new Error('Failed to write file', { cause: error });
        }

    }

    async read() {
        
        const filepath = join(this.filePath, 'logs.log');

        try {
            return await readFile(filepath, 'utf-8');
        } catch (error) {
            throw new Error('Failed to read file', { cause: error });
        }

    }

    async list(){

        try {
            return await readdir(this.filePath);
        } catch (error) {
            throw new Error('Failed to list directory', { cause: error });
        }

    }

    rotate(){

    }

    rebase(){

    }
}
