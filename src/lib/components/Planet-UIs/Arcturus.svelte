<script>
    import { buyAmountLabels, gameState, updateBA } from "$lib/scripts/DataManager.svelte";
    import { getGeneratorInfo, planets, purchaseGenerator } from "$lib/scripts/EggspeditionsManager";
    import { format, formatPrefix } from "$lib/scripts/Utilities";
    import Chip from "../Chip.svelte";

    let data = $derived(gameState.data)
    let arcturusBaseData = $derived(planets[0].extraData)
    let arcturusData = $derived(data.eggspeditions.planets[0])
    let generatorInfo = $derived.by(() =>
        arcturusBaseData.generatorBaseCost.map((_, i) => getGeneratorInfo(i))
    )
</script>

<h1>Arcturus Moment</h1>
<div class="flexCol">
    <div class="flexRow">
        <Chip content="Dark Energy" imgSrc={planets[0].eggImgSrc} color="blue"/>
        <Chip content="Production Rate: +1.00/s" color="green" />
    </div>
    <div class="flexCol">
        <div class="flexRow">
            <h4>Generators</h4>
            <button onclick={() => {updateBA(2)}}>Buy Amount: {buyAmountLabels[data.settings.buyAmounts[2]]}</button>
        </div>
        <div class="flexRow" style="gap: 0.25vw;">
            {#each generatorInfo as info, i}
                <div class="flexCol bordered yellow">
                    <p>Generator {i+1}</p>
                    {#if arcturusData.completedLevel >= i}
                        <Chip color="yellow" content="Output: +{formatPrefix(info.output,'W')}/s => +{formatPrefix(info.nextOutput,'W')}/s" />
                        <Chip color="blue" content="Burning: {format(info.burnRate)}/s => {format(info.nextBurnRate)}/s"/>
                        <Chip color="red" content="Maintenance Cost: ${format(info.maintenanceCost)}/s => ${format(info.nextMaintenanceCost)}/s" />
                        <button
                            class={info.buyCount <= 0 ? 'button-red' : info.buyCount < info.requestedCount ? 'button-yellow' : 'button-green'}
                            onclick={() => {purchaseGenerator(i)}}
                        >Upgrade Generator: ${format(info.cost)}</button>
                    {:else}
                        <Chip color="red" content="Locked Needs Higher Level"/>
                    {/if}
                </div>
            {/each}
        </div>
        
    </div>
    <div class="flexRow">
        <Chip content="Output: 1.00 MW/s" color="yellow"/>
        <Chip content="Cash Flow: 1.00e3/s" color="green" />
    </div>
</div>

<style lang="scss">
    @use '$lib/styles/variables' as *;

    .bordered {
        border: $borderWidth solid $white;
        border-radius: $borderRadius;

    }
    
    .yellow {
        border-color: $yellow;
    }

    .flexCol {
        align-items: center;
    }

    div {
        padding: 5px;
    }
</style>