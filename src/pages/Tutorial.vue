<template>
    <div class="container my-3">
        <h3>How to use:</h3>
        <ol class="tutorial-steps">
            <li>
                Open a new match from the home screen.
                <ul>
                    <li style="list-style: lower-alpha;">Enter both team names, then the number of players per team.</li>
                    <li style="list-style: lower-alpha;">Player names are optional here, you can add them while playing.</li>
                    <li style="list-style: lower-alpha;">Saved a team before? Pick it from "Use a saved team..." to fill in its name and players.</li>
                    <li style="list-style: lower-alpha;">Enter the maximum overs per innings, then press "Begin game".</li>
                </ul>
            </li>
            <li>
                Toss: choose which team bats first and press "Start innings".
                <ul>
                    <li style="list-style: lower-alpha;">Made a mistake? Use the pen button before adding the first batter.</li>
                </ul>
            </li>
            <li>
                The score panel at the top always shows the runs, wickets, overs, run rate and the last balls.
                In the 2nd innings it also shows the target and how many runs are needed from how many balls.
            </li>
            <li>
                Add batters.
                <span class="btn btn-primary btn-sm">
                    <fa-icon icon="walking" /> &nbsp;
                    <fa-icon icon="plus" />
                </span>
                <ul>
                    <li style="list-style: lower-alpha;">Two batters must be in to add scores.</li>
                    <li style="list-style: lower-alpha;">Pick a player from the list, or type a new name in the box and press Add.</li>
                    <li style="list-style: lower-alpha;">When a batter is out, add the next one the same way.</li>
                </ul>
            </li>
            <li>
                Select the bowler.
                <span class="btn btn-primary btn-sm">
                    <fa-icon icon="person-running" /> &nbsp;
                    <fa-icon icon="baseball-ball" />
                </span>
                <ul>
                    <li style="list-style: lower-alpha;">Pick a player or type a new name, then press Select.</li>
                    <li style="list-style: lower-alpha;">Change the bowler after every over. The strike changes by itself at the end of an over.</li>
                </ul>
            </li>
            <li>
                Set the score for every ball with the big yellow button.
                <span class="btn btn-warning btn-sm">
                    <fa-icon icon="pen" /> &nbsp;
                    <fa-icon icon="clipboard-list" />
                </span>
                <ul>
                    <li style="list-style: lower-alpha;">Tap everything that happened on the ball. The chosen ones are shown at the bottom ("Selected").</li>
                    <li style="list-style: lower-alpha;">Press Add to save the ball. The undo button inside clears your selection.</li>
                </ul>
                <ul class="mt-2">
                    <li style="list-style: lower-alpha;" class="mb-2">
                        <span class="btn btn-dark btn-sm">. </span> is for a dot
                    </li>
                    <li style="list-style: lower-alpha;" class="mb-2">
                        <span class="btn btn-dark btn-sm">1-6</span> are runs hit by the batter
                    </li>
                    <li style="list-style: lower-alpha;" class="mb-2">
                        <span class="btn btn-dark btn-sm">1b-6b</span> are bye runs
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
                            (Add the runs of that delivery too. The batter who was on strike is given out, so switch the
                            batter first if the other one was run out.)
                        </span>
                    </li>
                </ul>
            </li>
            <li>
                Switch the batter on strike at any time.
                <span class="btn btn-secondary btn-sm">
                    <fa-icon icon="toggle-on" /> &nbsp;
                    <fa-icon icon="walking" />
                </span>
            </li>
            <li>
                Undo the last ball with the red button under the score button.
                <span class="btn btn-danger btn-sm">
                    <fa-icon icon="rotate-left" /> &nbsp;
                    <fa-icon icon="clipboard-list" />
                </span>
                <ul>
                    <li style="list-style: lower-alpha;">The whole ball is removed, even if it had several parts like "wd" and "1b".</li>
                    <li style="list-style: lower-alpha;">Press and hold it for 1 second to see what it does.</li>
                </ul>
            </li>
            <li>
                The 1st innings ends when all wickets are down or the overs are done.
                Press "Switch innings" in the score panel and confirm.
            </li>
            <li>
                The match ends when the target is reached, all wickets are down or the overs are done.
                <ul>
                    <li style="list-style: lower-alpha;">You can also finish it yourself in the 2nd innings with the red "End match" button (you will be asked to confirm).</li>
                    <li style="list-style: lower-alpha;">Ended it by mistake? Press "Resume match" in the score panel.</li>
                </ul>
            </li>
            <li>
                When the match has ended, press "Match result" in the score panel.
                <ul>
                    <li style="list-style: lower-alpha;">"Save teams" keeps both teams and their players so you can use them in a later match.</li>
                    <li style="list-style: lower-alpha;">"Download scoresheet" saves the scoresheet as a json file.</li>
                    <li style="list-style: lower-alpha;">"Next match" starts over.</li>
                </ul>
            </li>
            <li>
                Download an image banner of the full scorecard.
                <span class="btn btn-warning btn-sm">
                    <fa-icon icon="image" /> &nbsp;
                    <fa-icon icon="clipboard-list" />
                </span>
                <ul>
                    <li style="list-style: lower-alpha;">It appears under "Match Functions" after the match ends. On Android it is saved in the Downloads folder.</li>
                </ul>
            </li>
        </ol>

        <h3 class="mt-4">Tournaments:</h3>
        <ol class="tutorial-steps">
            <li>Open a new tournament, enter all the team names (add as many as you like) and the players per team.</li>
            <li>Player names are optional here too. Names you add during a match are remembered for the next ones.</li>
            <li>Choose the overs per innings and the two teams that play, then start the match.</li>
            <li>After each match, press "Match result", then "Next match" to choose the next two teams.</li>
        </ol>

        <h3 class="mt-4">Saved teams:</h3>
        <ol class="tutorial-steps">
            <li>Open "Saved Teams" from the menu to see every team you saved.</li>
            <li>Edit a team to rename it or change, add and remove players. Delete removes it from the phone.</li>
        </ol>
    </div>
</template>
<script>
export default {};
</script>
