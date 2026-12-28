
type LogLevel = 'INFO' | 'WARNING' | 'ERROR' | 'SUCCESS';

class OpenLogger {

    private static readonly Colors = {
        Reset: '\x1b[0m',
        Bold: '\x1b[1m',

        Red: '\x1b[31m',
        Green: '\x1b[32m',
        Yellow: '\x1b[33m',
        Blue: '\x1b[34m',
        Cyan: '\x1b[36m',
        Gray: '\x1b[90m',
    };

    private static Log(
        type: LogLevel,
        message: string,
        color: string,
        error: unknown
    ) {
        console.log(`${color}${this.Colors.Bold}[ ${type} ]${this.Colors.Reset} ${message}`)
        error && console.error(error)
    }

    static InfoLog(message: string): void {
        this.Log('INFO',message,this.Colors.Blue, null)
    }

    static WarningLog(message: string): void {
        this.Log('WARNING',message,this.Colors.Yellow,null)
    }

    static ErrorLog(message: string, error: unknown): void {
        this.Log('ERROR',message,this.Colors.Red,error)
    }

    static SuccessLog(message: string): void {
        this.Log('SUCCESS',message,this.Colors.Green,null)
    }
    
}
