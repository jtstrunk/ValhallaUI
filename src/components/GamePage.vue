<template>
    <div style="display: flex; flex-direction: column; align-items: center; overflow-x: hidden;">
        <div style="margin-top:10px">
            <div id="profileHeader">
                <img class="gamePicture" :src="gameImage">
                <div style="flex: 1; min-width: 0;">
                    <h2 class="font" style="width: 245px; margin-top: 2px; margin-bottom: 0px;">{{ gameName }}</h2>
                    <h3 class="font" style="margin-top: 4px; margin-bottom: 8px; font-size: 15px;">{{ this.gamePlayerCounts[gameName] }}</h3>
                    <div id="gameInformation" class="statBox compact" v-if="gameName !== 'Slay the Spire'">
                        <div class="stat">
                            <p class="statLabel">Wins</p>
                            <p style="font-size: 24px !important;">{{ userWins }}</p>
                        </div>
                        <div class="stat">
                            <p class="statLabel">Plays</p>
                            <p style="font-size: 24px !important;">{{ userPlays }}</p>
                        </div>
                        <div class="stat">
                            <p class="statLabel">Win Rate</p>
                            <p>{{ (userWinPercent * 100).toFixed(2) }}%</p>
                            <WinRateBar v-if="overallRecord.games" :wins="overallRecord.wins"
                                :games="overallRecord.games" :fairShare="overallRecord.fairShare"/>
                        </div>
                    </div>
                    <div id="gameInformation" class="statBox compact" v-if="gameName === 'Slay the Spire'">
                        <div class="stat">
                            <p class="statLabel">Plays</p>
                            <p>{{ this.stsplays }}</p>
                        </div>
                        <div class="stat">
                            <p class="statLabel">Wins</p>
                            <p>{{ this.stswins }}</p>
                        </div>
                        <div class="stat">
                            <p class="statLabel">Max Ascension</p>
                            <p>{{ this.ascension }}</p>
                        </div>
                    </div>
                </div>
            </div>
            <WinRateByPlayerCount v-if="gameName !== 'Slay the Spire' && playerCountStats.length > 1"
                :stats="playerCountStats" :maxPerRow="3"/>
            <div id="gameInformation" v-if="gameName === 'Slay the Spire'" style="color: white; margin-top: 20px; font-family: 'Manolo Mono', sans-serif !important;">
                Most played character: The {{ capitalizedCharacterName }} ({{ this.characterPlays }} plays)
            </div>
        </div>
        <div class="section" id="gamesHeader" v-if="gameName !== 'Slay the Spire'">
            <div id="winPercentHeader">
                <p style="margin-left: 8px; font-size: 18px;">Highest Win Percent</p>
                <p style="margin: 0 8px;"> - </p>
                <p id="highestWinPercentName">{{ this.highestWinPercent.name }}</p>
            </div>
            <div style="display: flex; flex-direction: row; justify-content: space-around;">
                <div class="stat">
                    <p>{{ this.highestWinPercent.plays }}</p>
                    <p>Plays</p>
                </div>
                <div class="stat">
                    <p>{{ this.highestWinPercent.wins }}</p>
                    <p>Wins</p>
                </div>
                <div class="stat">
                    <p>{{ this.highestWinPercent.percent }}%</p>
                    <p>Win Rate</p>
                </div>
            </div>

            <div style="display: flex; flex-direction: row; justify-content: space-around; margin-top: 10px;">
                <div class="stat">
                    <p>Most Games Played</p>
                    <span>{{ mostPlayedName }} - {{ mostPlayedGames }}</span><span></span>
                </div>
                <div class="stat">
                    <p>Most Games Won</p>
                    <span>{{ mostWonName }} - {{ mostWonGames }}</span><span></span>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import axios from "axios"
import RecentGame from './RecentGame.vue'
import WinRateByPlayerCount, { fairShareFor } from './Profile/WinRateByPlayerCount.vue'
import WinRateBar from './Profile/WinRateBar.vue'
import { userState } from '/src/state/userState'
import { mapState } from 'pinia'
import { useSupportedGamesStore } from '@/stores/supportedGames'

