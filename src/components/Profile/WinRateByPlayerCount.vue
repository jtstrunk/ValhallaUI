<template>
    <div id="playerCountTiles">
        <WinRateTile v-for="row in stats" :key="row.playercount"
            :label="`${row.playercount} Players`" :wins="row.wins" :games="row.games"
            :fairShare="100 / playerCounts[row.playercount]"/>
    </div>
</template>

<script>
import WinRateTile from './WinRateTile.vue'

// "5+" is treated as 5 players.
export const playerCounts = { "2": 2, "3": 3, "4": 4, "5+": 5 };

export default {
    name: "WinRateByPlayerCount",
    components: {
        WinRateTile
    },
    props: {
        stats: {
            type: Array,
            required: true
        }
    },
    data() {
        return { playerCounts };
    }
}
</script>

<style scoped>
#playerCountTiles {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
    width: 100%;
    margin: 12px 0px 0px 0px;
}

@media (max-width: 420px) {
    #playerCountTiles {
        grid-template-columns: repeat(2, 1fr);
        gap: 8px;
        margin: 8px 0px 0px 0px;
        width: 100%;
    }
}
</style>
