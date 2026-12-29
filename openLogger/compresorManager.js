import { createReadStream,createWriteStream } from 'node:fs';

import { mkdir,stat } from 'node:fs/promises';

import { dirname } from 'node:path';

import { createGzip } from 'node:zlib';
import { pipeline } from 'node:stream/promises';

export class CompresorManager {

    async compact(source,destination) {

        try {

            const info = await stat(source);

            if (!info.isFile()) {
                throw new Error('Source must be a file');
            }

            await mkdir(dirname(destination), {
                recursive: true
            });

            await pipeline(
                createReadStream(source),
                createGzip({ level: 9 }),
                createWriteStream(destination)
            );

        } catch (error) {
            throw new Error('Failed to compress file', {
                cause: error
            });
        }
    }
}