export default {
    name: "Profile",
    data(){
        return{
            gameName: this.$route.params.gamename,
            gameData: null,
            userName: userState.username,
            userID: userState.userID,
            userPlays: null,
            userWins: null,
            userWinPercent: null,
            isVisitor: false,
            gameContext: null,
            gameContextTwo: null,
            highestWinPercent: {
                name: null,
                plays: null,
                wins: null,
                percent: null
            },
            mostPlayedName: null,
            mostPlayedGames: null,
            mostWonName: null,
            mostWonGames: null,
            slaythespireData: null,
            stswins: null,
            stsplays: null,
            ascension: null,
            characterName: null,
            characterPlays: null,
            playerCountStats: []
        }
    },
    components: {
        WinRateByPlayerCount,
        WinRateBar
    },
    methods: {
        async fetchGameInformation(user, game) {
            axios.get(`${import.meta.env.VITE_API_URL}/getgameinformation/${user}/${game}`, {
            withCredentials: false,
            headers: {
                'Content-Type': 'application/json',
            }})
            .then(response => {
                console.log(response.data)
                this.gameData = response.data;
                this.gameContext = `Played ${this.gameData.gameplaycount} times by ${this.gameData.playercount} unique players`;
                this.userPlays = this.gameData.userinformation[0].plays;
                this.userWins = this.gameData.userinformation[0].wins;
                this.userWinPercent = this.userWins / this.userPlays;
                this.playerCountStats = this.gameData.winpercentbyplayercount ?? [];

                if(this.gameData.gameplaycount > 5) {
                    let miniumCountGames = this.gameData.winpercent
                        .filter(obj => obj.total_games > 2);
                    this.highestWinPercent.name = miniumCountGames[0].name
                    this.highestWinPercent.plays = miniumCountGames[0].total_games
                    this.highestWinPercent.wins = miniumCountGames[0].win_count
                    this.highestWinPercent.percent = miniumCountGames[0].win_percent.toFixed(2)
                } else {
                    this.highestWinPercent.name = this.gameData.winpercent[0].name
                    this.highestWinPercent.plays = this.gameData.winpercent[0].total_games
                    this.highestWinPercent.wins = this.gameData.winpercent[0].win_count
                    this.highestWinPercent.percent = this.gameData.winpercent[0].win_percent.toFixed(2)
                }

                this.mostWonName = this.gameData.wincounts[0].name
                this.mostWonGames = this.gameData.wincounts[0].win_count
                this.mostPlayedName = this.gameData.playcounts[0].name
                this.mostPlayedGames = this.gameData.playcounts[0].win_count
            })
            .catch(error => {
                console.error("Error fetching data:", error);
            });
        },
        async fetchSlaytheSpireInformation(username) {
            axios.get(`${import.meta.env.VITE_API_URL}/getslaythespireinformation/${username}`, {
            withCredentials: false,
            headers: {
                'Content-Type': 'application/json',
            }})
            .then(response => {
                console.log(response.data)
                this.slaythespireData = response.data;
                this.gameContext = `Played ${this.slaythespireData.GamePlayCount} times by ${this.slaythespireData.PlayerCount} unique players`;
                this.stswins = response.data.Wins;
                this.stsplays = response.data.Plays;
                this.ascension = response.data.Ascension;
                this.characterName = response.data.CharacterName;
                this.characterPlays = response.data.CharacterPlays;
            })
            .catch(error => {
                console.error("Error fetching data:", error);
            });
        },
    },
    computed: {
        ...mapState(useSupportedGamesStore, ['gamePlayerCounts']),
        overallRecord() {
            let wins = 0, games = 0, expectedWins = 0;
            for (const row of this.playerCountStats) {
                wins += row.wins;
                games += row.games;
                expectedWins += row.games * fairShareFor(row.playercount) / 100;
            }
            return { wins, games, fairShare: games ? (expectedWins / games) * 100 : 50 };
        },
        gameImage() {
            const cleanedGameName = this.gameName.replace(/[\s:]/g, '');
            return new URL(`../assets/addgame/${cleanedGameName}.webp`, import.meta.url).href;
        },
        capitalizedCharacterName() {
            if (!this.characterName) return "";
            return this.characterName.charAt(0).toUpperCase() + this.characterName.slice(1);
        }
    },
    created() {
        let searchName = this.userName;
        if (searchName == 'Guest') {
            searchName = 'josh'
            this.isVisitor = true;
        }
        
        if(this.gameName === 'Slay the Spire') {
            this.fetchSlaytheSpireInformation(searchName)
        } else {
            this.fetchGameInformation(searchName, this.gameName);
        }
        
    }
}
</script>

