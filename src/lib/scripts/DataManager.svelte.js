import Decimal from "break_eternity.js"
import { commonResearch, epicResearch, legendaryResearch } from "./ResearchManager"
import { eggs } from "./EggManager"
import { achievements } from "./AchievementsManager"
import { planets } from "./EggspeditionsManager"
import { generateNotification } from "./NotificationManager.svelte"
import { alertModal } from "./ModalManager.svelte"

function DefaultDataObject() {
    return {
        currency: {
            money: Decimal.dZero,
            chickens: Decimal.dZero,
            soulEggs: Decimal.dZero,
            prophecyEggs: Decimal.dZero,
            knowleggs: Decimal.dZero
        },
        research: {
            commonResearch: new Array(commonResearch.length).fill(0),
            epicResearch: new Array(epicResearch.length).fill(0),
            legendaryResearch: new Array(legendaryResearch.length).fill(0)
        },
        progression: {
            achievements: new Array(achievements.length).fill(false),
            hasPrestiged: false,
            hasAscended: false,
            unlockedContracts: false,
            unlockedEggspeditions: false,
            unlockedEgg: new Array(eggs.length).fill(false),
            unlockedPlanet: new Array(planets.length).fill(false),
        },
        contracts: {
            contractPool: new Array(4).fill(null),
            gradeIndex: 0,
            totalReputation: Decimal.dZero,
            eggProgress: Decimal.dZero,
            rerollCooldown: 0
        },
        eggspeditions: {
            planets: new Array(planets.length).fill(new Object({
                completedLevel: 0,
                completedHarvesterLevel: 0,
            })),
            planetResearch: null, // Size is set when a planet is journeyed to
            generatorLevels: new Array(planets[0].extraData.generatorBaseCost.length).fill(Decimal.dZero), // Arcturus Generator Levels
            temporalFluxLevel: Decimal.dZero, // Value for Ravnar between 0-100 affects egg production and chicken production inversely
            ventChargesRemaining: 3, // Value for Ravnar between 3-0 allows for 45% reduction in current temporal flux level
            
        },
        ascension: {
            harvesters: new Array(), // {level: 0, timeRemaining: 0}
            artifacts: new Array(), // {unlocked: bool, count: Decimal}
            gems: new Array(), // {unlocked: bool, count: Decimal}
            loadouts: new Array(), // {index: -1, gems: Array(3).fill(-1)}
            activeLoadout: new Array() // {index -1, gems: Array(3).fill(-1)}
        },
        automation: {
            commonAutomatorActive: new Array(3).fill(false),
            epicAutomatorActive: new Array(1).fill(false),
            legendaryAutomatorActive: new Array(1).fill(false)
        },
        indexValues: {
            currentEgg: 0,
            currentPlanet: -1,
            currentContract: -1,
            currentTab: 0,
            currentSubTab: new Array(3).fill(0),
        },
        stats: {
            bestMoney: Decimal.dZero,
            bestChickens: Decimal.dZero,
            bestSoulEggs: Decimal.dZero,
            bestProphecyEggs: Decimal.dZero,
            bestKnowleggs: Decimal.dZero,
            contractsComplete: Decimal.dZero,
            timePlayed: Decimal.dZero,
            last3Prestiges: new Array(3).fill(Decimal.dZero),
            last3Ascensions: new Array(3).fill(Decimal.dZero)
        },
        settings: {
            buyAmounts: new Array(3).fill(0),
            toggles: new Array(8).fill(true)

        },
        saveVersion: 'v3.0.0',
        time: Date.now()
    }
}

const gameKey = 'coopCo-Revised'
export let gameState = $state({
    data: DefaultDataObject(),
    runTimeData: {}
})
export const buyAmountLabels = ['1','5','10','20','Max']

