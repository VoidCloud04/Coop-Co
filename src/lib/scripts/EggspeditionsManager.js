import Decimal from "break_eternity.js"
import { gameState } from "./DataManager.svelte"

export const planets = [
    {
        name: "Arcturus",
        imgSrc: "Images/planet1.png",
        eggName: "Dark Energy",
        eggImgSrc: "Images/Eggs/darkenergy.png",
        baseEggValue: Decimal.dZero,
        bonusName: "Egg Value",
        goalName: "Watt Output",
        goalValues: [new Decimal(100), new Decimal(1e3), new Decimal(1e4)],
        extraData: {
            generatorBaseCost: [(level = gameState.data.eggspeditions.generatorLevels[0]) => {return new Decimal(level).gt(Decimal.dZero) ? Decimal.dOne : Decimal.dZero}, new Decimal(100), new Decimal(1e3)],
            generatorBaseMaintenanceRate: [new Decimal(0.5), new Decimal(10), new Decimal(100)],
            generatorBaseBurnRate: [Decimal.dOne, new Decimal(10), new Decimal(100)],
            generatorBaseOutputRate: [Decimal.dOne,new Decimal(1e3),new Decimal(1e6)], // In Watts
            generatorCostScale: new Decimal(0.25),
            wattToMoneyValue: new Decimal(20)
        },
        research: [
            {
                title: 'High Voltage Transmission Lines',
                description: 'x3 Value for Watt to $$$ conversion',
                tier: 0,
                baseCost: new Decimal(0.5),
                costScale: new Decimal(1.15),
                maxLevels: 1
            },
            {
                title: 'Extra High Voltage Transmission Lines',
                description: 'x5 Value for Watt to $$$ conversion',
                tier: 0,
                baseCost: new Decimal(0.5),
                costScale: new Decimal(1.15),
                maxLevels: 1
            },
            {
                title: 'Ultra High Voltage Transmission Lines',
                description: 'x10 Value for Watt to $$$ conversion',
                tier: 0,
                baseCost: new Decimal(0.5),
                costScale: new Decimal(1.15),
                maxLevels: 1
            },
        ]
    },
    {
        name: "Ravnar",
        imgSrc: "Images/planet2.png",
        eggName: "Time",
        eggImgSrc: "Images/Eggs/time.png",
        baseEggValue: new Decimal(1e3),
        bonusName: "Egg Laying Rate",
        goalName: "Eggs",
        goalValues: [new Decimal (1e4), new Decimal(1e6), new Decimal(1e8)],
        extraData: {
            ventDecreasePct: 0.45,
            temporalFluxProductionScaling: 1.5, // Logarithmically Scales based on the amount of Eggs Total, Gets faster the further along you are.
        },
        research: [
            {
                title: 'Temporal Salesmen',
                description: 'Sending Salesmen back in time and to the future simelutaneously produces 2x the revenue',
                tier: 0,
                baseCost: new Decimal(0.5),
                costScale: new Decimal(1.15),
                maxLevels: 1
            },
            {
                title: 'Liquid Cooled Vents',
                description: '+15% Flux Vent Capacity',
                tier: 0,
                baseCost: new Decimal(0.5),
                costScale: new Decimal(1.15),
                maxLevels: 1
            },
            {
                title: 'Tachyon Distortion',
                description: 'Flux buildup is slowed down by Stealing Tachyon Eggs from another timeline',
                tier: 0,
                baseCost: new Decimal(0.5),
                costScale: new Decimal(1.15),
                maxLevels: 1
            },
        ]
    },
        {
        name: "Xylok",
        imgSrc: "Images/planet3.png",
        eggName: "Peace",
        eggImgSrc: "Images/Eggs/peace.png",
        baseEggValue: new Decimal(0.001),
        bonusName: "Enlightenment Egg Value",
        goalName: "Chickens",
        goalValues: [new Decimal(1e3), new Decimal(1e4), new Decimal(1e5)],
        extraData: {},
        research: [
            {
                title: 'High Voltage Transmission Lines',
                description: 'x3 Value for Watt to $$$ conversion',
                tier: 0,
                baseCost: new Decimal(0.5),
                costScale: new Decimal(1.15),
                maxLevels: 1
            },
            {
                title: 'High Voltage Transmission Lines',
                description: 'x3 Value for Watt to $$$ conversion',
                tier: 0,
                baseCost: new Decimal(0.5),
                costScale: new Decimal(1.15),
                maxLevels: 1
            },
            {
                title: 'High Voltage Transmission Lines',
                description: 'x3 Value for Watt to $$$ conversion',
                tier: 0,
                baseCost: new Decimal(0.5),
                costScale: new Decimal(1.15),
                maxLevels: 1
            },
        ]
    },
    {
        name: "Triton",
        imgSrc: "Images/planet4.png",
        eggName: "Abyss",
        eggImgSrc: "Images/Eggs/abyss.png",
        baseEggValue: new Decimal(1e3),
        bonusName: "Chicken Gain",
        goalName: "Chickens",
        goalValues: [new Decimal(1e3), new Decimal(1e4), new Decimal(5e4)],
        extraData: {},
        research: [
            {
                title: 'High Voltage Transmission Lines',
                description: 'x3 Value for Watt to $$$ conversion',
                tier: 0,
                baseCost: new Decimal(0.5),
                costScale: new Decimal(1.15),
                maxLevels: 1
            },
            {
                title: 'High Voltage Transmission Lines',
                description: 'x3 Value for Watt to $$$ conversion',
                tier: 0,
                baseCost: new Decimal(0.5),
                costScale: new Decimal(1.15),
                maxLevels: 1
            },
            {
                title: 'High Voltage Transmission Lines',
                description: 'x3 Value for Watt to $$$ conversion',
                tier: 0,
                baseCost: new Decimal(0.5),
                costScale: new Decimal(1.15),
                maxLevels: 1
            },
        ]
    },
    {
        name: "Hereth",
        imgSrc: "Images/planet5.png",
        eggName: "Lava",
        eggImgSrc: "Images/Eggs/lava.png",
        baseEggValue: Decimal.dZero,
        bonusName: "Research Discount",
        goalName: "Stock Value",
        goalValues: [new Decimal(1e6), new Decimal(1e8), new Decimal(1e9)],
        extraData: {},
        research: [
            {
                title: 'High Voltage Transmission Lines',
                description: 'x3 Value for Watt to $$$ conversion',
                tier: 0,
                baseCost: new Decimal(0.5),
                costScale: new Decimal(1.15),
                maxLevels: 1
            },
            {
                title: 'High Voltage Transmission Lines',
                description: 'x3 Value for Watt to $$$ conversion',
                tier: 0,
                baseCost: new Decimal(0.5),
                costScale: new Decimal(1.15),
                maxLevels: 1
            },
            {
                title: 'High Voltage Transmission Lines',
                description: 'x3 Value for Watt to $$$ conversion',
                tier: 0,
                baseCost: new Decimal(0.5),
                costScale: new Decimal(1.15),
                maxLevels: 1
            },
        ]
    },
    {
        name: "Malak",
        imgSrc: "Images/planet6.png",
        eggName: "Radiant",
        eggImgSrc: "Images/Eggs/radiant.png",
        baseEggValue: new Decimal(1e3),
        bonusName: "Soul Egg Gain",
        goalName: "Orb Volume",
        goalValues: [new Decimal(100), new Decimal(1e3), new Decimal(1e4)],
        extraData: {},
        research: [
            {
                title: 'High Voltage Transmission Lines',
                description: 'x3 Value for Watt to $$$ conversion',
                tier: 0,
                baseCost: new Decimal(0.5),
                costScale: new Decimal(1.15),
                maxLevels: 1
            },
            {
                title: 'High Voltage Transmission Lines',
                description: 'x3 Value for Watt to $$$ conversion',
                tier: 0,
                baseCost: new Decimal(0.5),
                costScale: new Decimal(1.15),
                maxLevels: 1
            },
            {
                title: 'High Voltage Transmission Lines',
                description: 'x3 Value for Watt to $$$ conversion',
                tier: 0,
                baseCost: new Decimal(0.5),
                costScale: new Decimal(1.15),
                maxLevels: 1
            },
        ]
    },
]


