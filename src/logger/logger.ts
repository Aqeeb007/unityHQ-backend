/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */

import { blue, green, magenta, red, yellow } from 'colorette'
import { createLogger, format, transports } from 'winston'
import { ConsoleTransportInstance } from 'winston/lib/winston/transports'

const colorizeLevel = (level: string) => {
    switch (level) {
        case 'ERROR':
            return red(level)
        case 'INFO':
            return blue(level)
        case 'WARN':
            return yellow(level)
        default:
            return level
    }
}

const consoleLogFormat = format.printf((info) => {
    const { level, message, timestamp, filename } = info

    const customLevel = colorizeLevel(level.toUpperCase())
    const customTimestamp = green(timestamp as string)

    let file = typeof filename === 'string' ? magenta(filename.split('/').pop() ?? 'unknown') : magenta('unknown')

    const customMessage = message

    // Ensure file is a string for template literal
    const fileStr = typeof file === 'string' ? file : String(file)
    const customLog = `${customLevel} [${customTimestamp}]${fileStr ? ' [' + fileStr + ']' : ''} ${customMessage}`

    return customLog
})

const localTimestamp = format((info) => {
    info.timestamp = new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    })
    return info
})

const consoleTransport = (): Array<ConsoleTransportInstance> => {
    return [
        new transports.Console({
            level: 'info',
            format: format.combine(localTimestamp(), consoleLogFormat)
        })
    ]
}

export default createLogger({
    transports: [...consoleTransport()]
})
