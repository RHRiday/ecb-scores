<template>
    <div class="container my-3">
        <h3>How to use:</h3>
        <ol class="tutorial-steps">
            <li>Open a new match.</li>
            <li>
                Enter team names, then the number of players per team.
                <ul>
                    <li style="list-style: lower-alpha;">Player names are optional here, you can add them during the match.</li>
                    <li style="list-style: lower-alpha;">Enter the maximum overs per innings before beginning the game.</li>
                    <li style="list-style: lower-alpha;">If you have saved teams, pick one from the "Use a saved team..." list to fill in its name and players.</li>
                </ul>
            </li>
            <li>Select which team is batting.</li>
            <li>
                Select batters.
                <span class="btn btn-primary btn-sm">
                    <fa-icon icon="walking" /> &nbsp;
                    <fa-icon icon="plus" />
                </span>
                <ul>
                    <li style="list-style: lower-alpha;">You can concurrenctly select 2 batters.</li>
                    <li style="list-style: lower-alpha;">Pick a player from the list, or type a new name in the box and press Add.</li>
                    <li style="list-style: lower-alpha;">Two batters must be selected to add scores.</li>
                </ul>
            </li>
            <li>
                Select bowler.
                <span class="btn btn-primary btn-sm">
                    <fa-icon icon="person-running" /> &nbsp;
                    <fa-icon icon="baseball-ball" />
                </span>
                <ul>
                    <li style="list-style: lower-alpha;">You must change bowler when it is an over (the strike changes automatically).</li>
                    <li style="list-style: lower-alpha;">Pick a player from the list, or type a new bowler name in the box and press Select.</li>
                    <li style="list-style: lower-alpha;">A bowler must be selected to add scores.</li>
                </ul>
            </li>
            <li>
                Add scores.
                <span class="btn btn-warning btn-sm">
                    <fa-icon icon="pen" /> &nbsp;
                    <fa-icon icon="clipboard-list" />
                </span>
                <ul>
                    <li style="list-style: lower-alpha;" class="mb-2">
                        <span class="btn btn-dark btn-sm">. </span> is for a dot
                    </li>
                    <li style="list-style: lower-alpha;" class="mb-2">
                        <span class="btn btn-dark btn-sm">b </span> is for bye-run
                    </li>
                    <li style="list-style: lower-alpha;" class="mb-2">
                        <span class="btn btn-dark btn-sm">wd</span> is for wide
                    </li>
                    <li style="list-style: lower-alpha;" class="mb-2">
                        <span class="btn btn-dark btn-sm">nb</span> is for no-ball
                    </li>
                    <li style="list-style: lower-alpha;" class="mb-2">
                        <span class="btn btn-dark btn-sm">w </span> is for wicket
                    </li>
                    <li style="list-style: lower-alpha;" class="mb-2">
                        <span class="btn btn-dark btn-sm">ro</span> is for run out
                        <span class="small text-gray"><br />
                            (You must switch batter accordingly and add cover-up score of that particular delivery.)
                        </span>
                    </li>
                </ul>
            </li>
            <li>You can switch batter anytime for any manual control.
                <span class="btn btn-primary btn-sm">
                    <fa-icon icon="toggle-on" /> &nbsp;
                    <fa-icon icon="walking" />
                </span>
            </li>
            <li>Click on the undo score button to undo the last score that was added.
                <span class="btn btn-danger btn-sm">
                    <fa-icon icon="rotate-left" /> &nbsp;
                    <fa-icon icon="clipboard-list" />
                </span>
            </li>
            <li>An innings ends when all wickets are down or the overs are done. Switch the innings by clicking on the button below the team name.
                <span class="btn btn-info btn-sm">
                    <fa-icon icon="toggle-on" />
                </span>
            </li>
            <li>The match ends when the target is reached, all wickets are down or the overs are done. You can also end it any time in the 2nd innings with the red "End match" button.</li>
            <li>When match is ended select the green button to view match result and navigate to a new match.
                <ul>
                    <li style="list-style: lower-alpha;">You will be asked if you want to save both teams (with players) to reuse them in a later match.</li>
                </ul>
            </li>
            <li>After the match, download an image banner of the scorecard.
                <span class="btn btn-warning btn-sm">
                    <fa-icon icon="image" /> &nbsp;
                    <fa-icon icon="clipboard-list" />
                </span>
                <ul>
                    <li style="list-style: lower-alpha;">On Android it is saved in the Downloads folder.</li>
                </ul>
            </li>
            <li>You can also download the scoresheet as a json file anytime.
                <span class="btn btn-info btn-sm">
                    <fa-icon icon="upload" /> &nbsp;
                    <fa-icon icon="clipboard-list" />
                </span>
            </li>
        </ol>
    </div>
</template>
<script>
export default {};
</script>