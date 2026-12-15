<template>
    <div style="display: flex; flex-direction: column; align-items: center; overflow-x: hidden;">
        <!-- Column so the header stretches to the same width as the Recent Games section. -->
        <div style="display: flex; flex-direction: column;">
        <div>
            <div class="section" id="profileHeader">
                <div id="profileInformation">
                    <img id="profilePicture" :src="profileImageSrc" @error="setDefaultImage" onclick="location.href='/profile?name=current'">
                    <div id="profileDetails">
                        <p id="profileName" :style="nameStyle">{{ this.userName }}</p>
                        <div id="followBlock" v-if="this.users.includes(userName)">
                            <div id="followCounts">
                                <span class="followCount" @click="showpopup('Followers')"><strong>{{ this.followers.length }}</strong> Followers</span>
                                <span class="followCount" @click="showpopup('Following')"><strong>{{ this.following.length }}</strong> Following</span>
                            </div>
                            <template v-if="logginUser != userName">
                                <button v-if="userRelationship === 'Follow'" id="follow" @click="FollowUser(userName)">Follow</button>
                                <button v-else-if="userRelationship === 'Unfollow'" id="unfollow" @click="UnfollowUser(userName)">Unfollow</button>
                            </template>
                        </div>
                    </div>
                </div>
                <div id="statHolder">
                    <div class="stat overallStat">
                        <p class="overallTitle">Win Percentage</p>
                        <div class="overallRow">
                            <p class="overallPercent">{{ overallWinPercent }}%</p>
                            <div class="overallCounts">
                                <p><strong>{{ userStats.gamesplayed ?? 0 }}</strong> Played</p>
                                <p><strong>{{ userStats.gameswon ?? 0 }}</strong> Won</p>
                            </div>
                        </div>
                    </div>
                </div>
                <WinRateByPlayerCount class="fullRow" v-if="userStats.winpercentbyplayercount?.length" :stats="userStats.winpercentbyplayercount"/>
            </div>
        </div>
        <div class="section" id="gamesHeader" >
            <div :style="headerWidth" id="gamesContainter">
                <h2 style="margin: 0px;">Recent Games</h2>
                <div style="display: flex; flex-direction: row; flex-wrap: wrap;" :key="refeshGames">
                    <div v-for="game in recentGames.slice(0, 8)">
                        <RecentGame :gameData="game" :isVisitor="isVisitor" :suggestedNames="suggestedNames"
                            :showingGames="showingGames" :themeGames="themeGames" :typeGames="typeGames"
                            :searchType="searchType" :startDate="startDate" :endDate="endDate"/>
                    </div>
                    <div v-if="recentGames.length == 0" id="addRecord">
                        <h2 style="margin: 0px !important; padding-left: 10px; font-size: 18px;">It looks like you havent played a game yet</h2>
                        <p>Click below to add your first game</p>
                        <img id="addRecordImg" src="/src/assets/icons/add.webp" @click="this.$router.push('addrecord');">
                    </div>
                </div>
            </div>
        </div>
        </div>
    </div>
    <div id="overlay" v-if="this.showDialog" @click="this.showDialog=!this.showDialog"></div>
    <div id="popups" class="gamepopup" v-if="this.showDialog"> 
        <p>{{ showingList }}</p>
        <div class="popupContainer">
            <div class="followListContainer" v-if="showingList == 'Followers'" v-for="follower in this.followers">
                <div class="followList" @click="navigateToProfile(follower.username)">
                    <img class="followImg" :src="userProfileImage(follower.username)">
                    <p> {{ follower.username }}</p>
                </div>
                <button v-if="userRelationship === 'Follow'" id="follow" @click="FollowUser(userName)">Follow</button>
                <button v-else-if="userRelationship === 'Unfollow'" id="unfollow" @click="UnfollowUser(userName)">Unfollow</button>
            </div>

            <div class="followListContainer" v-if="showingList == 'Following'" v-for="followed in this.following">
                <div class="followList" @click="navigateToProfile(followed.username)">
                    <img class="followImg" :src="userProfileImage(followed.username)">
                    <p> {{ followed.username }}</p>
                </div>
                <button v-if="userRelationship === 'Follow'" id="follow" @click="FollowUser(userName)">Follow</button>
                <button v-else-if="userRelationship === 'Unfollow'" id="unfollow" @click="UnfollowUser(userName)">Unfollow</button>
            </div>
        </div>
    </div>
</template>

<script>
import axios from "axios"
import RecentGame from '../RecentGame.vue'
import WinRateByPlayerCount from './WinRateByPlayerCount.vue'
import { userState } from '/src/state/userState'

