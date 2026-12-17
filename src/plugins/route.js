import { createRouter, createWebHashHistory } from "vue-router";
import Home from "../pages/Home.vue";
import NewMatch from "../pages/NewMatch.vue";
import NewTournament from "../pages/NewTournament.vue";
import ScoreBoard from "../pages/ScoreBoard.vue";
import SavedTeams from "../pages/SavedTeams.vue";
import About from "../pages/About.vue";
import Tutorial from "../pages/Tutorial.vue";

const routes = [
  {
    path: "/",
    name: "Home",
    component: Home,
    meta: {
      title: "Home",
    },
  },
  {
    path: "/new-match",
    name: "NewMatch",
    component: NewMatch,
    meta: {
      title: "New Match",
    },
  },
  {
    path: "/new-tournament",
    name: "NewTournament",
    component: NewTournament,
    meta: {
      title: "New Tournament",
    },
  },
  {
    path: "/scoreboard",
    name: "ScoreBoard",
    component: ScoreBoard,
    meta: {
      title: "Scoreboard",
    },
  },
  {
    path: "/saved-teams",
    name: "SavedTeams",
    component: SavedTeams,
    meta: {
      title: "Saved Teams",
    },
  },
  {
    path: "/about",
    name: "About",
    component: About,
    meta: {
      title: "About",
    },
  },
  {
    path: "/tutorial",
    name: "Tutorial",
    component: Tutorial,
    meta: {
      title: "Tutorial",
    },
  },
];

const router = createRouter({
  history: createWebHashHistory("/ecb-scores/"),
  routes,
});

export default router;
