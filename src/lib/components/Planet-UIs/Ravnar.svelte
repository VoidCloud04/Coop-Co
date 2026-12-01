<script>
    import Decimal from "break_eternity.js";
    import { gameState } from "$lib/scripts/DataManager.svelte";
    import { getVentDecreasePct, journeyToPlanet, ventTemporalFlux } from "$lib/scripts/EggspeditionsManager";
    import { format } from "$lib/scripts/Utilities";
    import Chip from "../Chip.svelte";

    const fluxTicks = [
        { position: 25, color: "yellow" },
        { position: 50, color: "orange" },
        { position: 80, color: "red" }
    ]

    let data = $derived(gameState.data)
    let fluxLevel = $derived(data.eggspeditions.temporalFluxLevel)
    let fluxPercent = $derived(Decimal.min(100, Decimal.max(0, fluxLevel)).toNumber())
    let fluxStatus = $derived.by(() => {
        if(fluxLevel.lte(25)) return { label: "Low", color: "green" }
        if(fluxLevel.lte(50)) return { label: "Medium", color: "yellow" }
        if(fluxLevel.lte(80)) return { label: "High", color: "orange" }
        return { label: "Critical", color: "red" }
    })
    let hasVentCharges = $derived(data.eggspeditions.ventChargesRemaining > 0)
    let ventDecreasePct = $derived(getVentDecreasePct())
    let fluxToVent = $derived(fluxLevel.times(ventDecreasePct))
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
                <Chip color={fluxStatus.color} content={fluxStatus.label} />
                <!-- Green for <=25, yellow for >25 <=50, orange for >50 <= 80, red for >80 -->
                <!-- Names: Low, Medium, High, Critical -->
            </div>
            
            <div class="flexRow progress-row">
                <span
                    class="progress-bar"
                    style={`--progress: ${fluxPercent}%`}
                    role="progressbar"
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-valuenow={fluxPercent}
                >
                    {#each fluxTicks as tick}
                        <span class="flux-tick flux-tick-{tick.color}" style={`left: ${tick.position}%`}></span>
                    {/each}
                </span>
            </div>
            <div class="flexRow">
                <p>Egg Production & Chicken Gain is decreased by: </p>
                <Chip color="red" content="{format(fluxLevel)}%" />
            </div>
        </div>
        <div class="flexCol bordered">
            <p>Vent Flux</p>
            <div class="flexRow">
                <Chip color="gray" content="Charges Remaining" />
                {#each {length: data.eggspeditions.ventChargesRemaining}, i}
                    <Chip color="purple" content="" />
                {/each}
            </div>
            
            <button
                class={hasVentCharges ? "button-purple" : "button-red"}
                disabled={!hasVentCharges}
                onclick={() => ventTemporalFlux()}
            >{hasVentCharges ? `Vent -${format(fluxToVent)}% Flux` : "Out of Charges"}</button>
            {#if fluxLevel.gte(100)}
                <button class="button-purple" onclick={() => journeyToPlanet(1)}>Temporal Warp (Restart Run)</button> 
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

    .progress-bar {
        background: linear-gradient(
            90deg,
            $purple 0%,
            $purple var(--progress),
            $bg-color var(--progress),
            $bg-color 100%
        );

        &::after {
            display: none;
        }
    }

    .flux-tick {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 2px;
        height: 100%;
        margin: 0;
        transform: translateX(-50%);
    }

    .flux-tick-yellow {
        background-color: $yellow;
    }

    .flux-tick-orange {
        background-color: $orange;
    }

    .flux-tick-red {
        background-color: $red;
    }
</style>