export const hiddenPlanetImg = 'Images/questionplanet.png'
const basePlanetCost = new Decimal(1000)
const planetDiscoveryScale = new Decimal(10)

export function calculatePlanetsUnlocked() {
    return gameState.data.progression.unlockedPlanet.filter(item => item === true).length
}

export function calculateDiscoveryCost() {
    const planetsUnlocked = calculatePlanetsUnlocked()
    return planetsUnlocked === 0 ? basePlanetCost : basePlanetCost.times(Decimal.pow(planetDiscoveryScale,planetsUnlocked))
}

export function discoverPlanet(index) {
    const discoveryCost = calculateDiscoveryCost()
    if(gameState.data.currency.soulEggs.lt(discoveryCost)) return
    if(gameState.data.progression.unlockedPlanet[index]) return

    gameState.data.progression.unlockedPlanet[index] = true
    gameState.data.currency.soulEggs = gameState.data.currency.soulEggs.minus(discoveryCost)
}

const GENERATOR_BUY_AMOUNTS = [1, 5, 10, 20, Infinity]
const MAX_GENERATOR_BUY_COUNT = 1e5
const arcturusGeneratorData = planets[0].extraData

function generatorCostAtLevel(index, level) {
    const baseCost = arcturusGeneratorData.generatorBaseCost[index]
    const base = new Decimal(typeof baseCost === 'function' ? baseCost(level) : baseCost)
    const scale = Decimal.dOne.add(arcturusGeneratorData.generatorCostScale)
    return base.times(Decimal.pow(scale, level))
}