export default {
    name: "Profile",
    data(){
        return{
            userName: this.$route.params.username,
            logginUser: userState.username,
            logginUserID: userState.userID,
            isVisitor: false,
            showDialog: false,
            refeshGames: 0,
            recentGames: [],
            showingGames: [],
            suggestedNames: [],
            showingThemes: [],
            themeGames: [],
            showingTypes: [],
            typeGames: [],
            users: [],
            followers: [],
            following: [],
            showingList: null,
            userRelationship: 'Follow',
            startDate: '2023-06-13',
            searchType: 'exclusive',
            endDate: new Date().toISOString().slice(0, 10),
            userStats: Object,
            followRefresh: 0,
        }
    },
    components: {
        RecentGame,
        WinRateByPlayerCount
    },
    methods: {
        showpopup(term) {
            this.showingList = term;
            this.showDialog = true;
        },
        userProfileImage(user) {
            let profilePictures = ['josh', 'john', 'ethangambles', 'Hibby']
            if(!profilePictures.includes(user)) {
                let name = 'Guest'
                return new URL(`../../assets/profilepictures/${name}.png`, import.meta.url).href
            }
            return new URL(`../../assets/profilepictures/${user}.png`, import.meta.url).href
        },
        navigateToProfile(name) {
            this.$router.push(`/profile/${name}`);
            let searchName = name;
            if(searchName == 'Guest') {
                searchName = 'josh'
                this.isVisitor = true;
            }
            this.recentGames = [];
            this.fetchGames(searchName);
            this.fetchUserStats(searchName);
            this.userName = name;
            this.showDialog = false;
        },
        setDefaultImage(event) {
            event.target.src = new URL('../../assets/profilepictures/Guest.png', import.meta.url).href;
        },
        async fetchUsers() {
            axios.get(`${import.meta.env.VITE_API_URL}/getusers`, {
            withCredentials: false,
            headers: {
                'Content-Type': 'application/json',
            }})
            .then(response => {
                this.users = response.data.map(user => user.username);
            })
            .catch(error => {
                console.error("Error fetching data:", error);
            });
        },
        async fetchGames(user) {
            axios.get(`${import.meta.env.VITE_API_URL}/usergames/${user}/1`, {
            withCredentials: false,
            headers: {
                'Content-Type': 'application/json',
            }})
            .then(response => {
                console.log(response.data)
                this.recentGames = [...this.recentGames, ...response.data];
                this.refeshGames = this.refeshGames + 1;
            })
            .catch(error => {
                console.error("Error fetching data:", error);
            });
        },
        async fetchUserStats(user) {
            axios.get(`${import.meta.env.VITE_API_URL}/getuserstats/${user}`, {
            withCredentials: false,
            headers: {
                'Content-Type': 'application/json',
            }})
            .then(response => {
                console.log(response.data)
                this.userStats = response.data;
            })
            .catch(error => {
                console.error("Error fetching data:", error);
            });
        },
        async fetchUsersPlayedWith(user) {
            axios.get(`${import.meta.env.VITE_API_URL}/getuseruniqueplayers/${user}`, {
            withCredentials: false,
            headers: {
                'Content-Type': 'application/json',
            }})
            .then(response => {
                this.suggestedNames = response.data;
                console.log(response.data)

                if (!this.suggestedNames.some(item => item.name === user)) {
                    this.suggestedNames.unshift({ name: user });
                }
            })
            .catch(error => {
                console.error("Error fetching data:", error);
            });
        },
        async fetchUsersFollowers(user) {
            axios.get(`${import.meta.env.VITE_API_URL}/getfollowers/${user}`, {
            withCredentials: false,
            headers: {
                'Content-Type': 'application/json',
            }})
            .then(response => {
                this.followers = response.data
            })
            .catch(error => {
                console.error("Error fetching data:", error);
            });
        },
        async fetchUsersFollowing(user) {
            axios.get(`${import.meta.env.VITE_API_URL}/getfollowing/${user}`, {
            withCredentials: false,
            headers: {
                'Content-Type': 'application/json',
            }})
            .then(response => {
                this.following = response.data
            })
            .catch(error => {
                console.error("Error fetching data:", error);
            });
        },
        async fetchUserRelationship(user) {
            let insertObject = {
                "follower": this.logginUserID,
                "following": user
            }
            
            fetch(`${import.meta.env.VITE_API_URL}/getuserelationship`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(insertObject)
            })
            .then(response => {
                return response.json();
            })
            .then(data => {
                this.userRelationship = data.relationship === "Following User" ? "Unfollow" : "Follow";
            })
            .catch(error => {
                console.error("Error fetching data:", error);
            });
        },
        async FollowUser(user) {
            let insertObject = {
                "follower": this.logginUserID,
                "following": user
            }
            
            fetch(`${import.meta.env.VITE_API_URL}/followuser`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(insertObject)
            })
            .then(response => {
                return response.json();
            })
            .then(data => {
                if(data.event == "Followed User") {
                    this.userRelationship = "Unfollow";
                }
            })
            .catch(error => {
                console.error("Error fetching data:", error);
            });
        },
        async UnfollowUser(user) {
            let insertObject = {
                "follower": this.logginUserID,
                "following": user
            }
            
            fetch(`${import.meta.env.VITE_API_URL}/unfollowuser`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(insertObject)
            })
            .then(response => {
                return response.json();
            })
            .then(data => {
                if(data.event == "Unfollowed User") {
                    this.userRelationship = "Follow";
                }
            })
            .catch(error => {
                console.error("Error fetching data:", error);
            });
        },

    },
    computed: {
        headerWidth() {
        return {
            width: '795px'
            }
        },
        profileImageSrc() {
            return new URL(`../../assets/profilepictures/${this.userName}.png`, import.meta.url).href
        },
        nameStyle() {
            return {
                fontSize: this.userName.length > 14 && window.innerWidth < 430 ? '18px' : 'x-large'
            }
        },
        buttonText() {
            return this.userRelationship;
        },
        overallWinPercent() {
            const played = this.userStats.gamesplayed ?? 0;
            if (!played) return "0.00";
            return (((this.userStats.gameswon ?? 0) / played) * 100).toFixed(2);
        },
        formattedDate(){
            let parts = this.recentGames[0].date.split('-');
            let year = parts[0];
            let month = parts[1];
            let day = parts[2];
            const months = ["January", "February", "March", "April", "May", "June",
                "July", "August", "September", "October", "November", "December"];
            const monthName = months[month - 1];
            return `${monthName} ${day}, ${year}`
        },
        isMobile() {
            return window.innerWidth < 410;
        }
    },
    created() {
        let searchName = this.userName;
        if(searchName == 'Guest') {
            searchName = 'josh'
            this.isVisitor = true;
        }
        this.fetchGames(searchName);
        this.fetchUserStats(searchName);
        this.fetchUsersFollowers(searchName);
        this.fetchUsersFollowing(searchName);
        this.fetchUserRelationship(searchName);
        this.fetchUsers();
    }
}
</script>

