<template>
    <div id="testingPage">
        <!-- Copy of RecentGame's card display (no popups or editing). -->
        <div id="recentGameCopies">
            <div v-for="game in recentGames.slice(0, 8)" :key="`copy-${game.gameid}`" class="game">
                <div>
                    <img class="gameimg" :src="imageSource(game)" style="border-top-right-radius: 5px;">
                </div>
                <div class="gameContent">
                    <h4 class="gameName" :title="game.gamename" @click="navigateToGamePage(game.gamename)">{{ displayedGameName(game) }}</h4>
                    <div class="playerRow winnerRow">
                        <p>{{ game.winnername }}</p>
                        <p v-if="showScores(game)" class="winnerScore">{{ game.winnerscore }}</p>
                    </div>
                    <div class="playerRow">
                        <p>{{ game.secondname }}</p>
                        <p v-if="showScores(game)">{{ game.secondscore }}</p>
                    </div>
                    
                    <div class="cardFooter">
                        <span v-if="extraPlayers(game).length" class="morePlayers">
                            +{{ extraPlayers(game).length }} more
                            <span class="morePlayersTooltip">
                                <span v-for="player in extraPlayers(game)" :key="player.place" class="tooltipRow">
                                    <span>{{ player.name }}</span>
                                    <span v-if="showScores(game)">{{ player.score }}</span>
                                </span>
                            </span>
                        </span>
                        <span class="relativeDate" :title="game.date">{{ relativeDate(game.date) }}</span>
                    </div>
                </div>
            </div>
        </div>
        <h2>Game Card Testing</h2>
        <p class="note">Dev only. {{ recentGames.length }} games loaded from /userfollowinggames.</p>
        <!-- Copy of RecentGameCard's display (no popups or editing). -->
        <div id="cardArea">
            <div v-for="game in recentGames.slice(0, 8)" :key="`card-${game.gameid}`" class="cardGame">
                <div class="cardHeader">
                    <div class="cardHeaderContent">
                        <img class="cardGamePicture" :src="cardImageSource(game)" style="border-top-left-radius: 5px;">
                        <div class="cardHeaderText">
                            <p class="cardPoster">{{ posterName(game) }}</p>
                            <p class="cardGameName" @click="navigateToGamePage(game.gamename)">{{ game.gamename }}</p>
                            <p class="cardMeta">
                                <span :title="game.date">{{ relativeDate(game.date) }}</span>
                            </p>
                        </div>
                    </div>
                    <img :src="posterImageSrc(game)" class="cardProfilePicture">
                </div>
                <div class="slaythespireInformation" v-if="game.gamename === 'Slay the Spire'">
                    <div v-if="game.secondname === null" style="width: 100%; margin-top: 15px; display: flex; flex-direction: row; justify-content: space-around;">
                        <div>
                            <span style="color: white;" @click="navigateToProfile(game.winnername)">{{ game.winnername }}</span>
                        </div>
                        <div>
                            <span style="color: white;">Act Beat:&nbsp;</span>
                            <span style="color: white;">{{ game.winnerscore }}</span>
                        </div>
                        <div>
                            <span style="color: white;">Ascension:&nbsp;</span>
                            <span style="color: white;">{{ game.secondscore }}</span>
                        </div>
                    </div>
                    <div v-if="game.secondname !== null">
                        <div class="slaythespireRow" style="width: 95px; justify-content: space-between;">
                            <span>Act Beat:</span>
                            <span>{{ game.winnerscore }}</span>
                        </div>
                        <div class="slaythespireRow" style="width: 95px; justify-content: space-between;">
                            <span>Ascension:</span>
                            <span>{{ game.secondscore }}</span>
                        </div>
                    </div>
                    <div v-if="game.secondname !== null">
                        <div class="slaythespireRow">
                            <span @click="navigateToProfile(game.winnername)">{{ game.winnername }}</span>
                        </div>
                        <div class="slaythespireRow">
                            <span @click="navigateToProfile(game.secondname)">{{ game.secondname }}</span>
                        </div>
                    </div>
                    <div v-if="game.thirdname !== null">
                        <div class="slaythespireRow">
                            <span @click="navigateToProfile(game.thirdname)">{{ game.thirdname }}</span>
                        </div>
                        <div class="slaythespireRow">
                            <span @click="navigateToProfile(game.fourthname)">{{ game.fourthname }}</span>
                        </div>
                    </div>
                </div>
                <div class="cardPlacings" v-if="game.gamename !== 'Slay the Spire'">
                    <div v-for="(player, i) in topPlayers(game)" :key="i" class="cardPlayerRow" :class="{ cardWinnerRow: i === 0 }">
                        <p @click="navigateToProfile(player.name)">{{ player.name }}</p>
                        <p v-if="showScores(game)" :class="{ winnerScore: i === 0 }">{{ player.score }}</p>
                    </div>
                    <div v-if="extraPlayers(game).length > 1" class="cardFooterRow">
                        <span class="morePlayers">
                            +{{ extraPlayers(game).length - 1 }} more
                            <span class="morePlayersTooltip">
                                <span v-for="player in extraPlayers(game).slice(1)" :key="player.place" class="tooltipRow">
                                    <span>{{ player.name }}</span>
                                    <span v-if="showScores(game)">{{ player.score }}</span>
                                </span>
                            </span>
                        </span>
                    </div>
                </div>
            </div>
        </div>
        <button class="loadMore" @click="fetchUserandFollowingGames(searchName)">Load more</button>
    </div>