export function Load() {
    console.log('Loaded Data')
    let loadedData = window.localStorage.getItem(gameKey)
    if(loadedData === null || loadedData === undefined)
        loadedData = DefaultDataObject()
    else {
        try {
            loadedData = fixSave(DefaultDataObject(), JSON.parse(loadedData))
        }
        catch(error) {
            console.error("Could not Load Save Reverting to Defaults ",error)
            loadedData = DefaultDataObject()
        }
    }
    // console.log(loadedData)
    gameState.data = loadedData
    // Pre Start Checks
    if(!gameState.data.progression.unlockedEgg[0]) {
        gameState.data.progression.unlockedEgg[0] = true
    }
    console.log("Loaded Data:", loadedData)

    if(gameState.data.saveVersion != DefaultDataObject().saveVersion) {
        alertModal({
            title: "Welcome Back!",
            content: `The game has been updated to ${DefaultDataObject().saveVersion} while you were gone.\nVisit the Changelog for more details.`
        })
        gameState.data.saveVersion = DefaultDataObject().saveVersion
    }
}

export function Save() {
    window.localStorage.setItem(gameKey,JSON.stringify(gameState.data))
    generateNotification("Saved Game!","success")
}

// Helpers

// Contract pool slots default to null, so fixSave needs an explicit contract
// schema to restore Decimal fields from their JSON-serialized string values.
const contractSaveDefaults = {
    grade: 0,
    contractIndex: 0,
    modifiers: [],
    prophecy: [Decimal.dZero, Decimal.dZero],
    goal: [0, Decimal.dZero],
    repGain: Decimal.dZero,
    expiration: 0
}

function fixSave(defaults, saved, path = "data") {
    if (defaults instanceof Decimal) {
        if (saved === undefined || saved === null) return defaults

        try {
            const value = new Decimal(saved);
            if (value.isNan()) throw new Error("Invalid Decimal")
            return value
        } catch {
            console.warn(`Invalid Decimal at ${path}; using default`)
            return defaults
        }
    }

    if (path === "data.contracts.contractPool") {
        const savedArray = Array.isArray(saved) ? saved : []
        return defaults.map((defaultItem, index) => {
            const savedContract = savedArray[index]
            return savedContract === undefined || savedContract === null
                ? null
                : fixSave(contractSaveDefaults, savedContract, `${path}[${index}]`)
        })
    }

    if (Array.isArray(defaults)) {
        if (defaults.length === 0) {
            return Array.isArray(saved) ? saved : []
        }

        const savedArray = Array.isArray(saved) ? saved : []
        return defaults.map((defaultItem, index) =>
            fixSave(defaultItem, savedArray[index], `${path}[${index}]`)
        )
    }

    if (defaults !== null && typeof defaults === "object") {
        const savedObject =
            saved !== null && typeof saved === "object" && !Array.isArray(saved) ? saved : {}

        const result = {}

        // Start from the defaults, so missing fields are restored.
        for (const key of Object.keys(defaults)) {
            result[key] = fixSave(defaults[key],savedObject[key],`${path}.${key}`)
        }

        // Optionally preserve fields from the save that aren't in the defaults.
        for (const key of Object.keys(savedObject)) {
            if (!(key in defaults)) result[key] = savedObject[key]
        }

        return result
    }

    return saved === undefined ? defaults : saved;
}

export function Import() {

}

export function Export() {
    console.log("Exported to Clipboard Successfully")
    navigator.clipboard.writeText(btoa(JSON.stringify(gameState.data)))
}

export function updateBA(index) {
    gameState.data.settings.buyAmounts[index] += 1
    if(gameState.data.settings.buyAmounts[index] > buyAmountLabels.length - 1)
        gameState.data.settings.buyAmounts[index] = 0
    // console.log(gameState.data.settings.buyAmounts[index])
}

export function toggleAutomator(classIndex, index) {
    switch(classIndex) {
        case 0:
            gameState.data.automation.commonAutomatorActive[index] = !gameState.data.automation.commonAutomatorActive[index]
            break
        case 1:
            gameState.data.automation.epicAutomatorActive[index] = !gameState.data.automation.epicAutomatorActive[index]
            break
        case 2:
            gameState.data.automation.legendaryAutomatorActive[index] = !gameState.data.automation.legendaryAutomatorActive[index]
            break
        default:
            console.warn("Invalid index supplied to toggleAutomator classIndex")
            break
    }
}

export function DeleteSave() {
    window.localStorage.removeItem(gameKey)
    location.reload()
}