<style scoped>
/* Same 4 columns and gap as the WinRateByPlayerCount tiles, so the stats card lines up with the last tile. */
#profileHeader {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    column-gap: 12px;
    padding: 10px 20px 10px 18px;
    position: sticky;
    top: 60px;
}
#profileInformation {
    grid-column: 1 / 4;
    width: 140px;
    display: flex;
    flex-direction: row;
    align-items: center;
}
#statHolder {
    grid-column: 4;
    align-self: start;
    margin-top: 8px;
}
.fullRow {
    grid-column: 1 / -1;
}
#profilePicture {
    width: 140px;
    height: 140px;
    border-radius: 50%;
}
#profileDetails {
    margin-left: 20px;
    padding-bottom: 45px;
}
#profileName {
    width: 350px;
    font-size: xx-large;
    color: white;
    margin-top: 10px;
    margin-bottom: 8px;
    font-family: 'Manolo Mono', sans-serif !important;
}
#followBlock {
    padding-top: 5px;
    display: inline-flex;
    flex-direction: column;
    gap: 8px;
}
#followBlock button {
    width: 100%;
    margin-top: 0px;
    cursor: pointer;
}
#profileLocation {
    width: 350px;
    font-size: large;
    color: white;
    margin-top: 5px;
    margin-bottom: 8px;
    font-family: 'Manolo Mono', sans-serif !important;
}
#follow {
    margin-top: 5px;
    width: 75px;
    color: #17a2b8 !important;
    background: transparent;
    border: 2px solid #17a2b8;
    outline: none;
    padding: 4px 7px;
    border-radius: 5px;
}
#unfollow {
    margin-top: 5px;
    width: 75px;
    color: #fff !important;
    background-color: #17a2b8;
    border: 2px solid #17a2b8;
    outline: none;
    padding: 4px 7px;
    border-radius: 5px;
}
.stat {
    width: 100%;
    box-sizing: border-box;
    height: 75px;
    background-color: #3A3B3C;
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
    border-radius: 8px;

}
#followCounts {
    display: flex;
    flex-direction: row;
    gap: 16px;
}
.followCount {
    color: #b0b3b8;
    font-family: 'Manolo Mono', sans-serif !important;
    cursor: pointer;
}
.followCount strong {
    color: white;
}
.followCount:hover {
    text-decoration: underline;
}
.statHeader {
    color: white;
    font-size: larger;
    margin-top: 14px;
    margin-bottom: 10px;
    font-size: small !important;
    font-family: 'Manolo Mono', sans-serif !important;
    z-index: 200;
}
.statDetail{
    color: white;
    font-size: larger;
    z-index: 200;
    margin-top: 0px;
    margin-bottom: 10px;
    font-family: 'Manolo Mono', sans-serif !important;
}
.overallStat {
    height: auto;
    padding: 16px 12px;
    gap: 12px;
}
.overallRow {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    width: 100%;
}
.overallTitle {
    font-size: small;
}
.overallStat p {
    color: white;
    margin: 0px;
    font-family: 'Manolo Mono', sans-serif !important;
}
.overallPercent {
    font-size: x-large;
}
.overallCounts {
    display: flex;
    flex-direction: row;
    gap: 16px;
}
.overallCounts p {
    font-size: small;
    color: #b0b3b8 !important;
}
.overallCounts strong {
    color: white;
}

