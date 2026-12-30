import { createReadStream } from 'node:fs';
import { lstat, readdir } from 'node:fs/promises';
import { basename, join, posix, resolve} from 'node:path';

export class TarBuilder {

    BLOCK_SIZE = 512;

    /**
     * Generates a TAR archive as a sequence of buffers.
     */
    static async *build(
        sources
    ) {

        const paths = Array.isArray(sources) ? sources : [sources]

        if (paths.length === 0) {
            throw new Error('No files provided for TAR generation')
        }

        const registered = new Set()

        for (const source of paths) {

            const absolutePath = resolve(source);
            const archiveName = basename(absolutePath);

            yield* this.addEntry(
                absolutePath,
                archiveName,
                registered
            );
        }

        // TAR end marker: two empty blocks.
        yield Buffer.alloc(this.BLOCK_SIZE * 2)
    }

    /**
     * Recursively adds files and directories.
     */
    static async *addEntry(
        absolutePath,
        archiveName,
        registered
    ) {

        const info = await lstat(absolutePath);

        if (info.isSymbolicLink()) {
            throw new Error(`Symbolic links are not supported: ${absolutePath}`)
        }

        if (!info.isFile() && !info.isDirectory()) {
            throw new Error(`Unsupported file type: ${absolutePath}`)
        }

        const normalizedName = archiveName
            .replace(/\\/g, '/')
            .replace(/^\/+/, '')

        if (registered.has(normalizedName)) {
            throw new Error(`Duplicate TAR entry: ${normalizedName}`)
        }

        registered.add(normalizedName)

        const isDirectory = info.isDirectory()

        const entryName = isDirectory
            ? `${normalizedName}/`
            : normalizedName

        // Generate and emit the TAR header.
        yield this.createHeader(
            entryName,
            isDirectory ? 0 : info.size,
            info.mode,
            Math.floor(info.mtimeMs / 1000),
            isDirectory
        )

        if (isDirectory) {

            const children = await readdir(absolutePath)

            children.sort()

            for (const child of children) {

                const childPath = join(absolutePath, child)

                const childName = posix.join(normalizedName, child)

                yield* this.addEntry(
                    childPath,
                    childName,
                    registered
                )
            }

            return
        }

        // Stream file contents without loading everything into memory.
        let bytesWritten = 0;

        for await (const chunk of createReadStream(absolutePath)) {

            const buffer = Buffer.isBuffer(chunk)
                ? chunk
                : Buffer.from(chunk)

            bytesWritten += buffer.length

            yield buffer
        }

        if (bytesWritten !== info.size) {
            throw new Error(`File changed during compression: ${absolutePath}`)
        }

        // Align file contents to a 512-byte boundary.
        const remainder = info.size % this.BLOCK_SIZE

        if (remainder !== 0) {
            yield Buffer.alloc(this.BLOCK_SIZE - remainder)
        }
    }

    /**
     * Creates a USTAR header.
     */
    static createHeader(
        filename,
        size,
        mode,
        mtime,
        isDirectory
    ) {

        const header = Buffer.alloc(this.BLOCK_SIZE)

        const { name, prefix } = this.splitName(filename)

        this.writeString(header, 0, 100, name)

        this.writeOctal(header, 100, 8, mode & 0o7777)
        this.writeOctal(header, 108, 8, 0)
        this.writeOctal(header, 116, 8, 0)
        this.writeOctal(header, 124, 12, size)
        this.writeOctal(header, 136, 12, mtime)

        // Checksum field must contain spaces during calculation.
        header.fill(0x20, 148, 156)

        header.write(isDirectory ? '5' : '0', 156, 1, 'ascii')

        this.writeString(header, 157, 100, '')

        this.writeString(header, 257, 6, 'ustar')
        this.writeString(header, 263, 2, '00')

        this.writeString(header, 265, 32, '')
        this.writeString(header, 297, 32, '')

        this.writeOctal(header, 329, 8, 0)
        this.writeOctal(header, 337, 8, 0)

        this.writeString(header, 345, 155, prefix)

        // Calculate header checksum.
        let checksum = 0

        for (const byte of header) {
            checksum += byte
        }

        const checksumValue =
            checksum.toString(8).padStart(6, '0') + '\0 '

        header.write(checksumValue, 148, 8, 'ascii')

        return header
    }

    /**
     * Splits long paths into USTAR name and prefix fields.
     */
    private static splitName(filename): {
        name,
        prefix
    } {

        if (Buffer.byteLength(filename, 'utf8') <= 100) {
            return {
                name: filename,
                prefix: ''
            }
        }

        const parts = filename.split('/')

        for (let i = parts.length - 1; i > 0; i--) {

            const prefix = parts.slice(0, i).join('/')
            const name = parts.slice(i).join('/')

            if (
                Buffer.byteLength(name, 'utf8') <= 100 &&
                Buffer.byteLength(prefix, 'utf8') <= 155
            ) {
                return { name, prefix }
            }
        }

        throw new Error(`Filename exceeds USTAR limits: ${filename}`)
    }

    /**
     * Writes a null-terminated string into a TAR field.
     */
    private static writeString(
        buffer,
        offset,
        length,
        value
    ) {

        if (Buffer.byteLength(value, 'utf8') > length) {
            throw new Error(`String exceeds TAR field size: ${value}`)
        }

        buffer.write(value, offset, length, 'utf8')
    }

    /**
     * Writes an octal number into a TAR field.
     */
    private static writeOctal(
        buffer,
        offset,
        length,
        value
    ) {

        if (!Number.isSafeInteger(value) || value < 0) {
            throw new Error(`Invalid TAR numeric value: ${value}`)
        }

        const octal = value.toString(8).padStart(length - 1, '0')

        if (octal.length >= length) {
            throw new Error(`TAR numeric field overflow: ${value}`)
        }

        buffer.write(octal + '\0', offset, length, 'ascii')
    }
}
