<script>
    import { gameState } from "$lib/scripts/DataManager.svelte";
    import { format } from "$lib/scripts/Utilities";
    import Chip from "../Chip.svelte";
</script>

<div class="flexCol">
    <div class="flexRow">
        <Chip content="Time Eggs" color="green" imgSrc="/Images/Eggs/time.png" />
        <Chip content="+1.00/s" />
    </div>
    <div class="flexRow" style="gap: 0.25vw">
        <div class="flexCol bordered">
            <div class="flexRow">
                <p>Temporal Flux Level: </p>
                <Chip color="red" content="Critical" />
                <!-- Green for <=25, yellow for >25 <=50, orange for >50 <= 80, red for >80 -->
                <!-- Names: Low, Medium, High, Critical -->
            </div>
            
            <p>This will be purple progress bar representing temporal flux</p>
            <div class="flexRow">
                <p>Egg Production & Chicken Gain is decreased by: </p>
                <Chip color="red" content="{format(gameState.data.eggspeditions.temporalFluxLevel)}%" />
            </div>
        </div>
        <div class="flexCol bordered">
            <p>Vent Flux</p>
            <div class="flexRow">
                <Chip color="gray" content="Charges Remaining" />
                {#each {length: gameState.data.eggspeditions.ventChargesRemaining}, i}
                    <Chip color="purple" content="" />
                {/each}
            </div>
            
            <button>Vent (Current Flux * 0.45) Flux</button>
            {#if gameState.data.eggspeditions.temporalFluxLevel.gte(100)}
                <button class="button-purple">Temporal Warp (Restart Run)</button> 
            {/if}
        </div> 
    </div>
</div>


<style lang="scss">
    @use '$lib/styles/variables' as *;
    * {
        text-align: center;
        align-self: center;
    }
    .bordered {
        border: $borderWidth solid $white;
        border-radius: $borderRadius;
    }
</style>