#gamesContainter{
    display: flex;
    flex-direction: column;
    justify-content: space-between;
}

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
    width: 500px;
    height: 600px;
    display: flex;
    flex-direction: column;
    align-items: center;
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.5);
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%,-50%);
    background-color: #242526;
    border-radius: 2%;
    text-align: center;
    z-index: 1001;
}

.popupContainer{
    width: 370px;
    height: 500px;
    overflow-x: auto;
    scrollbar-width: thin;
    scrollbar-color: #888 #242526;
}

.followListContainer {
    display: flex;
    flex-direction: row;
    margin-bottom: 15px;
    width: 350px;
}
.followList {
    display: flex;
    flex-direction: row;
}
.followList:hover {
    cursor: pointer;
}
.followList p {
    font-size: 22px;
    margin-top: 18px;
    margin-left: 8px;
    width: 200px;
    text-align: start;
}
.followListContainer button {
    margin-top: 18px !important;
    height: 32px !important;
}
.followListContainer button:hover {
    cursor: pointer;
}
.followImg {
    width: 65px;
    height: 65px;
    border-radius: 50%;
}

#addRecord {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-top: 40px;
    margin-left: 200px;
}

#addRecordImg {
    width: 120px;
    height: 120px;
    margin-bottom: 50px;
}
#addRecordImg:hover {
    cursor: pointer !important;
}

.popupContainer::-webkit-scrollbar {
    width: 5px;
}
.popupContainer::-webkit-scrollbar-track {
    background: #242526;
}
.popupContainer::-webkit-scrollbar-thumb {
    background-color: #888;
    border-radius: 10px;
}
.popupContainer::-webkit-scrollbar-thumb:hover {
    background-color: #555;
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
        flex-direction: column;
        width: 385px;
        padding: 5px;
        margin-left: 10px;
        /* margin-top: 45px; */
        overflow-x: hidden;
    }
    #profileInformation {
        margin-left: 8px;
    }
    .overallPercent {
        font-size: large;
    }
    .stat.overallStat {
        height: auto;
        padding: 6px 10px;
        gap: 4px;
    }
    #profilePicture {
        width: 80px;
        height: 80px;
        margin-bottom: 10px;
        margin-top: 5px;
    }
    #profileDetails {
        margin-top: 8px;
        padding-bottom: 20px;
    }
    #profileName {
        font-size: x-large;
        width: 270px;
    }
    #profileLocation {
        width: 185px;
    }
    #statHolder {
        display: flex;
        flex-direction: row;
        gap: 8px;
        width: 100%;
        margin: 0px !important;
    }
    #statHolder .stat {
        flex: 1;
        margin-top: 0px !important;
    }
    .stat {
        width: 180px;
        height: 50px;
    }
    .statHeader {
        font-size: 12px;
        margin-top: 8px !important;
        margin-bottom: 2px;
    }
    .statDetail{
        font-size: 14px;
        margin-bottom: 8px;
    }

    #gamesHeader {
        width: 385px !important;
        margin-top: 8px !important;
        margin: 17px;
    }
    #gamesContainter{
        width: 380px !important;
    }

    #addRecord {
        margin-left: 0px;
    }
}
</style>