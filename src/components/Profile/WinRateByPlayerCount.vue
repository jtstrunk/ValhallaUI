<template>
    <div id="playerCountTiles">
        <div v-for="row in stats" :key="row.playercount" class="playerCountTile" :class="{ noGames: !row.games }">
            <p class="playerCountLabel">{{ row.playercount }} Players</p>
            <p class="playerCountPercent">{{ row.games ? `${Math.round(row.winpercent)}%` : '—' }}</p>
            <div v-if="limits(row)" class="markerBar">
                <template v-if="row.games">
                    <div class="winBarFill" :style="{ width: `${barPosition(row)}%`, backgroundColor: barColor(row) }"></div>
                    <div class="marker" :style="{ left: `${barPosition(row)}%`, backgroundColor: barColor(row) }"></div>
                </template>
            </div>
            <div v-else class="winBar">
                <div class="winBarFill" :style="{ width: `${row.winpercent}%`, backgroundColor: barColor(row) }"></div>
            </div>
            <p v-if="row.games" class="playerCountRecord">{{ row.wins }} Wins / {{ row.games }} Games</p>
            <p v-else class="playerCountRecord">No games yet</p>
        </div>
    </div>
</template>

<script>
// Cutoffs as multiples of the fair-share win rate (100 / players), based on the 2-player ranges:
// red <= 0.6x, yellow <= 0.92x, green <= 1.17x, excellent above.
const multipliers = [0.6, 0.92, 1.17];
const playerCounts = { "2": 2, "3": 3, "4": 4, "5+": 5 };
const bandColors = ["#dc3545", "#ffc107", "#28a745", "#a855f7"];

export default {
    name: "WinRateByPlayerCount",
    props: {
        stats: {
            type: Array,
            required: true
        }
    },
    methods: {
        limits(row) {
            const players = playerCounts[row.playercount];
            if (!players) return null;
            return multipliers.map(m => Math.floor((100 / players) * m));
        },
        bandIndex(row) {
            const limits = this.limits(row);
            const percent = Math.round(row.winpercent);
            const index = limits.findIndex(limit => percent <= limit);
            return index === -1 ? limits.length : index;
        },
        barColor(row) {
            if (!this.limits(row)) return "#17a2b8";
            return bandColors[this.bandIndex(row)];
        },
        // How far (0 to 1) the win % is through its range.
        bandProgress(row) {
            const edges = [0, ...this.limits(row), 100];
            const band = this.bandIndex(row);
            const low = edges[band];
            const high = edges[band + 1];
            return Math.min(Math.max((row.winpercent - low) / (high - low), 0), 1);
        },
        // Each range gets 25% of the bar; the position inside it scales with where the win % falls in that range.
        barPosition(row) {
            return (this.bandIndex(row) + this.bandProgress(row)) * 25;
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
.playerCountTile {
    background-color: #3A3B3C;
    border-radius: 8px;
    padding: 10px 12px;
    display: flex;
    flex-direction: column;
    align-items: center;
}
.playerCountTile p {
    color: white;
    margin: 0px;
    font-family: 'Manolo Mono', sans-serif !important;
}
.noGames {
    opacity: 0.5;
}
.playerCountLabel {
    font-size: small;
}
.playerCountPercent {
    font-size: x-large;
    margin: 4px 0px !important;
}
.playerCountRecord {
    font-size: small;
    margin-top: 6px !important;
}
.winBar {
    width: 80%;
    height: 6px;
    background-color: #242526;
    border-radius: 3px;
    overflow: hidden;
}
.winBarFill {
    height: 100%;
    background-color: #17a2b8;
    border-radius: 3px;
}
.markerBar {
    position: relative;
    width: 80%;
    height: 6px;
    background-color: #242526;
    border-radius: 3px;
}
.marker {
    position: absolute;
    top: -4px;
    width: 3px;
    height: 14px;
    border-radius: 2px;
    transform: translateX(-50%);
    box-shadow: 0px 0px 0px 1px #3A3B3C;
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
