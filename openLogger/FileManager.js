import { appendFile, readFile, mkdir, readdir, rm, unlink } from 'node:fs/promises';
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

    async prune(startDate, endDate) {
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/

        if (!dateRegex.test(startDate) || !dateRegex.test(endDate)) {
            throw new Error('Invalid date format. Expected YYYY-MM-DD');
        }

        const isValidDate = (date: string): boolean => {
            const parsed = new Date(`${date}T00:00:00.000Z`);

            return !Number.isNaN(parsed.getTime()) &&
                parsed.toISOString().slice(0, 10) === date;
        };

        if (!isValidDate(startDate) || !isValidDate(endDate)) {
            throw new Error('Invalid calendar date');
        }

        if (startDate > endDate) {
            throw new Error('Start date cannot be greater than end date');
        }

        try {

            const files = await readdir(this.filePath);

            const logs = files.filter(file => {

                const match = file.match(/^(\d{4}-\d{2}-\d{2})\.log$/);

                if (!match) return false;

                const fileDate = match[1];

                return fileDate >= startDate && fileDate <= endDate;
            });

            for (const file of logs) {
                await unlink(join(this.filePath, file));
            }

            return logs.length;

        } catch (error) {
            throw new Error('Failed to rotate logs', { cause: error });
        }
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
