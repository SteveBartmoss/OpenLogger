class OpenLogManager {

    static crateLog(aplication: string,module: string,subject: unknown,data: unknown,result: unknown) {
        
        const newLog = {
            aplication,
            module,
            subject,
            data,
            result
        }

        const jhonson = JSON.stringify(newLog)

        console.log(jhonson)

        //todo: make a funciont to write log in file
        // FileSystem.write(jhonson)

    }

    static toLog(){
        //todo: make a funcion to parse a log from file to code
    }

    static viewer() {
        //todo: make a function to read a log file and show
    }

}
