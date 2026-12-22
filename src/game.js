const { Player } = require('./player');

function play(players) {
  let alivePlayers = players.filter((player) => !player.isDead());
  let round = 1;

  while (alivePlayers.length > 1) {
    Player.log(`Раунд ${round}.`);
    const currentPlayers = [...alivePlayers];

    for (const player of currentPlayers) {
      if (player.isDead()) {
        continue;
      }

      player.turn(alivePlayers);
      alivePlayers = players.filter((currentPlayer) => !currentPlayer.isDead());

      if (alivePlayers.length <= 1) {
        break;
      }
    }

    round += 1;
  }

  const winner = alivePlayers[0] || null;

  if (winner) {
    Player.log(`Победитель: ${winner.name} (${winner.description}).`);
  }

  return winner;
}

module.exports = { play };
