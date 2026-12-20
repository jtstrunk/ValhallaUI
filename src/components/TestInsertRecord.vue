<template>
    <div id="popups" class="gamepopup" > 
        <!-- Not wired up yet. -->
        <button class="closeButton" type="button" aria-label="Close">&#10005;</button>
        <div class="popupContainer">
            <div class="players titleRow">
                <div class="playerSection" style="margin-bottom: 0px;" ref="nameColumn">
                    <p class="popupTitle">Add a {{ gameInformation.gamename }} record</p>
                </div>
                <div class="playerSection"></div>
            </div>

            <div v-for="(place, index) in places" :key="place" class="players">
                <div class="playerSection">
                    <v-combobox v-model="playerNames[index]" :label="`${place}`"
                        :items="availableNames(index)" item-title="name" item-value="name" :return-object="false"
                        menu-icon="" :menu-props="{ maxWidth: nameFieldWidth, contentClass: 'insertRecordMenu' }"
                        clearable variant="solo" flat density="compact" hide-details
                    ></v-combobox>
                </div>
                <div class="playerSection">
                    <v-text-field v-model.number="playerScores[index]" :label="'Score'" @beforeinput="allowDigitsOnly"
                        type="text" inputmode="numeric" clearable variant="solo" flat density="compact" hide-details
                    ></v-text-field>
                </div>
            </div>
            <div v-if="visiblePlayerCount < gameInformation.maximumplayercount" class="players addPlayerRow">
                <div></div>
                <button class="addPlayer" type="button" @click="visiblePlayerCount++">+ Add Player</button>
            </div>
            <div class="players">
                <div class="playerSection" style="margin-top: 25px;">
                    <button class="btn-primary" style="width: 70%;" :disabled="isVisitor">Submit Record</button>
                </div>
                <div class="playerSection"></div>
            </div>
        </div>
    </div>       
</template>

<script>
import axios from "axios"
import { userState } from '/src/state/userState'

const PLACE_LABELS = ['Winner', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh'];
const STARTING_PLAYER_COUNT = 4;

export default {
    name: 'TestInsertRecord',
    props: {
        gameInformation: { type: Object, required: true },
        recordInformation: { type: Object, default: null }
    },
    data() {
        const playerCount = this.gameInformation.maximumplayercount;
        return {
            userName: userState.username,
            isVisitor: userState.username === 'Guest',
            nameFieldWidth: undefined,
            visiblePlayerCount: Math.min(STARTING_PLAYER_COUNT, playerCount),
            suggestedNames: [],
            playerNames: Array(playerCount).fill(null),
            playerScores: Array(playerCount).fill(null)
        }
    },
    computed: {
        places() {
            return Array.from({ length: this.visiblePlayerCount },
                (_, i) => PLACE_LABELS[i] ?? `Player ${i + 1}`);
        }
    },
    methods: {
        // Suggestions for one row, without names already picked in the other rows.
        availableNames(index) {
            const pickedElsewhere = this.playerNames.filter((name, i) => i !== index && name);
            return this.suggestedNames.filter(player => !pickedElsewhere.includes(player.name));
        },
        // Blocks typed, pasted, or dropped text that contains anything other than digits.
        allowDigitsOnly(event) {
            const text = event.data ?? event.dataTransfer?.getData('text');
            if (text && /\D/.test(text)) {
                event.preventDefault();
            }
        },
        async fetchUsersPlayedWith(user) {
            axios.get(`${import.meta.env.VITE_API_URL}/getuseruniqueplayers/${user}`, {
            withCredentials: false,
            headers: {
                'Content-Type': 'application/json',
            }})
            .then(response => {
                this.suggestedNames = response.data;

                if (!this.suggestedNames.some(item => item.name === user)) {
                    this.suggestedNames.unshift({ name: user });
                }

                if (this.isVisitor == true) {
                    this.suggestedNames = [
                        { name: 'Player 1' }, { name: 'Player 2' }, { name: 'Player 3' }, { name: 'Player 4' }, { name: 'Player 5' }, { name: 'Player 6' }];
                }

            })
            .catch(error => {
                console.error("Error fetching data:", error);
            });
        }
    },
    created() {
        this.fetchUsersPlayedWith(this.userName);
    },
    mounted() {
        // The name column shrinks on small screens, so keep the dropdown's max width in sync with it.
        this.nameColumnObserver = new ResizeObserver(([entry]) => {
            this.nameFieldWidth = entry.contentRect.width;
        });
        this.nameColumnObserver.observe(this.$refs.nameColumn);
    },
    beforeUnmount() {
        this.nameColumnObserver.disconnect();
    }
}
</script>

<style scoped>
#overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(3px);
    z-index: 1000;
}

.gamepopup {
    width: min(92vw, 450px);
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.5);
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%,-50%);
    background-color: #242526;
    border-radius: 16px;
    text-align: center;
    z-index: 1001;
}

.closeButton {
    position: absolute;
    top: 10px;
    right: 14px;
    background: transparent;
    border: none;
    color: #b0b3b8;
    font-size: 18px;
    line-height: 1;
    padding: 4px;
    cursor: pointer;
}

.closeButton:hover {
    color: white;
}

.popupContainer {
    display: flex;
    flex-direction: column;
    margin-bottom: 25px;
}

/* Same spacing between the columns as between each column and the popup edge. */
.players {
    --gap: 23px;
    display: grid;
    grid-template-columns: 25fr 13fr;
    align-items: start;
    column-gap: var(--gap);
    padding: 0 var(--gap);
}

.popupTitle {
    font-size: 19px;
    color: white;
    text-align: left;
    white-space: nowrap;
    margin-bottom: 0px;
}

.btn-primary {
    color: #fff;
    background-color: #337ab7;
    padding: 6px 4px;
    font-size: 14px;
    line-height: 1.42857143;
    border: 1px solid transparent;
    border-radius: 4px;
    width: 100%;
    white-space: nowrap;
    cursor: pointer;
}

.btn-primary:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.addPlayerRow {
    /* Takes no layout space; the button sits inside the 25px gap above the next row. */
    height: 0;
    /* The next row's box covers that gap, so keep the button above it to receive clicks. */
    position: relative;
    z-index: 1;
}

.addPlayer {
    width: 100%;
    margin-top: 3px;
    background: transparent;
    border: none;
    border-radius: 4px;
    color: #2E8B57;
    font-size: 14px;
    font-weight: 600;
    line-height: 18px;
    padding: 1px 8px;
    white-space: nowrap;
    cursor: pointer;
}

.addPlayer:hover {
    background-color: rgba(46, 139, 87, 0.15);
}

.playerSection {
    display: flex;
    flex-direction: column;
    min-width: 0;
    /* Spacing sits above each row, so "+ Add Player" can tuck right under the last score. */
    margin-top: 25px;
}

.titleRow .playerSection {
    margin-top: 0;
}

/* Match the colors of the existing PrimeVue insert fields. */
.playerSection :deep(.v-field) {
    background-color: #404040;
    color: white;
    border-radius: 5px;
}

.playerSection :deep(.v-label) {
    color: white;
    opacity: 1;
}
</style>

<!-- The menu is teleported outside this component, so its styles can't be scoped. -->
<style>
.insertRecordMenu > .v-sheet,
.insertRecordMenu .v-list {
    background-color: #404040;
    color: white;
    border-bottom-left-radius: 5px;
    border-bottom-right-radius: 5px;
}

.insertRecordMenu .v-combobox__mask {
    background: transparent;
}

.insertRecordMenu,
.insertRecordMenu * {
    scrollbar-color: #6b6b6b #404040;
}
</style>
