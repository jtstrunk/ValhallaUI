<template>
    <div class="winRateTile" :class="{ noGames: !games }">
        <p class="tileLabel">{{ label }}</p>
        <p class="tilePercent">{{ games ? `${winPercent.toFixed(2)}%` : '—' }}</p>
        <div class="barHoverArea">
            <div class="markerBar">
                <template v-if="games">
                    <div class="winBarFill" :style="{ width: `${barPosition}%`, backgroundColor: barColor }"></div>
                    <div class="marker" :style="{ left: `${barPosition}%`, backgroundColor: barColor }"></div>
                </template>
            </div>
            <div class="barTooltip">
                <p class="tooltipTitle">Expected: {{ fairShare.toFixed(2) }}%</p>
                <p v-for="range in ranges" :key="range.name" class="tooltipRange">
                    <span class="tooltipDot" :style="{ backgroundColor: range.color }"></span>
                    {{ range.name }}: {{ range.text }}
                </p>
            </div>
        </div>
        <p v-if="games" class="tileRecord">{{ wins }} Wins / {{ games }} Games</p>
        <p v-else class="tileRecord">No games yet</p>
    </div>
</template>

<script>
// Cutoffs as multiples of the fair-share win rate: red <= 0.6x, yellow <= 0.92x, green <= 1.17x, excellent above.
const multipliers = [0.6, 0.92, 1.17];
const bandColors = ["#dc3545", "#ffc107", "#28a745", "#a855f7"];
const bandNames = ["Below average", "Average", "Good", "Excellent"];

export default {
    name: "WinRateTile",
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
        },
        limits() {
            return multipliers.map(m => Math.floor(this.fairShare * m));
        },
        bandIndex() {
            const percent = Math.round(this.winPercent);
            const index = this.limits.findIndex(limit => percent <= limit);
            return index === -1 ? this.limits.length : index;
        },
        barColor() {
            return bandColors[this.bandIndex];
        },
        ranges() {
            const [red, yellow, green] = this.limits;
            const texts = [`0–${red}%`, `${red + 1}–${yellow}%`, `${yellow + 1}–${green}%`, `${green + 1}%+`];
            return bandNames.map((name, i) => ({ name, color: bandColors[i], text: texts[i] }));
        },
        // Each range gets 25% of the bar; the position inside it scales with where the win % falls in that range.
        barPosition() {
            const edges = [0, ...this.limits, 100];
            const low = edges[this.bandIndex];
            const high = edges[this.bandIndex + 1];
            const progress = Math.min(Math.max((this.winPercent - low) / (high - low), 0), 1);
            return (this.bandIndex + progress) * 25;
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
.tileRecord {
    font-size: small;
    margin-top: 6px !important;
}
.markerBar {
    position: relative;
    width: 80%;
    height: 6px;
    background-color: #242526;
    border-radius: 3px;
}
.winBarFill {
    height: 100%;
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
/* Taller invisible area so the thin bar is easy to hover. */
.barHoverArea {
    position: relative;
    width: 80%;
    padding: 6px 0px;
    display: flex;
    justify-content: center;
    cursor: help;
}
.barHoverArea .markerBar {
    width: 100%;
}
.barTooltip {
    display: none;
    position: absolute;
    top: calc(100% + 2px);
    left: 50%;
    transform: translateX(-50%);
    z-index: 300;
    width: max-content;
    padding: 8px 10px;
    background-color: #18191a;
    border: 1px solid #4e4f50;
    border-radius: 6px;
    box-shadow: 0px 2px 8px rgba(0, 0, 0, 0.4);
}
.barHoverArea:hover .barTooltip {
    display: block;
}
.winRateTile .barTooltip p {
    font-size: 12px;
    text-align: left;
}
.winRateTile .tooltipTitle {
    margin-bottom: 4px !important;
}
.tooltipDot {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    margin-right: 4px;
}
</style>
