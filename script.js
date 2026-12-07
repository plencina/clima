const getData = async () => {
    try {
        const result = await fetch('https://services.meteored.com/web/weather/mixed/graphics/v4/1-16712.json')
        const { data } = await result.json()
        return data.days
    }
    catch (e) { }
}

const addParagraph = (target, text) => {
    const p = document.createElement('p')
    p.innerText = text.toString()
    target.appendChild(p)
}

const getLegible = (timestamp, type) => {
    const date = new Date(timestamp)
    const full = date.toLocaleDateString('es-AR', { dateStyle: 'full' })
    if (type === 1) return full
    if (type === 2) return `${date.getHours()}:${date.getMinutes()}`
    if (type === 3) return `${date.getHours().toString().padStart(2, '0')}:00`
    return 'hay que andar adivinando que mierda queres, se sabe que te gusta que te estimulen'
}

const weekDays = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']

const config = {
    indexDay: 0,
    indexHour: 0,
    elements: []
}

const store = new Proxy(config, {
    set(target, prop, value) {
        target[prop] = value
        const selected = target.elements[target.indexDay]
        Object.keys(selected).forEach(key => {
            if (key !== 'hours') {
                (document.getElementById(key).innerText = selected[`${key}`])
            } else {
                Object.keys(selected['hours'][target.indexHour]).forEach(_key => {
                    document.getElementById(_key).innerText = selected['hours'][target.indexHour][`${_key}`]
                    const value = Math.round(selected['hours'][target.indexHour][`${_key}`]);
                    if (Number.isFinite(value)) {
                        document.getElementById(`l${_key}`).style.height = `${value === 0 ? 1 : value}%`
                    }
                })
            }
        })
    }
})

const getShapedObject = (nt) => {
    let result = {
        dateFull: `${getLegible(nt.utime.start, 1)}`,
        sunStart: `↑ ${getLegible(nt.sun.sunrise, 2)}`,
        sunEnd: `${getLegible(nt.sun.sunset, 2)} ↓`,
        moonStart: `↑ ${getLegible(nt.luna.salida, 2)}`,
        moonEnd: `${getLegible(nt.luna.puesta, 2)} ↓`,
        moonLight: `◌ ${nt.luna.iluminada}`,
        hours: []
    }
    for (let i = 0; i < nt.hours.length; i++) {
        const data = {
            hName: `${getLegible(nt.hours[i].utime, 3)}`,
            hTemp: `${nt.hours[i].temperature.value}`,
            hFeel: `${nt.hours[i].temperature.feel}`,
            hHeavy: `${nt.hours[i].temperature.dew}`,
            hWind: `${nt.hours[i].wind.speed}`,
            hWindMax: `${nt.hours[i].wind.max}`,
            hWindDirection: `${nt.hours[i].wind.dir}`,
            hClouds: `${nt.hours[i].clouds}`,
            hHumidity: `${nt.hours[i].humidity}`,
            hPressure: `${nt.hours[i].pressure - 1000}`,
            hRain: `${nt.hours[i].rain.value}`,
            hRainProbability: `${nt.hours[i].rain.probability}`
        }
        result.hours.push(data)
    }
    return result
}

document.addEventListener('DOMContentLoaded', () => {
    const elements = ['indexDay-', 'indexDay-R', 'indexHour-', 'indexHour-R']
    elements.forEach(element => {
        const [id, inc] = element.split('-')
        document.getElementById(element).addEventListener('click', () => {
            store[id] = Boolean(inc) ? store[id] + 1 : store[id] - 1
        })
    })

    const nt = async () => {
        const data = await getData()
        const nts = data.map(element => getShapedObject(element))
        store.elements = nts
    }
    nt()
})
