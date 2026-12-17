# ECB (Elakar Cricket Board)
A solution to keep track of scorecards of gully cricket!

Checkout demo application [here](https://rhriday.github.io/ecb-scores/).

## Features
- Score single matches and tournaments, ball by ball, with live batting and bowling scorecards.
- Player names are optional at setup. Add batters and bowlers by name as the match goes.
- Save teams (with players) after a match and reuse them when starting a new one. Review, edit or delete them from the "Saved Teams" page.
- Undo the last delivery, switch innings, automatic strike change at the end of an over.
- Export an image banner of the finished scorecard (saved in the Downloads folder on Android) or a json scoresheet.

## Tutorial
1. Open a new match
2. Enter team names and the number of players per team
    - Player names are optional here, you can add them during the match.
    - Saved teams can be picked from the "Use a saved team..." list.
    - Enter the maximum overs per innings before pressing "Begin game".
3. Select which team is batting
4. Select batters.
    - Left most button in the functions.
    - You can concurrenctly select 2 batters.
    - Pick a player from the list or type a new name and press Add.
    - Two batters must be selected to add scores.
5. Select bowler.
    - 2nd to the left most button in the functions.
    - You must change bowler when it is an over (the strike changes automatically).
    - Pick a player from the list or type a new name and press Select.
    - A bowler must be selected to add scores.
6. Add scores. (Yellow button)
    - . is for a dot
    - b is for bye-run
    - wd is for wide
    - nb is for no-ball
    - w is for wicket
    - ro is for run out (you must switch batsman accordingly and add cover-up score of that particular delivery.)
7. You can switch batter for any manual control
8. Undo removes the last delivery.
9. An innings ends when all wickets are down or the overs are done. Switch the innings by clicking on the button below the team name.
    - In the 2nd innings the match ends when the target is reached, all wickets are down or the overs are done, or manually with the red "End match" button.
10. When match is ended select the green button to view match result and navigate to a new match.
    - You will be asked if you want to save both teams to reuse them later.
11. Download an image banner of the match scorecard (yellow image button). On Android it goes to the Downloads folder.
12. Download the scoresheet as a json format anytime.
