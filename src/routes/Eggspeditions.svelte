<script>
    import { gameState } from "$lib/scripts/DataManager.svelte";
    import { format } from "$lib/scripts/Utilities";
    import { planets, hiddenPlanetImg, calculateDiscoveryCost, discoverPlanet } from "$lib/scripts/EggspeditionsManager";
    import Chip from "$lib/components/Chip.svelte";
    let data = $derived(gameState.data)
    const planetRowCount = planets.length / 3
    const planetsSliced = new Array(planetRowCount)
    for(let i = 0; i < planetRowCount; i++) {
        planetsSliced[i] = planets.slice(i + (i*2),3+(i*3))
    }
    let selectIndex = $state(-1)
</script>

<div class="flexRow">
    <div class="flexCol border">
        <h3>Planetary System</h3>
        {#each planetsSliced as planet, i}
            <div class="flexRow">
                {#each planet as item, j}
                    <button
                    type="button"
                    aria-label={item.name}
                    onclick={() => (selectIndex = (i * 3) + j)}
                    style={(i*3 + j) == 2 && !data.progression.hasAscended ? 'display:none' : ''}
                    class={(i*3 + j) == 2 ? 'button-orange planetIcon' : 'planetIcon'}
                    >
                        <img src={data.progression.unlockedPlanet[(i*3) + j] ? item.imgSrc : hiddenPlanetImg} alt="" />
                    </button>
                {/each}
            </div>
        {/each}
    </div>
    <div class="flexCol border">
        {#if selectIndex != -1}
        <h3>Planetary Information</h3>
        <Chip imgSrc={data.progression.unlockedPlanet[selectIndex] ? planets[selectIndex].imgSrc : hiddenPlanetImg} 
        content={data.progression.unlockedPlanet[selectIndex] ? planets[selectIndex].name : '???'} 
        color={data.progression.unlockedPlanet[selectIndex] ? "blue" : "gray"}/>
        <Chip color="blue" content="Challenge Tier 0" />
        <Chip color="green" content="{planets[selectIndex].bonusName} x0.00" />
        

        {#if data.progression.unlockedPlanet[selectIndex] && data.eggspeditions.planets[selectIndex].completedLevel < 3}
            <button class={"button-green"}>Travel to {planets[selectIndex].name}</button>
        {:else}
            <Chip color={"red"} content="Discovery Cost: {format(calculateDiscoveryCost())} Soul Eggs" />
            <button class={gameState.data.currency.soulEggs.lt(calculateDiscoveryCost()) ? 'button-red' : 'button-green'}
            disabled={gameState.data.currency.soulEggs.lt(calculateDiscoveryCost())}
            onclick={() => {discoverPlanet(selectIndex)}}>Discover</button>
        {/if}
        {#if data.progression.hasAscended}
            <Chip color={"orange"} content="Harvester Level: 0" />
            <button class={"button-red"}>Infrastructure Permit Required</button>
        {/if}
        {:else}
            <h3>No Planet Selected</h3>
        {/if}
    </div>
</div>
<button class="button-blue" onclick={() => {gameState.data.indexValues.currentPlanet = 1}}>Debug Button to Activate Planet</button>
<button class="button-blue" onclick={() => {gameState.data.indexValues.currentPlanet = -1}}>Debug Button to Disable Planet</button>
<style lang="scss">
    @use '$lib/styles/variables' as *;

    .border {
        border: $borderWidth solid $blue;
        border-radius: $borderRadius;
        margin-right: 0.25vw;
        margin-left: 0.25vw;
    }
    .flexCol {
        padding: 10px
    }

    .planetIcon {
        margin-left: 0.25vw;
        margin-right: 0.25vw;
        padding: 10px;
        border: $borderWidth solid inherit;
        border-radius: $borderRadius;

        img {
            height: 7em;
            width: 7em;
            background-color: inherit;
        }
    }
    .button-orange .planetIcon {
        border-color: $orange;
    }
</style>