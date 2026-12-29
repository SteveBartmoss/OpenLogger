import { appendFile, readFile, mkdir, readdir, rm } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';

export class FileManager {

    filePath = resolve(process.cwd(), 'logs');

    async write(content) {

        const date = new Date()

        const fileName = `${date.toISOString().slice(0, 10)}.log`;

        const filepath = join(this.filePath, fileName);

        try {

            await mkdir(dirname(filepath), { recursive: true });

            await appendFile(filepath, content + '\n', {
                encoding: 'utf-8'
            });

        } catch (error) {
            throw new Error('Failed to write file', { cause: error });
        }

    }

    async read(fileName) {

        const filepath = join(this.filePath, fileName);

        try {
            return await readFile(filepath, 'utf-8');
        } catch (error) {
            throw new Error('Failed to read file', { cause: error });
        }

    }

    async list() {

        try {
            return await readdir(this.filePath);
        } catch (error) {
            throw new Error('Failed to list directory', { cause: error });
        }

    }

    rotate() {

    }

    async rebase() {
        try {

            await rm(this.filePath, {
                recursive: true,
                force: true
            })

        } catch (error) {
            throw new Error('Failed to remove logs directory', {
                cause: error
            });
        }
    }
}