function generatorTotalCost(index, level, count) {
    let total = Decimal.dZero
    for(let i = 0; i < count; i++) {
        total = total.plus(generatorCostAtLevel(index, level + i))
    }
    return total
}

function maxGeneratorBuyCount(index, level, money) {
    let count = 0
    let total = Decimal.dZero
    while(count < MAX_GENERATOR_BUY_COUNT) {
        const nextCost = generatorCostAtLevel(index, level + count)
        if(total.plus(nextCost).gt(money)) break
        total = total.plus(nextCost)
        count++
    }
    return count
}

export function getGeneratorInfo(index) {
    const data = gameState.data
    const level = new Decimal(data.eggspeditions.generatorLevels[index] ?? Decimal.dZero)
    const numericLevel = level.toNumber()
    const money = new Decimal(data.currency.money ?? Decimal.dZero)
    const buyAmount = GENERATOR_BUY_AMOUNTS[data.settings.buyAmounts[2] ?? 0] ?? 1
    const maxBuyCount = maxGeneratorBuyCount(index, numericLevel, money)
    const buyCount = Math.min(buyAmount, maxBuyCount)
    const requestedCount = buyAmount === Infinity ? maxBuyCount : buyAmount
    const newLevel = level.plus(buyCount)

    const outputRate = arcturusGeneratorData.generatorBaseOutputRate[index]
    const burnRate = arcturusGeneratorData.generatorBaseBurnRate[index]
    const maintenanceRate = arcturusGeneratorData.generatorBaseMaintenanceRate[index]

    return {
        level,
        newLevel,
        nextCost: generatorCostAtLevel(index, numericLevel),
        cost: generatorTotalCost(index, numericLevel, requestedCount),
        buyCount,
        requestedCount,
        charge: generatorTotalCost(index, numericLevel, buyCount),
        output: outputRate.times(level),
        nextOutput: outputRate.times(newLevel),
        burnRate: burnRate.times(level),
        nextBurnRate: burnRate.times(newLevel),
        maintenanceCost: maintenanceRate.times(level),
        nextMaintenanceCost: maintenanceRate.times(newLevel)
    }
}

export function purchaseGenerator(index) {
    const info = getGeneratorInfo(index)
    if(info.buyCount <= 0) return

    gameState.data.currency.money = gameState.data.currency.money.minus(info.charge)
    gameState.data.eggspeditions.generatorLevels[index] = info.newLevel
}

export function getVentDecreasePct() {
    const liquidCooledVents = gameState.data.eggspeditions.planetResearch?.[1] ?? 0
    const baseVentDecreasePct = planets[1].extraData.ventDecreasePct
    return baseVentDecreasePct + (liquidCooledVents >= 1 ? 0.15 : 0)
}

export function ventTemporalFlux() {
    const eggspeditions = gameState.data.eggspeditions
    if(eggspeditions.ventChargesRemaining <= 0) return
    if(eggspeditions.temporalFluxLevel.lte(0)) return

    eggspeditions.temporalFluxLevel = Decimal.max(
        Decimal.dZero,
        eggspeditions.temporalFluxLevel.times(Decimal.dOne.sub(getVentDecreasePct()))
    )
    eggspeditions.ventChargesRemaining -= 1
}

export function journeyToPlanet(index) {

}

export function completePlanet() {

}

export function exitPlanet() {
    
}

export function completeHarvester() {

}