<style scoped>
.font {
    font-family: 'Manolo Mono', sans-serif !important;
    color: white;
}

#profileHeader {
    display: flex;
    flex-direction: row;
    width: 480px;
    /* Keeps the win rate tooltip above the sections that come after the header. */
    position: relative;
    z-index: 10;
}
.gamePicture {
    width: 130px; 
    height: 130px;
    margin-right: 15px;
    border-radius: 5px;
}

#gameInformation {
    display: flex;
    flex-direction: row;
    width: 480px;
    justify-content: space-around;
}

#gamesHeader {
    width: 500px;
}
#gameContext {
    font-size: larger;
}
.stat {
    margin-top: 10px;
    display: flex;
    flex-direction: column;
    align-items: center;
}
.stat p {
    font-size: larger;
    font-family: 'Manolo Mono', sans-serif !important;
    margin: 4px 0;
}
.stat span {
    color: white;
    font-size: 20px;
    font-family: 'Manolo Mono', sans-serif !important;
    margin: 4px 0;
}
.statBox {
    box-sizing: border-box;
    margin-top: 10px;
    border-radius: 8px;
    /* background-color: #3A3B3C; */
    overflow: hidden;
    justify-content: stretch !important;
    padding: 4px;
}
.statBox .stat {
    flex: 1;
    margin-top: 0px;
    padding: 6px 10px;
    align-items: flex-start;
}
.statBox .stat p {
    margin: 2px 0;
}
.statBox .statLabel {
    font-size: small;
    color: #b0b3b8;
}
.statBox .stat p:not(.statLabel) {
    font-size: x-large;
}
#gameInformation.statBox {
    margin-top: 8px;
    width: 90%;
}
/* Smaller version that sits in the header next to the game image. */
.statBox.compact {
    margin-top: 0px;
    padding: 2px;
    padding-left: 0px;
    /* Let the win rate tooltip extend past the box instead of being clipped. */
    overflow: visible;
}
.statBox.compact .stat {
    padding: 4px 8px;
}
/* Start the "Plays" text on the same line as the game name above it. */
.statBox.compact .stat:first-child {
    padding-left: 0px;
}
.statBox.compact .stat p {
    margin: 1px 0;
}
.statBox.compact .statLabel {
    font-size: 12px;
}
.statBox.compact .stat p:not(.statLabel) {
    font-size: larger;
}
.statBox .stat + .stat {
    border-left: 2px solid #5a5b5c;
}
#winPercentHeader {
    display: flex;
    flex-direction: row;
    align-items: center;
}
#winPercentHeader p { 
    margin-top: 0px;
    margin-bottom: 0px;
}
#highestWinPercentName {
    font-size: 20px;
}

@media (max-width: 	420px) {
    .MobileHide {
        display: none !important;
    }

    .section{
        padding: 5px;
    }

    #profileHeader {
        display: flex;
        flex-direction: row;
        width: 380px;
    }
    .gamePicture {
        margin-right: 8px;
    }
    #gameInformation {
        width: 380px;
    }
    #gamesHeader {
        width: 400px;
    }
    #gameContext {
        font-size: 15px;
    }
    #winPercentHeader {
        margin-top: 5px;
    }
    #highestWinPercentName {
        font-size: 18px;
    }


    .stat p {
        font-size: 18;
    }
    .stat span {
        font-size: 18px;
    }
}
</style>