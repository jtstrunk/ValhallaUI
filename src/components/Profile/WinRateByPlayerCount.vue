<template>
    <div v-if="maxPerRow" class="balancedTiles">
        <div v-for="(tileRow, i) in balancedRows" :key="i" class="tileRow">
            <WinRateTile v-for="row in tileRow" :key="row.playercount" class="balancedTile"
                :label="`${row.playercount} Players`" :wins="row.wins" :games="row.games"
                :fairShare="fairShare(row)"/>
        </div>
    </div>
    <div v-else id="playerCountTiles">
        <WinRateTile v-for="row in stats" :key="row.playercount"
            :label="`${row.playercount} Players`" :wins="row.wins" :games="row.games"
            :fairShare="fairShare(row)"/>
    </div>
</template>

<script>
import WinRateTile from './WinRateTile.vue'

// "5+" is treated as 5 players. Solo games ("1") use the 2-player expected win rate.
export const playerCounts = { "1": 2, "2": 2, "3": 3, "4": 4, "5+": 5 };

// Expected win % for an average player at this player count.
export function fairShareFor(playercount) {
    return 100 / (playerCounts[playercount] ?? parseInt(playercount));
}

export default {
    name: "WinRateByPlayerCount",
    components: {
        WinRateTile
    },
    props: {
        stats: {
            type: Array,
            required: true
        },
        // When set, tiles are split into rows of at most this many, spread evenly so no row has a lone tile.
        maxPerRow: {
            type: Number,
            default: 0
        }
    },
    computed: {
        // e.g. with a max of 3: 4 -> [2, 2], 5 -> [3, 2], 7 -> [3, 2, 2]
        balancedRows() {
            const rowCount = Math.ceil(this.stats.length / this.maxPerRow);
            const rows = [];
            let start = 0;
            for (let i = 0; i < rowCount; i++) {
                const size = Math.ceil((this.stats.length - start) / (rowCount - i));
                rows.push(this.stats.slice(start, start + size));
                start += size;
            }
            return rows;
        }
    },
    methods: {
        fairShare(row) {
            return fairShareFor(row.playercount);
        }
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
.balancedTiles {
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 100%;
    margin: 12px 0px 0px 0px;
}
.tileRow {
    display: flex;
    flex-direction: row;
    gap: 12px;
}
.balancedTile {
    flex: 1;
    min-width: 0;
}

@media (max-width: 420px) {
    #playerCountTiles {
        grid-template-columns: repeat(2, 1fr);
        gap: 8px;
        margin: 8px 0px 0px 0px;
        width: 100%;
    }
    .balancedTiles, .tileRow {
        gap: 8px;
    }
    .balancedTiles {
        margin: 8px 0px 0px 0px;
    }
    .tileRow .balancedTile {
        padding: 10px 6px;
    }
    .balancedTiles :deep(.tileRecord) {
        font-size: 11px;
    }
}
</style>
