<template>
    <div class="winRateTile" :class="{ noGames: !games }">
        <p class="tileLabel">{{ label }}</p>
        <p class="tilePercent">{{ games ? `${winPercent.toFixed(2)}%` : '—' }}</p>
        <WinRateBar class="tileBar" :wins="wins" :games="games" :fairShare="fairShare"/>
        <p v-if="games" class="tileRecord">{{ wins }} Wins / {{ games }} Games</p>
        <p v-else class="tileRecord">No games yet</p>
    </div>
</template>

<script>
import WinRateBar from './WinRateBar.vue'

export default {
    name: "WinRateTile",
    components: {
        WinRateBar
    },
    props: {
        label: { type: String, required: true },
        wins: { type: Number, required: true },
        games: { type: Number, required: true },
        // Expected win % for an average player, e.g. 50 for 2-player games.
        fairShare: { type: Number, required: true }
    },
    computed: {
        winPercent() {
            return this.games ? (this.wins / this.games) * 100 : 0;
        }
    }
}
</script>

<style scoped>
.winRateTile {
    background-color: #3A3B3C;
    border-radius: 8px;
    padding: 10px 12px;
    display: flex;
    flex-direction: column;
    align-items: center;
}
.winRateTile p {
    color: white;
    margin: 0px;
    font-family: 'Manolo Mono', sans-serif !important;
}
.noGames {
    opacity: 0.5;
}
.tileLabel {
    font-size: small;
}
.tilePercent {
    font-size: x-large;
    margin: 4px 0px !important;
}
.tileBar {
    width: 80%;
}
.tileRecord {
    font-size: small;
    margin-top: 6px !important;
}
</style>
