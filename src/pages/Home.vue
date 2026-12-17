<template>
  <div>
    <div class="home-hero">
      <img src="./../../public/cricket.svg" alt="ECB" />
      <h1>Elakar Cricket Board</h1>
      <p>Score your gully cricket, ball by ball</p>
    </div>
    <div class="home-tiles">
      <router-link to="/new-match" class="home-tile wide">
        <span class="icon" style="background: var(--ecb-green)"><fa-icon icon="plus" /></span>
        <strong>New match</strong>
        <span class="sub">Set up two teams and start scoring right away.</span>
      </router-link>
      <router-link to="/new-tournament" class="home-tile">
        <span class="icon" style="background: var(--ecb-indigo)"><fa-icon icon="baseball-ball" /></span>
        <strong>Tournament</strong>
        <span class="sub">Many teams, many matches.</span>
      </router-link>
      <router-link to="/saved-teams" class="home-tile">
        <span class="icon" style="background: var(--ecb-sky)"><fa-icon icon="clipboard-list" /></span>
        <strong>Saved teams</strong>
        <span class="sub">Review and edit your squads.</span>
      </router-link>
      <router-link to="/tutorial" class="home-tile">
        <span class="icon" style="background: var(--ecb-amber)"><fa-icon icon="pen" /></span>
        <strong>Tutorial</strong>
        <span class="sub">Learn how scoring works.</span>
      </router-link>
      <router-link to="/about" class="home-tile">
        <span class="icon" style="background: var(--ecb-navy)"><fa-icon icon="walking" /></span>
        <strong>About</strong>
        <span class="sub">Version and developer.</span>
      </router-link>
    </div>
    <p class="text-center small text-muted mt-4">Made by Rifat Hossen Riday</p>
  </div>
</template>
<script>
export default {};
</script>
