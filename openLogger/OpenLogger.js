export class OpenLogger {

    Colors = {
        Reset: '\x1b[0m',
        Bold: '\x1b[1m',

        Red: '\x1b[31m',
        Green: '\x1b[32m',
        Yellow: '\x1b[33m',
        Blue: '\x1b[34m',
        Cyan: '\x1b[36m',
        Gray: '\x1b[90m',
    };

    Log(
        type,
        message,
        color,
        error,
    ) {
        console.log(`${color}${this.Colors.Bold}[ ${type} ]${this.Colors.Reset} ${message}`)
        error && console.error(error)
    }

    InfoLog(message) {
        this.Log('INFO',message,this.Colors.Blue, null)
    }

    WarningLog(message) {
        this.Log('WARNING',message,this.Colors.Yellow,null)
    }

    ErrorLog(message, error) {
        this.Log('ERROR',message,this.Colors.Red,error)
    }

    SuccessLog(message) {
        this.Log('SUCCESS',message,this.Colors.Green,null)
    }

    CustomLog(topic, message) {
        this.Log(topic, message, this.Colors.Cyan, null)
    }
    
}