</template>

<script>
import axios from "axios"
import { userState } from '/src/state/userState'

export default {
    name: "Testing",
    data() {
        return {
            searchName: userState.username === 'Guest' ? 'josh' : userState.username,
            recentGamesIndex: 1,
            recentGames: [],
            users: [],
            // Same poster-id-to-picture mapping RecentGameCard uses.
            userMapping: { 1: 'josh', 2: 'john', 3: 'thetwinmeister', 4: 'ethangambles', 13: 'Hibby' }
        }
    },
    methods: {
        navigateToProfile(name) {
            this.$router.push(`/profile/${name}`);
        },
        posterName(game) {
            return this.users.find(user => user.id === game.posterid)?.username;
        },
        cardImageSource(game) {
            const cleanedGameName = game.gamename.replace(/[\s:]/g, '');
            return new URL(`../assets/addgame/${cleanedGameName}.webp`, import.meta.url).href;
        },
        posterImageSrc(game) {
            return new URL(`../assets/profilepictures/${this.userMapping[game.posterid]}.png`, import.meta.url).href;
        },
        async fetchUsers() {
            axios.get(`${import.meta.env.VITE_API_URL}/getusers`, {
            withCredentials: false,
            headers: {
                'Content-Type': 'application/json',
            }})
            .then(response => {
                this.users = response.data.map(user => ({ id: user.id, username: user.username }));
            })
            .catch(error => {
                console.error("Error fetching data:", error);
            });
        },
        navigateToGamePage(name) {
            this.$router.push(`/game/${name}`);
        },
        displayedGameName(game) {
            const name = game.gamename;
            return name.length > 29 ? `${name.slice(0, 26)}...` : name;
        },
        // "Today", "3 days ago", "2 weeks ago", "4 months ago", then "Mar 2025" once a year old.
        // These games don't record scores, so their score fields are always null.
        showScores(game) {
            return !['Duel for Middle-Earth', 'Heat'].includes(game.gamename);
        },
        // Players beyond winner and second, which the card doesn't list.
        // Winner, second and third (if any), for the large card.
        topPlayers(game) {
            return [
                { name: game.winnername, score: game.winnerscore },
                { name: game.secondname, score: game.secondscore },
                { name: game.thirdname, score: game.thirdscore }
            ].filter(player => player.name && player.name.trim() !== '');
        },
        extraPlayers(game) {
            const places = [
                ['3rd', game.thirdname, game.thirdscore],
                ['4th', game.fourthname, game.fourthscore],
                ['5th', game.fifthname, game.fifthscore],
                ['6th', game.sixthname, game.sixthscore],
                ['7th', game.seventhname, game.seventhscore]
            ];
            return places
                .filter(([, name]) => name && name.trim() !== '')
                .map(([place, name, score]) => ({ place, name, score }));
        },
        relativeDate(dateString) {
            const [year, month, day] = dateString.split('-').map(Number);
            const gameDay = new Date(year, month - 1, day);
            const now = new Date();
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const days = Math.round((today - gameDay) / 86400000);

            if (days <= 0) return 'Today';
            if (days === 1) return 'Yesterday';
            if (days < 7) return `${days} days ago`;
            if (days < 30) {
                const weeks = Math.floor(days / 7);
                return weeks === 1 ? '1 week ago' : `${weeks} weeks ago`;
            }
            if (days < 365) {
                const months = Math.floor(days / 30);
                return months === 1 ? '1 month ago' : `${months} months ago`;
            }
            return gameDay.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        },
        imageSource(game) {
            const cleanedGameName = game.gamename.replace(/[\s:]/g, '');
            return new URL(`../assets/homegame/${cleanedGameName}.png`, import.meta.url).href;
        },
        // Same request as Home.vue's fetchUserandFollowingGames.
        async fetchUserandFollowingGames(user) {
            axios.get(`${import.meta.env.VITE_API_URL}/userfollowinggames/${user}/${this.recentGamesIndex}`, {
            withCredentials: false,
            headers: {
                'Content-Type': 'application/json',
            }})
            .then(response => {
                const newGames = response.data.filter(newGame =>
                    !this.recentGames.some(existingGame => existingGame.gameid === newGame.gameid)
                );
                this.recentGames = [...this.recentGames, ...newGames];
                this.recentGamesIndex += 1;
            })
            .catch(error => {
                console.error("Error fetching data:", error);
            });
        }
    },
    created() {
        this.fetchUserandFollowingGames(this.searchName);
        this.fetchUsers();
    }
}
</script>

<style scoped>
/* RecentGame card styles */
#recentGameCopies {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: center;
    max-width: 900px;
}
.game:hover {
    transform: scale(1.02);
    cursor: pointer;
    /* Keeps the hovered card (and its tooltip) above neighbouring cards. */
    z-index: 10;
}
.game {
    position: relative;
    display: flex;
    flex-direction: column;
    background-color: #3A3B3C;
    width: 180px;
    min-height: 245px;
    margin-top: 16px;
    border-radius: 5px;
    margin-left: 9px;
    margin-right: 9px;
}
.gameContent {
    margin-left: 8px;
    margin-right: 8px;
}
.gameContent h4 {
    color: white;
    margin-top: 10px;
    margin-bottom: 6px;
    font-family: 'Manolo Mono', sans-serif !important;
    font-size: 18px !important;
    font-weight: 600;
    overflow-wrap: break-word;
    line-height: 1.2;
    height: 2.4em;
    max-height: 2.4em;
    overflow: hidden;
}
.playerRow {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
    margin-top: 10px;
    margin-bottom: 5px;
}
.playerRow.winnerRow + .playerRow {
    margin-top: 4px;
}
.playerRow p {
    /* Fixed line height so a row is the same height with or without a score. */
    line-height: 22px;
    color: white;
    margin: 0px;
    font-size: 18px;
    font-family: 'Manolo Mono', sans-serif !important;
    font-weight: 500;
    white-space: nowrap;
}
.playerRow p:first-child {
    font-size: 16px;
    overflow: hidden;
    text-overflow: ellipsis;
}
/* Winner row stretches to the card edges with a green tint and a green bar on the left border. */
.winnerRow {
    margin-left: -8px;
    margin-right: -8px;
    padding: 4px 8px;
    background-color: rgba(46, 139, 87, 0.15);
    border-left: 3px solid #2E8B57;
    padding-left: 5px;
}
.playerRow p.winnerScore {
    color: #2E8B57 !important;
    /* Thickens the strokes so the green reads like the bar, without changing the text's size or spacing. */
    -webkit-text-stroke: 0.4px #2E8B57;
}
.gameContent span {
    color: white;
    font-size: 12px !important;
    font-family: 'Manolo Mono', sans-serif !important;
}
.cardFooter {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    padding-bottom: 8px;
}
/* Keeps the date on the right even when there's no "+N more". */
.cardFooter .relativeDate {
    margin-left: auto;
}
.gameContent .relativeDate,
.gameContent .morePlayers {
    color: #b0b3b8;
    position: relative;
    cursor: help;
}
/* Shows the players hidden behind "+N more", opening upward so it stays over the card. */
.gameContent .morePlayersTooltip {
    display: none;
    position: absolute;
    bottom: calc(100% + 4px);
    left: -8px;
    z-index: 300;
    min-width: 150px;
    padding: 6px 8px;
    background-color: #18191a;
    border: 1px solid #4e4f50;
    border-radius: 6px;
    box-shadow: 0px 2px 8px rgba(0, 0, 0, 0.4);
}
.gameContent .morePlayers:hover .morePlayersTooltip {
    display: block;
}
.gameContent .tooltipRow {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    color: white;
    white-space: nowrap;
}
.gameimg {
    width: 180px;
    height: 97px;
    border-top-left-radius: 5px;
    border-bottom-left-radius: 5px;
}
@media (max-width: 420px) {
    .game {
        margin-top: 6px;
        margin-left: 4px;
        margin-right: 3px;
    }
}

/* Test page styles */
#testingPage {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 10px;
}
#testingPage h2, #testingPage p {
    color: white;
    font-family: 'Manolo Mono', sans-serif !important;
}
.note {
    color: #b0b3b8 !important;
    font-size: small;
}
#cardArea {
    display: flex;
    flex-direction: column;
    align-items: center;
}
/* RecentGameCard styles (prefixed "card" where class names clash with the RecentGame copy above). */
.cardGame {
    position: relative;
    width: 500px;
    min-height: 220px;
    background-color: #3A3B3C;
    border-radius: 5px;
    margin-top: 15px;
    padding-bottom: 10px;
    display: flex;
    flex-direction: column;
    transition: transform 0.2s;
}
.cardGame:hover {
    transform: scale(1.02);
    cursor: pointer;
    z-index: 10;
}
.cardHeader {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
}
.cardHeaderContent {
    display: flex;
    flex-direction: row;
    flex: 1;
    min-width: 0;
}
.cardHeaderText {
    flex: 1;
    min-width: 0;
    margin-left: 15px;
}
.cardGamePicture {
    width: 122px;
    height: 122px;
    flex-shrink: 0;
}
.cardProfilePicture {
    margin-top: 10px;
    margin-right: 15px;
    width: 50px;
    height: 50px;
    border-radius: 50%;
    flex-shrink: 0;
}
#cardArea p {
    color: white;
    font-family: 'Manolo Mono', sans-serif !important;
}
#cardArea .cardPoster {
    margin: 12px 0 0;
    font-size: 16px;
    color: #b0b3b8;
}
#cardArea .cardGameName {
    font-size: 25px;
    margin: 2px 0 4px;
}
#cardArea .cardMeta {
    display: flex;
    flex-direction: row;
    gap: 12px;
    margin: 0px;
    font-size: 13px;
    color: #b0b3b8;
}
/* Placings: name on the left, score on the right; winner gets the green strip. */
.cardPlacings {
    margin: 12px 15px 0px 15px;
}
.cardPlayerRow {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    padding: 2px 0px;
}
.cardPlayerRow + .cardPlayerRow {
    margin-top: 4px;
}
#cardArea .cardPlayerRow p {
    margin: 0px;
    line-height: 24px;
    font-size: 20px;
    font-weight: 500;
    white-space: nowrap;
}
#cardArea .cardPlayerRow p:first-child {
    font-size: 17px;
    overflow: hidden;
    text-overflow: ellipsis;
}
.cardWinnerRow {
    margin-left: -15px;
    margin-right: -15px;
    padding: 4px 15px 4px 12px;
    background-color: rgba(46, 139, 87, 0.15);
    border-left: 3px solid #2E8B57;
}
#cardArea .cardPlayerRow p.winnerScore {
    color: #2E8B57 !important;
    -webkit-text-stroke: 0.4px #2E8B57;
}
.cardFooterRow {
    display: flex;
    justify-content: flex-start;
    margin-top: 6px;
    font-size: 12px;
    font-family: 'Manolo Mono', sans-serif !important;
}
#cardArea .morePlayers {
    color: #b0b3b8;
    position: relative;
    cursor: help;
}
#cardArea .morePlayersTooltip {
    display: none;
    position: absolute;
    bottom: calc(100% + 4px);
    left: -8px;
    z-index: 300;
    min-width: 150px;
    padding: 6px 8px;
    background-color: #18191a;
    border: 1px solid #4e4f50;
    border-radius: 6px;
    box-shadow: 0px 2px 8px rgba(0, 0, 0, 0.4);
}
#cardArea .morePlayers:hover .morePlayersTooltip {
    display: block;
}
#cardArea .tooltipRow {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    color: white;
    white-space: nowrap;
}
.slaythespireInformation {
    display: flex;
    flex-direction: row;
    margin-top: 28px;
    width: 100%;
    justify-content: space-around;
}
.slaythespireRow {
    display: flex;
    flex-direction: row;
}
.slaythespireRow span {
    color: white;
    margin-bottom: 8px;
}
@media (max-width: 420px) {
    .cardGame {
        min-height: 170px;
        width: 385px;
        margin-top: 8px;
    }
    .cardGamePicture {
        height: 100px;
        width: 100px;
    }
    .slaythespireInformation {
        margin-top: 10px;
    }
    #cardArea .cardGameName {
        font-size: 20px;
    }
    #cardArea .cardMeta {
        font-size: 12px;
    }
    #cardArea .cardPlayerRow p {
        font-size: 18px;
    }
    #cardArea .cardPlayerRow p:first-child {
        font-size: 15px;
    }
}
.loadMore {
    margin: 16px 0px;
    color: #17a2b8;
    background: transparent;
    border: 2px solid #17a2b8;
    border-radius: 5px;
    padding: 4px 10px;
    cursor: pointer;
}
</style>
